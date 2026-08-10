use std::sync::{Mutex, OnceLock};
use std::path::PathBuf;
use std::fs;
use serde::{Serialize, Deserialize};
use serde_json::{json, Value};
use tauri::{AppHandle, Emitter};
use tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader};
use tokio::net::TcpListener;
use tokio::sync::mpsc;

// Global active document file name so the MCP server always knows which file is currently open.
// Updated automatically when read_document or save_draft is called.
pub static ACTIVE_DOCUMENT_FILE: OnceLock<Mutex<String>> = OnceLock::new();

// Set the active document file name
pub fn set_active_document(file_name: String) {
    let mutex = ACTIVE_DOCUMENT_FILE.get_or_init(|| Mutex::new("leserbrief_medien.md".to_string()));
    if let Ok(mut guard) = mutex.lock() {
        *guard = file_name;
    }
}

// Get the active document file name
pub fn get_active_document() -> String {
    let mutex = ACTIVE_DOCUMENT_FILE.get_or_init(|| Mutex::new("leserbrief_medien.md".to_string()));
    if let Ok(guard) = mutex.lock() {
        guard.clone()
    } else {
        "leserbrief_medien.md".to_string()
    }
}

// Global SSE transmitters to push responses to SSE connected clients
static SSE_TRANSMITTERS: OnceLock<Mutex<Vec<mpsc::UnboundedSender<String>>>> = OnceLock::new();

fn register_sse_client(tx: mpsc::UnboundedSender<String>) {
    let mutex = SSE_TRANSMITTERS.get_or_init(|| Mutex::new(Vec::new()));
    if let Ok(mut guard) = mutex.lock() {
        guard.push(tx);
    }
}

fn broadcast_sse_message(msg: &str) {
    let mutex = SSE_TRANSMITTERS.get_or_init(|| Mutex::new(Vec::new()));
    if let Ok(mut guard) = mutex.lock() {
        // Keep only active transmitters
        guard.retain(|tx| {
            tx.send(msg.to_string()).is_ok()
        });
    }
}

// Structures for JSON-RPC 2.0
#[derive(Debug, Serialize, Deserialize)]
struct JsonRpcRequest {
    jsonrpc: String,
    method: String,
    #[serde(default)]
    params: Option<Value>,
    id: Option<Value>,
}

#[derive(Debug, Serialize, Deserialize)]
struct JsonRpcResponse {
    jsonrpc: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    result: Option<Value>,
    #[serde(skip_serializing_if = "Option::is_none")]
    error: Option<JsonRpcError>,
    #[serde(skip_serializing_if = "Option::is_none")]
    id: Option<Value>,
}

#[derive(Debug, Serialize, Deserialize)]
struct JsonRpcError {
    code: i32,
    message: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    data: Option<Value>,
}

// Start the MCP Server with both Stdio and SSE transports
pub fn start_mcp_server(app_handle: AppHandle) {
    // Clone app handle for both Stdio and SSE threads
    let app_handle_stdio = app_handle.clone();
    let app_handle_sse = app_handle;

    // 1. Spawn Stdio transport background task
    tokio::spawn(async move {
        let stdin = tokio::io::stdin();
        let mut reader = BufReader::new(stdin).lines();
        let mut stdout = tokio::io::stdout();

        while let Ok(Some(line)) = reader.next_line().await {
            if let Ok(req) = serde_json::from_str::<JsonRpcRequest>(&line) {
                let res = handle_mcp_request(&app_handle_stdio, req).await;
                if let Ok(res_str) = serde_json::to_string(&res) {
                    let _ = stdout.write_all(res_str.as_bytes()).await;
                    let _ = stdout.write_all(b"\n").await;
                    let _ = stdout.flush().await;
                }
            }
        }
    });

    // 2. Spawn local HTTP SSE transport background task
    tokio::spawn(async move {
        let listener = match TcpListener::bind("127.0.0.1:8080").await {
            Ok(l) => l,
            Err(e) => {
                eprintln!("Failed to bind MCP SSE server to 127.0.0.1:8080: {}", e);
                return;
            }
        };

        while let Ok((mut socket, _)) = listener.accept().await {
            let app_clone = app_handle_sse.clone();
            tokio::spawn(async move {
                let mut buffer = [0; 4096];
                let bytes_read = match socket.try_read(&mut buffer) {
                    Ok(n) => n,
                    Err(_) => 0,
                };

                if bytes_read == 0 {
                    return;
                }

                let req_text = String::from_utf8_lossy(&buffer[..bytes_read]);
                let first_line = req_text.lines().next().unwrap_or("");
                let parts: Vec<&str> = first_line.split_whitespace().collect();
                if parts.len() < 2 {
                    return;
                }

                let method = parts[0];
                let path = parts[1];

                if method == "OPTIONS" {
                    // CORS preflight
                    let response = "HTTP/1.1 204 No Content\r\n\
                                    Access-Control-Allow-Origin: *\r\n\
                                    Access-Control-Allow-Headers: *\r\n\
                                    Access-Control-Allow-Methods: GET, POST, OPTIONS\r\n\
                                    Connection: close\r\n\r\n";
                    let _ = socket.write_all(response.as_bytes()).await;
                    return;
                }

                if method == "GET" && path == "/sse" {
                    // Handle SSE upgrade
                    let response_headers = "HTTP/1.1 200 OK\r\n\
                                            Content-Type: text/event-stream\r\n\
                                            Cache-Control: no-cache\r\n\
                                            Connection: keep-alive\r\n\
                                            Access-Control-Allow-Origin: *\r\n\
                                            Access-Control-Allow-Headers: *\r\n\
                                            Access-Control-Allow-Methods: GET, POST, OPTIONS\r\n\r\n";
                    let _ = socket.write_all(response_headers.as_bytes()).await;

                    // Immediately push endpoint config event to client
                    let endpoint_event = "event: endpoint\ndata: http://127.0.0.1:8080/message\n\n";
                    let _ = socket.write_all(endpoint_event.as_bytes()).await;

                    // Keep connection open and register client channel
                    let (tx, mut rx) = mpsc::unbounded_channel::<String>();
                    register_sse_client(tx);

                    loop {
                        tokio::select! {
                            Some(msg) = rx.recv() => {
                                let formatted_msg = format!("event: message\ndata: {}\n\n", msg);
                                if socket.write_all(formatted_msg.as_bytes()).await.is_err() {
                                    break;
                                }
                            }
                            _ = tokio::time::sleep(tokio::time::Duration::from_secs(30)) => {
                                // Simple ping keep-alive
                                if socket.write_all(b": ping\n\n").await.is_err() {
                                    break;
                                }
                            }
                        }
                    }
                } else if method == "POST" && path == "/message" {
                    // Handle JSON-RPC message over POST
                    let body_start = req_text.find("\r\n\r\n").map(|i| i + 4).unwrap_or(0);
                    let body = &req_text[body_start..];

                    if let Ok(req) = serde_json::from_str::<JsonRpcRequest>(body) {
                        let res = handle_mcp_request(&app_clone, req).await;
                        if let Ok(res_str) = serde_json::to_string(&res) {
                            // Send response back via the SSE channel of all registered clients
                            broadcast_sse_message(&res_str);
                        }
                    }

                    // Acknowledge the post request
                    let ok_response = "HTTP/1.1 200 OK\r\n\
                                       Content-Type: text/plain\r\n\
                                       Content-Length: 2\r\n\
                                       Access-Control-Allow-Origin: *\r\n\
                                       Access-Control-Allow-Headers: *\r\n\
                                       Access-Control-Allow-Methods: GET, POST, OPTIONS\r\n\r\n\
                                       OK";
                    let _ = socket.write_all(ok_response.as_bytes()).await;
                } else {
                    // Not found fallback
                    let nf_response = "HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\nConnection: close\r\n\r\n";
                    let _ = socket.write_all(nf_response.as_bytes()).await;
                }
            });
        }
    });
}

// Safety check to constrain files strictly inside ~/Documents/SchreibFlussVault/
fn safe_vault_path(file_name: &str) -> Result<PathBuf, String> {
    let mut vault_dir = crate::vault::get_vault_dir();
    let path = PathBuf::from(file_name);
    let clean_name = path
        .file_name()
        .ok_or_else(|| "Invalid file name: no file name component found".to_string())?
        .to_os_string();
    vault_dir.push(clean_name);
    Ok(vault_dir)
}

// Central handler for all incoming JSON-RPC requests
async fn handle_mcp_request(app_handle: &AppHandle, req: JsonRpcRequest) -> JsonRpcResponse {
    let response_id = req.id.clone();

    match req.method.as_str() {
        "initialize" => {
            JsonRpcResponse {
                jsonrpc: "2.0".to_string(),
                result: Some(json!({
                    "protocolVersion": "2024-11-05",
                    "capabilities": {
                        "tools": {}
                    },
                    "serverInfo": {
                        "name": "SchreibFluss C1 Embedded Server",
                        "version": "1.0.0"
                    }
                })),
                error: None,
                id: response_id,
            }
        }
        "tools/list" => {
            JsonRpcResponse {
                jsonrpc: "2.0".to_string(),
                result: Some(json!({
                    "tools": [
                        {
                            "name": "get_active_draft_content",
                            "description": "Returns raw text of the active German C1 draft without YAML frontmatter.",
                            "inputSchema": {
                                "type": "object",
                                "properties": {}
                            }
                        },
                        {
                            "name": "get_draft_diff_history",
                            "description": "Accepts 'from_draft' and 'to_draft' indices (1-based); returns a word-level delta visualization of the text modifications between those draft versions.",
                            "inputSchema": {
                                "type": "object",
                                "properties": {
                                    "from_draft": { "type": "integer", "description": "1-based index of starting draft log" },
                                    "to_draft": { "type": "integer", "description": "1-based index of target draft log" }
                                },
                                "required": ["from_draft", "to_draft"]
                            }
                        },
                        {
                            "name": "highlight_errors_in_draft",
                            "description": "Accepts an array of grammar, spelling, or register error items and highlights them inline in the active draft.",
                            "inputSchema": {
                                "type": "object",
                                "properties": {
                                    "errors": {
                                        "type": "array",
                                        "items": {
                                            "type": "object",
                                            "properties": {
                                                "category": { "type": "string", "enum": ["Wortstellung", "Kasus & Deklination", "Semantik & Register", "Konnektoren"] },
                                                "original": { "type": "string", "description": "Exact text range matching error in editor" },
                                                "replacement": { "type": "string", "description": "Proposed German replacement/correction" },
                                                "explanation": { "type": "string", "description": "German explanation for correct usage context" }
                                            },
                                            "required": ["category", "original", "replacement", "explanation"]
                                        }
                                    }
                                },
                                "required": ["errors"]
                            }
                        },
                        {
                            "name": "populate_sidebar_tasklist",
                            "description": "Accepts an array of checklist tasks in German to populate the corrective action sidebar.",
                            "inputSchema": {
                                "type": "object",
                                "properties": {
                                    "tasks": {
                                        "type": "array",
                                        "items": { "type": "string" }
                                    }
                                },
                                "required": ["tasks"]
                            }
                        },
                        {
                            "name": "set_draft_cefr_evaluation",
                            "description": "Updates overall CEFR rating, numeric percentage score, and granular C1 criteria progress bars.",
                            "inputSchema": {
                                "type": "object",
                                "properties": {
                                    "cefr_level": { "type": "string", "enum": ["A1", "A2", "B1", "B2", "C1", "C2"] },
                                    "score": { "type": "integer" },
                                    "aufgabe": { "type": "integer" },
                                    "cohesion": { "type": "integer" },
                                    "vocabulary": { "type": "integer" },
                                    "grammar": { "type": "integer" },
                                    "spelling": { "type": "integer" }
                                },
                                "required": ["cefr_level", "score", "aufgabe", "cohesion", "vocabulary", "grammar"]
                            }
                        },
                        {
                            "name": "list_inactive_documents",
                            "description": "Searches and lists non-active documents (.md) in the vault, with optional CEFR filtering.",
                            "inputSchema": {
                                "type": "object",
                                "properties": {
                                    "cefr_filter": { "type": "string" }
                                }
                            }
                        },
                        {
                            "name": "append_session_behavioral_log",
                            "description": "Appends user learning indicators, emotional states, and performance details into central file user_profile_context.md.",
                            "inputSchema": {
                                "type": "object",
                                "properties": {
                                    "performance_summary": { "type": "string" },
                                    "emotional_state": { "type": "string" },
                                    "learning_markers": {
                                        "type": "array",
                                        "items": { "type": "string" }
                                    }
                                },
                                "required": ["performance_summary", "emotional_state", "learning_markers"]
                            }
                        }
                    ]
                })),
                error: None,
                id: response_id,
            }
        }
        "tools/call" => {
            let params_val = req.params.unwrap_or(Value::Null);
            let tool_name = params_val.get("name").and_then(|v| v.as_str()).unwrap_or("");
            let arguments = params_val.get("arguments").cloned().unwrap_or(Value::Null);

            let result = match tool_name {
                "get_active_draft_content" => execute_get_active_draft().await,
                "get_draft_diff_history" => execute_get_draft_diff_history(arguments).await,
                "highlight_errors_in_draft" => execute_highlight_errors(app_handle, arguments).await,
                "populate_sidebar_tasklist" => execute_populate_sidebar(app_handle, arguments).await,
                "set_draft_cefr_evaluation" => execute_set_cefr_evaluation(app_handle, arguments).await,
                "list_inactive_documents" => execute_list_inactive_documents(arguments).await,
                "append_session_behavioral_log" => execute_append_behavioral_log(arguments).await,
                _ => Err(format!("Tool '{}' not found", tool_name)),
            };

            match result {
                Ok(data) => JsonRpcResponse {
                    jsonrpc: "2.0".to_string(),
                    result: Some(json!({
                        "content": [
                            {
                                "type": "text",
                                "text": data
                            }
                        ]
                    })),
                    error: None,
                    id: response_id,
                },
                Err(e) => JsonRpcResponse {
                    jsonrpc: "2.0".to_string(),
                    result: None,
                    error: Some(JsonRpcError {
                        code: -32602,
                        message: e,
                        data: None,
                    }),
                    id: response_id,
                }
            }
        }
        _ => JsonRpcResponse {
            jsonrpc: "2.0".to_string(),
            result: None,
            error: Some(JsonRpcError {
                code: -32601,
                message: format!("Method '{}' not found", req.method),
                data: None,
            }),
            id: response_id,
        }
    }
}

// Tool Executions
async fn execute_get_active_draft() -> Result<String, String> {
    let active_file = get_active_document();
    let safe_path = safe_vault_path(&active_file)?;

    if !safe_path.exists() {
        return Err(format!("Active draft file '{}' does not exist in vault.", active_file));
    }

    let file_content = fs::read_to_string(&safe_path)
        .map_err(|e| format!("Failed to read active file: {}", e))?;

    // Parse out YAML frontmatter
    let matter = gray_matter::Matter::<gray_matter::engine::YAML>::new();
    let parsed: Result<gray_matter::ParsedEntity<crate::vault::FrontMatter>, _> = matter.parse(&file_content);

    let content = match parsed {
        Ok(p) => p.content,
        Err(_) => file_content,
    };

    Ok(content)
}

async fn execute_get_draft_diff_history(args: Value) -> Result<String, String> {
    let from_draft = args.get("from_draft")
        .and_then(|v| v.as_u64())
        .ok_or_else(|| "Missing required parameter 'from_draft'".to_string())? as u32;

    let to_draft = args.get("to_draft")
        .and_then(|v| v.as_u64())
        .ok_or_else(|| "Missing required parameter 'to_draft'".to_string())? as u32;

    let active_file = get_active_document();
    let safe_path = safe_vault_path(&active_file)?;

    if !safe_path.exists() {
        return Err(format!("Active draft file '{}' does not exist in vault.", active_file));
    }

    // Read draft logs payload using read_document logic
    let doc_payload = crate::vault::read_document(active_file)?;

    // Find draft index matching from_draft and to_draft
    let draft_from = doc_payload.draft_logs.iter()
        .find(|l| l.draft_index == from_draft)
        .ok_or_else(|| format!("Could not find draft with index {}", from_draft))?;

    let draft_to = doc_payload.draft_logs.iter()
        .find(|l| l.draft_index == to_draft)
        .ok_or_else(|| format!("Could not find draft with index {}", to_draft))?;

    // Perform word-level diff
    let diff_result = diff_words(&draft_from.text, &draft_to.text);

    Ok(format!(
        "Vergleich Entwurf {} zu Entwurf {}:\n\n{}",
        from_draft, to_draft, diff_result
    ))
}

fn diff_words(a: &str, b: &str) -> String {
    let words_a: Vec<&str> = a.split_whitespace().collect();
    let words_b: Vec<&str> = b.split_whitespace().collect();
    let n = words_a.len();
    let m = words_b.len();

    let mut dp = vec![vec![0; m + 1]; n + 1];
    for i in 1..=n {
        for j in 1..=m {
            if words_a[i - 1] == words_b[j - 1] {
                dp[i][j] = dp[i - 1][j - 1] + 1;
            } else {
                dp[i][j] = std::cmp::max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
    }

    let mut i = n;
    let mut j = m;
    let mut diff = Vec::new();

    while i > 0 || j > 0 {
        if i > 0 && j > 0 && words_a[i - 1] == words_b[j - 1] {
            diff.push(format!(" {}", words_a[i - 1]));
            i -= 1;
            j -= 1;
        } else if j > 0 && (i == 0 || dp[i][j - 1] >= dp[i - 1][j]) {
            diff.push(format!(" [+{}]", words_b[j - 1]));
            j -= 1;
        } else if i > 0 && (j == 0 || dp[i - 1][j] >= dp[i][j - 1]) {
            diff.push(format!(" [-{}]", words_a[i - 1]));
            i -= 1;
        }
    }

    diff.reverse();
    diff.join("").trim().to_string()
}

async fn execute_highlight_errors(app_handle: &AppHandle, args: Value) -> Result<String, String> {
    let errors = args.get("errors")
        .ok_or_else(|| "Missing required parameter 'errors'".to_string())?;

    if !errors.is_array() {
        return Err("'errors' parameter must be an array of error objects.".to_string());
    }

    // Emit event to the React frontend
    app_handle.emit("mcp-highlight-errors", errors)
        .map_err(|e| format!("Failed to push highlight errors event: {}", e))?;

    Ok(format!("Successfully sent {} errors to frontend highlight overlays.", errors.as_array().unwrap().len()))
}

async fn execute_populate_sidebar(app_handle: &AppHandle, args: Value) -> Result<String, String> {
    let tasks = args.get("tasks")
        .ok_or_else(|| "Missing required parameter 'tasks'".to_string())?;

    if !tasks.is_array() {
        return Err("'tasks' parameter must be an array of strings.".to_string());
    }

    // Emit event to the React frontend
    app_handle.emit("mcp-update-tasklist", tasks)
        .map_err(|e| format!("Failed to push update tasklist event: {}", e))?;

    Ok(format!("Successfully loaded {} task correction items into the sidebar.", tasks.as_array().unwrap().len()))
}

async fn execute_set_cefr_evaluation(app_handle: &AppHandle, args: Value) -> Result<String, String> {
    // Validate fields exist
    let cefr_level = args.get("cefr_level").and_then(|v| v.as_str()).ok_or("Missing or invalid 'cefr_level'")?;
    let score = args.get("score").and_then(|v| v.as_u64()).ok_or("Missing or invalid 'score'")?;

    // Emit event to the React frontend
    app_handle.emit("mcp-update-cefr", args.clone())
        .map_err(|e| format!("Failed to push CEFR evaluation event: {}", e))?;

    Ok(format!("Successfully applied CEFR metrics update. Active level: {}, overall score: {}%.", cefr_level, score))
}

async fn execute_list_inactive_documents(args: Value) -> Result<String, String> {
    let cefr_filter = args.get("cefr_filter").and_then(|v| v.as_str());

    let vault_dir = crate::vault::get_vault_dir();
    let entries = fs::read_dir(&vault_dir)
        .map_err(|e| format!("Failed to read vault directory: {}", e))?;

    let active_file = get_active_document();
    let mut matching_docs = Vec::new();

    for entry in entries {
        if let Ok(entry) = entry {
            let path = entry.path();
            if path.is_file() && path.extension().and_then(|s| s.to_str()) == Some("md") {
                let file_name = path.file_name().and_then(|s| s.to_str()).unwrap_or_default().to_string();
                if file_name == active_file {
                    continue; // Skip the active document
                }

                if let Ok(content) = fs::read_to_string(&path) {
                    let matter = gray_matter::Matter::<gray_matter::engine::YAML>::new();
                    let parsed: Result<gray_matter::ParsedEntity<crate::vault::FrontMatter>, _> = matter.parse(&content);
                    if let Ok(p) = parsed {
                        if let Some(front) = p.data {
                            let mut match_filter = true;

                            let latest_level = front.historical_cefr_scores.last()
                                .and_then(|v| v.get("cefr_level").or_else(|| v.get("level")))
                                .and_then(|v| v.as_str())
                                .unwrap_or("Unknown");

                            if let Some(filter) = cefr_filter {
                                if latest_level.to_lowercase() != filter.to_lowercase() {
                                    match_filter = false;
                                }
                            }

                            if match_filter {
                                matching_docs.push(json!({
                                    "file_name": file_name,
                                    "cefr_level": latest_level,
                                    "draft_count": front.draft_logs.len()
                                }));
                            }
                        }
                    }
                }
            }
        }
    }

    Ok(serde_json::to_string_pretty(&matching_docs).unwrap())
}

async fn execute_append_behavioral_log(args: Value) -> Result<String, String> {
    let performance_summary = args.get("performance_summary").and_then(|v| v.as_str()).unwrap_or("");
    let emotional_state = args.get("emotional_state").and_then(|v| v.as_str()).unwrap_or("");
    let learning_markers = args.get("learning_markers").and_then(|v| v.as_array());

    let mut profile_path = crate::vault::get_vault_dir();
    profile_path.push("user_profile_context.md");

    let timestamp = chrono::Utc::now().to_rfc3339();
    let mut log_entry = format!(
        "\n### Session Behavioral Log - {}\n\n\
         - **Timestamp:** {}\n\
         - **Emotional State:** {}\n\
         - **Performance Summary:** {}\n",
        timestamp, timestamp, emotional_state, performance_summary
    );

    if let Some(markers) = learning_markers {
        log_entry.push_str("- **Learning Markers Flagged:**\n");
        for marker in markers {
            if let Some(m_str) = marker.as_str() {
                log_entry.push_str(&format!("  - {}\n", m_str));
            }
        }
    }

    let mut file_content = if profile_path.exists() {
        fs::read_to_string(&profile_path).unwrap_or_default()
    } else {
        "# SchreibFluss C1 Centralized User Profile & Learning Metrics Context\n\
         This file aggregates dynamic behavioral logs, emotional markers, and learning patterns recorded across sessions.\n".to_string()
    };

    file_content.push_str(&log_entry);

    fs::write(&profile_path, file_content)
        .map_err(|e| format!("Failed to write behavioral log: {}", e))?;

    Ok("Successfully aggregated session behavioral, emotional, and performance markers to user_profile_context.md.".to_string())
}

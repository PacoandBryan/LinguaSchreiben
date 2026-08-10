use std::fs;
use std::path::PathBuf;
use serde::{Serialize, Deserialize};
use serde_json::Value;
use gray_matter::{Matter, ParsedEntity};
use gray_matter::engine::YAML;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct DraftLog {
    pub draft_index: u32,
    pub text: String,
    pub cefr_data: Value,
    #[serde(default)]
    pub timestamp: Option<String>,
}

#[derive(Debug, Serialize, Deserialize, Clone, Default)]
pub struct FrontMatter {
    #[serde(default)]
    pub draft_logs: Vec<DraftLog>,
    #[serde(default)]
    pub historical_cefr_scores: Vec<Value>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct DocumentPayload {
    pub active_draft_text: String,
    pub draft_logs: Vec<DraftLog>,
    pub historical_cefr_scores: Vec<Value>,
}

/// Helper function to convert JSON Value to String representation for CSV
fn json_val_to_string(val: &Value) -> String {
    if let Some(s) = val.as_str() {
        s.to_string()
    } else if let Some(n) = val.as_f64() {
        n.to_string()
    } else if let Some(i) = val.as_i64() {
        i.to_string()
    } else if let Some(b) = val.as_bool() {
        b.to_string()
    } else if val.is_null() {
        String::new()
    } else {
        val.to_string()
    }
}

/// Helper function to get the vault directory path: ~/Documents/SchreibFlussVault/
pub fn get_vault_dir() -> PathBuf {
    if let Ok(test_dir) = std::env::var("SCHREI_TEST_VAULT_DIR") {
        return PathBuf::from(test_dir);
    }
    if let Some(mut document_dir) = dirs::document_dir() {
        document_dir.push("SchreibFlussVault");
        document_dir
    } else {
        let mut path = std::env::current_dir().unwrap_or_default();
        path.push("SchreibFlussVault");
        path
    }
}

/// Helper to ensure the vault directory exists
pub fn ensure_vault_dir() -> std::io::Result<PathBuf> {
    let path = get_vault_dir();
    if !path.exists() {
        fs::create_dir_all(&path)?;
    }
    Ok(path)
}

#[tauri::command]
pub fn read_document(file_name: String) -> Result<DocumentPayload, String> {
    // Keep track of active document for MCP server context
    crate::mcp_server::set_active_document(file_name.clone());

    let mut path = match ensure_vault_dir() {
        Ok(p) => p,
        Err(e) => return Err(format!("Failed to create/access vault directory: {}", e)),
    };
    path.push(&file_name);

    if !path.exists() {
        return Ok(DocumentPayload {
            active_draft_text: String::new(),
            draft_logs: Vec::new(),
            historical_cefr_scores: Vec::new(),
        });
    }

    let file_content = fs::read_to_string(&path)
        .map_err(|e| format!("Failed to read file '{}': {}", file_name, e))?;

    let matter = Matter::<YAML>::new();
    let parsed: Result<ParsedEntity<FrontMatter>, _> = matter.parse(&file_content);

    let (active_draft_text, frontmatter) = match parsed {
        Ok(p) => (p.content, p.data.unwrap_or_default()),
        Err(_) => (file_content.clone(), FrontMatter::default()),
    };

    // Compile historical cefr scores from draft logs if frontmatter list is empty
    let mut historical_cefr_scores = frontmatter.historical_cefr_scores;
    if historical_cefr_scores.is_empty() {
        for log in &frontmatter.draft_logs {
            historical_cefr_scores.push(log.cefr_data.clone());
        }
    }

    Ok(DocumentPayload {
        active_draft_text,
        draft_logs: frontmatter.draft_logs,
        historical_cefr_scores,
    })
}

#[tauri::command]
pub fn save_draft(
    file_name: String,
    text: String,
    draft_index: u32,
    cefr_data: Value,
) -> Result<(), String> {
    // Keep track of active document for MCP server context
    crate::mcp_server::set_active_document(file_name.clone());

    let mut path = match ensure_vault_dir() {
        Ok(p) => p,
        Err(e) => return Err(format!("Failed to create/access vault directory: {}", e)),
    };
    path.push(&file_name);

    let mut frontmatter = FrontMatter::default();
    let active_draft_text = text.clone();

    if path.exists() {
        if let Ok(file_content) = fs::read_to_string(&path) {
            let matter = Matter::<YAML>::new();
            let parsed: Result<ParsedEntity<FrontMatter>, _> = matter.parse(&file_content);
            if let Ok(p) = parsed {
                frontmatter = p.data.unwrap_or_default();
            }
        }
    }

    let timestamp = Some(chrono::Utc::now().to_rfc3339());
    let new_log = DraftLog {
        draft_index,
        text: text.clone(),
        cefr_data: cefr_data.clone(),
        timestamp,
    };

    frontmatter.draft_logs.push(new_log);
    frontmatter.historical_cefr_scores.push(cefr_data);

    let yaml_str = serde_yaml::to_string(&frontmatter)
        .map_err(|e| format!("Failed to serialize frontmatter: {}", e))?;
    let yaml_trimmed = yaml_str.trim_start_matches("---").trim();

    let doc_content = format!("---\n{}\n---\n{}", yaml_trimmed, active_draft_text);

    fs::write(&path, doc_content)
        .map_err(|e| format!("Failed to write to file '{}': {}", file_name, e))?;

    Ok(())
}

#[tauri::command]
pub fn export_analytics_csv() -> Result<String, String> {
    let vault_dir = match ensure_vault_dir() {
        Ok(p) => p,
        Err(e) => return Err(format!("Failed to create/access vault directory: {}", e)),
    };

    let mut csv_path = vault_dir.clone();
    csv_path.push("analytics_history.csv");

    let mut writer = csv::Writer::from_path(&csv_path)
        .map_err(|e| format!("Failed to create CSV writer: {}", e))?;

    writer.write_record(&[
        "file_name",
        "draft_index",
        "timestamp",
        "cefr_level",
        "score",
        "cohesion",
        "vocabulary",
        "grammar",
        "spelling",
    ]).map_err(|e| format!("Failed to write CSV header: {}", e))?;

    let entries = fs::read_dir(&vault_dir)
        .map_err(|e| format!("Failed to read vault directory: {}", e))?;

    for entry in entries {
        let entry = match entry {
            Ok(e) => e,
            Err(_) => continue,
        };
        let path = entry.path();
        if path.is_file() && path.extension().and_then(|s| s.to_str()) == Some("md") {
            let file_name = path.file_name()
                .and_then(|s| s.to_str())
                .unwrap_or_default()
                .to_string();

            if let Ok(file_content) = fs::read_to_string(&path) {
                let matter = Matter::<YAML>::new();
                let parsed: Result<ParsedEntity<FrontMatter>, _> = matter.parse(&file_content);
                if let Ok(p) = parsed {
                    let frontmatter = p.data.unwrap_or_default();
                    for log in frontmatter.draft_logs {
                        let timestamp = log.timestamp.clone().unwrap_or_default();

                        let cefr_level = log.cefr_data.get("cefr_level")
                            .or_else(|| log.cefr_data.get("level"))
                            .and_then(|v: &Value| v.as_str())
                            .unwrap_or("");

                        let score = log.cefr_data.get("score")
                            .map(json_val_to_string)
                            .unwrap_or_default();

                        let cohesion = log.cefr_data.get("cohesion")
                            .map(json_val_to_string)
                            .unwrap_or_default();

                        let vocabulary = log.cefr_data.get("vocabulary")
                            .map(json_val_to_string)
                            .unwrap_or_default();

                        let grammar = log.cefr_data.get("grammar")
                            .map(json_val_to_string)
                            .unwrap_or_default();

                        let spelling = log.cefr_data.get("spelling")
                            .map(json_val_to_string)
                            .unwrap_or_default();

                        writer.write_record(&[
                            &file_name,
                            &log.draft_index.to_string(),
                            &timestamp,
                            cefr_level,
                            &score,
                            &cohesion,
                            &vocabulary,
                            &grammar,
                            &spelling,
                        ]).map_err(|e| format!("Failed to write CSV record: {}", e))?;
                    }
                }
            }
        }
    }

    writer.flush().map_err(|e| format!("Failed to flush CSV: {}", e))?;

    Ok(csv_path.to_string_lossy().to_string())
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;
    use std::path::Path;

    struct TestGuard {
        _temp_dir: tempfile::TempDir,
    }

    impl TestGuard {
        fn new() -> Self {
            let temp_dir = tempfile::tempdir().expect("Failed to create temp directory");
            std::env::set_var("SCHREI_TEST_VAULT_DIR", temp_dir.path().to_str().unwrap());
            Self { _temp_dir: temp_dir }
        }
    }

    #[test]
    fn test_vault_comprehensive_flow() {
        let _guard = TestGuard::new();
        let file_name1 = "doc1.md".to_string();
        let file_name2 = "doc2.md".to_string();

        // 1. Read non-existent document
        let initial = read_document(file_name1.clone()).unwrap();
        assert_eq!(initial.active_draft_text, "");
        assert_eq!(initial.draft_logs.len(), 0);

        // 2. Save first draft for doc1
        let text1 = "First draft content of doc1".to_string();
        let cefr_data1 = json!({
            "cefr_level": "B2",
            "score": 75,
            "cohesion": 70,
            "vocabulary": 80,
            "grammar": 72,
            "spelling": 78
        });

        save_draft(file_name1.clone(), text1.clone(), 1, cefr_data1.clone()).unwrap();

        // 3. Read it back
        let read1 = read_document(file_name1.clone()).unwrap();
        assert_eq!(read1.active_draft_text, text1);
        assert_eq!(read1.draft_logs.len(), 1);
        assert_eq!(read1.draft_logs[0].draft_index, 1);
        assert_eq!(read1.draft_logs[0].text, text1);
        assert_eq!(read1.draft_logs[0].cefr_data["cefr_level"], "B2");
        assert_eq!(read1.historical_cefr_scores.len(), 1);

        // 4. Save second draft for doc1
        let text2 = "Second draft content with improvement of doc1".to_string();
        let cefr_data2 = json!({
            "cefr_level": "C1",
            "score": 88,
            "cohesion": 85,
            "vocabulary": 90,
            "grammar": 86,
            "spelling": 91
        });

        save_draft(file_name1.clone(), text2.clone(), 2, cefr_data2.clone()).unwrap();

        // 5. Read back second time
        let read2 = read_document(file_name1.clone()).unwrap();
        assert_eq!(read2.active_draft_text, text2);
        assert_eq!(read2.draft_logs.len(), 2);
        assert_eq!(read2.draft_logs[0].text, text1);
        assert_eq!(read2.draft_logs[1].text, text2);
        assert_eq!(read2.draft_logs[1].cefr_data["cefr_level"], "C1");
        assert_eq!(read2.historical_cefr_scores.len(), 2);

        // 6. Save a draft for doc2
        let text_doc2 = "This is some doc2 content".to_string();
        let cefr_doc2 = json!({
            "cefr_level": "C1",
            "score": 90,
            "cohesion": 88,
            "vocabulary": 92,
            "grammar": 89,
            "spelling": 91
        });
        save_draft(file_name2.clone(), text_doc2, 1, cefr_doc2).unwrap();

        // 7. Export analytics CSV
        let csv_path_str = export_analytics_csv().unwrap();
        let csv_path = Path::new(&csv_path_str);
        assert!(csv_path.exists());

        // 8. Read CSV and assert structure/content
        let csv_content = fs::read_to_string(csv_path).unwrap();
        assert!(csv_content.contains("file_name,draft_index,timestamp,cefr_level,score,cohesion,vocabulary,grammar,spelling"));
        assert!(csv_content.contains("doc1.md"));
        assert!(csv_content.contains("doc2.md"));
        assert!(csv_content.contains("B2"));
        assert!(csv_content.contains("C1"));
        assert!(csv_content.contains("75"));
        assert!(csv_content.contains("88"));
        assert!(csv_content.contains("90"));
    }
}

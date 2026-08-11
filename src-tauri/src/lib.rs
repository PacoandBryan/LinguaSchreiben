pub mod vault;
pub mod mcp_server;
pub mod license;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .setup(|app| {
            // Start the local embedded MCP server running on Stdio and HTTP SSE (port 8080)
            mcp_server::start_mcp_server(app.handle().clone());
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            vault::read_document,
            vault::save_draft,
            vault::export_analytics_csv,
            license::validate_license_key,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

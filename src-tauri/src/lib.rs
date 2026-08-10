pub mod vault;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .invoke_handler(tauri::generate_handler![
            vault::read_document,
            vault::save_draft,
            vault::export_analytics_csv,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

use std::process::{Command, Stdio, Child};
use std::sync::Mutex;
use tauri::{Manager, Emitter};

static ENGINE_PORT: &str = "4981";

#[derive(Default)]
struct EngineState {
  child: Mutex<Option<Child>>,
}

#[tauri::command]
fn engine_status() -> String {
  format!("engine-port:{}", ENGINE_PORT)
}

fn start_engine(app: &tauri::AppHandle, state: &EngineState) {
  let node = "/opt/homebrew/bin/node";
  let script = app.path().resolve("../Resources/engine-server.js", tauri::path::BaseDirectory::Resource).unwrap();
  let child = Command::new(node)
    .arg(script)
    .env("ENGINE_PORT", ENGINE_PORT)
    .stdout(Stdio::null())
    .stderr(Stdio::null())
    .spawn();

  if let Ok(proc) = child {
    *state.child.lock().unwrap() = Some(proc);
    let _ = app.emit("engine-ready", format!("http://127.0.0.1:{}", ENGINE_PORT));
  }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .plugin(tauri_plugin_log::Builder::default().build())
    .manage(EngineState::default())
    .setup(|app| {
      let handle = app.handle().clone();
      let state = app.state::<EngineState>();
      start_engine(&handle, &state);
      Ok(())
    })
    .invoke_handler(tauri::generate_handler![engine_status])
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}

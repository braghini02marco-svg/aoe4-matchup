//! Backend minimale: fa da proxy verso le API pubbliche di aoe4world.com
//! e porta la finestra in primo piano quando parte una partita.
//! Non legge la memoria del gioco né tocca i suoi file: solo HTTP pubblico.

use std::time::Duration;
use tauri::{Manager, State, WebviewWindow};

const API_BASE: &str = "https://aoe4world.com/api/v0/";

struct Http(reqwest::Client);

/// GET su un percorso relativo dell'API aoe4world (es. "players/123/games/last").
/// Accetta solo percorsi relativi, così il frontend non può chiamare altri host.
#[tauri::command]
async fn api_get(http: State<'_, Http>, path: String) -> Result<serde_json::Value, String> {
    if path.contains("://") || path.starts_with('/') || path.contains("..") {
        return Err("percorso non valido".into());
    }
    let url = format!("{API_BASE}{path}");
    let res = http.0.get(&url).send().await.map_err(|e| e.to_string())?;
    let status = res.status();
    if status.as_u16() == 404 {
        return Ok(serde_json::Value::Null);
    }
    if !status.is_success() {
        return Err(format!("aoe4world ha risposto {status}"));
    }
    res.json::<serde_json::Value>().await.map_err(|e| e.to_string())
}

/// Mostra, de-minimizza e mette a fuoco la finestra (opzionalmente sempre in primo piano).
#[tauri::command]
fn bring_to_front(window: WebviewWindow, always_on_top: bool) -> Result<(), String> {
    let _ = window.show();
    let _ = window.unminimize();
    window
        .set_always_on_top(always_on_top)
        .map_err(|e| e.to_string())?;
    window.set_focus().map_err(|e| e.to_string())
}

#[tauri::command]
fn set_always_on_top(window: WebviewWindow, value: bool) -> Result<(), String> {
    window.set_always_on_top(value).map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let client = reqwest::Client::builder()
        .user_agent(concat!("aoe4-matchup/", env!("CARGO_PKG_VERSION")))
        .timeout(Duration::from_secs(15))
        .build()
        .expect("impossibile creare il client HTTP");

    tauri::Builder::default()
        .manage(Http(client))
        .invoke_handler(tauri::generate_handler![api_get, bring_to_front, set_always_on_top])
        .setup(|app| {
            if let Some(w) = app.get_webview_window("main") {
                let _ = w.set_title("AoE4 Matchup");
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("errore durante l'avvio dell'app");
}

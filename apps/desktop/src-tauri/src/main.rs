#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod lcu;
mod live;
mod view;

use tauri::{Emitter, Manager, PhysicalPosition};
use tauri_plugin_window_state::{AppHandleExt, StateFlags};
use tauri_plugin_global_shortcut::{Code, Modifiers, Shortcut, ShortcutState};

const DATA_URL: &str = "https://aram-mayhem-guide.vercel.app/overlay.json";

/// The overlay data, fetched here because the page itself may not read another origin.
/// Returns the url too, so the page can load images from the same site.
#[tauri::command]
async fn overlay_data() -> Result<(String, String), String> {
    let url = std::env::var("ARAM_DATA_URL").unwrap_or_else(|_| DATA_URL.into());
    let body = reqwest::get(&url)
        .await
        .and_then(|r| r.error_for_status())
        .map_err(|e| e.to_string())?
        .text()
        .await
        .map_err(|e| e.to_string())?;
    Ok((url, body))
}

/// Clicks pass through to the game except while the player is moving the overlay.
#[tauri::command]
fn set_editing(app: tauri::AppHandle, window: tauri::WebviewWindow, editing: bool) -> Result<(), String> {
    window.set_ignore_cursor_events(!editing).map_err(|e| e.to_string())?;
    if editing {
        window.set_focus().map_err(|e| e.to_string())?;
    } else {
        // The plugin only saves on a clean exit; save now so a crash keeps the new spot.
        app.save_window_state(StateFlags::all()).map_err(|e| e.to_string())?;
    }
    Ok(())
}

fn main() {
    let ctrl_shift = Some(Modifiers::CONTROL | Modifiers::SHIFT);
    let (cycle_view, style, edit, opacity) = (
        Shortcut::new(ctrl_shift, Code::KeyA),
        Shortcut::new(ctrl_shift, Code::KeyS),
        Shortcut::new(ctrl_shift, Code::KeyD),
        Shortcut::new(ctrl_shift, Code::KeyF),
    );

    // The window stays open while "hidden": the page draws nothing, and clicks pass through anyway.
    let view = std::sync::Mutex::new(view::View::Full);

    tauri::Builder::default()
        .plugin(tauri_plugin_window_state::Builder::default().build())
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_shortcuts([cycle_view, style, edit, opacity])
                .expect("shortcuts")
                .with_handler(move |app, shortcut, event| {
                    if event.state() != ShortcutState::Pressed {
                        return;
                    }
                    let Some(window) = app.get_webview_window("main") else { return };
                    let mut current = view.lock().unwrap_or_else(|e| e.into_inner());
                    if *shortcut == cycle_view {
                        *current = current.next();
                        let _ = window.emit("view", *current);
                    } else if *shortcut == style {
                        let _ = window.emit("cycle-style", ());
                    } else if *shortcut == opacity {
                        let _ = window.emit("cycle-opacity", ());
                    } else if *shortcut == edit {
                        // Moving a hidden overlay makes no sense: bring the full one back first.
                        if *current == view::View::Hidden {
                            *current = view::View::Full;
                            let _ = window.emit("view", *current);
                        }
                        let _ = window.emit("toggle-edit", ());
                    }
                })
                .build(),
        )
        .invoke_handler(tauri::generate_handler![overlay_data, set_editing])
        .setup(|app| {
            let window = app.get_webview_window("main").expect("main window");
            // First run only: start at the top right; afterwards the saved position wins.
            // Name of the window-state plugin's default file.
            let saved = app.path().app_config_dir().map(|d| d.join(".window-state.json").exists()).unwrap_or(false);
            if !saved {
                if let Some(monitor) = window.current_monitor()? {
                    let width = window.outer_size()?.width as i32;
                    let (origin, size) = (monitor.position(), monitor.size());
                    window.set_position(PhysicalPosition::new(origin.x + size.width as i32 - width - 24, origin.y + 72))?;
                }
            }
            window.set_ignore_cursor_events(true)?;
            tauri::async_runtime::spawn(live::watch(app.handle().clone()));
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running the overlay");
}

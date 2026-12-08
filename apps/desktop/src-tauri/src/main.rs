#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod lcu;
mod live;
mod view;

use std::sync::Mutex;
use tauri::menu::{CheckMenuItem, Menu, MenuItem, PredefinedMenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Emitter, Manager, PhysicalPosition};
use tauri_plugin_autostart::ManagerExt;
use tauri_plugin_global_shortcut::{Code, Modifiers, Shortcut, ShortcutState};
use tauri_plugin_opener::OpenerExt;
use tauri_plugin_window_state::{AppHandleExt, StateFlags};
use view::View;

const DATA_URL: &str = "https://aram-mayhem-guide.vercel.app/overlay.json";
const SITE_URL: &str = "https://aram-mayhem-guide.vercel.app";

/// Steps the shared view (hotkeys and the tray both change it) and tells the page.
fn change_view(app: &AppHandle, step: impl FnOnce(View) -> View) -> View {
    let state = app.state::<Mutex<View>>();
    let mut current = state.lock().unwrap_or_else(|e| e.into_inner());
    *current = step(*current);
    let _ = app.emit("view", *current);
    *current
}

/// Moving a hidden overlay makes no sense: bring the full one back first.
fn toggle_edit(app: &AppHandle) {
    change_view(app, |v| if v == View::Hidden { View::Full } else { v });
    let _ = app.emit("toggle-edit", ());
}

fn tray(app: &tauri::App) -> tauri::Result<()> {
    let autostart = app.autolaunch().is_enabled().unwrap_or(false);
    let show = MenuItem::with_id(app, "show", "Ẩn / Hiện", true, None::<&str>)?;
    let edit = MenuItem::with_id(app, "edit", "Chỉnh vị trí", true, None::<&str>)?;
    let site = MenuItem::with_id(app, "site", "Mở web", true, None::<&str>)?;
    let start = CheckMenuItem::with_id(app, "autostart", "Khởi động cùng Windows", true, autostart, None::<&str>)?;
    let quit = MenuItem::with_id(app, "quit", "Thoát", true, None::<&str>)?;
    let (sep1, sep2) = (PredefinedMenuItem::separator(app)?, PredefinedMenuItem::separator(app)?);
    let menu = Menu::with_items(app, &[&show, &edit, &site, &sep1, &start, &sep2, &quit])?;
    TrayIconBuilder::new()
        .icon(app.default_window_icon().cloned().expect("app icon"))
        .tooltip("ARAM Hỗn Loạn")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(move |app, event| match event.id().as_ref() {
            "show" => { change_view(app, View::toggle); }
            "edit" => toggle_edit(app),
            "site" => { let _ = app.opener().open_url(SITE_URL, None::<&str>); }
            "autostart" => {
                let launch = app.autolaunch();
                let on = launch.is_enabled().unwrap_or(false);
                let _ = if on { launch.disable() } else { launch.enable() };
                let _ = start.set_checked(launch.is_enabled().unwrap_or(!on));
            }
            "quit" => {
                let _ = app.save_window_state(StateFlags::all());
                app.exit(0);
            }
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click { button: MouseButton::Left, button_state: MouseButtonState::Up, .. } = event {
                change_view(tray.app_handle(), View::toggle);
            }
        })
        .build(app)?;
    Ok(())
}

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
    tauri::Builder::default()
        .manage(Mutex::new(View::Full))
        .plugin(tauri_plugin_window_state::Builder::default().build())
        .plugin(tauri_plugin_autostart::Builder::new().build())
        .plugin(tauri_plugin_opener::init())
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_shortcuts([cycle_view, style, edit, opacity])
                .expect("shortcuts")
                .with_handler(move |app, shortcut, event| {
                    if event.state() != ShortcutState::Pressed {
                        return;
                    }
                    if *shortcut == cycle_view {
                        change_view(app, View::next);
                    } else if *shortcut == style {
                        let _ = app.emit("cycle-style", ());
                    } else if *shortcut == opacity {
                        let _ = app.emit("cycle-opacity", ());
                    } else if *shortcut == edit {
                        toggle_edit(app);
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
            tray(app)?;
            tauri::async_runtime::spawn(live::watch(app.handle().clone()));
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running the overlay");
}

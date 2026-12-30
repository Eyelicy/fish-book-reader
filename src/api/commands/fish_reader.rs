use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::{Mutex, OnceLock};
use std::time::Duration;
use std::path::PathBuf;

use serde::{Deserialize, Serialize};
use serde_json::Value;
use tauri::{
    AppHandle, Emitter, LogicalPosition, LogicalSize, Manager, WebviewUrl, WebviewWindowBuilder,
};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, ShortcutState};

const FISH_READER_WINDOW_LABEL: &str = "fish-reader";
const DEFAULT_READER_WIDTH: f64 = 835.0;
const DEFAULT_READER_HEIGHT: f64 = 279.0;

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct FishReaderBounds {
    pub width: f64,
    pub height: f64,
    pub x: f64,
    pub y: f64,
}

impl Default for FishReaderBounds {
    fn default() -> Self {
        Self {
            width: DEFAULT_READER_WIDTH,
            height: DEFAULT_READER_HEIGHT,
            x: 0.0,
            y: 0.0,
        }
    }
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FishReaderWindowOptions {
    #[serde(default = "default_true")]
    pub remember_window_size: bool,
    #[serde(default)]
    pub window_bounds: Option<FishReaderBounds>,
    #[serde(default = "default_true")]
    pub resizable: bool,
}

impl Default for FishReaderWindowOptions {
    fn default() -> Self {
        Self {
            remember_window_size: true,
            window_bounds: None,
            resizable: true,
        }
    }
}

fn default_true() -> bool {
    true
}

fn book_context() -> &'static Mutex<Option<Value>> {
    static BOOK: OnceLock<Mutex<Option<Value>>> = OnceLock::new();
    BOOK.get_or_init(|| Mutex::new(None))
}

fn shortcut_store() -> &'static Mutex<Option<[String; 3]>> {
    static SHORTCUTS: OnceLock<Mutex<Option<[String; 3]>>> = OnceLock::new();
    SHORTCUTS.get_or_init(|| Mutex::new(None))
}

fn auto_page_generation() -> &'static AtomicU64 {
    static GENERATION: AtomicU64 = AtomicU64::new(0);
    &GENERATION
}

fn webview_data_dir() -> &'static OnceLock<PathBuf> {
    static WEBVIEW_DIR: OnceLock<PathBuf> = OnceLock::new();
    &WEBVIEW_DIR
}

pub fn set_webview_data_dir(path: PathBuf) {
    let _ = webview_data_dir().set(path);
}

fn reader_window(app: &AppHandle) -> Result<tauri::WebviewWindow, String> {
    app.get_webview_window(FISH_READER_WINDOW_LABEL)
        .ok_or_else(|| "Fish-book 阅读窗口尚未创建".to_string())
}

/// 在应用启动阶段预先创建隐藏阅读窗，对应 Fish-book 主进程的
/// `createReadWindow()`。动态临时创建 WebView2 子窗在部分环境会失败；预创建后，
/// 点击书籍只需要恢复显示，行为与正式版一致。
pub fn create_hidden_reader_window(app: &AppHandle) -> Result<(), String> {
    if app.get_webview_window(FISH_READER_WINDOW_LABEL).is_some() {
        return Ok(());
    }
    let bounds = default_reader_bounds(app);
    let mut builder = WebviewWindowBuilder::new(
        app,
        FISH_READER_WINDOW_LABEL,
        WebviewUrl::App("index.html".into()),
    )
    .title("Fish-book Reader")
    .inner_size(bounds.width, bounds.height)
    .min_inner_size(32.0, 40.0)
    .decorations(false)
    .transparent(true)
    .resizable(true)
    .always_on_top(true)
    .skip_taskbar(true)
    .shadow(false)
    .visible(false)
    .initialization_script("window.__FISH_BOOK_READER_WINDOW__ = true;");

    #[cfg(target_os = "windows")]
    {
        if let Some(data_dir) = webview_data_dir().get() {
            builder = builder
                .data_directory(data_dir.clone())
                // 与主窗（desktop/src-tauri/src/main.rs）保持完全一致的 WebView2
                // 环境参数。共用同一 user data folder 时，两套环境选项必须一致，
                // 否则 CreateCoreWebView2Environment 会返回 0x8007139F
                // ERROR_INVALID_STATE（组或资源的状态不正确）。
                .additional_browser_args(
                    "--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection,Translate,OptimizationHints,MediaRouter,DialMediaRouteProvider,InterestFeedContentSuggestions,AutofillServerCommunication,HeavyAdIntervention \
                     --disable-background-networking \
                     --disable-component-update \
                     --disable-sync \
                     --disable-domain-reliability \
                     --disable-default-apps \
                     --disk-cache-size=16777216 \
                     --js-flags=--optimize-for-size",
                );
        }
    }

    let window = builder
        .build()
        .map_err(|error| format!("预创建 Fish-book 阅读窗口失败：{error}"))?;
    apply_window_bounds(&window, bounds);
    Ok(())
}

fn normalize_shortcut(raw: &str) -> Result<String, String> {
    let parts: Vec<&str> = raw
        .split('+')
        .map(str::trim)
        .filter(|part| !part.is_empty())
        .collect();
    if parts.is_empty() {
        return Err("快捷键不能为空".to_string());
    }

    let mut normalized = Vec::with_capacity(parts.len());
    for (index, part) in parts.iter().enumerate() {
        let lower = part.to_ascii_lowercase();
        let is_last = index == parts.len() - 1;
        let value = if is_last {
            match lower.as_str() {
                "space" => "Space".to_string(),
                "arrowup" => "ArrowUp".to_string(),
                "arrowdown" => "ArrowDown".to_string(),
                "arrowleft" => "ArrowLeft".to_string(),
                "arrowright" => "ArrowRight".to_string(),
                "pagedown" => "PageDown".to_string(),
                "pageup" => "PageUp".to_string(),
                "home" => "Home".to_string(),
                "end" => "End".to_string(),
                "insert" => "Insert".to_string(),
                "delete" => "Delete".to_string(),
                "enter" => "Enter".to_string(),
                "backspace" => "Backspace".to_string(),
                _ if lower.starts_with('f')
                    && lower[1..].parse::<u8>().is_ok_and(|number| (1..=24).contains(&number)) =>
                {
                    lower.to_ascii_uppercase()
                }
                _ if part.chars().count() == 1 => part.to_ascii_uppercase(),
                _ => part.to_string(),
            }
        } else {
            match lower.as_str() {
                "ctrl" | "control" => "Control".to_string(),
                "alt" | "option" => "Alt".to_string(),
                "shift" => "Shift".to_string(),
                "cmd" | "command" | "super" | "meta" | "win" => "Super".to_string(),
                "commandorcontrol" | "cmdorctrl" => "CommandOrControl".to_string(),
                _ => return Err(format!("不支持的快捷键修饰键：{part}")),
            }
        };
        normalized.push(value);
    }

    Ok(normalized.join("+"))
}

fn unregister_shortcut_spec(app: &AppHandle, raw: &str) {
    let Ok(normalized) = normalize_shortcut(raw) else {
        return;
    };
    let Ok(parsed) = normalized.parse::<tauri_plugin_global_shortcut::Shortcut>() else {
        return;
    };
    let _ = app.global_shortcut().unregister(parsed);
}

fn show_or_hide_reader(app: &AppHandle) {
    let app_handle = app.clone();
    let _ = app.run_on_main_thread(move || {
        let Some(window) = app_handle.get_webview_window(FISH_READER_WINDOW_LABEL) else {
            return;
        };
        if window.is_visible().unwrap_or(false) {
            let _ = window.hide();
        } else {
            let _ = window.show();
            let _ = window.set_focus();
        }
    });
}

fn register_shortcut_set(app: &AppHandle, shortcuts: &[String; 3]) -> Result<(), String> {
    let normalized: Vec<String> = shortcuts
        .iter()
        .map(|value| normalize_shortcut(value))
        .collect::<Result<Vec<_>, _>>()?;
    if normalized[0] == normalized[1]
        || normalized[0] == normalized[2]
        || normalized[1] == normalized[2]
    {
        return Err("Fish-book 阅读快捷键不能重复".to_string());
    }

    let registered: Vec<_> = normalized
        .iter()
        .map(|value| {
            value
                .parse::<tauri_plugin_global_shortcut::Shortcut>()
                .map_err(|_| format!("快捷键格式无效：{value}"))
        })
        .collect::<Result<Vec<_>, _>>()?;

    for (index, shortcut) in registered.iter().copied().enumerate() {
        let result = app.global_shortcut().on_shortcut(shortcut, move |app, _, event| {
            if event.state != ShortcutState::Pressed {
                return;
            }
            match index {
                0 => {
                    let _ = app.emit_to(FISH_READER_WINDOW_LABEL, "fish-reader-prev", ());
                }
                1 => {
                    let _ = app.emit_to(FISH_READER_WINDOW_LABEL, "fish-reader-next", ());
                }
                _ => show_or_hide_reader(app),
            }
        });
        if let Err(error) = result {
            for previous in registered.iter().take(index).copied() {
                let _ = app.global_shortcut().unregister(previous);
            }
            return Err(format!("快捷键注册失败：{error}"));
        }
    }
    Ok(())
}

fn unregister_stored_shortcuts(app: &AppHandle) {
    let Ok(guard) = shortcut_store().lock() else {
        return;
    };
    if let Some(previous) = guard.as_ref() {
        for shortcut in previous {
            unregister_shortcut_spec(app, shortcut);
        }
    }
}

/// 在老板键重新注册（会清空全局快捷键）之后恢复 Fish-book 阅读快捷键。
pub fn reapply_shortcuts(app: &AppHandle) {
    let Ok(guard) = shortcut_store().lock() else {
        return;
    };
    let Some(shortcuts) = guard.as_ref() else {
        return;
    };
    let _ = register_shortcut_set(app, shortcuts);
}

fn default_reader_bounds(app: &AppHandle) -> FishReaderBounds {
    let logical_width = app
        .primary_monitor()
        .ok()
        .flatten()
        .map(|monitor| monitor.size().width as f64 / monitor.scale_factor())
        .unwrap_or(1920.0);
    FishReaderBounds {
        width: DEFAULT_READER_WIDTH,
        height: DEFAULT_READER_HEIGHT,
        x: ((logical_width - DEFAULT_READER_WIDTH) / 2.0).max(0.0),
        y: 0.0,
    }
}

fn apply_window_bounds(window: &tauri::WebviewWindow, bounds: FishReaderBounds) {
    let mut bounds = bounds;
    let monitor = window
        .current_monitor()
        .ok()
        .flatten()
        .or_else(|| window.primary_monitor().ok().flatten());
    if let Some(monitor) = monitor {
        let scale = monitor.scale_factor();
        let monitor_width = monitor.size().width as f64 / scale;
        let monitor_height = monitor.size().height as f64 / scale;
        bounds.width = bounds.width.clamp(32.0, monitor_width.max(32.0));
        bounds.height = bounds.height.clamp(40.0, monitor_height.max(40.0));
        // x=0/y=0 是配置里的“尚未定位”默认值。首次打开时放在顶部居中位置，
        // 确保窗口不会落在屏幕外或被其他窗口遮住。
        if bounds.x == 0.0 && bounds.y == 0.0 {
            bounds.x = ((monitor_width - bounds.width) / 2.0).max(0.0);
            bounds.y = 0.0;
        } else {
            bounds.x = bounds.x.clamp(0.0, (monitor_width - bounds.width).max(0.0));
            bounds.y = bounds.y.clamp(0.0, (monitor_height - bounds.height).max(0.0));
        }
    }
    let _ = window.set_size(LogicalSize::new(bounds.width, bounds.height));
    let _ = window.set_position(LogicalPosition::new(bounds.x, bounds.y));
}

#[tauri::command]
pub fn open_fish_reader_window(
    app: AppHandle,
    book: Value,
    options: Option<FishReaderWindowOptions>,
) -> Result<(), String> {
    let options = options.unwrap_or_default();
    *book_context()
        .lock()
        .map_err(|_| "无法写入 Fish-book 阅读上下文".to_string())? = Some(book.clone());

    create_hidden_reader_window(&app)?;
    let window = reader_window(&app)?;
    let _ = window.set_resizable(options.resizable);
    let _ = window.set_always_on_top(true);
    if options.remember_window_size {
        if let Some(bounds) = options.window_bounds {
            apply_window_bounds(&window, bounds);
        }
    }
    let _ = app.emit_to(FISH_READER_WINDOW_LABEL, "fish-reader-book", &book);
    let _ = app.emit_to(FISH_READER_WINDOW_LABEL, "fish-reader-opened", ());
    let _ = window.unminimize();
    window.show().map_err(|error| error.to_string())?;
    let _ = window.set_focus();
    if !window.is_visible().unwrap_or(false) {
        return Err("Fish-book 阅读窗口存在但未能恢复显示".to_string());
    }

    Ok(())
}

/// 只有阅读窗前端已经挂载并拿到书籍上下文后，才隐藏主窗口。
/// 这样安装版即使遇到 WebView2/资源加载失败，也不会出现主窗消失且没有阅读窗。
#[tauri::command]
pub fn confirm_fish_reader_ready(app: AppHandle) -> Result<(), String> {
    let reader = reader_window(&app)?;
    if !reader.is_visible().unwrap_or(false) {
        return Err("Fish-book 阅读窗口尚不可见".to_string());
    }
    if let Some(main) = app.get_webview_window("main") {
        main.hide().map_err(|error| error.to_string())?;
    }
    Ok(())
}

#[tauri::command]
pub fn get_fish_reader_book() -> Option<Value> {
    book_context().lock().ok().and_then(|context| context.clone())
}

#[tauri::command]
pub fn hide_fish_reader_window(app: AppHandle) -> Result<(), String> {
    reader_window(&app)?.hide().map_err(|error| error.to_string())
}

#[tauri::command]
pub fn set_fish_reader_resizable(app: AppHandle, resizable: bool) -> Result<(), String> {
    reader_window(&app)?
        .set_resizable(resizable)
        .map_err(|error| error.to_string())
}

#[tauri::command]
pub fn set_fish_reader_window_bounds(
    app: AppHandle,
    bounds: FishReaderBounds,
) -> Result<(), String> {
    apply_window_bounds(&reader_window(&app)?, bounds);
    Ok(())
}

#[tauri::command]
pub fn configure_fish_reader_shortcuts(
    app: AppHandle,
    key1: String,
    key2: String,
    key3: String,
) -> Result<(), String> {
    let next = [key1, key2, key3];
    let normalized: Vec<String> = next
        .iter()
        .map(|value| normalize_shortcut(value))
        .collect::<Result<Vec<_>, _>>()?;
    let canonical: [String; 3] = [
        normalized[0].clone(),
        normalized[1].clone(),
        normalized[2].clone(),
    ];

    unregister_stored_shortcuts(&app);
    if let Err(error) = register_shortcut_set(&app, &canonical) {
        reapply_shortcuts(&app);
        return Err(error);
    }
    *shortcut_store()
        .lock()
        .map_err(|_| "无法保存 Fish-book 快捷键".to_string())? = Some(canonical);
    Ok(())
}

#[tauri::command]
pub fn start_fish_reader_auto_page(app: AppHandle, interval_seconds: f64) -> Result<(), String> {
    let interval = interval_seconds.clamp(0.5, 999.0);
    let generation = auto_page_generation().fetch_add(1, Ordering::SeqCst) + 1;
    tauri::async_runtime::spawn(async move {
        loop {
            tokio::time::sleep(Duration::from_secs_f64(interval)).await;
            if auto_page_generation().load(Ordering::SeqCst) != generation {
                break;
            }
            let _ = app.emit_to(FISH_READER_WINDOW_LABEL, "fish-reader-next", ());
        }
    });
    Ok(())
}

#[tauri::command]
pub fn stop_fish_reader_auto_page() {
    auto_page_generation().fetch_add(1, Ordering::SeqCst);
}

#[cfg(test)]
mod tests {
    use super::normalize_shortcut;

    #[test]
    fn normalizes_fish_book_shortcut_strings() {
        assert_eq!(normalize_shortcut("alt + z").unwrap(), "Alt+Z");
        assert_eq!(normalize_shortcut("ctrl + alt + c").unwrap(), "Control+Alt+C");
        assert_eq!(normalize_shortcut("Alt+F5").unwrap(), "Alt+F5");
    }

    #[test]
    fn rejects_unknown_modifier() {
        assert!(normalize_shortcut("hyper+z").is_err());
    }
}

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use base64::{engine::general_purpose::STANDARD, Engine as _};
use std::fs;
use std::path::Path;
use tauri::ipc::Response;

const MAX_FILE_BYTES: u64 = 128 * 1024 * 1024;

#[tauri::command]
fn read_file(path: String) -> Result<Response, String> {
    let target = Path::new(&path);
    let meta = fs::metadata(target).map_err(|e| format!("读取文件失败：{e}"))?;
    if !meta.is_file() {
        return Err("请选择有效的文件".to_string());
    }
    if meta.len() > MAX_FILE_BYTES {
        return Err("文件过大（上限 128 MB）".to_string());
    }
    let bytes = fs::read(target).map_err(|e| format!("读取文件失败：{e}"))?;
    Ok(Response::new(bytes))
}

#[tauri::command]
fn write_file(path: String, data_base64: String) -> Result<(), String> {
    let bytes = STANDARD
        .decode(data_base64.as_bytes())
        .map_err(|e| format!("数据编码无效：{e}"))?;
    let target = Path::new(&path);
    if let Some(parent) = target.parent() {
        if !parent.as_os_str().is_empty() && !parent.exists() {
            fs::create_dir_all(parent).map_err(|e| format!("创建目录失败：{e}"))?;
        }
    }
    fs::write(target, bytes).map_err(|e| format!("写入文件失败：{e}"))
}

/// First existing file passed on the command line (used by file associations).
#[tauri::command]
fn get_launch_file() -> Option<String> {
    std::env::args().skip(1).find(|arg| {
        !arg.starts_with('-') && {
            let path = Path::new(arg);
            path.is_file()
        }
    })
}

#[cfg(windows)]
mod associations {
    use std::ffi::{c_void, OsStr};
    use std::os::windows::ffi::OsStrExt;
    use std::ptr;

    #[link(name = "advapi32")]
    extern "system" {
        fn RegCreateKeyExW(
            hkey: *mut c_void,
            sub_key: *const u16,
            reserved: u32,
            class: *mut u16,
            options: u32,
            sam: u32,
            security_attributes: *mut c_void,
            result: *mut *mut c_void,
            disposition: *mut u32,
        ) -> i32;
        fn RegOpenKeyExW(
            hkey: *mut c_void,
            sub_key: *const u16,
            options: u32,
            sam: u32,
            result: *mut *mut c_void,
        ) -> i32;
        fn RegSetValueExW(
            hkey: *mut c_void,
            value_name: *const u16,
            reserved: u32,
            value_type: u32,
            data: *const u8,
            data_size: u32,
        ) -> i32;
        fn RegQueryValueExW(
            hkey: *mut c_void,
            value_name: *const u16,
            reserved: *mut u32,
            value_type: *mut u32,
            data: *mut u8,
            data_size: *mut u32,
        ) -> i32;
        fn RegCloseKey(hkey: *mut c_void) -> i32;
        fn RegDeleteTreeW(hkey: *mut c_void, sub_key: *const u16) -> i32;
    }

    const HKEY_CURRENT_USER: usize = 0x8000_0001;
    const KEY_READ: u32 = 0x20019;
    const KEY_WRITE: u32 = 0x20006;
    const REG_OPTION_NON_VOLATILE: u32 = 0;
    const REG_SZ: u32 = 1;
    const ERROR_SUCCESS: i32 = 0;
    const ERROR_FILE_NOT_FOUND: i32 = 2;

    fn hkey_current_user() -> *mut c_void {
        HKEY_CURRENT_USER as *mut c_void
    }

    fn to_wide(value: &str) -> Vec<u16> {
        OsStr::new(value)
            .encode_wide()
            .chain(std::iter::once(0))
            .collect()
    }

    pub fn normalize_ext(ext: &str) -> Result<&'static str, String> {
        let clean = ext.trim().trim_start_matches('.').to_ascii_lowercase();
        match clean.as_str() {
            "mmap" => Ok("mmap"),
            "xmind" => Ok("xmind"),
            _ => Err(format!("不支持的文件类型：{ext}")),
        }
    }

    fn prog_id(ext: &str) -> String {
        format!("MindMap.{ext}")
    }

    fn ext_key(ext: &str) -> String {
        format!("Software\\Classes\\.{ext}")
    }

    fn prog_key(ext: &str) -> String {
        format!("Software\\Classes\\MindMap.{ext}")
    }

    fn create_key(subkey: &str, sam: u32) -> Result<*mut c_void, String> {
        let wide = to_wide(subkey);
        let mut handle: *mut c_void = ptr::null_mut();
        let mut disposition: u32 = 0;
        let rc = unsafe {
            RegCreateKeyExW(
                hkey_current_user(),
                wide.as_ptr(),
                0,
                ptr::null_mut(),
                REG_OPTION_NON_VOLATILE,
                sam,
                ptr::null_mut(),
                &mut handle,
                &mut disposition,
            )
        };
        if rc != ERROR_SUCCESS {
            return Err(format!("无法创建注册表项 {subkey}（错误码 {rc}）"));
        }
        Ok(handle)
    }

    fn open_key(subkey: &str, sam: u32) -> Result<Option<*mut c_void>, String> {
        let wide = to_wide(subkey);
        let mut handle: *mut c_void = ptr::null_mut();
        let rc = unsafe { RegOpenKeyExW(hkey_current_user(), wide.as_ptr(), 0, sam, &mut handle) };
        if rc == ERROR_SUCCESS {
            Ok(Some(handle))
        } else if rc == ERROR_FILE_NOT_FOUND {
            Ok(None)
        } else {
            Err(format!("无法打开注册表项 {subkey}（错误码 {rc}）"))
        }
    }

    fn set_default_string(subkey: &str, value: &str) -> Result<(), String> {
        let handle = create_key(subkey, KEY_WRITE)?;
        let name = to_wide("");
        let data = to_wide(value);
        let size = (data.len() * 2) as u32;
        let rc = unsafe {
            RegSetValueExW(
                handle,
                name.as_ptr(),
                0,
                REG_SZ,
                data.as_ptr() as *const u8,
                size,
            )
        };
        unsafe {
            let _ = RegCloseKey(handle);
        }
        if rc != ERROR_SUCCESS {
            return Err(format!("写入注册表失败：{subkey}（错误码 {rc}）"));
        }
        Ok(())
    }

    fn read_default_string(subkey: &str) -> Result<Option<String>, String> {
        let handle = match open_key(subkey, KEY_READ)? {
            Some(handle) => handle,
            None => return Ok(None),
        };
        let name = to_wide("");
        let mut value_type: u32 = 0;
        let mut size: u32 = 0;
        let first = unsafe {
            RegQueryValueExW(
                handle,
                name.as_ptr(),
                ptr::null_mut(),
                &mut value_type,
                ptr::null_mut(),
                &mut size,
            )
        };
        if first != ERROR_SUCCESS || value_type != REG_SZ || size == 0 {
            unsafe {
                let _ = RegCloseKey(handle);
            }
            return Ok(None);
        }
        let mut buffer: Vec<u16> = vec![0; (size as usize + 1) / 2];
        let mut written = size;
        let rc = unsafe {
            RegQueryValueExW(
                handle,
                name.as_ptr(),
                ptr::null_mut(),
                &mut value_type,
                buffer.as_mut_ptr() as *mut u8,
                &mut written,
            )
        };
        unsafe {
            let _ = RegCloseKey(handle);
        }
        if rc != ERROR_SUCCESS {
            return Err(format!("读取注册表失败：{subkey}（错误码 {rc}）"));
        }
        while matches!(buffer.last(), Some(0)) {
            buffer.pop();
        }
        Ok(Some(String::from_utf16_lossy(&buffer)))
    }

    fn delete_tree(subkey: &str) {
        let wide = to_wide(subkey);
        unsafe {
            let _ = RegDeleteTreeW(hkey_current_user(), wide.as_ptr());
        }
    }

    pub fn is_associated(ext: &str) -> Result<bool, String> {
        let ext = normalize_ext(ext)?;
        let target = prog_id(ext);
        let current = read_default_string(&ext_key(ext))?;
        Ok(current
            .map(|value| value.eq_ignore_ascii_case(&target))
            .unwrap_or(false))
    }

    pub fn set_association(ext: &str, enable: bool) -> Result<bool, String> {
        let ext = normalize_ext(ext)?;
        let prog = prog_id(ext);
        let prog_key = prog_key(ext);
        let ext_key = ext_key(ext);
        if enable {
            let exe = std::env::current_exe().map_err(|e| format!("无法获取程序路径：{e}"))?;
            let exe_str = exe.to_string_lossy().to_string();
            let label = format!("MindMap 脑图文件 (.{ext})");
            let icon = format!("\"{exe_str}\",0");
            let command = format!("\"{exe_str}\" \"%1\"");
            set_default_string(&prog_key, &label)?;
            set_default_string(&format!("{prog_key}\\DefaultIcon"), &icon)?;
            set_default_string(&format!("{prog_key}\\shell\\open\\command"), &command)?;
            set_default_string(&ext_key, &prog)?;
            Ok(true)
        } else {
            if let Ok(Some(current)) = read_default_string(&ext_key) {
                if current.eq_ignore_ascii_case(&prog) {
                    delete_tree(&ext_key);
                }
            }
            delete_tree(&prog_key);
            is_associated(ext)
        }
    }
}

#[cfg(windows)]
#[tauri::command]
fn get_file_association(ext: String) -> Result<bool, String> {
    associations::is_associated(&ext)
}

#[cfg(windows)]
#[tauri::command]
fn set_file_association(ext: String, enable: bool) -> Result<bool, String> {
    associations::set_association(&ext, enable)
}

#[cfg(not(windows))]
#[tauri::command]
fn get_file_association(_ext: String) -> Result<bool, String> {
    Ok(false)
}

#[cfg(not(windows))]
#[tauri::command]
fn set_file_association(_ext: String, _enable: bool) -> Result<bool, String> {
    Err("文件关联设置目前仅支持 Windows".to_string())
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            read_file,
            write_file,
            get_launch_file,
            get_file_association,
            set_file_association
        ])
        .run(tauri::generate_context!())
        .expect("error while running MindMap");
}

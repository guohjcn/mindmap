// Optional Tauri desktop bridge. Falls back to plain browser file input / downloads
// when the app is served in a normal browser (no window.__TAURI__ available).

import { t } from './i18n.js';

const BASE64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

export const RECENT_FILES_KEY = 'mindmap-recent-files';
export const MAX_RECENT_FILES = 10;
export const ASSOC_PREF_KEY = 'mindmap-file-assoc';
export const ASSOC_EXTENSIONS = ['mmap', 'xmind'];
export const DEFAULT_ASSOC_PREFS = { mmap: true, xmind: false };

export function bytesToBase64(bytes) {
  const data = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let out = '';
  for (let i = 0; i < data.length; i += 3) {
    const b0 = data[i];
    const b1 = i + 1 < data.length ? data[i + 1] : 0;
    const b2 = i + 2 < data.length ? data[i + 2] : 0;
    out +=
      BASE64_CHARS[b0 >> 2] +
      BASE64_CHARS[((b0 & 3) << 4) | (b1 >> 4)] +
      (i + 1 < data.length ? BASE64_CHARS[((b1 & 15) << 2) | (b2 >> 6)] : '=') +
      (i + 2 < data.length ? BASE64_CHARS[b2 & 63] : '=');
  }
  return out;
}

export function baseName(filePath) {
  const parts = String(filePath || '').split(/[\\/]/).filter(Boolean);
  return parts.length ? parts[parts.length - 1] : '';
}

/* ---------- recent files (pure storage helpers) ---------- */

function normalizeRecentEntry(entry) {
  if (!entry || typeof entry !== 'object') return null;
  const path = typeof entry.path === 'string' ? entry.path.trim() : '';
  if (!path) return null;
  const name = typeof entry.name === 'string' && entry.name.trim() ? entry.name.trim() : baseName(path) || path;
  const time = Number.isFinite(Number(entry.time)) ? Number(entry.time) : 0;
  return { path, name, time };
}

export function loadRecentFiles(storage) {
  try {
    const store = storage || globalThis.localStorage;
    if (!store) return [];
    const parsed = JSON.parse(store.getItem(RECENT_FILES_KEY) || '[]');
    if (!Array.isArray(parsed)) return [];
    const out = [];
    const seen = new Set();
    for (const raw of parsed) {
      const entry = normalizeRecentEntry(raw);
      if (!entry) continue;
      const key = entry.path.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(entry);
      if (out.length >= MAX_RECENT_FILES) break;
    }
    return out;
  } catch {
    return [];
  }
}

export function addRecentFile(list, entry, max = MAX_RECENT_FILES) {
  const normalized = normalizeRecentEntry(entry);
  const current = Array.isArray(list) ? list.filter((item) => item && typeof item.path === 'string') : [];
  if (!normalized) return current.slice(0, max);
  normalized.time = normalized.time || Date.now();
  const key = normalized.path.toLowerCase();
  return [normalized, ...current.filter((item) => item.path.toLowerCase() !== key)].slice(0, max);
}

export function saveRecentFiles(list, storage) {
  try {
    const store = storage || globalThis.localStorage;
    if (!store) return;
    const seen = new Set();
    const out = [];
    for (const raw of Array.isArray(list) ? list : []) {
      const entry = normalizeRecentEntry(raw);
      if (!entry) continue;
      const key = entry.path.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(entry);
      if (out.length >= MAX_RECENT_FILES) break;
    }
    store.setItem(RECENT_FILES_KEY, JSON.stringify(out));
  } catch {
    // Storage may be unavailable; recent files are a convenience only.
  }
}

/* ---------- file association preferences (pure storage helpers) ---------- */

export function loadAssocPrefs(storage) {
  const prefs = { ...DEFAULT_ASSOC_PREFS };
  try {
    const store = storage || globalThis.localStorage;
    if (!store) return prefs;
    const raw = JSON.parse(store.getItem(ASSOC_PREF_KEY) || 'null');
    if (raw && typeof raw === 'object') {
      if (typeof raw.mmap === 'boolean') prefs.mmap = raw.mmap;
      if (typeof raw.xmind === 'boolean') prefs.xmind = raw.xmind;
    }
  } catch {
    // fall back to defaults
  }
  return prefs;
}

export function saveAssocPrefs(prefs, storage) {
  try {
    const store = storage || globalThis.localStorage;
    if (!store) return;
    store.setItem(
      ASSOC_PREF_KEY,
      JSON.stringify({
        mmap: prefs && typeof prefs.mmap === 'boolean' ? prefs.mmap : DEFAULT_ASSOC_PREFS.mmap,
        xmind: prefs && typeof prefs.xmind === 'boolean' ? prefs.xmind : DEFAULT_ASSOC_PREFS.xmind,
      }),
    );
  } catch {
    // ignore storage failures
  }
}

/* ---------- Tauri API detection ---------- */

export function getDesktopApi(scope = globalThis) {
  const tauri = scope && scope.__TAURI__;
  if (!tauri || !tauri.core || typeof tauri.core.invoke !== 'function') return null;
  const invoke = tauri.core.invoke.bind(tauri.core);
  const dialog =
    tauri.dialog && typeof tauri.dialog.open === 'function' && typeof tauri.dialog.save === 'function'
      ? tauri.dialog
      : null;
  return {
    invoke,
    openDialog: (options) =>
      dialog ? dialog.open(options) : invoke('plugin:dialog|open', { options }),
    saveDialog: (options) =>
      dialog ? dialog.save(options) : invoke('plugin:dialog|save', { options }),
  };
}

export function isDesktopAvailable(scope = globalThis) {
  return Boolean(getDesktopApi(scope));
}

export function getDesktopWindow(scope = globalThis) {
  try {
    const winApi = scope && scope.__TAURI__ && scope.__TAURI__.window;
    if (winApi && typeof winApi.getCurrentWindow === 'function') return winApi.getCurrentWindow();
  } catch {
    // ignore and treat as unavailable
  }
  return null;
}

function toBytes(value) {
  if (value instanceof Uint8Array) return value;
  if (value instanceof ArrayBuffer) return new Uint8Array(value);
  if (ArrayBuffer.isView(value)) return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  if (Array.isArray(value)) return Uint8Array.from(value);
  if (value && typeof value === 'object' && Array.isArray(value.data)) return Uint8Array.from(value.data);
  throw new Error(t('无法读取桌面端返回的文件内容'));
}

/**
 * Show the native open dialog and read the selected file.
 * Returns null when cancelled; never called in a plain browser.
 */
export async function pickOpenFile(scope = globalThis) {
  const api = getDesktopApi(scope);
  if (!api) return null;
  const selected = await api.openDialog({
    multiple: false,
    title: t('打开脑图'),
    filters: [{ name: 'MindMap / XMind', extensions: ['xmind', 'mmap', 'json'] }],
  });
  const path = Array.isArray(selected) ? selected[0] : selected;
  if (!path || typeof path !== 'string') return null;
  const bytes = toBytes(await api.invoke('read_file', { path }));
  return { path, name: baseName(path) || t('未命名.xmind'), bytes };
}

/** Read a known path (used for recent files and the file passed on launch). */
export async function readDesktopFile(path, scope = globalThis) {
  const api = getDesktopApi(scope);
  if (!api) throw new Error(t('仅桌面版支持按路径直接打开文件'));
  if (!path || typeof path !== 'string') throw new Error(t('文件路径无效'));
  return toBytes(await api.invoke('read_file', { path }));
}

/**
 * Show the native save dialog and write bytes to the chosen path.
 * Returns null in a plain browser, or { saved, path } in the desktop shell.
 */
export async function saveFileToDisk(file, scope = globalThis) {
  const api = getDesktopApi(scope);
  if (!api) return null;
  const bytes = file.bytes instanceof Uint8Array ? file.bytes : new Uint8Array(file.bytes);
  const path = await api.saveDialog({
    title: t('保存文件'),
    defaultPath: file.defaultName || t('未命名'),
    filters: [{ name: file.filterName || t('文件'), extensions: file.extensions || [] }],
  });
  if (!path || typeof path !== 'string') return { saved: false, path: null };
  await api.invoke('write_file', { path, dataBase64: bytesToBase64(bytes) });
  return { saved: true, path };
}

/* ---------- launch file / file associations / close guard ---------- */

export async function getLaunchFile(scope = globalThis) {
  const api = getDesktopApi(scope);
  if (!api) return null;
  const value = await api.invoke('get_launch_file');
  return typeof value === 'string' && value.trim() ? value : null;
}

export async function getFileAssociation(ext, scope = globalThis) {
  const api = getDesktopApi(scope);
  if (!api) return false;
  return Boolean(await api.invoke('get_file_association', { ext }));
}

export async function setFileAssociation(ext, enable, scope = globalThis) {
  const api = getDesktopApi(scope);
  if (!api) throw new Error(t('仅桌面版支持文件关联设置'));
  return Boolean(await api.invoke('set_file_association', { ext, enable: Boolean(enable) }));
}

/**
 * Apply the desired association preferences on the desktop shell.
 * Defaults: .mmap associated, .xmind not associated unless the user enabled it.
 * Returns null outside the desktop shell; errors are collected per extension.
 */
export async function syncFileAssociations(prefs, scope = globalThis) {
  const api = getDesktopApi(scope);
  if (!api) return null;
  const desired = prefs && typeof prefs === 'object' ? prefs : {};
  const out = {};
  const errors = [];
  for (const ext of ASSOC_EXTENSIONS) {
    const enable = typeof desired[ext] === 'boolean' ? desired[ext] : DEFAULT_ASSOC_PREFS[ext];
    try {
      out[ext] = Boolean(await api.invoke('set_file_association', { ext, enable }));
    } catch (error) {
      out[ext] = false;
      errors.push(ext + ': ' + (error && error.message ? error.message : String(error)));
    }
  }
  if (errors.length) out.error = errors.join('; ');
  return out;
}

/**
 * Bind native Tauri file drag & drop. Calls onActive(true/false) while files are
 * dragged over the window and onDrop(paths) when files are released. Returns an
 * unlisten function, or null when the desktop drag-drop API is unavailable.
 */
export async function bindFileDrop(handlers, scope = globalThis) {
  const tauri = scope && scope.__TAURI__;
  if (!tauri) return null;
  const onDrop = handlers && typeof handlers.onDrop === 'function' ? handlers.onDrop : null;
  const onActive = handlers && typeof handlers.onActive === 'function' ? handlers.onActive : null;
  const setActive = (active) => {
    if (!onActive) return;
    try {
      onActive(active);
    } catch {
      // ignore UI callback failures
    }
  };
  const dispatch = (raw) => {
    const payload = raw && raw.payload ? raw.payload : raw;
    if (!payload || typeof payload !== 'object') return;
    const type = String(payload.type || '').toLowerCase();
    if (type === 'enter' || type === 'over') {
      setActive(true);
      return;
    }
    if (type === 'leave') {
      setActive(false);
      return;
    }
    if (type === 'drop') {
      setActive(false);
      const paths = Array.isArray(payload.paths) ? payload.paths.filter((p) => typeof p === 'string' && p) : [];
      if (paths.length && onDrop) onDrop(paths);
    }
  };
  let webview = null;
  try {
    webview =
      tauri.webview && typeof tauri.webview.getCurrentWebview === 'function' ? tauri.webview.getCurrentWebview() : null;
  } catch {
    webview = null;
  }
  if (webview && typeof webview.onDragDropEvent === 'function') {
    try {
      const unlisten = await webview.onDragDropEvent((event) => dispatch(event));
      return typeof unlisten === 'function' ? unlisten : () => {};
    } catch {
      // fall back to event listeners below
    }
  }
  const eventApi = tauri.event;
  if (eventApi && typeof eventApi.listen === 'function') {
    try {
      const offs = [];
      offs.push(await eventApi.listen('tauri://drag-enter', () => setActive(true)));
      offs.push(await eventApi.listen('tauri://drag-over', () => setActive(true)));
      offs.push(await eventApi.listen('tauri://drag-leave', () => setActive(false)));
      offs.push(
        await eventApi.listen('tauri://drag-drop', (event) => {
          const payload = event && event.payload ? event.payload : event;
          dispatch({ payload: { type: 'drop', paths: payload && Array.isArray(payload.paths) ? payload.paths : [] } });
        }),
      );
      const active = offs.filter((off) => typeof off === 'function');
      if (!active.length) return null;
      return () => {
        for (const off of active) {
          try {
            off();
          } catch {
            // ignore unlisten failures
          }
        }
      };
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Intercept the native window close button. The handler decides whether the
 * window may close; the window is destroyed afterwards. Returns the window
 * API (or null) so callers can test/await registration.
 */
export async function bindCloseRequested(handler, scope = globalThis) {
  const win = getDesktopWindow(scope);
  if (!win || typeof win.onCloseRequested !== 'function') return null;
  await win.onCloseRequested(async (event) => {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    let allow = false;
    try {
      allow = Boolean(await handler());
    } catch {
      allow = false;
    }
    if (!allow) return;
    if (typeof win.destroy === 'function') await win.destroy();
    else if (typeof win.close === 'function') await win.close();
  });
  return win;
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ASSOC_PREF_KEY,
  DEFAULT_ASSOC_PREFS,
  RECENT_FILES_KEY,
  addRecentFile,
  baseName,
  bindCloseRequested,
  bindFileDrop,
  bytesToBase64,
  getDesktopApi,
  getDesktopWindow,
  getFileAssociation,
  getLaunchFile,
  isDesktopAvailable,
  loadAssocPrefs,
  loadRecentFiles,
  pickOpenFile,
  readDesktopFile,
  saveAssocPrefs,
  saveFileToDisk,
  saveRecentFiles,
  setFileAssociation,
  syncFileAssociations,
} from '../src/js/desktop.js';

function fakeScope(invoke) {
  return { __TAURI__: { core: { invoke } } };
}

test('desktop bridge is only detected when Tauri core invoke exists', () => {
  assert.equal(isDesktopAvailable({}), false);
  assert.equal(isDesktopAvailable({ __TAURI__: {} }), false);
  assert.equal(isDesktopAvailable({ __TAURI__: { core: {} } }), false);
  assert.equal(getDesktopApi({}), null);
  assert.equal(isDesktopAvailable(fakeScope(async () => null)), true);
});

test('baseName handles Windows and POSIX paths', () => {
  assert.equal(baseName('D:\\Coding\\MindMap\\mindmap-demo-en.xmind'), 'mindmap-demo-en.xmind');
  assert.equal(baseName('/home/user/maps/plan.mmap'), 'plan.mmap');
  assert.equal(baseName('plain.mmap'), 'plain.mmap');
  assert.equal(baseName(''), '');
  assert.equal(baseName(null), '');
});

test('bytesToBase64 matches Buffer for empty, short and multi-chunk data', () => {
  const cases = [
    new Uint8Array([]),
    new Uint8Array([0]),
    new Uint8Array([0, 1]),
    new Uint8Array([0, 1, 2]),
    new Uint8Array([255, 254, 253, 252, 251]),
    Uint8Array.from({ length: 70001 }, (_, i) => (i * 31 + 7) % 256),
  ];
  for (const bytes of cases) {
    assert.equal(bytesToBase64(bytes), Buffer.from(bytes).toString('base64'));
  }
  const backing = new Uint8Array([9, 8, 7, 6, 5, 4]).subarray(2, 5);
  assert.equal(bytesToBase64(backing), Buffer.from([7, 6, 5]).toString('base64'));
});

test('pickOpenFile opens dialog, reads bytes and returns basename', async () => {
  const calls = [];
  const payload = Uint8Array.from([80, 75, 3, 4, 1, 2, 3]);
  const scope = fakeScope(async (cmd, args) => {
    calls.push({ cmd, args });
    if (cmd === 'plugin:dialog|open') return 'D:\\notes\\plan.xmind';
    if (cmd === 'read_file') return payload.buffer.slice(0);
    throw new Error('unexpected ' + cmd);
  });
  const result = await pickOpenFile(scope);
  assert.equal(result.name, 'plan.xmind');
  assert.equal(result.path, 'D:\\notes\\plan.xmind');
  assert.deepEqual([...result.bytes], [...payload]);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].cmd, 'plugin:dialog|open');
  assert.equal(calls[0].args.options.multiple, false);
  assert.deepEqual(calls[0].args.options.filters[0].extensions, ['xmind', 'mmap', 'json']);
  assert.deepEqual(calls[1], { cmd: 'read_file', args: { path: 'D:\\notes\\plan.xmind' } });
});

test('pickOpenFile accepts Uint8Array, array and typed view payloads', async () => {
  for (const payload of [Uint8Array.from([1, 2, 3]), [1, 2, 3], new Uint16Array([513]).subarray(0, 1)]) {
    const scope = fakeScope(async (cmd) => {
      if (cmd === 'plugin:dialog|open') return ['C:\\tmp\\a.mmap'];
      return payload;
    });
    const result = await pickOpenFile(scope);
    assert.equal(result.name, 'a.mmap');
    assert.ok(result.bytes instanceof Uint8Array);
    assert.ok(result.bytes.length > 0);
  }
  const badScope = fakeScope(async (cmd) => (cmd === 'plugin:dialog|open' ? 'C:\\x.mmap' : 'not-bytes'));
  await assert.rejects(() => pickOpenFile(badScope), /无法读取桌面端返回的文件内容/);
});

test('pickOpenFile returns null when the dialog is cancelled', async () => {
  let calls = 0;
  const scope = fakeScope(async () => {
    calls += 1;
    return null;
  });
  assert.equal(await pickOpenFile(scope), null);
  assert.equal(calls, 1);
});

test('saveFileToDisk shows save dialog then writes base64 bytes to the chosen path', async () => {
  const calls = [];
  const original = Uint8Array.from({ length: 1000 }, (_, i) => (i * 17) % 251);
  const scope = fakeScope(async (cmd, args) => {
    calls.push({ cmd, args });
    if (cmd === 'plugin:dialog|save') return 'D:\\out\\结果.png';
    if (cmd === 'write_file') return null;
    throw new Error('unexpected ' + cmd);
  });
  const result = await saveFileToDisk(
    { defaultName: '结果.png', filterName: 'PNG 图片', extensions: ['png'], bytes: original },
    scope,
  );
  assert.deepEqual(result, { saved: true, path: 'D:\\out\\结果.png' });
  assert.equal(calls.length, 2);
  assert.equal(calls[0].cmd, 'plugin:dialog|save');
  assert.equal(calls[0].args.options.defaultPath, '结果.png');
  assert.deepEqual(calls[0].args.options.filters, [{ name: 'PNG 图片', extensions: ['png'] }]);
  assert.equal(calls[1].cmd, 'write_file');
  assert.equal(calls[1].args.path, 'D:\\out\\结果.png');
  assert.deepEqual(Buffer.from(calls[1].args.dataBase64, 'base64'), Buffer.from(original));
});

test('saveFileToDisk reports cancellation without writing', async () => {
  const commands = [];
  const scope = fakeScope(async (cmd) => {
    commands.push(cmd);
    return null;
  });
  const result = await saveFileToDisk(
    { defaultName: 'a.mmap', filterName: 'MindMap 文件', extensions: ['mmap'], bytes: new Uint8Array([1]) },
    scope,
  );
  assert.deepEqual(result, { saved: false, path: null });
  assert.deepEqual(commands, ['plugin:dialog|save']);
});

test('saveFileToDisk propagates dialog and write failures', async () => {
  const denyScope = fakeScope(async () => {
    throw new Error('dialog.save not allowed. Permissions associated with this command');
  });
  await assert.rejects(
    () =>
      saveFileToDisk({ defaultName: 'a.png', filterName: 'PNG', extensions: ['png'], bytes: new Uint8Array([1]) }, denyScope),
    /not allowed/,
  );
  const writeScope = fakeScope(async (cmd) => {
    if (cmd === 'plugin:dialog|save') return 'C:\\out\\a.png';
    throw new Error('写入文件失败：denied');
  });
  await assert.rejects(
    () => saveFileToDisk({ defaultName: 'a.png', filterName: 'PNG', extensions: ['png'], bytes: new Uint8Array([1]) }, writeScope),
    /写入文件失败/,
  );
});

test('documented window.__TAURI__.dialog API is preferred when present', async () => {
  const dialogCalls = [];
  const invokeCalls = [];
  const scope = {
    __TAURI__: {
      core: {
        invoke: async (cmd, args) => {
          invokeCalls.push({ cmd, args });
          if (cmd === 'read_file') return Uint8Array.from([1, 2, 3]).buffer;
          return null;
        },
      },
      dialog: {
        open: async (options) => {
          dialogCalls.push({ fn: 'open', options });
          return 'C:\\maps\\plan.xmind';
        },
        save: async (options) => {
          dialogCalls.push({ fn: 'save', options });
          return 'C:\\out\\plan.mmap';
        },
      },
    },
  };
  const opened = await pickOpenFile(scope);
  assert.equal(opened.name, 'plan.xmind');
  assert.deepEqual([...opened.bytes], [1, 2, 3]);
  const saved = await saveFileToDisk(
    { defaultName: 'plan.mmap', filterName: 'MindMap 文件', extensions: ['mmap'], bytes: Uint8Array.from([9, 8, 7]) },
    scope,
  );
  assert.deepEqual(saved, { saved: true, path: 'C:\\out\\plan.mmap' });
  assert.deepEqual(dialogCalls.map((c) => c.fn), ['open', 'save']);
  assert.equal(dialogCalls[0].options.multiple, false);
  assert.equal(dialogCalls[1].options.defaultPath, 'plan.mmap');
  assert.deepEqual(invokeCalls.map((c) => c.cmd), ['read_file', 'write_file']);
  assert.equal(invokeCalls[1].args.dataBase64, Buffer.from([9, 8, 7]).toString('base64'));
});

test('bridge returns null/no-op without a Tauri scope', async () => {
  assert.equal(await pickOpenFile({}), null);
  assert.equal(await saveFileToDisk({ defaultName: 'a', bytes: new Uint8Array([1]) }, {}), null);
  assert.equal(await getLaunchFile({}), null);
  assert.equal(await getFileAssociation('mmap', {}), false);
  await assert.rejects(() => setFileAssociation('mmap', true, {}), /仅桌面版/);
  assert.equal(await syncFileAssociations({ mmap: true, xmind: false }, {}), null);
  assert.equal(getDesktopWindow({}), null);
});

test('recent files storage deduplicates, caps at 10 and survives bad data', () => {
  const store = new Map();
  const storage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, v),
  };
  assert.deepEqual(loadRecentFiles(storage), []);
  let list = [];
  for (let i = 0; i < 12; i++) {
    list = addRecentFile(list, { path: `C:\\maps\\file${i}.mmap`, name: `file${i}.mmap`, time: i });
  }
  assert.equal(list.length, 10);
  assert.equal(list[0].path, 'C:\\maps\\file11.mmap');
  assert.equal(list[9].path, 'C:\\maps\\file2.mmap');
  // reopening moves the entry to the front (case-insensitive path match)
  list = addRecentFile(list, { path: 'c:\\maps\\FILE5.mmap', name: 'file5.mmap' });
  assert.equal(list.length, 10);
  assert.equal(list[0].path, 'c:\\maps\\FILE5.mmap');
  assert.equal(list.filter((entry) => entry.path.toLowerCase() === 'c:\\maps\\file5.mmap').length, 1);
  assert.ok(list[0].time > 0);
  saveRecentFiles(list, storage);
  assert.equal(loadRecentFiles(storage).length, 10);
  assert.equal(loadRecentFiles(storage)[0].name, 'file5.mmap');
  // empty/invalid paths are ignored
  assert.equal(addRecentFile([], { path: '', name: 'x' }).length, 0);
  store.set(RECENT_FILES_KEY, 'not json');
  assert.deepEqual(loadRecentFiles(storage), []);
  store.set(RECENT_FILES_KEY, JSON.stringify([{ path: 'D:\\a.mmap' }, { nope: true }, null]));
  const loaded = loadRecentFiles(storage);
  assert.equal(loaded.length, 1);
  assert.equal(loaded[0].name, 'a.mmap');
});

test('file association preferences default to mmap on and xmind off', () => {
  const store = new Map();
  const storage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, v),
  };
  assert.deepEqual(loadAssocPrefs(storage), { ...DEFAULT_ASSOC_PREFS });
  assert.deepEqual(DEFAULT_ASSOC_PREFS, { mmap: true, xmind: false });
  saveAssocPrefs({ mmap: false, xmind: true }, storage);
  assert.ok(store.has(ASSOC_PREF_KEY));
  assert.deepEqual(loadAssocPrefs(storage), { mmap: false, xmind: true });
  store.set(ASSOC_PREF_KEY, 'broken');
  assert.deepEqual(loadAssocPrefs(storage), { ...DEFAULT_ASSOC_PREFS });
});

test('file association and launch helpers invoke the Rust commands', async () => {
  const calls = [];
  const scope = {
    __TAURI__: {
      core: {
        invoke: async (cmd, args) => {
          calls.push({ cmd, args });
          if (cmd === 'read_file') return Uint8Array.from([1, 2, 3]).buffer;
          if (cmd === 'get_launch_file') return 'D:\\maps\\launch.xmind';
          if (cmd === 'get_file_association') return args.ext === 'mmap';
          if (cmd === 'set_file_association') return Boolean(args.enable);
          return null;
        },
      },
    },
  };
  assert.deepEqual([...await readDesktopFile('D:\\maps\\a.mmap', scope)], [1, 2, 3]);
  assert.equal(await getLaunchFile(scope), 'D:\\maps\\launch.xmind');
  assert.equal(await getFileAssociation('mmap', scope), true);
  assert.equal(await getFileAssociation('xmind', scope), false);
  assert.equal(await setFileAssociation('xmind', true, scope), true);
  const synced = await syncFileAssociations({ mmap: true, xmind: false }, scope);
  assert.deepEqual(synced, { mmap: true, xmind: false });
  const applyCalls = calls.filter((call) => call.cmd === 'set_file_association');
  assert.deepEqual(applyCalls.map((c) => [c.args.ext, c.args.enable]), [
    ['xmind', true],
    ['mmap', true],
    ['xmind', false],
  ]);
});

test('file association sync collects per-extension errors', async () => {
  const scope = {
    __TAURI__: {
      core: {
        invoke: async (cmd, args) => {
          if (cmd === 'set_file_association' && args.ext === 'xmind') throw new Error('denied');
          return Boolean(args.enable);
        },
      },
    },
  };
  const synced = await syncFileAssociations({ mmap: true, xmind: true }, scope);
  assert.equal(synced.mmap, true);
  assert.equal(synced.xmind, false);
  assert.match(synced.error, /xmind: denied/);
});

test('close request guard prevents close, waits for handler and destroys only when allowed', async () => {
  let registered = null;
  let destroyed = 0;
  let prevented = 0;
  const fakeWindow = {
    onCloseRequested: async (handler) => {
      registered = handler;
    },
    destroy: async () => {
      destroyed += 1;
    },
  };
  const scope = { __TAURI__: { window: { getCurrentWindow: () => fakeWindow } } };
  assert.equal(getDesktopWindow(scope), fakeWindow);

  const win = await bindCloseRequested(async () => false, scope);
  assert.equal(win, fakeWindow);
  assert.equal(typeof registered, 'function');
  await registered({ preventDefault: () => (prevented += 1) });
  assert.equal(prevented, 1);
  assert.equal(destroyed, 0);

  registered = null;
  await bindCloseRequested(async () => true, scope);
  await registered({ preventDefault: () => (prevented += 1) });
  assert.equal(destroyed, 1);
  assert.equal(prevented, 2);

  registered = null;
  await bindCloseRequested(async () => {
    throw new Error('boom');
  }, scope);
  await registered({ preventDefault: () => (prevented += 1) });
  assert.equal(destroyed, 1);
  assert.equal(prevented, 3);

  assert.equal(await bindCloseRequested(async () => true, { __TAURI__: {} }), null);
});

test('bindFileDrop forwards native drag-drop events and returns unlisten', async () => {
  let push = null;
  let unlistened = 0;
  const fakeWebview = {
    onDragDropEvent: async (handler) => {
      push = handler;
      return () => {
        unlistened += 1;
      };
    },
  };
  const scope = { __TAURI__: { webview: { getCurrentWebview: () => fakeWebview } } };
  const active = [];
  const dropped = [];
  const off = await bindFileDrop(
    { onActive: (value) => active.push(value), onDrop: (paths) => dropped.push(paths) },
    scope,
  );
  assert.equal(typeof off, 'function');
  push({ payload: { type: 'enter' } });
  push({ payload: { type: 'over' } });
  push({ payload: { type: 'drop', paths: ['D:\\maps\\a.mmap', '', 42] } });
  push({ payload: { type: 'leave' } });
  assert.deepEqual(active, [true, true, false, false]);
  assert.deepEqual(dropped, [['D:\\maps\\a.mmap']]);
  off();
  assert.equal(unlistened, 1);
  assert.equal(await bindFileDrop({ onDrop() {} }, {}), null);
});

test('bindFileDrop falls back to tauri:// event listeners', async () => {
  const listeners = new Map();
  let unlistened = 0;
  const scope = {
    __TAURI__: {
      event: {
        listen: async (name, handler) => {
          listeners.set(name, handler);
          return () => {
            unlistened += 1;
          };
        },
      },
    },
  };
  const active = [];
  const dropped = [];
  const off = await bindFileDrop(
    { onActive: (value) => active.push(value), onDrop: (paths) => dropped.push(paths) },
    scope,
  );
  assert.equal(typeof off, 'function');
  listeners.get('tauri://drag-enter')();
  listeners.get('tauri://drag-leave')();
  listeners.get('tauri://drag-drop')({ payload: { paths: ['C:\\tmp\\b.xmind'] } });
  assert.deepEqual(active, [true, false, false]);
  assert.deepEqual(dropped, [['C:\\tmp\\b.xmind']]);
  off();
  assert.equal(unlistened, 4);
});

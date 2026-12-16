// Minimal dependency-free ZIP reader/writer.
// Reader supports stored (0) and deflate (8) entries; writer emits stored entries.

import { t } from './i18n.js';

export class ZipError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ZipError';
  }
}

const LIMITS = {
  maxEntries: 5000,
  maxEntrySize: 64 * 1024 * 1024,
  maxTotalSize: 160 * 1024 * 1024,
  maxNameLength: 512,
};

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[i] = c >>> 0;
  }
  return table;
})();

export function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function asUint8(input) {
  if (input instanceof Uint8Array) return input;
  if (input instanceof ArrayBuffer) return new Uint8Array(input);
  if (ArrayBuffer.isView(input)) return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
  throw new ZipError(t('无效的二进制数据'));
}

function readU16(bytes, offset) {
  return bytes[offset] | (bytes[offset + 1] << 8);
}

function readU32(bytes, offset) {
  return (bytes[offset] | (bytes[offset + 1] << 8) | (bytes[offset + 2] << 16) | (bytes[offset + 3] << 24)) >>> 0;
}

async function inflateRaw(bytes) {
  let firstError = null;
  if (typeof DecompressionStream === 'function') {
    try {
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return new Uint8Array(await new Response(stream).arrayBuffer());
    } catch (error) {
      firstError = error;
    }
  }
  if (globalThis.process && globalThis.process.versions && globalThis.process.versions.node) {
    const zlib = await import('node:zlib');
    return new Uint8Array(zlib.inflateRawSync(bytes));
  }
  throw new ZipError(t('当前环境无法解压该 ZIP 条目') + (firstError ? '：' + firstError.message : ''));
}

export async function readZip(input) {
  const bytes = asUint8(input);
  if (bytes.length < 22) throw new ZipError(t('不是有效的 ZIP/XMind 文件'));
  let eocd = -1;
  const stop = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= stop; i--) {
    if (bytes[i] === 0x50 && bytes[i + 1] === 0x4b && bytes[i + 2] === 0x05 && bytes[i + 3] === 0x06) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new ZipError(t('不是有效的 ZIP/XMind 文件（找不到目录）'));
  const disk = readU16(bytes, eocd + 4);
  const cdDisk = readU16(bytes, eocd + 6);
  const entriesDisk = readU16(bytes, eocd + 8);
  const entriesTotal = readU16(bytes, eocd + 10);
  const cdSize = readU32(bytes, eocd + 12);
  const cdOffset = readU32(bytes, eocd + 16);
  const commentLen = readU16(bytes, eocd + 20);
  if (disk !== 0 || cdDisk !== 0 || entriesDisk !== entriesTotal) throw new ZipError(t('暂不支持分卷 ZIP'));
  if (entriesTotal === 0xffff || cdOffset === 0xffffffff || cdSize === 0xffffffff) throw new ZipError(t('暂不支持 ZIP64 文件'));
  if (entriesTotal > LIMITS.maxEntries) throw new ZipError(t('ZIP 条目数量过多'));
  if (cdOffset + cdSize > bytes.length) throw new ZipError(t('ZIP 目录损坏'));
  if (eocd + 22 + commentLen > bytes.length) throw new ZipError(t('ZIP 文件不完整'));

  const decoder = new TextDecoder('utf-8');
  const files = new Map();
  let ptr = cdOffset;
  let total = 0;

  for (let index = 0; index < entriesTotal; index++) {
    if (ptr + 46 > bytes.length || readU32(bytes, ptr) !== 0x02014b50) throw new ZipError(t('ZIP 中央目录损坏'));
    const flags = readU16(bytes, ptr + 8);
    const method = readU16(bytes, ptr + 10);
    const compSize = readU32(bytes, ptr + 20);
    const uncompSize = readU32(bytes, ptr + 24);
    const nameLen = readU16(bytes, ptr + 28);
    const extraLen = readU16(bytes, ptr + 30);
    const commentLength = readU16(bytes, ptr + 32);
    const localOffset = readU32(bytes, ptr + 42);
    if (nameLen > LIMITS.maxNameLength) throw new ZipError(t('ZIP 条目名称过长'));
    if (ptr + 46 + nameLen + extraLen + commentLength > bytes.length) throw new ZipError(t('ZIP 中央目录损坏'));
    if (flags & 0x0001) throw new ZipError(t('ZIP 已加密，无法读取'));
    const rawName = decoder.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen)).replace(/\\/g, '/');
    ptr += 46 + nameLen + extraLen + commentLength;
    if (!rawName || rawName.endsWith('/')) continue;
    if (rawName.startsWith('/') || rawName.split('/').includes('..')) throw new ZipError(t('ZIP 包含不安全的文件路径'));
    if (compSize > LIMITS.maxEntrySize || uncompSize > LIMITS.maxEntrySize) throw new ZipError(t('ZIP 条目过大'));
    if (localOffset + 30 > bytes.length || readU32(bytes, localOffset) !== 0x04034b50) throw new ZipError(t('ZIP 本地文件头损坏'));
    const localNameLen = readU16(bytes, localOffset + 26);
    const localExtraLen = readU16(bytes, localOffset + 28);
    const dataStart = localOffset + 30 + localNameLen + localExtraLen;
    const dataEnd = dataStart + compSize;
    if (dataEnd > bytes.length) throw new ZipError(t('ZIP 数据不完整'));
    const compressed = bytes.subarray(dataStart, dataEnd);
    let data;
    if (method === 0) data = compressed.slice();
    else if (method === 8) data = await inflateRaw(compressed);
    else throw new ZipError(t('不支持的 ZIP 压缩方式：{method}', { method }));
    if (data.length > LIMITS.maxEntrySize || (uncompSize && data.length !== uncompSize)) {
      throw new ZipError(t('ZIP 条目大小校验失败'));
    }
    total += data.length;
    if (total > LIMITS.maxTotalSize) throw new ZipError(t('ZIP 解压后体积过大'));
    files.set(rawName, data);
  }
  return files;
}

function writeU16(view, offset, value) {
  view.setUint16(offset, value & 0xffff, true);
}

function writeU32(view, offset, value) {
  view.setUint32(offset, value >>> 0, true);
}

export function createZip(entries) {
  const encoder = new TextEncoder();
  const now = new Date();
  const dosTime = ((now.getHours() & 31) << 11) | ((now.getMinutes() & 63) << 5) | ((now.getSeconds() >> 1) & 31);
  const dosDate = (((Math.max(1980, now.getFullYear()) - 1980) & 127) << 9) | (((now.getMonth() + 1) & 15) << 5) | (now.getDate() & 31);
  const prepared = [];
  let localSize = 0;
  let centralSize = 0;

  for (const entry of entries) {
    const name = String(entry.name).replace(/\\/g, '/');
    if (!name || name.startsWith('/') || name.split('/').includes('..')) throw new ZipError(t('无效的 ZIP 条目名称'));
    const nameBytes = encoder.encode(name);
    const data = typeof entry.data === 'string' ? encoder.encode(entry.data) : asUint8(entry.data);
    if (data.length > LIMITS.maxEntrySize) throw new ZipError(t('ZIP 条目过大'));
    const crc = crc32(data);
    prepared.push({ nameBytes, data, crc, offset: localSize });
    localSize += 30 + nameBytes.length + data.length;
    centralSize += 46 + nameBytes.length;
  }
  if (prepared.length > LIMITS.maxEntries) throw new ZipError(t('ZIP 条目数量过多'));

  const total = localSize + centralSize + 22;
  const out = new Uint8Array(total);
  const view = new DataView(out.buffer);

  for (const item of prepared) {
    let p = item.offset;
    writeU32(view, p, 0x04034b50);
    writeU16(view, p + 4, 20);
    writeU16(view, p + 6, 0x0800);
    writeU16(view, p + 8, 0);
    writeU16(view, p + 10, dosTime);
    writeU16(view, p + 12, dosDate);
    writeU32(view, p + 14, item.crc);
    writeU32(view, p + 18, item.data.length);
    writeU32(view, p + 22, item.data.length);
    writeU16(view, p + 26, item.nameBytes.length);
    writeU16(view, p + 28, 0);
    out.set(item.nameBytes, p + 30);
    out.set(item.data, p + 30 + item.nameBytes.length);
  }

  let centralOffset = localSize;
  for (const item of prepared) {
    writeU32(view, centralOffset, 0x02014b50);
    writeU16(view, centralOffset + 4, 20);
    writeU16(view, centralOffset + 6, 20);
    writeU16(view, centralOffset + 8, 0x0800);
    writeU16(view, centralOffset + 10, 0);
    writeU16(view, centralOffset + 12, dosTime);
    writeU16(view, centralOffset + 14, dosDate);
    writeU32(view, centralOffset + 16, item.crc);
    writeU32(view, centralOffset + 20, item.data.length);
    writeU32(view, centralOffset + 24, item.data.length);
    writeU16(view, centralOffset + 28, item.nameBytes.length);
    writeU16(view, centralOffset + 30, 0);
    writeU16(view, centralOffset + 32, 0);
    writeU16(view, centralOffset + 34, 0);
    writeU16(view, centralOffset + 36, 0);
    writeU32(view, centralOffset + 38, 0);
    writeU32(view, centralOffset + 42, item.offset);
    out.set(item.nameBytes, centralOffset + 46);
    centralOffset += 46 + item.nameBytes.length;
  }

  writeU32(view, centralOffset, 0x06054b50);
  writeU16(view, centralOffset + 4, 0);
  writeU16(view, centralOffset + 6, 0);
  writeU16(view, centralOffset + 8, prepared.length);
  writeU16(view, centralOffset + 10, prepared.length);
  writeU32(view, centralOffset + 12, centralSize);
  writeU32(view, centralOffset + 16, localSize);
  writeU16(view, centralOffset + 20, 0);
  return out;
}

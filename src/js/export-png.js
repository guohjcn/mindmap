// Offscreen full-canvas PNG renderer (never captures the screen).

import { FONT_FAMILY, getTheme, getBranchColor, mixColor, withAlpha } from './themes.js';
import { connectorPath } from './connectors.js';
import { t } from './i18n.js';

const MAX_EXPORT_PIXELS = 64_000_000;
const MAX_EXPORT_EDGE = 16000;
const MARKER_FONT = '"Segoe UI Symbol", "Segoe UI Emoji", "Microsoft YaHei", "PingFang SC", sans-serif';
const MARKER_RADIUS = 9;

function roundedRectPath(ctx, x, y, w, h, radius) {
  const r = Math.max(0.5, Math.min(radius, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

function nodeShapePath(ctx, node) {
  const { x, y, w, h, visual } = node;
  if (visual.shape === 'ellipse') {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.closePath();
  } else {
    roundedRectPath(ctx, x, y, w, h, visual.shape === 'rect' ? 3 : visual.radius);
  }
}

function drawConnectors(ctx, scene) {
  const { nodes, skeleton, settings } = scene;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = Number(settings.lineWidth) || 2;
  for (const node of nodes) {
    if (!node.parent) continue;
    const d = connectorPath(node.parent, node, skeleton, settings.lineStyle);
    ctx.strokeStyle = node.branchColor;
    ctx.save();
    try {
      ctx.stroke(new Path2D(d));
    } catch {
      // Very old engines without Path2D: skip connector rather than breaking the whole export.
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawNode(ctx, node, settings) {
  const { visual } = node;
  const dark = visual.isRoot || visual.isFirst;

  ctx.save();
  ctx.shadowColor = visual.isRoot ? 'rgba(22,35,92,.25)' : 'rgba(28,40,80,.16)';
  ctx.shadowBlur = visual.isRoot ? 16 : visual.isFirst ? 10 : 6;
  ctx.shadowOffsetY = visual.isRoot ? 6 : 3;
  ctx.fillStyle = visual.fill;
  nodeShapePath(ctx, node);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  if (visual.fillTop) {
    const grad = ctx.createLinearGradient(0, node.y, 0, node.y + node.h);
    grad.addColorStop(0, visual.fillTop);
    grad.addColorStop(1, visual.fill);
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = visual.fill;
  }
  nodeShapePath(ctx, node);
  ctx.fill();
  ctx.restore();

  // Text lines
  const textX = node.x + visual.padX;
  const textBlockH = node.lines.length * visual.lineHeight;
  const textTop = node.y + (node.h - textBlockH) / 2;
  ctx.save();
  ctx.font = `${visual.fontWeight} ${visual.fontSize}px ${FONT_FAMILY}`;
  ctx.fillStyle = visual.textColor;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  node.lines.forEach((line, index) => {
    ctx.fillText(line, textX, textTop + visual.lineHeight * (index + 0.5));
  });
  ctx.restore();

  // Markers
  let cursorX = node.x + visual.padX + node.textW;
  if (node.markerWidth) {
    if (node.textW) cursorX += 6;
    const centerY = node.y + node.h / 2;
    node.markers.forEach((marker, index) => {
      const width = node.markerWidths[index];
      const cx = cursorX + width / 2;
      if (marker.generic) {
        const h = 18;
        const r = 9;
        roundedRectPath(ctx, cursorX, centerY - h / 2, width, h, r);
        ctx.fillStyle = dark ? 'rgba(255,255,255,.24)' : '#eef2f8';
        ctx.fill();
        ctx.fillStyle = dark ? '#ffffff' : '#4f5c74';
        ctx.font = `600 9px ${FONT_FAMILY}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(marker.label, cx, centerY + 0.5, width - 4);
      } else {
        // All built-in markers share one filled circular badge with a large white glyph.
        const radius = Math.max(6, Math.min(MARKER_RADIUS, width / 2));
        ctx.beginPath();
        ctx.arc(cx, centerY, radius, 0, Math.PI * 2);
        ctx.fillStyle = marker.color;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.55)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        let fontSize = 12;
        ctx.font = `700 ${fontSize}px ${MARKER_FONT}`;
        if (typeof ctx.measureText === 'function') {
          const glyphText = marker.glyph || marker.label || '';
          const glyphWidth = ctx.measureText(glyphText).width;
          const maxGlyphWidth = radius * 1.6;
          if (glyphWidth > maxGlyphWidth && glyphWidth > 0) {
            fontSize = Math.max(7, Math.floor((fontSize * maxGlyphWidth / glyphWidth) * 10) / 10);
            ctx.font = `700 ${fontSize}px ${MARKER_FONT}`;
          }
        }
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(marker.glyph || marker.label || '', cx, centerY + 0.5);
      }
      cursorX += width + 3;
    });
  }

  // Labels
  if (node.labels.length) {
    let labelX = node.x + visual.padX + node.textW;
    if (node.markerWidth) labelX += 6 + node.markerWidth;
    else if (node.textW) labelX += 6;
    const centerY = node.y + node.h / 2;
    node.labels.forEach((label, index) => {
      const width = node.labelWidths[index];
      const h = 18;
      roundedRectPath(ctx, labelX, centerY - h / 2, width, h, 6);
      ctx.fillStyle = dark ? 'rgba(255,255,255,.88)' : mixColor(node.branchColor, '#ffffff', 0.86);
      ctx.fill();
      ctx.fillStyle = dark ? mixColor(node.branchColor, '#1f2937', 0.35) : '#3d4a63';
      ctx.font = `500 9.5px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, labelX + width / 2, centerY + 0.5, width - 4);
      labelX += width + 3;
    });
  }
}

export function renderPngCanvas(scene, options = {}) {
  const scale = Math.min(3, Math.max(1, Number(options.scale) || 2));
  const background = options.background === 'transparent' ? 'transparent' : 'white';
  const width = Math.ceil(scene.width * scale);
  const height = Math.ceil(scene.height * scale);
  if (width > MAX_EXPORT_EDGE || height > MAX_EXPORT_EDGE || width * height > MAX_EXPORT_PIXELS) {
    throw new Error(t('图片过大（{width}×{height}），请降低倍率或折叠部分分支后再导出', { width, height }));
  }
  const canvas =
    typeof document !== 'undefined'
      ? document.createElement('canvas')
      : new OffscreenCanvas(width, height);
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error(t('当前环境不支持 Canvas 导出'));

  if (background !== 'transparent') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
  }
  ctx.save();
  ctx.scale(scale, scale);
  drawConnectors(ctx, scene);
  for (const node of scene.nodes) drawNode(ctx, node, scene.settings);
  ctx.restore();
  return { canvas, width, height, scale, background };
}

export function canvasToBlob(canvas) {
  return new Promise((resolve, reject) => {
    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error(t('PNG 编码失败')));
      }, 'image/png');
    } else {
      reject(new Error(t('当前环境不支持导出 PNG')));
    }
  });
}

export async function exportPng(scene, options = {}) {
  const rendered = renderPngCanvas(scene, options);
  const blob = await canvasToBlob(rendered.canvas);
  return { ...rendered, blob, size: blob.size };
}

// Re-export helpers useful for debugging / tests.
export { getTheme, getBranchColor, withAlpha };

// Connector path generation shared by SVG DOM rendering and offscreen PNG export.

export function elbowH(x1, y1, x2, y2) {
  if (Math.abs(y2 - y1) < 0.5) return `M${x1} ${y1} H${x2}`;
  const sx = x2 > x1 ? 1 : -1;
  const mx = (x1 + x2) / 2;
  const sy = y2 > y1 ? 1 : -1;
  const r = Math.min(10, Math.abs(y2 - y1) / 2, Math.abs(mx - x1), Math.abs(x2 - mx));
  return `M${x1} ${y1} H${mx - sx * r} Q${mx} ${y1} ${mx} ${y1 + sy * r} V${y2 - sy * r} Q${mx} ${y2} ${mx + sx * r} ${y2} H${x2}`;
}

export function elbowV(x1, y1, x2, y2) {
  if (Math.abs(x2 - x1) < 0.5) return `M${x1} ${y1} V${y2}`;
  const sy = y2 > y1 ? 1 : -1;
  const my = (y1 + y2) / 2;
  const sx = x2 > x1 ? 1 : -1;
  const r = Math.min(10, Math.abs(x2 - x1) / 2, Math.abs(my - y1), Math.abs(y2 - my));
  return `M${x1} ${y1} V${my - sy * r} Q${x1} ${my} ${x1 + sx * r} ${my} H${x2 - sx * r} Q${x2} ${my} ${x2} ${my + sy * r} V${y2}`;
}

export function bracketH(x1, y1, x2, y2) {
  const xm = (x1 + x2) / 2;
  const r = Math.min(8, Math.abs(y2 - y1) / 2, Math.abs(xm - x1), Math.abs(x2 - xm));
  if (Math.abs(y2 - y1) < 0.5) return `M${x1} ${y1} H${x2}`;
  const sy = y2 > y1 ? 1 : -1;
  const sx = x2 > x1 ? 1 : -1;
  return `M${x1} ${y1} H${xm - sx * r} Q${xm} ${y1} ${xm} ${y1 + sy * r} V${y2 - sy * r} Q${xm} ${y2} ${xm + sx * r} ${y2} H${x2}`;
}

/**
 * Returns an SVG path string for the edge parent -> child.
 * Uses actual node boxes so both DOM SVG and Canvas Path2D produce identical connectors.
 */
export function connectorPath(parent, child, skeleton, lineStyle) {
  if (skeleton === 'org') {
    const x1 = parent.x + parent.w / 2;
    const y1 = parent.y + parent.h;
    const x2 = child.x + child.w / 2;
    const y2 = child.y;
    if (lineStyle === 'straight') return `M${x1} ${y1} L${x2} ${y2}`;
    if (lineStyle === 'elbow') return elbowV(x1, y1, x2, y2);
    const dy = Math.max(18, (y2 - y1) * 0.5);
    return `M${x1} ${y1} C${x1} ${y1 + dy},${x2} ${y2 - dy},${x2} ${y2}`;
  }

  if (skeleton === 'fishbone') {
    const x1 = parent.x + parent.w;
    const y1 = parent.y + parent.h / 2;
    const x2 = child.x;
    const y2 = child.y + child.h / 2;
    return `M${x1} ${y1} L${x2} ${y2}`;
  }

  if (skeleton === 'logic-left') {
    const x1 = parent.x;
    const y1 = parent.y + parent.h / 2;
    const x2 = child.x + child.w;
    const y2 = child.y + child.h / 2;
    if (lineStyle === 'straight') return `M${x1} ${y1} L${x2} ${y2}`;
    if (lineStyle === 'elbow') return elbowH(x1, y1, x2, y2);
    const dx = Math.max(24, (x1 - x2) * 0.45);
    return `M${x1} ${y1} C${x1 - dx} ${y1},${x2 + dx} ${y2},${x2} ${y2}`;
  }

  const x1 = parent.x + parent.w;
  const y1 = parent.y + parent.h / 2;
  const x2 = child.x;
  const y2 = child.y + child.h / 2;

  if (skeleton === 'bracket') {
    if (lineStyle === 'straight') return `M${x1} ${y1} L${x2} ${y2}`;
    if (lineStyle === 'elbow') return bracketH(x1, y1, x2, y2);
    const dx = Math.max(24, (x2 - x1) * 0.45);
    return `M${x1} ${y1} C${x1 + dx} ${y1},${x2 - dx} ${y2},${x2} ${y2}`;
  }

  if (lineStyle === 'straight') return `M${x1} ${y1} L${x2} ${y2}`;
  if (lineStyle === 'elbow') return elbowH(x1, y1, x2, y2);
  const dx = Math.max(24, (x2 - x1) * 0.45);
  return `M${x1} ${y1} C${x1 + dx} ${y1},${x2 - dx} ${y2},${x2} ${y2}`;
}

export function edgeColor(child) {
  return child.branchColor;
}

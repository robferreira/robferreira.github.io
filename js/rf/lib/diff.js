/**
 * Myers O(ND) diff on line arrays. Returns operations:
 * { type: 'equal'|'add'|'remove', lines: string[] }
 */
export function diffLines(aText, bText) {
  const a = String(aText ?? '').split('\n');
  const b = String(bText ?? '').split('\n');
  const n = a.length;
  const m = b.length;
  const max = n + m;
  const offset = max;
  const v = new Array(2 * max + 1).fill(0);
  const trace = [];

  for (let d = 0; d <= max; d += 1) {
    const vCopy = v.slice();
    for (let k = -d; k <= d; k += 2) {
      let x;
      if (k === -d || (k !== d && v[offset + k - 1] < v[offset + k + 1])) x = v[offset + k + 1];
      else x = v[offset + k - 1] + 1;
      let y = x - k;
      while (x < n && y < m && a[x] === b[y]) {
        x += 1;
        y += 1;
      }
      v[offset + k] = x;
      if (x >= n && y >= m) {
        trace.push(vCopy);
        return build(a, b, trace, v, offset, d);
      }
    }
    trace.push(v.slice());
  }
  return [{ type: 'equal', lines: a }];
}

function build(a, b, trace, finalV, offset, dFinal) {
  const ops = [];
  let x = a.length;
  let y = b.length;

  for (let d = dFinal; d > 0; d -= 1) {
    const v = trace[d - 1] || finalV;
    const k = x - y;
    let prevK;
    if (k === -d || (k !== d && v[offset + k - 1] < v[offset + k + 1])) prevK = k + 1;
    else prevK = k - 1;
    const prevX = v[offset + prevK];
    const prevY = prevX - prevK;

    while (x > prevX && y > prevY) {
      ops.push({ type: 'equal', line: a[x - 1] });
      x -= 1;
      y -= 1;
    }
    if (x === prevX) {
      ops.push({ type: 'add', line: b[prevY] });
      y = prevY;
    } else {
      ops.push({ type: 'remove', line: a[prevX] });
      x = prevX;
    }
  }
  while (x > 0 && y > 0) {
    ops.push({ type: 'equal', line: a[x - 1] });
    x -= 1;
    y -= 1;
  }
  while (x > 0) {
    ops.push({ type: 'remove', line: a[x - 1] });
    x -= 1;
  }
  while (y > 0) {
    ops.push({ type: 'add', line: b[y - 1] });
    y -= 1;
  }

  ops.reverse();
  const grouped = [];
  for (const op of ops) {
    const last = grouped[grouped.length - 1];
    if (last && last.type === op.type) last.lines.push(op.line);
    else grouped.push({ type: op.type, lines: [op.line] });
  }
  return grouped;
}

export function diffStats(ops) {
  return ops.reduce((acc, op) => {
    if (op.type === 'add') acc.added += op.lines.length;
    if (op.type === 'remove') acc.removed += op.lines.length;
    if (op.type === 'equal') acc.equal += op.lines.length;
    return acc;
  }, { added: 0, removed: 0, equal: 0 });
}

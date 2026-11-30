const PREFIX = 'rf:';

function storage() {
  try {
    const s = window.localStorage;
    const probe = '__rf_probe__';
    s.setItem(probe, '1');
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}

const backend = typeof window !== 'undefined' ? storage() : null;
const memory = new Map();

export function getRaw(key) {
  if (backend) return backend.getItem(key);
  return memory.has(key) ? memory.get(key) : null;
}

export function setRaw(key, value) {
  if (backend) {
    try {
      backend.setItem(key, value);
      return;
    } catch {
      /* quota or privacy mode: fall back to memory */
    }
  }
  memory.set(key, value);
}

export function removeRaw(key) {
  if (backend) backend.removeItem(key);
  memory.delete(key);
}

/** Namespaced JSON storage. Values are validated by the optional `validate` callback on read. */
export function get(key, fallback = null, validate) {
  const value = getRaw(PREFIX + key);
  if (value == null) return fallback;
  try {
    const parsed = JSON.parse(value);
    if (validate && !validate(parsed)) return fallback;
    return parsed;
  } catch {
    return fallback;
  }
}

export function set(key, value) {
  setRaw(PREFIX + key, JSON.stringify(value));
}

export function remove(key) {
  removeRaw(PREFIX + key);
}

export const isStringArray = (v) => Array.isArray(v) && v.every((x) => typeof x === 'string');

/** Keeps a bounded most-recent-first list of unique string ids. */
export function pushRecent(key, id, max = 8) {
  const list = get(key, [], isStringArray).filter((x) => x !== id);
  list.unshift(id);
  set(key, list.slice(0, max));
  return list.slice(0, max);
}

export function toggleInList(key, id) {
  const list = get(key, [], isStringArray);
  const idx = list.indexOf(id);
  if (idx >= 0) list.splice(idx, 1);
  else list.push(id);
  set(key, list);
  return idx < 0;
}

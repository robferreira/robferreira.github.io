const cache = new Map();

/** Loads a JSON file from `/data/`. Results are memoized per page load. */
export function loadData(name) {
  const url = name.startsWith('/') ? name : `/data/${name}.json`;
  if (!cache.has(url)) {
    cache.set(url, fetch(url, { credentials: 'same-origin' }).then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return res.json();
    }).catch((err) => {
      cache.delete(url);
      throw err;
    }));
  }
  return cache.get(url);
}

/** Same as loadData but resolves to `fallback` on failure. */
export async function loadDataSafe(name, fallback = null) {
  try {
    return await loadData(name);
  } catch (err) {
    console.warn(`[rf] ${name}:`, err.message);
    return fallback;
  }
}

export function loadMany(names) {
  return Promise.all(names.map((n) => loadDataSafe(n)));
}

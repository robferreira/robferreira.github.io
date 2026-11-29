import { CDN } from '../core/site.js';

const DB_NAME = 'rf-embeddings';
const STORE = 'vectors';
const MODEL_ID = 'Xenova/multilingual-e5-small';
const META = {
  model: MODEL_ID,
  dtype: 'q8',
  pooling: 'mean',
  normalize: true,
  prefixPassage: 'passage: ',
  prefixQuery: 'query: '
};

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet(key) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const req = tx.objectStore(STORE).get(key);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

async function idbSet(key, value) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function clearEmbeddingCache() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

let extractorPromise = null;

async function getExtractor() {
  if (!extractorPromise) {
    extractorPromise = import(CDN.transformers).then(async (mod) => {
      const { pipeline, env } = mod;
      env.allowLocalModels = false;
      return pipeline('feature-extraction', MODEL_ID, { quantized: true });
    });
  }
  return extractorPromise;
}

async function embedOne(extractor, text, prefix) {
  const out = await extractor(`${prefix}${text}`, { pooling: META.pooling, normalize: META.normalize });
  return Array.from(out.data);
}

export async function ensurePassageIndex(kb, { onProgress } = {}) {
  const cacheKey = `index:${META.model}:${kb.hash || 'na'}`;
  const cached = await idbGet(cacheKey);
  if (cached?.meta
    && cached.meta.model === META.model
    && cached.meta.pooling === META.pooling
    && cached.meta.normalize === META.normalize
    && cached.kbHash === kb.hash
    && Array.isArray(cached.vectors)
    && cached.vectors.length === kb.docs.length) {
    return cached.vectors;
  }

  const extractor = await getExtractor();
  const vectors = [];
  for (let i = 0; i < kb.docs.length; i += 1) {
    const doc = kb.docs[i];
    const text = `${doc.titleText}. ${doc.bodyText}`;
    vectors.push(await embedOne(extractor, text, META.prefixPassage));
    onProgress?.({ done: i + 1, total: kb.docs.length });
  }

  await idbSet(cacheKey, {
    meta: META,
    kbHash: kb.hash,
    vectors
  });
  return vectors;
}

export async function embedQuery(text) {
  const extractor = await getExtractor();
  return embedOne(extractor, text, META.prefixQuery);
}

export function cosine(a, b) {
  const n = Math.min(a.length, b.length);
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < n; i += 1) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom ? dot / denom : 0;
}

export async function semanticSearch(kb, query, { limit = 6, onProgress } = {}) {
  const vectors = await ensurePassageIndex(kb, { onProgress });
  const q = await embedQuery(query);
  return kb.docs
    .map((doc, i) => ({
      ...doc,
      score: cosine(q, vectors[i]),
      mode: 'semantic'
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .filter((d) => d.score > 0.15);
}

export { META as EMBEDDING_META };

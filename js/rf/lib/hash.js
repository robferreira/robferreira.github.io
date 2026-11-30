const ALGOS = {
  'SHA-256': 'SHA-256',
  'SHA-384': 'SHA-384',
  'SHA-512': 'SHA-512'
};

function toHex(buffer) {
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function supportedHashAlgos() {
  return Object.keys(ALGOS);
}

export async function hashText(text, algorithm = 'SHA-256') {
  const algo = ALGOS[algorithm];
  if (!algo) return { ok: false, error: 'unsupported_algorithm' };
  if (typeof crypto === 'undefined' || !crypto.subtle) return { ok: false, error: 'webcrypto_unavailable' };
  try {
    const data = new TextEncoder().encode(String(text ?? ''));
    const digest = await crypto.subtle.digest(algo, data);
    return { ok: true, algorithm: algo, hex: toHex(digest), bytes: data.byteLength };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

export async function hashFile(file, algorithm = 'SHA-256') {
  const algo = ALGOS[algorithm];
  if (!algo) return { ok: false, error: 'unsupported_algorithm' };
  if (typeof crypto === 'undefined' || !crypto.subtle) return { ok: false, error: 'webcrypto_unavailable' };
  if (!file) return { ok: false, error: 'no_file' };
  try {
    const buffer = await file.arrayBuffer();
    const digest = await crypto.subtle.digest(algo, buffer);
    return { ok: true, algorithm: algo, hex: toHex(digest), bytes: buffer.byteLength, name: file.name };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

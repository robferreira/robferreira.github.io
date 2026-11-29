const textEncoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;
const textDecoder = typeof TextDecoder !== 'undefined' ? new TextDecoder() : null;

function bytesToBinary(bytes) {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return binary;
}

function binaryToBytes(binary) {
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export function encodeBase64(text, { urlSafe = false } = {}) {
  const value = String(text ?? '');
  if (!textEncoder) return { ok: false, error: 'TextEncoder unavailable' };
  try {
    let encoded = btoa(bytesToBinary(textEncoder.encode(value)));
    if (urlSafe) encoded = encoded.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
    return { ok: true, text: encoded };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

export function decodeBase64(text, { urlSafe = false } = {}) {
  let value = String(text ?? '').trim().replace(/\s+/g, '');
  if (!value) return { ok: false, error: 'empty' };
  if (!textDecoder) return { ok: false, error: 'TextDecoder unavailable' };
  try {
    if (urlSafe || /[-_]/.test(value)) {
      value = value.replace(/-/g, '+').replace(/_/g, '/');
      while (value.length % 4) value += '=';
    }
    if (!/^[A-Za-z0-9+/]*={0,2}$/.test(value)) {
      return { ok: false, error: 'invalid_alphabet' };
    }
    const decoded = textDecoder.decode(binaryToBytes(atob(value)));
    return { ok: true, text: decoded };
  } catch (err) {
    return { ok: false, error: err.message || 'invalid_base64' };
  }
}

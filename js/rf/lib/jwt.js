import { decodeBase64 } from './base64.js';

function decodePart(part) {
  const result = decodeBase64(part, { urlSafe: true });
  if (!result.ok) return result;
  try {
    return { ok: true, value: JSON.parse(result.text), text: result.text };
  } catch (err) {
    return { ok: false, error: err.message, text: result.text };
  }
}

function formatClaimDate(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  const ms = value < 1e12 ? value * 1000 : value;
  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

/** Decodes a JWT locally. Does NOT validate the signature. */
export function decodeJwt(token) {
  const raw = String(token ?? '').trim();
  if (!raw) return { ok: false, error: 'empty' };
  const parts = raw.split('.');
  if (parts.length < 2 || parts.length > 3) return { ok: false, error: 'invalid_structure' };

  const header = decodePart(parts[0]);
  if (!header.ok) return { ok: false, error: `header:${header.error}` };
  const payload = decodePart(parts[1]);
  if (!payload.ok) return { ok: false, error: `payload:${payload.error}` };

  const claims = payload.value && typeof payload.value === 'object' ? payload.value : {};
  const now = Date.now();
  const expIso = formatClaimDate(claims.exp);
  const iatIso = formatClaimDate(claims.iat);
  const nbfIso = formatClaimDate(claims.nbf);
  const expired = typeof claims.exp === 'number' && (claims.exp < 1e12 ? claims.exp * 1000 : claims.exp) < now;
  const notBefore = typeof claims.nbf === 'number' && (claims.nbf < 1e12 ? claims.nbf * 1000 : claims.nbf) > now;

  return {
    ok: true,
    header: header.value,
    payload: payload.value,
    signature: parts[2] || null,
    meta: {
      expired,
      notBefore,
      exp: expIso,
      iat: iatIso,
      nbf: nbfIso,
      signaturePresent: Boolean(parts[2]),
      warning: 'decode_only'
    }
  };
}

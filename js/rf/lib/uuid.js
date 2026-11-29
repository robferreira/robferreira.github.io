function randomBytes(size) {
  const bytes = new Uint8Array(size);
  if (typeof crypto === 'undefined' || !crypto.getRandomValues) {
    throw new Error('secure_random_unavailable');
  }
  crypto.getRandomValues(bytes);
  return bytes;
}

function toHex(bytes) {
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function uuidV4() {
  const bytes = randomBytes(16);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = toHex(bytes);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** UUID version 7 (time-ordered) using Unix epoch milliseconds + random bits. */
export function uuidV7(now = Date.now()) {
  const bytes = randomBytes(16);
  const ts = BigInt(now);
  bytes[0] = Number((ts >> 40n) & 0xffn);
  bytes[1] = Number((ts >> 32n) & 0xffn);
  bytes[2] = Number((ts >> 24n) & 0xffn);
  bytes[3] = Number((ts >> 16n) & 0xffn);
  bytes[4] = Number((ts >> 8n) & 0xffn);
  bytes[5] = Number(ts & 0xffn);
  bytes[6] = (bytes[6] & 0x0f) | 0x70;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = toHex(bytes);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function generateUuids({ version = 4, count = 1, now = Date.now() } = {}) {
  const n = Math.min(Math.max(Number(count) || 1, 1), 500);
  const list = [];
  for (let i = 0; i < n; i += 1) {
    list.push(version === 7 ? uuidV7(now + i) : uuidV4());
  }
  return list;
}

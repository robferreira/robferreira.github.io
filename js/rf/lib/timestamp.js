export function parseTimestampInput(input, { assumeSeconds = null } = {}) {
  const raw = String(input ?? '').trim();
  if (!raw) return { ok: false, error: 'empty' };

  if (/^-?\d+(\.\d+)?$/.test(raw)) {
    const num = Number(raw);
    if (!Number.isFinite(num)) return { ok: false, error: 'invalid_number' };
    const asSeconds = assumeSeconds === true || (assumeSeconds == null && Math.abs(num) < 1e12);
    const ms = asSeconds ? Math.trunc(num * 1000) : Math.trunc(num);
    const date = new Date(ms);
    if (Number.isNaN(date.getTime())) return { ok: false, error: 'invalid_date' };
    return { ok: true, date, inputKind: asSeconds ? 'unix-s' : 'unix-ms' };
  }

  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return { ok: false, error: 'invalid_date' };
  return { ok: true, date, inputKind: 'iso-or-locale' };
}

export function formatTimestamp(date, timeZone = 'UTC') {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return { ok: false, error: 'invalid_date' };
  }
  const unixMs = date.getTime();
  const unixS = Math.floor(unixMs / 1000);
  let zoned = null;
  try {
    zoned = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
      timeZoneName: 'short'
    }).format(date);
  } catch {
    zoned = null;
  }
  return {
    ok: true,
    unixSeconds: unixS,
    unixMilliseconds: unixMs,
    iso: date.toISOString(),
    utc: date.toUTCString(),
    local: date.toString(),
    timezone: timeZone,
    inTimezone: zoned
  };
}

export function nowTimestamp() {
  return formatTimestamp(new Date());
}

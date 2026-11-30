export function encodeUrlComponent(text) {
  try {
    return { ok: true, text: encodeURIComponent(String(text ?? '')) };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

export function decodeUrlComponent(text) {
  try {
    return { ok: true, text: decodeURIComponent(String(text ?? '').replace(/\+/g, '%20')) };
  } catch (err) {
    return { ok: false, error: err.message || 'invalid_encoding' };
  }
}

export function encodeUrl(text) {
  try {
    return { ok: true, text: encodeURI(String(text ?? '')) };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

export function decodeUrl(text) {
  try {
    return { ok: true, text: decodeURI(String(text ?? '')) };
  } catch (err) {
    return { ok: false, error: err.message || 'invalid_encoding' };
  }
}

/** Parses a URL and returns components + query parameters. Accepts absolute URLs and relative query strings. */
export function analyzeUrl(input) {
  const raw = String(input ?? '').trim();
  if (!raw) return { ok: false, error: 'empty' };
  try {
    const candidate = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(raw) || raw.startsWith('//')
      ? raw
      : raw.startsWith('?')
        ? `https://example.invalid/${raw}`
        : `https://example.invalid/${raw.replace(/^\//, '')}`;
    const url = new URL(candidate);
    const params = [];
    url.searchParams.forEach((value, key) => params.push({ key, value }));
    const isSynthetic = url.hostname === 'example.invalid';
    return {
      ok: true,
      href: isSynthetic ? raw : url.href,
      protocol: isSynthetic ? null : url.protocol,
      host: isSynthetic ? null : url.host,
      hostname: isSynthetic ? null : url.hostname,
      port: isSynthetic ? null : url.port,
      pathname: isSynthetic && !raw.includes('/') ? null : url.pathname,
      search: url.search,
      hash: url.hash,
      params
    };
  } catch (err) {
    return { ok: false, error: err.message || 'invalid_url' };
  }
}

/**
 * 5-field cron (minute hour day-of-month month day-of-week).
 * GitHub Actions mode documents UTC-only scheduling and unsupported features.
 */

const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
const DOWS = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };

function parseToken(raw, min, max, names = null) {
  let token = String(raw).toLowerCase();
  if (names && names[token] != null) return names[token];
  if (token === '*') return { any: true };
  if (token.startsWith('*/')) {
    const step = Number(token.slice(2));
    if (!Number.isInteger(step) || step < 1) throw new Error(`invalid_step:${raw}`);
    return { any: true, step };
  }
  if (token.includes('/')) {
    const [base, stepRaw] = token.split('/');
    const step = Number(stepRaw);
    if (!Number.isInteger(step) || step < 1) throw new Error(`invalid_step:${raw}`);
    const range = parseRange(base, min, max, names);
    return { ...range, step };
  }
  if (token.includes('-')) return parseRange(token, min, max, names);
  if (token.includes(',')) {
    return { values: token.split(',').flatMap((part) => expandField(parseToken(part, min, max, names), min, max)) };
  }
  const n = Number(token);
  if (!Number.isInteger(n) || n < min || n > max) throw new Error(`invalid_value:${raw}`);
  return { values: [n] };
}

function parseRange(base, min, max, names) {
  const [aRaw, bRaw] = base.split('-');
  let a = names && names[aRaw] != null ? names[aRaw] : Number(aRaw);
  let b = names && names[bRaw] != null ? names[bRaw] : Number(bRaw);
  if (!Number.isInteger(a) || !Number.isInteger(b) || a < min || b > max || a > b) {
    throw new Error(`invalid_range:${base}`);
  }
  return { from: a, to: b };
}

function expandField(parsed, min, max) {
  if (parsed.values) return parsed.values;
  const start = parsed.any ? min : parsed.from;
  const end = parsed.any ? max : parsed.to;
  const step = parsed.step || 1;
  const out = [];
  for (let i = start; i <= end; i += step) out.push(i);
  return out;
}

export function parseCron(expression) {
  const raw = String(expression ?? '').trim().replace(/\s+/g, ' ');
  if (!raw) return { ok: false, error: 'empty' };
  const parts = raw.split(' ');
  if (parts.length !== 5) return { ok: false, error: 'expected_5_fields' };
  try {
    const fields = {
      minute: expandField(parseToken(parts[0], 0, 59), 0, 59),
      hour: expandField(parseToken(parts[1], 0, 23), 0, 23),
      dayOfMonth: expandField(parseToken(parts[2], 1, 31), 1, 31),
      month: expandField(parseToken(parts[3], 1, 12, MONTHS), 1, 12),
      dayOfWeek: expandField(parseToken(parts[4], 0, 7, DOWS), 0, 7).map((d) => (d === 7 ? 0 : d))
    };
    // Unique sorted
    for (const key of Object.keys(fields)) {
      fields[key] = [...new Set(fields[key])].sort((a, b) => a - b);
    }
    return { ok: true, expression: raw, fields };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

function matchesDate(fields, date) {
  return fields.month.includes(date.getUTCMonth() + 1)
    && fields.hour.includes(date.getUTCHours())
    && fields.minute.includes(date.getUTCMinutes())
    && fields.dayOfMonth.includes(date.getUTCDate())
    && fields.dayOfWeek.includes(date.getUTCDay());
}

/** Next N matches in UTC (cron fields are interpreted as UTC). */
export function nextCronRuns(expression, { count = 5, from = new Date(), maxIterations = 366 * 24 * 60 } = {}) {
  const parsed = parseCron(expression);
  if (!parsed.ok) return parsed;
  const start = new Date(from.getTime());
  start.setUTCSeconds(0, 0);
  start.setUTCMinutes(start.getUTCMinutes() + 1);
  const runs = [];
  let cursor = start;
  for (let i = 0; i < maxIterations && runs.length < count; i += 1) {
    if (matchesDate(parsed.fields, cursor)) runs.push(new Date(cursor.getTime()));
    cursor = new Date(cursor.getTime() + 60_000);
  }
  return { ok: true, expression: parsed.expression, runs, timezone: 'UTC' };
}

export function describeCron(expression, lang = 'en') {
  const parsed = parseCron(expression);
  if (!parsed.ok) return parsed;
  const { minute, hour, dayOfMonth, month, dayOfWeek } = parsed.fields;
  const join = (arr) => arr.join(lang === 'pt' ? ', ' : ', ');
  const every = (label) => (lang === 'pt' ? `a cada ${label}` : `every ${label}`);
  const parts = [];
  parts.push(minute.length === 60 ? (lang === 'pt' ? 'todo minuto' : 'every minute') : minute.length === 1 ? (lang === 'pt' ? `no minuto ${minute[0]}` : `at minute ${minute[0]}`) : `${every(lang === 'pt' ? 'minuto' : 'minute')} (${join(minute)})`);
  parts.push(hour.length === 24 ? (lang === 'pt' ? 'toda hora' : 'every hour') : hour.length === 1 ? (lang === 'pt' ? `às ${hour[0]}h` : `at hour ${hour[0]}`) : `${every(lang === 'pt' ? 'hora' : 'hour')} (${join(hour)})`);
  if (dayOfMonth.length < 31) parts.push(lang === 'pt' ? `nos dias ${join(dayOfMonth)}` : `on day(s) ${join(dayOfMonth)}`);
  if (month.length < 12) parts.push(lang === 'pt' ? `nos meses ${join(month)}` : `in month(s) ${join(month)}`);
  if (dayOfWeek.length < 7) {
    const names = lang === 'pt'
      ? ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
      : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    parts.push(lang === 'pt' ? `nas ${join(dayOfWeek.map((d) => names[d]))}` : `on ${join(dayOfWeek.map((d) => names[d]))}`);
  }
  return { ok: true, text: parts.join(lang === 'pt' ? '; ' : '; '), timezone: 'UTC' };
}

export function buildCron({ minute = '*', hour = '*', dayOfMonth = '*', month = '*', dayOfWeek = '*' } = {}) {
  return `${minute} ${hour} ${dayOfMonth} ${month} ${dayOfWeek}`;
}

export const GITHUB_ACTIONS_NOTES = {
  pt: [
    'GitHub Actions interpreta cron apenas em UTC.',
    'A resolução mínima prática é de cerca de 5 minutos; horários exatos podem atrasar.',
    'Não há suporte a segundos nem a anos.',
    'Evite picos: muitos workflows no mesmo minuto sofrem fila.'
  ],
  en: [
    'GitHub Actions evaluates cron schedules in UTC only.',
    'Practical resolution is about 5 minutes; exact times may be delayed.',
    'Seconds and years are not supported.',
    'Avoid thundering herds: many workflows at the same minute are queued.'
  ]
};

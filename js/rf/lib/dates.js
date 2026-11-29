/** Parses `YYYY-MM-DD` as a local date (avoids the UTC shift of `new Date('YYYY-MM-DD')`). */
export function parseLocalDate(value) {
  if (value instanceof Date) return new Date(value.getTime());
  const [y, m, d] = String(value).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function monthsBetween(start, end) {
  const a = parseLocalDate(start);
  const b = parseLocalDate(end);
  let months = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
  if (b.getDate() < a.getDate()) months -= 1;
  return Math.max(months, 0);
}

export function splitMonths(total) {
  return { years: Math.floor(total / 12), months: total % 12 };
}

export function ageOn(birthDate, today = new Date()) {
  const b = parseLocalDate(birthDate);
  let age = today.getFullYear() - b.getFullYear();
  const beforeBirthday = today.getMonth() < b.getMonth() || (today.getMonth() === b.getMonth() && today.getDate() < b.getDate());
  if (beforeBirthday) age -= 1;
  return age;
}

/** Formats a month count, e.g. "3 anos e 2 meses". `words` holds the localized unit strings. */
export function formatDuration(totalMonths, words) {
  const { years, months } = splitMonths(totalMonths);
  if (!years && !months) return words.lessThanMonth;
  const parts = [];
  if (years) parts.push(years === 1 ? words.year : words.years.replace('{n}', years));
  if (months) parts.push(months === 1 ? words.month : words.months.replace('{n}', months));
  return parts.join(` ${words.and} `);
}

/** Career metrics derived from career.json. Returns only values that can be computed. */
export function careerMetrics(career, today = new Date()) {
  const jobs = career?.jobs || [];
  if (!jobs.length) return null;
  const starts = jobs.map((j) => parseLocalDate(j.start)).sort((a, b) => a - b);
  const totalMonths = monthsBetween(starts[0], today);
  const dataSince = career.dataAndAiSince?.date;
  const current = jobs.find((j) => !j.end);
  const currentRole = current?.roles?.find((r) => !r.end) || null;
  return {
    totalMonths,
    dataAiMonths: dataSince ? monthsBetween(dataSince, today) : null,
    companies: new Set(jobs.map((j) => j.company)).size,
    firstJobStart: jobs.map((j) => j.start).sort()[0],
    current: current ? { job: current, role: currentRole } : null
  };
}

export function jobMonths(job, today = new Date()) {
  return monthsBetween(job.start, job.end ? job.end : today);
}

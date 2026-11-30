/**
 * Thematic SVG covers for setup categories.
 * Priority is data-driven: photo, collage, illustration, gradient.
 */
const ORDER = ['photo', 'collage', 'illustration', 'gradient'];

function gid(id, name) {
  return `setup-art-${id}-${name}`;
}

function scene(id, accent, shapes, extraDefs = '') {
  const bg = gid(id, 'bg');
  const glow = gid(id, 'glow');
  const soft = gid(id, 'soft');
  return `<svg class="setup-art" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="${bg}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1b2944"/>
        <stop offset="100%" stop-color="#0b1020"/>
      </linearGradient>
      <radialGradient id="${glow}" cx="72%" cy="28%" r="58%">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.42"/>
        <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
      </radialGradient>
      <filter id="${soft}" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="12" stdDeviation="10" flood-color="#020617" flood-opacity="0.4"/>
      </filter>
      ${extraDefs}
    </defs>
    <rect width="640" height="360" fill="url(#${bg})"/>
    <rect width="640" height="360" fill="url(#${glow})"/>
    <g filter="url(#${soft})" fill="none" stroke="${accent}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${shapes}</g>
  </svg>`;
}

const ART = {
  monitors: scene('monitors', '#93c5fd', `
    <rect x="86" y="78" width="92" height="168" rx="10" fill="#0e1728"/>
    <rect x="198" y="96" width="250" height="132" rx="12" fill="#101a2e"/>
    <rect x="214" y="112" width="218" height="8" rx="4" fill="#60a5fa" stroke="none" opacity="0.85"/>
    <rect x="468" y="168" width="108" height="68" rx="8" fill="#0e1728"/>
    <path d="M132 246v16M323 228v18M522 236v14" stroke-width="2"/>`),
  computers: scene('computers', '#7dd3fc', `
    <rect x="118" y="86" width="196" height="128" rx="12" fill="#101a2e"/>
    <path d="M108 228h236l-18 18H128z" fill="#152238" stroke-linejoin="round"/>
    <rect x="390" y="108" width="118" height="138" rx="12" fill="#0e1728"/>
    <rect x="408" y="128" width="82" height="54" rx="6" fill="#17263d" stroke="none"/>
    <circle cx="449" cy="214" r="6" fill="#7dd3fc" stroke="none"/>`),
  audio: scene('audio', '#67e8f9', `
    <path d="M210 168v-8a78 78 0 0 1 156 0v8"/>
    <rect x="176" y="160" width="42" height="64" rx="14" fill="#102033"/>
    <rect x="358" y="160" width="42" height="64" rx="14" fill="#102033"/>
    <rect x="430" y="118" width="28" height="78" rx="14" fill="#102033"/>
    <path d="M444 196v28" />
    <circle cx="444" cy="232" r="10" fill="#102033"/>`),
  peripherals: scene('peripherals', '#a5b4fc', `
    <rect x="96" y="118" width="300" height="112" rx="16" fill="#101a2e"/>
    <path d="M122 150h28M166 150h28M210 150h28M254 150h28M298 150h28M342 150h28M122 186h248" stroke-width="2" opacity="0.8"/>
    <rect x="430" y="132" width="78" height="112" rx="28" fill="#121c31"/>
    <path d="M469 154v22"/>`),
  lighting: scene('lighting', '#fbbf24', `
    <rect x="168" y="92" width="280" height="18" rx="9" fill="#fbbf24" stroke="none" opacity="0.9"/>
    <path d="M196 110v18M420 110v18" stroke="#fde68a"/>
    <circle cx="470" cy="196" r="36" fill="#102033"/>
    <path d="M470 142v-16M518 164l12-12M422 164l-12-12M518 228l12 12M422 228l-12 12" stroke="#fde68a"/>
    <circle cx="470" cy="196" r="10" fill="#fbbf24" stroke="none"/>`),
  connectivity: scene('connectivity', '#38bdf8', `
    <circle cx="196" cy="168" r="28" fill="#102033"/>
    <circle cx="360" cy="112" r="22" fill="#102033"/>
    <circle cx="456" cy="206" r="26" fill="#102033"/>
    <path d="M222 156l118-32M218 180l214 28M380 128l62 64"/>
    <path d="M128 214c18-28 46-42 68-42M128 240c28-36 70-54 104-54" opacity="0.7"/>`),
  wearables: scene('wearables', '#c4b5fd', `
    <rect x="286" y="78" width="68" height="28" rx="8" fill="#17243a" stroke="none"/>
    <rect x="286" y="214" width="68" height="28" rx="8" fill="#17243a" stroke="none"/>
    <circle cx="320" cy="160" r="62" fill="#101a2e"/>
    <circle cx="320" cy="160" r="40"/>
    <path d="M320 142v20l12 8"/>`),
  'home-automation': scene('home-automation', '#86efac', `
    <path d="M250 168 360 96l110 72v92H250z" fill="#101a2e"/>
    <rect x="332" y="196" width="46" height="64" rx="4" fill="#152238" stroke="none"/>
    <circle cx="188" cy="214" r="16" fill="#102033"/>
    <circle cx="188" cy="214" r="5" fill="#86efac" stroke="none"/>
    <path d="M204 214h46"/>`),
  furniture: scene('furniture', '#cbd5e1', `
    <rect x="118" y="78" width="112" height="132" rx="8" fill="#10192c" stroke="none"/>
    <g fill="#cbd5e1" stroke="none" opacity="0.55">
      <circle cx="142" cy="102" r="2.3"/><circle cx="164" cy="102" r="2.3"/><circle cx="186" cy="102" r="2.3"/><circle cx="208" cy="102" r="2.3"/>
      <circle cx="142" cy="124" r="2.3"/><circle cx="164" cy="124" r="2.3"/><circle cx="186" cy="124" r="2.3"/><circle cx="208" cy="124" r="2.3"/>
      <circle cx="142" cy="146" r="2.3"/><circle cx="164" cy="146" r="2.3"/><circle cx="186" cy="146" r="2.3"/><circle cx="208" cy="146" r="2.3"/>
      <circle cx="142" cy="168" r="2.3"/><circle cx="164" cy="168" r="2.3"/><circle cx="186" cy="168" r="2.3"/><circle cx="208" cy="168" r="2.3"/>
    </g>
    <rect x="150" y="112" width="28" height="16" rx="3" fill="#24344f" stroke="none"/>
    <rect x="188" y="138" width="18" height="30" rx="3" fill="#1c2940" stroke="none"/>
    <rect x="328" y="84" width="184" height="112" rx="10" fill="#0c1524" stroke="none"/>
    <rect x="340" y="96" width="160" height="84" rx="4" fill="url(#setup-art-furniture-screen)" stroke="none"/>
    <rect x="356" y="114" width="84" height="6" rx="3" fill="#e2e8f0" stroke="none" opacity="0.6"/>
    <rect x="356" y="128" width="52" height="5" rx="2.5" fill="#94a3b8" stroke="none" opacity="0.45"/>
    <path d="M398 196h44l12 18h-68z" fill="#152033" stroke="none"/>
    <rect x="108" y="214" width="440" height="18" rx="2" fill="url(#setup-art-furniture-desk)" stroke="none"/>
    <rect x="108" y="232" width="440" height="10" fill="#10182a" stroke="none"/>
    <rect x="150" y="242" width="10" height="48" rx="2" fill="#152033" stroke="none"/>
    <rect x="492" y="242" width="10" height="48" rx="2" fill="#152033" stroke="none"/>
    <rect x="468" y="196" width="64" height="16" rx="3" fill="#1e2b42" stroke="none"/>
    <rect x="478" y="186" width="5" height="12" rx="1.5" fill="#cbd5e1" stroke="none" opacity="0.8"/>
    <rect x="490" y="182" width="5" height="16" rx="1.5" fill="#94a3b8" stroke="none" opacity="0.85"/>
    <rect x="502" y="188" width="5" height="10" rx="1.5" fill="#e2e8f0" stroke="none" opacity="0.6"/>
    <rect x="198" y="146" width="76" height="64" rx="16" fill="#121c2e" stroke="none"/>
    <path d="M216 162v34M232 162v34M248 162v34M262 162v34" stroke="#cbd5e1" stroke-width="1.4" opacity="0.4"/>
    <rect x="188" y="202" width="96" height="16" rx="6" fill="#24344f" stroke="none"/>
    <rect x="232" y="218" width="8" height="34" rx="2" fill="#1c283c" stroke="none"/>
    <rect x="204" y="250" width="64" height="5" rx="2.5" fill="#334155" stroke="none"/>
    <circle cx="210" cy="260" r="5" fill="#0c1422" stroke="none"/>
    <circle cx="236" cy="262" r="5" fill="#0c1422" stroke="none"/>
    <circle cx="262" cy="260" r="5" fill="#0c1422" stroke="none"/>
  `, `
    <linearGradient id="setup-art-furniture-screen" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#3d628c"/>
      <stop offset="100%" stop-color="#122033"/>
    </linearGradient>
    <linearGradient id="setup-art-furniture-desk" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#3a4c66"/>
      <stop offset="100%" stop-color="#182232"/>
    </linearGradient>
  `),
};

export function illustrationMarkup(id) {
  return ART[id] || '';
}

export function resolveCover(category) {
  const requested = Array.isArray(category?.coverPriority)
    ? category.coverPriority.filter((item) => ORDER.includes(item))
    : [];
  const order = requested.length ? requested : ORDER;
  for (const kind of order) {
    if (coverAvailable(category, kind)) return kind;
  }
  return 'gradient';
}

function coverAvailable(category, kind) {
  const type = category?.coverType;
  const image = Boolean(category?.coverImage);
  if (kind === 'photo') return image && type !== 'collage';
  if (kind === 'collage') return type === 'collage' && image;
  if (kind === 'illustration') return type !== 'gradient' && Boolean(ART[category?.id]);
  if (kind === 'gradient') return true;
  return false;
}

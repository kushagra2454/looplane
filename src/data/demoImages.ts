import type { ListingCategory } from '../types';

function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

interface IllustrationSpec {
  bg1: string;
  bg2: string;
  accent: string;
  label: string;
  iconPath: string;
}

const CATEGORY_PALETTES: Record<ListingCategory, { bg1: string; bg2: string; accent: string }> = {
  Books: { bg1: '#eef2ff', bg2: '#e0e7ff', accent: '#312e81' },
  Notes: { bg1: '#fefce8', bg2: '#fef3c7', accent: '#92400e' },
  'Study tools': { bg1: '#ecfdf5', bg2: '#d1fae5', accent: '#065f46' },
  Electronics: { bg1: '#f0f9ff', bg2: '#dbeafe', accent: '#1e3a8a' },
  Furniture: { bg1: '#f5f5f4', bg2: '#e7e5e4', accent: '#44403c' },
  'Hostel essentials': { bg1: '#f0fdf4', bg2: '#dcfce7', accent: '#166534' },
  Transport: { bg1: '#ecfeff', bg2: '#cffafe', accent: '#155e75' },
  Sports: { bg1: '#fef2f2', bg2: '#fee2e2', accent: '#991b1b' },
};

function buildProductSvg(spec: IllustrationSpec, viewLabel: string): string {
  return svgToDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 440">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${spec.bg1}" />
      <stop offset="100%" stop-color="${spec.bg2}" />
    </linearGradient>
  </defs>
  <rect width="640" height="440" rx="24" fill="url(#g)" />
  <circle cx="540" cy="88" r="76" fill="${spec.accent}" opacity="0.06" />
  <circle cx="96" cy="360" r="96" fill="${spec.accent}" opacity="0.05" />
  <g transform="translate(210, 95)" stroke="${spec.accent}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none">
    ${spec.iconPath}
  </g>
  <rect x="24" y="24" width="134" height="32" rx="16" fill="#0f172a" opacity="0.82" />
  <text x="91" y="45" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="13" font-weight="600" fill="#a3e635">SAMPLE PHOTO</text>
  <rect x="492" y="24" width="124" height="32" rx="16" fill="#ffffff" opacity="0.88" />
  <text x="554" y="45" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="13" font-weight="600" fill="#334155">${viewLabel}</text>
  <text x="320" y="388" text-anchor="middle" font-family="Plus Jakarta Sans, Inter, system-ui, sans-serif" font-size="22" font-weight="700" fill="${spec.accent}">${spec.label}</text>
</svg>`);
}

const ITEM_ICONS: Record<string, string> = {
  book: `<rect x="28" y="12" width="164" height="196" rx="14" fill="#ffffff" fill-opacity="0.85"/><line x1="64" y1="12" x2="64" y2="208"/><line x1="88" y1="68" x2="162" y2="68"/><line x1="88" y1="98" x2="152" y2="98"/><rect x="88" y="128" width="64" height="36" rx="6" fill="#84cc16" fill-opacity="0.35"/>`,
  notes: `<rect x="34" y="22" width="152" height="186" rx="10" fill="#ffffff" fill-opacity="0.9"/><path d="M22 44h16M22 86h16M22 128h16M22 170h16"/><line x1="68" y1="68" x2="156" y2="68"/><line x1="68" y1="102" x2="156" y2="102"/><line x1="68" y1="136" x2="136" y2="136"/><path d="M72 168l22-14 14 14 28-24" stroke="#65a30d"/>`,
  calculator: `<rect x="42" y="10" width="136" height="200" rx="18" fill="#ffffff" fill-opacity="0.9"/><rect x="60" y="32" width="100" height="44" rx="8" fill="#d9f99d"/><circle cx="76" cy="108" r="10"/><circle cx="110" cy="108" r="10"/><circle cx="144" cy="108" r="10"/><circle cx="76" cy="144" r="10"/><circle cx="110" cy="144" r="10"/><circle cx="144" cy="144" r="10"/><circle cx="76" cy="180" r="10"/><circle cx="110" cy="180" r="10"/><rect x="134" y="170" width="20" height="20" rx="5" fill="#84cc16"/>`,
  mouse: `<rect x="64" y="20" width="92" height="170" rx="46" fill="#ffffff" fill-opacity="0.9"/><line x1="64" y1="88" x2="156" y2="88"/><line x1="110" y1="20" x2="110" y2="88"/><rect x="103" y="44" width="14" height="26" rx="7" fill="#84cc16"/>`,
  keyboard: `<rect x="8" y="54" width="204" height="114" rx="14" fill="#ffffff" fill-opacity="0.9"/><line x1="32" y1="84" x2="54" y2="84"/><line x1="70" y1="84" x2="92" y2="84"/><line x1="108" y1="84" x2="130" y2="84"/><line x1="146" y1="84" x2="188" y2="84"/><line x1="32" y1="112" x2="64" y2="112"/><line x1="80" y1="112" x2="112" y2="112"/><line x1="128" y1="112" x2="188" y2="112"/><line x1="60" y1="140" x2="160" y2="140" stroke="#65a30d"/>`,
  earphones: `<path d="M56 128V96a54 54 0 0 1 108 0v32"/><rect x="38" y="114" width="28" height="58" rx="14" fill="#ffffff" fill-opacity="0.9"/><rect x="154" y="114" width="28" height="58" rx="14" fill="#ffffff" fill-opacity="0.9"/><path d="M110 182v28"/>`,
  table: `<rect x="16" y="54" width="188" height="28" rx="8" fill="#ffffff" fill-opacity="0.9"/><line x1="38" y1="82" x2="38" y2="196"/><line x1="182" y1="82" x2="182" y2="196"/><line x1="38" y1="126" x2="182" y2="126"/>`,
  chair: `<path d="M62 24h96v90H62z" fill="#ffffff" fill-opacity="0.85"/><rect x="52" y="114" width="116" height="24" rx="8" fill="#ffffff"/><line x1="66" y1="138" x2="66" y2="202"/><line x1="154" y1="138" x2="154" y2="202"/>`,
  lamp: `<path d="M72 34h76l22 62H50z" fill="#fef08a"/><line x1="110" y1="96" x2="110" y2="186"/><rect x="66" y="186" width="88" height="18" rx="9" fill="#ffffff"/>`,
  mattress: `<rect x="14" y="64" width="192" height="92" rx="16" fill="#ffffff" fill-opacity="0.92"/><rect x="28" y="46" width="54" height="30" rx="10" fill="#d9f99d"/><line x1="14" y1="114" x2="206" y2="114"/>`,
  bicycle: `<circle cx="54" cy="148" r="42" fill="#ffffff" fill-opacity="0.6"/><circle cx="170" cy="148" r="42" fill="#ffffff" fill-opacity="0.6"/><path d="M54 148l46-64h50l20 64M100 84l16 64h-62"/><line x1="142" y1="68" x2="164" y2="68"/>`,
  racket: `<ellipse cx="110" cy="76" rx="48" ry="60" fill="#ffffff" fill-opacity="0.7"/><line x1="110" y1="136" x2="110" y2="206" stroke-width="10"/><line x1="78" y1="54" x2="142" y2="54" stroke-width="3"/><line x1="74" y1="84" x2="146" y2="84" stroke-width="3"/><line x1="110" y1="22" x2="110" y2="130" stroke-width="3"/>`,
  bookshelf: `<rect x="36" y="18" width="148" height="184" rx="12" fill="#ffffff" fill-opacity="0.88"/><line x1="36" y1="78" x2="184" y2="78"/><line x1="36" y1="140" x2="184" y2="140"/><rect x="54" y="34" width="18" height="44" rx="3" fill="#84cc16" fill-opacity="0.5"/>`,
  extension: `<rect x="20" y="76" width="180" height="58" rx="16" fill="#ffffff" fill-opacity="0.92"/><circle cx="58" cy="105" r="10"/><circle cx="106" cy="105" r="10"/><circle cx="154" cy="105" r="10"/><path d="M20 105H4c-8 0-8 48 16 48h46"/>`,
};

export function getDemoProductImages(
  category: ListingCategory,
  title: string,
  iconKey: keyof typeof ITEM_ICONS = 'book'
): string[] {
  const palette = CATEGORY_PALETTES[category];
  const iconPath = ITEM_ICONS[iconKey] ?? ITEM_ICONS.book;
  const shortLabel = title.length > 30 ? `${title.slice(0, 28)}…` : title;

  return [
    buildProductSvg({ ...palette, label: shortLabel, iconPath }, 'Front view'),
    buildProductSvg(
      {
        bg1: palette.bg2,
        bg2: '#ffffff',
        accent: palette.accent,
        label: `${shortLabel} — Detail`,
        iconPath,
      },
      'Close-up'
    ),
  ];
}

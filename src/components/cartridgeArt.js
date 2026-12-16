// A 320 × 216 label is shared by the shelf, the WebGL decal and the fallback.
const editions = [
  ["PEBBLE BEACH", "#ffcb68", "#1a6855", "#0b3236",
    '<circle cx="224" cy="73" r="44"/><path fill="#409a77" d="M0 94L64 54 128 93 178 63 265 108 320 79V130H0Z"/><path fill="#b5df83" d="M0 116Q120 66 320 119V146H0Z"/><path fill="#143a36" d="M164 39h5v80h-5z"/><path fill="#ff613b" d="M169 39l44 12-44 14z"/><ellipse cx="166" cy="119" rx="14" ry="3" fill="#163537"/><circle cx="117" cy="123" r="6" fill="white"/>'],
  ["MEMORY", "#ff92ee", "#753590", "#311d5f",
    '<g transform="rotate(-13 120 90)"><rect x="83" y="40" width="72" height="91" rx="8"/><path fill="#7525a9" d="M97 70h12V59h22v11h12v19h-11v11h-9v10h-9v-10h-8V89h-9Z"/></g><g transform="rotate(13 203 93)"><rect x="172" y="36" width="72" height="91" rx="8" fill="#ffedbf"/><path d="M184 66h12V55h22v11h12v19h-11v11h-9v10h-9V96h-8V85h-9Z"/></g>'],
  ["RAIL SIGNAL", "#ff9849", "#155781", "#111c39",
    '<path d="M82 149L151 67M238 149L169 67M121 105H199M101 127H219" stroke="#90ccff" stroke-width="7"/><rect x="105" y="36" width="110" height="80" rx="24"/><path d="M117 54h86v28h-86z" fill="#102840"/><path d="M160 53v31" stroke="#ff9849" stroke-width="6"/><circle fill="#fff" cx="126" cy="99" r="7"/><circle fill="#fff" cx="194" cy="99" r="7"/>'],
  ["CARNET SANTÉ", "#70f9c4", "#1a827d", "#103454",
    '<circle cx="160" cy="85" r="56" fill="#fff5ea"/><path fill="#ed5b64" d="M145 45h30v25h25v30h-25v25h-30v-25h-25V70h25Z"/><path stroke="#fff5ea" fill="none" stroke-width="4" d="M0 92h49l12-24 13 44 12-20h19m110 0h19l12-24 13 44 12-20h49"/>'],
  ["DÉMINEUR", "#ffcf49", "#ad4937", "#3c1f37",
    '<path fill="#ffd967" d="M161 22l13 36 42-19-19 33 51 9-41 19 19 31-48-13-18 25-21-26-44 14 18-34-47-17 52-10-18-35 42 21Z"/><circle fill="#241b35" cx="160" cy="86" r="35"/><path fill="white" d="M140 64h12v12h-12Z"/><path stroke="#241b35" stroke-width="8" d="M160 43v86M117 86h86M130 56l60 60M130 116l60-60"/>'],
  ["CY2PIE", "#ff704d", "#5030ae", "#201840",
    '<g transform="rotate(-17 160 83)"><path d="M92 80l68 60 68-60Z"/><ellipse cx="160" cy="79" rx="69" ry="27" fill="#ffd26b"/><ellipse cx="160" cy="76" rx="42" ry="16"/><rect fill="#fff" x="150" y="32" width="20" height="42" rx="6"/><ellipse cx="160" cy="85" rx="137" ry="35" stroke="#7eeaff" stroke-width="5" fill="none"/></g>'],
  ["SMART HOME", "#85e0ff", "#2851aa", "#191f50",
    '<path d="M86 89l74-55 74 55h-17v48H103V89Z"/><path fill="#153067" d="M146 99h28v38h-28Z"/><path stroke="#fff" stroke-width="6" fill="none" d="M209 32q36 7 45 45M205 48q23 3 31 30M200 65q12 1 16 15"/>'],
  ["CYnapse", "#cefa68", "#46764c", "#14393d",
    '<path stroke="#daff85" stroke-width="9" fill="none" d="M58 120V42h200v80h-78V95h49V66h-77v55h-64V68h33v26M58 94h30M180 66V42M121 121v17"/><circle fill="#ff8059" cx="58" cy="124" r="9"/><circle fill="white" cx="121" cy="93" r="9"/>'],
  ["SAF", "#ac9dff", "#454c97", "#1b2143",
    '<path stroke="#d9e5ff" stroke-width="5" fill="none" d="M73 56v26h50v32h74V82h50V56M123 82h74M160 82V42"/><path d="M57 39h32v32H57zM231 39h32v32h-32zM144 98h32v32h-32z"/><circle fill="#ffbf69" cx="160" cy="46" r="18"/>']
];

export const covers = editions.map(([name, accent, sky, base, art], index) => {
  const number = String(index + 1).padStart(2, "0");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="432" viewBox="0 0 320 216">
    <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${base}"/></linearGradient>
    <pattern id="lines" width="4" height="4" patternUnits="userSpaceOnUse"><path stroke="#120e27" stroke-opacity=".14" d="M0 0h4"/></pattern></defs>
    <rect width="320" height="216" fill="url(#sky)"/>
    <g fill="#fff" opacity=".65">${Array.from({length:28},(_,i)=>`<rect x="${i*73%316}" y="${33+i*i*17%95}" width="3" height="3"/>`).join("")}</g>
    <g fill="${accent}">${art}</g><rect width="320" height="150" fill="url(#lines)"/>
    <path fill="${base}" d="M0 144h320v72H0Z"/>
    <path fill="${accent}" d="M0 0h320v25H0ZM0 207h320v9H0Z"/>
    <text font-family="monospace" font-size="15" font-weight="bold" fill="#161126" x="12" y="18">JP / COLLECTION</text>
    <text font-family="monospace" font-size="15" font-weight="bold" fill="#161126" x="284" y="18">${number}</text>
    <text font-family="Arial,sans-serif" font-weight="900" font-size="${name.length>9?33:42}" letter-spacing="-1" text-anchor="middle" fill="#fff8e9" x="160" y="189">${name}</text>
  </svg>`;
  return { accent, name, url:"data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg) };
});

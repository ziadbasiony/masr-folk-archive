/* Hand-drawn art for the archive: the nine doors, their icons, the home tree and storybook drawings.
   Everything is SVG: ink lines with a rough-brush filter, flat watercolour washes and paper grain.
   Motion lives only in the animated scenes (plates.js); the art here stays still. */
(() => {
const INK = '#1d1a17';
// Front doors (simple, for people). Colour = the colour of the atlas door it belongs to.
const DOORS = [
  { k: 'play',    n: 'نلعب',        sub: 'الألعاب الشعبية',                 a: 2, c: '#9a7b0e', x: 180, y: 62 },
  { k: 'eat',     n: 'نأكل',        sub: 'الطعام والمائدة',                 a: 5, c: '#b4532a', x: 92,  y: 104 },
  { k: 'make',    n: 'نصنع',        sub: 'الحرف والأدوات والعمل',           a: 5, c: '#b4532a', x: 268, y: 104 },
  { k: 'feast',   n: 'نحتفل',       sub: 'المواسم والأعياد والموالد',       a: 2, c: '#9a7b0e', x: 40,  y: 196 },
  { k: 'tell',    n: 'نحكي',        sub: 'السير والحكايات والمواويل',       a: 3, c: '#1f7a6c', x: 320, y: 196 },
  { k: 'dwell',   n: 'نسكن ونلبس',  sub: 'البيت والزي والحلي',              a: 5, c: '#b4532a', x: 126, y: 208 },
  { k: 'sing',    n: 'نغني ونرقص',  sub: 'الأغاني والآلات والرقص',          a: 4, c: '#c2185b', x: 234, y: 208 },
  { k: 'grow',    n: 'نكبر',        sub: 'من الميلاد إلى الوداع',            a: 2, c: '#9a7b0e', x: 64,  y: 300 },
  { k: 'believe', n: 'نؤمن ونعرف',  sub: 'المعتقدات والطب والمعارف',        a: 1, c: '#2f4a8a', x: 296, y: 300 },
];
const ERAS = [  // the roots of the tree: every layer that shaped Egypt
  { k: 'ancient', n: 'مصر القديمة', y: 'حتى 332 ق.م', c: '#9a7b0e' },
  { k: 'greco', n: 'اليونانية والرومانية', y: '332 ق.م – 641 م', c: '#1f7a6c' },
  { k: 'coptic', n: 'القبطية والمسيحية', y: 'من القرن الأول', c: '#2f4a8a' },
  { k: 'islamic', n: 'العربية والإسلامية', y: 'من 641 م', c: '#b4532a' },
  { k: 'modern', n: 'الحديثة والمعاصرة', y: 'من القرن 19', c: '#c2185b' },
];
const REGIONS = ['الدلتا', 'الصعيد', 'النوبة', 'سيناء والبدو', 'سيوة والواحات', 'السواحل والبحيرات', 'القاهرة والمدن'];
const ATLAS = { 1: 'المعتقدات والمعارف الشعبية', 2: 'العادات والتقاليد', 3: 'الأدب الشعبي', 4: 'الفنون الشعبية', 5: 'الثقافة المادية' };

// Icons drawn in a 40×40 box. `f` is the light wash colour.
const ICON = {
  play: f => `<path d="M20 6v6" /><path d="M9 14c3-2 19-2 22 0 0 6-6 14-11 20-5-6-11-14-11-20z" fill="${f}"/><path d="M11 18h18M14 24h12"/><path d="M5 10c-2 4-2 8 0 12M35 10c2 4 2 8 0 12" stroke-width="1.4"/>`,
  eat: f => `<ellipse cx="20" cy="30" rx="16" ry="5" fill="${f}"/><path d="M6 24c0-9 6-14 14-14s14 5 14 14c-6 3-22 3-28 0z" fill="#f2dcb0"/><path d="M13 17c2-1 4-1 5 1M22 15c2-1 4 0 5 2" stroke-width="1.4"/>`,
  make: f => `<path d="M16 6h8M17 6v7c-6 2-10 7-10 13 0 6 6 9 13 9s13-3 13-9c0-6-4-11-10-13V6" fill="${f}"/><path d="M11 24c5 2 13 2 18 0" stroke-width="1.4"/>`,
  dwell: f => `<path d="M7 34V18h26v16z" fill="${f}"/><path d="M12 18c0-7 4-11 8-11s8 4 8 11"/><path d="M17 34v-7c0-3 6-3 6 0v7"/><path d="M10 22h4v4h-4zM26 22h4v4h-4z" stroke-width="1.4"/>`,
  feast: f => `<path d="M20 3v4M15 7h10l3 5H12z"/><path d="M12 12h16l-2 16H14z" fill="${f}"/><path d="M20 12v16M14 20h12" stroke-width="1.4"/><path d="M14 28h12l-3 5h-6z"/>`,
  grow: f => `<path d="M6 26c4 6 24 6 28 0" /><path d="M9 25c0-8 5-13 11-13s11 5 11 13z" fill="${f}"/><circle cx="25" cy="17" r="4" fill="#f2dcb0"/><path d="M8 33c4 3 20 3 24 0" stroke-width="1.4"/>`,
  tell: f => `<circle cx="20" cy="29" r="8" fill="${f}"/><path d="M20 21V4M17 5h6M14 29h12"/><path d="M6 12c10 6 18 10 30 10" stroke-width="1.4"/>`,
  sing: f => `<ellipse cx="20" cy="9" rx="11" ry="4" fill="#f2dcb0"/><path d="M9 9c0 8 7 10 7 16v7h8v-7c0-6 7-8 7-16" fill="${f}"/><path d="M15 32h10" /><path d="M12 15l16 0" stroke-width="1.4"/>`,
  believe: f => `<path d="M12 34c-3-4-4-9-4-13v-8c0-2 3-2 3 0v6V8c0-2 3-2 3 0v10V6c0-2 3-2 3 0v12V8c0-2 3-2 3 0v12l2-4c1-2 4-1 3 1l-3 9c-1 5-4 8-6 8z" fill="${f}"/><circle cx="17" cy="25" r="2.4" fill="${INK}"/>`,
};
const wash = (c, a = .28) => c + Math.round(a * 255).toString(16).padStart(2, '0');

// SVG filters: rough ink, watercolour bleed, paper grain. One set per document.
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="2.6"/></filter>
  <filter id="wc" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="3" seed="8"/><feDisplacementMap in="SourceGraphic" scale="9"/><feGaussianBlur stdDeviation=".6"/></filter>
</defs></svg>`;
function defs() { if (!document.getElementById('ink')) document.body.insertAdjacentHTML('afterbegin', DEFS); }

function icon(k, c, size = 40) {
  return `<svg class="ic" viewBox="0 0 40 40" width="${size}" height="${size}" aria-hidden="true"><g filter="url(#ink)" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[k](wash(c, .45))}</g></svg>`;
}

// The home tree: trunk, nine branches, one fruit per door, a chest of sayings and two signposts.
function tree(counts) {
  const leaf = (x, y, r, s = 1) => `<ellipse cx="${x}" cy="${y}" rx="${7 * s}" ry="${3.6 * s}" transform="rotate(${r} ${x} ${y})" fill="#8c9a5b55" stroke="${INK}" stroke-width="1.1"/>`;
  const joints = { play: [180, 236], eat: [176, 262], make: [184, 258], feast: [172, 290], tell: [188, 286], dwell: [178, 248], sing: [182, 246], grow: [170, 322], believe: [190, 318] };
  let br = '', leaves = '', fruits = '';
  const rx = [36, 108, 180, 252, 324];
  const roots = `<g filter="url(#ink)" fill="none" stroke="${INK}" stroke-linecap="round">` + ERAS.map((e, i) => `<path d="M${172 + i * 4} 446C${172 + i * 4} 470 ${rx[i]} 474 ${rx[i]} 512" stroke-width="${i === 2 ? 4 : 3}"/><path d="M${rx[i]} 512c-6 6-8 10-6 16M${rx[i]} 512c6 5 9 9 8 15" stroke-width="1.4"/>`).join('') + `</g>` +
    ERAS.map((e, i) => `<a href="#/era/${e.k}" class="fruit" aria-label="${e.n}"><rect x="${rx[i] - 33}" y="530" width="66" height="44" rx="10" fill="${wash(e.c, .22)}" stroke="${INK}" stroke-width="1.6" filter="url(#ink)"/><text x="${rx[i]}" y="549" class="rl">${e.n.split(' ')[0]}</text><text x="${rx[i]}" y="565" class="rl s">${e.n.split(' ').slice(1).join(' ') || '\u00a0'}</text></a>`).join('');
  DOORS.forEach((d, i) => {
    const [jx, jy] = joints[d.k];
    const mx = (jx + d.x) / 2 + (d.x < 180 ? 14 : d.x > 180 ? -14 : 0), my = (jy + d.y) / 2 + 18;
    br += `<path d="M${jx} ${jy} Q${mx} ${my} ${d.x} ${d.y + 30}" stroke-width="${d.k === 'play' ? 7 : 5.5}"/>`;
    const lx = (jx + 2 * mx + d.x) / 4, ly = (jy + 2 * my + d.y + 30) / 4;
    leaves += leaf(lx + 9, ly - 4, -30 + i * 17) + leaf(lx - 8, ly + 6, 30 - i * 11, .85);
    fruits += `<a href="#/d/${d.k}" class="fruit" aria-label="${d.n}: ${counts[d.k] || 0} قطعة">
      <circle cx="${d.x}" cy="${d.y}" r="34" fill="${wash(d.c, .22)}" filter="url(#wc)"/>
      <circle cx="${d.x}" cy="${d.y}" r="30" fill="#fbf7ee" stroke="${INK}" stroke-width="2" filter="url(#ink)"/>
      <g transform="translate(${d.x - 20} ${d.y - 24})" filter="url(#ink)" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[d.k](wash(d.c, .5))}</g>
      <text x="${d.x}" y="${d.y + 50}" class="fl">${d.n}</text>
      <text x="${d.x}" y="${d.y + 66}" class="fc">${(counts[d.k] || 0).toLocaleString('ar-EG')} قطعة</text></a>`;
  });
  return `<svg class="tree" viewBox="0 0 360 590" role="img" aria-label="شجرة التراث: تسعة أبواب">
    <ellipse cx="180" cy="190" rx="176" ry="150" fill="#8c9a5b1f" filter="url(#wc)"/>
    <path d="M-10 446C60 436 300 436 370 446V600H-10z" fill="#b4532a26" filter="url(#wc)"/><path d="M-6 446C60 437 300 437 366 446" fill="none" stroke="${INK}" stroke-width="1.8" filter="url(#ink)"/>
    <text x="180" y="470" class="fc">الجذور: كل من مرّ على مصر وصار منها</text>
    <g filter="url(#ink)" fill="none" stroke="${INK}" stroke-linecap="round">
      <path d="M166 446c6-40 4-90 10-130 4-30 2-60 4-90M194 446c-6-40-2-90-8-130-2-30 0-60-2-90" stroke-width="2.4" fill="#cfa97844"/>
      <path d="M150 446c12-6 20-12 26-20M210 446c-12-6-20-12-26-20M174 360c4 10 8 14 14 16M182 300c-4 8-2 14 2 18" stroke-width="1.6"/>
      ${br}
    </g>
    <g filter="url(#ink)">${leaves}</g>
    ${fruits}
    ${roots}
    <a href="#/sayings" class="fruit" aria-label="صندوق الأمثال">
      <g filter="url(#ink)" stroke="${INK}" stroke-width="2" stroke-linejoin="round">
        <path d="M26 404h70v32H26z" fill="${wash('#1f7a6c', .3)}"/><path d="M22 392h78v14H22z" fill="#f2dcb0"/>
        <path d="M56 406v10h10v-10" fill="none"/></g>
      <text x="61" y="386" class="fl s">صندوق الأمثال</text></a>
    <g filter="url(#ink)" stroke="${INK}" stroke-width="2" stroke-linejoin="round" fill="#f2dcb0"><path d="M300 366v74" fill="none"/></g>
    <a href="#/places" class="fruit" aria-label="استكشف بالمكان"><g filter="url(#ink)" stroke="${INK}" stroke-width="2" stroke-linejoin="round"><path d="M262 370h66l10 9-10 9h-66z" fill="#f2dcb0"/></g>
      <text x="296" y="384" class="fl xs">بالمكان</text></a>
    <a href="#/seasons" class="fruit" aria-label="استكشف بالموسم"><g filter="url(#ink)" stroke="${INK}" stroke-width="2" stroke-linejoin="round"><path d="M338 394h-66l-10 9 10 9h66z" fill="${wash('#9a7b0e', .3)}"/></g>
      <text x="304" y="408" class="fl xs">بالموسم</text></a>
    <a href="#/regions" class="fruit" aria-label="ثقافات مصر"><g filter="url(#ink)" stroke="${INK}" stroke-width="2" stroke-linejoin="round"><path d="M262 418h66l10 9-10 9h-66z" fill="${wash('#2f4a8a', .3)}"/></g>
      <text x="296" y="432" class="fl xs">ثقافات مصر</text></a>
  </svg>`;
}

// Storybook drawings for items with no photograph. 360×240.
const DRAW = {
  storytime: () => `<svg class="draw" viewBox="0 0 360 240" role="img" aria-label="رسمة: جدة تحكي حدوتة لأحفادها في ليلة شتاء">
    <rect x="-5" y="-5" width="370" height="250" fill="#2f4a8a" filter="url(#wc)" opacity=".85"/>
    <circle cx="300" cy="46" r="20" fill="#f6e7b8" filter="url(#wc)"/><circle cx="292" cy="42" r="18" fill="#2f4a8a" opacity=".9"/>
    ${[[40, 30], [90, 52], [150, 22], [210, 48], [250, 20], [120, 80], [330, 96]].map(([x, y]) => `<path d="M${x} ${y - 4}v8M${x - 4} ${y}h8" stroke="#f6e7b8" stroke-width="1.6"/>`).join('')}
    <g filter="url(#ink)" stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
      <path d="M0 150h360v90H0z" fill="#c99f6c"/><path d="M0 176h360" fill="none"/>
      <path d="M20 150V96h70v54" fill="#d9b98a"/><path d="M42 150v-30c0-10 26-10 26 0v30" fill="#2a1c12"/>
      <ellipse cx="190" cy="168" rx="70" ry="14" fill="#f6c45a" opacity=".35" stroke="none" filter="url(#wc)"/>
      <path d="M184 150c0-8 12-8 12 0v6h-12z" fill="#e0b04a"/><path d="M188 140c0-5 4-5 4 0v6h-4z" fill="#fbe7a6"/>
      <path d="M120 176c-2-30 6-52 26-52s28 22 26 52z" fill="#2b241f"/><circle cx="146" cy="112" r="13" fill="#b07045"/>
      <path d="M131 112c0-14 30-14 30 0 2 6 4 14 0 22-6-8-24-8-30 0-4-8-2-16 0-22z" fill="#2b241f"/>
      <path d="M160 150c8 0 14 4 20 2" fill="none"/>
      <path d="M214 178c0-16 4-26 14-26s14 10 14 26z" fill="#c4623a"/><circle cx="228" cy="142" r="9" fill="#c98b5d"/><path d="M220 138c2-8 14-8 16 0" fill="#2b1d14"/>
      <path d="M250 178c0-14 4-22 12-22s12 8 12 22z" fill="#4d79b0"/><circle cx="262" cy="148" r="8" fill="#8e5634"/>
      <path d="M282 178c0-18 5-30 16-30s16 12 16 30z" fill="#9a7b0e"/><circle cx="298" cy="138" r="10" fill="#b07045"/><path d="M288 134c2-9 18-9 20 0" fill="#2b1d14"/>
    </g></svg>`,
};
window.ART = { DOORS, ERAS, REGIONS, ATLAS, ICON, icon, tree, defs, DRAW, wash };
})();

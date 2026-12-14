/* Illustrated, animated scenes that show how a game or craft works.
   Everything is drawn in SVG: painted backgrounds, Egyptian kids and grown-ups in galabiyas,
   a rough brush filter and a paper grain on top. Each scene: {dur, steps, build(g, api) -> update(t)} */
(() => {
const NS = 'http://www.w3.org/2000/svg';
const C = { line: '#3b2a20', cream: '#f4ead6', sand: '#e3c99a', dust: '#d6b27c', ochre: '#d9a441', terra: '#c4623a', brick: '#a4472b', indigo: '#2f4a8a', blue: '#4d79b0', turq: '#2a9d8f', palm: '#5b7f3a', leaf: '#7fa35a', sky: '#bcd9e6', sky2: '#f6d8a8', skin: '#b07045', skin2: '#c98b5d', skin3: '#8e5634', hair: '#2b1d14', white: '#f7f2e8', rose: '#d4577a', wood: '#9a6a3f', wood2: '#7b512e', gold: '#e0b04a' };
function el(p, tag, a = {}) { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; }
function set(e, a) { for (const k in a) e.setAttribute(k, a[k]); }
const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
const seg = (t, a, b) => ease((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const S = (w = 2) => ({ stroke: C.line, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });

/* ---------- backgrounds ---------- */
function sky(g, top = C.sky, bot = C.sky2, id = 'sk') { const d = el(g, 'defs'); const lg = el(d, 'linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }); el(lg, 'stop', { offset: 0, 'stop-color': top }); el(lg, 'stop', { offset: 1, 'stop-color': bot }); el(g, 'rect', { x: -10, y: -10, width: 380, height: 260, fill: `url(#${id})` }); }
function alley(g, ground = 196) {
  sky(g, '#cfe3ea', '#f3dfb8', 'ska');
  el(g, 'path', { d: `M-10 ${ground} L-10 20 L70 28 L70 ${ground} Z`, fill: '#d9b98a', ...S(1.6) });
  el(g, 'path', { d: `M370 ${ground} L370 14 L290 26 L290 ${ground} Z`, fill: '#c99f6c', ...S(1.6) });
  el(g, 'rect', { x: 14, y: 58, width: 34, height: 40, rx: 2, fill: C.turq, ...S(1.4) });
  for (let i = 0; i < 4; i++) el(g, 'line', { x1: 14, y1: 66 + i * 9, x2: 48, y2: 66 + i * 9, stroke: C.line, 'stroke-width': .8 });
  el(g, 'path', { d: 'M304 60 h44 v54 h-44 z', fill: C.wood, ...S(1.4) });
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) el(g, 'circle', { cx: 309 + i * 8.5, cy: 66 + j * 13, r: 2.2, fill: C.wood2 });
  el(g, 'path', { d: 'M18 196 v-52 q12 -14 24 0 v52', fill: C.indigo, ...S(1.4) });
  el(g, 'line', { x1: 70, y1: 40, x2: 290, y2: 36, stroke: C.line, 'stroke-width': .8 });
  [[90, 'rose'], [120, 'ochre'], [150, 'turq'], [180, 'rose'], [210, 'ochre'], [240, 'turq'], [268, 'rose']].forEach(([x, c], i) => el(g, 'path', { d: `M${x} ${39 - i * .1} l6 12 l6 -12 z`, fill: C[c], ...S(.8) }));
  el(g, 'rect', { x: -10, y: ground, width: 380, height: 60, fill: '#cfa978' });
  el(g, 'path', { d: `M-10 ${ground} H370`, ...S(1.6) });
  for (let i = 0; i < 14; i++) el(g, 'ellipse', { cx: (i * 53) % 360, cy: ground + 10 + (i * 17) % 30, rx: 6, ry: 1.6, fill: '#b98e5c', opacity: .6 });
}
function village(g, ground = 196) {
  sky(g, '#bfdcea', '#f6e3bd', 'skv');
  el(g, 'circle', { cx: 300, cy: 46, r: 20, fill: '#f8d36e', opacity: .9 });
  el(g, 'path', { d: `M-10 ${ground - 70} h110 v70 h-110z`, fill: '#cf9f6a', ...S(1.5) });
  el(g, 'path', { d: `M95 ${ground - 52} h80 v52 h-80z`, fill: '#e0b886', ...S(1.5) });
  el(g, 'rect', { x: 20, y: ground - 46, width: 22, height: 30, fill: C.indigo, ...S(1.2) });
  el(g, 'rect', { x: 120, y: ground - 40, width: 16, height: 16, fill: C.turq, ...S(1.2) });
  palm(g, 230, ground);
  el(g, 'rect', { x: -10, y: ground, width: 380, height: 60, fill: '#d2ad78' });
  el(g, 'path', { d: `M-10 ${ground} H370`, ...S(1.6) });
}
function palm(g, x, ground) {
  el(g, 'path', { d: `M${x} ${ground} q-6 -60 6 -118`, fill: 'none', stroke: C.wood2, 'stroke-width': 7, 'stroke-linecap': 'round' });
  for (let i = 0; i < 7; i++) { const a = -150 + i * 32; const r = a * Math.PI / 180; el(g, 'path', { d: `M${x + 6} ${ground - 118} q${Math.cos(r) * 26} ${Math.sin(r) * 26 - 10} ${Math.cos(r) * 52} ${Math.sin(r) * 52 + 14}`, fill: 'none', stroke: C.palm, 'stroke-width': 6, 'stroke-linecap': 'round' }); }
}
function roof(g) {
  sky(g, '#f2a65e', '#f9dca2', 'skr');
  el(g, 'circle', { cx: 92, cy: 150, r: 26, fill: '#fbe3a0', opacity: .9 });
  const sky1 = [[0, 160, 40, 80], [38, 150, 30, 90], [70, 170, 50, 70], [240, 145, 40, 95], [282, 165, 50, 75], [330, 150, 40, 90]];
  sky1.forEach(([x, y, w, h]) => el(g, 'rect', { x, y, width: w, height: h, fill: '#b9774e', opacity: .55 }));
  el(g, 'path', { d: 'M150 168 v-70 l6 -10 l6 10 v70', fill: '#a8643f', opacity: .6 }); el(g, 'circle', { cx: 156, cy: 84, r: 5, fill: '#a8643f', opacity: .6 });
  el(g, 'rect', { x: -10, y: 196, width: 380, height: 60, fill: '#c89a6c' });
  el(g, 'path', { d: 'M-10 196 H370', ...S(1.6) });
  el(g, 'path', { d: 'M-10 206 H370', stroke: '#a77b52', 'stroke-width': 1 });
}
function cafe(g) {
  el(g, 'rect', { x: -10, y: -10, width: 380, height: 260, fill: '#e6cfa5' });
  for (let i = 0; i < 9; i++) el(g, 'rect', { x: -10 + i * 42, y: -10, width: 21, height: 260, fill: '#dcc195', opacity: .6 });
  el(g, 'ellipse', { cx: 180, cy: 128, rx: 168, ry: 104, fill: C.wood, ...S(2) });
  el(g, 'ellipse', { cx: 180, cy: 128, rx: 156, ry: 94, fill: 'none', stroke: C.wood2, 'stroke-width': 1.4, opacity: .7 });
  for (let i = 0; i < 6; i++) el(g, 'path', { d: `M${40 + i * 50} 60 q20 70 0 140`, fill: 'none', stroke: C.wood2, 'stroke-width': .8, opacity: .35 });
}
function teaGlass(g, x, y) { el(g, 'path', { d: `M${x - 8} ${y - 12} h16 l-3 22 h-10 z`, fill: '#a8452a', opacity: .85, ...S(1.2) }); el(g, 'ellipse', { cx: x, cy: y - 12, rx: 8, ry: 2.5, fill: '#c9643a', ...S(1) }); }
function hand(g, c = C.skin) { return el(g, 'path', { d: 'M0 0 q10 -8 22 -4 q8 3 6 9 q-2 6 -12 6 l-16 -2 z', fill: c, ...S(1.3) }); }

/* ---------- people ---------- */
function person(parent, o = {}) {
  const s = o.s || 1, skin = o.skin || C.skin, cloth = o.cloth || C.white, root = el(parent, 'g');
  const body = el(root, 'g');
  const limb = (x, y, l1, l2, w, col, sleeve) => {
    const a = el(body, 'g', { transform: `translate(${x} ${y})` });
    el(a, 'line', { x1: 0, y1: 0, x2: 0, y2: l1, stroke: sleeve || col, 'stroke-width': w, 'stroke-linecap': 'round' });
    const b = el(a, 'g', { transform: `translate(0 ${l1})` });
    el(b, 'line', { x1: 0, y1: 0, x2: 0, y2: l2, stroke: col, 'stroke-width': w * .85, 'stroke-linecap': 'round' });
    const end = el(b, 'circle', { cx: 0, cy: l2, r: w * .55, fill: col });
    return { a, b, l1 };
  };
  const legB = limb(-4, -52, 26, 25, 8, o.legs || skin), legF = limb(4, -52, 26, 25, 8, o.legs || skin);
  const armB = limb(-9, -86, 21, 19, 6.5, skin, cloth);
  const dressH = o.girl ? 40 : (o.long ? 66 : 54);
  el(body, 'path', { d: `M-12 -90 Q0 -94 12 -90 L${o.girl ? 20 : 18} ${-90 + dressH} Q0 ${-86 + dressH} ${o.girl ? -20 : -18} ${-90 + dressH} Z`, fill: cloth, ...S(1.8) });
  if (o.sash) el(body, 'path', { d: 'M-14 -62 Q0 -58 14 -62', fill: 'none', stroke: o.sash, 'stroke-width': 4 });
  if (o.stripe) for (let i = 0; i < 3; i++) el(body, 'line', { x1: -6 + i * 6, y1: -88, x2: -8 + i * 8, y2: -90 + dressH - 4, stroke: o.stripe, 'stroke-width': 2, opacity: .7 });
  const head = el(body, 'g', { transform: 'translate(0 -104)' });
  el(head, 'rect', { x: -4, y: 8, width: 8, height: 8, fill: skin });
  el(head, 'circle', { r: 12.5, fill: skin, ...S(1.8) });
  if (o.girl) { el(head, 'path', { d: 'M-13 2 Q-14 -15 0 -14 Q14 -15 13 2 Q8 -6 0 -7 Q-8 -6 -13 2Z', fill: C.hair, ...S(1.2) }); el(head, 'path', { d: 'M-11 2 q-8 10 -4 22', fill: 'none', stroke: C.hair, 'stroke-width': 5, 'stroke-linecap': 'round' }); if (o.bow) el(head, 'circle', { cx: -12, cy: 4, r: 3.5, fill: o.bow }); }
  else if (o.turban) { el(head, 'path', { d: 'M-14 -2 Q-15 -18 0 -18 Q15 -18 14 -2 Q0 -6 -14 -2Z', fill: C.white, ...S(1.4) }); el(head, 'path', { d: 'M-12 -9 Q0 -13 12 -9', fill: 'none', stroke: '#d8ccb6', 'stroke-width': 1.5 }); }
  else if (o.cap) el(head, 'path', { d: 'M-12 -4 Q-12 -16 0 -16 Q12 -16 12 -4 Z', fill: o.cap, ...S(1.4) });
  else el(head, 'path', { d: 'M-12 -2 Q-12 -15 0 -14 Q12 -15 12 -2 Q4 -9 -12 -2Z', fill: C.hair });
  const face = el(head, 'g', { transform: `translate(${o.look === 'back' ? -3 : 3} 0)` });
  el(face, 'circle', { cx: -3.5, cy: 0, r: 1.4, fill: C.hair }); el(face, 'circle', { cx: 4, cy: 0, r: 1.4, fill: C.hair });
  const mouth = el(face, 'path', { d: 'M-2 5 q2.5 2 5 0', fill: 'none', stroke: C.hair, 'stroke-width': 1.2, 'stroke-linecap': 'round' });
  if (o.mustache) el(face, 'path', { d: 'M-4 3.6 q4 -2 8 0', fill: 'none', stroke: C.hair, 'stroke-width': 2, 'stroke-linecap': 'round' });
  const armF = limb(9, -86, 21, 19, 6.5, skin, cloth);
  // keep back arm & leg behind body
  body.insertBefore(armB.a, body.firstChild); body.insertBefore(legB.a, body.firstChild);
  const st = { x: 0, y: 0, lean: 0, flip: 1 };
  const P = {
    root, head, mouth,
    pose(p) {
      Object.assign(st, p);
      set(root, { transform: `translate(${st.x} ${st.y}) scale(${s * st.flip} ${s})` });
      set(body, { transform: `rotate(${st.lean || 0} 0 -52)` });
      const r = (L, v) => { if (!v) return; set(L.a, { transform: `translate(${L.a.transform.baseVal[0].matrix.e} ${L.a.transform.baseVal[0].matrix.f}) rotate(${v[0]})` }); set(L.b, { transform: `translate(0 ${L.l1}) rotate(${v[1]})` }); };
      r(armF, p.aF); r(armB, p.aB); r(legF, p.lF); r(legB, p.lB);
      if (p.head != null) set(head, { transform: `translate(0 -104) rotate(${p.head})` });
      if (p.smile != null) set(mouth, { d: p.smile ? 'M-3 4 q3 4 6 0' : 'M-2 5 q2.5 2 5 0' });
      return P;
    }
  };
  P.pose({ aF: [10, -10], aB: [-10, -10], lF: [6, 0], lB: [-6, 0] });
  return P;
}
// a two-leg walk/run cycle
const walk = (ph, amp = 28) => { const a = Math.sin(ph) * amp, b = Math.sin(ph + Math.PI) * amp; return { lF: [a, Math.max(0, -a) * .9 + 6], lB: [b, Math.max(0, -b) * .9 + 6], aF: [-a * .8, -20], aB: [-b * .8, -20] }; };

/* ---------- finishing: brush and paper ---------- */
function finish(svg, uid) {
  const d = el(svg, 'defs');
  const f = el(d, 'filter', { id: 'rough' + uid, x: '-5%', y: '-5%', width: '110%', height: '110%' });
  el(f, 'feTurbulence', { type: 'fractalNoise', baseFrequency: '0.035', numOctaves: 2, seed: 7, result: 'n' });
  el(f, 'feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: 2.6 });
  const p = el(d, 'filter', { id: 'paper' + uid });
  el(p, 'feTurbulence', { type: 'fractalNoise', baseFrequency: '0.9', numOctaves: 3, seed: 3 });
  el(p, 'feColorMatrix', { values: '0 0 0 0 .45  0 0 0 0 .35  0 0 0 0 .25  0 0 0 .55 0' });
  return () => el(svg, 'rect', { x: 0, y: 0, width: 360, height: 240, filter: `url(#paper${uid})`, opacity: .28, 'pointer-events': 'none' });
}

const P = {};

/* نط الحبل */
P['r0563'] = { dur: 6, steps: ['بنتين ماسكين طرفين الحبل وبيلفّوه في دواير', 'التالتة بتستنى الحبل يعدّي من فوقها وتدخل', 'وتنط كل ما الحبل ينزل تحت رجليها، والكل بيعد'],
  build(g) {
    alley(g);
    const L = person(g, { girl: true, cloth: C.rose, s: .95, bow: C.ochre }), R = person(g, { girl: true, cloth: C.turq, s: .95, bow: C.rose, look: 'back' });
    const back = el(g, 'path', { fill: 'none', stroke: '#7b2f1e', 'stroke-width': 3, 'stroke-linecap': 'round' });
    const J = person(g, { girl: true, cloth: C.ochre, stroke: C.terra, s: 1, bow: C.indigo });
    const front = el(g, 'path', { fill: 'none', stroke: '#7b2f1e', 'stroke-width': 3.4, 'stroke-linecap': 'round' });
    const cnt = el(g, 'text', { x: 180, y: 34, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: C.line });
    L.pose({ x: 58, y: 196 }); R.pose({ x: 302, y: 196, flip: -1 });
    return t => {
      const enter = seg(t, 0, 1.4), a = t * Math.PI * 2 * 1.1;
      const hx = 84 + Math.cos(a) * 6, hy = 112 + Math.sin(a) * 14, rx = 276 - Math.cos(a) * 6;
      L.pose({ aF: [-120 + Math.sin(a) * 20, -20], aB: [-20, -10] }); R.pose({ aF: [-120 + Math.sin(a) * 20, -20], aB: [-20, -10] });
      const mid = 160 - Math.sin(a) * 110, d = `M${hx} ${hy} Q180 ${mid + (mid - 160) * .55} ${rx} ${hy}`;
      const behind = Math.cos(a) > 0; set(back, { d: behind ? d : '' }); set(front, { d: behind ? '' : d });
      const low = Math.max(0, Math.sin(a)); const up = enter < 1 ? 0 : Math.pow(low, 1.6) * 30;
      J.pose({ x: lerp(120, 180, enter), y: 196 - up, aF: [-40 - up, -40], aB: [40 + up, -30], lF: [up > 6 ? -18 : 4, up > 6 ? 36 : 0], lB: [up > 6 ? 14 : -4, up > 6 ? 30 : 0], smile: up > 10 ? 1 : 0 });
      cnt.textContent = enter < 1 ? '' : ar(1 + Math.floor((t - 1.4) * 1.1) % 9);
    };
  } };

/* الطيارة الورق */
P['r0565'] = { dur: 8, steps: ['بوص خفيف متربط على شكل صليب ومتغطي بورق ملون', 'ديل طويل من ورق أو قماش بيوازنها في الهوا', 'تجري عكس الريح وتسيب الخيط شوية شوية لحد ما تعلى'],
  build(g) {
    roof(g);
    const B = person(g, { cloth: C.blue, s: 1.05, cap: C.white });
    const str = el(g, 'path', { fill: 'none', stroke: C.line, 'stroke-width': 1 });
    const tail = el(g, 'path', { fill: 'none', stroke: C.indigo, 'stroke-width': 2.5, 'stroke-linecap': 'round' });
    const bows = [0, 1, 2, 3, 4].map(i => el(g, 'path', { fill: [C.rose, C.ochre, C.turq, C.rose, C.ochre][i], ...S(.8) }));
    const k = el(g, 'g'); el(k, 'path', { d: 'M0 -32 L26 0 L0 36 L-26 0 Z', fill: C.rose, ...S(1.8) }); el(k, 'path', { d: 'M0 -32 L26 0 L0 0 Z', fill: C.ochre }); el(k, 'path', { d: 'M0 36 L-26 0 L0 0 Z', fill: C.turq }); el(k, 'path', { d: 'M0 -32 L26 0 L0 36 L-26 0 Z', fill: 'none', ...S(1.8) }); el(k, 'line', { x1: 0, y1: -32, x2: 0, y2: 36, ...S(1.2) }); el(k, 'line', { x1: -26, y1: 0, x2: 26, y2: 0, ...S(1.2) });
    return t => {
      const run = seg(t, 0, 2.6), rise = seg(t, .6, 3.2);
      const bx = lerp(40, 110, run), ph = t * 9;
      B.pose({ x: bx, y: 196, ...(run < 1 ? walk(ph, 30) : { lF: [6, 0], lB: [-6, 0], aB: [-10, -10] }), aF: [-110, -30], lean: run < 1 ? 8 : -4, head: -14, smile: rise > .9 ? 1 : 0 });
      const kx = lerp(bx + 40, 268 + Math.sin(t * 1.1) * 18, rise), ky = lerp(170, 64 + Math.sin(t * 1.7) * 10, rise), rot = Math.sin(t * 1.3) * 12 * rise;
      set(k, { transform: `translate(${kx} ${ky}) rotate(${rot})` });
      const hx = bx + 22, hy = 196 - 104 - 10;
      set(str, { d: `M${hx} ${hy} Q${(hx + kx) / 2} ${(hy + ky) / 2 + 40} ${kx} ${ky + 8}` });
      let d = `M${kx} ${ky + 36}`, pts = [];
      for (let i = 1; i <= 10; i++) { const x = kx - i * 5 + Math.sin(t * 4 - i * .8) * 8, y = ky + 36 + i * 11; d += ` L${x} ${y}`; pts.push([x, y]); }
      set(tail, { d }); bows.forEach((b, i) => { const [x, y] = pts[i * 2 + 1]; set(b, { d: `M${x - 6} ${y - 3} L${x} ${y} L${x - 6} ${y + 3} Z M${x + 6} ${y - 3} L${x} ${y} L${x + 6} ${y + 3} Z` }); });
    };
  } };

/* البلي */
P['r0564'] = { dur: 7, steps: ['دايرة في التراب، والبلي الملون جواها', 'تقعد برا الخط وتنشن البلية على صباعك الكبير', 'تزقها، واللي تخرج من الدايرة تبقى بتاعتك'],
  build(g) {
    village(g, 120);
    el(g, 'rect', { x: -10, y: 120, width: 380, height: 140, fill: '#d6b27c' });
    el(g, 'ellipse', { cx: 220, cy: 182, rx: 110, ry: 34, fill: '#cfa56b', stroke: C.line, 'stroke-width': 1.6, 'stroke-dasharray': '7 5' });
    const marble = (x, y, c) => { const m = el(g, 'g', { transform: `translate(${x} ${y})` }); el(m, 'ellipse', { cx: 2, cy: 7, rx: 8, ry: 2.5, fill: '#000', opacity: .15 }); el(m, 'circle', { r: 7.5, fill: c, ...S(1.2) }); el(m, 'path', { d: 'M-4 -1 q4 -6 8 -2', fill: 'none', stroke: '#fff', 'stroke-width': 1.5, opacity: .8 }); el(m, 'circle', { cx: -2.5, cy: -3, r: 1.8, fill: '#fff' }); return m; };
    const ms = [[210, 172, C.blue], [244, 186, C.ochre], [186, 190, C.palm], [232, 166, C.rose], [262, 176, C.turq]].map(([x, y, c]) => ({ m: marble(x, y, c), x, y }));
    const B = person(g, { cloth: C.terra, s: .95, cap: C.indigo });
    const sh = marble(92, 176, '#e8e8f0');
    return t => {
      B.pose({ x: 66, y: 204, lean: 14, lF: [-95, 120], lB: [-80, 125], aF: [-40, -70], aB: [20, -30], head: 14 });
      const aim = seg(t, .6, 1.6), shot = seg(t, 1.8, 2.6), hit = seg(t, 2.6, 3.6), back = seg(t, 6.2, 6.9);
      const sx = lerp(lerp(92, 180, shot), 92, back), sy = lerp(lerp(176, 189, shot), 176, back);
      set(sh, { transform: `translate(${sx + Math.sin(aim * 20) * (1 - aim) * 1.5} ${sy})` });
      const o = ms[2]; set(o.m, { transform: `translate(${lerp(lerp(o.x, 120, hit), o.x, back)} ${lerp(lerp(o.y, 226, hit), o.y, back)})` });
      B.pose({ smile: hit > .9 && back < .1 ? 1 : 0, aF: [-40 + shot * 14, -70 + shot * 40] });
    };
  } };

/* الحجلة */
const hop = { dur: 9, steps: ['مربعات بالطباشير على الأرض، وكل مربع برقمه', 'ترمي الحجر المبطط في المربع اللي عليه الدور', 'تحجل على رجل واحدة من غير ما تدوس الخط ولا مربع الحجر', 'وترجع تلمّ الحجر وانت لسه على رجل واحدة'],
  build(g) {
    alley(g, 140);
    el(g, 'rect', { x: -10, y: 140, width: 380, height: 120, fill: '#cfa978' });
    const sq = []; for (let i = 0; i < 6; i++) { const x0 = 60 + i * 46, w = 42; el(g, 'path', { d: `M${x0} 176 l${w} 0 l6 34 l-${w} 0 z`, fill: 'none', stroke: '#fbf6ea', 'stroke-width': 2.4, 'stroke-linejoin': 'round' }); const tx = el(g, 'text', { x: x0 + 24, y: 200, 'text-anchor': 'middle', 'font-size': 14, fill: '#fbf6ea', 'font-weight': 700 }); tx.textContent = ar(i + 1); sq.push(x0 + 24); }
    const stone = el(g, 'ellipse', { rx: 7, ry: 3.5, fill: '#8d8174', ...S(1) });
    const G = person(g, { girl: true, cloth: C.indigo, s: .9, bow: C.rose });
    return t => {
      const th = seg(t, .5, 1.5); set(stone, { cx: lerp(40, sq[3], th), cy: lerp(150, 196, th) - Math.sin(Math.PI * th) * 40 });
      const h = seg(t, 2, 7.6) * 5, i = Math.floor(h), f = h - i, jump = Math.sin(Math.PI * f) * 22;
      const path = [30, sq[0], sq[1], sq[2], sq[4], sq[5]];
      const x = lerp(path[Math.min(i, 5)], path[Math.min(i + 1, 5)], ease(f));
      G.pose({ x: t < 2 ? 30 : x, y: (t < 2 ? 200 : 202) - (t > 2 && t < 7.6 ? jump : 0), aF: t < 1.5 ? [-80 + th * 120, -20] : [-60, -30], aB: [60, -30], lF: t > 2 && t < 7.6 ? [-20, 60] : [6, 0], lB: t > 2 && t < 7.6 ? [10, 4] : [-6, 0], lean: t > 2 && t < 7.6 ? 6 : 0, smile: t > 7.6 ? 1 : 0 });
    };
  } };
P['r0562'] = hop; P['r0573'] = hop;

/* النحلة */
P['r0571'] = { dur: 7, steps: ['تلف الخيط حوالين النحلة من تحت لفوق', 'ترميها على الأرض وتسحب الخيط مرة واحدة', 'تفضل تلف على سنّها الحديد وتتهز لحد ما تقع'],
  build(g) {
    alley(g);
    const B = person(g, { cloth: C.palm, s: 1, cap: C.white });
    const str = el(g, 'path', { fill: 'none', stroke: C.white, 'stroke-width': 1.4 });
    const top = el(g, 'g'); el(top, 'ellipse', { cx: 0, cy: 2, rx: 14, ry: 3, fill: '#000', opacity: .15 }); el(top, 'path', { d: 'M-17 -24 Q0 -34 17 -24 L3 0 Q0 3 -3 0 Z', fill: C.ochre, ...S(1.6) });
    const bands = [0, 1, 2].map(i => el(top, 'path', { fill: 'none', stroke: [C.terra, C.indigo, C.terra][i], 'stroke-width': 3 }));
    el(top, 'rect', { x: -3, y: -36, width: 6, height: 8, rx: 2, fill: C.wood2 });
    const kids = [person(g, { cloth: C.rose, girl: true, s: .8, bow: C.ochre }), person(g, { cloth: C.turq, s: .8 })];
    return t => {
      B.pose({ x: 90, y: 196, lean: t < 1 ? -6 : 10, aF: t < 1 ? [-150, -20] : [lerp(-150, 40, seg(t, 1, 1.3)), -20], aB: [20, -20], head: 12 });
      kids[0].pose({ x: 300, y: 196, flip: -1, lean: 18, lF: [-50, 80], lB: [-40, 90], aF: [40, -40], head: 14 });
      kids[1].pose({ x: 250, y: 196, flip: -1, lean: 20, lF: [-60, 90], lB: [-40, 80], aF: [30, -50], head: 14, smile: t > 2 ? 1 : 0 });
      const th = seg(t, 1, 1.6), spin = t * 22, fall = seg(t, 5.6, 6.6);
      const x = lerp(122, 186 + Math.sin(t * 1.3) * 12, th), y = lerp(82, 196, th) - Math.sin(Math.PI * th) * 20;
      set(top, { transform: `translate(${x} ${y}) rotate(${Math.sin(t * 7) * (3 + fall * 20) + fall * 70})` });
      bands.forEach((b, i) => { const o = Math.sin(spin + i * 2.1) * 12; set(b, { d: `M${o - 5} ${-26 + i * 7} l10 0`, opacity: Math.cos(spin + i * 2.1) > 0 ? 1 : .25 }); });
      set(str, { d: th < 1 ? `M112 92 Q${lerp(112, 160, th)} ${lerp(92, 150, th)} ${x} ${y - 20}` : '' });
    };
  } };

/* الطوق */
P['r0570'] = { dur: 6, steps: ['طوق حديد أو عجلة عجلة قديمة', 'تزقه بسلك معكوف وانت بتجري وراه', 'المهارة إنه يفضل واقف وماشي ومايقعش'],
  build(g) {
    village(g);
    const hoop = el(g, 'g'); el(hoop, 'circle', { r: 30, fill: 'none', stroke: '#5a5f66', 'stroke-width': 5 }); el(hoop, 'circle', { r: 30, fill: 'none', stroke: '#9aa2ab', 'stroke-width': 1.5 }); const sp = el(hoop, 'line', { x1: -30, y1: 0, x2: 30, y2: 0, stroke: '#5a5f66', 'stroke-width': 1, opacity: .5 });
    const B = person(g, { cloth: C.ochre, s: 1, stripe: C.terra });
    const wire = el(g, 'path', { fill: 'none', stroke: '#5a5f66', 'stroke-width': 2.2, 'stroke-linecap': 'round' });
    const dust = [0, 1, 2].map(() => el(g, 'circle', { fill: '#c9a477', opacity: .6 }));
    return t => {
      const X = -40 + (t / 6) * 470, ph = t * 11;
      set(hoop, { transform: `translate(${X + 70} 166) rotate(${X * 1.9})` });
      B.pose({ x: X, y: 196, ...walk(ph, 34), aF: [-60, -40], lean: 10 });
      set(wire, { d: `M${X + 26} ${196 - 76} L${X + 44} 166` });
      dust.forEach((d, i) => { const k = ((t * 2 + i / 3) % 1); set(d, { cx: X - 10 - k * 40, cy: 192 - k * 10, r: 3 + k * 6, opacity: .5 * (1 - k) }); });
    };
  } };

/* شد الحبل */
P['n028'] = { dur: 8, steps: ['فريقين على طرفين حبل تخين وفي النص منديل أحمر', 'كل فريق بيشد ناحيته بكل قوته', 'الفريق اللي يسحب المنديل لحد ناحيته يكسب'],
  build(g) {
    village(g);
    el(g, 'line', { x1: 180, y1: 192, x2: 180, y2: 220, stroke: '#fbf6ea', 'stroke-width': 3 });
    const grp = el(g, 'g');
    el(grp, 'path', { d: 'M20 140 Q180 146 340 140', fill: 'none', stroke: '#b08954', 'stroke-width': 5 });
    el(grp, 'path', { d: 'M174 142 l12 0 l-2 18 l-8 0 z', fill: '#d33b2b', ...S(1) });
    const A = [0, 1, 2].map(i => person(grp, { cloth: [C.blue, C.white, C.indigo][i], s: .92, cap: i === 1 ? C.white : null })), Bt = [0, 1, 2].map(i => person(grp, { cloth: [C.terra, C.ochre, C.palm][i], s: .92, turban: i === 2 }));
    return t => {
      const k = Math.sin(t * 2.6) * 6 * (1 - seg(t, 4.6, 5.4)) + seg(t, 4.6, 6) * 40 * (1 - seg(t, 7.4, 8)); set(grp, { transform: `translate(${k} 0)` });
      A.forEach((p, i) => p.pose({ x: 60 + i * 34, y: 196, lean: -24, lF: [30, 0], lB: [-10, 10], aF: [-70, -10], aB: [-80, -20], head: -10 }));
      Bt.forEach((p, i) => p.pose({ x: 300 - i * 34, y: 196, flip: -1, lean: -24 + (k > 20 ? 30 : 0), lF: [30, 0], lB: [-10, 10], aF: [-70, -10], aB: [-80, -20], head: -10 }));
    };
  } };

/* التحطيب */
P['u02'] = { dur: 8, steps: ['اتنين بالجلاليب والعمم ماسكين النبوت على صوت المزمار', 'بيلفّوا حوالين بعض بخطوة الرقص ويقروا حركة بعض', 'الضربة بتتصد بالعصاية، واللعبة شرفها في احترام الخصم'],
  build(g) {
    village(g);
    const M = person(g, { cloth: C.indigo, s: .78, turban: true, mustache: true }), Dr = person(g, { cloth: C.terra, s: .78, cap: C.white });
    const mz = el(g, 'path', { fill: C.wood2, ...S(1) }), drum = el(g, 'ellipse', { rx: 12, ry: 14, fill: C.ochre, ...S(1.4) });
    const A = person(g, { cloth: C.white, s: 1.05, turban: true, mustache: true, long: true, sash: C.terra }), B = person(g, { cloth: '#efe6d4', s: 1.05, turban: true, mustache: true, long: true, sash: C.indigo });
    const sa = el(g, 'line', { stroke: C.wood2, 'stroke-width': 4.5, 'stroke-linecap': 'round' }), sb = el(g, 'line', { stroke: C.wood2, 'stroke-width': 4.5, 'stroke-linecap': 'round' });
    const notes = [0, 1].map(() => el(g, 'text', { 'font-size': 14, fill: C.line })); notes.forEach(n => n.textContent = '♪');
    return t => {
      M.pose({ x: 40, y: 176, aF: [-70, -40], aB: [-50, -50] }); set(mz, { d: 'M58 104 l22 -6 l1 4 l-22 6 z' });
      Dr.pose({ x: 330, y: 176, flip: -1, aF: [-40 + Math.abs(Math.sin(t * 8)) * 30, -60] }); set(drum, { cx: 316, cy: 130 });
      notes.forEach((n, i) => { const k = (t * .7 + i * .5) % 1; set(n, { x: 84 + k * 30, y: 96 - k * 40, opacity: 1 - k }); });
      const sway = Math.sin(t * 1.6), clash = Math.pow(Math.max(0, Math.sin(t * 1.6 - 1)), 8);
      const ax = 140 + sway * 14 + clash * 14, bx = 222 - sway * 14 - clash * 14;
      A.pose({ x: ax, y: 200, lean: 4 + clash * 8, aF: [-100 - clash * 40, -30], aB: [20, -20], ...walk(t * 3, 10) });
      B.pose({ x: bx, y: 200, flip: -1, lean: 4 + clash * 8, aF: [-100 - clash * 40, -30], aB: [20, -20], ...walk(t * 3 + 1.5, 10) });
      const ah = [ax + 14, 200 - 112], bh = [bx - 14, 200 - 112];
      set(sa, { x1: ah[0] - 14, y1: ah[1] + 30, x2: ah[0] + 30 + clash * 10, y2: ah[1] - 40 + clash * 30 });
      set(sb, { x1: bh[0] + 14, y1: bh[1] + 30, x2: bh[0] - 30 - clash * 10, y2: bh[1] - 40 + clash * 30 });
    };
  } };

/* التنورة */
P['r0535'] = { dur: 8, steps: ['الراقص لابس تنورة طبقات ملونة فوق بعض', 'بيلف حوالين نفسه في اتجاه واحد، والتنورة بتفتح زي الوردة', 'وهو بيلف بيرفع طبقة منها فوق راسه ويحركها'],
  build(g) {
    el(g, 'rect', { x: -10, y: -10, width: 380, height: 260, fill: '#3b2a3f' });
    for (let i = 0; i < 6; i++) el(g, 'path', { d: `M${30 + i * 60} -10 q10 60 0 120 q-10 40 0 60`, fill: 'none', stroke: '#5a4560', 'stroke-width': 18, opacity: .5 });
    [[60, 30], [180, 18], [300, 30]].forEach(([x, y]) => { el(g, 'line', { x1: x, y1: -10, x2: x, y2: y, stroke: '#c9a66b', 'stroke-width': 1 }); el(g, 'path', { d: `M${x - 9} ${y} h18 l-4 22 h-10 z`, fill: C.gold, ...S(1) }); el(g, 'circle', { cx: x, cy: y + 28, r: 16, fill: '#f6d27a', opacity: .18 }); });
    el(g, 'ellipse', { cx: 180, cy: 214, rx: 150, ry: 18, fill: '#2a1d2c' });
    const cols = [C.rose, C.ochre, C.turq, C.indigo, C.terra];
    const layers = cols.map(c => el(g, 'g'));
    const lift = el(g, 'g');
    const D = person(g, { cloth: C.white, s: 1.05, cap: '#8a1c2b', long: false });
    return t => {
      const open = seg(t, 0, 2), up = seg(t, 4.5, 5.5) * (1 - seg(t, 7.2, 8)), spin = t * 9;
      layers.forEach((L, i) => {
        L.innerHTML = '';
        const rx = 24 + (5 - i) * 12 * (.35 + open * .65), cy = 196 - i * 12 - open * 6, ry = 6 + open * (5 + (5 - i) * 1.5);
        el(L, 'ellipse', { cx: 180, cy, rx, ry, fill: cols[i], ...S(1.2) });
        for (let k = 0; k < 6; k++) { const a = spin + k * Math.PI / 3 + i; const x = 180 + Math.cos(a) * rx * .8, vis = Math.sin(a) > 0; if (vis) el(L, 'line', { x1: x, y1: cy - ry * .2, x2: 180 + Math.cos(a) * rx * .98, y2: cy + Math.sin(a) * ry * .9, stroke: '#fff', 'stroke-width': 1.5, opacity: .55 }); }
      });
      lift.innerHTML = '';
      if (up > 0) { const y = lerp(150, 56, up); el(lift, 'ellipse', { cx: 180, cy: y, rx: 46 + Math.sin(spin) * 4, ry: 10, fill: C.gold, ...S(1.2) }); for (let k = 0; k < 8; k++) { const a = spin * 1.3 + k * .8; el(lift, 'circle', { cx: 180 + Math.cos(a) * 40, cy: y + Math.sin(a) * 8, r: 2.5, fill: '#fff', opacity: Math.sin(a) > 0 ? .9 : .3 }); } }
      D.pose({ x: 180, y: 202, flip: Math.sin(spin) > 0 ? 1 : -1, aF: up > 0 ? [-160, 20] : [-60 - open * 30, -30], aB: up > 0 ? [-160, 20] : [60 + open * 30, -30], head: Math.sin(t * 2) * 6, lF: [0, 0], lB: [0, 0] });
    };
  } };

/* ---------- table games (coffeehouse, seen from above) ---------- */
P['r0557'] = { dur: 9, steps: ['حُفر في الأرض أو لوح فيه خمس صفوف في خمسة', 'كل دور بتحرك حجر خانة واحدة لقدام أو للجنب', 'لو حجر الخصم اتحصر بين حجرين من حجارتك يتشال', 'اللي يخلّص حجارة التاني الأول يكسب'],
  build(g) {
    el(g, 'rect', { x: -10, y: -10, width: 380, height: 260, fill: '#d2ad78' });
    for (let i = 0; i < 30; i++) el(g, 'circle', { cx: (i * 71) % 360, cy: (i * 37) % 240, r: 1.5 + (i % 3), fill: '#b98e5c', opacity: .5 });
    const Sz = 36, ox = 180 - 2.5 * Sz, oy = 120 - 2.5 * Sz;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { el(g, 'ellipse', { cx: ox + (i + .5) * Sz, cy: oy + (j + .5) * Sz + 2, rx: 13, ry: 11, fill: '#a77b4b' }); el(g, 'ellipse', { cx: ox + (i + .5) * Sz, cy: oy + (j + .5) * Sz, rx: 13, ry: 11, fill: '#b98d5a', ...S(1) }); }
    const c = (i, j) => [ox + (i + .5) * Sz, oy + (j + .5) * Sz];
    const stone = (i, j) => { const [x, y] = c(i, j); const e = el(g, 'g', { transform: `translate(${x} ${y})` }); el(e, 'ellipse', { rx: 10, ry: 8, fill: '#f1ece2', ...S(1.4) }); el(e, 'ellipse', { cx: -3, cy: -3, rx: 3, ry: 2, fill: '#fff' }); return e; };
    const pit = (i, j) => { const [x, y] = c(i, j); const e = el(g, 'g', { transform: `translate(${x} ${y})` }); el(e, 'ellipse', { rx: 6, ry: 10, fill: '#6b3b1e', ...S(1.2), transform: 'rotate(30)' }); return e; };
    const a1 = stone(0, 2), a2 = stone(3, 1), a3 = stone(1, 4), b1 = pit(2, 2), b2 = pit(4, 3), b3 = pit(1, 0);
    const H = el(g, 'g'); hand(H);
    return t => {
      const m1 = seg(t, 1.2, 2.2), m2 = seg(t, 3.4, 4.4), cap = seg(t, 5, 6), back = seg(t, 8.2, 8.9);
      let [x, y] = c(0, 2); const [x1] = c(1, 2); const ax = lerp(lerp(x, x1, m1), x, back); set(a1, { transform: `translate(${ax} ${y})` });
      [x, y] = c(3, 1); const [, y2] = c(3, 2); const ay = lerp(lerp(y, y2, m2), y, back); set(a2, { transform: `translate(${x} ${ay})` });
      const [px, py] = c(2, 2); set(b1, { transform: `translate(${lerp(px, 330, cap * (1 - back))} ${lerp(py, 30, cap * (1 - back))}) rotate(${cap * 200})`, opacity: 1 - cap * .3 * (1 - back) });
      const hx = t < 3 ? ax : t < 5 ? x : lerp(px, 330, cap), hy = t < 3 ? c(0, 2)[1] : t < 5 ? ay : lerp(py, 30, cap);
      set(H, { transform: `translate(${hx + 4} ${hy - 4}) scale(1.3)`, opacity: (t > 1 && t < 6.2) ? 1 : 0 });
    };
  } };

P['r0558'] = { dur: 8, steps: ['اللوح فيه ٢٤ مثلث، وكل لاعب معاه ١٥ قشاط', 'ترمي الزهرين، والرقمين هما عدد الخانات', 'تحرك القشاط بعدد كل زهر', 'اللي يطلّع قشاطه كله من اللوح الأول يكسب'],
  build(g) {
    cafe(g); teaGlass(g, 34, 60); teaGlass(g, 330, 196);
    el(g, 'rect', { x: 52, y: 52, width: 256, height: 150, rx: 6, fill: '#6e4325', ...S(2) });
    el(g, 'rect', { x: 60, y: 60, width: 240, height: 134, fill: '#efe0bf', ...S(1.2) });
    el(g, 'rect', { x: 176, y: 60, width: 8, height: 134, fill: '#6e4325' });
    const W = 19;
    const xi = j => 64 + j * W + (j >= 6 ? 12 : 0) + W / 2;
    for (let i = 0; i < 12; i++) { const x = xi(i) - W / 2; el(g, 'path', { d: `M${x} 60 L${x + W / 2} 120 L${x + W} 60`, fill: i % 2 ? C.terra : C.indigo, opacity: .9 }); el(g, 'path', { d: `M${x} 194 L${x + W / 2} 134 L${x + W} 194`, fill: i % 2 ? C.indigo : C.terra, opacity: .9 }); }
    for (let k = 0; k < 3; k++) { el(g, 'circle', { cx: xi(0), cy: 184 - k * 17, r: 8.5, fill: C.white, ...S(1.3) }); el(g, 'circle', { cx: xi(11), cy: 70 + k * 17, r: 8.5, fill: '#3a2418', ...S(1.3) }); }
    const mover = el(g, 'circle', { r: 8.5, fill: C.white, ...S(1.6) });
    const dice = [0, 1].map(() => { const d = el(g, 'g'); el(d, 'rect', { x: -11, y: -11, width: 22, height: 22, rx: 4, fill: '#fffaf0', ...S(1.4) }); return { d, p: el(d, 'g') }; });
    const pips = (gp, n) => { gp.innerHTML = ''; const P = { 1: [[0, 0]], 2: [[-5, -5], [5, 5]], 3: [[-5, -5], [0, 0], [5, 5]], 4: [[-5, -5], [5, -5], [-5, 5], [5, 5]], 5: [[-5, -5], [5, -5], [0, 0], [-5, 5], [5, 5]], 6: [[-5, -6], [5, -6], [-5, 0], [5, 0], [-5, 6], [5, 6]] }[n]; P.forEach(([x, y]) => el(gp, 'circle', { cx: x, cy: y, r: 2, fill: C.line })); };
    let last = [];
    return t => {
      const roll = seg(t, .4, 2);
      dice.forEach(({ d, p }, k) => { const x = lerp(330, 222 + k * 30, roll), y = lerp(230, 128, roll), r = (1 - roll) * 600 * (k ? -1 : 1); set(d, { transform: `translate(${x} ${y}) rotate(${r})` }); const n = roll < 1 ? 1 + Math.floor((t * 14 + k * 3) % 6) : (k ? 2 : 4); if (last[k] !== n) { pips(p, n); last[k] = n; } });
      const hop = seg(t, 2.8, 6), n = 6, pos = hop * n, i = Math.floor(pos), f = pos - i;
      const x = lerp(xi(Math.min(i, n)), xi(Math.min(i + 1, n)), ease(f)), y = 184 - 3 * 17 - Math.sin(Math.PI * f) * 14 * (hop < 1 ? 1 : 0);
      set(mover, { cx: t > 7.4 ? xi(0) : x, cy: t > 7.4 ? 133 : y });
    };
  } };

P['r0559'] = { dur: 9, steps: ['كل لاعب بياخد سبع قطع ويخبيهم', 'اللي معاه الدوبيش الكبير بيفتح', 'كل واحد بينزّل قطعة رقمها زي طرف السلسلة', 'اللي يخلّص قطعه الأول يقفل الدور'],
  build(g) {
    cafe(g); teaGlass(g, 300, 50); teaGlass(g, 52, 200);
    const tiles = [[6, 6], [6, 3], [3, 1], [1, 5], [5, 5], [5, 2]];
    const pip = (gg, n, cx) => { const P = { 1: [[0, 0]], 2: [[-5, -5], [5, 5]], 3: [[-5, -5], [0, 0], [5, 5]], 5: [[-5, -5], [5, -5], [0, 0], [-5, 5], [5, 5]], 6: [[-5, -6], [5, -6], [-5, 0], [5, 0], [-5, 6], [5, 6]] }[n] || []; P.forEach(([x, y]) => el(gg, 'circle', { cx: cx + x, cy: y, r: 2, fill: C.line })); };
    const els = tiles.map(([a, b]) => { const gg = el(g, 'g', { opacity: 0 }); el(gg, 'rect', { x: -24, y: -12, width: 48, height: 24, rx: 4, fill: '#fffaf0', ...S(1.5) }); el(gg, 'line', { x1: 0, y1: -9, x2: 0, y2: 9, stroke: C.line }); pip(gg, a, -12); pip(gg, b, 12); return gg; });
    const H = el(g, 'g'); hand(H);
    return t => els.forEach((gg, i) => {
      const k = seg(t, .4 + i * 1.1, 1.1 + i * 1.1), out = seg(t, 8.3, 8.9);
      const x = 300 - i * 50, y = 128;
      set(gg, { opacity: k * (1 - out), transform: `translate(${x} ${lerp(y + 80, y, k)}) rotate(${(1 - k) * 25})` });
      if (k > 0 && k < 1) set(H, { transform: `translate(${x - 6} ${lerp(y + 80, y, k) + 4}) scale(1.4)`, opacity: 1 });
      if (t > 7.2) set(H, { opacity: 0 });
    });
  } };

P['n026'] = { dur: 10, steps: ['لوح فيه صفين حُفر، وفي كل حفرة حصوات', 'تلمّ حفرة وتوزّع حباتها واحدة واحدة في اللي بعدها', 'آخر حباية لو كمّلت عدد معين عند الخصم تاخدها', 'اللي يجمع حبات أكتر في مخزنه يكسب'],
  build(g) {
    cafe(g);
    el(g, 'rect', { x: 26, y: 62, width: 308, height: 116, rx: 54, fill: '#8a5a33', ...S(2) });
    const pits = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = 72 + i * 43, y = r ? 146 : 94; el(g, 'circle', { cx: x, cy: y, r: 17, fill: '#5e3a1f', ...S(1.2) }); pits.push([x, y]); }
    const order = [6, 7, 8, 9, 10, 11, 5, 4, 3, 2, 1, 0];
    order.slice(1).forEach(p => { const [x, y] = pits[p]; for (let k = 0; k < 3; k++) el(g, 'circle', { cx: x - 6 + k * 6, cy: y + (k % 2 ? 4 : -3), r: 4, fill: [C.white, C.ochre, '#9ec3d6'][k], ...S(.6) }); });
    const seeds = [0, 1, 2, 3].map(k => el(g, 'circle', { r: 4.5, fill: [C.rose, C.white, C.ochre, '#9ec3d6'][k], ...S(.8) }));
    const H = el(g, 'g'); hand(H);
    return t => {
      seeds.forEach((s, k) => {
        const a = 1.5 + k * 1.4, m = seg(t, a, a + 1), back = seg(t, 9.2, 9.8);
        const [x0, y0] = pits[order[0]], [x1, y1] = pits[order[k + 1]];
        const ox = [-6, 6, 0, -3][k], oy = [-5, -5, 6, 1][k];
        const x = lerp(lerp(x0 + ox, x1 + 8, m), x0 + ox, back), y = lerp(lerp(y0 + oy, y1 - 8, m), y0 + oy, back) - Math.sin(Math.PI * m) * 22;
        set(s, { cx: x, cy: y });
        if (m > 0 && m < 1) set(H, { transform: `translate(${x - 4} ${y - 16}) scale(1.4)`, opacity: 1 });
      });
      if (t < 1.4 || t > 7.6) set(H, { opacity: 0 });
    };
  } };

/* ---------- crafts ---------- */
P['r0637'] = { dur: 8, steps: ['الطين بيتعجن ويتحط في نص الدولاب', 'الفخراني بيلف الدولاب برجله وإيديه بترفع الطين', 'القلة بتاخد شكلها، وتنشف في الشمس قبل الفرن'],
  build(g) {
    el(g, 'rect', { x: -10, y: -10, width: 380, height: 260, fill: '#d9b98a' });
    el(g, 'path', { d: 'M250 200 v-90 q40 -50 80 0 v90 z', fill: '#b5774a', ...S(1.6) }); el(g, 'path', { d: 'M275 200 v-40 q15 -18 30 0 v40 z', fill: '#4a2b1a' });
    for (let i = 0; i < 4; i++) { const x = 20 + i * 30; el(g, 'path', { d: `M${x} 200 q-12 -6 -10 -24 q2 -14 8 -20 v-8 h8 v8 q6 6 8 20 q2 18 -10 24 z`, fill: '#c98656', ...S(1.2) }); }
    el(g, 'rect', { x: -10, y: 200, width: 380, height: 60, fill: '#b98e5c' }); el(g, 'path', { d: 'M-10 200 H370', ...S(1.5) });
    const P1 = person(g, { cloth: '#8c7a5c', s: 1.02, cap: C.white, mustache: true });
    el(g, 'rect', { x: 150, y: 168, width: 8, height: 32, fill: C.wood2 });
    const wheel = el(g, 'ellipse', { cx: 154, cy: 164, rx: 42, ry: 7, fill: C.wood, ...S(1.4) });
    const marks = [0, 1, 2].map(() => el(g, 'line', { stroke: C.wood2, 'stroke-width': 2 }));
    const pot = el(g, 'path', { fill: '#b9673c', ...S(1.5) });
    const ring = [0, 1].map(() => el(g, 'path', { fill: 'none', stroke: '#8e4a28', 'stroke-width': 1, opacity: .6 }));
    return t => {
      const k = seg(t, .6, 6.4), back = seg(t, 7.4, 8);
      const H = lerp(18, 74, k) * (1 - back) + 18 * back, neck = lerp(20, 6, k), belly = lerp(22, 26, k), top = 158 - H;
      set(pot, { d: `M${154 - 22} 158 C${154 - belly - 8} ${158 - H * .5} ${154 - neck - 4} ${top + H * .25} ${154 - neck} ${top} L${154 + neck} ${top} C${154 + neck + 4} ${top + H * .25} ${154 + belly + 8} ${158 - H * .5} ${154 + 22} 158 Z` });
      ring.forEach((r, i) => { const y = 158 - H * (.3 + i * .3) + ((t * 24) % 6); set(r, { d: `M${154 - 20} ${y} Q154 ${y + 4} ${154 + 20} ${y}` }); });
      marks.forEach((m, i) => { const a = t * 7 + i * 2.1, x = 154 + Math.cos(a) * 36; set(m, { x1: x, y1: 162, x2: x, y2: 166, opacity: Math.sin(a) > 0 ? 1 : .15 }); });
      P1.pose({ x: 96, y: 200, lean: 26, lF: [-80, 90], lB: [-60 + Math.sin(t * 7) * 14, 80], aF: [-70, -40], aB: [-60, -50], head: 18 });
    };
  } };

P['r0515'] = { dur: 6, steps: ['عمود بيرتكز عليه دراع خشب طويل', 'في طرف الدراع دلو، وفي الطرف التاني تقل من الطين', 'الفلاح ينزّل الدلو للترعة، والتقل يرفعه مليان ويصبه في القناية'],
  build(g) {
    sky(g, '#bfdcea', '#f2e3bd', 'sks');
    el(g, 'rect', { x: -10, y: 150, width: 380, height: 110, fill: '#7fa35a' });
    el(g, 'path', { d: 'M-10 186 Q90 178 170 190 L170 260 L-10 260 Z', fill: '#6f9fbd', ...S(1.4) }); el(g, 'path', { d: 'M-10 170 H370', ...S(1.2) });
    for (let i = 0; i < 4; i++) el(g, 'path', { d: `M${10 + i * 40} ${196 + i * 8} q10 -3 20 0`, fill: 'none', stroke: '#d7ecf5', 'stroke-width': 1.5 });
    el(g, 'path', { d: 'M230 170 h140 v10 h-140z', fill: '#6f9fbd' });
    palm(g, 330, 160);
    el(g, 'line', { x1: 200, y1: 176, x2: 200, y2: 90, stroke: C.wood2, 'stroke-width': 7 });
    const beam = el(g, 'g'); el(beam, 'line', { x1: -120, y1: 0, x2: 70, y2: 0, stroke: C.wood, 'stroke-width': 5, 'stroke-linecap': 'round' }); el(beam, 'circle', { cx: 74, cy: 4, r: 15, fill: '#8a5a33', ...S(1.4) });
    const rope = el(g, 'line', { stroke: C.line, 'stroke-width': 1.2 }), bucket = el(g, 'path', { fill: '#7a8a96', ...S(1.4) });
    const F = person(g, { cloth: '#5b6e8a', s: 1, turban: true });
    const pour = el(g, 'path', { fill: 'none', stroke: '#6f9fbd', 'stroke-width': 4, 'stroke-linecap': 'round' });
    return t => {
      const k = (1 - Math.cos(t / 6 * Math.PI * 2)) / 2, ang = lerp(-26, 22, k);
      set(beam, { transform: `translate(200 90) rotate(${ang})` });
      const r = ang * Math.PI / 180, ex = 200 - 120 * Math.cos(r), ey = 90 - 120 * Math.sin(r);
      set(rope, { x1: ex, y1: ey, x2: ex, y2: ey + 42 }); set(bucket, { d: `M${ex - 11} ${ey + 42} h22 l-4 18 h-14 z` });
      F.pose({ x: ex - 22, y: 168, lean: 10 - k * 6, aF: [-150 + k * 60, -10], aB: [-140 + k * 60, -20], head: -10 + k * 20 });
      set(pour, { d: k < .15 ? `M${ex + 8} ${ey + 60} q6 14 2 26` : '' });
    };
  } };

P['r0642'] = { dur: 7, steps: ['عجينة سايلة في كوز نحاس مخرّم', 'الصنايعي بيلف الكوز فوق صينية نحاس سخنة', 'الخيوط بتستوي في ثواني ويلمّها بإيده'],
  build(g) {
    el(g, 'rect', { x: -10, y: -10, width: 380, height: 260, fill: '#e6cfa5' });
    el(g, 'path', { d: 'M40 230 L60 170 h240 l20 60 z', fill: '#7b512e', ...S(1.6) });
    el(g, 'ellipse', { cx: 180, cy: 160, rx: 140, ry: 44, fill: '#d6974f', ...S(2) });
    el(g, 'ellipse', { cx: 180, cy: 160, rx: 128, ry: 38, fill: '#e0a861', opacity: .8 });
    for (let i = 0; i < 6; i++) el(g, 'path', { d: `M${120 + i * 24} 214 q-6 -10 0 -20 q6 -10 0 -20`, fill: 'none', stroke: '#f2b05a', 'stroke-width': 2, opacity: .5 });
    const trail = el(g, 'path', { fill: 'none', stroke: '#fbf3dc', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: .95 });
    const cup = el(g, 'g'); el(cup, 'path', { d: 'M-14 -26 L14 -26 L9 0 L-9 0 Z', fill: '#c27a3c', ...S(1.5) });
    const strands = [0, 1, 2, 3].map(() => el(g, 'line', { stroke: '#fbf3dc', 'stroke-width': 1.4 }));
    const Hn = el(g, 'g'); hand(Hn, C.skin2);
    return t => {
      const k = seg(t, .3, 5.6), clear = seg(t, 6, 6.8), pts = [];
      for (let i = 0; i <= 90 * k; i++) { const a = i / 90 * Math.PI * 2 * 3.4, r = 1 - i / 90 * .82; pts.push([180 + Math.cos(a) * 118 * r, 160 + Math.sin(a) * 36 * r]); }
      set(trail, { d: pts.length ? 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L') : '', opacity: 1 - clear });
      const [cx, cy] = pts.length ? pts[pts.length - 1] : [298, 160];
      set(cup, { transform: `translate(${cx} ${cy - 66})` }); set(Hn, { transform: `translate(${cx - 2} ${cy - 96}) scale(1.3)` });
      strands.forEach((s, i) => set(s, { x1: cx - 6 + i * 4, y1: cy - 66, x2: cx - 6 + i * 4, y2: cy, opacity: k > 0 && k < 1 ? 1 : 0 }));
    };
  } };

P['r0586'] = { dur: 7, steps: ['قماشة الخلفية مشدودة، والزخرفة مرسومة عليها', 'قطع قماش ملونة بتتقص على مقاس الرسمة', 'الإبرة بتثني حرف القطعة لجوه وتخيطها بغرزة صغيرة مخفية'],
  build(g) {
    el(g, 'rect', { x: -10, y: -10, width: 380, height: 260, fill: '#c99f6c' });
    el(g, 'rect', { x: 50, y: 22, width: 260, height: 196, fill: '#efe4cf', ...S(1.8) });
    el(g, 'rect', { x: 60, y: 32, width: 240, height: 176, fill: 'none', stroke: C.indigo, 'stroke-width': 6 });
    const petal = []; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; petal.push(el(g, 'path', { d: `M180 120 Q${180 + Math.cos(a - .35) * 70} ${120 + Math.sin(a - .35) * 70} ${180 + Math.cos(a) * 80} ${120 + Math.sin(a) * 80} Q${180 + Math.cos(a + .35) * 70} ${120 + Math.sin(a + .35) * 70} 180 120`, fill: [C.terra, C.indigo, C.ochre, C.turq][i % 4], ...S(1.2), opacity: 0 })); }
    el(g, 'circle', { cx: 180, cy: 120, r: 14, fill: C.rose, ...S(1.2) });
    const needle = el(g, 'line', { stroke: '#8a8f96', 'stroke-width': 2 }), thread = el(g, 'path', { fill: 'none', stroke: C.terra, 'stroke-width': 1 });
    const Hn = el(g, 'g'); hand(Hn, C.skin2);
    return t => {
      const k = seg(t, .3, 6.2) * 8, clear = seg(t, 6.5, 7);
      petal.forEach((p, i) => set(p, { opacity: Math.min(1, Math.max(0, k - i)) * (1 - clear) }));
      const i = Math.min(7, Math.floor(k)), a = i / 8 * Math.PI * 2 + (k % 1) * .5, x = 180 + Math.cos(a) * 72, y = 120 + Math.sin(a) * 72;
      const bob = Math.sin(t * 14) * 6; set(needle, { x1: x, y1: y + bob, x2: x + 20, y2: y - 26 + bob }); set(thread, { d: `M${x + 20} ${y - 26 + bob} Q${x + 60} ${y - 70} ${x + 90} ${y - 20}` });
      set(Hn, { transform: `translate(${x + 16} ${y - 36 + bob}) scale(1.4)` });
    };
  } };


/* الاستغماية */
P['r0561'] = { dur: 10, steps: ['واحدة بتغمّض عينيها عند الحيطة وتعد بصوت عالي', 'الباقيين بيجروا يستخبوا ورا الزير والعربية والباب', 'تدوّر عليهم، وأول واحد يتمسك عليه الدور'],
  build(g) {
    alley(g);
    const jar = () => { const j = el(g, 'g'); el(j, 'path', { d: 'M-22 0 q-10 -30 4 -52 h36 q14 22 4 52 z', fill: '#c98656', ...S(1.6) }); el(j, 'ellipse', { cx: 0, cy: -52, rx: 18, ry: 4, fill: '#a8643f', ...S(1.2) }); return j; };
    const kids = [person(g, { cloth: C.palm, s: .85 }), person(g, { cloth: C.rose, girl: true, s: .85, bow: C.ochre })];
    const J = jar(); set(J, { transform: 'translate(236 198)' });
    const cart = el(g, 'g', { transform: 'translate(300 198)' }); el(cart, 'rect', { x: -40, y: -46, width: 70, height: 30, fill: C.wood, ...S(1.5) }); el(cart, 'circle', { cx: -22, cy: -12, r: 12, fill: 'none', ...S(2.4) }); el(cart, 'circle', { cx: 16, cy: -12, r: 12, fill: 'none', ...S(2.4) });
    const S1 = person(g, { girl: true, cloth: C.indigo, s: .95, bow: C.rose, look: 'back' });
    const cnt = el(g, 'text', { x: 108, y: 70, 'font-size': 22, 'font-weight': 700, fill: C.line });
    return t => {
      const counting = t < 4, seek = seg(t, 4.2, 7), back = seg(t, 9.2, 10);
      cnt.textContent = counting ? ar(1 + Math.floor(t * 2.5)) : '';
      S1.pose({ x: lerp(lerp(84, 200, seek), 84, back), y: 198, flip: counting ? -1 : 1, aF: counting ? [-150, -40] : [-20, -10], aB: counting ? [-150, -40] : [10, -10], head: counting ? 20 : 0, ...(seek > 0 && seek < 1 ? walk(t * 9, 22) : {}), smile: t > 7.2 && t < 9.2 ? 1 : 0 });
      const r1 = seg(t, .4, 2.6), r2 = seg(t, .8, 3.2), found = seg(t, 7.2, 7.8);
      kids[0].pose({ x: lerp(130, 254, r1), y: 198 - found * 14, lean: r1 < 1 ? 10 : 24, ...(r1 < 1 ? walk(t * 11, 30) : { lF: [-70, 90], lB: [-60, 90] }), aF: found > 0 ? [-160, 0] : [-20, -20], smile: found > .5 ? 1 : 0 });
      kids[1].pose({ x: lerp(150, 318, r2), y: 198, lean: r2 < 1 ? 10 : 28, ...(r2 < 1 ? walk(t * 11 + 1, 30) : { lF: [-70, 90], lB: [-60, 90] }), head: r2 >= 1 ? 20 : 0 });
    };
  } };

/* السبع طوبات */
P['r0572'] = { dur: 10, steps: ['سبع طوبات مبططة فوق بعض في نص الحارة', 'فريق بيرمي الكورة ويوقّعهم', 'ويجروا يبنوها تاني قبل ما الفريق التاني يصطادهم بالكورة'],
  build(g) {
    alley(g);
    const st = []; for (let i = 0; i < 7; i++) st.push(el(g, 'rect', { width: 34 - i * 2.4, height: 10, rx: 3, fill: [C.dust, '#b9a48a', C.sand][i % 3], ...S(1.3) }));
    const A = person(g, { cloth: C.blue, s: .9 }), Bk = person(g, { cloth: C.terra, s: .9, cap: C.white });
    const ball = el(g, 'g'); el(ball, 'circle', { r: 8, fill: C.white, ...S(1.4) }); el(ball, 'path', { d: 'M-8 0 q8 -6 16 0', fill: 'none', stroke: C.rose, 'stroke-width': 2 });
    const scat = [[-60, 0], [-34, 0], [40, 0], [68, 0], [-14, 0], [22, 0], [96, 0]];
    return t => {
      const thr = seg(t, .4, 1.5), fall = seg(t, 1.5, 2.4), build = seg(t, 4, 8), done = seg(t, 9.2, 9.9);
      A.pose({ x: lerp(50, 70, thr), y: 198, lean: -6 + thr * 18, aF: [lerp(-160, 40, thr), -10], aB: [30, -20] });
      const bx = thr < 1 ? lerp(84, 196, thr) : lerp(196, 300, fall), by = thr < 1 ? lerp(110, 176, thr) - Math.sin(Math.PI * thr) * 40 : lerp(176, 198, fall) - Math.sin(Math.PI * fall) * 20;
      const chase = seg(t, 4.5, 8), catchK = seg(t, 8, 8.6);
      set(ball, { transform: `translate(${t < 4.5 ? bx : lerp(lerp(300, 286, chase), 230, catchK)} ${t < 4.5 ? by : lerp(130, 150, catchK)})`, opacity: 1 - done });
      Bk.pose({ x: lerp(330, 296, seg(t, 2.4, 3.4)), y: 198, flip: -1, aF: t > 4.5 ? [-140, -20] : [-20, -10], ...(t > 2.4 && t < 3.4 ? walk(t * 10, 24) : {}) });
      st.forEach((r, i) => { const w = 34 - i * 2.4, sx = 196 - w / 2, sy = 188 - i * 10; const rb = ease(build * 7 - i), dx = scat[i][0], dy = 188 - sy; const f = fall * (1 - rb); set(r, { x: sx + dx * f, y: sy + dy * f, transform: `rotate(${f * (i % 2 ? 40 : -30)} ${sx + w / 2 + dx * f} ${sy + 5 + dy * f})` }); });
    };
  } };

/* الساقية */
P['r0514'] = { dur: 9, steps: ['جاموسة معصوبة العينين بتلف في دايرة وبتشد دراع خشب', 'الترس الأفقي بيلف الترس الرأسي اللي جنبه', 'القواديس الفخار على العجلة بتغرف المية وتصبها في القناية'],
  build(g) {
    sky(g, '#bfdcea', '#f2e3bd', 'skq');
    el(g, 'rect', { x: -10, y: 120, width: 380, height: 140, fill: '#8fb26a' });
    el(g, 'ellipse', { cx: 120, cy: 176, rx: 96, ry: 30, fill: '#c9a477', ...S(1.4) });
    el(g, 'rect', { x: 258, y: 150, width: 112, height: 90, fill: '#6f9fbd', ...S(1.4) });
    palm(g, 40, 140);
    const wheel = el(g, 'g'); el(wheel, 'circle', { r: 50, fill: 'none', stroke: C.wood, 'stroke-width': 6 }); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; el(wheel, 'line', { x1: 0, y1: 0, x2: Math.cos(a) * 50, y2: Math.sin(a) * 50, stroke: C.wood2, 'stroke-width': 2.5 }); el(wheel, 'path', { d: `M${Math.cos(a) * 50 - 6} ${Math.sin(a) * 50 - 8} h12 l-2 14 h-8 z`, fill: '#c98656', ...S(1) }); }
    el(g, 'path', { d: 'M296 104 h72 v8 h-72 z', fill: '#8a5a33', ...S(1) });
    const drops = [0, 1, 2, 3].map(() => el(g, 'circle', { r: 3, fill: '#6f9fbd' }));
    el(g, 'rect', { x: 112, y: 130, width: 16, height: 46, fill: C.wood2, ...S(1.2) });
    const arm = el(g, 'line', { stroke: C.wood, 'stroke-width': 5, 'stroke-linecap': 'round' });
    const buf = el(g, 'g'); el(buf, 'ellipse', { cx: 0, cy: -20, rx: 30, ry: 15, fill: '#4a4a52', ...S(1.6) }); el(buf, 'ellipse', { cx: 26, cy: -26, rx: 11, ry: 9, fill: '#4a4a52', ...S(1.4) }); el(buf, 'path', { d: 'M22 -34 q8 -10 18 -4 M30 -32 q10 -4 14 4', fill: 'none', stroke: '#d8ccb6', 'stroke-width': 2.5 }); el(buf, 'rect', { x: 22, y: -30, width: 12, height: 5, fill: C.terra }); const legs = [-18, -8, 10, 20].map(x => el(buf, 'line', { x1: x, y1: -8, x2: x, y2: 6, stroke: '#3a3a40', 'stroke-width': 4.5, 'stroke-linecap': 'round' }));
    const boy = person(g, { cloth: C.ochre, s: .6, cap: C.white });
    return t => {
      const a = t / 9 * Math.PI * 2, x = 120 + Math.cos(a) * 84, y = 178 + Math.sin(a) * 26, front = Math.sin(a) > 0;
      set(buf, { transform: `translate(${x} ${y}) scale(${(Math.cos(a + Math.PI / 2) > 0 ? 1 : -1) * (.85 + (front ? .15 : 0))} ${.85 + (front ? .15 : 0)})` });
      legs.forEach((l, i) => set(l, { x2: [-18, -8, 10, 20][i] + Math.sin(t * 8 + i * 1.6) * 5 }));
      set(arm, { x1: 120, y1: 150, x2: x, y2: y - 20 });
      boy.pose({ x: (120 + x) / 2, y: (150 + y - 20) / 2 + 2, lF: [-80, 80], lB: [-70, 80] });
      set(wheel, { transform: `translate(300 150) rotate(${-t * 40})` });
      drops.forEach((d, i) => { const k = ((t * 1.3 + i / 4) % 1); set(d, { cx: 304 + k * 60, cy: 102 + k * 2, opacity: 1 - k }); });
    };
  } };

/* الكراسي الموسيقية */
P['n032'] = { dur: 9, steps: ['كراسي في دايرة، أقل من عدد اللعيبة بكرسي', 'الكل بيلف حواليها والمزيكا شغالة', 'أول ما المزيكا تقف كل واحد يقعد، واللي يفضل واقف يخرج'],
  build(g) {
    el(g, 'rect', { x: -10, y: -10, width: 380, height: 260, fill: '#e9d6b0' });
    el(g, 'rect', { x: -10, y: 150, width: 380, height: 110, fill: '#c99f6c' });
    for (let i = 0; i < 8; i++) el(g, 'path', { d: `M${i * 50} 20 l10 18 l10 -18 z`, fill: [C.rose, C.ochre, C.turq][i % 3], ...S(.8) }); el(g, 'line', { x1: -10, y1: 20, x2: 370, y2: 20, stroke: C.line, 'stroke-width': .8 });
    const radio = el(g, 'g', { transform: 'translate(322 128)' }); el(radio, 'rect', { x: -22, y: -16, width: 44, height: 30, rx: 4, fill: C.wood, ...S(1.4) }); el(radio, 'circle', { cx: -8, cy: -1, r: 8, fill: '#3a2a20' }); el(radio, 'rect', { x: 6, y: -8, width: 10, height: 4, fill: C.gold });
    const note = el(g, 'text', { 'font-size': 18, fill: C.line }); note.textContent = '♪';
    const N = 3, ch = [];
    for (let i = 0; i < N; i++) { const x = 130 + i * 50; ch.push(x); const c = el(g, 'g', { transform: `translate(${x} 196)` }); el(c, 'rect', { x: -12, y: -46, width: 24, height: 6, fill: C.wood, ...S(1.2) }); el(c, 'rect', { x: -12, y: -30, width: 24, height: 5, fill: C.wood, ...S(1.2) }); el(c, 'line', { x1: -10, y1: -46, x2: -10, y2: 0, ...S(2.4) }); el(c, 'line', { x1: 10, y1: -46, x2: 10, y2: 0, ...S(2.4) }); }
    const ps = [C.rose, C.blue, C.ochre, C.palm].map((c, i) => person(g, { cloth: c, girl: i % 2 === 0, s: .78, bow: C.white }));
    return t => {
      const playing = t < 4.5 || t > 8.4, stop = seg(t, 4.5, 5.2), out = seg(t, 5.6, 6.6), reset = seg(t, 8.4, 9);
      set(note, { x: 318 + Math.sin(t * 5) * 6, y: 104 - ((t * 30) % 20), opacity: playing ? 1 : 0 });
      ps.forEach((p, i) => {
        const a = (i / 4) * Math.PI * 2 + Math.min(t, 4.5) * 1.2;
        let x = 180 + Math.cos(a) * 110, y = 200 + Math.sin(a) * 18;
        if (i < N) { x = lerp(x, ch[i], stop * (1 - reset)); y = lerp(y, 196, stop * (1 - reset)); }
        else { x = lerp(x, 40, out * (1 - reset)); y = lerp(y, 204, out * (1 - reset)); }
        const seated = i < N && stop > .9 && reset === 0;
        p.pose({ x, y: seated ? y - 2 : y, ...(seated ? { lF: [-80, 80], lB: [-80, 80], aF: [-30, -20] } : (playing ? walk(t * 9 + i, 22) : {})), smile: seated ? 1 : 0, flip: Math.cos(a + Math.PI / 2) > 0 ? 1 : -1 });
      });
    };
  } };


/* الكرة الشراب */
P['r0568'] = { dur: 8, steps: ['كورة من شراب قديم محشي قماش', 'جون من طوبتين على كل ناحية من الحارة', 'فريقين حافيين، والماتش بيخلص لما حد ينادي عليهم'],
  build(g) {
    alley(g);
    [[24, 0], [52, 0], [308, 0], [336, 0]].forEach(([x]) => el(g, 'rect', { x: x - 7, y: 186, width: 14, height: 12, fill: '#a4472b', ...S(1.2) }));
    const ball = el(g, 'g'); el(ball, 'circle', { r: 8, fill: '#e8ddc6', ...S(1.4) }); el(ball, 'path', { d: 'M-7 -3 q7 4 14 0 M-6 4 q6 -3 12 0', fill: 'none', stroke: C.rose, 'stroke-width': 1.6 });
    const A = person(g, { cloth: C.blue, s: .9 }), B = person(g, { cloth: C.terra, s: .9, look: 'back' }), K = person(g, { cloth: C.ochre, s: .85, cap: C.white });
    return t => {
      const p = (t % 4) / 4, dir = t < 4 ? 1 : -1;
      const bx = t < 4 ? lerp(90, 330, ease(p)) : lerp(330, 40, ease(p)), by = 192 - Math.abs(Math.sin(p * Math.PI * 3)) * 26;
      set(ball, { transform: `translate(${bx} ${by}) rotate(${t * 400})` });
      A.pose({ x: t < 4 ? lerp(70, 250, p) : lerp(250, 120, p), y: 198, ...walk(t * 11, 34), lean: 10 * dir, flip: dir });
      B.pose({ x: t < 4 ? lerp(140, 290, p) : lerp(290, 80, p), y: 198, ...walk(t * 11 + 1, 34), lean: 10 * dir, flip: dir });
      K.pose({ x: t < 4 ? 316 : 44, y: 198, flip: t < 4 ? -1 : 1, aF: [-120, -20], aB: [-120, -20], lF: [20, 10], lB: [-20, 10], lean: Math.sin(t * 6) * 6 });
    };
  } };

/* صيد السمك بالسنارة */
P['r0577'] = { dur: 9, steps: ['سنارة بوص وخيط وفلّينة، وطُعم عجين أو دود', 'ترمي الخيط في الترعة أو على الكورنيش وتستنى الفلّينة', 'أول ما تغطس تشد بسرعة'],
  build(g) {
    sky(g, '#bfdcea', '#f5dfb5', 'skf');
    el(g, 'rect', { x: -10, y: 130, width: 380, height: 130, fill: '#6f9fbd' });
    for (let i = 0; i < 8; i++) el(g, 'path', { d: `M${(i * 61) % 360} ${150 + (i * 23) % 80} q10 -3 20 0`, fill: 'none', stroke: '#d7ecf5', 'stroke-width': 1.5 });
    el(g, 'path', { d: 'M-10 150 h120 v110 h-120z', fill: '#bda57d', ...S(1.5) });
    const F = person(g, { cloth: C.white, s: 1, turban: true, mustache: true, long: true });
    const rod = el(g, 'line', { stroke: C.wood, 'stroke-width': 3, 'stroke-linecap': 'round' }), line = el(g, 'path', { fill: 'none', stroke: C.line, 'stroke-width': .8 });
    const bob = el(g, 'circle', { r: 4, fill: '#d33b2b', ...S(1) });
    const fish = el(g, 'g'); el(fish, 'path', { d: 'M-14 0 q14 -10 26 0 q-12 10 -26 0 z M12 0 l8 -6 v12 z', fill: '#9aa6ae', ...S(1) });
    const rings = [0, 1].map(() => el(g, 'ellipse', { fill: 'none', stroke: '#fff', 'stroke-width': 1 }));
    return t => {
      const cast = seg(t, .3, 1.2), bite = t > 5 && t < 5.8, pull = seg(t, 5.8, 6.8), back = seg(t, 8.4, 9);
      F.pose({ x: 70, y: 150, aF: [-100 + pull * -40, -20], aB: [-80, -30] });
      const tipx = lerp(110, 150, cast) - pull * 30, tipy = lerp(60, 70, cast) - pull * 20;
      set(rod, { x1: 92, y1: 72, x2: tipx, y2: tipy });
      const bx = lerp(lerp(140, 250, cast), 140, back), by = 160 + (bite ? Math.sin(t * 30) * 4 + 4 : Math.sin(t * 2) * 1.5) - pull * 90;
      set(bob, { cx: lerp(bx, tipx, pull), cy: by });
      set(line, { d: `M${tipx} ${tipy} Q${(tipx + bx) / 2} ${(tipy + by) / 2 + 20 * (1 - pull)} ${lerp(bx, tipx, pull)} ${by}` });
      set(fish, { transform: `translate(${lerp(bx, tipx, pull)} ${by + 16}) rotate(${pull > 0 ? 70 + Math.sin(t * 20) * 20 : 0})`, opacity: pull > 0 && back < 1 ? 1 : 0 });
      rings.forEach((r, i) => { const k = ((t * .6 + i * .5) % 1); set(r, { cx: bx, cy: 162, rx: 6 + k * 24, ry: 2 + k * 6, opacity: (1 - k) * (pull > 0 ? 0 : 1) }); });
    };
  } };

/* تربية الحمام */
P['r0578'] = { dur: 9, steps: ['غية خشب على السطح، والحمام جواها', 'الغيّة بيفتح ويطيّر الحمام بالراية', 'الحمام بيلف فوق البيوت ويرجع على صفارته'],
  build(g) {
    roof(g);
    const coop = el(g, 'g', { transform: 'translate(250 196)' }); el(coop, 'rect', { x: -40, y: -70, width: 80, height: 70, fill: C.wood, ...S(1.6) }); for (let i = 0; i < 5; i++) el(coop, 'line', { x1: -40 + i * 20, y1: -70, x2: -40 + i * 20, y2: 0, stroke: C.wood2, 'stroke-width': 1.5 }); el(coop, 'path', { d: 'M-48 -70 L0 -96 L48 -70 Z', fill: C.terra, ...S(1.6) });
    const M = person(g, { cloth: C.indigo, s: 1, cap: C.white });
    const flag = el(g, 'path', { fill: C.white, ...S(1) }), pole = el(g, 'line', { stroke: C.wood2, 'stroke-width': 2.5 });
    const birds = Array.from({ length: 7 }, () => el(g, 'path', { fill: '#e6e2da', ...S(1) }));
    return t => {
      const out = seg(t, 1, 2.2), home = seg(t, 7, 8.6);
      M.pose({ x: 120, y: 196, aF: [-150 + Math.sin(t * 3) * 30, -10], aB: [20, -10], head: -16, smile: 1 });
      const hx = 138 + Math.sin(t * 3) * 10, hy = 70;
      set(pole, { x1: 132, y1: 96, x2: hx, y2: hy - 40 }); set(flag, { d: `M${hx} ${hy - 40} q14 ${-6 + Math.sin(t * 8) * 4} 28 0 l0 14 q-14 ${6 + Math.sin(t * 8) * 4} -28 0 z` });
      birds.forEach((b, i) => {
        const a = t * 1.4 + i * .5, cx = 220 + Math.cos(a) * 110, cy = 70 + Math.sin(a) * 30;
        const x = lerp(lerp(250, cx, out), 250, home), y = lerp(lerp(150, cy, out), 140, home), w = Math.sin(t * 16 + i) * 6 * (out > 0 && home < 1 ? 1 : 0);
        set(b, { d: `M${x - 9} ${y - w} Q${x - 4} ${y - 2} ${x} ${y} Q${x + 4} ${y - 2} ${x + 9} ${y - w} Q${x + 3} ${y + 3} ${x} ${y + 4} Q${x - 3} ${y + 3} ${x - 9} ${y - w}Z`, opacity: out > 0 && home < 1 ? 1 : 0 });
      });
    };
  } };

/* المرجيحة */
P['n029'] = { dur: 6, steps: ['مراجيح خشب أو حديد في ساحة المولد والعيد', 'صاحب المرجيحة بيزق، والعيال بيعلوا', 'الدور بالقرش، وكل ما تعلى الضحك بيعلى'],
  build(g) {
    sky(g, '#f2a65e', '#f9dca2', 'skm');
    el(g, 'rect', { x: -10, y: 196, width: 380, height: 60, fill: '#c99f6c' }); el(g, 'path', { d: 'M-10 196 H370', ...S(1.5) });
    for (let i = 0; i < 10; i++) el(g, 'circle', { cx: 20 + i * 36, cy: 24 + (i % 2) * 6, r: 4, fill: [C.gold, C.rose, C.turq][i % 3] });
    el(g, 'path', { d: 'M110 196 L180 40 L250 196', fill: 'none', stroke: C.terra, 'stroke-width': 7, 'stroke-linejoin': 'round' });
    const sw = el(g, 'g'); el(sw, 'line', { x1: -26, y1: 0, x2: -26, y2: 110, stroke: C.line, 'stroke-width': 2 }); el(sw, 'line', { x1: 26, y1: 0, x2: 26, y2: 110, stroke: C.line, 'stroke-width': 2 }); el(sw, 'path', { d: 'M-34 110 h68 v22 h-68 z', fill: C.turq, ...S(1.5) });
    const kids = el(sw, 'g', { transform: 'translate(0 112)' }); const a = person(kids, { girl: true, cloth: C.rose, s: .55, bow: C.gold }); const b = person(kids, { cloth: C.ochre, s: .55 });
    a.pose({ x: -14, y: 0, aF: [-170, 0], aB: [-170, 0], smile: 1 }); b.pose({ x: 14, y: 0, flip: -1, aF: [-170, 0], aB: [-170, 0], smile: 1 });
    const man = person(g, { cloth: C.white, s: 1, turban: true, mustache: true, long: true });
    return t => {
      const ang = Math.sin(t / 6 * Math.PI * 2 * 2) * 38;
      set(sw, { transform: `translate(180 44) rotate(${ang})` });
      man.pose({ x: 270, y: 196, flip: -1, aF: [-80 + Math.max(0, ang) * .6, -10], lean: Math.max(0, ang) * .2 });
    };
  } };

/* الطرق على النحاس */
P['r0921'] = { dur: 6, steps: ['الصينية النحاس بتتثبت على قالب', 'النقاش بيرسم الزخرفة بالقلم', 'وبالشاكوش والأزميل بيطرقها نقطة نقطة لحد ما تبان'],
  build(g) {
    el(g, 'rect', { x: -10, y: -10, width: 380, height: 260, fill: '#4a3424' });
    [[40, 40], [320, 50], [300, 190]].forEach(([x, y]) => { el(g, 'circle', { cx: x, cy: y, r: 26, fill: '#c98a4a', ...S(1.4) }); el(g, 'circle', { cx: x, cy: y, r: 18, fill: 'none', stroke: '#8e5a2c', 'stroke-width': 1.4 }); });
    el(g, 'circle', { cx: 170, cy: 124, r: 92, fill: '#d99a55', ...S(2) });
    el(g, 'circle', { cx: 170, cy: 124, r: 76, fill: 'none', stroke: '#a8682f', 'stroke-width': 1.4 });
    let d = ''; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, b = a + Math.PI / 8; d += `${i ? 'L' : 'M'}${170 + Math.cos(a) * 44} ${124 + Math.sin(a) * 44} L${170 + Math.cos(b) * 20} ${124 + Math.sin(b) * 20} `; }
    el(g, 'path', { d: d + 'Z', fill: 'none', stroke: '#a8682f', 'stroke-width': 1.2 });
    const dots = []; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; dots.push(el(g, 'circle', { cx: 170 + Math.cos(a) * 62, cy: 124 + Math.sin(a) * 62, r: 2.4, fill: '#7a4318', opacity: 0 })); }
    const chisel = el(g, 'line', { stroke: '#a9b0b6', 'stroke-width': 3.5, 'stroke-linecap': 'round' });
    const lh = el(g, 'g'); hand(lh, C.skin);
    const ham = el(g, 'g'); el(ham, 'rect', { x: -14, y: -8, width: 28, height: 15, rx: 3, fill: '#6b7075', ...S(1.2) }); el(ham, 'line', { x1: 0, y1: 7, x2: 26, y2: 54, stroke: C.wood, 'stroke-width': 5, 'stroke-linecap': 'round' }); const rh = el(ham, 'g', { transform: 'translate(20 44)' }); hand(rh, C.skin);
    return t => {
      const n = Math.floor(t / 6 * 40), a = n / 40 * Math.PI * 2, x = 170 + Math.cos(a) * 62, y = 124 + Math.sin(a) * 62;
      dots.forEach((e, i) => set(e, { opacity: i <= n ? 1 : 0 }));
      set(chisel, { x1: x, y1: y, x2: x + 16, y2: y - 32 }); set(lh, { transform: `translate(${x + 4} ${y - 26}) scale(1.2)` });
      const hit = Math.abs(Math.sin(t * Math.PI * 6.6)); set(ham, { transform: `translate(${x + 24} ${y - 48 - hit * 18}) rotate(${-24 + hit * 18})` });
    };
  } };

function mount(box, id, hue, mini) {
  const p = P[id]; if (!p) return false;
  box.innerHTML = '';
  const uid = Math.random().toString(36).slice(2, 7);
  const svg = el(box, 'svg', { viewBox: '0 0 360 240', class: 'plate-svg', role: 'img', 'aria-label': p.steps.join('، ') });
  const paper = finish(svg, uid);
  const g = el(svg, 'g', { filter: `url(#rough${uid})` }); const upd = p.build(g); paper();
  let lis = [];
  if (!mini) { const ol = document.createElement('ol'); ol.className = 'plate-steps'; p.steps.forEach(s => { const li = document.createElement('li'); li.textContent = s; ol.appendChild(li); }); box.appendChild(ol); lis = [...ol.children]; }
  let t0 = performance.now(), raf = 0, vis = true;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frame = now => {
    const t = ((now - t0) / 1000) % p.dur; upd(t);
    const k = Math.min(lis.length - 1, Math.floor(t / p.dur * lis.length)); lis.forEach((li, i) => li.classList.toggle('on', i === k));
    if (vis && box.isConnected) raf = requestAnimationFrame(frame);
  };
  upd(0);
  if (reduce) { upd(p.dur * .45); lis.forEach(li => li.classList.add('on')); return true; }
  const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; cancelAnimationFrame(raf); if (vis) raf = requestAnimationFrame(frame); }, { threshold: 0.05 });
  io.observe(box);
  raf = requestAnimationFrame(frame);
  return true;
}
window.PLATES = { has: id => !!P[id], mount, P, el, finish };
})();

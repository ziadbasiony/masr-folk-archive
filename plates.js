/* Animated plates: how a game or practice works, drawn like a field notebook.
   Each plate = {dur, steps:[text], build(g, h) -> update(t)} ; t in seconds, loops on dur. */
(() => {
const NS = 'http://www.w3.org/2000/svg';
const INK = '#1d1a17', MUTE = '#b9b3aa', PAPER = '#fbfaf8';
function el(p, tag, a = {}) { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; }
function set(e, a) { for (const k in a) e.setAttribute(k, a[k]); }
const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
const seg = (t, a, b) => ease((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
function person(g, x, y, c, r = 9) { const p = el(g, 'g', { transform: `translate(${x} ${y})` }); el(p, 'ellipse', { rx: r * 1.55, ry: r * .75, fill: c, opacity: .25 }); el(p, 'circle', { r, fill: c }); return p; }

const P = {};

/* السيجة: 5x5, pieces move one square; a piece caught between two of the opponent's is lifted */
P['r0557'] = { dur: 9, steps: ['اللوح خمس صفوف في خمسة، وكل لاعب له حجارة بلون', 'كل دور بتحرك حجر خانة واحدة لقدام أو للجنب', 'لو حجر الخصم بقى محصور بين حجرين من حجارتك يتشال', 'اللي يخلّص حجارة التاني الأول يكسب'],
  build(g, h) {
    const S = 34, ox = 180 - 2.5 * S, oy = 120 - 2.5 * S;
    for (let i = 0; i <= 5; i++) { el(g, 'line', { x1: ox, y1: oy + i * S, x2: ox + 5 * S, y2: oy + i * S, stroke: INK, 'stroke-width': 1.4 }); el(g, 'line', { x1: ox + i * S, y1: oy, x2: ox + i * S, y2: oy + 5 * S, stroke: INK, 'stroke-width': 1.4 }); }
    const c = (i, j) => [ox + (i + .5) * S, oy + (j + .5) * S];
    const mk = (i, j, fill) => { const [x, y] = c(i, j); return el(g, 'circle', { cx: x, cy: y, r: 11, fill, stroke: INK, 'stroke-width': 1.5 }); };
    const a1 = mk(0, 2, h), a2 = mk(3, 1, h), b1 = mk(2, 2, PAPER), b2 = mk(4, 3, PAPER), a3 = mk(1, 4, h);
    return t => {
      const m1 = seg(t, 1.5, 2.5), m2 = seg(t, 3.5, 4.5), cap = seg(t, 5, 6), back = seg(t, 8.2, 8.9);
      let [x, y] = c(0, 2); const [x1] = c(1, 2); set(a1, { cx: lerp(lerp(x, x1, m1), x, back) });
      [x, y] = c(3, 1); const [, y2] = c(3, 2); set(a2, { cy: lerp(lerp(y, y2, m2), y, back) });
      set(b1, { r: 11 * (1 - cap * (1 - back)), opacity: 1 - cap * (1 - back) });
      set(a2, { 'stroke-width': cap > 0 && cap < 1 ? 3 : 1.5 });
    };
  } };

/* الطاولة: dice roll, a checker hops the count */
P['r0558'] = { dur: 8, steps: ['كل لاعب عنده ١٥ قشاط على المثلثات', 'ترمي الزهرين والرقمين هما عدد الخانات', 'تحرك القشاط بعدد كل زهر', 'اللي يطلّع قشاطه كله من اللوح الأول يكسب'],
  build(g, h) {
    el(g, 'rect', { x: 40, y: 40, width: 280, height: 160, fill: 'none', stroke: INK, 'stroke-width': 2, rx: 4 });
    el(g, 'line', { x1: 180, y1: 40, x2: 180, y2: 200, stroke: INK, 'stroke-width': 2 });
    const W = 20.5;
    for (let i = 0; i < 12; i++) { const x = 48 + i * W + (i >= 6 ? 16 : 0); el(g, 'path', { d: `M${x} 40 L${x + W / 2} 105 L${x + W} 40`, fill: i % 2 ? MUTE : 'none', stroke: INK, 'stroke-width': 1 }); el(g, 'path', { d: `M${x} 200 L${x + W / 2} 135 L${x + W} 200`, fill: i % 2 ? 'none' : MUTE, stroke: INK, 'stroke-width': 1 }); }
    for (let k = 0; k < 3; k++) el(g, 'circle', { cx: 48 + W / 2, cy: 188 - k * 18, r: 9, fill: h, stroke: INK });
    const mover = el(g, 'circle', { cx: 48 + W / 2, cy: 188 - 3 * 18, r: 9, fill: h, stroke: INK, 'stroke-width': 1.5 });
    const dice = [0, 1].map(k => { const d = el(g, 'g'); el(d, 'rect', { x: -12, y: -12, width: 24, height: 24, rx: 4, fill: PAPER, stroke: INK, 'stroke-width': 1.5 }); const tx = el(d, 'text', { 'text-anchor': 'middle', y: 6, 'font-size': 15, 'font-weight': 700, fill: INK }); return { d, tx }; });
    return t => {
      const roll = seg(t, .6, 2.2);
      dice.forEach(({ d, tx }, k) => {
        const x = lerp(250, 222 + k * 34, roll), y = lerp(225, 120, roll), r = (1 - roll) * 540 * (k ? -1 : 1);
        set(d, { transform: `translate(${x} ${y}) rotate(${r})` });
        tx.textContent = ar(roll < 1 ? 1 + Math.floor((t * 13 + k * 3) % 6) : (k ? 2 : 4));
      });
      const hop = seg(t, 3, 6), n = 6, pos = hop * n, i = Math.floor(pos), f = pos - i;
      const xi = j => 48 + j * W + (j >= 6 ? 16 : 0) + W / 2;
      const x = lerp(xi(Math.min(i, n)), xi(Math.min(i + 1, n)), ease(f)), y = 188 - 3 * 18 - Math.sin(Math.PI * f) * 16 * (hop < 1 ? 1 : 0);
      set(mover, { cx: t > 7.4 ? xi(0) : x, cy: t > 7.4 ? 188 - 54 : y });
    };
  } };

/* الدومينو / الضومنة */
P['r0559'] = { dur: 9, steps: ['كل لاعب بياخد سبع قطع', 'اللي معاه الدوبيش الكبير يبدأ', 'تنزّل قطعة رقمها زي طرف السلسلة', 'اللي يخلّص قطعه الأول يقفل الدور'],
  build(g, h) {
    const tiles = [[6, 6], [6, 3], [3, 1], [1, 5], [5, 5], [5, 2]];
    const pip = (gg, n, cx) => { const P = { 1: [[0, 0]], 2: [[-6, -6], [6, 6]], 3: [[-6, -6], [0, 0], [6, 6]], 5: [[-6, -6], [6, -6], [0, 0], [-6, 6], [6, 6]], 6: [[-6, -7], [6, -7], [-6, 0], [6, 0], [-6, 7], [6, 7]] }[n] || []; P.forEach(([x, y]) => el(gg, 'circle', { cx: cx + x, cy: y, r: 2.3, fill: INK })); };
    const els = tiles.map(([a, b], i) => { const gg = el(g, 'g', { opacity: 0 }); el(gg, 'rect', { x: -26, y: -13, width: 52, height: 26, rx: 4, fill: i === tiles.length - 1 ? h : PAPER, stroke: INK, 'stroke-width': 1.5, 'fill-opacity': i === tiles.length - 1 ? .25 : 1 }); el(gg, 'line', { x1: 0, y1: -10, x2: 0, y2: 10, stroke: INK }); pip(gg, a, -13); pip(gg, b, 13); return gg; });
    return t => els.forEach((gg, i) => {
      const k = seg(t, .4 + i * 1.1, 1.1 + i * 1.1), out = seg(t, 8.3, 8.9);
      const x = 300 - i * 52, y = 120 + (i % 2 ? 0 : 0);
      set(gg, { opacity: k * (1 - out), transform: `translate(${x} ${lerp(y + 60, y, k)}) rotate(${(1 - k) * 25})` });
    });
  } };

/* المنقلة: sowing seeds one by one */
P['n026'] = { dur: 10, steps: ['صفين حفر، وفي كل حفرة حصوات أو بذور', 'تلم حفرة وتوزع حباتها واحدة واحدة في اللي بعدها', 'آخر حباية لو وقعت عند الخصم وكمّلت عدد معين تاخدها', 'اللي يجمع حبات أكتر في مخزنه يكسب'],
  build(g, h) {
    el(g, 'rect', { x: 30, y: 60, width: 300, height: 120, rx: 60, fill: 'none', stroke: INK, 'stroke-width': 2 });
    const pits = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = 70 + i * 44, y = r ? 150 : 90; el(g, 'circle', { cx: x, cy: y, r: 17, fill: 'none', stroke: INK, 'stroke-width': 1.3 }); pits.push([x, y]); }
    const order = [6, 7, 8, 9, 10, 11, 5, 4, 3, 2, 1, 0];
    const seeds = []; for (let k = 0; k < 4; k++) seeds.push(el(g, 'circle', { r: 5, fill: h, stroke: INK, 'stroke-width': 1 }));
    const still = []; order.slice(1).forEach((p, i) => { const [x, y] = pits[p]; for (let k = 0; k < 2; k++) still.push(el(g, 'circle', { cx: x - 5 + k * 10, cy: y + (k ? 4 : -4), r: 4.5, fill: MUTE })); });
    return t => {
      seeds.forEach((s, k) => {
        const a = 1.5 + k * 1.4, m = seg(t, a, a + 1), back = seg(t, 9.2, 9.8);
        const [x0, y0] = pits[order[0]], [x1, y1] = pits[order[k + 1]];
        const ox = [-6, 6, 0, -3][k], oy = [-5, -5, 6, 1][k];
        set(s, { cx: lerp(lerp(x0 + ox, x1 + 7, m), x0 + ox, back), cy: lerp(lerp(y0 + oy, y1 - 8, m), y0 + oy, back) - Math.sin(Math.PI * m) * 22 });
      });
    };
  } };

/* الطاب: four palm sticks thrown */
P['n025'] = { dur: 8, steps: ['أربع عصيان جريد، كل واحدة ليها وش وضهر', 'ترمي العصيان والوشوش اللي ظاهرة هي العدد', 'تحرك قطعتك على صفوف الحفر بالعدد ده', 'وتطارد قطع الخصم لحد ما تطلعها'],
  build(g, h) {
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) el(g, 'circle', { cx: 60 + i * 30, cy: 160 + r * 22, r: 6, fill: 'none', stroke: INK, 'stroke-width': 1.1 });
    const piece = el(g, 'circle', { cx: 60, cy: 182, r: 8, fill: h, stroke: INK, 'stroke-width': 1.5 });
    const sticks = [0, 1, 2, 3].map(k => { const s = el(g, 'g'); const r = el(s, 'rect', { x: -40, y: -5, width: 80, height: 10, rx: 5, stroke: INK, 'stroke-width': 1.5 }); return { s, r }; });
    const res = [1, 0, 1, 1];
    return t => {
      const fly = seg(t, .5, 2.4);
      sticks.forEach(({ s, r }, k) => {
        const x = lerp(180, 110 + k * 46, fly), y = lerp(150, 80, fly) - Math.sin(Math.PI * fly) * 60, rot = (1 - fly) * (300 + k * 80) + (k - 1.5) * 8;
        set(s, { transform: `translate(${x} ${y}) rotate(${90 + rot})` });
        const face = fly < 1 ? Math.floor(t * 9 + k) % 2 : res[k]; set(r, { fill: face ? h : PAPER });
      });
      const mv = seg(t, 3.4, 5.6), back = seg(t, 7.3, 7.9);
      set(piece, { cx: lerp(lerp(60, 150, mv), 60, back), cy: 182 - Math.sin(Math.PI * ((mv * 3) % 1)) * 10 * (mv > 0 && mv < 1 ? 1 : 0) });
    };
  } };

/* البلي: flick a marble to knock another out of the ring */
P['r0564'] = { dur: 7, steps: ['ترسم دايرة في التراب وتحط البلي جواها', 'تقعد برا الخط وتنشن بصباعك', 'البلية اللي تخرج من الدايرة بتبقى بتاعتك'],
  build(g, h) {
    el(g, 'ellipse', { cx: 200, cy: 120, rx: 95, ry: 62, fill: 'none', stroke: INK, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' });
    const others = [[190, 105], [225, 130], [170, 140], [215, 95]].map(([x, y], i) => el(g, 'circle', { cx: x, cy: y, r: 8, fill: ['#6a8fb5', '#d1a54a', '#8bb07a', '#c46d6d'][i], stroke: INK, 'stroke-width': 1.2 }));
    const shooter = el(g, 'circle', { cx: 50, cy: 160, r: 9, fill: h, stroke: INK, 'stroke-width': 1.5 });
    el(g, 'path', { d: 'M28 172 q10 -14 22 -8', fill: 'none', stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round' });
    return t => {
      const a = seg(t, 1, 2.2), b = seg(t, 2.2, 3.4), back = seg(t, 6.2, 6.8);
      set(shooter, { cx: lerp(lerp(50, 178, a), 50, back), cy: lerp(lerp(160, 132, a), 160, back) });
      set(others[2], { cx: lerp(lerp(170, 120, b), 170, back), cy: lerp(lerp(140, 200, b), 140, back) });
    };
  } };

/* الحجلة / أولى: throw the stone, hop on one foot */
P['r0562'] = { dur: 9, steps: ['مربعات بالطباشير متنمّرة على الأرض', 'ترمي الحجر في المربع اللي عليه الدور', 'تحجل على رجل واحدة من غير ما تدوس الخط ولا مربع الحجر', 'ترجع تلم الحجر وانت لسه على رجل واحدة'],
  build(g, h) {
    const cells = [[160, 200], [160, 170], [145, 140], [175, 140], [160, 110], [145, 80], [175, 80], [160, 50]];
    cells.forEach(([x, y], i) => { el(g, 'rect', { x: x - 15, y: y - 15, width: 30, height: 30, fill: 'none', stroke: INK, 'stroke-width': 1.4 }); el(g, 'text', { x, y: y + 5, 'text-anchor': 'middle', 'font-size': 11, fill: MUTE }).textContent = ar(i + 1); });
    const stone = el(g, 'rect', { width: 10, height: 8, rx: 3, fill: INK });
    const foot = el(g, 'ellipse', { rx: 6, ry: 9, fill: h });
    const trail = []; for (let k = 0; k < 6; k++) trail.push(el(g, 'ellipse', { rx: 5, ry: 8, fill: h, opacity: 0 }));
    const path = [[160, 228], [160, 200], [160, 170], [145, 140], [160, 110], [145, 80], [160, 50]];
    return t => {
      const th = seg(t, .4, 1.4); const sx = 250, sy = 210;
      set(stone, { x: lerp(sx, 170, th) - 5, y: lerp(sy, 140, th) - 4 - Math.sin(Math.PI * th) * 50 });
      const hp = seg(t, 2, 7.5) * (path.length - 1), i = Math.min(Math.floor(hp), path.length - 2), f = hp - i;
      const [x0, y0] = path[i], [x1, y1] = path[i + 1];
      set(foot, { cx: lerp(x0, x1, ease(f)), cy: lerp(y0, y1, ease(f)), ry: 9 + Math.sin(Math.PI * f) * 3 });
      trail.forEach((e, k) => { const [x, y] = path[k + 1]; set(e, { cx: x, cy: y, opacity: hp > k + 1 ? .22 * (1 - seg(t, 8.3, 8.9)) : 0 }); });
    };
  } };
P['r0573'] = P['r0562'];

/* نط الحبل: the rope turns, the jumper jumps on time */
P['r0563'] = { dur: 4, steps: ['اتنين ماسكين طرفين الحبل وبيلفّوه', 'اللي بتنط بتدخل وتنط كل ما الحبل يعدّي تحت رجليها', 'والكل بيعد في أغنية لحد ما حد يغلط'],
  build(g, h) {
    el(g, 'line', { x1: 20, y1: 200, x2: 340, y2: 200, stroke: INK, 'stroke-width': 1.5 });
    const turner = x => { el(g, 'circle', { cx: x, cy: 120, r: 10, fill: INK }); el(g, 'line', { x1: x, y1: 130, x2: x, y2: 175, stroke: INK, 'stroke-width': 5, 'stroke-linecap': 'round' }); el(g, 'line', { x1: x, y1: 175, x2: x - 8, y2: 199, stroke: INK, 'stroke-width': 4, 'stroke-linecap': 'round' }); el(g, 'line', { x1: x, y1: 175, x2: x + 8, y2: 199, stroke: INK, 'stroke-width': 4, 'stroke-linecap': 'round' }); };
    turner(60); turner(300);
    const rope = el(g, 'path', { fill: 'none', stroke: h, 'stroke-width': 3, 'stroke-linecap': 'round' });
    const j = el(g, 'g'); el(j, 'circle', { cx: 0, cy: -70, r: 10, fill: h }); el(j, 'line', { x1: 0, y1: -60, x2: 0, y2: -25, stroke: h, 'stroke-width': 5, 'stroke-linecap': 'round' });
    const l1 = el(j, 'line', { stroke: h, 'stroke-width': 4, 'stroke-linecap': 'round' }), l2 = el(j, 'line', { stroke: h, 'stroke-width': 4, 'stroke-linecap': 'round' });
    const cnt = el(g, 'text', { x: 180, y: 40, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: INK });
    return t => {
      const a = (t / 1) * Math.PI * 2, depth = Math.cos(a), lift = Math.sin(a);
      const midY = 150 - lift * 95;
      set(rope, { d: `M72 150 Q180 ${midY + (midY - 150) * .9} 288 150`, opacity: depth < 0 ? .45 : 1 });
      const hgt = Math.max(0, -Math.sin(a)) * 28; // jump when rope is low
      set(j, { transform: `translate(180 ${200 - hgt})` });
      set(l1, { x1: 0, y1: -25, x2: -7, y2: hgt > 4 ? -6 : 0 }); set(l2, { x1: 0, y1: -25, x2: 7, y2: hgt > 4 ? -6 : 0 });
      cnt.textContent = ar(1 + Math.floor(t) % 4);
    };
  } };

/* الطيارة الورق */
P['r0565'] = { dur: 6, steps: ['بوص خفيف على شكل صليب أو سداسي ومغطى بورق ملون', 'ديل طويل من ورق أو قماش بيوازنها', 'تجري بيها عكس الريح وتسيب الخيط شوية شوية'],
  build(g, h) {
    const str = el(g, 'path', { fill: 'none', stroke: INK, 'stroke-width': 1 });
    const k = el(g, 'g'); el(k, 'path', { d: 'M0 -34 L24 0 L0 34 L-24 0 Z', fill: h, stroke: INK, 'stroke-width': 1.5 }); el(k, 'line', { x1: 0, y1: -34, x2: 0, y2: 34, stroke: INK }); el(k, 'line', { x1: -24, y1: 0, x2: 24, y2: 0, stroke: INK });
    const tail = el(g, 'path', { fill: 'none', stroke: h, 'stroke-width': 2.5, 'stroke-linecap': 'round' });
    const bows = [0, 1, 2, 3].map(() => el(g, 'path', { fill: INK }));
    el(g, 'line', { x1: 20, y1: 220, x2: 120, y2: 220, stroke: INK, 'stroke-width': 1.5 });
    el(g, 'circle', { cx: 60, cy: 172, r: 8, fill: INK }); el(g, 'line', { x1: 60, y1: 180, x2: 60, y2: 205, stroke: INK, 'stroke-width': 4, 'stroke-linecap': 'round' });
    el(g, 'line', { x1: 60, y1: 205, x2: 52, y2: 220, stroke: INK, 'stroke-width': 3.5, 'stroke-linecap': 'round' }); el(g, 'line', { x1: 60, y1: 205, x2: 68, y2: 220, stroke: INK, 'stroke-width': 3.5, 'stroke-linecap': 'round' });
    el(g, 'line', { x1: 60, y1: 186, x2: 74, y2: 176, stroke: INK, 'stroke-width': 3, 'stroke-linecap': 'round' });
    return t => {
      const kx = 255 + Math.sin(t * 1.05) * 22, ky = 70 + Math.sin(t * 1.7) * 10, rot = Math.sin(t * 1.3) * 12;
      set(k, { transform: `translate(${kx} ${ky}) rotate(${rot})` });
      set(str, { d: `M74 176 Q${(74 + kx) / 2} ${(176 + ky) / 2 + 40} ${kx} ${ky + 10}` });
      let d = `M${kx} ${ky + 34}`, pts = [];
      for (let i = 1; i <= 8; i++) { const x = kx - i * 6 + Math.sin(t * 4 - i * .8) * 9, y = ky + 34 + i * 14; d += ` L${x} ${y}`; pts.push([x, y]); }
      set(tail, { d });
      bows.forEach((b, i) => { const [x, y] = pts[i * 2 + 1]; set(b, { d: `M${x - 6} ${y - 3} L${x} ${y} L${x - 6} ${y + 3} Z M${x + 6} ${y - 3} L${x} ${y} L${x + 6} ${y + 3} Z` }); });
    };
  } };

/* النحلة: thrown with the string, it spins and wobbles */
P['r0571'] = { dur: 6, steps: ['تلف الخيط على النحلة من تحت لفوق', 'ترميها وتشد الخيط مرة واحدة', 'تفضل تلف على سنّها وتتهز لحد ما تقع'],
  build(g, h) {
    el(g, 'ellipse', { cx: 180, cy: 200, rx: 120, ry: 12, fill: MUTE, opacity: .35 });
    const top = el(g, 'g'); const body = el(top, 'path', { d: 'M-26 -40 Q0 -58 26 -40 L4 -2 Q0 4 -4 -2 Z', fill: h, stroke: INK, 'stroke-width': 1.5 });
    const bands = [0, 1, 2].map(i => el(top, 'path', { fill: 'none', stroke: INK, 'stroke-width': 1.2 }));
    el(top, 'rect', { x: -3, y: -64, width: 6, height: 12, rx: 2, fill: INK });
    const string = el(g, 'path', { fill: 'none', stroke: INK, 'stroke-width': 1.2, 'stroke-dasharray': '3 3' });
    return t => {
      const th = seg(t, 0, .9), spin = t * 18, decay = seg(t, 4, 5.8);
      const wob = Math.sin(t * 6) * (4 + decay * 18), x = lerp(80, 180 + Math.sin(t * 1.2) * 20, th), y = lerp(120, 198, th);
      set(top, { transform: `translate(${x} ${y}) rotate(${wob + decay * 65})` });
      bands.forEach((b, i) => { const o = Math.sin(spin + i * 2.1) * 18; set(b, { d: `M${o - 8} ${-46 + i * 10} Q${o} ${-40 + i * 10} ${o + 8} ${-46 + i * 10}`, opacity: Math.cos(spin + i * 2.1) > 0 ? 1 : .2 }); });
      set(string, { d: `M40 100 Q${lerp(60, 120, th)} ${lerp(110, 150, th)} ${x - 10} ${y - 40}`, opacity: 1 - seg(t, 1, 1.6) });
    };
  } };

/* الطوق: a hoop rolled with a stick */
P['r0570'] = { dur: 6, steps: ['طوق حديد أو عجلة قديمة', 'تزقه بسلك معكوف أو عصاية وانت بتجري وراه', 'المهارة إنه يفضل واقف ومايقعش'],
  build(g, h) {
    el(g, 'line', { x1: 0, y1: 200, x2: 360, y2: 200, stroke: INK, 'stroke-width': 1.5 });
    const hoop = el(g, 'g'); el(hoop, 'circle', { r: 36, fill: 'none', stroke: h, 'stroke-width': 5 }); const sp = el(hoop, 'line', { x1: -36, y1: 0, x2: 36, y2: 0, stroke: h, 'stroke-width': 1.5, opacity: .5 });
    const stick = el(g, 'path', { fill: 'none', stroke: INK, 'stroke-width': 2.5, 'stroke-linecap': 'round' });
    return t => {
      const x = -40 + ((t / 6) * 440);
      set(hoop, { transform: `translate(${x} 164) rotate(${x * 1.6})` });
      set(stick, { d: `M${x - 85} 120 L${x - 34} 168 l4 -6` });
    };
  } };

/* شد الحبل */
P['n028'] = { dur: 7, steps: ['فريقين على طرفين حبل وفي النص علامة', 'كل فريق بيشد ناحيته', 'الفريق اللي يعدّي العلامة ناحيته خط النص يكسب'],
  build(g, h) {
    el(g, 'line', { x1: 180, y1: 60, x2: 180, y2: 190, stroke: INK, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' });
    const grp = el(g, 'g');
    el(grp, 'line', { x1: 30, y1: 125, x2: 330, y2: 125, stroke: INK, 'stroke-width': 3 });
    el(grp, 'rect', { x: 175, y: 112, width: 10, height: 26, fill: h });
    [50, 85, 120].forEach(x => person(grp, x, 125, INK, 10)); [240, 275, 310].forEach(x => person(grp, x, 125, h, 10));
    return t => { const k = Math.sin(t * 2.2) * 8 * (1 - seg(t, 4, 5)) + seg(t, 4, 5.6) * 46 * (1 - seg(t, 6.4, 6.9)); set(grp, { transform: `translate(${k} 0)` }); };
  } };

/* السبع طوبات */
P['r0572'] = { dur: 9, steps: ['سبع طوبات أو حجارة فوق بعض', 'الفريق الأول يرمي الكورة ويوقعها', 'يحاول يبنيها تاني قبل ما الفريق التاني يحدفه بالكورة'],
  build(g, h) {
    el(g, 'line', { x1: 0, y1: 200, x2: 360, y2: 200, stroke: INK, 'stroke-width': 1.5 });
    const st = []; for (let i = 0; i < 7; i++) st.push(el(g, 'rect', { width: 34 - i * 2.5, height: 13, rx: 3, fill: i % 2 ? h : PAPER, stroke: INK, 'stroke-width': 1.4 }));
    const ball = el(g, 'circle', { r: 9, fill: INK });
    const scat = [[-70, 0], [-40, 0], [50, 0], [80, 0], [-20, 0], [30, 0], [110, 0]];
    return t => {
      const hit = seg(t, .6, 1.6), fall = seg(t, 1.6, 2.6), build = seg(t, 4.5, 7.5), done = seg(t, 8.4, 8.9);
      set(ball, { cx: lerp(20, 200, hit) + fall * 120, cy: lerp(110, 150, hit) - Math.sin(Math.PI * hit) * 30 + fall * 40, opacity: 1 - done });
      st.forEach((r, i) => {
        const w = 34 - i * 2.5, sx = 200 - w / 2, sy = 187 - i * 13;
        const rb = ease(build * 7 - i), dx = scat[i][0], dy = 187 - sy;
        const f = fall * (1 - rb);
        set(r, { x: sx + dx * f, y: sy + dy * f, transform: `rotate(${f * (i % 2 ? 40 : -30)} ${sx + w / 2 + dx * f} ${sy + 6 + dy * f})` });
      });
    };
  } };

/* الاستغماية */
P['r0561'] = { dur: 9, steps: ['واحد يغمّض عينه عند الحيطة ويعد', 'الباقيين يستخبوا ورا أي حاجة', 'يدوّر عليهم، وأول واحد يتمسك عليه الدور'],
  build(g, h) {
    el(g, 'rect', { x: 20, y: 40, width: 14, height: 160, fill: MUTE });
    const seeker = person(g, 56, 120, h, 11);
    const hides = [[180, 70], [260, 160], [300, 80]];
    hides.forEach(([x, y]) => el(g, 'rect', { x: x - 22, y: y - 22, width: 44, height: 44, rx: 8, fill: 'none', stroke: INK, 'stroke-width': 1.5 }));
    const kids = hides.map(([x, y]) => person(g, 90, 120, INK, 8));
    const cnt = el(g, 'text', { x: 70, y: 70, 'font-size': 18, 'font-weight': 700, fill: INK });
    return t => {
      cnt.textContent = t < 3.2 ? ar(1 + Math.floor(t * 3)) : '';
      kids.forEach((k, i) => { const m = seg(t, .4 + i * .3, 2.4 + i * .3), [x, y] = hides[i]; const tx = lerp(90, x + 30, m), ty = lerp(120, y, m); const found = i === 1 ? seg(t, 6.2, 6.8) : 0; set(k, { transform: `translate(${tx - found * 30} ${ty})` }); });
      const s = seg(t, 3.6, 6), back = seg(t, 8.2, 8.9); set(seeker, { transform: `translate(${lerp(lerp(56, 220, s), 56, back)} ${lerp(lerp(120, 160, s), 120, back)})` });
    };
  } };

/* التحطيب: two players circle, sticks meet */
P['u02'] = { dur: 8, steps: ['اتنين قصاد بعض بالنبوت على صوت المزمار', 'بيلفوا في دايرة ويقرأوا حركة بعض', 'الضربة بتتصد بالعصاية، واللمس من غير أذى', 'شرف اللعبة في احترام الخصم'],
  build(g, h) {
    el(g, 'circle', { cx: 180, cy: 120, r: 82, fill: 'none', stroke: MUTE, 'stroke-width': 1.2, 'stroke-dasharray': '4 5' });
    const a = person(g, 0, 0, INK, 11), b = person(g, 0, 0, h, 11);
    const sa = el(g, 'line', { stroke: INK, 'stroke-width': 4, 'stroke-linecap': 'round' }), sb = el(g, 'line', { stroke: h, 'stroke-width': 4, 'stroke-linecap': 'round' });
    const spark = el(g, 'circle', { r: 0, fill: 'none', stroke: INK, 'stroke-width': 1.5 });
    return t => {
      const ang = t * .8, R = 56 - Math.max(0, Math.sin(t * 1.6)) * 22;
      const ax = 180 + Math.cos(ang) * R, ay = 120 + Math.sin(ang) * R, bx = 180 - Math.cos(ang) * R, by = 120 - Math.sin(ang) * R;
      set(a, { transform: `translate(${ax} ${ay})` }); set(b, { transform: `translate(${bx} ${by})` });
      const clash = Math.max(0, Math.sin(t * 1.6)) ** 6, mx = 180, my = 120;
      const ta = [lerp(ax + (by - ay) * .35, mx, clash), lerp(ay - (bx - ax) * .35, my, clash)], tb = [lerp(bx - (by - ay) * .35, mx, clash), lerp(by + (bx - ax) * .35, my, clash)];
      set(sa, { x1: ax, y1: ay, x2: ta[0], y2: ta[1] }); set(sb, { x1: bx, y1: by, x2: tb[0], y2: tb[1] });
      set(spark, { cx: mx, cy: my, r: clash > .5 ? 10 + (1 - clash) * 30 : 0, opacity: clash });
    };
  } };

/* التنورة: layered skirt spinning */
P['r0535'] = { dur: 6, steps: ['الراقص بيلف حوالين نفسه في اتجاه واحد', 'التنورة الملونة بتترفع مع اللف وتعمل دواير', 'بيرفع طبقات منها ويحركها فوق راسه'],
  build(g, h) {
    const cols = [h, '#d1a54a', '#2f4a8a', '#1f7a6c', '#b4532a'];
    const layers = cols.map((c, i) => el(g, 'ellipse', { cx: 180, fill: c, stroke: INK, 'stroke-width': 1, opacity: .92 }));
    const body = el(g, 'g'); el(body, 'rect', { x: -9, y: -80, width: 18, height: 60, rx: 8, fill: INK }); el(body, 'circle', { cx: 0, cy: -92, r: 11, fill: INK });
    const arms = el(g, 'path', { fill: 'none', stroke: INK, 'stroke-width': 4, 'stroke-linecap': 'round' });
    return t => {
      const lift = seg(t, 0, 2) * (1 - seg(t, 5.3, 6));
      layers.forEach((l, i) => { const k = (layers.length - i) ; set(l, { cy: 175 - i * 8 - lift * i * 10, rx: 28 + k * 14 * (.4 + lift * .6) + Math.sin(t * 9 + i) * 3, ry: 8 + k * 2 + lift * 6 }); });
      set(body, { transform: `translate(180 ${160 - lift * 6})` });
      const s = Math.sin(t * 9); set(arms, { d: `M${180 - 30 - s * 6} ${100 - lift * 30} L180 ${100} L${180 + 30 + s * 6} ${100 - lift * 30}` });
    };
  } };

/* الكراسي الموسيقية */
P['n032'] = { dur: 8, steps: ['كراسي في دايرة أقل من عدد اللاعبين بكرسي', 'الكل بيلف حواليها والمزيكا شغالة', 'أول ما المزيكا تقف كل واحد يقعد، واللي يفضل واقف يخرج'],
  build(g, h) {
    const N = 4; const ch = [];
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2 + Math.PI / 4, x = 180 + Math.cos(a) * 40, y = 120 + Math.sin(a) * 40; ch.push([x, y]); el(g, 'rect', { x: x - 11, y: y - 11, width: 22, height: 22, rx: 3, fill: PAPER, stroke: INK, 'stroke-width': 1.5 }); }
    const ps = []; for (let i = 0; i < N + 1; i++) ps.push(person(g, 0, 0, i === N ? h : INK, 9));
    const note = el(g, 'text', { x: 300, y: 50, 'font-size': 26, fill: INK }); note.textContent = '♪';
    return t => {
      const stop = seg(t, 4, 4.8), out = seg(t, 5.5, 6.5), reset = seg(t, 7.4, 8);
      set(note, { opacity: t < 4 || t > 7.4 ? .5 + .5 * Math.sin(t * 8) : 0 });
      ps.forEach((p, i) => {
        const a = (i / (N + 1)) * Math.PI * 2 + Math.min(t, 4) * 1.1;
        let x = 180 + Math.cos(a) * 85, y = 120 + Math.sin(a) * 85;
        if (i < N) { const [cx, cy] = ch[i]; x = lerp(x, cx, stop * (1 - reset)); y = lerp(y, cy, stop * (1 - reset)); }
        else { x = lerp(x, 330, out * (1 - reset)); y = lerp(y, 210, out * (1 - reset)); }
        set(p, { transform: `translate(${x} ${y})` });
      });
    };
  } };

/* الساقية: the buffalo walks the circle, the wheel lifts water */
P['r0514'] = { dur: 8, steps: ['جاموسة أو بقرة معصوبة العينين بتلف في دايرة', 'الترس الأفقي بيلف الترس الرأسي', 'القواديس على العجلة بتغرف المية وتصبها في المجرى'],
  build(g, h) {
    el(g, 'ellipse', { cx: 120, cy: 120, rx: 80, ry: 80, fill: 'none', stroke: MUTE, 'stroke-dasharray': '4 5' });
    const arm = el(g, 'line', { stroke: INK, 'stroke-width': 3 });
    const ox = person(g, 0, 0, INK, 13);
    el(g, 'circle', { cx: 120, cy: 120, r: 14, fill: 'none', stroke: INK, 'stroke-width': 2 });
    const wheel = el(g, 'g'); el(wheel, 'circle', { r: 46, fill: 'none', stroke: INK, 'stroke-width': 2 });
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; el(wheel, 'rect', { x: Math.cos(a) * 46 - 5, y: Math.sin(a) * 46 - 5, width: 10, height: 10, rx: 2, fill: h, stroke: INK }); }
    el(g, 'rect', { x: 250, y: 190, width: 90, height: 30, fill: '#9ec3d6', opacity: .5 });
    el(g, 'path', { d: 'M296 98 h56', stroke: '#6a9fb8', 'stroke-width': 6, 'stroke-linecap': 'round' });
    const drops = [0, 1, 2].map(() => el(g, 'circle', { r: 3, fill: '#6a9fb8' }));
    return t => {
      const a = t / 8 * Math.PI * 2, x = 120 + Math.cos(a) * 80, y = 120 + Math.sin(a) * 80;
      set(ox, { transform: `translate(${x} ${y})` }); set(arm, { x1: 120, y1: 120, x2: x, y2: y });
      set(wheel, { transform: `translate(290 150) rotate(${-t * 45})` });
      drops.forEach((d, i) => { const k = ((t * 1.5 + i / 3) % 1); set(d, { cx: 300 + k * 50, cy: 95, opacity: 1 - k }); });
    };
  } };

/* الشادوف */
P['r0515'] = { dur: 6, steps: ['عمود بيرتكز عليه دراع طويل', 'في طرف الدراع دلو، وفي الطرف التاني تقل من الطين', 'الفلاح ينزّل الدلو للترعة، والتقل يرفعه لوحده'],
  build(g, h) {
    el(g, 'rect', { x: 20, y: 175, width: 150, height: 45, fill: '#9ec3d6', opacity: .5 });
    el(g, 'line', { x1: 210, y1: 210, x2: 210, y2: 95, stroke: INK, 'stroke-width': 5 });
    el(g, 'line', { x1: 0, y1: 175, x2: 360, y2: 175, stroke: INK, 'stroke-width': 1 });
    const beam = el(g, 'g'); el(beam, 'line', { x1: -120, y1: 0, x2: 70, y2: 0, stroke: INK, 'stroke-width': 4, 'stroke-linecap': 'round' }); el(beam, 'circle', { cx: 70, cy: 0, r: 15, fill: '#8a6a4a', stroke: INK });
    const rope = el(g, 'line', { stroke: INK, 'stroke-width': 1.2 }); const bucket = el(g, 'path', { fill: h, stroke: INK, 'stroke-width': 1.5 });
    return t => {
      const k = (1 - Math.cos(t / 6 * Math.PI * 2)) / 2, ang = lerp(-28, 22, k);
      set(beam, { transform: `translate(210 95) rotate(${ang})` });
      const r = ang * Math.PI / 180, ex = 210 - 120 * Math.cos(r), ey = 95 - 120 * Math.sin(r);
      set(rope, { x1: ex, y1: ey, x2: ex, y2: ey + 50 }); set(bucket, { d: `M${ex - 12} ${ey + 50} h24 l-4 20 h-16 z` });
    };
  } };


/* الفخراني: the wheel turns, the clay rises into a qulla */
P['r0637'] = { dur: 8, steps: ['الطين بيتعجن ويتحط في نص الدولاب', 'الفخراني بيلف الدولاب برجله', 'إيديه بتفتح الطين وترفعه لحد ما ياخد شكله', 'القلة بتنشف في الشمس وبعدين تدخل الفرن'],
  build(g, h) {
    el(g, 'ellipse', { cx: 180, cy: 200, rx: 70, ry: 12, fill: MUTE, opacity: .5 });
    const wheel = el(g, 'ellipse', { cx: 180, cy: 186, rx: 62, ry: 10, fill: PAPER, stroke: INK, 'stroke-width': 1.5 });
    const marks = [0, 1, 2, 3].map(() => el(g, 'line', { stroke: INK, 'stroke-width': 1.2 }));
    const pot = el(g, 'path', { fill: h, stroke: INK, 'stroke-width': 1.5 });
    const rings = [0, 1, 2].map(() => el(g, 'path', { fill: 'none', stroke: INK, 'stroke-width': .8, opacity: .5 }));
    const hl = el(g, 'path', { fill: 'none', stroke: INK, 'stroke-width': 5, 'stroke-linecap': 'round' }), hr = el(g, 'path', { fill: 'none', stroke: INK, 'stroke-width': 5, 'stroke-linecap': 'round' });
    return t => {
      const k = seg(t, .8, 6.2), back = seg(t, 7.4, 8);
      const H = lerp(26, 120, k) * (1 - back) + 26 * back, neck = lerp(30, 9, k), belly = lerp(34, 40, k);
      const top = 182 - H;
      set(pot, { d: `M${180 - 34} 182 C${180 - belly - 10} ${182 - H * .5} ${180 - neck - 6} ${top + H * .25} ${180 - neck} ${top} L${180 + neck} ${top} C${180 + neck + 6} ${top + H * .25} ${180 + belly + 10} ${182 - H * .5} ${180 + 34} 182 Z` });
      rings.forEach((r, i) => { const y = 182 - H * (.25 + i * .22) + ((t * 30) % 8); set(r, { d: `M${180 - 30} ${y} Q180 ${y + 5} ${180 + 30} ${y}` }); });
      marks.forEach((m, i) => { const a = t * 6 + i * Math.PI / 2, x = 180 + Math.cos(a) * 55, y = 186 + Math.sin(a) * 8; set(m, { x1: x, y1: y - 2, x2: x, y2: y + 2, opacity: Math.sin(a) > 0 ? 1 : .2 }); });
      const hy = top + H * .35 + Math.sin(t * 2) * 6; set(hl, { d: `M${180 - 95} ${hy + 40} Q${180 - 70} ${hy} ${180 - belly - 4} ${hy + 6}` }); set(hr, { d: `M${180 + 95} ${hy + 40} Q${180 + 70} ${hy} ${180 + belly + 4} ${hy + 6}` });
    };
  } };

/* النول: the shuttle crosses, the cloth grows */
P['u04'] = { dur: 6, steps: ['خيوط السدى مشدودة بالطول على النول', 'النساج بيرفع نص الخيوط بالدوّاسة', 'المكوك بيعدّي بخيط اللحمة بالعرض', 'المشط بيدق الخيط مكانه، وصف ورا صف القماش بيطول'],
  build(g, h) {
    for (let i = 0; i < 15; i++) el(g, 'line', { x1: 80 + i * 14, y1: 30, x2: 80 + i * 14, y2: 210, stroke: INK, 'stroke-width': .9 });
    el(g, 'rect', { x: 70, y: 22, width: 220, height: 8, fill: INK }); el(g, 'rect', { x: 70, y: 210, width: 220, height: 8, fill: INK });
    const rows = []; for (let r = 0; r < 12; r++) rows.push(el(g, 'rect', { x: 74, width: 212, height: 7, fill: r % 4 < 2 ? h : '#d1a54a', opacity: 0 }));
    const beat = el(g, 'rect', { x: 66, width: 228, height: 5, rx: 2, fill: '#8a6a4a' });
    const shuttle = el(g, 'path', { fill: '#8a6a4a', stroke: INK, 'stroke-width': 1 });
    return t => {
      const pass = (t % 1.5) / 1.5, n = Math.floor(t / 1.5) + 8 * 0, row = Math.floor(t / 1.5);
      rows.forEach((r, i) => { const vis = i < 6 + row; set(r, { y: 202 - i * 8, opacity: vis ? 1 : 0 }); });
      const y = 202 - (6 + row) * 8 + 3, dir = row % 2 ? -1 : 1, x = dir > 0 ? lerp(40, 320, ease(pass)) : lerp(320, 40, ease(pass));
      set(shuttle, { d: `M${x - 24} ${y} Q${x} ${y - 8} ${x + 24} ${y} Q${x} ${y + 8} ${x - 24} ${y} Z` });
      set(beat, { y: y - 14 + Math.max(0, Math.sin(pass * Math.PI * 2 - 1)) * 10 });
    };
  } };

/* الكنافة البلدي: threads poured on the hot round tray */
P['r0642'] = { dur: 7, steps: ['عجينة سايلة في كوز مخرّم', 'الصنايعي بيلف الكوز فوق صينية نحاس سخنة', 'الخيوط بتستوي في ثواني ويلمّها بإيده'],
  build(g, h) {
    el(g, 'ellipse', { cx: 180, cy: 160, rx: 130, ry: 44, fill: '#c9a46a', stroke: INK, 'stroke-width': 2 });
    el(g, 'ellipse', { cx: 180, cy: 160, rx: 118, ry: 38, fill: 'none', stroke: INK, 'stroke-width': .8, opacity: .4 });
    const trail = el(g, 'path', { fill: 'none', stroke: '#f3e3c3', 'stroke-width': 7, 'stroke-linecap': 'round', opacity: .95 });
    const cup = el(g, 'g'); el(cup, 'path', { d: 'M-16 -30 L16 -30 L10 0 L-10 0 Z', fill: h, stroke: INK, 'stroke-width': 1.5 });
    const strands = [0, 1, 2, 3].map(i => el(g, 'line', { stroke: '#f3e3c3', 'stroke-width': 1.5 }));
    return t => {
      const k = seg(t, .3, 5.8), clear = seg(t, 6.3, 6.9), pts = [];
      for (let i = 0; i <= 80 * k; i++) { const a = i / 80 * Math.PI * 2 * 3.2, r = 1 - i / 80 * .85; pts.push([180 + Math.cos(a) * 110 * r, 160 + Math.sin(a) * 36 * r]); }
      set(trail, { d: pts.length ? 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L') : '', opacity: 1 - clear });
      const [cx, cy] = pts.length ? pts[pts.length - 1] : [290, 160];
      set(cup, { transform: `translate(${cx} ${cy - 70})` });
      strands.forEach((s, i) => set(s, { x1: cx - 6 + i * 4, y1: cy - 70, x2: cx - 6 + i * 4, y2: cy, opacity: k > 0 && k < 1 ? 1 : 0 }));
    };
  } };

/* الطرق على النحاس */
P['r0921'] = { dur: 4, steps: ['الصينية متثبتة على قالب من الزفت', 'النقاش بيرسم الزخرفة', 'وبالقلم والشاكوش بيطرقها نقطة نقطة'],
  build(g, h) {
    el(g, 'circle', { cx: 170, cy: 130, r: 86, fill: '#d9a066', stroke: INK, 'stroke-width': 2 });
    el(g, 'circle', { cx: 170, cy: 130, r: 70, fill: 'none', stroke: INK, 'stroke-width': .8, opacity: .5 });
    const dots = []; for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; dots.push(el(g, 'circle', { cx: 170 + Math.cos(a) * 58, cy: 130 + Math.sin(a) * 58, r: 2.2, fill: INK, opacity: 0 })); }
    const star = el(g, 'path', { fill: 'none', stroke: INK, 'stroke-width': 1.2 });
    let d = ''; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, b = a + Math.PI / 8; d += `${i ? 'L' : 'M'}${170 + Math.cos(a) * 40} ${130 + Math.sin(a) * 40} L${170 + Math.cos(b) * 18} ${130 + Math.sin(b) * 18} `; } set(star, { d: d + 'Z' });
    const chisel = el(g, 'line', { stroke: INK, 'stroke-width': 4, 'stroke-linecap': 'round' });
    const ham = el(g, 'g'); el(ham, 'rect', { x: -14, y: -8, width: 28, height: 16, rx: 3, fill: h, stroke: INK }); el(ham, 'line', { x1: 0, y1: 8, x2: 30, y2: 60, stroke: '#8a6a4a', 'stroke-width': 5, 'stroke-linecap': 'round' });
    return t => {
      const n = Math.floor(t / 4 * 36), a = n / 36 * Math.PI * 2, x = 170 + Math.cos(a) * 58, y = 130 + Math.sin(a) * 58;
      dots.forEach((e, i) => set(e, { opacity: i <= n ? 1 : 0 }));
      set(chisel, { x1: x, y1: y, x2: x + 18, y2: y - 34 });
      const hit = Math.abs(Math.sin(t * Math.PI * 9 / 1)) ; set(ham, { transform: `translate(${x + 22} ${y - 44 - hit * 16}) rotate(${-20 + hit * 14})` });
    };
  } };

/* الخيامية */
P['r0586'] = { dur: 7, steps: ['قماشة الخلفية مشدودة، والزخرفة مرسومة عليها', 'قطع قماش ملونة بتتقص على شكل الرسمة', 'الإبرة بتثني حرف القطعة لجوه وتخيطها بغرزة صغيرة مخفية'],
  build(g, h) {
    el(g, 'rect', { x: 60, y: 30, width: 240, height: 180, fill: '#efe4cf', stroke: INK, 'stroke-width': 1.5 });
    const petal = []; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; petal.push(el(g, 'path', { d: `M180 120 Q${180 + Math.cos(a - .35) * 70} ${120 + Math.sin(a - .35) * 70} ${180 + Math.cos(a) * 78} ${120 + Math.sin(a) * 78} Q${180 + Math.cos(a + .35) * 70} ${120 + Math.sin(a + .35) * 70} 180 120`, fill: i % 2 ? h : '#2f4a8a', stroke: INK, 'stroke-width': 1, opacity: 0 })); }
    el(g, 'circle', { cx: 180, cy: 120, r: 12, fill: '#d1a54a', stroke: INK });
    const needle = el(g, 'line', { stroke: INK, 'stroke-width': 1.6 }), thread = el(g, 'path', { fill: 'none', stroke: INK, 'stroke-width': .8, 'stroke-dasharray': '2 3' });
    return t => {
      const k = seg(t, .3, 6.2) * 8, clear = seg(t, 6.5, 7);
      petal.forEach((p, i) => set(p, { opacity: Math.min(1, Math.max(0, k - i)) * (1 - clear) }));
      const i = Math.min(7, Math.floor(k)), a = i / 8 * Math.PI * 2 + (k % 1) * .5, x = 180 + Math.cos(a) * 70, y = 120 + Math.sin(a) * 70;
      const bob = Math.sin(t * 14) * 6; set(needle, { x1: x, y1: y + bob, x2: x + 22, y2: y - 30 + bob }); set(thread, { d: `M${x + 22} ${y - 30 + bob} Q${x + 60} ${y - 70} ${x + 80} ${y - 20}` });
    };
  } };
P['n009'] = P['n009'] || null;

for (const k in P) if (!P[k]) delete P[k];
function mount(box, id, hue, mini) {
  const p = P[id]; if (!p) return false;
  box.innerHTML = '';
  const svg = el(box, 'svg', { viewBox: '0 0 360 240', class: 'plate-svg', role: 'img' });
  const g = el(svg, 'g'); const upd = p.build(g, hue);
  const ol = document.createElement('ol'); ol.className = 'plate-steps'; if (!mini) { p.steps.forEach(s => { const li = document.createElement('li'); li.textContent = s; ol.appendChild(li); }); box.appendChild(ol); }
  const lis = [...ol.children]; let t0 = performance.now(), raf, vis = true;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frame = now => {
    const t = ((now - t0) / 1000) % p.dur; upd(t);
    const k = Math.min(lis.length - 1, Math.floor(t / p.dur * lis.length)); lis.forEach((li, i) => li.classList.toggle('on', i === k));
    if (vis && box.isConnected) raf = requestAnimationFrame(frame);
  };
  if (reduce) { upd(p.dur * .45); lis.forEach(li => li.classList.add('on')); return true; }
  const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; cancelAnimationFrame(raf); if (vis) raf = requestAnimationFrame(frame); });
  io.observe(box);
  return true;
}
window.PLATES = { has: id => !!P[id], mount, P, el };
})();

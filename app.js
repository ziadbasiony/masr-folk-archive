(() => {
'use strict';
/* ===== data & helpers ===== */
const CATS = {
  lit:     {n:'الأدب الشعبي', c:'#1f7a6c', d:'السير والحكايات والمواويل والأغاني، ومعاها أمثال الناس وألغازهم.'},
  customs: {n:'العادات والتقاليد', c:'#9a7b0e', d:'الميلاد والزواج والموت، المواسم والموالد، وشغل الناس وعلاقاتهم.'},
  beliefs: {n:'المعتقدات والمعارف', c:'#2f4a8a', d:'الأولياء والتمائم والطب الشعبي والنوات وأماكن البركة.'},
  mat:     {n:'الثقافة المادية', c:'#b4532a', d:'حرف ونسيج وفخار، أكل وأزياء وحلي، عمارة وأدوات البيت والغيط.'},
  arts:    {n:'الفنون الشعبية', c:'#c2185b', d:'آلات ورقص وفرجة وألعاب وفن الشارع.'}
};
const ORDER = ['arts', 'mat', 'customs', 'beliefs', 'lit'];
const GOV = [['القاهرة',30.04,31.24],['الجيزة',30.01,31.21],['القليوبية',30.46,31.18],['الإسكندرية',31.2,29.92],['البحيرة',31.04,30.47],['مطروح',31.35,27.24],['سيوة',29.2,25.52],['كفر الشيخ',31.11,30.94],['الغربية',30.79,31.0],['المنوفية',30.56,31.01],['الدقهلية',31.04,31.38],['دمياط',31.42,31.81],['الشرقية',30.59,31.5],['بورسعيد',31.26,32.3],['الإسماعيلية',30.6,32.27],['السويس',29.97,32.53],['شمال سيناء',31.13,33.8],['جنوب سيناء',28.24,33.62],['الفيوم',29.31,30.84],['بني سويف',29.07,31.1],['المنيا',28.11,30.74],['أسيوط',27.18,31.18],['الوادي الجديد',25.44,30.55],['سوهاج',26.56,31.69],['قنا',26.16,32.73],['الأقصر',25.69,32.64],['أسوان',24.09,32.9],['البحر الأحمر',27.26,33.81]];
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = n => Number(n).toLocaleString('ar-EG');
const norm = s => String(s || '').replace(/[ً-ْـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').toLowerCase();
const words = s => norm(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(w => w.length > 3 ? w.replace(/^(وال|بال|فال|كال|لل|ال)/, '') : w);
const day = Math.floor(Date.now() / 864e5);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let DATA = [], BY = {}, MEDIA = {}, SAY = [], WIKI = {}, STORY = {};
const hasStory = id => !!(window.PLATES && PLATES.has(id));
const pics = it => MEDIA[it.id] || [];
const th = x => x ? (x.t || x.f) : '';
const col = it => (CATS[it.c] || CATS.arts).c;
const inCat = k => DATA.filter(i => i.c === k);
const subsOf = k => { const m = new Map(); inCat(k).forEach(i => m.set(i.s, (m.get(i.s) || 0) + 1)); return [...m].sort((a, b) => b[1] - a[1]); };
const score = it => pics(it).length + (it.w ? 3 : 0) + (it.un ? 4 : 0) + (WIKI[it.id] ? 1 : 0) + (hasStory(it.id) ? 3 : 0);
const rank = (a, b) => score(b) - score(a);
const pick = (arr, n, seed = day) => { const a = arr.slice(); let s = seed * 9301 + 49297; for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor(s / 233280 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
const ICON = {
  back: '<svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg>',
  out: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  shuffle: '<svg viewBox="0 0 24 24"><path d="M4 7h3c5 0 5 10 10 10h3M17 14l3 3-3 3M4 17h3c1.6 0 2.7-1 3.6-2.4M13.4 9.4C14.3 8 15.4 7 17 7h3M17 4l3 3-3 3"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>'
};
function setTab(t) { $$('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.t === t)); }
const LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="6" r="4" fill="#1d1a17"/><path d="M16 10v8M16 18l-9 6M16 18l9 6M16 18v7" stroke="#1d1a17" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="7" cy="26" r="3" fill="#c2185b"/><circle cx="16" cy="27" r="3" fill="#b4532a"/><circle cx="25" cy="26" r="3" fill="#1f7a6c"/></svg>';
const topbar = (back) => `<header class="top">${back ? `<a class="backbtn" href="${back}" aria-label="رجوع">${ICON.back}</a>` : `<a class="mark" href="#/">${LOGO}الأرشيف الحي</a>`}<a class="topsearch" href="#/s" aria-label="بحث"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg></a></header>`;
const img = (x, cls = '', alt = '') => x ? `<img class="${cls}" src="${esc(th(x))}" ${x.t ? `data-full="${esc(x.f)}"` : ''} alt="${esc(alt)}" loading="lazy" decoding="async" onload="this.classList.add('ok')">` : '';

/* ===== small views ===== */
const tile = (it, i = 0, big = false) => `<a class="tile${big ? ' big' : ''}" href="#/i/${it.id}" data-vt="${it.id}" style="--i:${i % 12};--c:${col(it)}">${img(pics(it)[0], '', it.t)}<b>${esc(it.t)}</b>${hasStory(it.id) ? `<i class="anim" title="فيه رسم بيشرح">${ICON.play}</i>` : ''}</a>`;
const grid = (items, cls = '') => `<div class="mosaic ${cls}">${items.map((it, i) => tile(it, i, i % 9 === 0)).join('')}</div>`;
const sayCard = (s, i = 0) => s.k === 'لغز'
  ? `<button class="say riddle" style="--i:${i % 8}" onclick="this.classList.toggle('open')"><span class="k">لغز</span><q>${esc(s.t)}</q><em>${esc((s.d.match(/والحل (?:هو )?(.+?)\.?$/) || [, 'اضغط تاني'])[1])}</em><small>اضغط تعرف الحل</small></button>`
  : `<figure class="say${s.k === 'نداء' ? ' call' : ''}" style="--i:${i % 8}"><span class="k">${esc(s.k)}${s.g && s.g !== 'عموم مصر' ? ' من ' + esc(s.g) : ''}</span><q>${esc(s.t)}</q><figcaption>${esc(s.d)}</figcaption></figure>`;
const sayRow = (list, title, more) => list.length ? `<section class="sec"><div class="sech"><h2>${title}</h2>${more ? `<a href="${more}">الكل</a>` : ''}</div><div class="sayrow">${list.map(sayCard).join('')}</div></section>` : '';

/* ===== motion: route transitions ===== */
let lastVT = null;
function go(render) {
  if (!document.startViewTransition || reduce) { render(); return; }
  document.startViewTransition(() => { render(); });
}
document.addEventListener('click', e => {
  const a = e.target.closest('[data-vt]'); if (!a) return;
  $$('[style*="view-transition-name"]').forEach(x => x.style.viewTransitionName = '');
  const im = a.querySelector('img'); if (im) im.style.viewTransitionName = 'hero';
  lastVT = a.dataset.vt;
}, true);

/* swap thumbnails for full images once visible */
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const im = e.target; io.unobserve(im); if (im.dataset.full) { const f = new Image(); f.onload = () => { im.src = im.dataset.full; }; f.src = im.dataset.full; } }), { rootMargin: '200px' });
const reveal = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); } }), { threshold: .12 });
function after() {
  $$('img[data-full].hi').forEach(im => io.observe(im));
  $$('.rv').forEach(el => reveal.observe(el));
}

/* ===== home: the tree ===== */
const T = { cat: null, sub: null };
function wire(level, from, kids) {
  if (!level || !from) return;
  const box = level.getBoundingClientRect(), f = from.getBoundingClientRect();
  const x0 = f.left + f.width / 2 - box.left, y0 = f.bottom - box.top + 2;
  const paths = kids.map(k => { const r = k.getBoundingClientRect(); const x1 = r.left + r.width / 2 - box.left, y1 = r.top - box.top - 3, my = (y0 + y1) / 2; return `M${x0} ${y0} C${x0} ${my} ${x1} ${my} ${x1} ${y1}`; });
  const svg = level.querySelector('.wires');
  svg.innerHTML = paths.map((d, i) => `<path d="${d}" style="animation-delay:${i * 35}ms"/>`).join('');
  svg.querySelectorAll('path').forEach(p => p.style.setProperty('--len', Math.ceil(p.getTotalLength())));
}
function catRep(k) { return inCat(k).filter(i => pics(i).length).sort(rank)[day % 5] || inCat(k)[0]; }
function home() {
  setTab('tree');
  const reps = ORDER.map(k => [k, catRep(k)]);
  const feat = pick(DATA.filter(i => pics(i).length >= 3 && (i.w || i.un || WIKI[i.id])), 1)[0];
  const prov = pick(SAY.filter(s => s.k === 'مثل'), 1)[0];
  const strip = pick(DATA.filter(i => pics(i).length >= 2), 14, day + 3);
  app.innerHTML = topbar() + `
  <section class="trunk">
    <h1 class="grow">تراث مصر الشعبي</h1>
    <p>${num(DATA.length)} قطعة من الأدب والعادات والمعتقدات والحرف والفنون، كل واحدة بصورها ومصادرها.</p>
    <a class="fakesearch" href="#/s"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>دوّر على أكلة، حرفة، مولد، بلد…</a>
    <p class="hint" id="hint">دوس على باب من الخمسة عشان تنزل منه فروعه</p>
    <svg class="stem" viewBox="0 0 10 40" aria-hidden="true"><path d="M5 0 V40"/></svg><i id="root" class="knot"></i>
  </section>
  <div class="lvl" id="l1"><svg class="wires"></svg><div class="nodes l1">${reps.map(([k, r], i) => `<button class="node big${T.cat === k ? ' on' : T.cat ? ' dim' : ''}" data-cat="${k}" style="--i:${i};--c:${CATS[k].c}"><span class="ph">${r ? img(pics(r)[0]) : ''}</span>${CATS[k].n}<small>${num(inCat(k).length)}</small></button>`).join('')}</div></div>
  <div class="lvl" id="l2"><svg class="wires"></svg></div>
  <div class="lvl" id="l3"><svg class="wires"></svg></div>
  ${feat ? `<section class="sec rv"><div class="sech"><h2>قطعة النهارده</h2></div><a class="feat" href="#/i/${feat.id}" data-vt="${feat.id}" style="--c:${col(feat)}"><div class="fph">${img(pics(feat)[0], 'kb', feat.t)}</div><div class="ftx"><span class="path">${esc(CATS[feat.c].n)} ، ${esc(feat.s)}</span><h3>${esc(feat.t)}</h3><p>${esc(feat.d)}</p></div></a></section>` : ''}
  ${(() => { const pl = DATA.filter(x => hasStory(x.id)); return pl.length ? `<section class="sec rv"><div class="sech"><h2>اتفرج بتتلعب وبتتعمل إزاي</h2></div><div class="platerow">${pl.map(x => `<a class="pmini" href="#/i/${x.id}" style="--c:${col(x)}"><div class="pbox" data-plate="${x.id}"></div><b>${esc(x.t)}</b></a>`).join('')}</div></section>` : ''; })()}
  ${prov ? `<section class="sec rv"><a class="bigsay" href="#/q"><span>مثل النهارده</span><q>${esc(prov.t)}</q><em>${esc(prov.d)}</em></a></section>` : ''}
  <section class="sec rv"><div class="sech"><h2>من الأرشيف</h2><button class="shuf" id="shuf">${ICON.shuffle}غيّر</button></div><div id="stripbox">${grid(strip, 'strip')}</div></section>
  <footer class="foot">الأرشيف مقسّم على أبواب أطلس المأثورات الشعبية المصرية. الصور من ويكيميديا كومنز ومكتبة الكونجرس وأرشيفات مفتوحة، وكل صورة ليها مصدرها وحقوقها في صفحة القطعة. <a href="#/about">عن الأرشيف</a></footer>`;
  $$('.node[data-cat]').forEach(b => b.onclick = () => openCat(b.dataset.cat));
  $('#shuf').onclick = () => { $('#stripbox').innerHTML = grid(pick(DATA.filter(i => pics(i).length >= 2), 14, Math.random() * 1e6 | 0), 'strip'); after(); };
  $$('[data-plate]').forEach(b => PLATES.mount(b, b.dataset.plate, null, true));
  requestAnimationFrame(() => {
    wire($('#l1'), $('#root'), $$('#l1 .node'));
    if (T.cat) openCat(T.cat, true);
  });
  after();
}
function openCat(k, keep) {
  if (!keep && T.cat === k) { T.cat = T.sub = null; $('#hint').textContent = 'دوس على باب من الخمسة عشان تنزل منه فروعه'; $$('#l1 .node').forEach(n => n.classList.remove('on', 'dim')); $('#l2').innerHTML = $('#l3').innerHTML = '<svg class="wires"></svg>'; return; }
  T.cat = k; if (!keep) T.sub = null;
  $('#hint').textContent = 'اختار فرع من ' + CATS[k].n + '، أو دوس على الباب تاني تقفله';
  $$('#l1 .node').forEach(n => { n.classList.toggle('on', n.dataset.cat === k); n.classList.toggle('dim', n.dataset.cat !== k); });
  const subs = subsOf(k);
  const l2 = $('#l2');
  l2.innerHTML = `<svg class="wires"></svg><div class="pills">${subs.map(([s, n], i) => `<button class="pill${T.sub === s ? ' on' : ''}" data-s="${esc(s)}" style="--i:${i};--c:${CATS[k].c}"><i></i>${esc(s)}<span>${num(n)}</span></button>`).join('')}</div><div class="lvlinks"><a class="all" style="--c:${CATS[k].c}" href="#/c/${k}">افتح باب ${CATS[k].n}</a>${SAY.some(x => x.c === k) || k === 'lit' ? `<a class="all" style="--c:${CATS[k].c}" href="#/q${k === 'lit' ? '' : '/' + k}">${k === 'lit' ? 'الأمثال والأقوال' : 'أمثال الباب'}</a>` : ''}</div>`;
  $('#l3').innerHTML = '<svg class="wires"></svg>';
  l2.querySelectorAll('.pill').forEach(b => b.onclick = () => openSub(b.dataset.s));
  requestAnimationFrame(() => {
    wire(l2, $(`#l1 .node[data-cat="${k}"]`), [...l2.querySelectorAll('.pill')]);
    if (keep && T.sub) openSub(T.sub, true); else if (!keep) l2.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}
function openSub(s, keep) {
  T.sub = s; $('#hint').textContent = 'دوس على أي قطعة تفتح صفحتها بصورها ومعلوماتها';
  const l2 = $('#l2'), l3 = $('#l3');
  l2.querySelectorAll('.pill').forEach(b => b.classList.toggle('on', b.dataset.s === s));
  const items = inCat(T.cat).filter(i => i.s === s).sort(rank), show = items.slice(0, 12);
  const pill = [...l2.querySelectorAll('.pill')].find(b => b.dataset.s === s);
  l3.innerHTML = `<svg class="wires"></svg><div class="nodes">${show.map((it, i) => `<a class="node" href="#/i/${it.id}" data-vt="${it.id}" style="--i:${i};--c:${col(it)}"><span class="ph">${img(pics(it)[0])}</span>${esc(it.t)}</a>`).join('')}</div>${items.length > show.length ? `<a class="all" style="--c:${CATS[T.cat].c}" href="#/c/${T.cat}/${encodeURIComponent(s)}">كل ${num(items.length)} قطعة في ${esc(s)}</a>` : ''}`;
  requestAnimationFrame(() => { wire(l3, pill, [...l3.querySelectorAll('.node')]); if (!keep) pill.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
}

/* ===== doors & categories ===== */
function doors() {
  setTab('b');
  app.innerHTML = topbar() + `<div class="ph-head"><h1>الأبواب</h1><p>خمس أبواب على تقسيم أطلس المأثورات الشعبية المصرية.</p></div>
  <div class="doors">${ORDER.map((k, i) => { const its = inCat(k).filter(x => pics(x).length).sort(rank); return `<a class="door rv" href="#/c/${k}" style="--c:${CATS[k].c};--i:${i}"><div class="dph">${its.slice(0, 3).map((x, j) => img(pics(x)[0], 'd' + j)).join('')}</div><div class="dtx"><h2>${CATS[k].n}</h2><p>${CATS[k].d}</p><small>${num(inCat(k).length)} قطعة، ${num(subsOf(k).length)} فرع</small></div></a>`; }).join('')}</div>
  <section class="sec rv"><div class="sech"><h2>الأمثال والأقوال</h2><a href="#/q">افتح</a></div><a class="bigsay sm" href="#/q"><q>${num(SAY.length)} مثل ولغز ونداء باعة</q><em>متقسمة على موضوعاتها، ومربوطة بكل باب.</em></a></section>`;
  after();
}
function catPage(k, sub) {
  setTab('b');
  const c = CATS[k]; if (!c) return nf();
  const all = inCat(k).sort(rank), items = sub ? all.filter(i => i.s === sub) : all;
  const subs = subsOf(k);
  const sayings = SAY.filter(s => s.c === k && (!sub || relSay(sub, s))).slice(0, 14);
  const hero = items.filter(i => pics(i).length).slice(0, 5);
  app.innerHTML = topbar(sub ? `#/c/${k}` : '#/b') + `
  <div class="chero" style="--c:${c.c}">${hero.map((x, j) => img(pics(x)[0], 'h' + j)).join('')}</div>
  <div class="ph-head" style="--c:${c.c}"><div class="path"><a href="#/b">الأبواب</a>${sub ? ` › <a href="#/c/${k}">${c.n}</a>` : ''}</div><h1>${esc(sub || c.n)}</h1><p>${sub ? num(items.length) + ' قطعة' : esc(c.d)}</p></div>
  <nav class="subs" style="--c:${c.c}"><a href="#/c/${k}" class="${sub ? '' : 'on'}">الكل <span>${num(all.length)}</span></a>${subs.map(([s, n]) => `<a href="#/c/${k}/${encodeURIComponent(s)}" class="${s === sub ? 'on' : ''}">${esc(s)} <span>${num(n)}</span></a>`).join('')}</nav>
  ${grid(items)}
  ${sayRow(sayings, sub ? 'أمثال قريبة' : 'أمثال الباب', '#/q/' + encodeURIComponent(k))}`;
  after();
  const on = $('.subs a.on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' });
}
function relSay(sub, s) { const w = words(sub).filter(x => x.length > 2); const t = norm(s.t + ' ' + s.d); return w.some(x => t.includes(x)); }

/* ===== item page ===== */
const LINKS = it => {
  const q = encodeURIComponent(it.t), qe = encodeURIComponent(it.t + ' مصر');
  return [
    WIKI[it.id] && ['ويكيبيديا', 'المقالة كاملة بالعربي', WIKI[it.id].url],
    ['ذاكرة مصر المعاصرة', 'صور ووثائق مكتبة الإسكندرية', `https://www.google.com/search?q=${encodeURIComponent('site:modernegypt.bibalex.org ' + it.t)}`],
    ['مكتبة الإسكندرية', 'كتب ودراسات في الفهرس', `https://www.google.com/search?q=${encodeURIComponent('site:bibalex.org ' + it.t)}`],
    ['دراسات فولكلور', 'أبحاث محكّمة في بنك المعرفة والمجلات المصرية', `https://scholar.google.com/scholar?q=${encodeURIComponent(it.t + ' التراث الشعبي')}`],
    ['كتب', 'كتب عن الموضوع في مكتبات العالم', `https://search.worldcat.org/search?q=${q}`],
    ['ويكيميديا كومنز', 'صور مفتوحة أكتر', `https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent((it.e || it.t))}&title=Special:MediaSearch&type=image`],
    ['يوتيوب', 'تسجيلات وأفلام', `https://www.youtube.com/results?search_query=${qe}`]
  ].filter(Boolean);
};
function item(id) {
  const it = BY[id]; if (!it) return nf();
  setTab('');
  const c = CATS[it.c], ps = pics(it), wk = WIKI[it.id];
  const sib = inCat(it.c).filter(x => x.s === it.s && x.id !== it.id).sort(rank).slice(0, 10);
  const w = words(it.t).filter(x => x.length > 2);
  const rs = SAY.filter(s => w.some(x => norm(s.t).includes(x))).slice(0, 8);
  const deep = !!it.w;
  const tabs = [['نبذة', `<p class="lead">${esc(it.d)}</p>${deep && it.w.slice(0, 14) !== it.d.slice(0, 14) ? `<p>${esc(it.w)}</p>` : ''}${wk ? `<div class="wk"><span>من ويكيبيديا</span><p>${esc(wk.x)}</p><a href="${esc(wk.url)}" target="_blank" rel="noopener">اقرأ المقالة ${ICON.out}</a></div>` : ''}`]];
  if (deep) { tabs.push(['التاريخ', `<p>${esc(it.h)}</p>`], ['الممارسة', `<p>${esc(it.p)}</p>`], ['فين تشوفه', `<p>${esc(it.l)}</p>${it.r ? `<p class="refs">${esc(it.r)}</p>` : ''}`]); }
  tabs.push(['المصادر', `<ul class="links">${LINKS(it).map(([a, b, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener"><b>${a}</b><span>${b}</span>${ICON.out}</a></li>`).join('')}</ul>
    <h3 class="credh">الصور</h3><ul class="credits">${ps.map((x, i) => `<li><a href="${esc(x.page)}" target="_blank" rel="noopener">${img(x)}<span><b>${esc(x.by || 'غير معروف')}</b>${esc(x.lic || '')}${x.src && x.src !== 'commons' && x.src !== 'wikipedia' ? '، ' + esc(x.src.replace('openverse:', '')) : ''}</span></a></li>`).join('')}</ul>`]);
  app.innerHTML = `<article class="item" style="--c:${c.c}">
    <div class="gal" id="gal">
      ${ps.map((x, i) => `<figure class="slide${i ? '' : ' on'}"><img class="bg" src="${esc(th(x))}" alt="" aria-hidden="true"><img class="fg hi kb" src="${esc(th(x))}" ${x.t ? `data-full="${esc(x.f)}"` : ''} alt="${esc(it.t)}" ${i ? 'loading="lazy"' : 'style="view-transition-name:hero"'}></figure>`).join('')}
      <div class="bars">${ps.map((_, i) => `<i class="${i ? '' : 'on'}"><b></b></i>`).join('')}</div>
      <a class="gback" href="${T.cat ? '#/' : '#/c/' + it.c}" onclick="if(history.length>1){history.back();return false}" aria-label="رجوع">${ICON.back}</a>
      <div class="gcred" id="gcred"></div>
      <button class="gz prev" aria-label="الصورة اللي قبل"></button><button class="gz next" aria-label="الصورة اللي بعد"></button>
    </div>
    <header class="ititle">
      <div class="path"><a href="#/c/${it.c}">${c.n}</a> › <a href="#/c/${it.c}/${encodeURIComponent(it.s)}">${esc(it.s)}</a></div>
      <h1 class="words">${esc(it.t).split(' ').map((x, i) => `<span style="--i:${i}">${x}</span>`).join(' ')}</h1>
      ${miniMap(it.g)}<dl class="facts"><div><dt>الإقليم</dt><dd><a href="#/g/${encodeURIComponent(it.g)}">${esc(it.g)}</a></dd></div><div><dt>الصور</dt><dd>${num(ps.length)}</dd></div>${it.un ? '<div><dt>اليونسكو</dt><dd>على القائمة</dd></div>' : ''}</dl>
    </header>
    ${hasStory(it.id) ? `<section class="platebig rv" style="--c:${c.c}"><h2>إزاي ${/الألعاب|الرقص|فنون/.test(it.s) ? 'بتتلعب' : 'بتشتغل'}</h2><div class="pbox big" id="pbig"></div></section>` : ''}
    <nav class="itabs" role="tablist">${tabs.map(([n], i) => `<button role="tab" class="${i ? '' : 'on'}" data-i="${i}">${n}</button>`).join('')}<i class="uline"></i></nav>
    <div class="ipanels">${tabs.map(([, h], i) => `<section class="ipanel${i ? '' : ' on'}" data-i="${i}">${h}</section>`).join('')}</div>
    ${rs.length ? sayRow(rs, 'أمثال فيها ' + esc(it.t.replace(/^ال/, '').split(' ')[0])) : ''}
    ${sib.length ? `<section class="sec rv"><div class="sech"><h2>من نفس الفرع</h2><a href="#/c/${it.c}/${encodeURIComponent(it.s)}">الكل</a></div><div class="ring">${sib.map((x, i) => `<a href="#/i/${x.id}" data-vt="${x.id}" style="--i:${i}"><span class="ph">${img(pics(x)[0])}</span>${esc(x.t)}</a>`).join('')}</div></section>` : ''}
  </article>`;
  // gallery: tap zones, swipe, auto-advance with progress bars
  const slides = $$('.slide'), bars = $$('.bars i'), cred = $('#gcred');
  let cur = 0, timer, t0;
  const showCred = () => { const x = ps[cur]; cred.innerHTML = x ? `<a href="${esc(x.page)}" target="_blank" rel="noopener">${esc(x.by || 'مصدر الصورة')}${x.lic ? '، ' + esc(x.lic) : ''}</a>` : ''; };
  const show = n => {
    cur = (n + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('on', i === cur));
    bars.forEach((b, i) => { b.classList.toggle('done', i < cur); b.classList.toggle('on', i === cur); b.querySelector('b').style.animation = 'none'; void b.offsetWidth; b.querySelector('b').style.animation = ''; });
    const im = slides[cur].querySelector('.fg'); if (im.dataset.full && im.src.indexOf(im.dataset.full) < 0) { const f = new Image(); f.onload = () => im.src = im.dataset.full; f.src = im.dataset.full; }
    showCred(); clearTimeout(timer); if (slides.length > 1 && !reduce) timer = setTimeout(() => { if ($('#gal')) show(cur + 1); }, 5200);
  };
  $('.gz.prev').onclick = () => show(cur + 1); $('.gz.next').onclick = () => show(cur - 1);
  let sx = null; const g = $('#gal');
  g.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
  g.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) show(cur + (dx > 0 ? 1 : -1)); sx = null; });
  show(0);
  // tabs
  const tb = $$('.itabs button'), pn = $$('.ipanel'), ul = $('.uline');
  const sel = i => { tb.forEach((b, j) => b.classList.toggle('on', i === j)); pn.forEach((p, j) => p.classList.toggle('on', i === j)); const b = tb[i], r = b.getBoundingClientRect(), pr = b.parentElement.getBoundingClientRect(); ul.style.width = r.width + 'px'; ul.style.transform = `translateX(${r.left - pr.left + b.parentElement.scrollLeft}px)`; };
  tb.forEach((b, i) => b.onclick = () => sel(i)); requestAnimationFrame(() => sel(0));
  if ($('#pbig')) PLATES.mount($('#pbig'), it.id);
  after();
  window.scrollTo(0, 0);
}

/* ===== illustrated story: one painted strip of three scenes, played scene by scene ===== */
function story(stage, st) {
  const im = new Image(); im.src = st.img;
  im.onload = () => {
    const n = st.panels || 3, pw = im.naturalWidth / n, ph = im.naturalHeight;
    stage.style.aspectRatio = `${pw} / ${ph}`;
    stage.innerHTML = Array.from({ length: n }, (_, i) => `<div class="scene" style="background-image:url('${st.img}');background-size:${n * 100}% 100%;background-position:${n > 1 ? (i / (n - 1)) * 100 : 0}% 0"></div>`).join('') + `<div class="sbars">${Array.from({ length: n }, () => '<i><b></b></i>').join('')}</div><button class="sprev" aria-label="المشهد اللي قبل"></button><button class="snext" aria-label="المشهد اللي بعد"></button>`;
    const sc = stage.querySelectorAll('.scene'), li = $$('#steps li'), bars = stage.querySelectorAll('.sbars i');
    const k = Math.max(1, Math.round(li.length / n));
    let cur = -1, tm;
    const show = i => {
      cur = (i + n) % n; sc.forEach((e, j) => e.classList.toggle('on', j === cur));
      bars.forEach((b, j) => { b.className = j < cur ? 'done' : j === cur ? 'on' : ''; const x = b.firstChild; x.style.animation = 'none'; void x.offsetWidth; x.style.animation = ''; });
      li.forEach((e, j) => e.classList.toggle('on', Math.min(n - 1, Math.floor(j / k)) === cur));
      clearTimeout(tm); if (!reduce) tm = setTimeout(() => { if (stage.isConnected) show(cur + 1); }, 4200);
    };
    stage.querySelector('.snext').onclick = () => show(cur + 1); stage.querySelector('.sprev').onclick = () => show(cur - 1);
    li.forEach((e, j) => e.onclick = () => show(Math.min(n - 1, Math.floor(j / k))));
    show(0);
  };
}

/* ===== sayings ===== */
function sayPage(k) {
  setTab('q');
  const themes = [...new Set(SAY.map(s => s.th))];
  const cur = k && CATS[k] ? null : decodeURIComponent(k || '');
  const list = k && CATS[k] ? SAY.filter(s => s.c === k) : cur ? SAY.filter(s => s.th === cur) : SAY;
  app.innerHTML = topbar() + `<div class="ph-head"><h1>${k && CATS[k] ? 'أمثال ' + CATS[k].n : cur || 'الأمثال والأقوال'}</h1><p>${num(list.length)} من أمثال الناس وألغازهم ونداءات الباعة والمحاذير.</p></div>
  <label class="sfield sm"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg><input id="qf" placeholder="دوّر في الأمثال: عيش، جار، صبر…" autocomplete="off"></label>
  <nav class="subs"><a href="#/q" class="${!k ? 'on' : ''}">الكل</a>${themes.map(t => `<a href="#/q/${encodeURIComponent(t)}" class="${t === cur ? 'on' : ''}">${esc(t)} <span>${num(SAY.filter(s => s.th === t).length)}</span></a>`).join('')}</nav>
  <div class="saygrid" id="sg">${list.map(sayCard).join('')}</div>`;
  $('#qf').oninput = e => { const q = norm(e.target.value.trim()); $('#sg').innerHTML = (q ? list.filter(s => norm(s.t + ' ' + s.d).includes(q)) : list).map(sayCard).join('') || '<p class="empty">مفيش مثل فيه الكلمة دي.</p>'; };
  const on = $('.subs a.on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' });
  after();
}

/* ===== search ===== */
function idxOf(it) { return it._n || (it._n = { t: norm(it.t), w: words(it.t), o: norm([it.s, it.g, CATS[it.c].n].join(' ')), d: norm(it.d) }); }
function find(q, cat) {
  const qn = norm(q).trim(), qw = words(q);
  if (!qn) return [];
  const out = [];
  for (const it of DATA) {
    if (cat && it.c !== cat) continue;
    const x = idxOf(it); let s = 0;
    if (x.t === qn) s += 100; else if (x.t.startsWith(qn)) s += 60; else if (x.t.includes(qn)) s += 40;
    for (const w of qw) { if (x.w.some(v => v.startsWith(w))) s += 20; else if (x.o.includes(w)) s += 8; else if (x.d.includes(w)) s += 4; }
    if (s) out.push([s + score(it) * .1, it]);
  }
  return out.sort((a, b) => b[0] - a[0]).map(a => a[1]);
}
function search(q0) {
  setTab('s');
  let cat = '';
  const q = decodeURIComponent(q0 || '');
  const sugg = ['فخار', 'مولد', 'كنافة', 'السبوع', 'الحنة', 'الربابة', 'سيوة', 'الأقصر', 'نوبي', 'لعبة', 'نحاس', 'جلابية'];
  app.innerHTML = topbar() + `<div class="ph-head"><h1>بحث</h1></div>
  <label class="sfield"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg><input id="q" type="search" value="${esc(q)}" placeholder="اسم حاجة، بلد، حرفة، أكلة…" autocomplete="off" enterkeyhint="search"><button id="qx" aria-label="امسح">×</button></label>
  <nav class="subs chips"><a href="#" data-c="" class="on">الكل</a>${ORDER.map(k => `<a href="#" data-c="${k}" style="--c:${CATS[k].c}">${CATS[k].n}</a>`).join('')}</nav>
  <div id="res"></div>`;
  const inp = $('#q'), res = $('#res');
  const run = () => {
    const v = inp.value.trim();
    history.replaceState(null, '', '#/s/' + encodeURIComponent(v));
    if (!v) { res.innerHTML = `<div class="sugg"><h2>جرّب</h2>${sugg.map(s => `<button>${s}</button>`).join('')}</div><section class="sec"><div class="sech"><h2>أو افتح حاجة عشوائية</h2><button class="shuf" id="rnd">${ICON.shuffle}عشوائي</button></div></section>${grid(pick(DATA.filter(i => pics(i).length), 9, Math.random() * 1e6 | 0))}`; res.querySelectorAll('.sugg button').forEach(b => b.onclick = () => { inp.value = b.textContent; run(); }); $('#rnd').onclick = () => { const r = DATA[Math.random() * DATA.length | 0]; location.hash = '#/i/' + r.id; }; after(); return; }
    const r = find(v, cat), sv = norm(v), ss = SAY.filter(s => norm(s.t + ' ' + s.d).includes(sv)).slice(0, 10);
    res.innerHTML = `<p class="count">${r.length ? num(r.length) + ' نتيجة' : 'مفيش قطعة بالاسم ده'}${ss.length ? '، ' + num(ss.length) + ' مثل' : ''}</p>` + (r.length ? `<div class="rows">${r.slice(0, 60).map(it => `<a class="row" href="#/i/${it.id}" data-vt="${it.id}" style="--c:${col(it)}"><span class="ph">${img(pics(it)[0])}</span><span><h3>${hl(it.t, v)}</h3><p><i style="background:${col(it)}"></i>${esc(it.s)}، ${esc(it.g)}</p></span></a>`).join('')}</div>` : '') + sayRow(ss, 'في الأمثال');
    after();
  };
  let tm; inp.oninput = () => { clearTimeout(tm); tm = setTimeout(run, 120); };
  $('#qx').onclick = () => { inp.value = ''; run(); inp.focus(); };
  $$('.chips a').forEach(a => a.onclick = e => { e.preventDefault(); cat = a.dataset.c; $$('.chips a').forEach(x => x.classList.toggle('on', x === a)); run(); });
  run(); if (!q) setTimeout(() => inp.focus(), 250);
}
function hl(t, q) { const n = norm(q).trim(); if (!n) return esc(t); const T = norm(t), i = T.indexOf(n); return i < 0 ? esc(t) : esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + n.length)) + '</mark>' + esc(t.slice(i + n.length)); }

/* ===== map ===== */
const P = (lon, lat) => [(lon - 24.6) * 44, (31.9 - lat) * 44];
const pts = a => a.map(p => P(...p).map(v => v.toFixed(1)).join(',')).join(' ');
const OUT = [[25.15,31.57],[27.24,31.35],[28.95,30.83],[29.9,31.2],[30.4,31.45],[31.0,31.6],[31.8,31.52],[32.3,31.27],[33.2,31.1],[33.8,31.13],[34.25,31.3],[34.9,29.5],[34.6,28.6],[34.25,27.73],[33.6,28.24],[33.1,29.05],[32.55,29.97],[32.35,29.6],[32.65,29.1],[33.1,28.35],[33.8,27.25],[33.94,26.75],[34.28,26.1],[34.9,25.07],[35.48,23.95],[35.8,23.9],[36.6,22.2],[31.4,22.0],[25.0,22.0],[25.0,29.25],[24.9,30.4],[25.15,31.57]];
const NILE = [[31.6,22.0],[32.5,23.2],[32.9,24.09],[32.93,24.45],[32.87,24.98],[32.55,25.29],[32.64,25.69],[32.73,26.16],[32.25,26.05],[31.69,26.56],[31.18,27.18],[30.74,28.11],[31.1,29.07],[31.24,30.04],[31.15,30.3]];
const NB = [[[31.15,30.3],[30.9,30.6],[30.6,31.0],[30.42,31.4]],[[31.15,30.3],[31.2,30.7],[31.38,31.04],[31.81,31.42]]];
function miniMap(g) {
  const p = GOV.find(x => x[0] === g); const [x, y] = p ? P(p[2], p[1]) : [0, 0];
  return `<a class="mini" href="#/g/${encodeURIComponent(g)}" aria-label="على الخريطة"><svg viewBox="-10 -10 540 450"><polygon class="land" points="${pts(OUT)}"/><polyline class="nile" points="${pts(NILE)}"/>${NB.map(b => `<polyline class="nile" points="${pts(b)}"/>`).join('')}${p ? `<circle class="pin" cx="${x}" cy="${y}" r="22"/><circle cx="${x}" cy="${y}" r="9" fill="var(--c)"/>` : ''}</svg></a>`;
}
function mapPage() {
  setTab('map');
  const cnt = g => DATA.filter(i => i.g === g).length;
  const dots = GOV.map(([n, la, lo]) => [n, ...P(lo, la), cnt(n)]).filter(d => d[3]);
  const reg = [...new Set(DATA.map(i => i.g))].filter(g => !GOV.find(x => x[0] === g)).map(g => [g, cnt(g)]).sort((a, b) => b[1] - a[1]);
  app.innerHTML = topbar() + `<div class="ph-head"><h1>الخريطة</h1><p>اضغط على محافظة تشوف تراثها.</p></div>
  <svg class="map" viewBox="-10 -10 540 450"><polygon class="land" points="${pts(OUT)}"/><polyline class="nile" points="${pts(NILE)}"/>${NB.map(b => `<polyline class="nile" points="${pts(b)}"/>`).join('')}
  ${dots.map(([n, x, y, c], i) => `<a href="#/g/${encodeURIComponent(n)}" style="--i:${i}"><circle class="dot" cx="${x}" cy="${y}" r="${4 + Math.sqrt(c) * 2.2}"/><text x="${x}" y="${y - 8 - Math.sqrt(c) * 2.2}">${n}</text></a>`).join('')}</svg>
  <div class="govs">${dots.sort((a, b) => b[3] - a[3]).map(([n, , , c]) => `<a href="#/g/${encodeURIComponent(n)}">${n}<span>${num(c)}</span></a>`).join('')}${reg.map(([n, c]) => `<a href="#/g/${encodeURIComponent(n)}">${n}<span>${num(c)}</span></a>`).join('')}</div>`;
}
function govPage(n) {
  setTab('map'); n = decodeURIComponent(n);
  const items = DATA.filter(i => i.g === n).sort(rank);
  app.innerHTML = topbar('#/map') + `<div class="chero">${items.filter(i => pics(i).length).slice(0, 5).map((x, j) => img(pics(x)[0], 'h' + j)).join('')}</div><div class="ph-head"><div class="path"><a href="#/map">الخريطة</a></div><h1>${esc(n)}</h1><p>${num(items.length)} قطعة</p></div>${grid(items)}`;
  after();
}
function about() {
  setTab('');
  app.innerHTML = topbar('#/') + `<div class="ph-head"><h1>عن الأرشيف</h1></div><div class="prose">
  <p>الأرشيف الحي محاولة لجمع التراث الشعبي المصري في مكان واحد، بصور حقيقية ومصادر تقدر ترجعلها.</p>
  <p><b>التقسيم</b> ماشي على أبواب أطلس المأثورات الشعبية المصرية اللي اشتغلت عليه الهيئة العامة لقصور الثقافة: الأدب الشعبي، والعادات والتقاليد، والمعتقدات والمعارف، والثقافة المادية، والفنون الشعبية.</p>
  <p><b>الصور</b> من ويكيميديا كومنز ومكتبة الكونجرس وأرشيفات بتنشر برخص مفتوحة. كل صورة اتراجعت بالعين قبل ما تتحط، وصفحة كل قطعة فيها اسم المصوّر والرخصة ولينك الأصل.</p>
  <p><b>عشان تكمّل البحث</b> كل قطعة ليها لينكات لذاكرة مصر المعاصرة وفهرس مكتبة الإسكندرية والدراسات المحكّمة والكتب.</p>
  <p><b>الأمثال والأقوال</b> في قسم لوحدها، ومربوطة بالأبواب والقطع اللي بتتكلم عنها.</p></div>`;
}

/* ===== router ===== */
const nf = () => app.innerHTML = topbar() + '<div class="empty">الصفحة دي مش موجودة. <a href="#/">ارجع للشجرة</a></div>';
let prevHash = '';
function route() {
  const h = location.hash.replace(/^#\/?/, ''), [a, b, c] = h.split('/');
  const keepScroll = a === '' && prevHash.startsWith('i/');
  prevHash = h;
  go(() => {
    if (a === '' || a === undefined) home();
    else if (a === 'b') doors();
    else if (a === 'c') catPage(b, c && decodeURIComponent(c));
    else if (a === 'i') item(b);
    else if (a === 'q') sayPage(b);
    else if (a === 's') search(b);
    else if (a === 'map') mapPage();
    else if (a === 'g') govPage(b);
    else if (a === 'about') about();
    else nf();
    if (a !== 'i' && !keepScroll) window.scrollTo(0, 0);
  });
}
async function boot() {
  const j = u => fetch(u).then(r => r.ok ? r.json() : {}).catch(() => ({}));
  const [d, m, s, w, st] = await Promise.all([j('data.json'), j('media.json'), j('sayings.json'), j('wiki.json'), j('story.json')]);
  STORY = st || {};
  MEDIA = m || {}; SAY = Array.isArray(s) ? s : []; WIKI = w || {};
  DATA = (Array.isArray(d) ? d : []).filter(i => (MEDIA[i.id] || []).length);   // no item without photos
  DATA.forEach(i => BY[i.id] = i);
  window.addEventListener('hashchange', route);
  route();
}
boot();
})();

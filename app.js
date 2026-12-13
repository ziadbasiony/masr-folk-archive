(() => {
'use strict';
const CATS = {
  beliefs: {n: 'المعتقدات والمعارف الشعبية', s: 'المعتقدات', d: 'الحسد والتمائم، الطب الشعبي، الأولياء، النوات والتقويم، والكائنات الخارقة.', c1: '#bf5af2', c2: '#4b1d7a'},
  customs: {n: 'العادات والتقاليد', s: 'العادات', d: 'من السبوع للأربعين، ومن فانوس رمضان لكحك العيد، والموالد في كل محافظة.', c1: '#ff9f0a', c2: '#b4400c'},
  lit:     {n: 'الأدب الشعبي', s: 'الأدب', d: 'أمثال على كل لسان، وألغاز، وحكايات وسير ومواويل، ونداءات الباعة.', c1: '#0a84ff', c2: '#0b2f73'},
  arts:    {n: 'الفنون الشعبية', s: 'الفنون', d: 'الربابة والمزمار، التنورة والتحطيب، الأراجوز وخيال الظل، وألعاب زمان.', c1: '#ff375f', c2: '#7a0f2b'},
  mat:     {n: 'الثقافة المادية', s: 'الثقافة المادية', d: 'الحرف والنسيج والفخار، الأكل المصري، الأزياء والحلي، والعمارة والأدوات.', c1: '#c69c6d', c2: '#4a3520'}
};
const GOV = [['القاهرة',30.04,31.24],['الجيزة',30.01,31.21],['القليوبية',30.46,31.18],['الإسكندرية',31.2,29.92],['البحيرة',31.04,30.47],['مطروح',31.35,27.24],['كفر الشيخ',31.11,30.94],['الغربية',30.79,31.0],['المنوفية',30.56,31.01],['الدقهلية',31.04,31.38],['دمياط',31.42,31.81],['الشرقية',30.59,31.5],['بورسعيد',31.26,32.3],['الإسماعيلية',30.6,32.27],['السويس',29.97,32.53],['شمال سيناء',31.13,33.8],['جنوب سيناء',28.24,33.62],['الفيوم',29.31,30.84],['بني سويف',29.07,31.1],['المنيا',28.11,30.74],['أسيوط',27.18,31.18],['الوادي الجديد',25.44,30.55],['سوهاج',26.56,31.69],['قنا',26.16,32.73],['الأقصر',25.69,32.64],['أسوان',24.09,32.9],['البحر الأحمر',27.26,33.81],['عموم مصر',23.4,27.6]];
const TEXTY = new Set(['المثل الشعبي','اللغز الشعبي','نداءات الباعة','التعبيرات الشعبية','المحاذير','البشائر']);
const COLS = [
  {k:'unesco', n:'على قائمة اليونسكو', d:'العناصر المصرية المدرجة رسميًا في قوائم التراث غير المادي.', f:i=>i.un, rep:'التحطيب'},
  {k:'mawalid', n:'موالد مصر', d:'من السيد البدوي في طنطا لأبو الحجاج في الأقصر.', f:i=>i.s==='الموالد', rep:'مولد أبو الحجاج الأقصري'},
  {k:'kitchen', n:'المطبخ المصري', d:'الفول والملوخية والكشري وحلويات المواسم.', f:i=>i.s==='الطعام', rep:'الفول المدمس'},
  {k:'crafts', n:'حرف بالإيد', d:'خيامية وأرابيسك وفخار ونسيج من كل إقليم.', f:i=>i.s==='الحرف', rep:'الخيامية'},
  {k:'music', n:'إيقاع وحركة', d:'آلات ورقصات وفنون أداء.', f:i=>['الآلات الموسيقية','الرقص الشعبي','فنون الأداء'].includes(i.s), rep:'التنورة'},
  {k:'life', n:'من المهد للحد', d:'طقوس الميلاد والزواج والموت.', f:i=>/^دورة الحياة/.test(i.s), rep:'ليلة الحنة'},
  {k:'seasons', n:'مواسم وأعياد', d:'رمضان والعيد وشم النسيم والغطاس.', f:i=>i.s==='المواسم والأعياد', rep:'فانوس رمضان'},
  {k:'tales', n:'حكايات وسير', d:'أبو زيد والشاطر حسن والنداهة.', f:i=>['الحكاية الشعبية','السيرة الشعبية','الموال','فن الواو','العديد'].includes(i.s), rep:'خيال الظل'},
  {k:'healing', n:'الطب الشعبي', d:'الأعشاب والمجبراتي والداية والكي.', f:i=>i.s==='الطب الشعبي', rep:'العطار'},
  {k:'games', n:'ألعاب زمان', d:'السيجة والبلي والطيارة الورق.', f:i=>i.s==='الألعاب الشعبية', rep:'الطاولة'},
  {k:'proverbs', n:'أمثال على كل لسان', d:'حكمة الناس في جملة.', f:i=>i.s==='المثل الشعبي'},
  {k:'street', n:'أصوات الشارع', d:'نداءات الباعة اللي بتملا الحواري.', f:i=>i.s==='نداءات الباعة'}
];
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = n => Number(n).toLocaleString('ar-EG');
const norm = s => String(s||'').replace(/[ً-ْ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').toLowerCase();
let DATA = [], BYID = {}, BYTITLE = {};

/* ---------- live images & extracts (Wikipedia / Wikimedia Commons) ---------- */
const cache = (() => { try { return JSON.parse(localStorage.getItem('fa-cache') || '{}'); } catch { return {}; } })();
let saveT;
const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem('fa-cache', JSON.stringify(cache)); } catch {} }, 800); };
const queue = []; let active = 0;
function enqueue(fn) { return new Promise(res => { queue.push(() => fn().then(res, () => res(null))); pump(); }); }
function pump() { while (active < 4 && queue.length) { active++; queue.shift()().finally(() => { active--; pump(); }); } }
const tokens = t => norm(t).split(/[\s:()،,\-]+/).map(w => w.replace(/^(ال|وال|بال)/, '')).filter(w => w.length >= 3);
const STOP = new Set(['مصر','مولد','صناعه','اغاني','الشعبي','شعبي','منتجات','عيد']);
function relevant(itemTitle, resTitle) {
  const a = tokens(itemTitle).filter(w => !STOP.has(w)), b = norm(resTitle);
  return a.length && a.some(w => b.includes(w));
}
async function wiki(item) {
  const key = 'w' + item.id;
  if (key in cache) return cache[key];
  return enqueue(async () => {
    const q = item.t.replace(/[()]/g, ' ');
    const u = 'https://ar.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=3&gsrsearch=' + encodeURIComponent(q) +
      '&prop=pageimages|extracts|info&piprop=thumbnail&pithumbsize=900&exintro=1&explaintext=1&exsentences=4&inprop=url&redirects=1';
    const r = await fetch(u); const j = await r.json();
    const pages = Object.values(j?.query?.pages || {}).sort((a, b) => a.index - b.index);
    const p = pages.find(p => relevant(item.t, p.title));
    const out = p ? {t: p.title, url: p.fullurl, x: (p.extract || '').trim(), img: p.thumbnail?.source || ''} : null;
    cache[key] = out; save(); return out;
  });
}
async function commons(item, n = 8) {
  const key = 'c' + item.id;
  if (key in cache) return cache[key];
  return enqueue(async () => {
    const q = (item.e || item.t) + ' filetype:bitmap';
    const u = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=' + n +
      '&gsrsearch=' + encodeURIComponent(q) + '&prop=imageinfo&iiprop=url|extmetadata|mime&iiurlwidth=900';
    const r = await fetch(u); const j = await r.json();
    const pages = Object.values(j?.query?.pages || {}).sort((a, b) => a.index - b.index);
    const strip = h => { const d = new DOMParser().parseFromString(String(h || ''), 'text/html'); return d.body.textContent.trim().slice(0, 80); };
    const out = pages.map(p => { const ii = p.imageinfo?.[0]; if (!ii || !/jpe?g|png|webp/.test(ii.mime)) return null;
      return {src: ii.thumburl || ii.url, page: ii.descriptionurl, by: strip(ii.extmetadata?.Artist?.value), lic: strip(ii.extmetadata?.LicenseShortName?.value)}; }).filter(Boolean);
    cache[key] = out; save(); return out;
  });
}
async function bestImage(item) {
  if (TEXTY.has(item.s)) return null;
  const w = await wiki(item);
  if (w?.img) return {src: w.img, credit: 'ويكيبيديا', page: w.url};
  if (item.e) { const c = await commons(item, 4); if (c?.length) return {src: c[0].src, credit: 'ويكيميديا كومنز' + (c[0].by ? ' — ' + c[0].by : ''), page: c[0].page}; }
  return null;
}
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; io.unobserve(e.target); hydrate(e.target);
}), {rootMargin: '300px'}) : null;
async function hydrate(el) {
  const it = BYID[el.dataset.img]; if (!it) return;
  const im = await bestImage(it); if (!im || !el.isConnected) return;
  const img = new Image(); img.alt = ''; img.loading = 'lazy'; img.referrerPolicy = 'no-referrer';
  img.onload = () => img.classList.add('ok'); img.src = im.src; el.prepend(img);
}
function observeImgs() { document.querySelectorAll('[data-img]').forEach(el => io ? io.observe(el) : hydrate(el)); }

/* ---------- pieces ---------- */
const grad = it => { const c = CATS[it.c] || CATS.lit; return `linear-gradient(140deg,${c.c1},${c.c2})`; };
function card(it) {
  const texty = TEXTY.has(it.s);
  const inner = texty ? `<span class="q">${esc(it.t)}</span>` : `<span class="gl">${esc(it.t.replace(/^ال/, '').charAt(0))}</span>`;
  return `<a class="card fade" href="#/i/${it.id}"><div class="thumb" style="background:${grad(it)}" ${texty ? '' : `data-img="${it.id}"`}>${inner}</div>
  <div class="b"><small>${esc(it.s || CATS[it.c].n)} · ${esc(it.g)}</small><h3>${esc(it.t)}</h3><p>${esc(it.d)}</p></div></a>`;
}
let listState = null;
function listPage({eyebrow, color, title, desc, items, filters = ''}) {
  listState = {items, shown: 24};
  app.innerHTML = `<header class="ph-head w fade"><small style="color:${color || 'var(--link)'}">${esc(eyebrow)}</small><h1>${esc(title)}</h1><p>${esc(desc)}</p>${filters}</header>
  <div class="w"><p class="count">${num(items.length)} عنصر</p><div class="grid" id="grid"></div></div><div class="morebar"><button class="btn" id="more" hidden>عرض المزيد</button></div>`;
  drawList();
  $('#more').onclick = () => { listState.shown += 24; drawList(); };
}
function drawList() {
  const {items, shown} = listState;
  $('#grid').innerHTML = items.length ? items.slice(0, shown).map(card).join('') : '<div class="empty">مفيش نتائج.</div>';
  $('#more').hidden = items.length <= shown; observeImgs();
}

/* ---------- map ---------- */
const P = (lon, lat) => [(lon - 24.6) * 44, (31.9 - lat) * 44];
const pts = a => a.map(p => P(...p).map(v => v.toFixed(1)).join(',')).join(' ');
const OUT=[[25.15,31.57],[27.24,31.35],[28.95,30.83],[29.9,31.2],[30.4,31.45],[31.0,31.6],[31.8,31.52],[32.3,31.27],[33.2,31.1],[33.8,31.13],[34.25,31.3],[34.9,29.5],[34.6,28.6],[34.25,27.73],[33.6,28.24],[33.1,29.05],[32.55,29.97],[32.35,29.6],[32.65,29.1],[33.1,28.35],[33.8,27.25],[33.94,26.75],[34.28,26.1],[34.9,25.07],[35.48,23.95],[35.8,23.9],[36.6,22.2],[31.4,22.0],[25.0,22.0],[25.0,29.25],[24.9,30.4],[25.15,31.57]];
const NILE=[[31.6,22.0],[32.5,23.2],[32.9,24.09],[32.93,24.45],[32.87,24.98],[32.55,25.29],[32.64,25.69],[32.73,26.16],[32.25,26.05],[31.69,26.56],[31.18,27.18],[30.74,28.11],[31.1,29.07],[31.24,30.04],[31.15,30.3]];
const NB=[[[31.15,30.3],[30.9,30.6],[30.6,31.0],[30.42,31.4]],[[31.15,30.3],[31.2,30.7],[31.38,31.04],[31.81,31.42]]];
const LABEL = new Set(['القاهرة','الإسكندرية','مطروح','أسيوط','الأقصر','أسوان','الوادي الجديد','البحر الأحمر','شمال سيناء','جنوب سيناء','بورسعيد','الفيوم','قنا','المنيا','دمياط']);
function mapSVG() {
  const cnt = {}; DATA.forEach(i => cnt[i.g] = (cnt[i.g] || 0) + 1);
  return `<svg id="map" viewBox="0 0 560 520" role="img" aria-label="خريطة مصر بعدد العناصر في كل محافظة"><polygon class="land" points="${pts(OUT)}"/><polygon class="lake" points="${pts([[32.9,24.0],[32.6,23.4],[31.8,22.2],[31.4,22.05],[32.2,23.0],[32.7,23.8]])}"/><polyline class="nile" points="${pts(NILE)}"/>${NB.map(b => `<polyline class="nile" points="${pts(b)}"/>`).join('')}` +
    GOV.filter(g => g[0] !== 'عموم مصر').map(([n, lat, lon]) => { const [x, y] = P(lon, lat), c = cnt[n] || 0, r = c ? Math.min(16, 4 + Math.sqrt(c) * 2.4) : 3;
      return `<a href="#/g/${encodeURIComponent(n)}" aria-label="${esc(n)}: ${c} عنصر"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}"/>${LABEL.has(n) ? `<text x="${(x - r - 4).toFixed(1)}" y="${(y + 4).toFixed(1)}">${esc(n)}</text>` : ''}</a>`; }).join('') + '</svg>';
}

/* ---------- views ---------- */
function home() {
  const provs = DATA.filter(i => i.s === 'المثل الشعبي');
  const day = Math.floor(Date.now() / 864e5), pv = provs[day % provs.length];
  const cnt = {}; DATA.forEach(i => cnt[i.c] = (cnt[i.c] || 0) + 1);
  const gc = {}; DATA.forEach(i => gc[i.g] = (gc[i.g] || 0) + 1);
  const cols = COLS.map(c => { const items = DATA.filter(c.f); const rep = c.rep ? (BYTITLE[c.rep] || items.find(i => !TEXTY.has(i.s))) : null;
    return `<a class="col" href="#/col/${c.k}" style="background:${rep ? grad(rep) : 'linear-gradient(140deg,#1d1d1f,#3a3a3c)'}"><div class="ph" ${rep ? `data-img="${rep.id}"` : ''}></div><div><small>${num(items.length)} عنصر</small><h3>${esc(c.n)}</h3></div><p>${esc(c.d)}</p></a>`; }).join('');
  app.innerHTML = `
  <section class="hero"><div class="w">
    <div class="fade"><div class="eyebrow">أرشيف مفتوح للمأثورات الشعبية</div><h1>التراث المصري،<br>حيّ.</h1>
      <p>نحو ألف عنصر من الإسكندرية لأسوان: أمثال وحكايات وموالد وحرف وأكلات وألعاب، مع صور ومصادر حقيقية.</p>
      <div class="ctas"><a class="cta-btn" href="#/col/unesco">ابدأ من اليونسكو</a><a href="#/all">تصفّح كل العناصر ›</a></div>
      <div class="stats"><div><b>${num(DATA.length)}</b><span>عنصر</span></div><div><b>${num(Object.keys(gc).length - 1)}</b><span>محافظة</span></div><div><b>٥</b><span>تصنيفات</span></div></div>
    </div>
    <div class="fade">${mapSVG()}</div>
  </div></section>
  <section class="sec alt"><div class="head w"><h2>مجموعات مختارة.</h2><p>مداخل سريعة لأغنى ما في الأرشيف.</p></div>
    <div class="rail" id="rail">${cols}</div>
    <div class="railnav"><button aria-label="السابق" data-d="1">›</button><button aria-label="التالي" data-d="-1">‹</button></div></section>
  <section class="sec dark prov"><div class="nar"><div class="eyebrow" style="margin-bottom:18px">مثل اليوم</div><blockquote>${esc(pv.t)}</blockquote><p>${esc(pv.d)}</p><a href="#/col/proverbs">كل الأمثال ›</a></div></section>
  <section class="sec"><div class="head w"><h2>خمسة أبواب للتراث.</h2><p>على تصنيف أطلس المأثورات الشعبية المصري.</p></div>
    <div class="w tiles">${Object.entries(CATS).map(([k, c]) => `<a class="tile" href="#/c/${k}" style="background:linear-gradient(140deg,${c.c1},${c.c2})"><div><h3>${c.n}</h3><p>${c.d}</p></div><b>${num(cnt[k] || 0)}<small>عنصر</small></b><span class="glyph">${c.n.replace(/^ال/, '').charAt(0)}</span></a>`).join('')}</div></section>
  <section class="sec alt"><div class="head w"><h2>من كل محافظة.</h2><p>اختار محافظتك وشوف تراثها.</p></div>
    <div class="w govs">${GOV.map(g => g[0]).sort((a, b) => (gc[b] || 0) - (gc[a] || 0)).map(n => `<a class="gov" href="#/g/${encodeURIComponent(n)}"><b>${esc(n)}</b><span>${num(gc[n] || 0)}</span></a>`).join('')}</div></section>`;
  document.querySelectorAll('.railnav button').forEach(b => b.onclick = () => $('#rail').scrollBy({left: b.dataset.d * 380, behavior: 'smooth'}));
  observeImgs();
}
function category(k) {
  const c = CATS[k]; if (!c) return notFound();
  const all = DATA.filter(i => i.c === k), subs = {}; all.forEach(i => subs[i.s] = (subs[i.s] || 0) + 1);
  const sub = decodeURIComponent(location.hash.split('?s=')[1] || '');
  const items = sub ? all.filter(i => i.s === sub) : all;
  const f = `<div class="filters"><a class="chip${sub ? '' : ' on'}" href="#/c/${k}">الكل</a>${Object.entries(subs).sort((a, b) => b[1] - a[1]).map(([s, n]) => `<a class="chip${s === sub ? ' on' : ''}" href="#/c/${k}?s=${encodeURIComponent(s)}">${esc(s)} <span style="opacity:.6;margin-inline-start:6px">${num(n)}</span></a>`).join('')}</div>`;
  listPage({eyebrow: 'تصنيف', color: c.c1, title: c.n, desc: c.d, items, filters: f});
}
function governorate(n) {
  const items = DATA.filter(i => i.g === n);
  const cats = {}; items.forEach(i => cats[i.c] = (cats[i.c] || 0) + 1);
  listPage({eyebrow: 'محافظة', title: n, desc: n === 'عموم مصر' ? 'عناصر منتشرة في أنحاء مصر ولا ترتبط بمحافظة بعينها.' : `تراث ${n} في الأرشيف: ${Object.entries(cats).map(([k, v]) => CATS[k].s + ' ' + num(v)).join('، ')}.`, items});
}
function collection(k) {
  const c = COLS.find(x => x.k === k); if (!c) return notFound();
  listPage({eyebrow: 'مجموعة', title: c.n, desc: c.d, items: DATA.filter(c.f)});
}
function search(q) {
  $('#sq').value = q;
  const n = norm(q), items = n ? DATA.filter(i => norm(i.t + ' ' + i.d + ' ' + i.s + ' ' + i.g).includes(n)) : [];
  items.sort((a, b) => (norm(b.t).includes(n)) - (norm(a.t).includes(n)));
  listPage({eyebrow: 'بحث', title: '«' + q + '»', desc: items.length ? 'نتائج البحث في الأرشيف.' : 'جرّب كلمة أبسط أو تصفح التصنيفات.', items});
}
function srcLinks(it) {
  const q = encodeURIComponent(it.t), e = encodeURIComponent(it.e || it.t);
  const L = [
    ['ويكيبيديا العربية', 'https://ar.wikipedia.org/w/index.php?search=' + q],
    ['ويكيميديا كومنز', 'https://commons.wikimedia.org/w/index.php?search=' + e + '&title=Special:MediaSearch&type=image'],
    ['أرشيف الإنترنت', 'https://archive.org/search?query=' + q],
    ['جوجل للفنون والثقافة', 'https://artsandculture.google.com/search?q=' + e],
    ['المكتبة الرقمية العالمية (مكتبة الكونجرس)', 'https://www.loc.gov/search/?q=' + e + '+Egypt'],
    ['كتب جوجل', 'https://www.google.com/search?tbm=bks&q=' + q]
  ];
  if (it.un) L.unshift(['ملف العنصر في اليونسكو', 'https://ich.unesco.org/ar/state/egypt-EG']);
  return L.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('');
}
async function item(id) {
  const it = BYID[id]; if (!it) return notFound();
  const c = CATS[it.c], texty = TEXTY.has(it.s);
  const rel = DATA.filter(i => i.id !== id && i.s === it.s && i.c === it.c).sort(() => .5 - Math.random()).slice(0, 4);
  document.title = it.t + ' — الأرشيف الحي';
  app.innerHTML = `<article class="fade">
  <header class="it-head nar"><small><a href="#/c/${it.c}" style="color:${c.c1}">${esc(c.n)}</a></small><h1>${esc(it.t)}</h1>
    <div class="sub">${esc(it.s)} · <a href="#/g/${encodeURIComponent(it.g)}">${esc(it.g)}</a></div>
    ${it.un ? '<span class="badge">مدرج على قوائم اليونسكو للتراث غير المادي</span>' : '<span class="badge draft">مدخل تعريفي يحتاج توثيقًا ميدانيًا</span>'}</header>
  <div class="w"><div class="hero-img" id="himg" style="background:${grad(it)}">${texty ? `<div class="q">${esc(it.t)}</div>` : '<div class="q" style="opacity:.25;font-size:clamp(90px,16vw,200px)">' + esc(it.t.replace(/^ال/, '').charAt(0)) + '</div>'}</div><div class="credit" id="hcred"></div></div>
  <div class="nar">
    <p class="lead">${esc(it.d)}</p>
    <div id="wiki"></div>
    <div class="blk" id="galblk" hidden><h2>صور من الأرشيف المفتوح</h2><p>من ويكيميديا كومنز، اضغط على أي صورة لمصدرها وترخيصها.</p><div class="gal" id="gal"></div></div>
    <div class="blk"><h2>ابحث عن المادة الأصلية</h2><p>روابط بحث مباشرة في أهم الأرشيفات والمكتبات المفتوحة.</p><div class="src">${srcLinks(it)}</div></div>
    <dl class="meta"><dt>التصنيف</dt><dd>${esc(c.n)} — ${esc(it.s)}</dd><dt>النطاق الجغرافي</dt><dd>${esc(it.g)}</dd><dt>حالة التوثيق</dt><dd>${it.un ? 'موثق في قوائم اليونسكو' : 'مدخل تعريفي من المعرفة العامة، بانتظار التوثيق الميداني'}</dd></dl>
    <div class="share"><button id="copy">انسخ رابط العنصر</button></div>
  </div>
  ${rel.length ? `<section class="sec"><div class="head w"><h2>من نفس الباب.</h2></div><div class="w grid">${rel.map(card).join('')}</div></section>` : ''}
  </article>`;
  $('#copy').onclick = async () => { try { await navigator.clipboard.writeText(location.href); toast('اتنسخ الرابط'); } catch { toast(location.href); } };
  observeImgs();
  if (texty) return;
  const [w, cm] = await Promise.all([wiki(it), commons(it)]);
  if (BYID[id] !== it || !location.hash.includes(id)) return;
  let hero = w?.img ? {src: w.img, credit: 'الصورة: ويكيبيديا', page: w.url} : (cm?.[0] ? {src: cm[0].src, credit: 'الصورة: ويكيميديا كومنز' + (cm[0].by ? ' — ' + cm[0].by : '') + (cm[0].lic ? ' — ' + cm[0].lic : ''), page: cm[0].page} : null);
  if (hero) { const img = new Image(); img.alt = it.t; img.referrerPolicy = 'no-referrer'; img.onload = () => img.classList.add('ok'); img.src = hero.src; $('#himg').prepend(img);
    $('#hcred').innerHTML = `<a href="${esc(hero.page)}" target="_blank" rel="noopener">${esc(hero.credit)}</a>`; }
  if (w?.x) $('#wiki').innerHTML = `<div class="wiki"><h3>من ويكيبيديا: ${esc(w.t)}</h3><p>${esc(w.x)}</p><a href="${esc(w.url)}" target="_blank" rel="noopener">اقرأ المقال كاملًا ›</a></div>`;
  const g = (cm || []).filter(x => x.src !== hero?.src);
  if (g.length && it.e) { $('#galblk').hidden = false;
    $('#gal').innerHTML = g.map(x => `<figure><a href="${esc(x.page)}" target="_blank" rel="noopener"><img src="${esc(x.src)}" alt="" loading="lazy" referrerpolicy="no-referrer"></a><figcaption>${esc([x.by, x.lic].filter(Boolean).join(' — ') || 'ويكيميديا كومنز')}</figcaption></figure>`).join(''); }
}
function all() { listPage({eyebrow: 'الأرشيف', title: 'كل العناصر', desc: 'تصفّح الأرشيف كله، أو اختار تصنيفًا أو محافظة.', items: DATA}); }
function about() {
  app.innerHTML = `<header class="ph-head w fade"><small style="color:var(--link)">عن الأرشيف</small><h1>ذاكرة الناس،<br>مفتوحة للجميع.</h1></header>
  <div class="nar about fade"><p>الأرشيف الحي مشروع لجمع المأثورات الشعبية المصرية في مكان واحد سهل الوصول، مصنفة على تصنيف أطلس المأثورات الشعبية المصري: المعتقدات والمعارف الشعبية، العادات والتقاليد، الأدب الشعبي، الفنون الشعبية، والثقافة المادية.</p>
  <p>العناصر المدرجة على قوائم اليونسكو موثقة من مصدرها الرسمي. باقي العناصر مداخل تعريفية مكتوبة من المعرفة العامة، والمقصود منها أن تكون نقطة بداية للبحث والتوثيق الميداني، لا بديلًا عنه.</p>
  <p>الصور والمقتطفات تأتي مباشرة من ويكيبيديا العربية وويكيميديا كومنز بتراخيصها المفتوحة، ويُذكر مصدر كل صورة تحتها. وفي صفحة كل عنصر روابط للبحث عنه في أهم الأرشيفات الرقمية المفتوحة.</p></div><div style="height:80px"></div>`;
}
function notFound() { app.innerHTML = '<div class="empty">الصفحة دي مش موجودة. <a href="#/">ارجع للرئيسية</a></div>'; }

/* ---------- router ---------- */
function route() {
  const h = location.hash.replace(/^#\/?/, ''), [p, a] = [h.split('/')[0], decodeURIComponent((h.split('/').slice(1).join('/') || '').split('?')[0])];
  document.title = 'الأرشيف الحي للمأثورات الشعبية المصرية';
  window.scrollTo(0, 0);
  if (!p) home(); else if (p === 'c') category(a); else if (p === 'g') governorate(a); else if (p === 'i') item(a);
  else if (p === 'col') collection(a); else if (p === 's') search(a); else if (p === 'all') all(); else if (p === 'about') about(); else notFound();
}
$('#sform').addEventListener('submit', e => { e.preventDefault(); const q = $('#sq').value.trim(); if (q) location.hash = '#/s/' + encodeURIComponent(q); });
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('show'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('show'), 2200); }
fetch('data.json').then(r => r.json()).then(d => {
  DATA = d; d.forEach(i => { BYID[i.id] = i; BYTITLE[i.t] = i; });
  window.addEventListener('hashchange', route); route();
}).catch(() => { app.innerHTML = '<div class="empty">تعذّر تحميل الأرشيف. حدّث الصفحة.</div>'; });
})();

(() => {
'use strict';
const CATS = {
  arts:    {n:'الفنون الشعبية', d:'الربابة والمزمار، التنورة والتحطيب، الأراجوز وخيال الظل، وألعاب الحواري.', col:'#e5007d', st:'مكتمل'},
  mat:     {n:'الثقافة المادية', d:'الخيامية والفخار والنسيج، الأكل المصري، الأزياء والعمارة والأدوات.', col:'#d52b1e', st:'قيد التعميق'},
  customs: {n:'العادات والتقاليد', d:'من السبوع للأربعين، فانوس رمضان وكحك العيد، والموالد في كل محافظة.', col:'#c98a00', st:'قيد التعميق'},
  beliefs: {n:'المعتقدات والمعارف', d:'الخرزة الزرقاء والطب الشعبي، الأولياء والنذور، والنوات والشهور القبطية.', col:'#22307f', st:'قيد التعميق'},
  lit:     {n:'الأدب الشعبي', d:'أمثال على كل لسان، ألغاز وحكايات وسير ومواويل، ونداءات الباعة.', col:'#00958d', st:'قيد التعميق'}
};
const ORDER = ['arts','mat','customs','beliefs','lit'];
const GOV=[['القاهرة',30.04,31.24],['الجيزة',30.01,31.21],['القليوبية',30.46,31.18],['الإسكندرية',31.2,29.92],['البحيرة',31.04,30.47],['مطروح',31.35,27.24],['كفر الشيخ',31.11,30.94],['الغربية',30.79,31.0],['المنوفية',30.56,31.01],['الدقهلية',31.04,31.38],['دمياط',31.42,31.81],['الشرقية',30.59,31.5],['بورسعيد',31.26,32.3],['الإسماعيلية',30.6,32.27],['السويس',29.97,32.53],['شمال سيناء',31.13,33.8],['جنوب سيناء',28.24,33.62],['الفيوم',29.31,30.84],['بني سويف',29.07,31.1],['المنيا',28.11,30.74],['أسيوط',27.18,31.18],['الوادي الجديد',25.44,30.55],['سوهاج',26.56,31.69],['قنا',26.16,32.73],['الأقصر',25.69,32.64],['أسوان',24.09,32.9],['البحر الأحمر',27.26,33.81],['عموم مصر',0,0]];
const TEXTY = new Set(['المثل الشعبي','اللغز الشعبي','نداءات الباعة','التعبيرات الشعبية','المحاذير','البشائر']);
const COLS = [
  {k:'unesco',n:'على قائمة اليونسكو',d:'العناصر المصرية المدرجة رسميًا في قوائم التراث غير المادي.',f:i=>i.un,rep:'u02',bg:'#17110d'},
  {k:'music',n:'آلات الطرب الشعبي',d:'ربابة ومزمار وأرغول وسمسمية وطار.',f:i=>i.s==='الآلات الموسيقية',rep:'r0521',bg:'#e5007d'},
  {k:'dance',n:'رقص وحركة',d:'التنورة والمرماح والكف والدحية والضمة.',f:i=>i.s==='الرقص الشعبي',rep:'r0535',bg:'#22307f'},
  {k:'stage',n:'فرجة الموالد',d:'الأراجوز وخيال الظل وصندوق الدنيا والحاوي.',f:i=>i.s==='فنون الأداء'||i.s==='مسرح العرائس',rep:'r0547',bg:'#d52b1e'},
  {k:'games',n:'ألعاب الحواري',d:'السيجة والطاولة والبلي والطيارة الورق.',f:i=>i.s==='الألعاب الشعبية',rep:'r0558',bg:'#00958d'},
  {k:'visual',n:'فن الشارع الشعبي',d:'الوشم ورسم الكارو وزخرفة البيوت النوبية.',f:i=>i.s==='الفنون التشكيلية الشعبية',rep:'r0582',bg:'#c98a00'},
  {k:'mawalid',n:'موالد مصر',d:'من طنطا لدسوق للأقصر وقنا.',f:i=>i.s==='الموالد',bg:'#5b2a86'},
  {k:'kitchen',n:'المطبخ المصري',d:'الفول والملوخية والكشري وحلويات المواسم.',f:i=>i.s==='الطعام',bg:'#a1461c'},
  {k:'proverbs',n:'أمثال على كل لسان',d:'حكمة الناس في جملة.',f:i=>i.s==='المثل الشعبي',bg:'#17110d'}
];
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = n => Number(n).toLocaleString('ar-EG');
const norm = s => String(s||'').replace(/[ً-ْ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').toLowerCase();
const objNo = id => (id.startsWith('u') ? 'U-' : 'A-') + id.replace(/\D/g,'').padStart(4,'0');
let DATA = [], BYID = {};

/* ---------- live media from Wikipedia & Wikimedia Commons ---------- */
const cache = (() => { try { return JSON.parse(localStorage.getItem('fa2') || '{}'); } catch { return {}; } })();
let st; const save = () => { clearTimeout(st); st = setTimeout(() => { try { localStorage.setItem('fa2', JSON.stringify(cache)); } catch {} }, 600); };
const Q = []; let act = 0;
const enq = fn => new Promise(res => { Q.push(() => fn().then(res, () => res(null))); pump(); });
function pump(){ while (act < 4 && Q.length) { act++; Q.shift()().finally(() => { act--; pump(); }); } }
const toks = t => norm(t).split(/[\s:()،,\-]+/).map(w => w.replace(/^(ال|وال|بال)/,'')).filter(w => w.length >= 3 && !['مصر','صناعه','الشعبي','شعبي','منتجات'].includes(w));
const rel = (a, b) => { const T = toks(a), B = norm(b); return T.length && T.some(w => B.includes(w)); };
async function wikiAr(it){
  const k = 'a' + it.id; if (k in cache) return cache[k];
  return enq(async () => {
    const r = await fetch('https://ar.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=3&redirects=1&prop=pageimages|extracts|info&piprop=thumbnail&pithumbsize=1200&exintro=1&explaintext=1&exsentences=4&inprop=url&gsrsearch=' + encodeURIComponent(it.t.replace(/[()]/g,' ')));
    const j = await r.json(); const ps = Object.values(j?.query?.pages || {}).sort((a,b) => a.index - b.index);
    const p = ps.find(p => rel(it.t, p.title));
    return cache[k] = p ? {t:p.title, url:p.fullurl, x:(p.extract||'').trim(), img:p.thumbnail?.source||''} : null;
  }).finally(save);
}
async function wikiEn(it){
  if (!it.e) return null;
  const k = 'e' + it.id; if (k in cache) return cache[k];
  return enq(async () => {
    const r = await fetch('https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=1&redirects=1&prop=pageimages|extracts|info&piprop=thumbnail&pithumbsize=1200&exintro=1&explaintext=1&exsentences=3&inprop=url&gsrsearch=' + encodeURIComponent(it.e));
    const j = await r.json(); const p = Object.values(j?.query?.pages || {})[0];
    return cache[k] = p ? {t:p.title, url:p.fullurl, x:(p.extract||'').trim(), img:p.thumbnail?.source||''} : null;
  }).finally(save);
}
async function commons(it, n = 10){
  const k = 'c' + it.id; if (k in cache) return cache[k];
  return enq(async () => {
    const r = await fetch('https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&prop=imageinfo&iiprop=url|extmetadata|mime&iiurlwidth=1000&gsrlimit=' + n + '&gsrsearch=' + encodeURIComponent((it.e || it.t) + ' filetype:bitmap'));
    const j = await r.json(); const ps = Object.values(j?.query?.pages || {}).sort((a,b) => a.index - b.index);
    const strip = h => new DOMParser().parseFromString(String(h||''), 'text/html').body.textContent.trim().slice(0, 70);
    return cache[k] = ps.map(p => { const ii = p.imageinfo?.[0]; if (!ii || !/jpe?g|png|webp/.test(ii.mime)) return null;
      return {src:ii.thumburl||ii.url, page:ii.descriptionurl, by:strip(ii.extmetadata?.Artist?.value), lic:strip(ii.extmetadata?.LicenseShortName?.value)}; }).filter(Boolean);
  }).finally(save);
}
async function photo(it){
  if (TEXTY.has(it.s)) return null;
  const a = await wikiAr(it); if (a?.img) return {src:a.img, page:a.url, credit:'ويكيبيديا العربية'};
  const e = await wikiEn(it); if (e?.img) return {src:e.img, page:e.url, credit:'ويكيبيديا'};
  if (it.e) { const c = await commons(it, 4); if (c?.[0]) return {src:c[0].src, page:c[0].page, credit:'ويكيميديا كومنز' + (c[0].by ? ' — ' + c[0].by : '')}; }
  return null;
}
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); fill(e.target); } }), {rootMargin:'400px'}) : null;
async function fill(el){
  const it = BYID[el.dataset.img]; if (!it) return;
  const p = await photo(it); if (!p || !el.isConnected) return;
  const im = new Image(); im.alt = ''; im.referrerPolicy = 'no-referrer'; im.decoding = 'async';
  im.onload = () => im.classList.add('ok'); im.src = p.src; el.prepend(im);
}
const watch = () => document.querySelectorAll('[data-img]').forEach(el => io ? io.observe(el) : fill(el));

/* ---------- components ---------- */
const colOf = it => (CATS[it.c] || CATS.arts).col;
const glyph = t => esc(String(t).replace(/^ال/,'').charAt(0));
const arch = it => `<a class="ac fade" href="#/i/${it.id}"><div class="arch" style="background:${colOf(it)}" data-img="${it.id}"><span class="gl">${glyph(it.t)}</span><span class="no">${objNo(it.id)}</span></div><small>${esc(it.s)}</small><h3>${esc(it.t)}</h3></a>`;
function card(it){
  const t = TEXTY.has(it.s);
  return `<a class="card fade" href="#/i/${it.id}"><div class="th" style="background:${colOf(it)}" ${t ? '' : `data-img="${it.id}"`}>${t ? `<span class="q">${esc(it.t)}</span>` : `<span class="gl">${glyph(it.t)}</span>`}</div>
  <div class="b"><small>${esc(it.s)} · ${esc(it.g)}</small><h3>${esc(it.t)}</h3><p>${esc(it.w || it.d)}</p>${it.w ? '<span class="deep">صفحة موثقة كاملة</span>' : ''}</div></a>`;
}
let LS = null;
function list({over, color, title, desc, items, chips = ''}){
  LS = {items, n: 24};
  app.innerHTML = `<header class="lh w fade"><div class="over" style="color:${color || 'var(--magenta)'}">${esc(over)}</div><h1>${esc(title)}</h1><p>${esc(desc)}</p>${chips}</header>
  <div class="w"><div class="count">${num(items.length)} عنصر</div><div class="grid" id="grid"></div></div><div class="more"><button class="btn p" id="more" hidden>عرض المزيد</button></div>`;
  draw(); $('#more').onclick = () => { LS.n += 24; draw(); };
}
function draw(){ const {items, n} = LS; $('#grid').innerHTML = items.length ? items.slice(0, n).map(card).join('') : '<div class="empty">مفيش نتائج.</div>'; $('#more').hidden = items.length <= n; watch(); }

/* ---------- map ---------- */
const P = (lon, lat) => [(lon - 24.6) * 44, (31.9 - lat) * 44];
const pts = a => a.map(p => P(...p).map(v => v.toFixed(1)).join(',')).join(' ');
const OUT=[[25.15,31.57],[27.24,31.35],[28.95,30.83],[29.9,31.2],[30.4,31.45],[31.0,31.6],[31.8,31.52],[32.3,31.27],[33.2,31.1],[33.8,31.13],[34.25,31.3],[34.9,29.5],[34.6,28.6],[34.25,27.73],[33.6,28.24],[33.1,29.05],[32.55,29.97],[32.35,29.6],[32.65,29.1],[33.1,28.35],[33.8,27.25],[33.94,26.75],[34.28,26.1],[34.9,25.07],[35.48,23.95],[35.8,23.9],[36.6,22.2],[31.4,22.0],[25.0,22.0],[25.0,29.25],[24.9,30.4],[25.15,31.57]];
const NILE=[[31.6,22.0],[32.5,23.2],[32.9,24.09],[32.93,24.45],[32.87,24.98],[32.55,25.29],[32.64,25.69],[32.73,26.16],[32.25,26.05],[31.69,26.56],[31.18,27.18],[30.74,28.11],[31.1,29.07],[31.24,30.04],[31.15,30.3]];
const NB=[[[31.15,30.3],[30.9,30.6],[30.6,31.0],[30.42,31.4]],[[31.15,30.3],[31.2,30.7],[31.38,31.04],[31.81,31.42]]];
const LBL = new Set(['القاهرة','الإسكندرية','مطروح','أسيوط','الأقصر','أسوان','الوادي الجديد','البحر الأحمر','شمال سيناء','بورسعيد','قنا','المنيا','سوهاج']);
function map(cnt){
  return `<svg id="map" viewBox="0 0 560 520" role="img" aria-label="خريطة مصر"><polygon class="land" points="${pts(OUT)}"/><polygon class="lake" points="${pts([[32.9,24.0],[32.6,23.4],[31.8,22.2],[31.4,22.05],[32.2,23.0],[32.7,23.8]])}"/><polyline class="nile" points="${pts(NILE)}"/>${NB.map(b => `<polyline class="nile" points="${pts(b)}"/>`).join('')}` +
  GOV.filter(g => g[1]).map(([n, lat, lon]) => { const [x, y] = P(lon, lat), c = cnt[n] || 0, r = c ? Math.min(15, 4 + Math.sqrt(c) * 2.6) : 3;
    return `<a href="#/g/${encodeURIComponent(n)}" aria-label="${esc(n)}: ${c}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}"/>${LBL.has(n) ? `<text x="${(x - r - 5).toFixed(1)}" y="${(y + 4).toFixed(1)}">${esc(n)}</text>` : ''}</a>`; }).join('') + '</svg>';
}

/* ---------- views ---------- */
function home(){
  const arts = DATA.filter(i => i.c === 'arts' && i.w);
  const feat = BYID['u02'];
  const provs = DATA.filter(i => i.s === 'المثل الشعبي'), pv = provs[Math.floor(Date.now() / 864e5) % provs.length];
  const cc = {}, gc = {}; DATA.forEach(i => { cc[i.c] = (cc[i.c] || 0) + 1; gc[i.g] = (gc[i.g] || 0) + 1; });
  const pick = ['u02','u03','r0521','r0535','r0547','r0522','r0537','r0558'].map(id => BYID[id]).filter(Boolean);
  app.innerHTML = `
  <section class="hero"><div class="w">
    <div class="fade"><div class="over">أرشيف مفتوح للمأثورات الشعبية</div>
      <h1>تراث مصر،<br><em>حيّ.</em></h1>
      <p>من التحطيب للربابة، ومن الأراجوز لخيال الظل. أرشيف يجمع ما يصنعه الناس ويغنّونه ويلعبونه، بصور ومصادر حقيقية.</p>
      <div class="ctas"><a class="btn p" href="#/c/arts">ادخل الفنون الشعبية</a><a class="btn s" href="#/col/unesco">قائمة اليونسكو</a></div>
      <div class="stats"><div><b>${num(DATA.length)}</b><span>عنصر</span></div><div><b>${num(arts.length)}</b><span>صفحة موثقة</span></div><div><b>${num(Object.keys(gc).length - 1)}</b><span>محافظة</span></div></div>
    </div>
    <a href="#/i/${feat.id}" class="fade" style="text-decoration:none"><figure class="frame arch" style="margin:0" data-img="${feat.id}"><div class="ph">${glyph(feat.t)}</div><figcaption><span class="kufi">قطعة ${objNo(feat.id)} · يونسكو ٢٠١٦</span><b>${esc(feat.t)}</b>فن العصا في الصعيد</figcaption></figure></a>
  </div></section>
  <section class="sec band m"><div class="w">
    <div class="sh"><div><h2>الفنون الشعبية.</h2><p>${num(arts.length)} عنصر موثق بالكامل: آلات ورقص وفرجة وألعاب وفن شارع، لكل واحد صفحة كاملة.</p></div><a href="#/c/arts">كل الفنون ›</a></div>
    <div class="arches">${pick.map(arch).join('')}</div>
  </div></section>
  <section class="sec"><div class="w">
    <div class="sh"><div><h2>مجموعات.</h2><p>مداخل مختارة إلى الأرشيف.</p></div></div>
    <div class="rail" id="rail">${COLS.map(c => { const items = DATA.filter(c.f), rep = c.rep ? BYID[c.rep] : null;
      return `<a class="col" href="#/col/${c.k}" style="background:${c.bg}"><div class="bg" ${rep ? `data-img="${rep.id}"` : ''}></div><small>${num(items.length)} عنصر</small><div><h3>${esc(c.n)}</h3><p>${esc(c.d)}</p></div></a>`; }).join('')}</div>
    <div class="railnav"><button data-d="1" aria-label="السابق">›</button><button data-d="-1" aria-label="التالي">‹</button></div>
  </div></section>
  <section class="sec band k prov"><div class="nar"><div class="over" style="color:var(--saffron);justify-content:center">مثل اليوم</div><q>${esc(pv.t)}</q><p>${esc(pv.d)}</p></div></section>
  <section class="sec"><div class="w">
    <div class="sh"><div><h2>خمسة أبواب.</h2><p>على تصنيف أطلس المأثورات الشعبية المصري.</p></div></div>
    <div class="cats">${ORDER.map(k => { const c = CATS[k]; return `<a class="cb" href="#/c/${k}" style="background:${c.col}"><span class="st">${c.st}</span><div><h3>${c.n}</h3><p>${c.d}</p></div><b>${num(cc[k] || 0)}</b></a>`; }).join('')}</div>
  </div></section>
  <section class="sec" style="background:var(--paper2)"><div class="w mapwrap">
    <div>${map(gc)}</div>
    <div><h2 style="font-size:clamp(40px,6vw,72px)">من كل محافظة.</h2><p style="font-size:19px;color:var(--mute);margin:10px 0 24px">اختار محافظتك وشوف تراثها.</p>
      <div class="govs">${GOV.map(g => g[0]).sort((a, b) => (gc[b] || 0) - (gc[a] || 0)).map(n => `<a href="#/g/${encodeURIComponent(n)}">${esc(n)}<span>${num(gc[n] || 0)}</span></a>`).join('')}</div></div>
  </div></section>`;
  document.querySelectorAll('.railnav button').forEach(b => b.onclick = () => $('#rail').scrollBy({left: b.dataset.d * 330, behavior: 'smooth'}));
  watch();
}
function category(k){
  const c = CATS[k]; if (!c) return nf();
  const all = DATA.filter(i => i.c === k).sort((a, b) => (!!b.w) - (!!a.w));
  const subs = {}; all.forEach(i => subs[i.s] = (subs[i.s] || 0) + 1);
  const sub = decodeURIComponent((location.hash.split('?s=')[1]) || '');
  const items = sub ? all.filter(i => i.s === sub) : all;
  list({over: c.st === 'مكتمل' ? 'باب موثق بالكامل' : 'باب قيد التعميق', color: c.col, title: c.n, desc: c.d, items,
    chips: `<div class="chips"><a class="chip${sub ? '' : ' on'}" href="#/c/${k}">الكل</a>${Object.entries(subs).sort((a, b) => b[1] - a[1]).map(([s, n]) => `<a class="chip${s === sub ? ' on' : ''}" href="#/c/${k}?s=${encodeURIComponent(s)}">${esc(s)}<span>${num(n)}</span></a>`).join('')}</div>`});
}
function gov(n){ const items = DATA.filter(i => i.g === n).sort((a, b) => (!!b.w) - (!!a.w)); list({over:'محافظة', title:n, desc: n === 'عموم مصر' ? 'عناصر منتشرة في أنحاء مصر ولا ترتبط بمحافظة بعينها.' : 'تراث ' + n + ' في الأرشيف.', items}); }
function coll(k){ const c = COLS.find(x => x.k === k); if (!c) return nf(); list({over:'مجموعة', color:c.bg, title:c.n, desc:c.d, items: DATA.filter(c.f).sort((a, b) => (!!b.w) - (!!a.w))}); }
function search(q){
  $('#sq').value = q; const n = norm(q);
  const items = n ? DATA.filter(i => norm([i.t, i.d, i.w, i.s, i.g].join(' ')).includes(n)).sort((a, b) => (norm(b.t).includes(n)) - (norm(a.t).includes(n)) || (!!b.w) - (!!a.w)) : [];
  list({over:'بحث', title:'«' + q + '»', desc: items.length ? 'نتائج البحث في الأرشيف.' : 'جرّب كلمة أبسط، أو ادخل من الأبواب الخمسة.', items});
}
function links(it){
  const q = encodeURIComponent(it.t), e = encodeURIComponent(it.e || it.t);
  return [
    it.un && ['ملف مصر في اليونسكو', 'https://ich.unesco.org/ar/state/egypt-EG'],
    ['ويكيبيديا العربية', 'https://ar.wikipedia.org/w/index.php?search=' + q],
    it.e && ['ويكيبيديا الإنجليزية', 'https://en.wikipedia.org/w/index.php?search=' + e],
    ['ويكيميديا كومنز', 'https://commons.wikimedia.org/w/index.php?title=Special:MediaSearch&type=image&search=' + e],
    ['أرشيف الإنترنت', 'https://archive.org/search?query=' + e],
    ['جوجل للفنون والثقافة', 'https://artsandculture.google.com/search?q=' + e],
    ['مكتبة الكونجرس', 'https://www.loc.gov/search/?q=' + e + '+Egypt'],
    ['كتب جوجل', 'https://www.google.com/search?tbm=bks&q=' + q]
  ].filter(Boolean).map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('');
}
async function item(id){
  const it = BYID[id]; if (!it) return nf();
  const c = CATS[it.c], col = colOf(it), texty = TEXTY.has(it.s);
  const relIds = (it.r || []).map(x => BYID[x]).filter(Boolean);
  const more = relIds.length ? relIds : DATA.filter(x => x.id !== id && x.s === it.s).slice(0, 4);
  document.title = it.t + ' — الأرشيف الحي';
  const parts = it.w ? [['ما هو', it.w, 1], ['الأصل والتاريخ', it.h], ['الممارسة', it.p], ['أين تراه اليوم', it.l]] : [['ما هو', it.d, 1]];
  app.innerHTML = `<article>
  <header class="ih" style="background:${col}"><div class="w">
    <div class="fade"><div class="crumb"><a href="#/c/${it.c}">${esc(c.n)}</a> · ${esc(it.s)}</div><h1>${esc(it.t)}</h1><p class="tag">${esc((it.w || it.d).split('،')[0].split('.')[0])}.</p></div>
    ${texty ? '' : `<div class="fade"><figure class="frame arch" style="margin:0" id="hf"><div class="ph">${glyph(it.t)}</div></figure><div class="credit" id="hc"></div></div>`}
  </div></header><div class="khay"></div>
  <div class="w body">
    <div>
      ${parts.filter(p => p[1]).map((p, i) => `<section class="part fade"><div class="n">${num(i + 1)}</div><h2>${p[0]}</h2><p class="${p[2] ? 'lead' : ''}">${esc(p[1])}</p></section>`).join('')}
      <div id="wk"></div>
      <section class="part" id="gb" hidden><div class="n">${num(parts.filter(p => p[1]).length + 1)}</div><h2>من الأرشيف المفتوح</h2><p style="color:var(--mute);font-size:16px;margin-bottom:16px">صور بتراخيص مفتوحة من ويكيميديا كومنز. اضغط على أي صورة لمصدرها.</p><div class="gal" id="gal"></div></section>
      <section class="part"><h2>ابحث عن المادة الأصلية</h2><p style="color:var(--mute);font-size:16px;margin-bottom:16px">روابط مباشرة إلى أهم الأرشيفات والمكتبات الرقمية المفتوحة.</p><div class="src">${links(it)}</div></section>
    </div>
    <aside class="label"><div class="no">قطعة رقم ${objNo(it.id)}</div><b>${esc(it.t)}</b><dl>
      <div><dt>الباب</dt><dd>${esc(c.n)}</dd></div><div><dt>النوع</dt><dd>${esc(it.s)}</dd></div>
      <div><dt>الإقليم</dt><dd><a href="#/g/${encodeURIComponent(it.g)}">${esc(it.g)}</a></dd></div>
      <div><dt>حالة التوثيق</dt><dd><span class="status" style="background:${it.un ? '#00958d' : it.w ? '#e5007d' : '#6b6157'}">${it.un ? 'مدرج في اليونسكو' : it.w ? 'صفحة تعريفية كاملة' : 'مدخل تمهيدي'}</span></dd></div>
      <div><dt>مشاركة</dt><dd><button id="cp" style="font:700 14px var(--kufi);color:var(--magenta);padding:0">انسخ رابط القطعة</button></dd></div></dl></aside>
  </div>
  ${more.length ? `<section class="sec" style="padding-top:20px"><div class="w"><div class="sh"><h2>قطع مرتبطة.</h2></div><div class="arches">${more.map(arch).join('')}</div></div></section>` : ''}
  </article>`;
  $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(location.href); toast('اتنسخ الرابط'); } catch { toast(location.href); } };
  watch();
  if (texty) return;
  const [a, e, cm] = await Promise.all([wikiAr(it), wikiEn(it), it.e ? commons(it) : Promise.resolve(null)]);
  if (!location.hash.endsWith(id)) return;
  const hero = a?.img ? {src:a.img, page:a.url, cr:'ويكيبيديا العربية'} : e?.img ? {src:e.img, page:e.url, cr:'ويكيبيديا'} : cm?.[0] ? {src:cm[0].src, page:cm[0].page, cr:'ويكيميديا كومنز' + (cm[0].by ? ' — ' + cm[0].by : '') + (cm[0].lic ? ' · ' + cm[0].lic : '')} : null;
  if (hero) { const im = new Image(); im.alt = it.t; im.referrerPolicy = 'no-referrer'; im.onload = () => im.classList.add('ok'); im.src = hero.src; $('#hf').prepend(im); $('#hc').innerHTML = `الصورة: <a href="${esc(hero.page)}" target="_blank" rel="noopener">${esc(hero.cr)}</a>`; }
  const w = a?.x ? {...a, ar:1} : e?.x ? e : null;
  if (w) $('#wk').innerHTML = `<div class="wiki fade"><h3>${w.ar ? 'من ويكيبيديا العربية' : 'من ويكيبيديا الإنجليزية'} — ${esc(w.t)}</h3><p ${w.ar ? '' : 'lang="en"'}>${esc(w.x)}</p><a href="${esc(w.url)}" target="_blank" rel="noopener">اقرأ المقال كاملًا ›</a></div>`;
  const g = (cm || []).filter(x => x.src !== hero?.src);
  if (g.length) { $('#gb').hidden = false; $('#gal').innerHTML = g.map(x => `<figure><a href="${esc(x.page)}" target="_blank" rel="noopener"><img src="${esc(x.src)}" alt="" loading="lazy" referrerpolicy="no-referrer"></a><figcaption>${esc([x.by, x.lic].filter(Boolean).join(' · ') || 'ويكيميديا كومنز')}</figcaption></figure>`).join(''); }
}
function identity(){
  const sw = [['حبر','#17110d'],['ورق متحفي','#f3ede3;color:#17110d'],['فوشيا المولد','#e5007d'],['أحمر الخيامية','#d52b1e'],['زعفران','#f6b400;color:#17110d'],['فيروزي القيشاني','#00958d'],['نيلة','#22307f']];
  app.innerHTML = `<header class="lh w fade"><div class="over">دليل الهوية</div><h1>متحف معاصر<br>بجرأة المولد.</h1><p>هوية تجمع هدوء المتحف ووضوحه، مع ألوان زينة الموالد والخيامية.</p></header>
  <div class="nar about fade"><h2 style="font-size:44px">الألوان</h2><div class="id-sw">${sw.map(([n, c]) => `<div style="background:${c}">${n}</div>`).join('')}</div>
  <h2 style="font-size:44px">الخطوط</h2><p><span style="font:400 40px var(--disp)">لاله‌زار</span> للعناوين، بروح يافطات الموالد والأفيشات المرسومة.<br><span style="font:700 24px var(--kufi)">ريم كوفي</span> للبطاقات والتسميات، كلافتات المتحف.<br><b>بلكس عربي</b> للنص الطويل، واضح ومريح.</p>
  <h2 style="font-size:44px;margin-top:30px">العناصر المتكررة</h2><p><b>القوس:</b> إطار كل صورة، مستلهم من المحراب وبوابات الخيامية.<br><b>شريط الخيامية:</b> معينات ملونة تفصل الأقسام.<br><b>خيط الزينة:</b> لمبات المولد أعلى كل صفحة.<br><b>بطاقة القطعة:</b> لكل عنصر رقم وبطاقة متحفية.</p></div><div class="khay" style="margin-top:60px"></div>`;
}
function about(){
  app.innerHTML = `<header class="lh w fade"><div class="over">عن الأرشيف</div><h1>ذاكرة الناس،<br>مفتوحة.</h1></header>
  <div class="nar about fade"><p>الأرشيف الحي يجمع المأثورات الشعبية المصرية على تصنيف أطلس المأثورات الشعبية المصري: المعتقدات والمعارف، العادات والتقاليد، الأدب الشعبي، الفنون الشعبية، والثقافة المادية.</p>
  <p>باب الفنون الشعبية مكتمل: لكل قطعة صفحة تشرح ما هي وأصلها وطريقة ممارستها وأين تُرى اليوم. باقي الأبواب قيد التعميق دفعة بعد دفعة.</p>
  <p>العناصر المدرجة في اليونسكو موثقة من مصدرها الرسمي. باقي الصفحات مداخل تعريفية تحتاج توثيقًا ميدانيًا، والصور تأتي مباشرة من ويكيبيديا وويكيميديا كومنز مع ذكر المصدر والترخيص تحت كل صورة.</p></div><div style="height:90px"></div>`;
}
const nf = () => app.innerHTML = '<div class="empty">الصفحة دي مش موجودة. <a href="#/">ارجع للرئيسية</a></div>';
function route(){
  const h = location.hash.replace(/^#\/?/, ''), seg = h.split('/'), p = seg[0], a = decodeURIComponent((seg.slice(1).join('/') || '').split('?')[0]);
  document.title = 'الأرشيف الحي — تراث مصر الشعبي'; window.scrollTo(0, 0);
  ({'': home, c: () => category(a), g: () => gov(a), i: () => item(a), col: () => coll(a), s: () => search(a), identity, about}[p] || nf)();
}
$('#sform').addEventListener('submit', e => { e.preventDefault(); const q = $('#sq').value.trim(); if (q) location.hash = '#/s/' + encodeURIComponent(q); });
function toast(t){ const e = $('#toast'); e.textContent = t; e.classList.add('show'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('show'), 2200); }
fetch('data.json').then(r => r.json()).then(d => { DATA = d; d.forEach(i => BYID[i.id] = i); addEventListener('hashchange', route); route(); })
  .catch(() => app.innerHTML = '<div class="empty">تعذّر تحميل الأرشيف. حدّث الصفحة.</div>');
})();

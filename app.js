(() => {
'use strict';
const CATS = {
  arts:    {n:'الفنون الشعبية', c:'#c2185b', d:'آلات ورقص وفرجة وألعاب وفن شارع.', rep:['u02','r0521','r0535','r0547']},
  mat:     {n:'الثقافة المادية', c:'#b4532a', d:'حرف ونسيج وفخار، أكل وأزياء وعمارة.', rep:[]},
  customs: {n:'العادات والتقاليد', c:'#9a7b0e', d:'الميلاد والزواج والموت، المواسم والموالد.', rep:[]},
  beliefs: {n:'المعتقدات والمعارف', c:'#2f4a8a', d:'التمائم والطب الشعبي والأولياء والنوات.', rep:[]},
  lit:     {n:'الأدب الشعبي', c:'#1f7a6c', d:'أمثال وألغاز وحكايات وسير ونداءات الباعة.', rep:[]}
};
const ORDER = ['arts','mat','customs','beliefs','lit'];
const TEXTY = new Set(['المثل الشعبي','اللغز الشعبي','نداءات الباعة','التعبيرات الشعبية','المحاذير','البشائر']);
const GOV=[['القاهرة',30.04,31.24],['الجيزة',30.01,31.21],['القليوبية',30.46,31.18],['الإسكندرية',31.2,29.92],['البحيرة',31.04,30.47],['مطروح',31.35,27.24],['كفر الشيخ',31.11,30.94],['الغربية',30.79,31.0],['المنوفية',30.56,31.01],['الدقهلية',31.04,31.38],['دمياط',31.42,31.81],['الشرقية',30.59,31.5],['بورسعيد',31.26,32.3],['الإسماعيلية',30.6,32.27],['السويس',29.97,32.53],['شمال سيناء',31.13,33.8],['جنوب سيناء',28.24,33.62],['الفيوم',29.31,30.84],['بني سويف',29.07,31.1],['المنيا',28.11,30.74],['أسيوط',27.18,31.18],['الوادي الجديد',25.44,30.55],['سوهاج',26.56,31.69],['قنا',26.16,32.73],['الأقصر',25.69,32.64],['أسوان',24.09,32.9],['البحر الأحمر',27.26,33.81]];
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = n => Number(n).toLocaleString('ar-EG');
const norm = s => String(s||'').replace(/[ً-ْ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').toLowerCase();
const ICON = {back:'<svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg>', out:'<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>'};
let DATA = [], BY = {}, MEDIA = {};
const pics = it => MEDIA[it.id] || [];
const pic = it => pics(it)[0]?.f || '';
const col = it => (CATS[it.c] || CATS.arts).c;
const isText = it => TEXTY.has(it.s);
const subsOf = k => { const m = new Map(); DATA.filter(i => i.c === k).forEach(i => m.set(i.s, (m.get(i.s) || 0) + 1)); return [...m].sort((a, b) => b[1] - a[1]); };
const rank = (a, b) => (!!pic(b)) - (!!pic(a)) || (!!b.w) - (!!a.w) || (!!b.un) - (!!a.un);

function setTab(t){ document.querySelectorAll('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.t === t)); }
const topbar = () => `<header class="top"><a class="mark" href="#/"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="6" r="4" fill="#1d1a17"/><path d="M16 10v8M16 18l-9 6M16 18l9 6M16 18v7" stroke="#1d1a17" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="7" cy="26" r="3" fill="#c2185b"/><circle cx="16" cy="27" r="3" fill="#b4532a"/><circle cx="25" cy="26" r="3" fill="#1f7a6c"/></svg>الأرشيف الحي</a><small>${num(DATA.length)} قطعة</small></header>`;
const nodeHTML = (it, i, extra = '') => isText(it)
  ? `<a class="node txt ${extra}" href="#/i/${it.id}" style="--i:${i};--c:${col(it)}"><span class="ph">${esc(it.t.length > 34 ? it.t.slice(0, 32) + '…' : it.t)}</span></a>`
  : `<a class="node ${extra}" href="#/i/${it.id}" style="--i:${i};--c:${col(it)}"><span class="ph">${pic(it) ? `<img src="${pic(it)}" alt="" loading="lazy">` : ''}</span>${esc(it.t)}</a>`;

/* ===== wires: curved lines from a parent element to children ===== */
function wire(level, from, kids){
  const box = level.getBoundingClientRect(), f = from.getBoundingClientRect();
  const x0 = f.left + f.width / 2 - box.left, y0 = f.bottom - box.top + 4;
  const paths = kids.map(k => { const r = k.getBoundingClientRect(); const x1 = r.left + r.width / 2 - box.left, y1 = r.top - box.top - 4, my = (y0 + y1) / 2;
    return `M${x0.toFixed(1)} ${y0.toFixed(1)} C${x0.toFixed(1)} ${my.toFixed(1)} ${x1.toFixed(1)} ${my.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`; });
  const svg = level.querySelector('.wires');
  svg.innerHTML = paths.map(d => `<path d="${d}"/>`).join('');
  svg.querySelectorAll('path').forEach(p => p.style.setProperty('--len', Math.ceil(p.getTotalLength())));
}

/* ===== TREE (home) ===== */
const T = {cat: null, sub: null};
function tree(){
  setTab('tree');
  const reps = ORDER.map(k => { const r = CATS[k].rep.map(id => BY[id]).find(x => x && pic(x)) || DATA.filter(i => i.c === k && pic(i)).sort(rank)[0]; return [k, r]; });
  const feat = DATA.filter(i => pic(i) && (i.w || i.un)).sort(() => Math.random() - .5).slice(0, 13);
  app.innerHTML = topbar() + `<section class="tree">
    <div class="trunk"><h1>تراث مصر الشعبي</h1><p>اختار فرع، وانزل لحد القطعة.</p><i id="root" class="knot"></i></div>
    <div class="lvl" id="l1"><svg class="wires"></svg><div class="nodes">${reps.map(([k, r], i) => `<button class="node big${T.cat === k ? ' on' : T.cat ? ' dim' : ''}" data-cat="${k}" style="--i:${i};--c:${CATS[k].c}"><span class="ph">${r && pic(r) ? `<img src="${pic(r)}" alt="">` : ''}</span>${CATS[k].n}<small>${num(DATA.filter(x => x.c === k).length)}</small></button>`).join('')}</div></div>
    <div class="lvl" id="l2"><svg class="wires"></svg></div>
    <div class="lvl" id="l3"><svg class="wires"></svg></div>
  </section>
  ${feat.length ? `<section class="strip"><h2>من الأرشيف</h2><div class="contact">${feat.map(it => `<a href="#/i/${it.id}"><img src="${pic(it)}" alt="" loading="lazy"><b>${esc(it.t)}</b></a>`).join('')}</div></section>` : ''}
  <p class="foot">الصور من ويكيميديا كومنز بتراخيص مفتوحة، واسم المصور والترخيص في صفحة كل قطعة. التصنيف على خطى أطلس المأثورات الشعبية المصري.</p>`;
  requestAnimationFrame(() => wire($('#l1'), $('#root'), [...document.querySelectorAll('#l1 .node')]));
  document.querySelectorAll('#l1 .node').forEach(b => b.onclick = () => openCat(b.dataset.cat));
  if (T.cat) openCat(T.cat, true);
}
function openCat(k, keep){
  if (!keep) T.sub = null;
  T.cat = k;
  document.querySelectorAll('#l1 .node').forEach(n => { n.classList.toggle('on', n.dataset.cat === k); n.classList.toggle('dim', n.dataset.cat !== k); n.style.animation = 'none'; n.style.opacity = ''; });
  const subs = subsOf(k), l2 = $('#l2');
  l2.innerHTML = `<svg class="wires"></svg><div class="pills">${subs.map(([s, n], i) => `<button class="pill${T.sub === s ? ' on' : ''}" data-s="${esc(s)}" style="--i:${i};--c:${CATS[k].c}"><i></i>${esc(s)}<span>${num(n)}</span></button>`).join('')}</div>`;
  $('#l3').innerHTML = '<svg class="wires"></svg>';
  requestAnimationFrame(() => wire(l2, document.querySelector(`#l1 .node[data-cat="${k}"]`), [...l2.querySelectorAll('.pill')]));
  l2.querySelectorAll('.pill').forEach(p => p.onclick = () => openSub(p.dataset.s));
  if (T.sub) openSub(T.sub, true); else if (!keep) l2.scrollIntoView({behavior: 'smooth', block: 'center'});
}
function openSub(s, keep){
  T.sub = s;
  const l2 = $('#l2'), l3 = $('#l3'), pill = [...l2.querySelectorAll('.pill')].find(p => p.dataset.s === s);
  l2.querySelectorAll('.pill').forEach(p => p.classList.toggle('on', p === pill));
  const items = DATA.filter(i => i.c === T.cat && i.s === s).sort(rank), show = items.slice(0, 12);
  l3.innerHTML = `<svg class="wires"></svg><div class="nodes">${show.map((it, i) => nodeHTML(it, i)).join('')}</div>${items.length > show.length ? `<a class="all" href="#/c/${T.cat}?s=${encodeURIComponent(s)}" style="--c:${CATS[T.cat].c}">كل ${num(items.length)} قطعة في ${esc(s)}</a>` : ''}`;
  requestAnimationFrame(() => wire(l3, pill, [...l3.querySelectorAll('.node')]));
  if (!keep) setTimeout(() => l3.scrollIntoView({behavior: 'smooth', block: 'start'}), 120);
}

/* ===== lists ===== */
function rowHTML(it){
  if (isText(it)) return `<a class="quote" href="#/i/${it.id}"><h3>${esc(it.t)}</h3><p>${esc(it.d)}</p></a>`;
  return `<a class="row" href="#/i/${it.id}" style="--c:${col(it)}"><span class="ph">${pic(it) ? `<img src="${pic(it)}" alt="" loading="lazy">` : esc(it.t.replace(/^ال/, '').charAt(0))}</span><div><h3>${esc(it.t)}</h3><p>${esc(it.w || it.d)}</p></div></a>`;
}
let L = null;
function listPage(head, items){
  L = {items, n: 30};
  app.innerHTML = head + `<div class="rows" id="rows"></div><button class="more" id="more" hidden>اعرض أكتر</button>`;
  const draw = () => { $('#rows').innerHTML = L.items.length ? L.items.slice(0, L.n).map(rowHTML).join('') : '<div class="empty">مفيش قطع هنا.</div>'; $('#more').hidden = L.items.length <= L.n; };
  draw(); $('#more').onclick = () => { L.n += 30; draw(); };
}
function branches(){
  setTab('b');
  app.innerHTML = topbar() + `<div class="ph-head"><h1>الأبواب</h1><p>خمسة أبواب على تصنيف أطلس المأثورات الشعبية.</p></div><div class="rows">${ORDER.map(k => { const c = CATS[k], r = DATA.filter(i => i.c === k && pic(i)).sort(rank)[0];
    return `<a class="row" href="#/c/${k}" style="--c:${c.c}"><span class="ph">${r ? `<img src="${pic(r)}" alt="">` : ''}</span><div><h3>${c.n}</h3><p>${c.d} ${num(DATA.filter(i => i.c === k).length)} قطعة.</p></div></a>`; }).join('')}</div>`;
}
function category(k){
  const c = CATS[k]; if (!c) return nf(); setTab('b');
  const sub = decodeURIComponent((location.hash.split('?s=')[1]) || '');
  const all = DATA.filter(i => i.c === k).sort(rank), items = sub ? all.filter(i => i.s === sub) : all;
  listPage(topbar() + `<div class="ph-head" style="--c:${c.c}"><div class="path"><a href="#/b">الأبواب</a></div><h1>${sub ? esc(sub) : c.n}</h1><p>${sub ? 'فرع من ' + c.n + '.' : c.d}</p></div>
    <div class="subs"><a class="${sub ? '' : 'on'}" href="#/c/${k}">الكل</a>${subsOf(k).map(([s]) => `<a class="${s === sub ? 'on' : ''}" href="#/c/${k}?s=${encodeURIComponent(s)}">${esc(s)}</a>`).join('')}</div>`, items);
}

/* ===== item ===== */
function links(it){
  const q = encodeURIComponent(it.t), e = encodeURIComponent(it.e || it.t);
  const L = [
    it.un && ['قائمة اليونسكو للتراث غير المادي', 'ملف مصر الرسمي', 'https://ich.unesco.org/ar/state/egypt-EG'],
    ['ويكيبيديا', 'المقال بالعربي', 'https://ar.wikipedia.org/w/index.php?search=' + q],
    ['ويكيميديا كومنز', 'كل الصور المفتوحة', 'https://commons.wikimedia.org/w/index.php?title=Special:MediaSearch&type=image&search=' + e],
    ['أرشيف الإنترنت', 'كتب وتسجيلات وأفلام قديمة', 'https://archive.org/search?query=' + e],
    ['جوجل للفنون والثقافة', 'مقتنيات المتاحف', 'https://artsandculture.google.com/search?q=' + e],
    ['مكتبة الكونجرس', 'صور ووثائق تاريخية', 'https://www.loc.gov/search/?q=' + e + '+Egypt'],
    ['كتب جوجل', 'مراجع ودراسات', 'https://www.google.com/search?tbm=bks&q=' + q]
  ].filter(Boolean);
  return `<div class="links">${L.map(([n, s, u]) => `<a href="${u}" target="_blank" rel="noopener"><span>${n}<small>${s}</small></span>${ICON.out}</a>`).join('')}</div>`;
}
function item(id){
  const it = BY[id]; if (!it) return nf(); setTab('');
  const c = CATS[it.c], ps = pics(it), text = isText(it);
  document.title = it.t + ' — الأرشيف الحي';
  const tabs = it.w ? [['نبذة', `<p>${esc(it.w)}</p><div id="wk"></div>`], ['التاريخ', `<p>${esc(it.h)}</p>`], ['الممارسة', `<p>${esc(it.p)}</p>`], ['فين تشوفه', `<p>${esc(it.l)}</p>`]]
                     : [['نبذة', `<p>${esc(it.d)}</p><div id="wk"></div>`]];
  tabs.push(['المصادر', links(it) + (ps.length ? `<h3 style="font-size:15px;margin:22px 0 10px">حقوق الصور</h3><ul class="credits">${ps.map(p => `<li><img src="${p.f}" alt=""><span>${esc(p.by || 'مصور غير مذكور')}${p.lic ? '، ' + esc(p.lic) : ''}. <a href="${esc(p.page)}" target="_blank" rel="noopener">صفحة الصورة</a></span></li>`).join('')}</ul>` : '')]);
  const rel = (it.r || []).map(x => BY[x]).filter(Boolean);
  const near = (rel.length ? rel : DATA.filter(x => x.id !== id && x.s === it.s).sort(rank)).slice(0, 10);
  app.innerHTML = `<article style="--c:${c.c}">
    <div class="gal" id="gal">${text || !ps.length ? `<div class="none" style="color:${c.c}">${esc(it.t)}</div>` :
      ps.map((p, i) => `<div class="sl${i ? '' : ' on'}"><img src="${p.f}" alt="${esc(it.t)}" ${i ? 'loading="lazy"' : ''}></div>`).join('') +
      `<div class="bars">${ps.map((p, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div><button class="tap r" aria-label="الصورة السابقة"></button><button class="tap l" aria-label="الصورة التالية"></button><div class="cr" id="cr"></div>`}
      <a class="back" href="javascript:history.back()" aria-label="رجوع">${ICON.back}</a></div>
    <div class="ititle"><div class="path"><a href="#/c/${it.c}">${c.n}</a> ‹ <a href="#/c/${it.c}?s=${encodeURIComponent(it.s)}">${esc(it.s)}</a></div><h1>${esc(it.t)}</h1>
      <div class="facts"><div>الإقليم<b><a href="#/g/${encodeURIComponent(it.g)}">${esc(it.g)}</a></b></div><div>الصور<b>${num(ps.length)}</b></div><div>التوثيق<b>${it.un ? 'اليونسكو' : it.w ? 'صفحة كاملة' : 'مدخل تمهيدي'}</b></div></div></div>
    <div class="itabs" role="tablist">${tabs.map((t, i) => `<button role="tab" class="${i ? '' : 'on'}" data-i="${i}">${t[0]}</button>`).join('')}</div>
    <div class="ipanel" id="panel">${tabs[0][1]}</div>
    ${!it.w && !it.un ? '<p class="note">مدخل تعريفي عام، لسه محتاج توثيق ميداني.</p>' : ''}
    ${near.length ? `<section class="near"><h2>من نفس الفرع</h2><div class="ring">${near.map((x, i) => nodeHTML(x, i)).join('')}</div></section>` : ''}
  </article>`;
  // tabs
  const panel = $('#panel');
  document.querySelectorAll('.itabs button').forEach(b => b.onclick = () => {
    document.querySelectorAll('.itabs button').forEach(x => x.classList.toggle('on', x === b));
    panel.innerHTML = tabs[b.dataset.i][1]; panel.style.animation = 'none'; panel.offsetWidth; panel.style.animation = '';
    if (b.dataset.i === '0') wiki(it);
  });
  // gallery
  if (ps.length && !text) {
    let k = 0; const sl = [...document.querySelectorAll('.gal .sl')], bars = [...document.querySelectorAll('.gal .bars i')];
    const show = n => { k = (n + ps.length) % ps.length; sl.forEach((s, i) => s.classList.toggle('on', i === k)); bars.forEach((b, i) => b.classList.toggle('on', i <= k));
      const p = ps[k]; $('#cr').innerHTML = `${esc(p.by || 'ويكيميديا كومنز')}${p.lic ? '، ' + esc(p.lic) : ''} · <a href="${esc(p.page)}" target="_blank" rel="noopener">المصدر</a>`; };
    $('.gal .tap.l').onclick = () => show(k + 1); $('.gal .tap.r').onclick = () => show(k - 1);
    let x0 = null; const g = $('#gal');
    g.addEventListener('touchstart', e => x0 = e.touches[0].clientX, {passive: true});
    g.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) show(k + (dx > 0 ? 1 : -1)); x0 = null; });
    show(0);
  }
  wiki(it);
}
const WK = {};
async function wiki(it){
  const box = $('#wk'); if (!box || isText(it)) return;
  try {
    if (!(it.id in WK)) {
      const r = await fetch('https://ar.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=1&prop=extracts|info&exintro=1&explaintext=1&exsentences=4&inprop=url&gsrsearch=' + encodeURIComponent(it.t));
      const p = Object.values((await r.json())?.query?.pages || {})[0];
      const ok = p && norm(p.title).split(' ').some(w => w.length > 2 && norm(it.t).includes(w.replace(/^ال/, '')));
      WK[it.id] = ok && p.extract ? {t: p.title, x: p.extract.trim(), u: p.fullurl} : null;
    }
    const w = WK[it.id]; if (w && $('#wk')) $('#wk').innerHTML = `<div class="wk"><b>من ويكيبيديا: ${esc(w.t)}</b>${esc(w.x)}<br><a href="${esc(w.u)}" target="_blank" rel="noopener">المقال كامل</a></div>`;
  } catch {}
}

/* ===== map / search ===== */
const P = (lon, lat) => [(lon - 24.6) * 44, (31.9 - lat) * 44];
const pts = a => a.map(p => P(...p).map(v => v.toFixed(1)).join(',')).join(' ');
const OUT=[[25.15,31.57],[27.24,31.35],[28.95,30.83],[29.9,31.2],[30.4,31.45],[31.0,31.6],[31.8,31.52],[32.3,31.27],[33.2,31.1],[33.8,31.13],[34.25,31.3],[34.9,29.5],[34.6,28.6],[34.25,27.73],[33.6,28.24],[33.1,29.05],[32.55,29.97],[32.35,29.6],[32.65,29.1],[33.1,28.35],[33.8,27.25],[33.94,26.75],[34.28,26.1],[34.9,25.07],[35.48,23.95],[35.8,23.9],[36.6,22.2],[31.4,22.0],[25.0,22.0],[25.0,29.25],[24.9,30.4],[25.15,31.57]];
const NILE=[[31.6,22.0],[32.5,23.2],[32.9,24.09],[32.93,24.45],[32.87,24.98],[32.55,25.29],[32.64,25.69],[32.73,26.16],[32.25,26.05],[31.69,26.56],[31.18,27.18],[30.74,28.11],[31.1,29.07],[31.24,30.04],[31.15,30.3]];
const NB=[[[31.15,30.3],[30.9,30.6],[30.6,31.0],[30.42,31.4]],[[31.15,30.3],[31.2,30.7],[31.38,31.04],[31.81,31.42]]];
function mapPage(){
  setTab('map');
  const gc = {}; DATA.forEach(i => gc[i.g] = (gc[i.g] || 0) + 1);
  app.innerHTML = topbar() + `<div class="ph-head"><h1>الخريطة</h1><p>دوس على أي محافظة تشوف تراثها.</p></div>
  <div style="padding:0 10px"><svg id="map" viewBox="0 0 560 520" role="img" aria-label="خريطة مصر"><polygon class="land" points="${pts(OUT)}"/><polygon class="lake" points="${pts([[32.9,24.0],[32.6,23.4],[31.8,22.2],[31.4,22.05],[32.2,23.0],[32.7,23.8]])}"/><polyline class="nile" points="${pts(NILE)}"/>${NB.map(b => `<polyline class="nile" points="${pts(b)}"/>`).join('')}
  ${GOV.map(([n, la, lo]) => { const [x, y] = P(lo, la), c = gc[n] || 0, r = c ? Math.min(13, 3.5 + Math.sqrt(c) * 2.2) : 2.5;
    return `<a href="#/g/${encodeURIComponent(n)}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}"/>${c > 2 || ['أسوان','مطروح','الوادي الجديد'].includes(n) ? `<text x="${(x - r - 4).toFixed(1)}" y="${(y + 4).toFixed(1)}">${esc(n)}</text>` : ''}</a>`; }).join('')}</svg></div>
  <div class="govlist">${[...GOV.map(g => g[0]), 'عموم مصر'].sort((a, b) => (gc[b] || 0) - (gc[a] || 0)).map(n => `<a href="#/g/${encodeURIComponent(n)}">${esc(n)}<span>${num(gc[n] || 0)} قطعة</span></a>`).join('')}</div>`;
}
function gov(n){ setTab('map'); listPage(topbar() + `<div class="ph-head"><div class="path"><a href="#/map">الخريطة</a></div><h1>${esc(n)}</h1><p>${n === 'عموم مصر' ? 'قطع منتشرة في أنحاء مصر.' : 'تراث ' + esc(n) + ' في الأرشيف.'}</p></div>`, DATA.filter(i => i.g === n).sort(rank)); }
function search(q){
  setTab('s');
  app.innerHTML = topbar() + `<form class="sbox" id="sf"><input id="sq" type="search" placeholder="ربابة، سبوع، خيامية…" value="${esc(q)}" aria-label="بحث"></form><div id="res"></div>`;
  const run = v => { const n = norm(v.trim()); const items = n ? DATA.filter(i => norm([i.t, i.s, i.g, i.d, i.w].join(' ')).includes(n)).sort((a, b) => norm(b.t).includes(n) - norm(a.t).includes(n) || rank(a, b)) : [];
    $('#res').innerHTML = !n ? `<div class="subs" style="flex-wrap:wrap;padding-top:6px">${['ربابة','تحطيب','خيامية','سبوع','موالد','فخار','كحك','أراجوز','نوات','حنة'].map(w => `<a href="#/s/${encodeURIComponent(w)}">${w}</a>`).join('')}</div>` :
      `<div class="rows">${items.slice(0, 60).map(rowHTML).join('') || '<div class="empty">مفيش نتايج. جرّب كلمة أبسط.</div>'}</div>`; };
  $('#sf').onsubmit = e => { e.preventDefault(); history.replaceState(null, '', '#/s/' + encodeURIComponent($('#sq').value)); run($('#sq').value); };
  $('#sq').oninput = e => run(e.target.value);
  run(q); if (!q) $('#sq').focus();
}
const nf = () => app.innerHTML = topbar() + '<div class="empty">الصفحة دي مش موجودة. <a href="#/">ارجع للشجرة</a></div>';

function route(){
  const h = location.hash.replace(/^#\/?/, ''), seg = h.split('/'), p = seg[0], a = decodeURIComponent((seg.slice(1).join('/') || '').split('?')[0]);
  document.title = 'الأرشيف الحي — تراث مصر الشعبي';
  if (p !== '') window.scrollTo(0, 0);
  ({'': tree, b: branches, c: () => category(a), i: () => item(a), map: mapPage, g: () => gov(a), s: () => search(a)}[p] || nf)();
}
Promise.all([fetch('data.json').then(r => r.json()), fetch('media.json').then(r => r.ok ? r.json() : {}).catch(() => ({}))]).then(([d, m]) => {
  DATA = d; MEDIA = m; d.forEach(i => BY[i.id] = i);
  addEventListener('hashchange', route); route();
}).catch(() => app.innerHTML = '<div class="empty">تعذّر تحميل الأرشيف. حدّث الصفحة.</div>');
})();

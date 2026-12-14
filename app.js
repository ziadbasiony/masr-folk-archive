/* الأرشيف الحي — the app. A small hash router over index.json (all items) and items/<id>.json (full pages).
   Pages: home tree, door, item, era, regions, seasons, places, sayings, search, favourites, field form, references. */
(() => {
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const NO = n => `<bdi dir="ltr">${AR(n)}</bdi>`;
const main = $('#app');
const { DOORS, ERAS, REGIONS, ATLAS, icon, tree, defs, DRAW, wash } = window.ART;
const DOOR = Object.fromEntries(DOORS.map(d => [d.k, d]));
const ERA = Object.fromEntries(ERAS.map(e => [e.k, e]));
const REGION_OF = {
  'البحيرة': 'الدلتا', 'كفر الشيخ': 'الدلتا', 'المنوفية': 'الدلتا', 'الغربية': 'الدلتا', 'الدقهلية': 'الدلتا', 'الشرقية': 'الدلتا', 'القليوبية': 'الدلتا',
  'قنا': 'الصعيد', 'الأقصر': 'الصعيد', 'أسيوط': 'الصعيد', 'سوهاج': 'الصعيد', 'الفيوم': 'الصعيد', 'المنيا': 'الصعيد', 'بني سويف': 'الصعيد', 'الصعيد': 'الصعيد',
  'أسوان': 'النوبة', 'جنوب سيناء': 'سيناء والبدو', 'شمال سيناء': 'سيناء والبدو', 'سيناء': 'سيناء والبدو', 'مطروح': 'سيناء والبدو',
  'سيوة': 'سيوة والواحات', 'الوادي الجديد': 'سيوة والواحات',
  'الإسكندرية': 'السواحل والبحيرات', 'بورسعيد': 'السواحل والبحيرات', 'دمياط': 'السواحل والبحيرات', 'الإسماعيلية': 'السواحل والبحيرات', 'البحر الأحمر': 'السواحل والبحيرات',
  'القاهرة': 'القاهرة والمدن', 'الجيزة': 'القاهرة والمدن',
};
const SEASONS = ['رمضان', 'العيد', 'شم النسيم', 'المولد النبوي', 'الموالد', 'الأعياد القبطية', 'الحصاد والزرع', 'النيل والفيضان'];
const REPO = 'https://github.com/ziadbasiony/masr-folk-archive';

let IDX = [], BY = {}, REFS = {}, SAY = null;
const favs = () => JSON.parse(localStorage.getItem('fav') || '[]');
const setFavs = a => localStorage.setItem('fav', JSON.stringify(a));
const toast = m => { const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 2200); };
const getJSON = u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); });

const SVG = {
  back: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/></svg>',
  share: '<svg viewBox="0 0 24 24"><path d="M12 3v12M7 8l5-5 5 5M5 14v5h14v-5"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/></svg>',
};

/* ---------- pieces ---------- */
function card(it) {
  const d = DOOR[it.door] || DOORS[0];
  const pic = it.img ? `<div class="pic"><img loading="lazy" src="${esc(it.img)}" alt=""></div>`
    : `<div class="pic drawn" style="--c:${d.c}">${icon(it.door, d.c, 58)}</div>`;
  const tag = it.sc ? '<span class="tag">مشهد متحرك</span>' : it.p ? '<span class="tag">صفحة كاملة</span>' : '';
  return `<a class="card sheet" href="#/i/${it.id}">${pic}${tag}<b>${esc(it.t)}</b><span>${esc(it.s)} · ${esc(it.g)}</span></a>`;
}
function grid(list, n = 24) {
  if (!list.length) return '<p class="note">لا توجد قطع هنا بعد.</p>';
  const id = 'g' + Math.random().toString(36).slice(2, 6);
  setTimeout(() => {
    const b = document.getElementById(id + 'm'); if (!b) return;
    let shown = n; b.onclick = () => { const g = document.getElementById(id); g.insertAdjacentHTML('beforeend', list.slice(shown, shown + n).map(card).join('')); shown += n; if (shown >= list.length) b.remove(); };
  });
  return `<div class="grid" id="${id}">${list.slice(0, n).map(card).join('')}</div>` +
    (list.length > n ? `<button class="btn more" id="${id}m">اعرض المزيد (${AR(list.length - n)})</button>` : '');
}
const bar = (crumb = '', extra = '') => `<div class="bar"><a class="ib" href="#/" onclick="if(history.length>1){history.back();return false}" aria-label="رجوع">${SVG.back}</a><div class="crumb">${crumb}</div><div class="sp"></div>${extra}</div>`;
const head = (title, sub, k, c) => `<div class="door-head sheet" style="--c:${c}">${k ? icon(k, c, 64) : `<span class="ic" style="width:22px;height:64px;border-radius:12px;background:${wash(c, .5)};border:2px solid #1d1a17"></span>`}<div><h1>${esc(title)}</h1><p>${esc(sub)}</p></div></div>`;
// stable "piece of the day"
const today = () => { const pool = IDX.filter(x => x.img && x.d); return pool[Math.floor(Date.now() / 864e5) % pool.length]; };

/* ---------- pages ---------- */
const pages = {
  home() {
    const counts = {}; IDX.forEach(x => counts[x.door] = (counts[x.door] || 0) + 1);
    counts.sayings = SAY ? SAY.length : 389;
    const t = today();
    return `<header class="top"><div class="brand"><h1>الأرشيف الحي</h1><p>متحف للتراث الشعبي المصري: ما نلعبه ونأكله ونصنعه ونحكيه، ومن أين جاء.</p></div></header>
      <form class="find sheet" onsubmit="location.hash='#/s/'+encodeURIComponent(this.q.value);return false">${SVG.search}<input name="q" type="search" placeholder="ابحث: فخار، سبوع، شم النسيم…" aria-label="بحث"></form>
      ${tree(counts)}
      <p class="hint">اضغط على ثمرة لتفتح بابها، أو على جذر لترى ما ورثناه من كل عصر.</p>
      <h2 class="h2">صفحات كاملة <small>نموذج من القطع بعد إعادة البناء</small></h2>
      ${grid(IDX.filter(x => x.p), 6)}
      ${t ? `<h2 class="h2">قطعة اليوم</h2><a class="today sheet" href="#/i/${t.id}"><div class="pic"><img src="${esc(t.img)}" alt=""></div><div><b>${esc(t.t)}</b><span>${esc(t.d.slice(0, 110))}…</span></div></a>` : ''}
      <div class="list" style="margin-bottom:30px"><a class="row sheet" href="#/refs"><b>فهرس المراجع</b><small>المصادر العلمية</small></a><a class="row sheet" href="#/form"><b>استمارة الجمع الميداني</b><small>سجّل من قريتك</small></a></div>`;
  },
  d(k) {
    const d = DOOR[k]; if (!d) return pages.nf();
    const all = IDX.filter(x => x.door === k);
    const subs = [...new Set(all.map(x => x.s))];
    setTimeout(() => main.querySelectorAll('.chip').forEach(c => c.onclick = () => {
      main.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === c));
      const s = c.dataset.s; $('#dl').innerHTML = grid(s ? all.filter(x => x.s === s) : all);
    }));
    return bar(`${icon(k, d.c, 28)} ${esc(d.n)}`) + head(d.n, `${d.sub} · ${AR(all.length)} قطعة · في الأطلس: ${ATLAS[d.a]}`, k, d.c) +
      `<div class="chips"><button class="chip on" data-s="">الكل</button>${subs.map(s => `<button class="chip" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div><div id="dl">${grid(all)}</div>`;
  },
  era(k) {
    const e = ERA[k]; if (!e) return pages.nf();
    const list = IDX.filter(x => (x.er || []).includes(k));
    return bar('جذور الشجرة') + head(e.n, `${e.y} · ما بقي منها حيًّا في حياتنا الشعبية`, '', e.c) +
      grid(list) + `<p class="draft">في هذه النسخة التجريبية تظهر هنا القطع التي كُتبت صفحاتها الكاملة فقط. كل قطعة ستحمل عصورها عند التوسع.</p>`;
  },
  regions() {
    const c = {}; IDX.forEach(x => { const r = REGION_OF[x.g]; if (r) c[r] = (c[r] || 0) + 1; });
    return bar('ثقافات مصر') + head('ثقافات مصر', 'الأقاليم الثقافية: كل إقليم له لهجته وزيّه وأغانيه', '', '#1f7a6c') +
      `<div class="list">${REGIONS.map(r => `<a class="row sheet" href="#/r/${encodeURIComponent(r)}"><b>${r}</b><small>${AR(c[r] || 0)} قطعة</small></a>`).join('')}</div>
      <p class="draft">الإقليم محسوب الآن من المحافظة. عند التوسع يُسجَّل لكل قطعة من استمارة الجمع.</p>`;
  },
  r(name) {
    name = decodeURIComponent(name);
    return bar('ثقافات مصر') + head(name, 'من ثقافات مصر', '', '#1f7a6c') + grid(IDX.filter(x => REGION_OF[x.g] === name));
  },
  seasons() {
    return bar('المواسم') + head('على مدار السنة', 'المواسم والأعياد وما يرتبط بها من طعام ولعب وغناء', 'feast', '#9a7b0e') +
      `<div class="list">${SEASONS.map(s => `<a class="row sheet" href="#/se/${encodeURIComponent(s)}">${icon('feast', '#9a7b0e', 36)}<b>${s}</b><small>${AR(IDX.filter(x => (x.se || []).includes(s)).length)}</small></a>`).join('')}</div>`;
  },
  se(s) { s = decodeURIComponent(s); return bar('المواسم') + head(s, 'قطع مرتبطة بهذا الموسم', 'feast', '#9a7b0e') + grid(IDX.filter(x => (x.se || []).includes(s))); },
  places() {
    const c = {}; IDX.forEach(x => c[x.g] = (c[x.g] || 0) + 1);
    return bar('بالمكان') + head('بالمكان', 'المحافظات، وفي الصفحات الكاملة: المركز والقرية', '', '#b4532a') +
      `<div class="list">${Object.entries(c).sort((a, b) => b[1] - a[1]).map(([g, n]) => `<a class="row sheet" href="#/g/${encodeURIComponent(g)}"><b>${esc(g)}</b><small>${AR(n)}</small></a>`).join('')}</div>`;
  },
  g(g) { g = decodeURIComponent(g); return bar('بالمكان') + head(g, 'قطع من هذا المكان', '', '#b4532a') + grid(IDX.filter(x => x.g === g)); },
  async sayings() {
    SAY = SAY || await getJSON('sayings.json').catch(() => []);
    const q = decodeURIComponent(location.hash.split('?q=')[1] || '');
    const list = SAY.filter(x => !q || (x.t + x.d).includes(q));
    return bar('صندوق الأمثال') + head('صندوق الأمثال', `${AR(SAY.length)} مثلًا وقولًا، ومعنى كل منها`, 'tell', '#1f7a6c') +
      `<form class="find sheet" onsubmit="location.hash='#/sayings?q='+encodeURIComponent(this.q.value);return false">${SVG.search}<input name="q" placeholder="ابحث في الأمثال" value="${esc(q)}"></form>` +
      list.slice(0, 60).map(x => `<div class="say sheet"><q>${esc(x.t)}</q><p>${esc(x.d)}</p></div>`).join('') +
      (list.length > 60 ? `<p class="note">و${AR(list.length - 60)} غيرها، استخدم البحث.</p>` : '');
  },
  s(q = '') {
    q = decodeURIComponent(q).trim();
    const norm = s => s.replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ًٌٍَُِّْـ]/g, '');
    const n = norm(q);
    const hits = n ? IDX.filter(x => norm(x.t).includes(n)).concat(IDX.filter(x => !norm(x.t).includes(n) && norm(x.s + ' ' + x.g + ' ' + (x.d || '')).includes(n))) : [];
    return `<header class="top"><div class="brand"><h1>بحث</h1></div></header>
      <form class="find sheet" onsubmit="location.hash='#/s/'+encodeURIComponent(this.q.value);return false">${SVG.search}<input name="q" type="search" value="${esc(q)}" placeholder="اكتب اسم لعبة، أكلة، حرفة، مكان…"></form>
      ${q ? `<p class="hint">${AR(hits.length)} نتيجة</p>${grid(hits)}` : `<div class="chips">${['فخار', 'سبوع', 'رمضان', 'النوبة', 'ربابة', 'كحك', 'زار', 'سيوة'].map(w => `<a class="chip" href="#/s/${w}">${w}</a>`).join('')}</div>`}`;
  },
  fav() {
    const f = favs(); const list = IDX.filter(x => f.includes(x.id));
    return `<header class="top"><div class="brand"><h1>محفوظاتي</h1><p>القطع التي حفظتها على هذا الجهاز.</p></div></header>` +
      (list.length ? grid(list) : '<p class="note">لم تحفظ شيئًا بعد. اضغط القلب في صفحة أي قطعة.</p>');
  },
  refs() {
    return bar('المراجع') + head('فهرس المراجع', 'المراجع العلمية التي تستند إليها نصوص الأرشيف', '', '#2f4a8a') +
      `<div class="list">${Object.values(REFS).map(r => `<div class="place sheet"><b>${esc(r.t)}</b><p>${esc(r.lic || '')}${r.url ? ` · <a href="${esc(r.url)}" target="_blank" rel="noopener">النسخة المفتوحة</a>` : ''}</p></div>`).join('')}</div>
      <p class="draft">الفهرس الكامل يُبنى الآن ويضم أطلس المأثورات الشعبية ومجلة الفنون الشعبية وكتب الرحالة والدراسات الميدانية، ولن يُستخدم مرجع عام مثل ويكيبيديا مصدرًا للنص.</p>`;
  },
  form() {
    const F = (l, n, t = 'text', ph = '') => `<label for="f_${n}">${l}</label>${t === 'area' ? `<textarea id="f_${n}" name="${n}" placeholder="${ph}"></textarea>` : `<input id="f_${n}" name="${n}" type="${t}" placeholder="${ph}">`}`;
    const S = (l, n, opts) => `<label for="f_${n}">${l}</label><select id="f_${n}" name="${n}"><option value=""></option>${opts.map(o => `<option>${esc(o)}</option>`).join('')}</select>`;
    setTimeout(() => {
      const f = $('#ff'); if (!f) return; const saved = JSON.parse(localStorage.getItem('formDraft') || '{}');
      Object.entries(saved).forEach(([k, v]) => { if (f.elements[k]) f.elements[k].value = v; });
      f.oninput = () => localStorage.setItem('formDraft', JSON.stringify(Object.fromEntries(new FormData(f))));
      f.onsubmit = e => { e.preventDefault(); const b = new Blob([JSON.stringify(Object.fromEntries(new FormData(f)), null, 1)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'استمارة-جمع-ميداني.json'; a.click(); toast('حُفظت الاستمارة على جهازك'); };
    });
    return bar('الاستمارة') + head('استمارة الجمع الميداني', 'سجّل ما تراه وتسمعه من التراث في قريتك أو حيّك، بنفس بنود الجمع الميداني', 'tell', '#1f7a6c') +
      `<form id="ff" class="form sheet">
        <fieldset><legend>المادة</legend>${F('اسم المادة كما يسميها أهل المكان', 'name')}${S('الباب', 'door', DOORS.map(d => d.n))}${F('وصف المادة كما رُويت أو شوهدت', 'text', 'area')}${F('المناسبة أو الموسم', 'occasion')}</fieldset>
        <fieldset><legend>المكان</legend><div class="two">${F('المحافظة', 'gov')}${F('المركز', 'markaz')}</div>${F('القرية أو الحي', 'village')}</fieldset>
        <fieldset><legend>الإخباري (الراوي)</legend><div class="two">${F('الاسم أو الأحرف الأولى', 'informant')}${F('العمر', 'age', 'number')}</div><div class="two">${F('المهنة', 'job')}${S('هل وافق على النشر؟', 'consent', ['نعم', 'لا', 'بدون اسمه'])}</div></fieldset>
        <fieldset><legend>الجامع</legend><div class="two">${F('اسم الجامع', 'collector')}${F('تاريخ الجمع', 'date', 'date')}</div>${S('الوسائط المرفقة', 'media', ['صور', 'تسجيل صوتي', 'فيديو', 'لا يوجد'])}</fieldset>
        <div class="actions"><button class="btn pri">احفظ الاستمارة</button></div>
        <p class="draft">نسخة أولى. البنود النهائية تأتي من فريق الجمع الميداني مطابقة لاستمارات الأطلس، ولا يُرسل شيء من هذه الصفحة لأي جهة.</p>
      </form>`;
  },
  async i(id) {
    const it = BY[id]; if (!it) return pages.nf();
    const d = DOOR[it.door];
    document.documentElement.style.setProperty('--c', d.c);
    const fav = favs().includes(id);
    const top = bar(`${icon(it.door, d.c, 28)} <a href="#/d/${it.door}">${esc(d.n)}</a>`,
      `<button class="ib${fav ? ' on' : ''}" id="favb" aria-label="احفظ">${SVG.heart}</button><button class="ib" id="shareb" aria-label="شارك">${SVG.share}</button>`);
    let P = null; if (it.p) P = await getJSON(`items/${id}.json`).catch(() => null);
    setTimeout(() => wire(it, P));
    if (!P) return top + `<figure class="sheet hero">${it.img ? `<img src="${esc(it.img)}" alt="">` : `<div class="card"><div class="pic drawn" style="--c:${d.c}">${icon(it.door, d.c, 90)}</div></div>`}</figure>
      <h1 class="title">${esc(it.t)}</h1><span class="stamp">رقم الأرشيف ${NO(it.n)}</span><p class="lede">${esc(it.d)}</p>
      <p class="draft">هذه القطعة لم تُكتب صفحتها الكاملة بعد. ستضم: التعريف، التاريخ، كيف تُصنع أو تُؤدى، أماكنها حتى القرية، حكايتها، وعصورها ومراجعها.</p>`;
    // hero: scene → drawing → photos
    let hero = '';
    if (it.sc && window.PLATES?.has(id)) hero = `<figure class="sheet hero" id="scene"></figure>`;
    else if (P.drawing && DRAW[P.drawing]) hero = `<figure class="sheet hero">${DRAW[P.drawing]()}<figcaption>رسمة من الأرشيف. لا توجد صورة فوتوغرافية لهذه القطعة.</figcaption></figure>`;
    const gal = (P.media || []).length ? `<div class="gal">${P.media.map(m => `<figure><img loading="lazy" src="${esc(m.f)}" alt="${esc(m.cap)}"><figcaption>${esc(m.cap)}<br>تصوير ${esc(m.by)} · ${esc(m.lic)} · <a href="${esc(m.src)}" target="_blank" rel="noopener">المصدر</a></figcaption></figure>`).join('')}</div>` : '';
    const galHero = !hero && gal;
    if (galHero) hero = gal;
    const sec = (t, body) => body ? `<section class="sec"><h2>${t}</h2>${body}</section>` : '';
    const placePath = p => [p.markaz, p.village].filter(Boolean).join(' › ');
    const refs = (P.refs || []).map(r => { const R = REFS[r.k] || {}; return `<li>${esc(R.t || r.k)}${r.note ? ` <span class="lic">(${esc(r.note)})</span>` : ''}${R.url ? ` · <a href="${esc(R.url)}" target="_blank" rel="noopener">مفتوح</a>` : ''}</li>`; }).join('');
    return top + hero +
      `<h1 class="title">${esc(P.t)}</h1>${(P.aka || []).length ? `<p class="aka">ويُسمّى أيضًا: ${P.aka.map(esc).join('، ')}</p>` : ''}
      <span class="stamp">رقم الأرشيف ${NO(P.n)}</span>
      <p class="lede">${esc(P.what)}</p>
      ${sec(P.how_title || 'كيف تُصنع؟', `<ol class="steps" id="steps">${P.how.map(s => `<li>${esc(s)}</li>`).join('')}</ol>`)}
      ${galHero ? '' : sec('صور', gal)}
      ${sec('من أين جاءت؟', P.history ? `<p>${esc(P.history)}</p>` : '')}
      ${sec('عبر العصور', (P.eras || []).length ? `<div class="eras">${P.eras.map(e => `<div class="era" style="--e:${ERA[e.k]?.c}"><b><a href="#/era/${e.k}">${esc(ERA[e.k]?.n || e.k)}</a></b><small>${esc(ERA[e.k]?.y || '')}</small><p>${esc(e.note)}</p></div>`).join('')}</div>` : '')}
      ${sec('أين نجدها؟', `<div class="places">${P.places.map(p => `<div class="place sheet"><b>${esc(p.gov)}</b>${placePath(p) ? `<span class="path">› ${esc(placePath(p))}</span>` : ''}<p>${esc(p.note)}</p></div>`).join('')}</div>`)}
      ${sec('حكاية', P.story ? `<div class="tale sheet">${P.story.split('\n').filter(Boolean).map(s => `<p>${esc(s)}</p>`).join('')}</div>` : '')}
      ${sec('متى؟', P.when ? `<p>${esc(P.when)}</p>` : '')}
      ${sec('اختبر نفسك', P.quiz ? `<div class="quiz sheet" id="quiz"><h3>${esc(P.quiz.q)}</h3>${P.quiz.a.map((a, i) => `<button data-i="${i}">${esc(a)}</button>`).join('')}<p class="res"></p></div>` : '')}
      ${sec('بطاقة الأرشيف', `<div class="card-info sheet"><dl>
          <dt>رقم الأرشيف</dt><dd>${NO(P.n)}</dd><dt>في الأطلس</dt><dd>${esc(P.atlas)}</dd><dt>تصنيف اليونسكو</dt><dd>${esc(P.unesco || '')}</dd>
          <dt>الباب</dt><dd>${esc(d.n)}</dd><dt>آخر مراجعة</dt><dd>${esc(P.checked || '')}</dd></dl>
          <b>المراجع</b><ol>${refs}</ol>
          ${P.status === 'draft' ? `<div class="draft">مسودة تحت المراجعة:<ul>${(P.todo || []).map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}</div>`)}
      <div class="actions"><a class="btn" target="_blank" rel="noopener" href="${REPO}/issues/new?title=${encodeURIComponent('تصحيح: ' + P.t + ' ' + P.n)}">صحّح لنا</a><a class="btn" href="#/form">عندك رواية أخرى؟ سجّلها</a></div>`;
  },
  nf: () => bar() + '<p class="note">لم نجد هذه الصفحة.</p>',
};

/* ---------- item page behaviour ---------- */
function wire(it, P) {
  const fb = $('#favb'); if (fb) fb.onclick = () => { let f = favs(); f = f.includes(it.id) ? f.filter(x => x !== it.id) : f.concat(it.id); setFavs(f); fb.classList.toggle('on'); toast(f.includes(it.id) ? 'حُفظت في محفوظاتي' : 'أُزيلت من محفوظاتي'); };
  const sb = $('#shareb'); if (sb) sb.onclick = () => shareCard(it, P);
  const box = $('#scene');
  if (box && P) {
    const p = window.PLATES.P[it.id]; if (p && P.how?.length) p.steps = P.how;
    window.PLATES.mount(box, it.id, DOOR[it.door].c);
    // mirror the scene's active step onto the written steps
    const src = box.querySelector('.plate-steps'), dst = $('#steps');
    if (src && dst) { const sync = () => { if (!box.isConnected) return; [...src.children].forEach((li, i) => dst.children[i]?.classList.toggle('on', li.classList.contains('on'))); setTimeout(sync, 250); }; sync(); }
    box.insertAdjacentHTML('beforeend', '<figcaption>مشهد متحرك مرسوم. الخطوة المضيئة تحت هي ما يحدث الآن.</figcaption>');
  }
  const q = $('#quiz'); if (q) q.querySelectorAll('button').forEach(b => b.onclick = () => {
    const ok = +b.dataset.i === P.quiz.ok;
    q.querySelectorAll('button').forEach(x => { x.disabled = true; if (+x.dataset.i === P.quiz.ok) x.classList.add('ok'); });
    if (!ok) b.classList.add('no');
    q.querySelector('.res').textContent = (ok ? 'إجابة صحيحة!' : 'ليست هذه. الإجابة الصحيحة ملوّنة بالأخضر.') + (P.quiz.note ? ' ' + P.quiz.note : '');
  });
}

async function shareCard(it, P) {
  const d = DOOR[it.door], W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'); await document.fonts.ready;
  x.fillStyle = '#fbf7ee'; x.fillRect(0, 0, W, H);
  x.fillStyle = wash(d.c, .2); x.fillRect(0, 0, W, 420);
  x.strokeStyle = '#1d1a17'; x.lineWidth = 8; x.strokeRect(40, 40, W - 80, H - 80);
  x.direction = 'rtl'; x.textAlign = 'right'; x.fillStyle = '#1d1a17';
  x.font = '700 44px Marhey'; x.fillText(d.n + ' · الأرشيف الحي', W - 90, 130);
  x.font = '700 110px Marhey'; x.fillText(it.t, W - 90, 330);
  x.font = '400 40px "Readex Pro"';
  const words = (P?.what || it.d || '').split(' '); let line = '', y = 520;
  for (const w of words) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > W - 200) { x.fillText(line, W - 90, y); line = w; y += 66; if (y > 1080) { line += '…'; break; } } else line = t; }
  x.fillText(line, W - 90, y);
  x.font = '600 36px "Readex Pro"'; x.fillStyle = d.c; x.fillText('رقم الأرشيف ' + AR(it.n), W - 90, H - 110);
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  const file = new File([blob], `${it.t}.png`, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: it.t }); } catch (e) { } }
  else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); toast('نزلت بطاقة المشاركة'); }
}

/* ---------- router ---------- */
async function route() {
  const h = location.hash.replace(/^#\/?/, '').split('?')[0];
  const [p, ...rest] = h.split('/');
  const key = p || 'home', fn = pages[key] || pages.nf;
  document.documentElement.style.removeProperty('--c');
  main.innerHTML = await fn(rest.join('/'));
  document.querySelectorAll('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.p === key || (a.dataset.p === 'home' && ['d', 'i', 'era', 'regions', 'r', 'seasons', 'se', 'places', 'g', 'refs'].includes(key))));
  scrollTo(0, 0);
}
async function boot() {
  defs();
  [IDX, REFS] = await Promise.all([getJSON('index.json'), getJSON('refs.json').catch(() => ({}))]);
  BY = Object.fromEntries(IDX.map(x => [x.id, x]));
  addEventListener('hashchange', route); route();
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !/githack/.test(location.host)) navigator.serviceWorker.register('sw.js').catch(() => { });
}
boot();
})();

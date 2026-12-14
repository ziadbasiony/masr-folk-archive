"""Harvest real, openly licensed images from Wikimedia for each archive item.
Runs on GitHub Actions (network open). Writes img/<id>/<n>.jpg and media.json."""
import json, os, re, time, io, urllib.parse, urllib.request
from PIL import Image
UA = {'User-Agent': 'masr-folk-archive/1.0 (https://github.com/ziadbasiony/masr-folk-archive)'}
BAD = re.compile(r'(map|logo|flag|coat.of.arms|diagram|icon|svg|chart|locator|stamp|banknote|coin|signature|screenshot|poster for)', re.I)
def get(url):
    for i in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r: return r.read()
        except Exception as e:
            time.sleep(2 + 3 * i)
    return None
def api(host, **p):
    p.update(format='json', formatversion=2)
    b = get(f'https://{host}/w/api.php?' + urllib.parse.urlencode(p))
    return json.loads(b) if b else {}
def strip(h): return re.sub(r'<[^>]+>', '', h or '').strip()[:120]
def wiki_page_image(host, q):
    j = api(host, action='query', generator='search', gsrsearch=q, gsrlimit=1, prop='pageimages|info', piprop='original', inprop='url')
    ps = j.get('query', {}).get('pages', [])
    if not ps or 'original' not in ps[0]: return None
    f = urllib.parse.unquote(ps[0]['original']['source'].split('/')[-1])
    return 'File:' + f, ps[0]['fullurl']
def file_info(titles):
    j = api('commons.wikimedia.org', action='query', titles='|'.join(titles), prop='imageinfo', iiprop='url|extmetadata|mime|size', iiurlwidth=1400)
    return j.get('query', {}).get('pages', [])
def commons_search(q, n):
    j = api('commons.wikimedia.org', action='query', list='search', srsearch=q + ' filetype:bitmap', srnamespace=6, srlimit=n * 3)
    return [s['title'] for s in j.get('query', {}).get('search', [])]
def main():
    data = json.load(open('data.json', encoding='utf8'))
    TEXTY = {'المثل الشعبي','اللغز الشعبي','نداءات الباعة','التعبيرات الشعبية','المحاذير','البشائر'}
    old = json.load(open('media.json', encoding='utf8')) if os.path.exists('media.json') else {}
    block = set(open('tools/blocklist.txt', encoding='utf8').read().split('\n')) if os.path.exists('tools/blocklist.txt') else set()
    only = os.environ.get('ONLY', '')
    Q = json.load(open('tools/queries.json', encoding='utf8')) if os.path.exists('tools/queries.json') else {}
    ids = set(Q) if os.environ.get('MODE') == 'queries' else None
    out = dict(old)
    for it in data:
        if it.get('s') in TEXTY: continue
        if ids is not None and it['id'] not in ids: continue
        if ids is None and only and it['c'] != only and it['id'] in old: continue
        want = 6 if it.get('w') else (4 if it.get('e') else 2)
        titles, src_pages = [], {}
        have = out.get(it['id'], []) if ids is not None else []
        if ids is not None: titles = [x['title'] for x in have]
        for host, q in ((() if ids is not None else (('ar.wikipedia.org', it['t']), ('en.wikipedia.org', it.get('e'))))):
            if not q: continue
            r = wiki_page_image(host, q)
            if r and r[0] not in titles: titles.append(r[0]); src_pages[r[0]] = r[1]
        for q in (Q[it['id']] if ids is not None else ([it['e']] if it.get('e') else []) + [it['t']]):
            for t in commons_search(q, want):
                if t not in titles and not BAD.search(t): titles.append(t)
            if len(titles) >= want * 2: break
        known = {x['title'] for x in have}
        titles = [t for t in titles if t not in block and t not in known][:want * 2]
        imgs = []
        for i in range(0, len(titles), 20):
            for p in file_info(titles[i:i+20]):
                ii = (p.get('imageinfo') or [None])[0]
                if not ii or ii.get('mime') not in ('image/jpeg', 'image/png') or ii.get('width', 0) < 700: continue
                if BAD.search(p['title']): continue
                m = ii.get('extmetadata', {})
                imgs.append({'title': p['title'], 'thumb': ii.get('thumburl') or ii['url'], 'page': ii['descriptionurl'],
                             'by': strip(m.get('Artist', {}).get('value')), 'lic': strip(m.get('LicenseShortName', {}).get('value')),
                             'desc': strip(m.get('ImageDescription', {}).get('value')), 'wiki': src_pages.get(p['title'], '')})
        imgs.sort(key=lambda x: titles.index(x['title']) if x['title'] in titles else 99)
        saved = []
        os.makedirs(f"img/{it['id']}", exist_ok=True)
        start = len(have) + (100 if ids is not None else 0)
        for x in imgs[:want]:
            b = get(x['thumb'])
            if not b: continue
            try:
                im = Image.open(io.BytesIO(b)).convert('RGB'); im.thumbnail((1400, 1400))
                fn = f"img/{it['id']}/{start+len(saved)+1}.jpg"; im.save(fn, 'JPEG', quality=80, optimize=True, progressive=True)
                x.update(f=fn, w=im.width, h=im.height); x.pop('thumb'); saved.append(x)
            except Exception: pass
            time.sleep(0.3)
        if ids is not None:
            for x in saved: x['new'] = 1
            if have or saved: out[it['id']] = have + saved
        elif saved: out[it['id']] = saved
        print(it['id'], it['t'], len(saved), flush=True)
    json.dump(out, open('media.json', 'w', encoding='utf8'), ensure_ascii=False, indent=0)
main()

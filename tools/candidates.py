"""Collect image candidates for every item from open sources, rank them with CLIP,
and pull the Arabic Wikipedia intro for items that have an article.
Runs on GitHub Actions. Writes cand/<id>/<k>.jpg (small), cand.json, wiki.json.
A human reviews the candidates; tools/fetch.py downloads only the approved ones."""
import json, os, re, time, io, urllib.parse, urllib.request, concurrent.futures as cf
from PIL import Image
UA = {'User-Agent': 'masr-folk-archive/1.0 (https://github.com/ziadbasiony/masr-folk-archive)'}
BAD = re.compile(r'(map|logo|flag|coat.of.arms|diagram|icon|chart|locator|stamp|banknote|coin|signature|screenshot|page \d|p\. ?\d|plate|book|journal|\.pdf|\.djvu|text|letter|manuscript page|svg)', re.I)
MAXC = int(os.environ.get('MAXC', '9'))
OV_OFF = 0
START = time.time()
BUDGET = float(os.environ.get('BUDGET_MIN', '105')) * 60

def get(url, tries=3):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r: return r.read()
        except urllib.error.HTTPError as e:
            if e.code == 429 and 'openverse' in url:
                global OV_OFF; OV_OFF = time.time() + 600; return None
            if e.code in (404, 400, 403, 429): return None
            time.sleep(2 + 2 * i)
        except Exception:
            time.sleep(2 + 3 * i)
    return None

def jget(url):
    b = get(url)
    try: return json.loads(b) if b else {}
    except Exception: return {}

def wapi(host, **p):
    p.update(format='json', formatversion=2)
    return jget(f'https://{host}/w/api.php?' + urllib.parse.urlencode(p))

def strip(h): return re.sub(r'<[^>]+>', '', h or '').strip()[:140]

def commons(q, n=8):
    j = wapi('commons.wikimedia.org', action='query', generator='search', gsrsearch=q + ' filetype:bitmap', gsrnamespace=6, gsrlimit=n,
             prop='imageinfo', iiprop='url|extmetadata|mime|size', iiurlwidth=1400)
    out = []
    for p in sorted(j.get('query', {}).get('pages', []), key=lambda p: p.get('index', 99)):
        ii = (p.get('imageinfo') or [{}])[0]
        if ii.get('mime') not in ('image/jpeg', 'image/png') or BAD.search(p['title']): continue
        if min(ii.get('width', 0), ii.get('height', 0)) < 500: continue
        md = ii.get('extmetadata', {})
        out.append(dict(src='commons', title=p['title'], page=ii.get('descriptionurl'), full=ii.get('thumburl') or ii.get('url'),
                        by=strip(md.get('Artist', {}).get('value')), lic=strip(md.get('LicenseShortName', {}).get('value')),
                        desc=strip(md.get('ImageDescription', {}).get('value'))))
    return out

def wiki_image(title):
    j = wapi('ar.wikipedia.org', action='query', titles=title, redirects=1, prop='pageimages|extracts|info|pageprops',
             piprop='original', exintro=1, explaintext=1, inprop='url')
    ps = j.get('query', {}).get('pages', [])
    if not ps or ps[0].get('missing') or 'disambiguation' in ps[0].get('pageprops', {}): return None, None
    p = ps[0]
    wk = {'x': (p.get('extract') or '').strip()[:1400], 'url': p.get('fullurl'), 'title': p.get('title')}
    img = None
    if 'original' in p and not BAD.search(p['original']['source']):
        f = 'File:' + urllib.parse.unquote(p['original']['source'].split('/')[-1])
        c = wapi('commons.wikimedia.org', action='query', titles=f, prop='imageinfo', iiprop='url|extmetadata|mime|size', iiurlwidth=1400)
        cp = c.get('query', {}).get('pages', [])
        if cp and cp[0].get('imageinfo'):
            ii = cp[0]['imageinfo'][0]; md = ii.get('extmetadata', {})
            img = dict(src='wikipedia', title=f, page=ii.get('descriptionurl'), full=ii.get('thumburl') or ii.get('url'),
                       by=strip(md.get('Artist', {}).get('value')), lic=strip(md.get('LicenseShortName', {}).get('value')), wiki=wk['url'])
    return (wk if len(wk['x']) > 80 else None), img

def openverse(q, n=8):
    if time.time() < OV_OFF: return []
    j = jget('https://api.openverse.org/v1/images/?' + urllib.parse.urlencode({'q': q, 'page_size': n, 'mature': 'false', 'category': 'photograph'}))
    out = []
    for r in j.get('results', []):
        if (r.get('width') or 999) < 500 or BAD.search(r.get('title') or ''): continue
        if r.get('source') == 'wikimedia': continue
        out.append(dict(src='openverse:' + (r.get('source') or ''), title=r.get('title') or '', page=r.get('foreign_landing_url'), full=r.get('url'),
                        by=r.get('creator') or '', lic=('CC ' + (r.get('license') or '').upper() + ' ' + (r.get('license_version') or '')).strip()))
    time.sleep(1.2)
    return out

def loc(q, n=6):
    j = jget('https://www.loc.gov/photos/?' + urllib.parse.urlencode({'q': q, 'fo': 'json', 'c': n, 'fa': 'online-format:image'}))
    out = []
    for r in j.get('results', [])[:n]:
        urls = [u for u in r.get('image_url', []) if u.endswith('.jpg')]
        if not urls: continue
        full = urls[-1].split('#')[0]
        rights = ' '.join(r.get('rights_advisory') or []) if isinstance(r.get('rights_advisory'), list) else str(r.get('rights_advisory') or '')
        out.append(dict(src='loc', title=(r.get('title') or '')[:140], page=r.get('url') or r.get('id'), full=full,
                        by=', '.join(r.get('contributor') or [])[:80] if isinstance(r.get('contributor'), list) else '',
                        lic='No known restrictions' if 'no known' in rights.lower() else (rights[:60] or 'Library of Congress')))
    time.sleep(1)
    return out

def thumb(c, fn):
    b = get(c['full'])
    if not b: return False
    try:
        im = Image.open(io.BytesIO(b)).convert('RGB')
    except Exception: return False
    c['w'], c['h'] = im.size
    if min(im.size) < 360: return False
    im.thumbnail((360, 360)); im.save(fn, 'JPEG', quality=78)
    return True

def work(it, q, have, need):
    iid = it['id']; cands = []; seen = set(have)
    if time.time() - START > BUDGET: return iid, None, None
    wk, wimg = wiki_image(it['t'])
    if not need: return iid, [], wk
    if wimg: cands.append(wimg)
    for qq in q[:2]:
        cands += commons(qq)
        cands += openverse(qq + ('' if 'egypt' in qq.lower() else ' Egypt'))
    for qq in q[:1]:
        cands += loc(qq)
    out = []
    os.makedirs(f'cand/{iid}', exist_ok=True)
    for c in cands:
        key = c['title'] or c['full']
        if key in seen or c['full'] in seen: continue
        seen.add(key); seen.add(c['full'])
        fn = f'cand/{iid}/{len(out)}.jpg'
        if thumb(c, fn): c['f'] = fn; out.append(c)
        if len(out) >= MAXC: break
    return iid, out, wk

def clip_rank(cand, data, Q):
    try:
        import torch, open_clip
    except Exception as e:
        print('no clip', e); return
    model, _, pre = open_clip.create_model_and_transforms('ViT-B-32', pretrained='laion2b_s34b_b79k')
    tok = open_clip.get_tokenizer('ViT-B-32'); model.eval()
    neg = ['a page of printed text', 'a map', 'a diagram or chart', 'a logo', 'a scanned document', 'a modern office', 'a screenshot']
    with torch.no_grad():
        nf = model.encode_text(tok(neg)); nf /= nf.norm(dim=-1, keepdim=True)
        for iid, cs in cand.items():
            if not cs: continue
            qs = Q.get(iid) or []
            prompts = ['a photo of ' + q for q in qs] or ['a photo of Egyptian folk culture']
            tf = model.encode_text(tok(prompts)); tf /= tf.norm(dim=-1, keepdim=True)
            ims = torch.stack([pre(Image.open(c['f'])) for c in cs])
            f = model.encode_image(ims); f /= f.norm(dim=-1, keepdim=True)
            pos = (f @ tf.T).max(dim=1).values; ng = (f @ nf.T).max(dim=1).values
            for c, p, n in zip(cs, pos.tolist(), ng.tolist()): c['s'] = round(p - 0.5 * n, 4); c['p'] = round(p, 4)
            cs.sort(key=lambda c: -c['s'])

def main():
    data = json.load(open('data.json', encoding='utf8'))
    Q = json.load(open('tools/queries.json', encoding='utf8'))
    media = json.load(open('media.json', encoding='utf8'))
    todo = data
    have = {k: [x['title'] for x in v] for k, v in media.items()}
    cand = json.load(open('cand.json', encoding='utf8')) if os.path.exists('cand.json') else {}
    wiki = json.load(open('wiki.json', encoding='utf8')) if os.path.exists('wiki.json') else {}
    if not os.environ.get('REDO'): todo = [it for it in todo if it['id'] not in cand]
    with cf.ThreadPoolExecutor(3) as ex:
        for iid, out, wk in ex.map(lambda it: work(it, Q.get(it['id']) or [], have.get(it['id'], []), len(media.get(it['id'], [])) < 4), todo):
            if out is None: continue
            cand[iid] = out
            if wk: wiki[iid] = wk
            print(iid, len(out), 'wiki' if wk else '', flush=True)
    clip_rank({k: v for k, v in cand.items() if v and 's' not in v[0]}, data, Q)
    json.dump(cand, open('cand.json', 'w', encoding='utf8'), ensure_ascii=False)
    json.dump(wiki, open('wiki.json', 'w', encoding='utf8'), ensure_ascii=False)
    print('items', len(cand), 'with cands', sum(1 for v in cand.values() if v), 'wiki', len(wiki))

if __name__ == '__main__': main()

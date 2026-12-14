"""Download the approved candidates at full size, make thumbnails for every photo,
and bring the reviewed Wikipedia texts into the site. Runs on GitHub Actions."""
import json, os, io, time, glob, shutil, urllib.request, subprocess
from PIL import Image
UA = {'User-Agent': 'masr-folk-archive/1.0 (https://github.com/ziadbasiony/masr-folk-archive)'}
def get(url):
    for i in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r: return r.read()
        except Exception: time.sleep(3 + 4 * i)
def thumb(src, dst):
    im = Image.open(src).convert('RGB'); im.thumbnail((420, 420)); im.save(dst, 'JPEG', quality=74, optimize=True, progressive=True)
def main():
    cand = json.loads(subprocess.check_output(['git', 'show', 'origin/cand:cand.json']))
    keep = json.load(open('tools/keep.json', encoding='utf8'))
    data = json.load(open('data.json', encoding='utf8'))
    ids = {i['id'] for i in data}
    media = json.load(open('media.json', encoding='utf8'))
    media = {k: v for k, v in media.items() if k in ids}
    for iid, ks in keep.items():
        cs = cand.get(iid, [])
        have = media.setdefault(iid, [])
        known = {x['title'] for x in have}
        os.makedirs(f'img/{iid}', exist_ok=True)
        n = max([int(os.path.basename(x['f'])[:-4]) for x in have if os.path.basename(x['f'])[:-4].isdigit()] + [0])
        for k in ks:
            if k >= len(cs): continue
            c = cs[k]
            if c['title'] in known: continue
            b = get(c['full'])
            if not b: print('fail', iid, k); continue
            try: im = Image.open(io.BytesIO(b)).convert('RGB')
            except Exception: continue
            im.thumbnail((1400, 1400)); n += 1
            fn = f'img/{iid}/{n}.jpg'; im.save(fn, 'JPEG', quality=80, optimize=True, progressive=True)
            have.append({'title': c['title'], 'page': c.get('page'), 'by': c.get('by', ''), 'lic': c.get('lic', ''), 'src': c.get('src', ''), 'f': fn, 'w': im.size[0], 'h': im.size[1]})
            known.add(c['title'])
        print(iid, len(have), flush=True)
    order = json.load(open('tools/order.json', encoding='utf8')) if os.path.exists('tools/order.json') else {}
    for iid, v in media.items():
        if iid in order:  # chosen cover first
            f = order[iid]; v.sort(key=lambda x: 0 if x['f'].endswith('/' + str(f) + '.jpg') else 1)
        for x in v:
            t = x['f'].replace('.jpg', '').rsplit('/', 1); tf = f"{t[0]}/t{t[1]}.jpg"
            if os.path.exists(x['f']) and not os.path.exists(tf): thumb(x['f'], tf)
            if os.path.exists(tf): x['t'] = tf
    media = {k: v for k, v in media.items() if v}
    used = {x['f'] for v in media.values() for x in v} | {x.get('t') for v in media.values() for x in v}
    for f in glob.glob('img/*/*.jpg'):
        if f not in used: os.remove(f)
    for d in glob.glob('img/*'):
        if not os.listdir(d): os.rmdir(d)
    json.dump(media, open('media.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    if os.path.exists('tools/wiki_keep.json'):
        wk = json.loads(subprocess.check_output(['git', 'show', 'origin/cand:wiki.json']))
        ok = set(json.load(open('tools/wiki_keep.json', encoding='utf8')))
        json.dump({k: v for k, v in wk.items() if k in ok}, open('wiki.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    print('items with photos', len(media), 'photos', sum(len(v) for v in media.values()))
if __name__ == '__main__': main()

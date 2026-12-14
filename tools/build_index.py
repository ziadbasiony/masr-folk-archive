"""Build index.json (light list for the tree, doors, search) from data.json + media.json + plates.js.
Full item pages live in items/<id>.json; items without one fall back to their short description."""
import json, re, os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
data = json.load(open(f'{R}/data.json', encoding='utf-8'))
media = json.load(open(f'{R}/media.json', encoding='utf-8'))
scenes = set(re.findall(r"P\['([a-z0-9]+)'\]\s*=", open(f'{R}/plates.js', encoding='utf-8').read()))
# hop scene is shared by two ids in plates.js
scenes |= set(re.findall(r"P\['([a-z0-9]+)'\]\s*=\s*hop", open(f'{R}/plates.js', encoding='utf-8').read()))
ATLAS = {'beliefs': 1, 'customs': 2, 'lit': 3, 'arts': 4, 'mat': 5}
DOOR = {
  'play': ['الألعاب الشعبية'],
  'eat': ['الطعام', 'المأكل'],
  'make': ['الحرف', 'العمل', 'الأدوات', 'الفنون التشكيلية الشعبية', 'الفنون الخطية', 'نداءات الباعة'],
  'dwell': ['العمارة', 'الأزياء', 'الحلي'],
  'feast': ['المواسم والأعياد', 'الموالد', 'الأعياد والموالد'],
  'grow': ['دورة الحياة: الميلاد', 'دورة الحياة: الطفولة', 'دورة الحياة: الزواج', 'دورة الحياة: الموت', 'العلاقات الاجتماعية'],
  'tell': ['السيرة الشعبية', 'الحكاية الشعبية', 'الموال', 'فن الواو', 'النكتة'],
  'sing': ['الأغنية الشعبية', 'الآلات الموسيقية', 'فنون الأداء', 'الرقص الشعبي', 'مسرح العرائس', 'العديد', 'المديح', 'الإنشاد'],
  'believe': ['الطب الشعبي', 'الأماكن المقدسة', 'الأولياء', 'الحسد والعين', 'المعارف الزراعية', 'المعارف الفلكية',
              'المعتقدات المرتبطة بالمرأة', 'السحر والأعمال', 'الكائنات', 'المعتقدات المرتبطة بالنيل', 'الأحلام', 'الزار'],
}
S2D = {s: d for d, ss in DOOR.items() for s in ss}
SEASON = {'رمضان': ['رمضان', 'سحور', 'المسحراتي', 'الفانوس', 'الكنافة', 'القطايف', 'الإفطار'],
          'العيد': ['العيد', 'الكعك', 'الأضحى', 'الفطر'],
          'شم النسيم': ['شم النسيم', 'الفسيخ', 'البيض الملون'],
          'المولد النبوي': ['المولد النبوي', 'حلاوة المولد', 'عروسة المولد'],
          'الموالد': ['مولد '],
          'الحصاد والزرع': ['الحصاد', 'القمح', 'الدراس', 'النورج', 'القطن', 'الجرن'],
          'النيل والفيضان': ['النيل', 'الفيضان', 'وفاء النيل'],
          'الأعياد القبطية': ['قبطي', 'الميلاد المجيد', 'الغطاس', 'العذراء', 'مارجرجس']}
out, miss = [], set()
for i, it in enumerate(data):
    door = S2D.get(it['s'])
    if not door: miss.add(it['s']); continue
    txt = it['t'] + ' ' + it.get('d', '')
    seas = [k for k, ws in SEASON.items() if any(w in txt for w in ws)]
    num = re.sub(r'\D', '', it['id']).zfill(4)
    has_page = os.path.exists(f"{R}/items/{it['id']}.json")
    out.append({k: v for k, v in {
        'id': it['id'], 'n': f"{ATLAS[it['c']]}-{num}", 't': json.load(open(f"{R}/items/{it['id']}.json"))['t'] if has_page else it['t'], 'door': door, 'a': ATLAS[it['c']], 's': it['s'],
        'g': it.get('g', ''), 'd': it.get('d', ''), 'img': media[it['id']][0]['f'] if it['id'] in media else None,
        'sc': 1 if it['id'] in scenes else None, 'se': seas or None, 'un': it.get('un'), 'p': 1 if has_page else None,
        'er': [e['k'] for e in json.load(open(f"{R}/items/{it['id']}.json")).get('eras', [])] if has_page else None,
    }.items() if v is not None})
if miss: print('unmapped subcategories:', miss, file=sys.stderr)
json.dump(out, open(f'{R}/index.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
from collections import Counter
print(len(out), Counter(o['door'] for o in out), 'with img', sum('img' in o for o in out), 'scenes', sum('sc' in o for o in out))

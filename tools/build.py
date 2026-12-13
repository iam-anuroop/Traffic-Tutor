"""Merge processed batches into site/questions.json, copy used images, list skipped questions.

usage: python -X utf8 tools/build.py <processed_dir> <extracted_img_dir>
"""
import json, os, shutil, sys, glob

PROC, IMGSRC = sys.argv[1], sys.argv[2]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, 'site')
IMG = os.path.join(SITE, 'img')

qs, skipped, problems = {}, {}, []
for f in sorted(glob.glob(os.path.join(PROC, 'b*.json'))):
    data = json.load(open(f, encoding='utf8'))
    if f.endswith('_skipped.json'):
        for s in data:
            skipped[s['n']] = s.get('reason', '')
        continue
    for q in data:
        n = q['n']
        try:
            nopt = len(q['oi']) if q.get('oi') else len(q['ml']['o'])
            assert 2 <= nopt <= 5, 'option count'
            assert len(q['ml']['o']) == len(q['en']['o']) == nopt, 'ml/en option mismatch'
            assert 0 <= q['a'] < nopt, 'answer index'
            assert q['d'] in (1, 2, 3), 'difficulty'
            assert q['ml']['q'].strip() and q['en']['q'].strip(), 'empty question'
            for im in ([q['img']] if q.get('img') else []) + (q.get('oi') or []):
                assert os.path.exists(os.path.join(IMGSRC, im)), f'missing image {im}'
        except (AssertionError, KeyError, TypeError) as e:
            problems.append((n, str(e)))
            skipped[n] = f'failed validation: {e}'
            continue
        qs[n] = {'n': n, 'd': q['d'], 'a': q['a'], 'img': q.get('img') or None, 'oi': q.get('oi') or None,
                 'ml': {'q': q['ml']['q'].strip(), 'o': [o.strip() for o in q['ml']['o']]},
                 'en': {'q': q['en']['q'].strip(), 'o': [o.strip() for o in q['en']['o']]}}

for n in qs:
    skipped.pop(n, None)

# drop exact duplicate questions (same Malayalam text + options), keep the first number
seen, dups = {}, []
for n in sorted(qs):
    k = (qs[n]['ml']['q'], tuple(qs[n]['ml']['o']), qs[n]['img'])
    if k in seen:
        dups.append((n, seen[k])); del qs[n]
    else:
        seen[k] = n

out = [qs[n] for n in sorted(qs)]
if os.path.isdir(IMG):
    shutil.rmtree(IMG)
os.makedirs(IMG)
used = {q['img'] for q in out if q['img']} | {i for q in out for i in (q['oi'] or [])}
for im in used:
    shutil.copy(os.path.join(IMGSRC, im), os.path.join(IMG, im))
json.dump(out, open(os.path.join(SITE, 'questions.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))

nums = [q['n'] for q in out]
mx = int(max(list(qs) + list(skipped)))
missing = [n for n in range(1, mx + 1) if n not in qs and n not in skipped and n not in dict(dups)]
with open(os.path.join(ROOT, 'SKIPPED.md'), 'w', encoding='utf8') as f:
    f.write('# Questions not included in the app\n\n')
    f.write('Numbers refer to the question numbers in `D_S_O_K_malayalam.pdf`.\n\n')
    f.write('## Skipped (unclear or incomplete in the source)\n\n')
    for n in sorted(skipped):
        f.write(f'- **{n}** — {skipped[n]}\n')
    if missing:
        f.write('\n## Not found in the source\n\n' + ', '.join(map(str, missing)) + '\n')
    if dups:
        f.write('\n## Exact duplicates (merged)\n\n' + ', '.join(f'{a} = {b}' for a, b in dups) + '\n')

by_d = {d: sum(1 for q in out if q['d'] == d) for d in (1, 2, 3)}
print(f'{len(out)} questions  easy/med/hard={by_d}  images={len(used)}  skipped={len(skipped)}  missing={missing}  dups={len(dups)}')
for p in problems:
    print('  invalid:', p)

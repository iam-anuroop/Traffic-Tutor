"""Extract questions from the DSOK Malayalam PDF into raw JSON + sign images."""
import json, re, sys, os
import pymupdf

SRC = sys.argv[1]
OUT = sys.argv[2]          # output dir (raw.json + img/)
GREEN = 0x17100
os.makedirs(os.path.join(OUT, 'img'), exist_ok=True)

CONS = '\u0D15-\u0D39\u0D7A-\u0D7F'          # consonants (+ chillus for safety excluded below)
CONS_ONLY = '\u0D15-\u0D39'
MARK = '\u0D3E-\u0D4D\u0D57\u0D02\u0D03'
PRE = '\u0D46\u0D47\u0D48'                    # െ േ ൈ

def clean(t):
    t = t.replace('\u00a0', ' ')
    # collapse repeated mark sequences: 'ിി' -> 'ി', 'ിംിം' -> 'ിം'
    for _ in range(3):
        t = re.sub(r'([%s]{1,3})\1+' % MARK, r'\1', t)
    # move pre-base vowel signs after the consonant cluster they belong to
    t = re.sub(r'([%s])((?:[%s]\u0D4D)*[%s])' % (PRE, CONS_ONLY, CONS_ONLY),
               lambda m: m.group(2) + m.group(1), t)
    # recompose two-part vowels
    t = t.replace('\u0D46\u0D3E', '\u0D4A').replace('\u0D47\u0D3E', '\u0D4B').replace('\u0D46\u0D57', '\u0D4C')
    for _ in range(2):
        t = re.sub(r'([%s]{1,3})\1+' % MARK, r'\1', t)
    t = re.sub(r'\s+', ' ', t).strip()
    return t

def is_glow(pix):
    small = pymupdf.Pixmap(pix, 0) if pix.alpha else pix
    w, h, n = small.width, small.height, small.n
    data = small.samples
    g = t = 0
    for yy in range(0, h, max(1, h // 12)):
        for xx in range(0, w, max(1, w // 12)):
            o = (yy * w + xx) * n
            if n >= 3:
                r, gg, bl = data[o], data[o + 1], data[o + 2]
                t += 1
                if gg > 80 and gg > r + 40 and gg > bl + 40:
                    g += 1
    return t and g / t > 0.3

doc = pymupdf.open(SRC)
rows = []   # (page, y, x, text, green)
imgs = []   # (page, y0, y1, xref, bbox)
for pn, page in enumerate(doc):
    d = page.get_text('dict')
    for info in page.get_image_info(xrefs=True):
        x0, y0, x1, y1 = info['bbox']
        if x1 < 70 or not info['xref']:   # logo in the left margin
            continue
        imgs.append((pn, y0, y1, info, page))
    for b in d['blocks']:
        if b['type'] == 1:
            continue
        for l in b['lines']:
            spans = [s for s in l['spans'] if s['text'].strip()]
            if not spans or any(s['color'] == 0xff0000 for s in spans):
                continue
            txt = ''.join(s['text'] for s in l['spans'])
            green = sum(len(s['text']) for s in spans if s['color'] == GREEN) > 0.5 * sum(len(s['text']) for s in spans)
            rows.append([pn, l['bbox'][1], l['bbox'][0], txt, green])

# merge fragments on the same visual row
rows.sort(key=lambda r: (r[0], round(r[1] / 4), r[2]))
merged = []
for r in rows:
    if merged and merged[-1][0] == r[0] and abs(merged[-1][1] - r[1]) < 4:
        merged[-1][3] += r[3]
        merged[-1][4] = merged[-1][4] or r[4]
    else:
        merged.append(list(r))
merged.sort(key=lambda r: (r[0], r[1]))

qs = []
QRE = re.compile(r'^\s*(\d{1,4})\s*\.\s*(.*)$', re.S)
for r in merged:
    pn, y, x, txt, green = r
    m = QRE.match(txt)
    if m and x < 75:
        qs.append({'n': int(m.group(1)), 'page': pn + 1, 'y': y, 'rows': [(y, m.group(2), False)], 'pend': (pn, y)})
    elif qs:
        qs[-1]['rows'].append((y if pn + 1 == qs[-1]['page'] else y + 1000, txt, green))

out = []
for i, q in enumerate(qs):
    rws = q['rows']
    # question = leading rows until first vertical gap > 22
    qi = 1
    while qi < len(rws) and rws[qi][0] - rws[qi - 1][0] < 22:
        qi += 1
    qtext = clean(' '.join(r[1] for r in rws[:qi]))
    opts = [(clean(r[1]), r[2]) for r in rws[qi:]]
    # images located between this question and the next one on the same page
    nxt = qs[i + 1] if i + 1 < len(qs) else None
    ylim = nxt['y'] if nxt and nxt['page'] == q['page'] else 9999
    my = [im for im in imgs if im[0] + 1 == q['page'] and q['y'] - 15 <= (im[1] + im[2]) / 2 < ylim - 5]
    files = []
    k = 0
    for (pn, y0, y1, b, page) in sorted(my, key=lambda im: im[3]['bbox'][0]):
        pix = pymupdf.Pixmap(doc, b['xref'])
        if pix.n - pix.alpha >= 4:
            pix = pymupdf.Pixmap(pymupdf.csRGB, pix)
        bb = [round(v) for v in b['bbox']]
        if is_glow(pix):
            files.append({'glow': True, 'x': bb[0], 'x1': bb[2], 'y': bb[1]})
            continue
        fn = f"q{q['n']}{'' if k == 0 else '_' + str(k)}.png"
        k += 1
        pix.save(os.path.join(OUT, 'img', fn))
        files.append({'file': fn, 'x': bb[0], 'x1': bb[2], 'y': bb[1]})
    out.append({'n': q['n'], 'page': q['page'], 'q': qtext,
                'opts': [o[0] for o in opts], 'ans': [j for j, o in enumerate(opts) if o[1]],
                'imgs': files})

json.dump(out, open(os.path.join(OUT, 'raw.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(len(out), 'questions')

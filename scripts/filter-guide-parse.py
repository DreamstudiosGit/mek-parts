"""Parse the text layer of Caterpillar's "2015 Filter and Fluid Application Guide, 5th Edition" (PEWJ0074-05).

    python -I scripts/pdfpage.py text <guide.pdf> 1 1073 > <guide.txt>
    python -I scripts/filter-guide-parse.py <guide.txt> <guide.json>

Output: a list of model headings, each with its serial bands ("BPR4928-UP", "7JK1-UP(Engine)") and the rows
under each band (description, quantity, part number, Advanced, Ultra High Efficiency). Lines the parser could
not place go to <guide.json>.odd.json. PDF page = printed page + 2.
See docs/kb-parts-sources.md, section 3, for how the result is used and checked.
"""
import re, sys, json
txt = open(sys.argv[1], encoding='utf-8', errors='replace').read().replace('￾', '')
parts = re.split(r'^===== page (\d+) =====$', txt, flags=re.M)
PN = r'(?:[0-9][0-9A-Z]{1,2}-[0-9]{4}|-)'
DATA = re.compile(r'^(.*?)\s*\b(\d{1,3})\s+(' + PN + r')\s+(' + PN + r')\s+(' + PN + r')$')
RANGE = re.compile(r'^([0-9A-Z]{2,3}?)(\d+)-(UP|\d+)\s*(\(([A-Za-z /]+)\))?$')
HEADER_TOK = {'Description Quantity Part', 'Number Advanced', 'Ultra', 'High', 'Efficiency'}
models = []; cur = None; grp = None; section = None; odd = []
for i in range(1, len(parts), 2):
    n = int(parts[i]); lines = [l.strip() for l in parts[i + 1].split('\n') if l.strip()]
    if n < 11 or n > 1004 or len(lines) < 4: continue
    top = lines[:2]; sec = [t for t in top if not t.isdigit()]
    section = sec[0] if sec else section
    pend = []; k = 2
    while k < len(lines):
        l = lines[k]
        if l.startswith('Filter needs differ between machine arrangements'):
            name = pend[-1] if pend else '?'
            if len(pend) > 1: odd.append((n, 'before-heading', pend[:-1]))
            pend = []
            cur = {'section': section, 'model': name, 'pages': [n], 'groups': []}; models.append(cur); grp = None
            while k < len(lines) and lines[k] != 'Description Quantity Part': k += 1
            continue
        if l == 'Description Quantity Part':
            if pend:
                head = ' '.join(pend); pend = []
                name = re.sub(r" \(Cont'd\.\)$", '', head)
                if cur and cur['model'] == name:
                    if n not in cur['pages']: cur['pages'].append(n)
                else:
                    odd.append((n, 'heading-mismatch', head, cur['model'] if cur else None))
            k += 1
            while k < len(lines) and lines[k] in HEADER_TOK: k += 1
            continue
        m = DATA.match(l)
        if m and cur is not None:
            if grp is None:
                grp = {'range': None, 'rows': [], 'pages': [n]}; cur['groups'].append(grp)
            if n not in grp['pages']: grp['pages'].append(n)
            desc = ' '.join(pend + ([m.group(1)] if m.group(1) else []))
            grp['rows'].append({'desc': desc, 'qty': m.group(2), 'part': m.group(3), 'adv': m.group(4), 'uhe': m.group(5), 'page': n})
            pend = []; k += 1; continue
        r = RANGE.match(l)
        if r and cur is not None and not pend:
            grp = {'range': l, 'prefix': r.group(1), 'from': r.group(2), 'to': r.group(3), 'kind': (r.group(5) or 'Machine'), 'rows': [], 'pages': [n]}
            cur['groups'].append(grp); k += 1; continue
        pend.append(l); k += 1
    if pend: odd.append((n, 'tail', pend[:4]))
json.dump(models, open(sys.argv[2], 'w'), indent=0)
json.dump(odd, open(sys.argv[2] + '.odd.json', 'w'), indent=0)
rows = [r for m in models for g in m['groups'] for r in g['rows']]
print('models', len(models), 'groups', sum(len(m['groups']) for m in models), 'rows', len(rows))
print('odd', len(odd)); 
from collections import Counter
print(Counter(o[1] for o in odd))
for o in odd[:12]: print(str(o)[:230])
print('no-range groups', sum(1 for m in models for g in m['groups'] if g['range'] is None))
print('empty groups', sum(1 for m in models for g in m['groups'] if not g['rows']))
print('desc kinds', Counter(r['desc'] for r in rows).most_common(70))
print('sections', Counter(m['section'] for m in models))

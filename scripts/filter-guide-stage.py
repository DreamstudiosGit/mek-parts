"""Build staging entries for model files from the parsed filter guide (see filter-guide-parse.py).

    python -I scripts/filter-guide-stage.py <guide.json> <outdir> [map.json]      (run from the project root)

For every model slug in MAP (or in map.json: {"<slug>": [["<section>", "<heading>", "<label>"], ...]}) it writes
<outdir>/<slug>.json = {slug, parts, serialPrefixes, dataGaps: null, notes} and <slug>.pages.json (PDF pages per
entry, for the reviewer). One part entry per part number and filter position within a heading; `serialPrefixes`
holds the machine prefixes the model file does not have yet. Nothing is written into content/.

A heading that covers several model files (the guide prints one "D6N" heading for machines that have four
files here) takes a fourth element in map.json: the machine prefixes of that file, e.g.
["Track-Type Tractors", "D6N", "D6N", ["PBA", "PER"]]. Only the machine bands of these prefixes are used;
engine and transmission bands of such a heading are skipped and reported, because the guide does not say
which machine prefix they belong to.

Where the whole heading belongs to one model file except for machine prefixes that no Caterpillar document
ties to a sales model (WWB under "730"), the fourth element is {"exclude": ["WWB"]}: the machine bands of
these prefixes are left out and reported, everything else is used.

The output is a draft. Before it is merged into a model file, a reviewer compares it with the rendered pages
band by band (docs/kb-parts-sources.md, section 3). Bands that are not "three characters + serial range" are
skipped and reported; under 966H the bands printed "BJ61-UP" and "BS61-UP" are prefixes BJ6 and BS6 and were
added by hand after the page check.
"""
import json, re, sys, os
from collections import defaultdict, OrderedDict
guide = json.load(open(sys.argv[1])); out = sys.argv[2]
URL = 'http://caterpillar.scene7.com/is/content/Caterpillar/C10659468'
MAP = {  # model slug -> [(section, heading, label used in scope)]; the headings read in December 2026
    '320-l': [('Excavators', '320', '320'), ('Excavators', '320S', '320S')],
    '320b': [('Excavators', '320B', '320B')],
    '320c': [('Excavators', '320C', '320C')],
    '320d': [('Excavators', '320D', '320D')],
    '336d': [('Excavators', '336D', '336D')],
    '336e': [('Excavators', '336E', '336E')],
    '420d': [('Backhoe Loaders', '420D', '420D')],
    '420e': [('Backhoe Loaders', '420E', '420E')],
    '950g': [('Wheel Loaders', '950G', '950G'), ('Wheel Loaders', '950G II', '950G II')],
    '950h': [('Wheel Loaders', '950H', '950H')],
    '966h': [('Wheel Loaders', '966H', '966H')],
    'd6r': [('Track-Type Tractors', 'D6R', 'D6R'), ('Track-Type Tractors', 'D6R II', 'D6R II'), ('Track-Type Tractors', 'D6R III', 'D6R III')],
    'd6t': [('Track-Type Tractors', 'D6T', 'D6T')],
    'd8n': [('Track-Type Tractors', 'D8N', 'D8N')],
    'd8r': [('Track-Type Tractors', 'D8R', 'D8R'), ('Track-Type Tractors', 'D8R II', 'D8R II')],
    'd8t': [('Track-Type Tractors', 'D8T', 'D8T')],
    '140k': [('Motor Graders', '140K', '140K')],
}
if len(sys.argv) > 3: MAP = json.load(open(sys.argv[3]))
def cls(desc):
    d = desc.replace('  ', ' ')
    adv = bool(re.search(r'\bADV\b', d)); uhe = bool(re.search(r'\bUHE\b', d))
    base = re.sub(r'\s*-?\s*\b(ADV|UHE)\b', '', d).strip(' -')
    T = {
        'Engine Oil': ('Engine oil filter', 'Engine oil filter', None),
        'Engine Oil - Cartridge': ('Engine oil filter', 'Engine oil filter cartridge', None),
        'Fuel': ('Fuel filter', 'Fuel filter', None),
        'Fuel Primary': ('Fuel filter (primary)', 'Fuel filter, primary', None),
        'Fuel Secondary': ('Fuel filter (secondary)', 'Fuel filter, secondary', None),
        'Fuel - FWS': ('Fuel/water separator', 'Fuel/water separator element', None),
        'ElementWater Separator': ('Fuel/water separator', 'Water separator element', None),
        'Air Primary': ('Air filter (primary)', 'Engine air filter, primary element', None),
        'Air PrimaryRadial Seal': ('Air filter (primary)', 'Engine air filter, primary element, radial seal', None),
        'Air Secondary': ('Air filter (secondary)', 'Engine air filter, secondary element', None),
        'Air Secondary - Axial Seal': ('Air filter (secondary)', 'Engine air filter, secondary element, axial seal', None),
        'Air': ('Air filter (type not named)', 'Air filter element', "The guide describes this element only as 'Air'."),
        'Air - Cab': ('Cab air filter', 'Cab air filter', None),
        'Air - Cab A/ C': ('Cab air filter', 'Cab air filter, air conditioning', "The guide describes this row as 'Air - Cab A/C'."),
        'Air - A/C': ('Cab air filter', 'Air conditioning air filter', "The guide describes this row as 'Air - A/C'."),
        'Air - Precleaner': ('Air precleaner', 'Air precleaner', "The guide describes this part as 'Air - Precleaner'."),
        'Air - Cab Recirculation': ('Cab air filter (recirculation)', 'Cab recirculation air filter', None),
        'Air - Cab Heater': ('Cab air filter', 'Cab heater air filter', None),
        'Precleaner Gp-Cab Air': ('Cab air precleaner', 'Cab air precleaner group', None),
        'Hydraulic': ('Hydraulic oil filter', 'Hydraulic oil filter', None),
        'Hydraulic - Cartridge': ('Hydraulic oil filter', 'Hydraulic oil filter cartridge', None),
        'Hydraulic - FR': ('Hydraulic oil filter', 'Hydraulic oil filter', "The guide marks this row 'Hydraulic - FR' without explaining the abbreviation."),
        'Oil': ('Oil filter (system not named)', 'Oil filter', "The guide describes this filter only as 'Oil'; it does not name the system."),
        'Filter': ('Filter (system not named)', 'Filter', "The guide describes this part only as 'Filter'; it does not name the system."),
        'Power Train': ('Power train filter', 'Power train oil filter', None),
        'Transmission': ('Transmission filter', 'Transmission oil filter', None),
        'Coolant': ('Coolant filter', 'Coolant filter', "The guide describes this part only as 'Coolant'."),
        'Filter-Fuel': ('Fuel filter', 'Fuel filter', None),
        'Fuel Group': ('Fuel filter', 'Fuel filter group', "The guide describes this part as 'Fuel Group'."),
        'Filter Element-Air': ('Air filter (type not named)', 'Air filter element', "The guide describes this part as 'Filter Element-Air'."),
        'Filter Element As-Oil': ('Oil filter (system not named)', 'Oil filter element assembly', "The guide describes this part as 'Filter Element As-Oil'; it does not name the system."),
        'Precleaner': ('Air precleaner', 'Precleaner', "The guide describes this part only as 'Precleaner'."),
    }
    if base not in T: return None
    pos, name, remark = T[base]
    return pos, name, remark, adv, uhe
def join(xs):
    xs = list(xs)
    return xs[0] if len(xs) == 1 else ', '.join(xs[:-1]) + ' and ' + xs[-1]
unknown = set(); report = []
for slug, secs in MAP.items():
    model = json.load(open(f'content/models/{slug}.json', encoding='utf-8'))
    own = {p['prefix'] for p in model['serialPrefixes']}
    entries = OrderedDict(); newpfx = OrderedDict(); allpages = {}
    for sec in secs:
        section, heading, label = sec[:3]
        only = set(sec[3]) if len(sec) > 3 and isinstance(sec[3], list) else None
        exclude = set(sec[3]['exclude']) if len(sec) > 3 and isinstance(sec[3], dict) else set()
        ms = [m for m in guide if m['section'] == section and m['model'] == heading]
        assert len(ms) == 1, (heading, len(ms))
        m = ms[0]
        pages = sorted({p for g in m['groups'] for p in g['pages']})
        allpages[label] = (pages[0] - 2, pages[-1] - 2)
        src = {'title': f"2015 Filter and Fluid Application Guide, 5th Edition (PEWJ0074-05), {section}, {heading}, " + (f"pp. {pages[0]-2}–{pages[-1]-2}" if pages[0] != pages[-1] else f"p. {pages[0]-2}"), 'publisher': 'Caterpillar', 'url': URL, 'accessed': '2026-12'}
        agg = OrderedDict()
        for g in m['groups']:
            if not g['range']: report.append(f'{slug}: rows without range on p{g["pages"]}'); continue
            if g['kind'] == 'Machine' and (not re.fullmatch(r'[A-Z0-9]{3}', g['prefix']) or g['prefix'] == heading.replace(' ', '')):
                report.append(f"{slug}: band {g['range']} under {heading} skipped (not a valid serial number prefix), {len(g['rows'])} rows, PDF p{g['pages']}"); continue
            if g['kind'] == 'Machine' and g['prefix'] in exclude:
                report.append(f"{slug}: machine band {g['range']} under {heading} left out (prefix not placed in this model file), {len(g['rows'])} rows, PDF p{g['pages']}"); continue
            if only is not None:
                if g['kind'] != 'Machine': report.append(f"{slug}: {g['kind'].lower()} band {g['range']} under {heading} skipped (heading split over several model files), {len(g['rows'])} rows, PDF p{g['pages']}"); continue
                if g['prefix'] not in only: continue
            if g['kind'] not in ('Machine', 'Engine', 'Transmission'):
                report.append(f"{slug}: band {g['range']} of kind {g['kind']} under {heading} skipped, {len(g['rows'])} rows, PDF p{g['pages']}"); continue
            for r in g['rows']:
                c = cls(r['desc'])
                if not c: unknown.add(r['desc']); continue
                pos, name, remark, adv, uhe = c
                a = agg.setdefault((r['part'], pos), {'names': [], 'remarks': set(), 'adv': set(), 'uhe': set(), 'isadv': False, 'isuhe': False, 'mach': [], 'eng': [], 'trn': [], 'qty': defaultdict(set), 'pages': set()})
                if name not in a['names']: a['names'].append(name)
                if remark: a['remarks'].add(remark)
                if r['adv'] != '-' and r['adv'] != r['part']: a['adv'].add(r['adv'])
                if r['uhe'] != '-' and r['uhe'] != r['part']: a['uhe'].add(r['uhe'])
                if adv or r['adv'] == r['part']: a['isadv'] = True
                if uhe or r['uhe'] == r['part']: a['isuhe'] = True
                kind = {'Machine': 'mach', 'Engine': 'eng', 'Transmission': 'trn'}[g['kind']]
                if g not in a[kind]: a[kind].append(g)
                a['qty'][r['qty']].add(kind); a['pages'].add(r['page'])
        for (num, pos), a in agg.items():
            def split(gs):
                full = sorted({g['prefix'] for g in gs if g['from'] == '1' and g['to'] == 'UP'})
                part = [re.sub(r'\(.*\)$', '', g['range']).strip() for g in gs if not (g['from'] == '1' and g['to'] == 'UP')]
                return full, part
            mf, mp = split(a['mach']); ef, ep = split(a['eng']); tf, tp = split(a['trn'])
            def scope(collapse):
                pc = []
                if mf: pc.append((f'prefix {mf[0]}' if len(mf) == 1 else f'prefixes {join(mf)}') if not collapse or len(mf) < 3 else f'{len(mf)} serial number prefixes')
                if mp: pc.append(('serial range ' if len(mp) == 1 else 'serial ranges ') + join(mp))
                e = []
                if ef: e.append(('engine prefix ' if len(ef) == 1 else 'engine prefixes ') + join(ef))
                if ep: e.append(('engine serial range ' if len(ep) == 1 else 'engine serial ranges ') + join(ep))
                if tf: e.append(('transmission prefix ' if len(tf) == 1 else 'transmission prefixes ') + join(tf))
                if tp: e.append(('transmission serial range ' if len(tp) == 1 else 'transmission serial ranges ') + join(tp))
                if not pc: return f'{label} section, ' + '; also '.join(e)
                return f'{label} ' + '; also '.join(pc + e)
            sc = scope(False)
            if len(sc) > 170: sc = scope(True)
            rangenote = None
            if len(sc) > 170:
                rangenote = 'Serial ranges: ' + ', '.join(mp) + '.'
                mp_saved = mp; mp = []
                sc = scope(True); mp = mp_saved
                sc = (label + ' ' if sc.startswith(label + ' section') and not (ef or ep or tf or tp) else sc + '; ') + f'serial ranges on {len(mp)} prefixes (listed in the note)'
            name = a['names'][0]
            if a['isuhe'] and not a['isadv']: name += ' (Ultra High Efficiency)'
            elif a['isadv']: name += ' (Advanced Efficiency)'
            notes = [rangenote] if rangenote else []
            if a['adv'] and a['uhe']: notes.append(f"The guide lists {join(sorted(a['adv']))} as the Advanced Efficiency option and {join(sorted(a['uhe']))} as the Ultra High Efficiency option.")
            elif a['adv']: notes.append(f"The guide lists {join(sorted(a['adv']))} as the Advanced Efficiency option.")
            elif a['uhe']: notes.append(f"The guide lists {join(sorted(a['uhe']))} as the Ultra High Efficiency option.")
            notes += sorted(a['remarks'])
            if not a['mach']: notes.append('Listed by engine serial number prefix, not by machine prefix.' if not a['trn'] else 'Listed by transmission serial number prefix, not by machine prefix.' if not a['eng'] else 'Listed by engine and transmission serial number prefix, not by machine prefix.')
            qs = sorted(a['qty'], key=int)
            qty = qs[0] if len(qs) == 1 else ' or '.join(qs)
            if len(qs) == 2 and all(len(a['qty'][q]) == 1 for q in qs) and a['qty'][qs[0]] != a['qty'][qs[1]]:
                qm = [q for q in qs if a['qty'][q] == {'mach'}][0]; qe = [q for q in qs if a['qty'][q] == {'eng'}][0]
                qty = f'{qm} ({qe} by engine prefix)'
            pfx = sorted({g['prefix'] for g in a['mach']})
            bad = [p for p in pfx if not re.fullmatch(r'[A-Z0-9]{3}', p) or p == heading.replace(' ', '')]
            if bad: report.append(f'{slug} {num}: odd prefixes {bad}')
            pfx = [p for p in pfx if p not in bad]
            for p in pfx:
                if p not in own and p not in newpfx:
                    gp = sorted({pg for g in m['groups'] if g.get('prefix') == p and g['kind'] == 'Machine' for pg in g['pages']})
                    newpfx[p] = {'prefix': p, 'appliesTo': label, 'engine': None, 'note': f"Listed under the {heading} heading of Caterpillar's 2015 filter guide; arrangement not stated", 'source': dict(src, title=f"2015 Filter and Fluid Application Guide, 5th Edition (PEWJ0074-05), {section}, {heading}, " + (f"p. {gp[0]-2}" if len(gp) == 1 else f"pp. {gp[0]-2}–{gp[-1]-2}"))}
            e = {'number': num, 'name': name, 'position': pos, 'category': 'filters-and-fluids', 'role': 'maintenance', 'demand': 'documented', 'interval': None, 'quantity': qty, 'scope': sc, 'prefixes': pfx, 'supersession': [], 'note': ' '.join(notes) or None, 'source': src, '_pages': sorted(a['pages'])}
            assert len(sc) <= 180, (slug, num, len(sc), sc)
            assert e['note'] is None or len(e['note']) <= 220, (slug, num, e['note'])
            entries[(num, pos, label)] = e
    parts = list(entries.values())
    order = ['Engine oil filter', 'Fuel filter', 'Fuel filter (primary)', 'Fuel filter (secondary)', 'Fuel/water separator', 'Air filter (primary)', 'Air filter (secondary)', 'Air filter (type not named)', 'Hydraulic oil filter', 'Transmission filter', 'Power train filter', 'Oil filter (system not named)', 'Filter (system not named)', 'Coolant filter', 'Cab air filter', 'Cab air filter (recirculation)', 'Cab air precleaner', 'Air precleaner']
    parts.sort(key=lambda e: (order.index(e['position']), -len(e['prefixes'])))
    pagesidx = {f"{e['number']}|{e['scope']}": e.pop('_pages') for e in parts}
    json.dump({'slug': slug, 'parts': parts, 'serialPrefixes': list(newpfx.values()), 'dataGaps': None, 'notes': f"Generated from the parsed text of the guide. PDF pages = printed page + 2. Printed page ranges: {allpages}"}, open(os.path.join(out, slug + '.json'), 'w', encoding='utf-8', newline='\n'), indent=2, ensure_ascii=False)
    json.dump(pagesidx, open(os.path.join(out, slug + '.pages.json'), 'w'), indent=0)
    print(slug, 'parts', len(parts), 'new prefixes', len(newpfx), ' '.join(newpfx), '| max scope', max(len(e['scope']) for e in parts))
print('unknown desc:', unknown); print('\n'.join(report))

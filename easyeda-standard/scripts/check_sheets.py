"""Read-only structural summary of EasyEDA Standard compressed schematics."""
import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

def inspect(data):
    pages = data.get('schematics', [dict(title=data.get('title', 'active'), dataStr=data)])
    if not isinstance(pages, list) or not pages:
        raise ValueError('No schematic pages')
    result, warnings, catalog_review = [], [], []
    refs, labels, uuids = defaultdict(list), defaultdict(list), set()
    for index, page in enumerate(pages, 1):
        name = page.get('title') or f'#{index}'
        doc = page['dataStr']
        if isinstance(doc, str):
            doc = json.loads(doc)
        if str(doc.get('head', {}).get('docType', '1')) != '1':
            raise ValueError(f'{name} is not a Standard schematic')
        if not isinstance(doc.get('shape'), list):
            raise ValueError('Expected compressed shape array')
        uid = doc.get('head', {}).get('uuid')
        if uid and uid in uuids:
            warnings.append(f'{name} duplicate page UUID')
        if uid:
            uuids.add(uid)
        counts = Counter()
        for item in doc['shape']:
            if not isinstance(item, str):
                raise ValueError(f'{name} has uncompressed records')
            fields = item.split('~')
            kind = fields[0]
            if kind == 'LIB':
                if 'frame_title' in item or fields[6].startswith('frame_lib'):
                    counts['frames'] += 1
                    continue
                counts['parts'] += 1
                parts = item.split('#@$')[1:]
                counts['pins'] += sum(p.startswith('P~') for p in parts)
                ref = next((p.split('~')[12] for p in parts if p.startswith('T~P~')), '')
                pairs = fields[3].split('`')
                props = dict(zip(pairs[::2], pairs[1::2]))
                missing = []
                if props.get('Manufacturer Part', '').strip().lower() in ('', '?', 'none', 'n/a', '-'):
                    missing.append('mpn')
                if not re.fullmatch(r'C[0-9]+', props.get('Supplier Part', ''), re.I):
                    missing.append('lcsc')
                for pos, key in ((7, 'footprint_uuid'), (8, 'symbol_uuid')):
                    if len(fields) <= pos or not re.fullmatch(r'[a-f0-9]{32}', fields[pos], re.I):
                        missing.append(key)
                if missing:
                    catalog_review.append(dict(page=name, ref=ref, missing=missing))
                else:
                    counts['catalog_linked'] += 1
                if ref:
                    refs[ref.casefold()].append(name)
                else:
                    warnings.append(f'{name} symbol without a reference')
            elif kind == 'F':
                counts['flags'] += 1
                groups = item.split('^^')
                if len(groups) > 2:
                    label = groups[2].split('~')[0]
                    if label:
                        labels[label].append(name)
                        continue
                warnings.append(f'{name} unresolved flag record')
            elif kind == 'T':
                counts['texts'] += 1
            elif kind in ('W', 'J'):
                counts[{'W':'wires','J':'junctions'}[kind]] += 1
        if counts['frames'] != 1:
            warnings.append(f"{name} has {counts['frames']} detected frames")
        result.append(dict(page=name, has_uuid=bool(uid), **counts))
    return dict(pages=result, flags=dict(labels), review=warnings, catalog_review=catalog_review,
                repeated_refs={k:v for k,v in refs.items() if len(v)>1},
                scope='Structural inventory only. Review repeated references for multi-unit symbols. No ERC or connectivity check.')

if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit('Usage: python check_sheets.py project.json')
    try:
        source = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8-sig'))
        print(json.dumps(inspect(source), indent=2, ensure_ascii=False))
    except (OSError, KeyError, ValueError, IndexError, TypeError, AttributeError) as exc:
        sys.exit(f'Unable to inspect Standard source: {exc}')

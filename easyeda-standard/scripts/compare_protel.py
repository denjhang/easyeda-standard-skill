"""Compare native Standard Protel text exports. No network or editor access."""
import argparse
import hashlib
import json
from pathlib import Path


def parse(text):
    parts, nets, owner = {}, {}, {}
    lines = iter(enumerate(text.lstrip('\ufeff').splitlines(), 1))
    for line, token in lines:
        token = token.strip()
        if not token:
            continue
        if token not in ('[', '('):
            raise ValueError(f'line {line}: expected [ or (')
        end = ']' if token == '[' else ')'
        block = []
        for _, raw in lines:
            value = raw.strip()
            if value == end:
                break
            if value in ('[', '(', ']', ')'):
                raise ValueError(f'line {line}: malformed block')
            block.append(value)
        else:
            raise ValueError(f'line {line}: missing {end}')
        if not block or not block[0]:
            raise ValueError(f'line {line}: missing name')
        name = block[0]
        if token == '[':
            if name in parts:
                raise ValueError(f'duplicate component {name}')
            parts[name] = dict(footprint=block[1] if len(block)>1 else '',
                               value=block[2] if len(block)>2 else '')
            continue
        if name in nets:
            raise ValueError(f'duplicate net block {name}')
        pins = set()
        for pin in filter(None, block[1:]):
            if not all(pin.rpartition('-')[::2]) or len(pin.split()) != 1:
                raise ValueError(f'invalid physical endpoint {pin!r}')
            if pin in owner:
                raise ValueError(f'duplicate endpoint {pin} on {owner[pin]} and {name}')
            owner[pin] = name
            pins.add(pin)
        if not pins:
            raise ValueError(f'empty net {name}')
        nets[name] = frozenset(pins)
    if not nets:
        raise ValueError('no Protel nets found')
    return parts, nets


def compare(before, after):
    parts_a, a = parse(before)
    parts_b, b = parse(after)
    labels = {pins: name for name, pins in b.items()}
    renames = []
    for name, pins in sorted(a.items()):
        if pins in labels and labels[pins] != name:
            renames.append(dict(old=name, new=labels[pins], pins=sorted(pins)))
    unchanged = set(a.values()) & set(b.values())
    # Compare the remaining networks by physical endpoint. A missing endpoint
    # means absent in this export, never proof of an intentional NC.
    def index(nets):
        return {p: n for n, pins in nets.items() if pins not in unchanged for p in pins}
    x, y = index(a), index(b)
    changed = [dict(pin=p, old=x.get(p), new=y.get(p))
               for p in sorted(x.keys() | y.keys()) if x.get(p) != y.get(p)]
    parts = [dict(ref=r, old=parts_a.get(r), new=parts_b.get(r))
             for r in sorted(parts_a.keys() | parts_b.keys()) if parts_a.get(r) != parts_b.get(r)]
    def summary(nets):
        return dict(nets=len(nets), endpoints=sum(map(len, nets.values())),
                    singletons=sorted(n for n, pins in nets.items() if len(pins)==1))
    return dict(before=summary(a), after=summary(b), components=parts,
                renamedSameEndpoints=renames, changedAssignments=changed,
                scope='Same designators assumed. No NC, geometry or jumper count inferred.')


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('before', type=Path)
    cli.add_argument('after', type=Path)
    cli.add_argument('--expect-same', action='store_true', help='Fail if any change is reported')
    args = cli.parse_args()
    try:
        files = [p.read_bytes() for p in (args.before, args.after)]
        report = compare(*(blob.decode('utf-8-sig') for blob in files))
        for key, blob in zip(('before', 'after'), files):
            report[key]['sha256'] = hashlib.sha256(blob).hexdigest()
    except (ValueError, OSError) as error:
        cli.error(str(error))
    print(json.dumps(report, ensure_ascii=True, indent=2))
    if args.expect_same and any(report[k] for k in ('components', 'renamedSameEndpoints', 'changedAssignments')):
        raise SystemExit(1)


if __name__ == '__main__':
    main()

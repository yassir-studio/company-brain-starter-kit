#!/usr/bin/env python3
"""Create release candidate ZIPs from an explicit reviewed path inventory."""
from pathlib import Path, PurePosixPath
import hashlib
import json
import stat
import zipfile
import re

ROOT = Path(__file__).resolve().parents[1]
VERSION = '1.0.0-rc.1'
DIST = ROOT / 'dist'
INVENTORY = ROOT / 'scripts/release-inventory.json'


def safe(rel):
    if not isinstance(rel, str) or not rel or any(not re.fullmatch(r'[A-Za-z0-9._-]+', p) or p in ('.', '..') for p in rel.split('/')):
        raise ValueError(f'Unsafe inventory path: {rel}')
    return rel


def read(rel):
    rel = safe(rel)
    p = ROOT / rel
    if any(x.is_symlink() for x in [p, *p.parents] if x != ROOT.parent) or not p.is_file() or p.stat().st_nlink != 1:
        raise ValueError(f'Unsafe release member: {rel}')
    if p.stat().st_size > 2 * 1024 * 1024:
        raise ValueError(f'Oversized release member: {rel}')
    return p.read_bytes()


def make_zip(name, folder, entries):
    dest = DIST / name
    if len({p.casefold() for p in entries}) != len(entries):
        raise ValueError('Case collision in release archive')
    with zipfile.ZipFile(dest, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for rel, data in sorted(entries.items()):
            safe(rel)
            zi = zipfile.ZipInfo(f'{folder}/{rel}', date_time=(2026, 12, 5, 0, 0, 0))
            zi.create_system = 3
            zi.external_attr = (stat.S_IFREG | 0o644) << 16
            zi.compress_type = zipfile.ZIP_DEFLATED
            z.writestr(zi, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    with zipfile.ZipFile(dest) as z:
        if z.testzip() is not None:
            raise ValueError('ZIP integrity failure')
    return dest


def main():
    DIST.mkdir(exist_ok=True)
    paths = json.loads(INVENTORY.read_text(encoding='utf-8'))['paths']
    if len(set(paths)) != len(paths):
        raise ValueError('Duplicate inventory path')
    source = {p: read(p) for p in paths}
    common = {}
    for p, data in source.items():
        if p.startswith('templates/workspace/'):
            common[p.removeprefix('templates/workspace/')] = data
        elif p.startswith(('skills/', 'schemas/')):
            common['.starter-kit/' + p] = data
        elif p.startswith(('templates/records/', 'templates/business-domains/', 'templates/business-skills/')):
            common['.starter-kit/' + p] = data
        elif p.startswith('docs/') or p.startswith('evaluations/'):
            common[p] = data
        elif p in ('LICENSE', 'CITATION.cff', 'SECURITY.md'):
            common[p] = data
    common['.starter-kit/brain.mjs'] = source['cli/dist/brain.mjs']
    common['.starter-kit/version.json'] = (json.dumps({'kit_version': VERSION, 'schema_version': '1.0', 'export_version': '1.0', 'cervo_compatibility': 'pending-verification'}, indent=2) + '\n').encode()
    example = dict(common)
    for p, data in source.items():
        if p.startswith('examples/fictional-company/'):
            example[p.removeprefix('examples/fictional-company/')] = data
    assert 'brain/brain.yaml' not in common
    assert not any(p.startswith('brain/') and not p.endswith('.gitkeep') for p in common)
    assert not any(p.startswith(('example-evidence/', 'interoperability/')) for p in common)
    files = [make_zip(f'company-brain-starter-kit-source-v{VERSION}.zip', 'company-brain-starter-kit', source),
             make_zip(f'company-brain-starter-kit-v{VERSION}.zip', 'company-brain-workspace', common),
             make_zip(f'company-brain-example-v{VERSION}.zip', 'northstar-loom-company-brain', example)]
    (DIST / 'checksums.sha256').write_text(''.join(f'{hashlib.sha256(p.read_bytes()).hexdigest()}  {p.name}\n' for p in files), encoding='utf-8')
    for p in files:
        print(f'{p.name}: {p.stat().st_size:,} bytes')

if __name__ == '__main__':
    main()

#!/usr/bin/env python3
"""Fail when the explicit release inventory differs from tracked source."""
from pathlib import Path
import json
import subprocess

ROOT = Path(__file__).resolve().parents[1]
INVENTORY = ROOT / 'scripts/release-inventory.json'


def main():
    configured = json.loads(INVENTORY.read_text(encoding='utf-8'))['paths']
    if len(configured) != len(set(configured)):
        raise SystemExit('Duplicate release inventory path')
    raw = subprocess.run(
        ['git', 'ls-files', '-z'], cwd=ROOT, check=True, capture_output=True
    ).stdout
    tracked = [p.decode('utf-8') for p in raw.split(b'\0') if p]
    missing = sorted(set(tracked) - set(configured))
    extra = sorted(set(configured) - set(tracked))
    unsafe = sorted(
        p for p in configured
        if not (ROOT / p).is_file() or (ROOT / p).is_symlink()
    )
    if missing or extra or unsafe:
        raise SystemExit(json.dumps({
            'tracked_not_in_inventory': missing,
            'inventory_not_tracked': extra,
            'unsafe_inventory_members': unsafe,
        }, indent=2))
    print(f'Release inventory matches {len(tracked)} tracked regular files.')


if __name__ == '__main__':
    main()

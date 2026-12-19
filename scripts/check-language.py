# -*- coding: utf-8 -*-
"""Vesta — fail if anything Russian is about to ship.

    PYTHONUTF8=1 python scripts/check-language.py .
    PYTHONUTF8=1 python scripts/check-language.py theme
    git log --format='%s%n%b' -30 | PYTHONUTF8=1 python scripts/check-language.py -

Everything in this repository is English: comments, theme editor labels,
commit messages, script output, documentation. The repository belongs to the
client and their developers work in it, so a Russian comment is a comment
they cannot read in a file they own.

On Windows, run it with PYTHONUTF8=1. Without it, stdin is decoded in the
console's code page and typographic characters turn into hundreds of false
hits.

Skipped on purpose:

- `locales/` — translation files. Korean is supposed to be in ko.json.
- `CLAUDE.local.md` — personal notes, gitignored, never shipped.
- Binary assets — fonts and images contain byte sequences that decode as
  Cyrillic, and a plain grep reports them as offenders.

Exits non-zero on any hit, so it can gate a commit or a deploy.
"""
import io
import os
import re
import sys

# Built from code points rather than written out: a literal Cyrillic range
# in the source would make this file fail its own check.
CYRILLIC = re.compile('[%s-%s]' % (chr(0x400), chr(0x4FF)))
BINARY = {'.woff', '.woff2', '.ttf', '.otf', '.eot',
          '.png', '.jpg', '.jpeg', '.webp', '.gif', '.ico', '.avif',
          '.zip', '.pdf', '.mp4', '.webm'}
SKIP_DIRS = {'.git', 'node_modules', 'locales'}
SKIP_FILES = {'CLAUDE.local.md'}

root = sys.argv[1] if len(sys.argv) > 1 else '.'

if root == '-':
    text = sys.stdin.read()
    bad = [(n, l.strip()[:100]) for n, l in enumerate(text.splitlines(), 1) if CYRILLIC.search(l)]
    if not bad:
        print('clean: no Russian on stdin')
        sys.exit(0)
    print('Russian found on %d line(s):' % len(bad))
    for n, l in bad:
        print('  %5d  %s' % (n, l))
    sys.exit(1)

hits = []
for dirpath, dirnames, filenames in os.walk(root):
    dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS and not d.startswith('.tmp')]
    for name in filenames:
        if name in SKIP_FILES or os.path.splitext(name)[1].lower() in BINARY:
            continue
        path = os.path.join(dirpath, name).replace(os.sep, '/')
        try:
            text = io.open(path, encoding='utf-8').read()
        except (UnicodeDecodeError, OSError):
            continue
        for number, line in enumerate(text.splitlines(), 1):
            if CYRILLIC.search(line):
                hits.append((path, number, line.strip()[:100]))

if not hits:
    print('clean: no Russian in %s' % root)
    sys.exit(0)

by_file = {}
for path, number, line in hits:
    by_file.setdefault(path, []).append((number, line))

print('Russian found in %d file(s), %d line(s):\n' % (len(by_file), len(hits)))
for path, lines in sorted(by_file.items()):
    print(path)
    for number, line in lines[:6]:
        print('  %5d  %s' % (number, line))
    if len(lines) > 6:
        print('  ... and %d more' % (len(lines) - 6))
    print()
sys.exit(1)

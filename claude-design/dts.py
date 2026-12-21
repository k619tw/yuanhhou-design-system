"""Make the Claude Design components/index.d.ts from web/lib/types. usage: python3 -I dts.py <types dir> out"""
import os, sys
root, out = sys.argv[1:3]
parts = []
comps = sorted(d for d in os.listdir(root) if os.path.isdir(os.path.join(root, d)))
def body(path):
    lines = open(path).read().rstrip('\n').split('\n')
    keep = []
    for l in lines:
        if l.startswith("import '") or l == 'export {};' or (l.startswith('import ') and "from './" in l):
            continue
        if l.startswith('import ') and "from '../" in l:
            l = l[:l.index("from '../")] + "from '@yuanhhou/ds';"
        keep.append(l)
    return '\n'.join(keep)
for c in comps:
    parts.append(f'// {c}\n' + body(os.path.join(root, c, c + '.d.ts')))
parts.append('// applyTheme\n' + body(os.path.join(root, 'theme.d.ts')))
parts.append('// loadDisplayFont\n' + body(os.path.join(root, 'displayFonts.d.ts')))
open(out, 'w').write('\n\n'.join(parts) + '\n')

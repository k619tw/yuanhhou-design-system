"""Make the Claude Design bundle.css from web/lib/style.css.
Removes every custom property that tokens.json declares (so the page's tokens.css wins),
keeps the EVA and Cedar --radius-* blocks (Default and Mono use tokens.json's), adds an @import for each brand's
fonts (from web/src/components/displayFonts.ts, so a new brand's fonts come along) and a header line.
usage: python3 -I strip_css.py style.css tokens.json version out.css
2.0 and later: style.css has no @import, so the fonts come from fonts.css beside it (Figtree and the 36 Utility Icons)."""
import json, re, sys
src, tok, version, out = sys.argv[1:5]
css = open(src).read()
d = json.load(open(tok))
names = set()
for fam, v in d.items():
    if isinstance(v, dict) and 'tokens' in v:
        names |= {'--' + t['name'] for t in v['tokens']}

def blocks(s):
    """Split into top-level items: ('at', text) for @import...; ('rule', sel, body)."""
    i, n, items = 0, len(s), []
    while i < n:
        if not s[i:].strip():
            break
        if s.startswith('/*', i):
            j = s.index('*/', i) + 2
            items.append(('raw', s[i:j])); i = j; continue
        if s[i] in '\n ':
            items.append(('raw', s[i])); i += 1; continue
        if s.startswith('@import', i):
            j = s.index(';', s.index('"', s.index('"', i) + 1)) + 1
            items.append(('raw', s[i:j])); i = j; continue
        j = s.index('{', i)
        sel = s[i:j]; depth = 1; k = j + 1
        while depth:
            c = s[k]
            if c == '{': depth += 1
            elif c == '}': depth -= 1
            elif c == '"':
                k = s.index('"', k + 1)
            k += 1
        items.append(('rule', sel, s[j + 1:k - 1])); i = k
    return items

def decls(body):
    out, cur, depth, q = [], '', 0, False
    for c in body:
        if c == '"': q = not q
        if not q:
            if c == '(': depth += 1
            elif c == ')': depth -= 1
            elif c == ';' and depth == 0:
                out.append(cur); cur = ''; continue
        cur += c
    if cur: out.append(cur)
    return out

def process(items):
    res = []
    for it in items:
        if it[0] == 'raw':
            res.append(it[1]); continue
        sel, body = it[1], it[2]
        if '{' in body:  # nested (@media)
            inner = process(blocks(body))
            if inner: res.append(sel + '{' + inner + '}')
            continue
        keep_radius = ('eva' in sel or 'cedar' in sel)
        kept = []
        for dcl in decls(body):
            name = dcl.split(':', 1)[0].strip()
            if name in names and not (keep_radius and name.startswith('--radius-')):
                continue
            kept.append(dcl)
        if kept: res.append(sel + '{' + ';'.join(kept) + '}')
    return ''.join(res)

body = process(blocks(css))
import os
display = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/src/components/displayFonts.ts')).read()
hrefs = re.findall(r"^\s+\w+: '(https://fonts\.googleapis\.com/[^']+)',$", display, re.M)
if not hrefs: raise SystemExit('no brand fonts found in displayFonts.ts')
fonts = ''.join(f'@import "{h}";' for h in hrefs)
if body.lstrip().startswith('@import'):  # 1.x: style.css imports Figtree and the icon font itself
    first = body.index(';', body.index('"', body.index('"') + 1)) + 1
    body = body[:first] + fonts + body[first:]
else:  # 2.0: style.css loads no fonts; take Figtree and the icon font from fonts.css next to it
    import os
    base = open(os.path.join(os.path.dirname(src), 'fonts.css')).read()
    imports = ''.join(l.strip() for l in base.splitlines() if l.startswith('@import'))
    body = imports + fonts + body
header = (f'/* yuanhhou design system {version}: @yuanhhou/ds style.css, minus the values tokens.json declares (colors, spacing, radius, size, border, opacity, shadow). '
          'Kept: typography variables and density, each theme\'s web fonts for text and headings with their weights (EVA Noto Serif JP, Cedar Cormorant Garamond with BIZ UDPMincho for Japanese, '
          'Mono Atkinson Hyperlegible Next; the @imports after the first load them), the EVA and Cedar corner radii per theme, primitives the page does not list, and every component style. */\n')
open(out, 'w').write(header + body)

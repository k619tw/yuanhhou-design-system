"""Convert repo docs to the Claude Design files. usage: python3 -I docs.py <repo checkout> <out project dir>"""
import os, re, sys
repo, out = sys.argv[1:3]
LINK = re.compile(r'(?<!!)\[([^\]]+)\]\((?!https?://|mailto:)[^)]*\)')
def conv(t):
    t = LINK.sub(r'\1', t)
    return t.replace("from '../components'", "from '@yuanhhou/ds'")
def w(path, text):
    p = os.path.join(out, path); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w').write(text.rstrip('\n') + '\n')
src = open(os.path.join(repo, 'docs/components.md')).read()
parts = re.split(r'(?m)^## ', src)
intro = parts[0]
secs = {}
for p in parts[1:]:
    name, _, body = p.partition('\n')
    secs[name.strip()] = body
w('docs/components.md', conv(intro + '## Conventions every component follows\n' + secs.pop('Conventions every component follows')))
NAMES = {'Utility Icon': 'Icon'}
for name, body in secs.items():
    if name == 'List Section (iOS)':
        w('docs/list-section-ios.md', conv('# List Section (iOS)\n' + body))
        continue
    comp = NAMES.get(name, name.replace(' ', ''))
    w(f'components/{comp}/README.md', conv(body.lstrip('\n')))
for s, d in [('docs/ios.md', 'docs/ios.md'), ('docs/known-gaps.md', 'docs/known-gaps.md'), ('design-system-rules.md', 'docs/rules.md'), ('docs/workflow.md', 'docs/workflow.md'), ('CHANGELOG.md', 'docs/changelog.md')]:
    w(d, conv(open(os.path.join(repo, s)).read()))

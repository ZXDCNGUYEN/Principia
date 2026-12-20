import json, sys, re
sys.path.insert(0, '/home/claude/scripts/v36')
import c1, c2, c3, p1, p2, h1, h2
from lib import L
existing = set(l.split('|')[2] for l in open('/tmp/ids.txt').read().split('\n') if l)
ids = [l['id'] for l in L]
assert len(ids) == len(set(ids)), 'dup'
assert not (set(ids) & existing), set(ids) & existing
def fix_tables(body):
    out, lines = [], body.split('\n')
    for i, ln in enumerate(lines):
        out.append(ln)
        prev = lines[i-1] if i else ''
        nxt = lines[i+1] if i + 1 < len(lines) else ''
        if ln.startswith('|') and not prev.startswith('|') and nxt.startswith('|') and not re.match(r'^\|[\s:|-]+\|?\s*$', nxt):
            cols = len(ln.strip().strip('|').split('|'))
            out.append('|' + '|'.join(['---'] * cols) + '|')
    return '\n'.join(out)
out = []
for l in L:
    d = {'id': l['id'], 'subject': l['subject'], 'group': l['group'], 'level': l['level'], 'title': l['title'], 'summary': l['summary'], 'body': fix_tables(l['body'])}
    if l['practice']: d['practice'] = l['practice']
    out.append(d)
ts = "import type { Lecture } from './types';\n\n/** v3.6 lectures: roadmap topics, physics and chemistry by stage (generated from scripts/lectures, edit freely). */\nexport const EXTRA_LECTURES: Lecture[] = " + json.dumps(out, ensure_ascii=False, indent=2) + ";\n"
open('/home/claude/principia/src/data/lectures/extra36.ts', 'w').write(ts)
qp = '/home/claude/principia/src/data/quizzes.json'
q = json.load(open(qp))
for l in L:
    q[l['id']] = [{'q': a, 'o': o, 'a': c, 'e': e} for a, o, c, e in l['quiz']]
json.dump(q, open(qp, 'w'), ensure_ascii=False, indent=1)
from collections import Counter
print(len(L), Counter(l['subject'] for l in L), len(q))

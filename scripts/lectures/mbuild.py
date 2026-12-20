import json, sys, re
sys.path.insert(0, '.')
import m1, m2, m3
from mlib import L
P='/home/claude/principia/'
existing=set(re.findall(r"\"id\": \"([a-z0-9-]+)\"|^    id: '([a-z0-9-]+)'", ''.join(open(P+'src/data/lectures/'+f).read() for f in ['cs.ts','cs2.ts','math.ts','physics.ts','chemistry.ts','ai.ts']), re.M))
existing={a or b for a,b in existing}
ids=[l['id'] for l in L]; assert len(ids)==len(set(ids)); assert not (set(ids)&existing), set(ids)&existing
PRACTICE={'m-crt':['crt-two'],'m-lte-legendre':['legendre'],'m-order-primitive-root':['discrete-log'],'m-quadratic-residues':['quadratic-residue'],
 'm-arithmetic-functions':['euler-phi','coprime-pairs'],'m-diophantine':['pell-equation','pythagorean-count'],'m-pigeonhole':['shortest-divisible-segment'],
 'm-inclusion-exclusion':['derangements','divisible-by-any'],'m-catalan-stirling':['catalan-mod','stirling2'],'m-combinatorial-games':['nim-game','subtraction-game'],
 'm-linear-recurrence':['linear-recurrence','fibonacci-huge'],'m-interpolation-newton':['lagrange-eval'],'m-sums-discrete-calculus':['sum-squares'],'m-trigonometry':['triangle-type'],
 'm-linear-algebra':['fibonacci-huge']}
out=[]
for l in L:
    assert len(l['quiz'])==3
    for q,o,a,e in l['quiz']: assert 0<=a<len(o)
    d={'id':l['id'],'subject':'math','group':l['group'],'level':l['level'],'title':l['title'],'summary':l['summary'],'body':l['body']}
    pr=PRACTICE.get(l['id'])
    if pr: d['practice']=pr
    out.append(d)
ts="import type { Lecture } from './types';\n\n/** Olympiad-level math lectures (generated, edit freely). */\nexport const MATH_ADVANCED_LECTURES: Lecture[] = "+json.dumps(out,ensure_ascii=False,indent=2)+";\n"
open(P+'src/data/lectures/math2.ts','w').write(ts)
qp=P+'src/data/quizzes.json'; q=json.load(open(qp))
for l in L: q[l['id']]=[{'q':a,'o':o,'a':c,'e':e} for a,o,c,e in l['quiz']]
json.dump(q,open(qp,'w'),ensure_ascii=False,indent=1)
print(len(L), len(q))

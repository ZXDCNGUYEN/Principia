# Second batch of practice problems. Run from the project root after gen-code-tests.py.
# Appends tests to codeProblemTests.json and writes codeProblemSamples.json (public samples).
import json, random, math, sys
from collections import deque
random.seed(20261217)
P='src/data/codeProblemTests.json'
data=json.load(open(P))
data=[d for d in data if d['id'] not in ('gcd-lcm','pow-mod','max-subarray','pair-sum','n-queens','coin-change','lcs','grid-bfs','tree-diameter')]
def T(inp,out): return {'stdin':inp,'expectedOutput':out}
def add(pid,tests): data.append({'id':pid,'tests':tests})

# gcd-lcm
def gl(a,b):
    g=math.gcd(a,b); return T(f"{a} {b}\n", f"{g} {a//g*b}\n")
add('gcd-lcm',[gl(12,18),gl(7,13),gl(1,1),gl(10**9,10**9),gl(999999937,999999929),gl(2**29,3**18),gl(123456,7890)])
# pow-mod
def pm(a,b,m): return T(f"{a} {b} {m}\n", f"{pow(a,b,m)}\n")
add('pow-mod',[pm(2,10,1000),pm(3,0,7),pm(10**9,10**18,10**9+7),pm(123456789,987654321987654321,998244353),pm(5,3,1),pm(7,10**17+3,2)])
# max-subarray
def ms(a):
    best=-10**30;cur=0
    for x in a:
        cur=max(x,cur+x);best=max(best,cur)
    return T(f"{len(a)}\n{' '.join(map(str,a))}\n", f"{best}\n")
add('max-subarray',[ms([-2,1,-3,4,-1,2,1,-5,4]),ms([-5,-2,-9]),ms([7]),ms([random.randint(-10**9,10**9) for _ in range(20000)]),ms([random.randint(-100,90) for _ in range(20000)]),ms([10**9]*20000)])
# pair-sum
def ps(a,x):
    from collections import Counter
    c=Counter();r=0
    for v in a:
        r+=c[x-v];c[v]+=1
    return T(f"{len(a)} {x}\n{' '.join(map(str,a))}\n", f"{r}\n")
add('pair-sum',[ps([1,5,3,3,7,2],6),ps([1,2],5),ps([4,4,4,4],8),ps([random.randint(1,1000) for _ in range(30000)],1000),ps([random.randint(1,10**9) for _ in range(30000)],10**9),ps([5]*30000,10)])
# n-queens
Q=[0,1,0,0,2,10,4,40,92,352,724,2680,14200]
add('n-queens',[T(f"{n}\n",f"{Q[n]}\n") for n in (4,1,2,6,8,10,11)])
# coin-change
def cc(c,s):
    INF=10**9;d=[0]+[INF]*s
    for v in range(1,s+1):
        for x in c:
            if x<=v and d[v-x]+1<d[v]: d[v]=d[v-x]+1
    return T(f"{len(c)} {s}\n{' '.join(map(str,c))}\n", f"{d[s] if d[s]<INF else -1}\n")
add('coin-change',[cc([1,2,5],11),cc([2],3),cc([1],0),cc([186,419,83,408],6249),cc(random.sample(range(2,5000),60),10000),cc([7,11,13,17,19,23,29,31,37,41],9973)])
# lcs
def lcs(a,b):
    prev=[0]*(len(b)+1)
    for ch in a:
        cur=[0]
        for j,cb in enumerate(b):
            cur.append(prev[j]+1 if ch==cb else max(prev[j+1],cur[j]))
        prev=cur
    return T(f"{a}\n{b}\n", f"{prev[-1]}\n")
rs=lambda n,al='abc': ''.join(random.choice(al) for _ in range(n))
add('lcs',[lcs('abcde','ace'),lcs('abc','def'),lcs('a','a'),lcs(rs(1000),rs(1000)),lcs(rs(1000,'abcdefghijklmnopqrstuvwxyz'),rs(900,'abcdefghijklmnopqrstuvwxyz')),lcs('x'*1000,'x'*1000)])
# grid-bfs
def gb(g):
    n=len(g);m=len(g[0])
    for i in range(n):
        for j in range(m):
            if g[i][j]=='S': s=(i,j)
            if g[i][j]=='T': t=(i,j)
    d={s:0};q=deque([s])
    while q:
        i,j=q.popleft()
        for di,dj in ((1,0),(-1,0),(0,1),(0,-1)):
            a,b=i+di,j+dj
            if 0<=a<n and 0<=b<m and g[a][b]!='#' and (a,b) not in d:
                d[(a,b)]=d[(i,j)]+1;q.append((a,b))
    return T(f"{n} {m}\n"+'\n'.join(g)+'\n', f"{d.get(t,-1)}\n")
def rg(n,m,p):
    g=[[('#' if random.random()<p else '.') for _ in range(m)] for _ in range(n)]
    g[0][0]='S';g[n-1][m-1]='T'
    return [''.join(r) for r in g]
def snake(n,m):
    g=[['.']*m for _ in range(n)]
    for i in range(1,n,2):
        for j in range(m): g[i][j]='#'
        if (i//2)%2==0: g[i][m-1]='.'
        else: g[i][0]='.'
    g[0][0]='S';g[n-1 if (n-1)%2==0 else n-2][0 if True else 0]='T'
    return [''.join(r) for r in g]
add('grid-bfs',[gb(['S.#','..#','#.T']),gb(['S#T']),gb(['ST']),gb(rg(200,200,0.25)),gb(rg(150,200,0.45)),gb(snake(199,200))])
# tree-diameter
def td(n,edges):
    adj=[[] for _ in range(n+1)]
    for u,v in edges: adj[u].append(v);adj[v].append(u)
    def bfs(s):
        d=[-1]*(n+1);d[s]=0;q=deque([s])
        while q:
            u=q.popleft()
            for v in adj[u]:
                if d[v]<0: d[v]=d[u]+1;q.append(v)
        far=max(range(1,n+1),key=lambda i:d[i]);return far,d[far]
    a,_=bfs(1);_,r=bfs(a)
    return T(f"{n}\n"+''.join(f"{u} {v}\n" for u,v in edges), f"{r}\n")
def rtree(n,mode):
    perm=list(range(1,n+1));random.shuffle(perm);e=[]
    for i in range(1,n):
        p = i-1 if mode=='line' else random.randint(max(0,i-5),i-1) if mode=='deep' else random.randint(0,i-1)
        e.append((perm[i],perm[p]))
    random.shuffle(e);return e
add('tree-diameter',[td(5,[(1,2),(1,3),(3,4),(3,5)]),td(1,[]),td(2,[(1,2)]),td(20000,rtree(20000,'rand')),td(20000,rtree(20000,'line')),td(20000,rtree(20000,'deep'))])
json.dump(data,open(P,'w'),separators=(',',':'))
samples={d['id']:d['tests'][0] for d in data}
json.dump(samples,open('src/data/codeProblemSamples.json','w'),ensure_ascii=False,indent=0)
print(len(data), [ (d['id'],len(d['tests'])) for d in data[-9:]])
for d in data[-9:]: print(d['id'], [t['expectedOutput'].strip() for t in d['tests']])

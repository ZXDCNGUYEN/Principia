# Regenerates src/data/codeProblemTests.json (reference solutions + hidden tests).
# Run from the project root: python3 scripts/gen-code-tests.py
import json, random, heapq, bisect, itertools
random.seed(2026)
P = []
def add(pid, cases, solve):
    tests = []
    for inp in cases:
        tests.append({"stdin": inp, "expectedOutput": solve(inp)})
    P.append({"id": pid, "tests": tests})

# 1 A+B
def s1(i):
    a,b = map(int,i.split()); return f"{a+b}\n"
add("a-plus-b", ["3 5\n","-7 10\n","1000000000 1000000000\n","0 0\n","-123456789 -987654321\n"], s1)

# 2 prefix sums
def s2(i):
    L=i.split(); n,q=int(L[0]),int(L[1]); a=list(map(int,L[2:2+n])); p=[0]
    for x in a: p.append(p[-1]+x)
    out=[]; k=2+n
    for _ in range(q):
        l,r=int(L[k]),int(L[k+1]); k+=2; out.append(str(p[r]-p[l-1]))
    return "\n".join(out)+"\n"
def g2(n,q,lo=-10**6,hi=10**6):
    a=[random.randint(lo,hi) for _ in range(n)]; qs=[]
    for _ in range(q):
        l=random.randint(1,n); r=random.randint(l,n); qs.append(f"{l} {r}")
    return f"{n} {q}\n{' '.join(map(str,a))}\n"+"\n".join(qs)+"\n"
add("range-sum", ["5 3\n1 2 3 4 5\n1 3\n2 5\n4 4\n", g2(10,5,-10,10), g2(300,200), g2(600,300,-10**9,10**9), "1 1\n-5\n1 1\n"], s2)

# 3 count primes
def s3(i):
    n=int(i)
    if n<2: return "0\n"
    s=bytearray([1])*(n+1); s[0]=s[1]=0
    for p in range(2,int(n**.5)+1):
        if s[p]: s[p*p::p]=bytearray(len(s[p*p::p]))
    return f"{sum(s)}\n"
add("count-primes", ["10\n","1\n","2\n","100\n","99991\n","1000000\n","5000000\n"], s3)

# 4 LIS strictly increasing
def s4(i):
    L=list(map(int,i.split())); n=L[0]; a=L[1:1+n]; t=[]
    for x in a:
        j=bisect.bisect_left(t,x)
        if j==len(t): t.append(x)
        else: t[j]=x
    return f"{len(t)}\n"
def g4(n,hi): return f"{n}\n{' '.join(str(random.randint(1,hi)) for _ in range(n))}\n"
add("lis", ["6\n10 9 2 5 3 7\n","1\n5\n","5\n5 5 5 5 5\n","8\n1 2 3 4 5 6 7 8\n",g4(100,50),g4(1500,10**6),g4(2000,100)], s4)

# 5 dijkstra
def s5(i):
    L=list(map(int,i.split())); n,m=L[0],L[1]; adj=[[] for _ in range(n+1)]; k=2
    for _ in range(m):
        u,v,w=L[k],L[k+1],L[k+2]; k+=3; adj[u].append((v,w)); adj[v].append((u,w))
    d=[None]*(n+1); d[1]=0; pq=[(0,1)]
    while pq:
        du,u=heapq.heappop(pq)
        if du!=d[u]: continue
        for v,w in adj[u]:
            if d[v] is None or du+w<d[v]: d[v]=du+w; heapq.heappush(pq,(d[v],v))
    return " ".join(str(x if x is not None else -1) for x in d[1:])+"\n"
def g5(n,m,W):
    e=[]
    for _ in range(m):
        u=random.randint(1,n); v=random.randint(1,n); e.append(f"{u} {v} {random.randint(1,W)}")
    return f"{n} {m}\n"+"\n".join(e)+"\n"
add("shortest-path", ["4 4\n1 2 5\n1 3 2\n3 2 1\n2 4 3\n","3 1\n1 2 7\n","1 0\n",g5(20,40,100),g5(300,700,10**6),g5(800,1000,1000)], s5)

# 6 connected components
def s6(i):
    L=list(map(int,i.split())); n,m=L[0],L[1]; p=list(range(n+1))
    def f(x):
        while p[x]!=x: p[x]=p[p[x]]; x=p[x]
        return x
    k=2; c=n
    for _ in range(m):
        a,b=f(L[k]),f(L[k+1]); k+=2
        if a!=b: p[a]=b; c-=1
    return f"{c}\n"
def g6(n,m): return f"{n} {m}\n"+"\n".join(f"{random.randint(1,n)} {random.randint(1,n)}" for _ in range(m))+"\n"
add("components", ["5 3\n1 2\n2 3\n4 5\n","3 0\n","4 6\n1 2\n2 3\n3 4\n4 1\n1 3\n2 4\n",g6(100,60),g6(1000,900),g6(1500,300)], s6)

# 7 permutations
def s7(i):
    n=int(i); return "".join(" ".join(map(str,p))+"\n" for p in itertools.permutations(range(1,n+1)))
add("permutations", ["3\n","1\n","2\n","4\n","5\n","6\n"], s7)

# 8 knapsack
def s8(i):
    L=list(map(int,i.split())); n,W=L[0],L[1]; dp=[0]*(W+1); k=2
    for _ in range(n):
        w,v=L[k],L[k+1]; k+=2
        for c in range(W,w-1,-1): dp[c]=max(dp[c],dp[c-w]+v)
    return f"{dp[W]}\n"
def g8(n,W): return f"{n} {W}\n"+"\n".join(f"{random.randint(1,W//2+1)} {random.randint(1,1000)}" for _ in range(n))+"\n"
add("knapsack", ["4 5\n2 3\n3 4\n4 5\n5 6\n","1 10\n11 100\n","3 50\n10 60\n20 100\n30 120\n",g8(20,100),g8(100,1000),g8(200,1000)], s8)

# 9 convex hull doubled area
def s9(i):
    L=list(map(int,i.split())); n=L[0]; pts=sorted(set((L[1+2*j],L[2+2*j]) for j in range(n)))
    if len(pts)<3: return "0\n"
    def cr(o,a,b): return (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])
    lo=[];up=[]
    for p in pts:
        while len(lo)>=2 and cr(lo[-2],lo[-1],p)<=0: lo.pop()
        lo.append(p)
    for p in reversed(pts):
        while len(up)>=2 and cr(up[-2],up[-1],p)<=0: up.pop()
        up.append(p)
    h=lo[:-1]+up[:-1]
    a=sum(h[j][0]*h[(j+1)%len(h)][1]-h[(j+1)%len(h)][0]*h[j][1] for j in range(len(h)))
    return f"{abs(a)}\n"
def g9(n,R): return f"{n}\n"+"\n".join(f"{random.randint(-R,R)} {random.randint(-R,R)}" for _ in range(n))+"\n"
add("convex-hull", ["5\n0 0\n4 0\n4 3\n0 3\n2 1\n","3\n0 0\n1 1\n2 2\n","4\n0 0\n2 0\n1 5\n1 1\n",g9(50,100),g9(700,10**6),g9(1500,1000)], s9)

# 10 interval scheduling
def s10(i):
    L=list(map(int,i.split())); n=L[0]; iv=sorted(((L[2+2*j],L[1+2*j]) for j in range(n)))
    c=0; end=-10**18
    for e,s in iv:
        if s>=end: c+=1; end=e
    return f"{c}\n"
def g10(n,T):
    out=[]
    for _ in range(n):
        s=random.randint(0,T); out.append(f"{s} {s+random.randint(1,T//10+1)}")
    return f"{n}\n"+"\n".join(out)+"\n"
add("activity-selection", ["3\n1 3\n2 5\n4 6\n","1\n0 10\n","4\n1 2\n2 3\n3 4\n1 4\n",g10(50,100),g10(600,10**9),g10(1000,500)], s10)

# 11 binary search count <= x
def s11(i):
    L=list(map(int,i.split())); n=L[0]; a=sorted(L[1:1+n]); q=L[1+n]
    return "\n".join(str(bisect.bisect_right(a,x)) for x in L[2+n:2+n+q])+"\n"
def g11(n,q,R): return f"{n}\n{' '.join(str(random.randint(-R,R)) for _ in range(n))}\n{q}\n{' '.join(str(random.randint(-R,R)) for _ in range(q))}\n"
add("count-le", ["5\n3 1 4 1 5\n3\n1 4 0\n","1\n7\n2\n7 6\n",g11(100,50,100),g11(700,500,10**9),g11(1000,1000,50)], s11)

# 12 balanced brackets
def s12(i):
    L=i.split(); t=int(L[0]); out=[]
    for s in L[1:1+t]:
        st=[]; ok=True; m={')':'(',']':'[','}':'{'}
        for ch in s:
            if ch in '([{': st.append(ch)
            elif not st or st.pop()!=m[ch]: ok=False; break
        out.append("YES" if ok and not st else "NO")
    return "\n".join(out)+"\n"
def gb(n):
    s=[]; st=[]
    for _ in range(n):
        if st and random.random()<0.5: s.append({'(':')','[':']','{':'}'}[st.pop()])
        else: c=random.choice('([{'); st.append(c); s.append(c)
    while st: s.append({'(':')','[':']','{':'}'}[st.pop()])
    r=''.join(s)
    if random.random()<0.4:
        k=random.randrange(len(r)); r=r[:k]+random.choice('()[]{}')+r[k+1:]
    return r
add("brackets", ["4\n()[]{}\n([)]\n((()))\n(()\n","1\n}\n", "6\n"+"\n".join(gb(random.randint(1,30)) for _ in range(6))+"\n", "20\n"+"\n".join(gb(random.randint(50,300)) for _ in range(20))+"\n"], s12)

for p in P:
    total=sum(len(t["stdin"].encode()) for t in p["tests"])
    print(p["id"], max(len(t["stdin"].encode()) for t in p["tests"]))
    assert len(p["tests"])<=8 and max(len(t["stdin"].encode()) for t in p["tests"])<16000, (p["id"], total)
json.dump(P, open("src/data/codeProblemTests.json","w"))  # run from the project root
print({p["id"]:len(p["tests"]) for p in P})

import random
def lines(*rows): return '\n'.join(' '.join(map(str, r)) if isinstance(r,(list,tuple)) else str(r) for r in rows) + '\n'

G = {}   # key -> (tests(rng) -> list[str], small(rng) -> str)

def t_triangle(rng, n=None, mx=99):
    n = n or rng.randint(1, 8)
    return lines(n, *[[rng.randint(0, mx) for _ in range(i+1)] for i in range(n)])
G['triangle'] = (lambda r: [lines(5,[7],[3,8],[8,1,0],[2,7,4,4],[4,5,2,6,5])] + [t_triangle(r, n) for n in (1,2,10,50,150,300,450)], lambda r: t_triangle(r, r.randint(1,12)))

def t_game(rng, n): return lines(n, [rng.randint(0, 200) for _ in range(n)])
G['game'] = (lambda r: [lines(6,[4,7,2,9,5,2])] + [t_game(r,n) for n in (1,2,3,20,100,500,1500,3000)], lambda r: t_game(r, r.randint(1,14)))

def t_pal(rng, n, alpha='abAB12'): return lines(n, ''.join(rng.choice(alpha) for _ in range(n)))
G['palindrome'] = (lambda r: [lines(5,'Ab3bd')] + [t_pal(r,n,a) for n,a in ((3,'ab'),(10,'abc'),(100,'ab'),(500,'abcdefgh'),(1500,'xyz'),(3000,'abcdefghijklmnopqrstuvwxyzABCDEFGHIJ0123456789'),(5000,'ab'),(5000,'abcde'))], lambda r: t_pal(r, r.randint(1,14), 'abc'))

def t_mob(rng, S, ops):
    out = [[0, S]]
    for _ in range(ops):
        if rng.random() < 0.55: out.append([1, rng.randrange(S), rng.randrange(S), rng.randint(-50, 100)])
        else:
            l, rr = sorted(rng.randrange(S) for _ in range(2)); b, t = sorted(rng.randrange(S) for _ in range(2)); out.append([2, l, b, rr, t])
    out.append([3]); return lines(*out)
G['mobiles'] = (lambda r: [lines([0,4],[1,1,2,3],[2,0,0,2,2],[1,1,1,2],[1,1,2,-1],[2,1,1,2,3],[3])] + [t_mob(r,S,o) for S,o in ((1,5),(4,30),(16,300),(64,2000),(256,5000),(1024,8000))], lambda r: t_mob(r, r.randint(1,8), r.randint(1,30)))

def t_batch(rng, n): return lines([n, rng.randint(0, 50)], *[[rng.randint(1, 100), rng.randint(1, 100)] for _ in range(n)])
G['batch'] = (lambda r: [lines(5,1,[1,3],[3,2],[4,3],[2,3],[1,4])] + [t_batch(r,n) for n in (1,2,10,100,1000,3000,6000,10000)], lambda r: t_batch(r, r.randint(1,12)))

def t_min(rng, n): return lines(n, ''.join(rng.choice('MFB') for _ in range(n)))
G['miners'] = (lambda r: [lines(6,'MBMFFB')] + [t_min(r,n) for n in (1,2,5,50,1000,20000,60000)] + [lines(60000,'M'*60000)], lambda r: t_min(r, r.randint(1,14)))

def t_isl(rng, n, mx=10**6):
    rows = []
    for i in range(1, n+1):
        j = rng.randint(1, n-1); j = j + 1 if j >= i else j
        rows.append([j, rng.randint(1, mx)])
    return lines(n, *rows)
def t_isl_chain(rng, n):
    rows = [[i+1 if i < n else 1, rng.randint(1, 10**6)] for i in range(1, n+1)]
    return lines(n, *rows)
G['islands'] = (lambda r: [lines(7,[3,8],[7,2],[4,2],[1,4],[1,9],[3,4],[2,3])] + [t_isl(r,n) for n in (2,3,10,100,1000,10000,25000)] + [t_isl_chain(r, 25000)], lambda r: t_isl(r, r.randint(2,9), 20))

def t_rai(rng, n, m): return lines([n, m], *[[rng.randint(1, 1000) for _ in range(m)] for _ in range(n)])
G['raisins'] = (lambda r: [lines([2,3],[2,7,5],[1,9,5])] + [t_rai(r,n,m) for n,m in ((1,1),(1,7),(5,5),(13,20),(30,30),(45,50),(50,50))], None)

def t_poi(rng, n, t, p=None):
    pr = [rng.random()*0.9+0.05 for _ in range(t)]
    rows = [[1 if rng.random() < pr[j] else 0 for j in range(t)] for _ in range(n)]
    return lines([n, t, p or rng.randint(1, n)], *rows)
G['poi'] = (lambda r: [lines([5,3,2],[0,0,1],[1,1,0],[1,0,0],[1,1,0],[1,1,0])] + [t_poi(r,n,t) for n,t in ((1,1),(3,4),(10,10),(100,50),(400,200),(2000,40),(80,1000))], None)

def t_qual(rng, R, C):
    v = list(range(1, R*C+1)); rng.shuffle(v)
    H = rng.randrange(1, R+1, 2) if R % 2 else rng.randrange(1, R, 2)
    W = rng.randrange(1, C+1, 2) if C % 2 else rng.randrange(1, C, 2)
    return lines([R, C, H, W], *[v[i*C:(i+1)*C] for i in range(R)])
G['quality'] = (lambda r: [lines([5,5,3,3],[5,11,12,16,25],[17,18,2,7,10],[4,23,20,3,1],[24,21,19,14,9],[6,22,8,13,15])] + [t_qual(r,R,C) for R,C in ((1,1),(1,9),(4,7),(30,30),(100,120),(200,200))], lambda r: t_qual(r, r.randint(1,7), r.randint(1,7)))

def t_rice(rng, n, L, Bmax):
    xs = sorted(rng.randint(1, L) for _ in range(n)); return lines([n, L, rng.randint(0, Bmax)], *xs)
G['ricehub'] = (lambda r: [lines([5,20,6],1,2,10,12,14)] + [t_rice(r,n,L,b) for n,L,b in ((1,1,0),(5,10,0),(50,100,200),(1000,10**6,10**7),(10000,10**9,2*10**12),(20000,10**9,10**13),(20000,10**6,10**9))], lambda r: t_rice(r, r.randint(1,12), 30, 60))

def t_race(rng, n, K, wmax, deep=False):
    rows = []
    for i in range(1, n):
        p = i-1 if deep and rng.random() < 0.8 else rng.randrange(i)
        rows.append([p, i, rng.randint(1, wmax)])
    perm = list(range(n)); rng.shuffle(perm)
    rows = [[perm[a], perm[b], w] for a,b,w in rows]
    return lines([n, K], *rows)
G['race'] = (lambda r: [lines([4,3],[0,1,1],[1,2,2],[1,3,4])] + [t_race(r,n,K,w,d) for n,K,w,d in ((1,1,1,False),(2,5,5,False),(10,7,3,False),(200,50,10,False),(2000,300,20,True),(10000,1000,50,False),(15000,10**6,10**6,True),(15000,5000,40,False))], lambda r: t_race(r, r.randint(1,12), r.randint(1,15), 5))

def t_dream(rng, n, comps, L):
    nodes = list(range(n)); rng.shuffle(nodes); cuts = sorted(rng.sample(range(1, n), comps-1)) if comps > 1 else []
    groups = []; prev = 0
    for c in cuts + [n]: groups.append(nodes[prev:c]); prev = c
    edges = []
    for g in groups:
        for i in range(1, len(g)): edges.append([g[rng.randrange(i)], g[i], rng.randint(0, 10000)])
    rng.shuffle(edges)
    return lines([n, len(edges), L], *edges)
G['dreaming'] = (lambda r: [lines([12,8,2],[0,8,4],[8,2,2],[2,7,4],[5,11,3],[5,1,7],[1,3,1],[1,9,5],[10,6,3])] + [t_dream(r,n,c,L) for n,c,L in ((1,1,5),(2,2,7),(5,5,3),(50,10,100),(1000,1,10),(5000,300,1000),(15000,9000,10000),(15000,40,0))], None)

def t_wall(rng, n, k, hmax):
    rows = []
    for _ in range(k):
        l, rr = sorted(rng.randrange(n) for _ in range(2)); rows.append([rng.randint(1,2), l, rr, rng.randint(0, hmax)])
    return lines([n, k], *rows)
G['wall'] = (lambda r: [lines([10,6],[1,1,8,4],[2,4,9,1],[2,3,6,5],[1,0,5,3],[1,2,2,5],[2,6,7,0])] + [t_wall(r,n,k,h) for n,k,h in ((1,1,5),(5,10,10),(100,200,50),(2000,5000,10**5),(10000,10000,10**5),(15000,15000,10**5))], lambda r: t_wall(r, r.randint(1,10), r.randint(1,10), 9))

def t_shoes(rng, n, smax=None):
    smax = smax or n; v = []
    for _ in range(n):
        s = rng.randint(1, smax); v += [s, -s]
    rng.shuffle(v); return lines(n, v)
G['shoes'] = (lambda r: [lines(2,[2,1,-1,-2])] + [t_shoes(r,n,s) for n,s in ((1,1),(3,1),(10,3),(100,100),(2000,5),(20000,20000),(30000,2))], lambda r: t_shoes(r, r.randint(1,4), r.randint(1,3)))

def t_backup(rng, n, k=None, span=10**9):
    xs = sorted(rng.sample(range(0, span), n)); k = k or rng.randint(1, n//2); return lines([n, k], *xs)
G['backup'] = (lambda r: [lines([5,2],1,3,4,6,12)] + [t_backup(r,n,k,s) for n,k,s in ((2,1,10),(5,2,20),(50,None,1000),(1000,None,10**6),(10000,None,10**9),(20000,10000,10**9),(20000,1000,10**9))], lambda r: t_backup(r, (n:=r.randint(2,14)), r.randint(1, n//2), 60))

def t_cmd(rng, n): return lines(n, [rng.randint(-5,-1), rng.randint(-10**7, 10**7), rng.randint(-10**7, 10**7)], [rng.randint(1,100) for _ in range(n)])
G['commando'] = (lambda r: [lines(4,[-1,10,-20],[2,2,3,4])] + [t_cmd(r,n) for n in (1,2,10,100,3000,40000,70000)] + [lines(70000,[-1,10**7,-10**7],[100]*70000)], lambda r: t_cmd(r, r.randint(1,30)) if r.random()<0.5 else lines((n:=r.randint(1,25)), [r.randint(-5,-1), r.randint(-50,500), r.randint(-100,100)], [r.randint(1,5) for _ in range(n)]))

def t_pals(rng, n, a='ab'): return lines(''.join(rng.choice(a) for _ in range(n)))
G['palindromes'] = (lambda r: [lines('abacaba')] + [t_pals(r,n,a) for n,a in ((1,'a'),(10,'ab'),(1000,'abc'),(50000,'ab'),(60000,'a'),(60000,'abcdefghijklmnopqrstuvwxyz'),(60000,'ab'))], lambda r: t_pals(r, r.randint(1,25), 'ab' if r.random()<0.7 else 'abc'))

def t_oil(rng, R, C, K):
    return lines([R, C, K], *[[rng.randint(0, 1000) for _ in range(C)] for _ in range(R)])
def oil_dims(rng, mx):
    K = rng.randint(1, max(1, mx//4))
    while True:
        R, C = rng.randint(K, mx), rng.randint(K, mx)
        if R >= 3*K or C >= 3*K or (R >= 2*K and C >= 2*K): return R, C, K
G['oil'] = (lambda r: [lines([9,9,3],[1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1])] + [t_oil(r,R,C,K) for R,C,K in ((3,1,1),(1,3,1),(6,6,3),(20,30,5),(100,100,20),(150,200,40),(200,200,1),(200,200,60))], lambda r: t_oil(r, *oil_dims(r, 9)))

def t_stove(rng, n, k=None, span=10**9):
    ts = sorted(rng.sample(range(1, span), n)); return lines([n, k or rng.randint(1, n)], *ts)
G['stove'] = (lambda r: [lines([3,2],1,3,6)] + [t_stove(r,n,k,s) for n,k,s in ((1,1,10),(5,1,30),(50,None,1000),(1000,None,10**6),(15000,None,10**9),(15000,1,10**9),(15000,15000,10**9))], lambda r: t_stove(r, (n:=r.randint(1,9)), r.randint(1,n), 40))

def t_bit(rng, h, w, p=None):
    p = p or [1,1,1]; return lines([h, w], *[''.join(rng.choices('JOI', weights=p, k=w)) for _ in range(h)])
G['bitaro'] = (lambda r: [lines([3,4],'JOIJ','IIOJ','IJOI')] + [t_bit(r,h,w,p) for h,w,p in ((2,2,None),(1,5,None),(10,10,None),(100,100,None),(300,300,[2,1,1]),(400,400,None))], lambda r: t_bit(r, r.randint(2,8), r.randint(2,8)))

def t_jo(rng, n, k, p=None):
    return lines([n, k], ''.join(rng.choices('JOI', weights=p or [1,1,1], k=n)))
G['jjooii'] = (lambda r: [lines([10,2],'OJIJOIOIIJ')] + [t_jo(r,n,k,p) for n,k,p in ((3,1,None),(9,3,None),(30,2,None),(1000,10,None),(60000,500,None),(100000,20000,[3,1,1]),(100000,33000,None),(100000,1,[100,1,1]))], lambda r: t_jo(r, r.randint(3,18), r.randint(1,3)))

def t_exh(rng, n, m, smax=10**9, vmax=10**9):
    return lines([n, m], *[[rng.randint(1, smax), rng.randint(1, vmax)] for _ in range(n)], *[rng.randint(1, smax) for _ in range(m)])
G['exhibition'] = (lambda r: [lines([3,4],[10,20],[5,1],[3,5],4,6,10,4)] + [t_exh(r,n,m,s,v) for n,m,s,v in ((1,1,5,5),(5,3,10,10),(100,100,1000,10),(1000,500,10**9,10**9),(10000,10000,10**9,10**9),(10000,10000,1000,5),(10000,1000,10**9,10**9))], lambda r: t_exh(r, r.randint(1,6), r.randint(1,6), 8, 5))

def t_hay(rng, n, q, span=10**9):
    xs = rng.sample(range(0, span+1), n); qs = [sorted([rng.randint(0, span), rng.randint(0, span)]) for _ in range(q)]
    return lines([n, q], xs, *qs)
G['haybales'] = (lambda r: [lines([4,6],[3,2,7,5],[2,3],[2,4],[2,5],[2,7],[4,6],[8,10])] + [t_hay(r,n,q,s) for n,q,s in ((1,1,5),(10,10,20),(1000,1000,10**6),(15000,15000,10**9))], None)

def t_cow(rng, n, dmax=10**5):
    d = [rng.randint(1, dmax) for _ in range(n)]; T = rng.randint(max(d), sum(d)); return lines([n, T], *d)
G['cowdance'] = (lambda r: [lines([5,8],4,7,8,6,4)] + [t_cow(r,n,d) for n,d in ((1,5),(5,10),(100,1000),(5000,10**5),(10000,10**5),(10000,3))], None)

def t_lem(rng, n, wmax=None): return lines(n, [rng.randint(0, wmax if wmax is not None else n) for _ in range(n)])
G['lemonade'] = (lambda r: [lines(5,[7,1,400,2,2])] + [t_lem(r,n,w) for n,w in ((1,0),(5,2),(100,50),(1000,10**9),(50000,50000),(50000,300))], None)

def t_grass(rng, n, star=False):
    rows = [[1 if star and rng.random()<0.5 else rng.randint(1, i), i+1] for i in range(1, n)]
    perm = list(range(1, n+1)); rng.shuffle(perm); return lines(n, *[[perm[a-1], perm[b-1]] for a,b in rows])
G['grass'] = (lambda r: [lines(4,[1,2],[4,3],[2,3])] + [t_grass(r,n,s) for n,s in ((1,False),(2,False),(10,False),(1000,False),(40000,False),(40000,True))], lambda r: t_grass(r, r.randint(1,8)))

def t_close(rng, n, m):
    pairs = set()
    while len(pairs) < m:
        a, b = rng.randint(1, n), rng.randint(1, n)
        if a != b: pairs.add((min(a,b), max(a,b)))
    order = list(range(1, n+1)); rng.shuffle(order)
    return lines([n, m], *[list(p) for p in pairs], *order)
G['closing'] = (lambda r: [lines([4,3],[1,2],[2,3],[3,4],3,4,1,2)] + [t_close(r,n,m) for n,m in ((1,0),(3,2),(10,15),(1000,3000),(3000,3000),(20000,30000),(20000,24000))], lambda r: t_close(r, (n:=r.randint(1,8)), r.randint(0, n*(n-1)//2)))

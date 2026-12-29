# Batch 6: VOI 2023 and VOI 2022 (same conventions as gens4). Some limits are lower than the originals to keep test files small.
import math, random
from gens import lines
from gens2 import rc
from gens5 import tree
from gens4 import SUB, reg
import gens4
G = {}
def add(key, *a): reg(key, *a); G[key] = gens4.G.pop(key)

def t_dna(r, n, q=.5, run=3, al='ATGX'):
    s = ''
    while len(s) < n: s += ('?' if r.random() < q else r.choice(al)) * r.randint(1, max(1, int(run ** r.random() + .5)))
    return s[:n] + '\n'
add('voi23dna', 'A?T?G\n', [
    (20, lambda r: ['?\n', 'X\n', '??????????\n', t_dna(r, 10), t_dna(r, 9, .3, 2)]),
    (20, lambda r: [t_dna(r, 20), t_dna(r, 20, .7), t_dna(r, 20, .3, 4, 'AT')]),
    (24, lambda r: [t_dna(r, 5000), t_dna(r, 5000, .5, 60), t_dna(r, 5000, .9, 4, 'AT')]),
    (16, lambda r: [t_dna(r, 100000), t_dna(r, 100000, .5, 2000)]),
    (20, lambda r: [t_dna(r, 1000000), t_dna(r, 1000000, .5, 30000, 'AG')])],
    lambda r: t_dna(r, r.randint(1, 8), .5, r.choice((1, 3))), 0)

def t_inc(r, n, W=5, kind='rand', V=10**9, chain=False):
    a = rc(r, 1, V, n); L = []
    if kind == 'step':    # slow spreading: everyone looks at close neighbours only
        for i in range(1, n + 1): L.append([max(1, i - r.randint(0, W)), min(n, i + r.randint(0, W))])
    elif kind == 'mono':  # both ends sorted: no interval strictly inside another
        x, y = sorted(rc(r, 1, n, n)), sorted(rc(r, 1, n, n)); L = [[min(p, q), max(p, q)] for p, q in zip(x, y)]
        x, y = sorted(p for p, _ in L), sorted(q for _, q in L); L = [[p, q] for p, q in zip(x, y)]
    elif kind == 'near':  # sorted ends and long chains
        L = [[max(1, i - W), max(1, i - 1)] for i in range(1, n + 1)]; a[0] = V
    elif kind == 'perm':  # chain through a random permutation
        p = r.sample(range(1, n + 1), n); nx = [0] * (n + 1)
        for u, v in zip(p, p[1:] + [p[0]]): nx[u] = v
        L = [[max(1, nx[i] - r.randint(0, W)), nx[i]] if r.random() < .3 else [nx[i], nx[i]] for i in range(1, n + 1)]
    else:
        for i in range(n): x = r.randint(1, n); L.append([x, min(n, x + int(W * r.random() ** 2))])
    return lines(n, a, *L)
add('voi23income', lines(4, [1, 2, 3, 4], [2, 2], [3, 3], [1, 2], [1, 3]), [
    (18, lambda r: [t_inc(r, 1), t_inc(r, 500, 1, 'step'), t_inc(r, 500, 3), t_inc(r, 500, 0, 'perm')]),
    (16, lambda r: [t_inc(r, 20000, 20), t_inc(r, 50000, 50000), t_inc(r, 20000, 1000, 'step')]),
    (20, lambda r: [t_inc(r, 50000, 0, 'perm'), t_inc(r, 20000, 1, 'step', 5), t_inc(r, 20000, 1, 'near')]),
    (24, lambda r: [t_inc(r, 50000, 0, 'mono'), t_inc(r, 20000, 30, 'near')]),
    (22, lambda r: [t_inc(r, 100000, 5, 'perm'), t_inc(r, 20000, 200, 'step'), t_inc(r, 10000, 2, V=3)])],
    lambda r: t_inc(r, r.randint(1, 8), r.choice((0, 1, 2, 4)), r.choice(('step', 'mono', 'near', 'perm', 'rand')), r.choice((3, 20))), 0)

def t_rob(r, W, L, N, Q, span=None):
    cur, st, qs = set(), [], []; base = r.randint(1, max(1, L - (span or L) + 1)); hi = min(L, base + (span or L) - 1)
    N = min(N, max(1, W * (hi - base + 1) // 2)); pt = lambda: (r.randint(1, W), r.randint(base, hi) if r.random() < .97 else r.randint(1, L))
    while len(cur) < N:
        p = pt()
        if p not in cur: cur.add(p); st.append(p)
    pool = st[:]
    while len(qs) < Q:
        p = r.choice(pool) if pool and r.random() < .5 else pt()
        if p in cur and len(cur) == 1: 
            p = pt()
            if p in cur and W * L == 1: raise ValueError
            if p in cur: continue
        cur ^= {p}; pool.append(p); qs.append(p)
    return lines([W, L, N, Q], *st, *qs)
add('voi23robot', lines([3, 7, 1, 2], [2, 3], [3, 7], [2, 3]), [
    (16, lambda r: [t_rob(r, 1, 10, 3, 30), t_rob(r, 1, 10**9, 20000, 20000), t_rob(r, 1, 10**9, 5, 20000)]),
    (20, lambda r: [t_rob(r, 3, 10**9, 20000, 20000), t_rob(r, 3, 60000, 20000, 20000), t_rob(r, 3, 10**9, 3, 10000, 20)]),
    (14, lambda r: [t_rob(r, 15, 200, 200, 200), t_rob(r, 9, 150, 5, 200), t_rob(r, 15, 5, 30, 200), t_rob(r, 7, 200, 100, 200, 30)]),
    (20, lambda r: [t_rob(r, 15, 10**9, 50000, 1), t_rob(r, 15, 10000, 30000, 1)]),
    (14, lambda r: [t_rob(r, 15, 10000, 30000, 100), t_rob(r, 15, 10000, 200, 100), t_rob(r, 13, 9999, 5000, 100)]),
    (16, lambda r: [t_rob(r, 15, 10**9, 50000, 50000), t_rob(r, 15, 10000, 50000, 50000), t_rob(r, 15, 10**9, 100, 30000, 60), t_rob(r, 12, 300000, 30000, 30000)])],
    lambda r: t_rob(r, r.randint(1, 5), r.randint(2, 12), r.randint(1, 5), 8), 1)

def t_whome(r, n, S, A=10**6, P=10**9, C=10**6, clump=False):
    base = rc(r, 1, A, max(1, n // 7)); a = [min(A, max(1, r.choice(base) + r.randint(-20, 20))) for _ in range(n)] if clump else rc(r, 1, A, n)
    return lines([n, len(S), r.randint(max(1, P // 2), P), r.randint(1, C)], a, S)
def sizes(r, n, m, small=False):
    while True:
        s = r.sample(range(2, max(m + 2, min(n, 12 if small else n // m)) + 1), m)
        if sum(s) <= n: return s
add('voi23wood', lines([10, 2, 11, 1], [14, 5, 6, 4, 4, 4, 7, 8, 9, 1], [4, 2]), [
    (25, lambda r: [lines([4, 1, 7, 2], [8, 5, 4, 7], [3]), t_whome(r, 10, [3], 20, 30, 2), t_whome(r, 10, [2], 30, 100, 3), t_whome(r, 9, [9]), t_whome(r, 10, [4], 9, 10, 1)]),
    (25, lambda r: [t_whome(r, 1000, [2], 10**6, 10**9, 50), t_whome(r, 1000, [2], 1000, 100, 5), t_whome(r, 1000, [2], clump=True, C=10**6)]),
    (25, lambda r: [t_whome(r, 100000, sizes(r, 100000, 2, True), C=10**4), t_whome(r, 50000, sizes(r, 50000, 2)), t_whome(r, 100, [40, 60]), t_whome(r, 50000, [2, 3], clump=True, C=10**5)]),
    (25, lambda r: [t_whome(r, 100000, sizes(r, 100000, 6, True), C=2000), t_whome(r, 60000, sizes(r, 60000, 6)), t_whome(r, 60000, [5, 7, 2, 12, 20, 3], clump=True, C=10**6), t_whome(r, 21, [2, 6, 3, 5, 4]), t_whome(r, 50000, [3, 100, 7], 10**6, 10**9, 100)])],
    lambda r: (lambda n: t_whome(r, n, sizes(r, n, r.randint(1, 3) if n >= 9 else 1, True), r.choice((9, 30)), r.choice((10, 60)), 3))(r.randint(2, 9)), 2)

def t_smart(r, n, M, k=None, w=None):
    rs, area = [], 0
    for _ in range(n):
        x = r.randint(1, M - 1); y = r.randint(1, M - 1); a = r.randint(1, max(1, int((w or M) ** r.random()))); b = r.randint(1, max(1, int((w or M) ** r.random())))
        rs.append([x, y, min(M, x + a), min(M, y + b)])
    big = max((x2 - x + 1) * (y2 - y + 1) for x, y, x2, y2 in rs)   # certainly not more than the union
    return lines([n, max(1, min(k or 10**18, 10**18, r.randint(big // 2 + 1, big)))], *rs)
add('voi23smart', lines([2, 10], [1, 2, 3, 4], [2, 1, 4, 3]), [
    (16, lambda r: [t_smart(r, 1, 10), t_smart(r, 100, 1000), t_smart(r, 100, 1000, w=50), t_smart(r, 80, 100)]),
    (20, lambda r: [t_smart(r, 15, 5 * 10**7), t_smart(r, 15, 5 * 10**7, w=10**6), t_smart(r, 12, 3 * 10**7)]),
    (16, lambda r: [t_smart(r, 1000, 5 * 10**7), t_smart(r, 1000, 5 * 10**7, w=10**6)]),
    (20, lambda r: [t_smart(r, 30000, 100000, w=2000), t_smart(r, 30000, 100000)]),
    (16, lambda r: [t_smart(r, 30000, 5 * 10**7, 10**5), t_smart(r, 20000, 5 * 10**7, 10**5, 300)]),
    (12, lambda r: [t_smart(r, 30000, 5 * 10**7), t_smart(r, 30000, 5 * 10**7, w=10**6), t_smart(r, 30000, 5 * 10**7, w=3000)])],
    lambda r: t_smart(r, r.randint(1, 4), r.choice((5, 12))), 0)

def t_food(r, n, S, Q=1, W=1, C=10**6, shape='rand'):
    lg = lambda m: r.randint(1, max(1, int(m ** r.random())))
    return lines([n, S], *[[lg(Q), lg(W), r.randint(1, C)] for _ in range(n)], *([[1, i] if r.random() < .5 else [i, 1] for i in range(2, n + 1)] if shape == 'star' else [[p, i] for p, i in tree(r, n, shape, False)]))
add('voi23food', lines([6, 9], [2, 1, 5], [4, 3, 1], [1, 3, 2], [1, 2, 4], [1, 1, 10], [1, 7, 1], [1, 2], [2, 3], [2, 4], [1, 5], [5, 6]), [
    (16, lambda r: [t_food(r, 5000, 5000, 1, 5000, shape='star'), t_food(r, 5000, 4000, 1, 3, shape='star'), t_food(r, 100, 5000, 1, 5, shape='star'), t_food(r, 1, 1)]),
    (14, lambda r: [t_food(r, 500, 500, 100, 50), t_food(r, 500, 500, 5, 5, shape='deep'), t_food(r, 300, 500, 2, 2)]),
    (20, lambda r: [t_food(r, 5000, 2000), t_food(r, 5000, 4999, shape='deep'), t_food(r, 4000, 4001)]),
    (16, lambda r: [t_food(r, 5000, 5000, 1, 5000), t_food(r, 5000, 5000, 1, 10, shape='deep')]),
    (20, lambda r: [t_food(r, 5000, 5000, 5000, 5000, shape='star'), t_food(r, 5000, 5000, 30, 3, shape='star'), t_food(r, 60, 5000, 5000, 3, shape='star')]),
    (14, lambda r: [t_food(r, 5000, 5000, 5000, 5000), t_food(r, 5000, 5000, 100, 2, shape='deep'), t_food(r, 5000, 5000, 5000, 1, shape='path'), t_food(r, 50, 5000, 5000, 4)])],
    lambda r: t_food(r, r.randint(1, 5), r.randint(1, 14), 4, 4, 9, r.choice(('rand', 'deep', 'star'))), 1)

def t_pair(r, n, d, V, target=None):
    a = rc(r, 1, V, n)
    if target:   # many pairs near one sum
        a = []
        while len(a) + 1 < n: x = r.randint(1, target - 1); a += [x, max(1, target - x + r.randint(0, d + 1))] if r.random() < .8 else [r.randint(1, target)]
        a = (a + [r.randint(1, target)])[:n]
    r.shuffle(a); return lines([n, d], a)
add('voi22pair', lines([7, 1], [9, 1, 2, 4, 5, 6, 8]), [
    (20, lambda r: [t_pair(r, 2, 0, 5), t_pair(r, 10, 0, 6), t_pair(r, 10, 0, 9, 12), t_pair(r, 9, 0, 1), t_pair(r, 10, 0, 10**9, 10**9)]),
    (20, lambda r: [t_pair(r, 200, 0, 60), t_pair(r, 200, 0, 9, 10**8), t_pair(r, 199, 0, 10**9)]),
    (20, lambda r: [t_pair(r, 2000, 0, 900), t_pair(r, 2000, 0, 9, 10**9), t_pair(r, 2000, 0, 10**9), t_pair(r, 1999, 0, 3)]),
    (30, lambda r: [t_pair(r, 200, 1, 80), t_pair(r, 200, 1, 9, 10**8), t_pair(r, 199, 1, 9, 150), t_pair(r, 200, 1, 2), t_pair(r, 2, 1, 9)]),
    (10, lambda r: [t_pair(r, 2000, 1, 1200), t_pair(r, 2000, 1, 9, 10**9), t_pair(r, 2000, 1, 9, 2500), t_pair(r, 1999, 1, 10**9)])],
    lambda r: t_pair(r, r.randint(2, 8), r.choice((0, 1)), r.choice((4, 12)), r.choice((None, 9))), 3)

def t_graph(r, n, b, miss, nz=.5):
    a, c = [0] * (n + 1), 0
    for i in range(n, 0, -1):   # a valid sequence first, then hide some entries
        m = min(i - 1, b - c)
        if m > 0 and r.random() < nz: a[i] = r.randint(1, m); c += 1
    hide = r.sample(range(1, n + 1), miss)
    for i in hide: a[i] = -1
    return lines([n, b], a[1:])
add('voi22graph', lines([4, 1], [-1, -1, 1, -1]), [
    (25, lambda r: [lines([1, 1], [-1]), t_graph(r, 6, 3, 6), t_graph(r, 6, 6, 4), t_graph(r, 5, 2, 3), lines([3, 1], [0, 1, 1])]),
    (30, lambda r: [t_graph(r, 200, 100, 1, .4), t_graph(r, 200, 200, 1), t_graph(r, 150, 20, 1, .05)]),
    (25, lambda r: [t_graph(r, 200, 100, 200), t_graph(r, 200, 150, 90), t_graph(r, 199, 5, 120, .03), t_graph(r, 200, 200, 200)]),
    (20, lambda r: [t_graph(r, 2000, 1000, 2000), t_graph(r, 2000, 1500, 900), t_graph(r, 2000, 2000, 1999), t_graph(r, 1999, 40, 1500, .01)])],
    lambda r: (lambda n: t_graph(r, n, r.randint(1, n), r.randint(0, n)))(r.randint(1, 5)), 0)

def t_inet(r, n, V, kind='rand', k=None, dens=1.0):
    k = k or r.randint(1, 20); s = set()
    if kind == 'line':
        t = r.randrange(3); c = r.randint(0, V)
        while len(s) < n: x = r.randint(0, V); s.add((x, c) if t == 0 else (c, x) if t == 1 else (x, V - x))
    elif kind == 'cluster':
        cs = [(r.randint(0, V), r.randint(0, V)) for _ in range(60)]; w = max(3, V // 400)
        while len(s) < n: x, y = r.choice(cs); s.add((min(V, max(0, x + r.randint(-w, w))), min(V, max(0, y + r.randint(-w, w)))))
    else:
        while len(s) < n: s.add((r.randint(0, V), r.randint(0, V)))
    s = list(s); r.shuffle(s)
    # the k+1-component guarantee: pick S below the (k+1)-th largest edge of a spanning tree, found by the brute/reference helper
    from build import comp, run
    e = comp('h_inet', HELP); w = list(map(int, run(e, lines([n, 1, 1], *s)).split()))   # spanning tree edges, sorted
    k = min(k, n - 1); hi = len(w) - k; i = r.randint(max(0, int(hi * (1 - .2 * dens))), hi)
    S = max(1, w[i] - 1) if i < len(w) else 1
    while sum(x > S for x in w) < k: S -= 1
    return lines([n, max(1, min(S, 10**9)), k], *s) if S >= 1 else t_inet(r, n, V, kind, 1, dens)
import refs7
HELP = refs7.R['voi22net'].replace('if(x[0]>s){if(!k)break;k--;r+=x[0];}p[u]=v;}printf("%lld\\n",r);', 'printf("%lld ",x[0]);p[u]=v;}')
assert HELP != refs7.R['voi22net']
add('voi22net', lines([5, 4, 1], [1, 1], [3, 4], [8, 5], [5, 5], [7, 1]), [
    (20, lambda r: [t_inet(r, 2, 10), t_inet(r, 1000, 10**9), t_inet(r, 1000, 10**6, 'cluster'), t_inet(r, 700, 40)]),
    (20, lambda r: [t_inet(r, 40000, 10**9, 'line'), t_inet(r, 40000, 10**8, 'line')]),
    (20, lambda r: [t_inet(r, 50000, 1000), t_inet(r, 8000, 1000)]),
    (40, lambda r: [t_inet(r, 50000, 10**9), t_inet(r, 50000, 10**9, 'cluster'), t_inet(r, 30000, 10**9, 'cluster', 20)])],
    lambda r: t_inet(r, r.randint(2, 9), r.choice((5, 30))), 0)

def t_sseq(r, n, M, W=10**6, same=False, pos=.5, w=None):
    d = r.randint(0, M // 3); o = []
    for _ in range(n):
        x = r.randint(1, M - d) if same else r.randint(1, M); y = x + d if same else min(M, x + r.randint(0, w or M))
        o.append([x, y, r.randint(1, W) * (1 if r.random() < pos else -1)])
    return lines(n, *o)
add('voi22seg', lines(4, [1, 2, -5], [3, 5, 6], [3, 4, -1], [4, 6, 3]), [
    (30, lambda r: [lines(1, [1, 1, -5]), t_sseq(r, 200, 100), t_sseq(r, 200, 10**6, pos=.4), t_sseq(r, 100, 20, 5)]),
    (30, lambda r: [t_sseq(r, 2000, 10**6), t_sseq(r, 2000, 1000, w=30, pos=.45), t_sseq(r, 2000, 10**6, pos=.3)]),
    (20, lambda r: [t_sseq(r, 50000, 10**6, same=True), t_sseq(r, 50000, 1000, same=True, pos=.45)]),
    (20, lambda r: [t_sseq(r, 50000, 10**6), t_sseq(r, 50000, 10**6, w=300, pos=.48), t_sseq(r, 50000, 5000, pos=.4)])],
    lambda r: t_sseq(r, r.randint(1, 7), r.choice((4, 9)), 6), 0)

def t_paint(r, W, H, n, m, q, rect=False):
    polys, anc = [], [None]
    def cr(a, b, c): return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    def shape(x1, y1, x2, y2):   # clockwise polygon inside the closed box, or None
        if rect:
            a, b = sorted(r.sample(range(x1, x2 + 1), 2)); c, d = sorted(r.sample(range(y1, y2 + 1), 2))
            if r.random() < .8: a, b, c, d = x1, x2, y1, y2
            p = [(a, c), (a, d), (b, d), (b, c)]
        else:
            for _ in range(12):
                t = sorted((r.uniform(0, 2 * math.pi) for _ in range(m)), reverse=True); cx, cy, rx, ry = (x1 + x2) / 2, (y1 + y2) / 2, (x2 - x1) / 2, (y2 - y1) / 2
                f = (lambda v: 1) if m == 5 or r.random() < .7 else (lambda v: min(1.4, 1 / max(abs(math.cos(v)), abs(math.sin(v)))))
                p = [(min(x2, max(x1, round(cx + rx * f(v) * math.cos(v)))), min(y2, max(y1, round(cy + ry * f(v) * math.sin(v))))) for v in t]
                if all(cr(p[i], p[(i + 1) % m], p[(i + 2) % m]) < 0 for i in range(m)) and abs(sum(p[i][0] * p[(i + 1) % m][1] - p[i][1] * p[(i + 1) % m][0] for i in range(m))) > (x2 - x1) * (y2 - y1) * .5: break
            else: return None
        k = r.randrange(m); return p[k:] + p[:k]
    def inner(p):                # box strictly inside p
        cx, cy = sum(a for a, _ in p) / m, sum(b for _, b in p) / m; X, Y = max(a for a, _ in p) - min(a for a, _ in p), max(b for _, b in p) - min(b for _, b in p)
        for s in (.49, .4, .33, .27, .2, .15, .1):
            b = (math.ceil(cx - X * s), math.ceil(cy - Y * s), math.floor(cx + X * s), math.floor(cy + Y * s))
            if b[2] - b[0] >= 3 and b[3] - b[1] >= 3 and all(cr(p[i], p[(i + 1) % m], c) < 0 for i in range(m) for c in ((b[0], b[1]), (b[0], b[3]), (b[2], b[1]), (b[2], b[3]))): return b
    best = []
    for _ in range(8 if n > 9 else 1):   # an unlucky early split wastes most of the board, so keep the fullest attempt
        polys = []
        box = [(1, 1, W - 1, H - 1, n)]
        while box:
            x1, y1, x2, y2, k = box.pop()
            if k <= 0 or x2 - x1 < 3 or y2 - y1 < 3: continue
            if r.random() < (.5 if k > 1 else 1):
                p = shape(x1, y1, x2, y2)
                if not p: continue
                polys.append(p); b = inner(p)
                if b: box.append((*b, k - 1))
            else:
                f = r.uniform(.35, .65); a = int(k * f)
                if (x2 - x1 >= y2 - y1): c = int(x1 + (x2 - x1) * f); box += [(x1, y1, c, y2, a), (c + 1, y1, x2, y2, k - a)]
                else: c = int(y1 + (y2 - y1) * f); box += [(x1, y1, x2, c, a), (x1, c + 1, x2, y2, k - a)]
        if len(polys) > len(best): best = polys
        if len(best) >= n * .6: break
    polys = best
    if not polys: return t_paint(r, W, H, n, m, q, rect)
    r.shuffle(polys); edges = polys if len(polys) <= 60 else None; qs = []
    while len(qs) < q:
        p = r.choice(polys); a, b = r.choice(p); d = max(2, (max(x for x, _ in p) - min(x for x, _ in p)) // 2)
        z = (r.randint(1, W - 1), r.randint(1, H - 1)) if r.random() < .3 else (min(W - 1, max(1, a + r.randint(-d, d))), min(H - 1, max(1, b + r.randint(-d, d))))
        qs.append(z)
    return lines([W, H, len(polys), m, len(qs)], *[[c for v in p for c in v] for p in polys], *clean(qs, polys, r, W, H))
def clean(qs, polys, r, W, H):   # move query points off polygon borders (grid buckets keep this fast)
    B = max(1, max(W, H) // 200); grid = {}
    for i, p in enumerate(polys):
        for a, b in zip(p, p[1:] + p[:1]):
            for gx in range(min(a[0], b[0]) // B, max(a[0], b[0]) // B + 1):
                xl, xh = max(min(a[0], b[0]), gx * B), min(max(a[0], b[0]), gx * B + B)
                if a[0] == b[0]: lo, hi = sorted((a[1], b[1]))
                else: lo, hi = sorted((a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]) for t in (xl, xh)))
                for gy in range(max(0, int(lo - 1)) // B, int(hi + 1) // B + 1): grid.setdefault((gx, gy), []).append((a, b))
    def on(z): return any((b[0] - a[0]) * (z[1] - a[1]) == (b[1] - a[1]) * (z[0] - a[0]) and min(a[0], b[0]) <= z[0] <= max(a[0], b[0]) and min(a[1], b[1]) <= z[1] <= max(a[1], b[1]) for a, b in grid.get((z[0] // B, z[1] // B), ()))
    out = []
    for z in qs:
        for _ in range(500):
            if not on(z): break
            z = (r.randint(1, W - 1), r.randint(1, H - 1))
        else: z = None
        if z: out.append(z)
    while len(out) < len(qs): out.append(r.choice(out))
    return out
M8 = 10**8
add('voi22paint', lines([9, 8, 4, 3, 3], [8, 1, 1, 1, 1, 7], [5, 7, 8, 7, 8, 5], [2, 3, 2, 5, 3, 4], [2, 2, 4, 3, 5, 2], [7, 6], [6, 2], [8, 3]), [
    (30, lambda r: [t_paint(r, 60, 50, 20, 4, 20, True), t_paint(r, M8, M8, 20, 4, 20, True), t_paint(r, 1000, 30, 15, 4, 20, True)]),
    (35, lambda r: [t_paint(r, M8, M8, 2000, 3, 2000), t_paint(r, M8, 10**7, 2000, 5, 2000), t_paint(r, 3000, 3000, 2000, 4, 2000), t_paint(r, 300, 400, 500, 4, 2000, True)]),
    (25, lambda r: [t_paint(r, M8, M8, 20000, 4, 20000, True), t_paint(r, 5000, 5000, 20000, 4, 20000, True)]),
    (10, lambda r: [t_paint(r, M8, M8, 20000, m, 20000) for m in (3, 5)] + [t_paint(r, 20000, 20000, 20000, 4, 20000)])],
    lambda r: t_paint(r, r.randint(12, 40), r.randint(12, 40), r.randint(1, 7), r.randint(3, 5), 6, False), 1)

add('voi22matrix', '1 3\n', [
    (20, lambda r: [lines([3, 3]), lines([1, 1]), lines([100, 100]), lines([7, 1400]), lines([5000, 2])]),
    (30, lambda r: [lines([1, x]) for x in (4, 1000, 999983, 10**9, r.randint(10**8, 10**9), 961)]),
    (20, lambda r: [lines([10**6, 10**6]), lines([r.randint(1, 10**6), r.randint(1, 10**6)]), lines([999983, 27])]),
    (30, lambda r: [lines([10**9, 10**9]), lines([999999937, 10**9]), lines([r.randint(1, 10**9), r.randint(1, 10**9)]), lines([31607**2, 31607**2 - 1]), lines([12, 10**9])])],
    lambda r: lines([r.randint(1, 40), r.randint(1, 40)]), 1)

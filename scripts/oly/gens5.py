# Batch 5: VOI 2025 and VOI 2024 (same conventions as gens4). Some limits are lower than the originals to keep test files small.
import random
from gens import lines
from gens2 import rc
from gens4 import SUB, reg
import gens4
G = {}
def add(key, *a): reg(key, *a); G[key] = gens4.G.pop(key)

def tree(r, n, shape='rand', shuffle=True):
    f = {'path': lambda i: i - 1, 'rand': lambda i: r.randint(1, i - 1), 'deep': lambda i: max(1, i - r.randint(1, 4)), 'star': lambda i: 1 if r.random() < .97 else r.randint(1, i - 1), 'bin': lambda i: i // 2}[shape]
    e = [[f(i), i] for i in range(2, n + 1)]
    if shuffle:
        p = list(range(1, n + 1)); r.shuffle(p); e = [[p[a - 1], p[b - 1]][::r.choice((1, -1))] for a, b in e]; r.shuffle(e)
    return e

def t_ship(r, n, k, shape='path', W=10**9, chain=.7):
    qs, at, pool = [], 1, [1]
    for _ in range(k):
        u = r.choice(pool[-20:]) if r.random() < chain else r.randint(1, n)
        v = r.randint(1, n) if r.random() < .6 else r.choice(pool)
        while v == u: v = r.randint(1, n)
        if u in pool[-20:]: pool.append(v)
        qs.append([u, v])
    return lines(n, rc(r, 0, W, n), *tree(r, n, shape, shape != 'path'), k, *qs)
add('voi25ship', lines(4, [1, 2, 3, 4], [1, 2], [2, 3], [3, 4], 4, [1, 3], [1, 2], [2, 3], [2, 4]), [
    (20, lambda r: [t_ship(r, n, k) for n, k in ((2, 1), (10, 20), (100, 100))] + [lines(7, [1, 5, 5, 7, 3, 16, 1], [1, 4], [1, 2], [2, 3], [4, 5], [5, 6], [5, 7], 7, [1, 3], [3, 2], [1, 4], [4, 2], [2, 5], [5, 7], [5, 6])][:0]),
    (20, lambda r: [t_ship(r, 10000, 100, chain=1)]),
    (20, lambda r: [t_ship(r, 40000, 40000, chain=1)]),
    (20, lambda r: [lines(7, [1, 5, 5, 7, 3, 16, 1], [1, 4], [1, 2], [2, 3], [4, 5], [5, 6], [5, 7], 7, [1, 3], [3, 2], [1, 4], [4, 2], [2, 5], [5, 7], [5, 6]), t_ship(r, 10000, 100, 'rand'), t_ship(r, 10000, 100, 'deep', chain=1)]),
    (20, lambda r: [t_ship(r, 50000, 50000, s, chain=c) for s, c in (('rand', .95), ('deep', 1))])],
    lambda r: t_ship(r, r.randint(2, 7), r.randint(1, 9), r.choice(('rand', 'path', 'deep')), 9, .8), 0)

def t_robot(r, n, k, mode='rand'):
    k = min(k, (n + 1) // 2)
    if mode == 'grid': st = n // (k + 1); return lines([n, k], *[[i * st + r.randint(0, max(0, st // 9)), i * st + max(st // 2, st // 9 + 1)] for i in range(k)])
    p = sorted(r.sample(range(n + 1), 2 * k)); return lines([n, k], *[[p[2 * i], p[2 * i + 1]] for i in range(k)])
add('voi25robot', lines([3, 1], [0, 1]), [
    (16, lambda r: [lines([5, 2], [1, 2], [3, 5]), t_robot(r, 1, 1), t_robot(r, 50, 8), t_robot(r, 200, 60), t_robot(r, 199, 5)]),
    (16, lambda r: [t_robot(r, 2000, 20), t_robot(r, 1999, 20, 'grid')]),
    (20, lambda r: [t_robot(r, 20000, 2000), t_robot(r, 19999, 1500, 'grid')]),
    (20, lambda r: [t_robot(r, 10**9, 500), t_robot(r, 10**9 - 1, 500, 'grid'), t_robot(r, 10**9, 1)]),
    (28, lambda r: [t_robot(r, 10**9, 2000), t_robot(r, 10**9 - 1, 2000, 'grid'), t_robot(r, 10**9, 1999, 'grid')])],
    lambda r: t_robot(r, r.randint(1, 14), r.randint(1, 5)), 0)

def num(r, d):
    s = [r.randint(1, 9)]
    if r.random() < .3: return ''.join(map(str, s + rc(r, 0, 9, d - 1)))
    while len(s) < d: s.append(r.choice([x for x in range(10) if (x + s[-1]) % 5]))   # no forbidden pair, so long prefixes matter
    return ''.join(map(str, s))
def t_num(r, k, T, dl, dh=None):
    o = []
    for _ in range(T): a, b = sorted((int(num(r, r.randint(dl, dh or dl))), int(num(r, r.randint(dl, dh or dl))))); o.append([a, b])
    return lines(k, T, *o)
def t_pow(r, T, D):   # L = 10^d
    return lines(2, T, *[[10**d, 10**(d + 1) - 1] for d in (r.randint(0, D) for _ in range(T))])
add('voi25pnum', lines(1, 3, [1, 10], [100, 105], [111239, 111245]), [
    (12, lambda r: [lines(2, 3, [1, 10], [100, 105], [111239, 111245]), t_num(r, 1, 10, 1, 6), t_num(r, 2, 10, 5, 6), lines(2, 1, [1, 10**6])]),
    (12, lambda r: [t_num(r, 1, 10, 1, 18), lines(1, 1, [1, 10**18])]),
    (12, lambda r: [t_num(r, 1, 2700, 18), t_num(r, 1, 8000, 1, 9)]),
    (12, lambda r: [t_num(r, 1, 50, 990, 1000), t_num(r, 1, 900, 40, 60)]),
    (20, lambda r: [t_num(r, 2, 10, 1, 9), t_num(r, 2, 10, 9)]),
    (16, lambda r: [t_pow(r, 10, 20), t_pow(r, 80, 999)]),
    (16, lambda r: [t_num(r, 2, 50, 990, 1000), t_num(r, 2, 20000, 1, 3), t_num(r, 2, 440, 1, 200), lines(2, 1, [1, 10**1000])])],
    lambda r: lines(r.choice((1, 2)), 3, *[(lambda a: [a, a + r.randint(0, 3000)])(r.choice((r.randint(1, 1500), r.randint(1, 200000)))) for _ in range(3)]), 0)

def t_cyc(r, T, n, half=False, dens=None, fixed=False):
    o = []
    for _ in range(T):
        N = n if fixed else r.randint(4 if half else 2, n); lim = (N + 1) // 2 - 1 if half else N
        tot = max(2, min(N, int(N * (dens or r.random())))); m = r.randint(1, tot - 1); l = tot - m
        if half: m, l = min(m, max(1, lim // 2)), min(l, max(1, lim - lim // 2)); 
        if half and lim < 2: N, lim, m, l = 5, 2, 1, 1
        p = r.sample(range(1, lim + 1), m + l); o += [[N, m, l], p[:m], p[m:]]
    return lines(T, *o)
add('voi25cycle', lines(1, [12, 6, 4], [1, 3, 5, 7, 9, 11], [2, 12, 8, 4]), [
    (10, lambda r: [t_cyc(r, 10, 10), t_cyc(r, 10, 10, True), t_cyc(r, 10, 10, dens=1)]),
    (15, lambda r: [t_cyc(r, 10, 500, True), t_cyc(r, 4, 500, True, .4, True)]),
    (15, lambda r: [t_cyc(r, 10, 5000, True), t_cyc(r, 10, 5000, True, .5, True)]),
    (20, lambda r: [t_cyc(r, 10, 5000), t_cyc(r, 10, 5000, dens=.6, fixed=True), t_cyc(r, 10, 5000, dens=1, fixed=True)]),
    (20, lambda r: [t_cyc(r, 2, 100000, True, .5, True), t_cyc(r, 4, 50000, True)]),
    (20, lambda r: [t_cyc(r, 2, 100000, fixed=True, dens=.5), t_cyc(r, 2, 100000, fixed=True, dens=.99), t_cyc(r, 18000, 18)])],
    lambda r: t_cyc(r, 4, 8), 4)

def t_seq(r, q, K, mode='all'):
    b, nx, o = [0], 1, []           # b holds [start, len] blocks loosely; exact when total length is small
    segs = [[0, 1]]; tot = 1; cap = 10**9
    first = q if mode != 'firstadd' else q // 2
    for i in range(q):
        t = 1 if i < 1 else r.choice((1, 1, 3)) if mode == 'noerase' else (1 if i < first else 3) if mode == 'firstadd' else r.choice((1, 1, 2, 3, 3))
        if t == 2 and tot < 3: t = 3
        if t == 3:
            x, y = sorted((r.randint(1, tot), r.randint(1, tot))); o.append([3, x, y]); continue
        j = r.randrange(max(0, len(segs) - 400) if r.random() < .8 else 0, len(segs)); s, l = segs[j]; d = r.choice((0, l - 1, r.randrange(l)))
        if t == 1:
            k = min(K, cap // q); k = max(1, int(k ** r.random())) if r.random() < .5 else r.randint(1, k)
            new = [[s, d + 1], [nx, k]] + ([[s + d + 1, l - d - 1]] if d + 1 < l else []); segs[j:j + 1] = new; nx += k; tot += k; o.append([1, s + d, k])
        else:
            avail = (l - d - 1) + sum(z[1] for z in segs[j + 1:j + 4])
            if avail < 1: o.append([3, 1, tot]); continue
            h = r.randint(1, avail); o.append([2, s + d, h]); tot -= h
            rest = l - d - 1; cut = min(rest, h); h -= cut; new = [[s, d + 1]] + ([[s + d + 1 + cut, rest - cut]] if rest > cut else [])
            e = j + 1; tail = []
            while h:
                a, m = segs[e]; e += 1
                if m <= h: h -= m
                else: tail = [[a + h, m - h]]; h = 0
            segs[j:e] = new + tail
    return lines(q, *o)
add('voi25seq', lines(6, [1, 0, 3], [1, 1, 2], [3, 3, 5], [2, 4, 2], [1, 4, 4], [3, 2, 7]), [
    (15, lambda r: [t_seq(r, 10, 5), t_seq(r, 500, 500), t_seq(r, 500, 20)]),
    (15, lambda r: [t_seq(r, 5000, 200000), t_seq(r, 5000, 3)]),
    (20, lambda r: [t_seq(r, 60000, 16000, 'firstadd'), t_seq(r, 10000, 1, 'firstadd')]),
    (25, lambda r: [t_seq(r, 60000, 16000, 'noerase'), t_seq(r, 20000, 2, 'noerase')]),
    (25, lambda r: [t_seq(r, 100000, 10000), t_seq(r, 20000, 5)])],
    lambda r: t_seq(r, 12, 5), 0)

def sa(s):   # suffix lengths in sorted order; short alphabets only need a bounded comparison
    n = len(s); rk = s[:]; k = 1
    while True:
        key = [(rk[i], rk[i + k] if i + k < n else -1) for i in range(n)]; o = sorted(range(n), key=key.__getitem__); nr = [0] * n; c = 0
        for a, b in zip(o, o[1:]): c += key[a] != key[b]; nr[b] = c
        rk = nr; k *= 2
        if c == n - 1: return [n - i for i in o]
def t_enc(r, n, k, q, kind='rand'):
    if kind == 'inc': l = list(range(1, n + 1))
    elif kind == 'dec': l = list(range(n, 0, -1))
    elif kind == 'sa': l = sa(rc(r, 1, max(2, min(k, n) // 3 + 1), n)) if n > 1 else [1]
    else: l = r.sample(range(1, n + 1), n)
    near = lambda: (lambda i: [i, i + 1][::r.choice((1, -1))])(r.randint(1, n - 1))
    return lines([n, k, q], l, *[near() if r.random() < .5 else r.sample(range(1, n + 1), 2) for _ in range(q)])
add('voi25encode', lines([3, 3, 2], [3, 1, 2], [2, 3], [1, 2]), [
    (10, lambda r: [t_enc(r, 8, 8, 8), t_enc(r, 6, 3, 8, 'sa'), t_enc(r, 1, 5, 0), t_enc(r, 8, 6, 8, 'sa')]),
    (10, lambda r: [t_enc(r, 8, 50000, 8), t_enc(r, 7, 20, 8, 'sa')]),
    (24, lambda r: [t_enc(r, 50000, 50000, 0, 'inc'), t_enc(r, 50000, 50000, 0, 'dec'), t_enc(r, 40000, 3, 0, 'dec'), t_enc(r, 100, 7, 0, 'inc')]),
    (28, lambda r: [t_enc(r, 1000, 1000, 1000), t_enc(r, 1000, 900, 1000, 'sa'), t_enc(r, 1000, 30, 1000, 'sa')]),
    (28, lambda r: [t_enc(r, 50000, 50000, 50000), t_enc(r, 50000, 50000, 50000, 'sa'), t_enc(r, 50000, 26000, 50000, 'sa')])],
    lambda r: (lambda n: t_enc(r, n, r.randint(1, 4), r.randint(0, 4) if n > 1 else 0, r.choice(('rand', 'sa', 'sa'))))(r.randint(1, 5)), 0)

def t_three(r, T, n, m, q, W=10**9, D=10**18, box=None, rows=None):
    o = []
    for _ in range(T):
        a, b = min(n, rows or box or n), min(n, box or n); M = min(m, a * b, n * n); s = set()
        R, C = (r.sample(range(1, n + 1), a) if a < n else range(1, n + 1)), (r.sample(range(1, n + 1), b) if b < n else range(1, n + 1))
        while len(s) < M: s.add((r.choice(R), r.choice(C)) if r.random() < .8 else (R[0], r.choice(C)) if r.random() < .5 else (r.choice(R), C[0]))
        s = list(s); r.shuffle(s); assert len(s) >= 3
        o += [[n, len(s), q], *[[x, y, r.randint(1, W)] for x, y in s], *[[r.randint(1, len(s)), max(1, int(D ** r.random()))] for _ in range(q)]]
    return lines(T, *o)
add('voi24three', lines(2, [5, 7, 2], [1, 1, 1], [3, 1, 2], [2, 2, 3], [4, 2, 4], [2, 4, 2], [1, 5, 5], [3, 5, 2], [5, 3], [2, 7], [3, 3, 1], [1, 1, 1], [1, 2, 2], [1, 3, 3], [3, 1]), [
    (20, lambda r: [t_three(r, 1, 3, 9, 20, 20, 50), t_three(r, 1, 40, 40, 40, box=8), t_three(r, 1, 10, 40, 40)]),
    (20, lambda r: [t_three(r, 1, 100, 100, 100, box=14), t_three(r, 1, 100, 100, 100, 100, 1000, 30)]),
    (20, lambda r: [t_three(r, 1, 500, 500, 500, box=30), t_three(r, 1, 500, 500, 500, 1000, 5000, 100, 6)]),
    (20, lambda r: [t_three(r, 2, 10**9, 1000, 1000, box=40), t_three(r, 2, 10**9, 1000, 1000, 1000, 10**4, 200, 5), t_three(r, 60, 20, 30, 30, 50, 200, 6)]),
    (10, lambda r: [t_three(r, 2, 10**9, 1000, 15000, 10**9, 10**11, 40)]),
    (10, lambda r: [t_three(r, 1, 10**9, 50000, 50000, 10**9, 10**13, 300), t_three(r, 1, 20000, 20000, 10000), t_three(r, 1, 10**9, 30000, 20000, 1000, 10**6, 30000, 3), t_three(r, 1000, 5, 10, 10, 20, 60)])],
    lambda r: t_three(r, 2, r.randint(3, 5), r.randint(3, 9), 4, 9, 20), 3)

def t_rank(r, n, m, p, kind='rand', W=10**9):
    e = {}
    def put(a, b):
        if a != b: e.setdefault((min(a, b), max(a, b)), r.randint(1, W))
    if kind == 'path':
        q = r.sample(range(1, n + 1), n); [put(a, b) for a, b in zip(q, q[1:])]
        if r.random() < .5: put(q[0], q[-1])
    elif kind == 'hub':
        for i in range(3, n + 1): put(i, r.choice((1, 2)))
        put(1, 2)
        while len(e) < min(m, 2 * n - 3): put(r.randint(1, 2), r.randint(3, n))
    else:
        for a, b in tree(r, n, r.choice(('rand', 'deep'))): put(a, b)
        while len(e) < min(m, n * (n - 1) // 2): put(r.randint(1, n), r.randint(1, n))
    el = [[*(k if r.random() < .5 else k[::-1]), w if w > 1 else 2] for k, w in e.items()]; r.shuffle(el)
    qs = [(lambda t: [t + 1, max(1, int((el[t][2] - 1) * r.random() ** 2))])(r.randrange(len(el))) for _ in range(p)]
    return lines([n, len(el), p], *el, *qs)
add('voi24rank', lines([5, 6, 2], [1, 5, 8], [5, 2, 10], [1, 3, 6], [3, 2, 12], [3, 4, 3], [4, 2, 11], [5, 2], [6, 9]), [
    (20, lambda r: [t_rank(r, 2, 1, 3), t_rank(r, 300, 1000, 1000), t_rank(r, 900, 1000, 1000, W=20)]),
    (20, lambda r: [t_rank(r, 30000, 0, 20000, 'path'), t_rank(r, 10000, 0, 10000, 'path', 5), t_rank(r, 50, 0, 50, 'path')]),
    (20, lambda r: [t_rank(r, 20000, 30000, 20000, 'hub')]),
    (20, lambda r: [t_rank(r, 30000, 0, 20000), t_rank(r, 10000, 0, 10000, W=100)]),
    (20, lambda r: [t_rank(r, 20000, 50000, 50000), t_rank(r, 3000, 20000, 10000, W=1000)])],
    lambda r: t_rank(r, r.randint(2, 7), r.randint(1, 12), 4, r.choice(('rand', 'rand', 'path')), 9), 0)

def t_buy(r, n, K, q, shape='rand'):
    hot = r.sample(range(1, n + 1), min(n, 50))
    return lines([n, K, q], rc(r, 1, K, n), rc(r, 1, 10**9, K), *tree(r, n, shape, shape not in ('path', 'bin')), *[[r.choice(hot) if r.random() < .3 else r.randint(1, n), r.randint(1, K)] for _ in range(q)])
add('voi24buy', lines([5, 3, 2], [1, 1, 1, 2, 3], [2, 3, 5], [1, 2], [2, 3], [2, 4], [1, 5], [2, 3], [3, 2]), [
    (7.5, lambda r: [t_buy(r, 1, 1, 3), t_buy(r, 30, 5, 800), t_buy(r, 30, 20, 800, 'deep')]),
    (12.5, lambda r: [t_buy(r, 100, 3, 800), t_buy(r, 100, 20, 800, 'star')]),
    (10, lambda r: [t_buy(r, 2000, 4, 800), t_buy(r, 2000, 20, 800, 'deep')]),
    (15, lambda r: [t_buy(r, 5000, 20, 8000), t_buy(r, 5000, 2, 8000, 'deep')]),
    (17.5, lambda r: [t_buy(r, 32767, 20, 20000, 'bin')]),
    (22.5, lambda r: [t_buy(r, 50000, 20, 30000, 'path'), t_buy(r, 10000, 1, 5000, 'path')]),
    (15, lambda r: [t_buy(r, 50000, 20, 50000, 'deep'), t_buy(r, 20000, 3, 10000), t_buy(r, 20000, 5, 10000, 'star')])],
    lambda r: t_buy(r, r.randint(1, 8), r.randint(1, 3), 4, r.choice(('rand', 'path', 'deep'))), 0)

def t_wood(r, n, p, q, mx, C=10**5):
    # blocks whose length is a sum of products, each cut into a few bars of length <= mx, so some bar borders match product borders
    A = []
    while len(A) < n:
        d = 0
        while d == 0 or r.random() < .5: d += p * r.randint(0, max(1, mx // p // 3)) + q * r.randint(0, max(1, mx // q // 3))
        c = max(-(-d // mx), min(d, r.randint(1, 4)))
        if c > n - len(A):
            if A: break
            continue
        while c > 1: x = r.randint(max(1, d - (c - 1) * mx), min(mx, d - c + 1)); A.append(x); d -= x; c -= 1
        A.append(d)
    return lines([len(A), p, q, r.randint(1, C), r.randint(1, C)], A)
add('voi24wood', lines([3, 2, 5, 10, 4], [6, 5, 6]), [
    (16, lambda r: [t_wood(r, 5, 3, 3, 20), t_wood(r, 10000, 700, 700, 10**9), t_wood(r, 10000, 10**9, 10**9, 10**9)]),
    (16, lambda r: [lines([3, 1, 1, 2, 3], [3, 4, 5]), lines([3, 12, 13, 2, 3], [3, 4, 5]), lines([5, 3, 4, 5, 7], [2, 5, 1, 6, 4]), lines([20, 2, 3, 1, 9], [1] * 20)]),
    (16, lambda r: [t_wood(r, 100, 7, 11, 100), t_wood(r, 100, 100, 99, 100), t_wood(r, 60, 6, 4, 100)]),
    (16, lambda r: [t_wood(r, 10000, 1000, 1700, 2024), t_wood(r, 10000, 5000, 30, 2024)]),
    (12, lambda r: [t_wood(r, 10000, 2024, 2023, 10**9), t_wood(r, 10000, 12, 18, 10**9)]),
    (12, lambda r: [t_wood(r, 10000, 2000, 10**9 - 1, 10**9), t_wood(r, 10000, 3, 10**6, 10**9)]),
    (12, lambda r: [t_wood(r, 10000, 10**8 + 7, 10**8 + 9, 10**9), t_wood(r, 10000, 10**6, 1500000, 10**9), t_wood(r, 10000, 99991, 100003, 10**9)])],
    lambda r: t_wood(r, r.randint(1, 6), r.randint(1, 5), r.randint(1, 5), 5, 9), 1)

def t_net(r, n, W, shape='rand', lo=1): return lines(n, *[[*e, r.randint(lo, W)] for e in tree(r, n, shape, shape != 'path')])
add('voi24net', lines(7, [1, 2, 3], [1, 3, 2], [2, 4, 2], [2, 6, 1], [4, 5, 1], [4, 7, 2]), [
    (16, lambda r: [t_net(r, 1, 1), t_net(r, 5000, 10**9), t_net(r, 5000, 10**9, 'deep'), t_net(r, 5000, 50, 'star')]),
    (12, lambda r: [t_net(r, 50000, 2, 'path')]),
    (20, lambda r: [t_net(r, 20000, 1), t_net(r, 50000, 1, 'deep')]),
    (16, lambda r: [t_net(r, 50000, 1000)]),
    (16, lambda r: [t_net(r, 50000, 10**9, 'path')]),
    (20, lambda r: [t_net(r, 50000, 10**9, 'deep'), t_net(r, 30000, 10**9), t_net(r, 20000, 10**9, 'star')])],
    lambda r: t_net(r, r.randint(1, 9), r.choice((2, 10**9)), r.choice(('rand', 'path', 'deep'))), 0)

def t_noel(r, m, q, alpha, full=False, one=False, short=None, X=10**17):
    c = []
    if alpha == 'perm': c = r.sample(range(1, m + 1), m)
    else:
        while len(c) < m:
            x = r.randint(1, max(1, min(alpha, m)))
            if not c or c[-1] != x: c.append(x)
    nx = [0] * (m + 2); nx[m + 1] = m + 1; last = {}
    for i in range(m, 0, -1): nx[i] = min(nx[i + 1], last.get(c[i - 1], m + 1)); last[c[i - 1]] = i
    def cnt(l, rr):
        if rr - l > 90: return X
        f = {rr + 1: 1}; s = {rr + 2: 0, rr + 1: 1}
        for i in range(rr, l - 1, -1): f[i] = s[i + 1] - s[min(nx[i], rr + 1) + 1]; s[i] = s[i + 1] + f[i]
        return min(X, f[l])
    o = []
    for _ in range(q):
        l, rr = sorted((r.randint(1, m), r.randint(1, m)))
        if short: l = r.randint(1, m); rr = min(m, l + r.randint(0, short))
        if full: l, rr = 1, m
        t = cnt(l, rr); x = r.randint(1, t) if r.random() < .5 else max(1, int(t ** r.random())); y = r.randint(1, t) if r.random() < .4 else min(t, max(1, x + r.randint(-9, 9)))
        o.append([l, rr, 1, 1] if one else [l, rr, x, y])
    return lines([m, q], c, *o)
add('voi24noel', lines([10, 2], [1, 2, 4, 3, 2, 1, 2, 8, 6, 8], [2, 5, 6, 7], [4, 10, 7, 6]), [
    (17.5, lambda r: [t_noel(r, 1, 3, 1), t_noel(r, 12, 1024, 3), t_noel(r, 12, 1024, 'perm'), t_noel(r, 12, 1024, 6)]),
    (20, lambda r: [t_noel(r, 50000, 20000, a, one=True) for a in (3, 300)]),
    (22.5, lambda r: [t_noel(r, 50000, 20000, a, True, X=10**5) for a in (3, 100)] + [t_noel(r, 17, 2000, 'perm', True, X=10**5)]),
    (22.5, lambda r: [t_noel(r, 2000, 10000, 5), t_noel(r, 2000, 10000, 40, short=100)]),
    (17.5, lambda r: [t_noel(r, 50000, 30000, 3), t_noel(r, 5000, 10000, 'perm', short=130), t_noel(r, 50000, 50000, 60)])],
    lambda r: t_noel(r, r.choice((3, 6, 10)), 5, r.choice((2 + 1, 5, 'perm'))), 0)

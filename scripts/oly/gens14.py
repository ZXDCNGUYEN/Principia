# Batch 14: IOI 2026 (same conventions as gens8).
import random
from gens import lines
from gens4 import reg
import gens4
G = {}
def add(key, *a): reg(key, *a); G[key] = gens4.G.pop(key)
M9 = 10**9

def machine(r, n, m, kind, s=0):
    """A random machine with n nodes and m leaves. New branches start at random inner nodes, the rest makes paths longer."""
    if kind == 'pairs': n = 2 * m + 1; p = [m + i for i in range(m)] + [n - 1] * m; return lines([n, m, s], p)
    if kind == 'comb':                               # one long path, a leaf at every node
        n = max(n, 2 * m); q = n - m; at = sorted(r.sample(range(q), m - 1)) if m > 1 else []; p = [0] * (n - 1); o = r.sample(range(m), m)
        for i in range(q - 1): p[m + i] = m + i + 1
        for i, x in zip(o, [0] + [a for a in at]): p[i] = m + x
        return lines([n, m, s], p)
    if kind == 'binary':
        n = 2 * m - 1; q = r.sample(range(m), m); p = [0] * (n - 1); z = m
        while len(q) > 1: k = 0 if r.random() < .8 else r.randrange(len(q) - 1); a, b = q.pop(k), q.pop(k); p[a] = p[b] = z; q.append(z); z += 1
        return lines([n, m, s], p)
    ops = [0] * (n - m) + [1] * (m - 1); r.shuffle(ops)
    if kind == 'star': ops = [0] + [1] * (m - 1) + [0] * (n - 1 - m)
    if kind == 'late': ops = [0] * (n - m) + [1] * (m - 1)
    if ops[0]: k = ops.index(0); ops[0], ops[k] = 0, 1
    par, deg, L, inner = [-1], [0], [0], []
    for o in ops:
        v = len(par)
        if o: u = inner[0] if kind == 'star' else r.choice(inner); L.append(v)
        else: i = r.randrange(len(L)) if kind != 'deep' or r.random() < .5 else 0; u = L[i]; L[i] = v
        if not deg[u]: inner.append(u)
        par.append(u); deg.append(0); deg[u] += 1
    lv = [x for x in range(n) if not deg[x]]; r.shuffle(lv); ids = {x: i for i, x in enumerate(lv + [x for x in range(n) if deg[x]][::-1])}
    p = [0] * (n - 1)
    for x in range(1, n): p[ids[x]] = ids[par[x]]
    return lines([n, m, s], p)
def flat(m): return lines([m + 1, m, 0], [m] * m)
KS = ('rand', 'deep', 'star', 'late')
add('ioi26ball', '7 4 0\n4 6 5 5 6 6\n', [
    (5, lambda r: [flat(m) for m in (200, 1, 2, 37, 143)]),
    (10, lambda r: [machine(r, n, m, k) for n, m, k in ((1000, 1, 'rand'), (1000, 2, 'rand'), (1000, 3, 'rand'), (999, 3, 'deep'), (4, 2, 'rand'), (5, 3, 'late'), (1000, 3, 'star'), (6, 3, 'rand'), (300, 3, 'late'))]),
    (25, lambda r: [machine(r, n, m, k, 3) for n, m, k in ((200, 45, 'rand'), (200, 45, 'deep'), (200, 45, 'star'), (200, 45, 'late'), (0, 45, 'pairs'), (90, 45, 'comb'), (200, 45, 'comb'), (0, 45, 'binary'), (200, 20, 'rand'), (60, 45, 'rand'))]),
    (60, lambda r: [machine(r, n, m, k, 4) for n, m, k in ((1000, 200, 'rand'), (1000, 200, 'deep'), (1000, 200, 'star'), (1000, 200, 'late'), (0, 200, 'pairs'), (400, 200, 'comb'), (1000, 200, 'comb'), (0, 200, 'binary'), (0, 200, 'binary'), (1000, 100, 'rand'), (400, 200, 'rand'), (450, 199, 'star'), (1000, 150, 'late'), (600, 200, 'deep'), (260, 200, 'rand'), (0, 197, 'pairs'))])], None, 0)

def mon(x, f): x = sorted(x); return x, f
def monu(r, n, m, w, kind='any'):
    if kind == 'sym':                                # already symmetric
        h = [r.randint(0, w) for _ in range(n // 2)]; x = h + [-a for a in h] + [0] * (n % 2)
    elif kind == 'right': x = [r.randint(-w // 9, w) for _ in range(n)]
    elif kind == 'tight': x = [r.choice((-1, 1)) * int(w * r.random() ** 3) for _ in range(n)]
    elif kind == 'noise':                            # a symmetric plan with some statues moved
        h = [r.randint(1, w) for _ in range(n // 2)]; x = h + [max(-w, min(w, -a + r.randint(-w // 50, w // 50))) for a in h] + [0] * (n % 2)
    else: x = [r.randint(-w, w) for _ in range(n)]
    x.sort(); return lines([n, m], x, sorted(r.sample(range(n), m)))
def leftfix(r, n, m, w): x = sorted(r.randint(-w, w) for _ in range(n)); neg = sum(a < 0 for a in x); m = min(m, neg); return lines([n, m], x, sorted(r.sample(range(neg), m)))
def limit(r, n, w, extra=0):
    """The statues that cannot move need (almost) every other one."""
    k = n // 2 - extra; f = [r.randint(1, w) for _ in range(k)]; f = [a if r.random() < .8 else -a for a in f]; x = [(a, 1) for a in f] + [(r.randint(-w, w), 0) for _ in range(n - k)]
    x.sort(); return lines([n, k], [a for a, _ in x], [i for i, (_, b) in enumerate(x) if b])
def cancel(r, n, w):
    """Many pairs of fixed statues that already match."""
    x = []
    while len(x) + 3 <= n: a = r.randint(1, w); x += [(a, 1), (-a, 1)] if r.random() < .5 else [(a, 1), (-max(1, min(w, a + r.randint(-3, 3))), 0), (r.randint(-w, w), 0)]
    x.sort(); return lines([len(x), sum(b for _, b in x)], [a for a, _ in x], [i for i, (_, b) in enumerate(x) if b])
def s_mon(r): n = r.randint(1, 10); w = r.choice((2, 4, 9, 30)); return monu(r, n, r.choice((0, r.randint(0, n), r.randint(0, n // 2), min(n, 1))), w, r.choice(('any', 'right', 'noise')))
def mons(r, n, few=False):
    w = r.choice((50, M9)) if n < 5000 else M9
    if few: return [monu(r, n, m, w, k) for m, k in ((min(4000, n // 9), 'any'), (min(4000, n // 9), 'right'), (min(3999, n // 5), 'noise'), (1, 'tight'))]
    return [monu(r, n, n // 3, w), monu(r, n, n // 4, w, 'noise'), limit(r, n, w), limit(r, n, w, n // 50 + 1), cancel(r, n, w), monu(r, n, n // 5, w, 'right'), monu(r, n, n // 3, w, 'tight')]
B = 100000
add('ioi26mon', '4 2\n-3 -2 1 3\n1 2\n', [
    (3, lambda r: [monu(r, n, n, w, k) for n, w, k in ((B, M9, 'sym'), (999, 30, 'sym'), (6, 5, 'sym'), (4, 4, 'any'), (1000, 9, 'any'))] + ['4 4\n1 2 3 4\n0 1 2 3\n', '1 1\n0\n0\n', '1 1\n5\n0\n']),
    (4, lambda r: [monu(r, n, 0, w, k) for n, w, k in ((B, M9, 'any'), (B, M9, 'right'), (9, 20, 'any'), (B - 1, 1000, 'noise'))] + ['4 0\n2 2 2 3\n\n']),
    (5, lambda r: [leftfix(r, n, m, w) for n, m, w in ((B, B // 5, M9), (B, B, M9), (8, 3, 20), (B - 1, 2 * B // 5, 10**6), (500, 200, 300))]),
    (6, lambda r: [s_mon(r) for _ in range(10)] + [limit(r, 10, 20), limit(r, 9, 9), cancel(r, 10, 15)]),
    (5, lambda r: mons(r, 19) + mons(r, 18)),
    (5, lambda r: mons(r, 32) + mons(r, 31)),
    (13, lambda r: mons(r, 200) + mons(r, 199)),
    (17, lambda r: mons(r, 4000)),
    (13, lambda r: mons(r, B, True)),
    (29, lambda r: mons(r, B))], s_mon, 0)

def tiles(r, n, m, pool, w=None, order=0):
    b = r.choices(pool, w, k=n * m)
    if order: b.sort(key=lambda x: (pool.index(x), 0), reverse=order < 0)
    return lines([n, m], b)
ONE = ['1000', '0100', '0010', '0001']; THREE = ['0111', '1011', '1101', '1110']; ALL = [format(x, '04b') for x in range(15)]; TWO = [x for x in ALL if x.count('1') <= 2]; HALF = ['1100', '0011', '1010', '0101', '1001', '0110']
def equal(r, n, order=0): b = [x for x in r.sample(THREE, 4) for _ in range(n * n // 4)]; b = b if order else r.sample(b, len(b)); return lines([n, n], b)
def runs(r, n, m, pool):
    b = []
    while len(b) < n * m: b += [r.choice(pool)] * r.randint(1, max(2, m))
    return lines([n, m], b[:n * m])
def s_tile(r): return tiles(r, r.randint(1, 4), r.randint(1, 4), ALL)
add('ioi26tile', '1 2\n1011 0111\n', [
    (6, lambda r: [tiles(r, 2, m, ONE) for m in (100, 99, 3, 1)] + [tiles(r, 2, 100, [x]) for x in ONE] + [tiles(r, 2, 100, ONE, order=1), tiles(r, 2, 50, ONE, (9, 1, 1, 9))]),
    (16, lambda r: [equal(r, n) for n in (100, 98, 2, 4, 20)] + [equal(r, 100, 1), equal(r, 6, 1)]),
    (10, lambda r: [tiles(r, 100, 100, ONE), tiles(r, 1, 100, ONE), tiles(r, 100, 1, ONE), tiles(r, 77, 31, ONE, (9, 1, 1, 9)), tiles(r, 100, 99, ONE, order=1), runs(r, 60, 100, ONE)] + [tiles(r, 100, 100, [x]) for x in ONE]),
    (29, lambda r: [tiles(r, 100, 100, TWO), tiles(r, 100, 100, HALF), tiles(r, 1, 100, HALF), tiles(r, 100, 1, HALF), runs(r, 100, 100, HALF), runs(r, 99, 98, TWO), tiles(r, 100, 100, HALF[4:]), tiles(r, 100, 100, HALF[:2]), tiles(r, 100, 100, HALF[2:4]), tiles(r, 3, 3, HALF), tiles(r, 50, 100, HALF, order=1)]),
    (39, lambda r: [tiles(r, 100, 100, THREE), tiles(r, 100, 100, ALL), runs(r, 100, 100, THREE), runs(r, 97, 100, THREE), tiles(r, 100, 100, THREE, order=1), tiles(r, 100, 100, THREE, order=-1), tiles(r, 100, 100, THREE, (20, 1, 1, 1)), tiles(r, 100, 100, THREE, (1, 9, 9, 1)), tiles(r, 100, 100, THREE, (9, 1, 1, 9)), tiles(r, 1, 100, THREE), tiles(r, 100, 1, THREE), tiles(r, 1, 1, THREE), tiles(r, 3, 2, THREE)]
        + [tiles(r, 60, 60, [x]) for x in THREE])], None, 0)

def cycles(r, n, k):
    o = r.sample(range(n), n); c = [0] + sorted(r.sample(range(1, n), k - 1)) + [n]; p = [0] * n
    for a, b in zip(c, c[1:]):
        for i in range(a, b): p[o[i]] = o[i + 1 if i + 1 < b else a]
    return p
def game(r, n, m, kind='any', perm=None):
    """'chain': hands go up along the permutation, one step later each time, so that papers stay out of reach for long."""
    p = perm or (cycles(r, n, r.randint(1, min(3, n))) if r.random() < .7 else r.sample(range(n), n)); q = [None] * n
    if kind == 'single': s = r.sample(range(m), min(m, n - 1 if r.random() < .5 else n)); q = r.sample(s + [-1] * (n - len(s)), n)
    elif kind == 'line':                             # exactly one hand per step, in the order of the permutation
        q = [-1] * n; x = r.randrange(n); j = r.randrange(max(1, m - n + 1))
        while q[x] < 0 and j < m: q[x] = j; x = p[x]; j += 1
    elif kind == 'any': q = [r.randint(-1, m - 1) for _ in range(n)]
    elif kind == 'early': q = [r.choice((-1, 0, 0, 1, 1, 2, 3)) for _ in range(n)]; q = [min(x, m - 1) for x in q]
    elif kind == 'most': j = r.randrange(m); q = [j] * n; q[r.randrange(n)] = r.choice((-1, m - 1 if j < m - 1 else -1))
    else:
        a, b = r.choice(((0, 1), (.1, .85), (.3, .6), (.5, .45)))
        for s in r.sample(range(n), n):
            x, t = s, r.randint(-1, m - 1) if r.random() < .6 else r.randint(0, min(2, m - 1))
            while q[x] is None:
                q[x] = t; x = p[x]; z = r.random()
                if t >= 0 and z < a: continue
                t = t + 1 if t >= 0 and z < a + b and t + 1 < m else r.randint(-1, m - 1)
    for j in range(m):
        if all(x == j for x in q): q[0] = -1
    return [[n, m], q, p]
def games(g): return lines([len(g)], *sum(g, []))
def twos(r, m): a, b = r.sample(range(-1, m), 2) if m > 1 else (0, -1); return [[2, m], [a, b], r.choice(([0, 1], [1, 0]))]
add('ioi26class', '1\n4 2\n1 0 -1 1\n0 3 1 2\n', [
    (4, lambda r: [games([game(r, n, 1, k) for n, k in ((63, 'any'), (62, 'most'), (2, 'most'), (30, 'any'), (63, 'most'))])]),
    (6, lambda r: [games([twos(r, m) for m in (63, 40, 5, 2, 1)]) for _ in range(3)] + [games([[[2, 63], [a, b], p] for a, b, p in ((0, 1, [1, 0]), (1, 0, [1, 0]), (0, 2, [1, 0]), (61, 62, [1, 0]), (0, 62, [0, 1]))])]),
    (9, lambda r: [games([game(r, n, 63, k, list(range(n))) for n, k in ((63, 'any'), (63, 'single'), (63, 'early'), (5, 'any'), (40, 'most'))])]),
    (25, lambda r: [games([game(r, 63, 63, k) for k in ks]) for ks in (('single', 'line', 'line', 'single', 'single'), ('line',) * 5)] + [games([game(r, n, n + d, k) for n, d, k in ((6, 2, 'line'), (4, 0, 'line'), (9, -1, 'single'), (3, 3, 'line'), (20, 30, 'single'))])]),
    (56, lambda r: [games([game(r, 63, 63, 'chain') for _ in range(5)]) for _ in range(4)] + [games([game(r, 63, m, 'chain') for m in (4, 5, 7, 10, 20)]) for _ in range(3)] + [games([game(r, r.randint(4, 14), r.randint(3, 12), 'chain') for _ in range(5)]) for _ in range(6)]
        + [games([game(r, 63, m, k) for m, k in ((63, 'any'), (63, 'early'), (63, 'most'), (2, 'any'), (3, 'any'))])])], None, 0)

PTS = [1, 8, 9, 9, 9] + [4] * 5 + [3] * 2 + [1] * 38
add('ioi26city', '1\n', [(p, lambda r, k=k: [f'{k}\n']) for k, p in enumerate(PTS, 1)], None, 0)

def nums(r, n, k, m, kind='any'):
    if kind == 'any': a = [r.randint(1, m) for _ in range(n)]
    elif kind == 'same': a = [m] * n
    elif kind == 'near': a = [max(1, int(m * (1 - .2 * r.random() ** 2))) for _ in range(n)]
    elif kind == 'steps': a = [max(1, m // r.randint(1, 5)) for _ in range(n)]
    elif kind == 'big': a = [m if r.random() < .02 else r.randint(1, max(1, m // 1000)) for _ in range(n)]
    else: a = [max(1, int(m * r.random() ** 3)) for _ in range(n)]
    return lines([n, k, m], a)
def s_part(r): n = r.randint(3, 10); return nums(r, n, r.randint(2, n), r.choice((3, 8, 40)), r.choice(KN))
KN = ('any', 'same', 'near', 'steps', 'big', 'low')
def many(r, ks, n=B): return [nums(r, n - r.randint(0, 3), k, m, t) for k, m, t in ks]
add('ioi26part', '7 3 9\n8 2 9 6 1 5 5\n', [
    (5, lambda r: ['3 3 5\n5 5 5\n', '3 2 3\n1 1 3\n', '3 3 1000000000\n1000000000 999999999 1\n'] + [nums(r, 3, k, m) for k, m in ((2, 4), (3, 9), (2, M9), (3, M9), (2, 9), (3, 3))]),
    (4, lambda r: [nums(r, n, k, 1) for n, k in ((B, 7), (B, 99999), (B, B), (3, 2), (1000, 333), (99999, 316))]),
    (7, lambda r: [nums(r, n, k, 2) for n, k in ((B, 7), (B, 77777), (99999, B // 2), (B - 1, B - 1), (1000, 333), (99999, 316), (5, 3))]),
    (10, lambda r: [s_part(r) for _ in range(9)] + ['4 4 6\n6 5 4 3\n', '4 2 6\n6 5 4 3\n', '7 5 34\n34 25 15 10 10 5 1\n', '10 5 1000000000\n' + ' '.join(str(r.randint(1, M9)) for _ in range(10)) + '\n']),
    (7, lambda r: many(r, ((2, M9, 'any'), (2, 1000, 'near'), (2, M9, 'big'))) + many(r, ((2, M9, 'any'), (2, 50, 'steps'), (2, 9, 'same')), 1001)),
    (12, lambda r: many(r, ((3, M9, 'any'), (3, 1000, 'near'), (3, 10, 'steps'))) + many(r, ((3, M9, 'low'), (3, 50, 'near'), (3, 9, 'same')), 1001)),
    (17, lambda r: many(r, ((10, M9, 'any'), (7, 1000, 'near'), (10, 10, 'same'))) + many(r, ((9, M9, 'near'), (7, 50, 'steps'), (10, 9, 'same'), (5, 1000, 'low')), 1003)),
    (20, lambda r: many(r, ((100, M9, 'near'), (99, 1000, 'near'), (100, 10, 'same'), (100, 60, 'steps'))) + many(r, ((90, M9, 'near'), (100, 50, 'steps'), (77, 9, 'same'), (100, 1000, 'big')), 1003)),
    (18, lambda r: many(r, ((50000, M9, 'any'), (33333, M9, 'near'), (99990, 1000, 'low'), (3000, 1000, 'near'), (9000, 10, 'same'), (700, 60, 'steps'), (40000, 12, 'steps'))) + many(r, ((301, M9, 'near'), (400, 50, 'steps'), (1000, 9, 'any')), 1003))], None, 0)

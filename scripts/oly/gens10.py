# Batch 10: APIO 2024 and 2025 (same conventions as gens8).
import random
from gens import lines
from gens4 import reg
import gens4
G = {}
def add(key, *a): reg(key, *a); G[key] = gens4.G.pop(key)

def sep(r, n, m, K, shape, junk=0):
    """One call: a tree on n nodes and m records of the same K days; junk > 0 disturbs that many records far apart."""
    pick = {'line': lambda i: i - 1, 'rand': lambda i: r.randrange(i), 'deep': lambda i: max(0, i - 1 - r.randrange(4)), 'star': lambda i: 0 if r.random() < .8 else r.randrange(i), 'bin': lambda i: (i - 1) // 2}[shape]
    f = [-1] + [pick(i) for i in range(1, n)]; deg = [0] * n
    for x in f[1:]: deg[x] += 1
    q = [i for i in range(1, n) if not deg[i]]; o = []
    while q:
        i = r.randrange(len(q)); q[i], q[-1] = q[-1], q[i]; x = q.pop(); o.append(x); p = f[x]
        if p: deg[p] -= 1; deg[p] or q.append(p)
    c = sorted(r.sample(range(1, n - 1), min(K, n - 1) - 1)) if n > 2 else []; c = [0] + c + [n - 1]; rec = []
    for _ in range(m):
        a = []
        for x, y in zip(c, c[1:]): d = o[x:y]; r.shuffle(d); a += d
        rec.append(a)
    for _ in range(junk): a = r.choice(rec); i, j = r.randrange(n - 1), r.randrange(n - 1); a[i], a[j] = a[j], a[i]
    return [[n, m], f[1:], *rec]
def t_sep(calls): return lines(len(calls), *sum(calls, []))
SH = ('rand', 'deep', 'star', 'bin')
def many(r, T, n, ms, shapes): return t_sep([sep(r, k := r.randint(max(2, n // 2), n), r.choice(ms), r.randint(1, k), r.choice(shapes), r.choice((0, 0, 1))) for _ in range(T)])
add('apio24sep', '2\n3 1\n0 0\n1 2\n5 2\n0 0 1 1\n1 2 3 4\n4 1 2 3\n', [
    (11, lambda r: [many(r, 4, 7, (1,), SH + ('line',)) for _ in range(4)]),
    (14, lambda r: [many(r, 4, 7, (2, 3, 5), SH + ('line',)) for _ in range(5)]),
    (5, lambda r: [t_sep([sep(r, 1000, 1, 600, 'line'), sep(r, 1000, 1, 1000, 'line', 3)]), t_sep([sep(r, 1000, 1, 1000, 'line'), sep(r, 1000, 1, 900, 'line', 60)])]),
    (9, lambda r: [t_sep([sep(r, 1000, 1, 300, s, 0), sep(r, 1000, 1, 900, s, 1)]) for s in SH]),
    (5, lambda r: [t_sep([sep(r, 1000, 5, 1000, 'line'), sep(r, 1000, 3, 1000, 'line', 2)]), t_sep([sep(r, 1000, 5, 500, 'line'), sep(r, 1000, 2, 20, 'line')])]),
    (11, lambda r: [t_sep([sep(r, 1000, 5, 300, s, 0), sep(r, 1000, 3, 900, s, 1)]) for s in SH]),
    (9, lambda r: [t_sep([sep(r, 100000, 1, 90000, 'line', 2)]), t_sep([sep(r, 50000, 1, 30000, 'line'), sep(r, 50000, 1, 50000, 'line')])]),
    (11, lambda r: [t_sep([sep(r, 100000, 1, 50000, 'rand', 1)]), t_sep([sep(r, 50000, 1, 9000, 'deep'), sep(r, 50000, 1, 50000, 'star', 1)]), t_sep([sep(r, 100000, 1, 100000, 'bin')])]),
    (9, lambda r: [t_sep([sep(r, 60000, 4, 60000, 'line', 1)]), t_sep([sep(r, 40000, 5, 25000, 'line')])]),
    (16, lambda r: [t_sep([sep(r, 100000, 2, 60000, 'rand')]), t_sep([sep(r, 40000, 5, 39000, 'deep', 1)]), t_sep([sep(r, 50000, 3, 20000, 'bin'), sep(r, 20000, 3, 20000, 'star', 1)]), t_sep([sep(r, 20, r.randint(1, 5), r.randint(1, 19), r.choice(SH)) for _ in range(2000)])])],
    lambda r: many(r, 3, r.randint(2, 8), (1, 1, 2, 3), SH + ('line',)), 0)

def train(r, n, m, w, X, P=10**9, disjoint=False, stay=False, meal=None, step=None):
    """Trains between n planets; stay: few planets, long waits, so that choosing where to wait matters."""
    T = [r.randint(1, P) for _ in range(n)]; t = []; at = 0; now = 1; step = step or max(2, X // 50)
    for i in range(m):
        if r.random() < .5:                      # a connected journey, so that the end is reachable
            a = now + r.randint(0, step); b = a + r.randint(1, step); y = r.randrange(n - 1); y += y >= at
            if b > X: at, now = 0, 1; continue
            t.append([at, y, a, b, r.randint(1, P)]); at, now = y, b
        else:
            x = r.randrange(n); y = r.randrange(n - 1); y += y >= x; a = r.randint(1, X - 1); t.append([x, y, a, min(X, a + r.randint(1, step)), r.randint(1, P)])
    e = []
    if disjoint:
        c = sorted(r.sample(range(1, X + 1), min(2 * w, X // 2 * 2))); e = [[c[i], c[i + 1]] for i in range(0, len(c) - 1, 2)]
    else:
        for _ in range(w): l = r.randint(1, X); e.append([l, min(X, l + r.randint(0, meal or max(1, X // 20)))])
    r.shuffle(t); r.shuffle(e); return lines([n, len(t), len(e)], T, *t, *e)
M9 = 10**9
add('apio24train', lines([3, 3, 1], [20, 30, 40], [0, 1, 1, 15, 10], [1, 2, 20, 30, 5], [0, 2, 18, 40, 40], [16, 19]), [
    (5, lambda r: [lines([3, 5, 6], [30, 38, 33], [0, 2, 12, 16, 38], [1, 0, 48, 50, 6], [0, 1, 26, 28, 23], [0, 2, 6, 7, 94], [1, 2, 49, 54, 50], *zip((32, 14, 42, 37, 2, 4), (36, 14, 45, 40, 5, 5)))]
        + [train(r, r.choice((5, 50, 1000)), 1000, 10, 1000, r.choice((20, 1000)), step=r.choice((3, 40))) for _ in range(4)] + [lines([2, 0, 1], [5, 6], [1, 2])]),
    (5, lambda r: [train(r, 50000, 50000, 0, M9, step=40000), train(r, 300, 50000, 0, M9, step=10**6), train(r, 20, 50000, 0, 1000, step=5)]),
    (30, lambda r: [train(r, 5, 50000, 50000, M9, M9, True, step=200000), train(r, 40, 50000, 50000, M9, 1000, True, step=10**6), train(r, 2, 50000, 50000, 200000, M9, True, step=300), train(r, 3000, 50000, 50000, M9, 10**6, True, step=10**5)]),
    (60, lambda r: [train(r, 5, 50000, 50000, M9, M9, meal=10**6, step=200000), train(r, 3, 50000, 50000, M9, 10**5, meal=10**5, step=10**6), train(r, 2, 50000, 50000, 10**5, 100, meal=50, step=200), train(r, 100, 50000, 50000, M9, M9, meal=10**8, step=10**6),
        train(r, 20, 50000, 50000, M9, 10**4, meal=1000, step=10**7), train(r, 20000, 50000, 50000, M9, M9, meal=10**7, step=10**5)])],
    lambda r: train(r, r.randint(2, 5), r.randint(0, 14), r.randint(0, 12), r.choice((10, 25, 60)), r.choice((3, 10, 60)), r.random() < .3, meal=r.choice((1, 5, 15)), step=r.choice((2, 5, 12))), 0)

def show(r, X, T): return lines(T, *[[x, w] for x, w in zip([1, X] + [r.randint(1, X) if i % 2 else r.randint(max(1, X - 1000), X) for i in range(T - 2)], r.sample([i % 9 for i in range(T)], T))])
add('apio24show', '1\n3 0\n', [(5, lambda r: [show(r, 5000, 18), show(r, 5000, 18)]), (30, lambda r: [show(r, 25000000, 18), show(r, 24999999, 18), show(r, 24990001, 18)]),
    (65, lambda r: [show(r, 10**18, 18), show(r, 10**18 - r.randint(1, 10**9), 18), show(r, 10**18 - r.randint(1, 10**17), 18), show(r, 10**12, 18), show(r, 10**17, 18)])], None, 0)

def big(r):
    x = r.random(); return r.randint(9 * 10**8, M9) if x < .3 else r.choice((999999937, 999999929, 499999993, 500000003, 536870912, 735134400, 999950884, 31607**2, 999950000)) if x < .6 else r.randint(10**6 + 1, M9)
def t_hack(*n): return lines(len(n), *[[x] for x in n])
add('apio25hack', '2\n5\n2\n', [(8, lambda r: [t_hack(*range(2, 12)), t_hack(499979, 500000, 131072, 250000, 3, 99991, 720720 // 2, 44721, 44720, 31623)]),
    (17, lambda r: [t_hack(1000000, 999983, 999999, 720720, 524288, 500001, 994009, 510510), t_hack(*[r.randint(500001, 1000000) for _ in range(10)])]),
    (75, lambda r: [t_hack(*[big(r) for _ in range(10)]) for _ in range(5)] + [t_hack(10**9, 2, 999999999, 500000000, 499999999, 10**6 + 3, 22360, 22361, 15811, 750000000)])], None, 0)

def types(r, n, kind):
    """A permutation of 0..n-1 whose cycle lengths follow the kind."""
    q = list(range(n)); r.shuffle(q); p = list(range(n)); i = 0
    if isinstance(kind, int): f = lambda: kind
    elif isinstance(kind, list): it = iter(kind + [1] * n); f = lambda: next(it)
    else: f = {'rand': lambda: r.randint(1, n - i), 'mix': lambda: r.choice((1, 2, 3, 5)), 'odd': lambda: r.choice((3, 5, 7, 9)), 'big': lambda: r.randint(1, 60)}[kind]
    while i < n:
        c = q[i:i + f()]; i += len(c)
        for a, b in zip(c, c[1:] + c[:1]): p[a] = b
    return p
def pg(r, m, n, kind, mode, shape='cycle'):
    v = list(range(m)); r.shuffle(v)
    if shape in ('cycle', 'path'): e = [(v[i - 1], v[i]) for i in range(1, m)] + ([(v[-1], v[0])] if shape == 'cycle' else [])
    else:
        e = {'star': [(v[0], v[i]) for i in range(1, m)], 'tree': [(v[r.randrange(max(0, i - 3), i)], v[i]) for i in range(1, m)]}[shape.split('+')[0]]
        have = {frozenset(x) for x in e}
        while len(e) < m - 1 + (int(shape.split('+')[1]) if '+' in shape else 0):
            a, b = r.sample(v, 2)
            if frozenset((a, b)) not in have: have.add(frozenset((a, b))); e.append((a, b))
    r.shuffle(e); e = [x[::r.choice((1, -1))] for x in e]; return lines([mode], [m, len(e)], *e, [n], types(r, n, kind))
C, H = (lambda r, m, n, k, b: pg(r, m, n, k, b)), (lambda r, m, n, k, b: pg(r, m, n, k, b, 'path'))
add('apio25perm', '3\n5 6\n4 2\n0 2\n3 0\n1 2\n4 0\n2 3\n10\n8 2 7 6 1 5 0 9 3 4\n', [
    (6, lambda r: [pg(r, 2, n, k, 0, 'path') for n, k in ((2, [2]), (400, 400), (400, 2), (399, 'mix'), (3, [1, 1, 1]))]),
    (6, lambda r: [pg(r, m, n, 'rand', 0, s) for m, n, s in ((5, 9, 'tree+2'), (100, 400, 'tree+3'), (300, 400, 'tree+101'), (4, 400, 'tree+3'), (28, 28, 'tree+340'))]),
    (10, lambda r: [H(r, 3, 400, 2, 1), H(r, 4, 400, 2, 2), H(r, 50, 400, 3, 1), H(r, 399, 400, 'mix', 0), H(r, 200, 400, 'rand', 0), H(r, 5, 5, [3, 2], 1), H(r, 60, 400, [2, 30, 1], 0), pg(r, 4, 300, 'odd', 1, 'star'), pg(r, 40, 400, 'big', 1, 'tree')]),
    (24, lambda r: [C(r, 3, 400, 3, 1), C(r, 3, 400, 2, 1), C(r, 3, 399, 'odd', 1), C(r, 3, 400, 'odd', 2), C(r, 3, 400, 399, 2), C(r, 3, 400, 'mix', 0), C(r, 3, 3, [3], 0), C(r, 3, 8, [5, 3], 1), C(r, 3, 400, 'rand', 0), C(r, 3, 400, 4, 0)]),
    (24, lambda r: [C(r, 4, 400, 3, 2), C(r, 4, 400, 2, 1), C(r, 4, 400, 'odd', 1), C(r, 4, 399, 399, 2), C(r, 4, 400, 'mix', 0), C(r, 4, 4, [2, 2], 0), C(r, 4, 5, [3, 2], 0), C(r, 4, 6, [6], 1), C(r, 4, 400, 'rand', 2), C(r, 4, 400, 4, 0), C(r, 4, 300, [3], 0)]),
    (30, lambda r: [C(r, 8, 399, 3, 2), C(r, 12, 399, 3, 1), C(r, 18, 399, 4, 2), C(r, 20, 400, 2, 0), C(r, 7, 11, [5, 3, 3], 1), C(r, 9, 400, 'odd', 1), C(r, 15, 400, 3, 1), C(r, 41, 400, 5, 1), C(r, 31, 400, 'big', 2), C(r, 101, 400, 3, 1), C(r, 201, 400, [101, 97, 61, 41, 33, 23], 1),
        C(r, 400, 400, 2, 1), C(r, 399, 400, [201, 199], 1), C(r, 150, 400, 400, 2), C(r, 6, 400, 5, 2), C(r, 5, 400, 'mix', 1), pg(r, 100, 400, 'rand', 0, 'tree+1')])], None, 0)

def rot(r, n, kind):
    f = {'any': lambda i: r.randrange(50000), 'half': lambda i: r.randrange(25000), 'near': lambda i: r.randrange(100) + 49950 + 0, 'same': lambda i: 777, 'two': lambda i: r.choice((0, 25000, 12500)), 'even': lambda i: i * 50000 // n, 'left': lambda i: r.randrange(16667) if r.random() < .7 else 24000 + r.randrange(9000)}[kind]
    return lines([n], [f(i) % 50000 for i in range(n)])
add('apio25rot', '2\n20000 10000\n', [(5, lambda r: ['2\n0 0\n', '2\n5 25005\n', '2\n49999 0\n', '2\n40000 3000\n']), (11, lambda r: [rot(r, 100000, 'half'), rot(r, 99999, 'half'), rot(r, 1001, 'half')]),
    (8, lambda r: ['3\n5000 12500 37500\n'] + [rot(r, n, k) for n in (7, 10) for k in ('any', 'near', 'two', 'left')]), (15, lambda r: [rot(r, n, k) for n in (99, 100) for k in ('any', 'near', 'left', 'even')]),
    (15, lambda r: [rot(r, n, k) for n, k in ((299, 'any'), (300, 'near'), (300, 'left'), (299, 'two'))]), (20, lambda r: [rot(r, n, k) for n, k in ((1999, 'any'), (2000, 'near'), (2000, 'left'), (1999, 'even'))]),
    (26, lambda r: [rot(r, n, k) for n, k in ((99999, 'any'), (100000, 'any'), (100000, 'near'), (99999, 'left'), (100000, 'same'), (100000, 'two'), (99999, 'even'))])], None, 0)

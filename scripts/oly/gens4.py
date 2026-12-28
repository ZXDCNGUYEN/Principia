# Batch 4: VOI 2026. Each problem lists (points, [inputs]) per official subtask; SUB maps them to test indices.
# The first test is the printed sample; it is graded with the first subtask whose limits it satisfies.
import math, random
from gens import lines
from gens2 import rc
G, SUB = {}, {}
def reg(key, sample, groups, small, sample_group):
    def tests(r):
        out, subs = [sample], []
        for i, (pts, fn) in enumerate(groups):
            t = fn(r); subs.append({'points': pts, 'tests': ([0] if i == sample_group else []) + list(range(len(out), len(out) + len(t)))}); out += t
        assert sum(s['points'] for s in subs) == 100
        SUB[key] = subs; return out
    G[key] = (tests, small)

def t_light(r, n, q, X, Y, w=(1, 1, 1), long=False):
    def seg():
        while True:
            a, b = sorted((r.randint(1, n), r.randint(1, n)))
            if b - a + 1 >= X + Y and (not long or b - a > n // 2): return [a, b]
    return lines([n, q, X, Y], r.choices((0, 1, 2), w, k=n), *([[1, n]] if q == 1 else [seg() for _ in range(q)]))
def xy(r, n): return r.choice([(x, y) for x in range(6) for y in range(6) if 0 < x + y <= min(5, n)])
def s_light(r): n = r.randint(1, 6); return t_light(r, n, 4, *xy(r, n), w=r.choice(((1, 1, 1), (0, 1, 3), (0, 1, 0), (1, 0, 4))))
def one(r, n):   # X = Y = 1, solvable: the numbers of yellow and red bulbs agree mod 3
    while True:
        t = t_light(r, n, 1, 1, 1, r.choice(((1, 1, 1), (1, 5, 1), (0, 1, 9))))
        a = t.split()[4:4 + n]
        if (a.count('1') - a.count('2')) % 3 == 0: return t
reg('voi26light', lines([5, 3, 1, 1], [2, 2, 2, 2, 1], [1, 5], [2, 4], [3, 5]), [
    (30, lambda r: [one(r, n) for n in (2, 4, 7, 9, 10, 10)] + [t_light(r, 10, 1, 1, 1)]),
    (20, lambda r: [one(r, n) for n in (50, 200, 500, 665, 666)] + [t_light(r, 666, 1, 1, 1), lines([666, 1, 1, 1], [1] * 666, [1, 666])]),
    (34, lambda r: [t_light(r, n, 5, x, y, w) for n, x, y, w in ((666, 2, 3, (1, 1, 1)), (666, 5, 0, (1, 9, 1)), (666, 0, 1, (1, 1, 1)), (6, 2, 3, (1, 1, 1)), (5, 3, 2, (1, 1, 1)), (8, 0, 5, (0, 1, 1)), (600, 4, 1, (0, 0, 1)), (666, 1, 2, (0, 1, 0)), (20, 1, 1, (0, 1, 1)))]),
    (16, lambda r: [t_light(r, *a) for a in ((666, 100000, 2, 1), (666, 40000, 1, 4, (1, 9, 1)), (666, 40000, 2, 2, (0, 1, 4)), (12, 3000, 3, 2), (300, 20000, 0, 3, (3, 1, 1)))])], s_light, 2)

def t_gift(r, n, q, W, S, M, typ=(1, 2), Kmax=None):
    w, s = rc(r, 1, W, n), [S if S == 1 else r.randint(1, max(1, int(S ** r.random()))) for _ in range(n)]
    Kmax = Kmax or n; qs = []
    order = sorted(range(n), key=lambda i: w[i]); mean = sum(w) / n
    for _ in range(q):
        t, K = r.choice(typ), r.randint(1, max(1, int(Kmax ** r.random())))
        T = r.randint(1, max(1, int(min(10**9, 2 * sum(s) // K) ** r.random())))
        m = min(M, max(1, int(K * T * (mean if r.random() < .5 else w[order[min(n - 1, K)]] ) * r.uniform(.2, 1.4))))
        qs.append([1, m, K, T] if t == 1 else [2, m, K])
    return lines([n, q], w, s, *qs)
reg('voi26gift', lines([5, 3], [8, 3, 4, 10, 8], [5, 8, 2, 9, 10], [1, 19, 3, 2], [2, 19, 3], [2, 9, 1]), [
    (25, lambda r: [t_gift(r, n, q, 10**5, 1, 10**9) for n, q in ((1, 5), (100, 100), (3000, 3000), (30000, 30000))]),
    (20, lambda r: [t_gift(r, n, 1000, W, S, 10**9, (1,)) for n, W, S in ((10, 100, 5), (1000, 10**5, 10**5), (1000, 100, 100))]),
    (15, lambda r: [t_gift(r, n, 1000, W, S, 10**9) for n, W, S in ((10, 100, 5), (1000, 10**5, 10**5), (1000, 50, 1000), (3, 1, 10**5))]),
    (20, lambda r: [t_gift(r, n, n, W, S, 10**9, (1,)) for n, W, S in ((20000, 10**5, 10**5), (40000, 1000, 100))]),
    (20, lambda r: [t_gift(r, 20000, 20000, 100, 30, 10**9), t_gift(r, 40000, 40000, 10**5, 10**5, 10**9), t_gift(r, 100000, 60000, 1000, 10**5, 10**9, (2,), 300)])],
    lambda r: t_gift(r, r.randint(1, 4), 4, r.choice((3, 9)), 3, 40), 2)

def nested(r, n, copies=3):   # random laminar arrangement of colours, so many segments are complete
    out, c = [], [0]
    def go(k):
        while k > 0:
            c[0] += 1; me = c[0]; m = r.randint(1, max(1, int(k ** r.random()))); inner = m - 1
            if inner and r.random() < .7:
                t = r.randint(1, min(copies, inner)); rest = inner - t; out.append(me)
                for j in range(t):
                    x = rest if j == t - 1 else r.randint(0, rest); rest -= x; yield x; out.append(me)
            else: out.append(me); yield inner
            k -= m
    stack = [go(n)]
    while stack:
        try: x = next(stack[-1]); stack.append(go(x)) if x else None
        except StopIteration: stack.pop()
    names = r.sample(range(1, max(10**9 if n == 60000 else 60 if n <= 50 else n, c[0]) + 1), c[0]); return [names[x - 1] for x in out]
def t_post(r, n, q, kind, full=False):
    a = nested(r, n) if kind == 'nest' else rc(r, 1, max(1, int(n * kind)), n)
    if kind == 'nest' and r.random() < .3: i, j = r.randrange(n), r.randrange(n); a[i] = a[j]
    qs = [[1, n]] if full else [sorted((r.randint(1, n), r.randint(1, n))) for _ in range(q)]
    return lines([n, len(qs)], a, *qs)
reg('voi26post', lines([7, 2], [1, 2, 2, 3, 1, 6, 3], [1, 7], [2, 6]), [
    (15, lambda r: [t_post(r, n, 50, k) for n, k in ((1, 'nest'), (20, 'nest'), (50, 'nest'), (50, 2))]),
    (15, lambda r: [t_post(r, 500, 1000, k) for k in ('nest', 'nest', 3)]),
    (10, lambda r: [t_post(r, 5000, 3000, k) for k in ('nest', 'nest', 10)]),
    (20, lambda r: [t_post(r, 100000, 1, k, True) for k in ('nest', 'nest')] + [lines([100000, 1], list(range(1, 100001)), [1, 100000])]),
    (20, lambda r: [t_post(r, n, 30000, 'nest') for n in (60000, 30000)]),
    (20, lambda r: [t_post(r, 100000, 100000, 'nest'), lines([100000, 30000], [x for i in range(50000) for x in (i + 1, i + 1)], *[sorted((r.randint(1, 100000), r.randint(1, 100000))) for _ in range(30000)])])],
    lambda r: t_post(r, r.randint(1, 9), 5, r.choice(('nest', 'nest', 1, .5))), 0)

def t_tet(r, n, q, C, order='rand'):
    p = r.sample(range(1, n + 1), q)
    if order == 'left': p = list(range(1, q + 1))
    if order == 'right': p = list(range(n, n - q, -1))
    return lines([n, q], rc(r, 1, C, n), *p)
reg('voi26tet', lines([7, 3], [4, 1, 3, 1, 3, 2, 1], 2, 5, 6), [
    (30, lambda r: [t_tet(r, n, 1, C) for n, C in ((2, 1), (30, 5), (200, 3), (200, 10**9))]),
    (30, lambda r: [t_tet(r, 2000, 1, C) for C in (10, 1000, 10**9)]),
    (20, lambda r: [t_tet(r, 100000, 1, 1), t_tet(r, 50000, 1, 10**5), t_tet(r, 50000, 1, 50, 'left')]),
    (20, lambda r: [t_tet(r, 2000, 1999, 30), t_tet(r, 100000, 99999, 300), t_tet(r, 40000, 39999, 10**9, 'left'), t_tet(r, 40000, 39999, 20000, 'right')])],
    lambda r: (lambda n: t_tet(r, n, r.randint(1, n - 1), r.choice((2, 3, 9))))(r.randint(2, 9)), 3)

def t_pine(r, n, q, V, shape='rand', w='rand', single=False):
    e = [[i - 1, i] for i in range(2, n + 1)] if shape == 'path' else [[max(1, i - r.randint(1, 3)) if shape == 'deep' else r.randint(1, i - 1), i] for i in range(2, n + 1)]
    if shape != 'path':
        nm = r.sample(range(1, n + 1), n); e = [[nm[a - 1], nm[b - 1]][::r.choice((1, -1))] for a, b in e]; r.shuffle(e)
    qs, cur = [], V
    for t in range(q):
        x, y = r.randint(1, n), r.randint(1, n)
        if single: y = x
        if w == 'half' and t % max(1, q // 40) == 0:
            cur = max(1, int(cur * .72)); x, y = (1, n) if shape == 'path' else (x, y)
        qs.append([x, y, max(1, cur + r.randint(0, cur // 5)) if w == 'half' else r.randint(max(1, V // 2), V) if w == 'big' else r.randint(1, max(1, int(V ** r.uniform(.5, 1))))])
    return lines([n, q], rc(r, 0, V, n), *e, *qs)
M = 200000
reg('voi26pine', lines([5, 3], [2, 1, 4, 4, 8], [1, 2], [2, 3], [3, 4], [4, 5], [1, 5, 5], [1, 5, 3], [3, 3, 1]), [
    (20, lambda r: [t_pine(r, 1, 5, 9), t_pine(r, 300, 300, 1000), t_pine(r, 5000, 5000, M, 'deep', 'big'), t_pine(r, 5000, 5000, M, 'rand')]),
    (20, lambda r: [t_pine(r, 30000, 30000, 2, 'path')]),
    (20, lambda r: [t_pine(r, 30000, 30000, M, 'path', 'rand', True)]),
    (20, lambda r: [t_pine(r, 50000, 50000, M, 'path', 'half'), t_pine(r, 10000, 10000, M, 'path', 'big')]),
    (20, lambda r: [t_pine(r, 50000, 50000, M, 'deep', 'half'), t_pine(r, 20000, 20000, M, 'rand', 'big')])],
    lambda r: t_pine(r, r.randint(1, 8), r.randint(1, 8), r.choice((2, 10, 40)), r.choice(('path', 'rand', 'deep')), r.choice(('rand', 'big', 'half'))), 0)

# A is the exact optimum (from the reference's own output) rounded up to 4 decimals, like the official A values.
def tree_len(al, out):
    t = out.split(); m = int(t[0]); f = lambda g: math.radians(g)
    p = [(100 * math.cos(f(a)), 100 * math.sin(f(a))) for a in al] + [(float(t[1 + 2 * i]), float(t[2 + 2 * i])) for i in range(m)]
    e = list(map(int, t[1 + 2 * m:])); return sum(math.dist(p[u - 1], p[v - 1]) for u, v in zip(e[::2], e[1::2]))
def camp(al, A=None):
    al = sorted(al)
    if A is None:
        from build import comp, run   # build.py registers itself under this name
        from refs5 import R
        A = math.ceil(tree_len(al, run(comp('r_voi26camp', R['voi26camp']), lines(len(al), al, 1))) * 1e4 + 2) / 1e4
    return lines(len(al), al, f'{A:.4f}')
reg('voi26camp', camp([0, 120, 240], 300), [
    (12, lambda r: [camp([0, 90, 180], 273.2056)]), (14, lambda r: [camp([0, 40, 150], 230.5843)]), (14, lambda r: [camp([40, 140, 200, 340], 341.1483)]),
    (14, lambda r: [camp([0, 72, 144, 216, 288], 457.4330)]), (6, lambda r: [camp([0, 60, 120, 180, 240, 300], 500)]),
    (40, lambda r: [camp(r.sample(range(360), k)) for k in (4, 5, 6, 7, 7, 8, 8, 9, 9, 10, 10, 10)] + [camp([r.randint(0, 9) + 90 * (i % 4) + 11 * (i // 4) for i in range(8)]), camp(range(0, 360, 36)), camp([0, 1, 2, 3, 120, 121, 122, 240, 241, 359])])], None, 5)

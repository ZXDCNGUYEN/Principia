# Batch 13: IOI 2025 (same conventions as gens8).
import random
from gens import lines
from gens4 import reg
import gens4
from refs14 import R
G = {}
def add(key, *a): reg(key, *a); G[key] = gens4.G.pop(key)
M9 = 10**9

def souv(r, n, kind='any'):
    M = 10**15
    if kind == 'any': p = r.sample(range(1, M + 1), n)
    elif kind == 'seq': p = list(range(1, n + 1))
    elif kind == 'dense':
        p = [r.randint(1, r.choice((2, 50, M - 300)))]
        while len(p) < n: p.append(p[-1] + r.randint(1, 2))
    elif kind == 'small': p = r.sample(range(1, 2 * n + 3), n)
    elif kind == 'pow': p = [round(1.4 ** i * 3) + i for i in range(1, n + 1)]
    elif kind == 'two': p = [2 ** i for i in range(n)]
    elif kind == 'near': b = r.randint(10**12, M - 10**6); p = r.sample(range(b, b + 3 * n), n)
    elif kind == 'gap': a = n // 2; b = r.randint(10**9, 10**14); p = r.sample(range(1, 4 * n), a) + r.sample(range(b, b + 4 * n), n - a)
    else:                                            # 'fib': P[i+1] + P[i+2] <= P[i] <= 2 P[i+1]
        while True:
            p = [r.randint(1, 9)]; p.append(r.randint(p[0] + 1, 2 * p[0]) if p[0] > 1 else 2)
            while len(p) < n: p.append(r.randint(p[-1] + p[-2], min(2 * p[-1], p[-1] + p[-2] + r.choice((1, p[-1])))))
            if p[-1] <= M: break
            n -= 1
    return lines([len(p)], sorted(p, reverse=True))
add('ioi25souv', '3\n4 3 1\n', [
    (4, lambda r: [souv(r, 2), souv(r, 2, 'dense'), '2\n2 1\n', '2\n1000000000000000 1\n']),
    (3, lambda r: [souv(r, n, 'seq') for n in (100, 99, 5)]),
    (14, lambda r: [souv(r, n, 'dense') for n in (100, 100, 100, 57, 6)]),
    (18, lambda r: [souv(r, 3, k) for k in ('any', 'any', 'dense', 'small', 'small', 'near', 'gap', 'two')] + ['3\n1000000000000000 999999999999999 1\n', '3\n10 6 5\n']),
    (28, lambda r: [souv(r, n, 'fib') for n in (68, 60, 50, 40, 12, 5)] + [souv(r, 50, 'two')]),
    (33, lambda r: [souv(r, 100, k) for k in ('any', 'small', 'near', 'gap', 'any')] + [souv(r, 95, 'pow'), souv(r, 40, 'gap'), souv(r, 7, 'small')])], None, 3)

def built(r, n, noise=0):
    """A range with many mythical triples (part 2 of the reference), with some heights replaced."""
    import build
    src = R['ioi25triples'].replace('#include "triples.h"', '#include <bits/stdc++.h>\nusing namespace std;') + '\nint main() { int n; cin >> n; for (int x : construct_range(n, 0)) printf("%d ", x); }\n'
    h = list(map(int, build.run(build.comp('v_ioi25triples', src), str(n)).split()))
    for _ in range(int(noise * n)): h[r.randrange(n)] = r.randint(1, n - 1)
    return h
def planted(r, n, m):
    """Random heights up to m, then triples written on top of each other."""
    h = [r.randint(1, min(m, n - 1)) for _ in range(n)]
    for _ in range(n // 2):
        a, b = r.randint(1, max(1, m // 2)), r.randint(1, max(1, m // 2)); 
        if a + b >= n: continue
        i = r.randrange(n - a - b); q = [a, b, a + b]; r.shuffle(q); h[i], h[i + a], h[i + a + b] = q
    return h
def rising(r, n, c): return sorted(min(n - 1, max(1, i // c + r.randint(0, 2))) for i in range(n))
def tri(h): return lines([1, len(h)], h)
def s_tri(r): n = r.randint(3, 25); return tri(planted(r, n, r.choice((2, 4, n - 1))))
add('ioi25triples', '1 7\n4 1 4 3 2 6 1\n', [
    (8, lambda r: [tri(planted(r, n, m)) for n, m in ((100, 99), (100, 8), (99, 30), (3, 2), (4, 3), (12, 5))] + [tri(built(r, 100))]),
    (6, lambda r: [tri(planted(r, 100000, 10)), tri([1] * 1000), tri(planted(r, 99999, 3)), tri([r.randint(1, 2) for _ in range(5000)])]),
    (10, lambda r: [tri(built(r, 2000)), tri(built(r, 1999, .1)), tri(planted(r, 2000, 1999)), tri(planted(r, 2000, 60))]),
    (11, lambda r: [tri(rising(r, 100000, c)) for c in (2, 1, 700)] + [tri(rising(r, 50, 2)), tri(rising(r, 7, 3))]),
    (16, lambda r: [tri(built(r, 50000)), tri(built(r, 49999, .05)), tri(planted(r, 50000, 49999)), tri(planted(r, 50000, 300))]),
    (19, lambda r: [tri(built(r, 200000)), tri(built(r, 199999, .05)), tri(planted(r, 200000, 2000)), tri(planted(r, 200000, 199999))]),
    *[(5, lambda r, m=m, k=k: [f'2 {m} {k}\n']) for m, k in ((20, 30), (500, 2000), (5000, 50000), (30000, 700000), (100000, 2000000), (200000, 12000000))]], s_tri, 0)

def wmap(r, n, dens, shape='rand'):
    """The adjacencies of a random graph that a map can show: connected."""
    q = r.sample(range(1, n + 1), n) if shape != 'line' else list(range(1, n + 1)); S = set()
    f = {'rand': lambda i: r.randrange(i), 'line': lambda i: i - 1, 'deep': lambda i: max(0, i - 1 - r.randrange(3)), 'star': lambda i: 0}[shape]
    if shape == 'star': q.remove(1); q = [1] + q
    for i in range(1, n): a, b = q[i], q[f(i)]; S.add((min(a, b), max(a, b)))
    for i in range(1, n + 1):
        for j in range(i + 1, n + 1):
            if r.random() < dens: S.add((i, j))
    e = [list(x) for x in S]; r.shuffle(e); return [[n, len(e)], *e]
def t_map(s, c): return lines([len(c), s], *sum(c, []))
SH = ('rand', 'deep', 'line', 'star')
add('ioi25map', '2 0\n3 2\n1 2\n2 3\n4 4\n1 2\n1 3\n2 4\n3 4\n', [
    (5, lambda r: [t_map(0, [[[n, n - 1], *[[i, i + 1] for i in range(1, n)]] for n in k]) for k in (range(1, 41), (40, 39))]),
    (10, lambda r: [t_map(0, [wmap(r, r.randint(1, 40), 0, r.choice(SH)) for _ in range(50)]), t_map(0, [wmap(r, 40, 0, s) for s in SH for _ in range(8)])]),
    (7, lambda r: [t_map(0, [wmap(r, n, 1) for n in (*range(1, 12), 25, 39, 40)])]),
    (8, lambda r: [t_map(0, [wmap(r, r.randint(2, 40), r.choice((0, .05, .3, .9)), 'star') for _ in range(40)])]),
    (14, lambda r: [t_map(0, [wmap(r, r.randint(1, 15), r.choice((0, .1, .3, .7)), r.choice(SH)) for _ in range(50)]) for _ in range(3)]),
    (56, lambda r: [t_map(1, [wmap(r, n, d, r.choice(SH)) for _ in range(30)]) for n, d in ((40, .03), (40, .1), (40, .5), (40, .95), (25, .2))] + [t_map(1, [wmap(r, r.randint(1, 40), r.choice((0, .05, .2, .6, 1)), r.choice(SH)) for _ in range(50)]) for _ in range(3)] + [t_map(1, [wmap(r, n, d) for n in range(1, 7) for d in (0, .3, 1)])])], None, 4)

def fest(a, c): return lines([len(c), a], *c)
def mix(r, n, a, top, types=(1, 2, 3, 4), ones=None):
    ones = ones or top; o = []
    for _ in range(n): t = r.choice(types); o.append([r.randint(1, max(1, ones if t == 1 else top)), t])
    return fest(a, o)
def key(c): p, t = c; return (1, p) if t == 1 else (0, p * t / (t - 1))
def buys(a, c):
    for p, t in c:
        if a < p: return False
        a = min((a - p) * t, 10**15)
    return True
def everything(r, n, top, types=(1, 2, 3, 4), one=.5):
    """The smallest A with which every coupon can be bought."""
    c = [[r.randint(1, top), r.choice(types) if r.random() > one else 1] for _ in range(n)]
    s = sum(p for p, t in c if t == 1); c = sorted(c, key=key)
    while sum(p for p, t in c if t == 1) > 10**9: c = [[max(1, p // 2) if t == 1 else p, t] for p, t in c]
    c.sort(key=key); lo, hi = 0, 10**9
    while hi - lo > 1: m = (lo + hi) // 2; lo, hi = (lo, m) if buys(m, c) else (m, hi)
    r.shuffle(c); return fest(hi, c)
def losing(r, n, a, close=.02):
    o = []
    for _ in range(n):
        t = r.choice((1, 2, 3, 4))
        if t == 1: o.append([max(1, int(a ** r.uniform(.2, 1))), 1]); continue
        lo = a * (t - 1) // t + 1; o.append([min(M9, lo + int(a * close * r.random() ** 3)) if r.random() < .9 else r.randint(lo, max(lo, a)), t])
    return fest(a, o)
def layered(r, n, a):
    """Coupons whose limits P T / (T - 1) grow with the coins, so that profitable and losing ones alternate around the turning point."""
    o = []; x = a
    for i in range(n):
        t = r.choice((1, 2, 2, 3, 4))
        if t == 1: o.append([min(M9, max(1, int(r.uniform(0, 1) ** 4 * M9))), 1])
        else: o.append([min(M9, max(1, int(a * (t - 1) / t * r.choice((r.uniform(.9, 1.1), r.uniform(1, 1.02), r.uniform(1, 3)))))), t])
    return fest(a, o)
def losing2(r, n, a):
    o = []
    for _ in range(n):
        if r.random() < .5: o.append([min(M9, a // 2 + 1 + int(a * .02 * r.random() ** 4)), 2])
        else: o.append([max(1, int(a ** r.uniform(.2, 1))), 1])
    return fest(a, o)
def turn(r, n, a, k, close=.01, types=(2, 3, 4), ones=.4):
    """k coupons with a small profit first; the limits of all the others lie just above the coins one has by then."""
    o = []; x = a
    for _ in range(k): t = r.choice(types); q = max(1, min(M9, int(x * r.uniform(.97 if a > 10**7 else .8, 1) * (t - 1) / t))); o.append([q, t]); x = (x - q) * t
    x = a
    for q, t in sorted(o, key=key): x = (x - q) * t        # the order in which they are bought
    x = min(x, M9 * 5 // 4)
    while len(o) < n:
        t = r.choice(types)
        if r.random() < ones: o.append([max(1, int(x ** r.uniform(.3, 1))), 1])
        else: o.append([min(M9, x * (t - 1) // t + 1 + int(x * close * r.random() ** 4)), t])
    r.shuffle(o); return fest(a, o)
def s_fest(r): n = r.randint(1, 9); m = r.choice((4, 12, 40)); return mix(r, n, r.randint(1, m), m) if r.random() < .5 else turn(r, n, r.randint(3, 200), r.randint(0, min(3, n)), .3)
add('ioi25fest', '4 13\n4 1\n500 3\n8 3\n14 4\n', [
    (5, lambda r: [mix(r, 100000, M9, M9, (1,)), mix(r, 1000, 10**6, 10**4, (1,)), mix(r, 9, 20, 9, (1,))]),
    (7, lambda r: [mix(r, 3000, 10**6, 3 * 10**6, (1, 2)), losing2(r, 3000, 10**8), turn(r, 3000, 10**7, 6, types=(2,)), mix(r, 9, 12, 20, (1, 2))]),
    (12, lambda r: [turn(r, 100000, 10**8, 5, 1e-5, (2,)), losing2(r, 100000, 9 * 10**8), losing2(r, 100000, 10**5)]),
    (15, lambda r: [mix(r, 70, 50, 200), losing(r, 70, 1000), losing(r, 69, 10**8, .001), turn(r, 70, 10**5, 5), turn(r, 70, 300, 9, .1), turn(r, 60, 10**8, 3, 1e-7), layered(r, 70, 300), mix(r, 8, 12, 30), '2 9\n6 2\n5 3\n', '3 1\n2 4\n5 3\n7 1\n']),
    (27, lambda r: [everything(r, 100000, M9), everything(r, 99999, M9, one=0.05), everything(r, 60, 10**5), everything(r, 60, 50), everything(r, 1000, 10**6, one=.9)]),
    (16, lambda r: [losing(r, 100000, 10**9 // 2), losing(r, 100000, 7 * 10**8, 1e-6), losing(r, 100000, 5000), losing(r, 50, 200)]),
    (18, lambda r: [layered(r, 100000, 10**8), turn(r, 100000, 10**8, 6), turn(r, 100000, 5 * 10**7, 9, 1e-7), turn(r, 100000, 10**6, 8, 1e-3, ones=.05), turn(r, 3000, 10**4, 4), turn(r, 99999, 10**8, 3, 1e-8, ones=.9)])], s_fest, 3)
add('ioi25migr', '1 0 1 1 10000\n', [
    (30, lambda r: [f'1 {m} {s} {r.randrange(M9)} 10000\n' for m, s in ((0, 0), (0, 1), (0, 3), (1, 0), (1, 5), (2, 2), (2, 4), (3, 6), (3, 1))]),
    (70, lambda r: [f'2 {m} {s} {r.randrange(M9)} 10000\n' for m, s in ((0, 0), (0, 1), (0, 2), (0, 3), (0, 4), (0, 5), (1, 0), (1, 1), (1, 2), (1, 5), (2, 0), (2, 3), (2, 6), (3, 0), (3, 1), (3, 4), (3, 5), (3, 6))])], None, 0)

def llama(r, n, m, q, kind='any', full=True, w=10**6):
    mid = w // 2
    if kind == 'one': T = [mid]
    elif kind == 'up': T = sorted(r.randint(w // 8, w) for _ in range(n))
    elif kind == 'three': T = [2, 1, 3]
    elif kind == 'spread':                          # new lowest and new highest rows alternate
        T = [mid + (i + 1) // 2 * (1 if i % 2 else -1) * max(1, mid // (n // 2 + 1)) for i in range(n)]
    elif kind == 'slow': k = max(1, n // 60); T = [mid + ((i // k) + 1) // 2 * (1 if (i // k) % 2 else -1) * (mid // 32) + r.randint(-3, 3) for i in range(n)]
    else: T = [r.randint(w // 4, w * 3 // 4)] + [r.randint(0, w) for _ in range(n - 1)]
    T = [max(0, x) for x in T]; t0 = T[0]
    if kind == 'three': H = [r.choice((0, 1, 1, 1, 2, 3) if r.random() < .5 else (1, 1, 2)) for _ in range(m)]
    else:
        c = r.choice((3, 40)); H = []
        for j in range(m):
            z = r.random(); H.append(r.randint(0, w) if z < .1 else min(w, max(0, int(t0 + (r.random() ** c) * (w - t0)))) if z < .2 else int(t0 * (1 - r.random() ** 6)))
    free = [j for j in range(m) if H[j] < t0]
    if not free: H[r.randrange(m)] = 0; free = [H.index(0)]
    from bisect import bisect_left, bisect_right
    o = []
    for _ in range(q):
        if full: L, Z = 0, m - 1; s = r.choice(free); d = r.choice(free) if r.random() < .6 else free[min(len(free) - 1, bisect_left(free, s) + r.randint(0, 5))]
        else:
            s = r.randrange(len(free)); k = r.choice((3, 30, 1000, len(free))); d = min(len(free) - 1, max(0, s + r.randint(-k, k))); s, d = free[s], free[d]; e = r.choice((0, 3, 50, 2000, m))
            L = max(0, min(s, d) - r.randint(0, e)); Z = min(m - 1, max(s, d) + r.randint(0, e))
        o.append([L, Z, s, d])
    return lines([n, m], T, H, [q], *o)
def s_llama(r): n, m = r.randint(1, 8), r.randint(1, 9); return llama(r, n, m, 25, r.choice(('any', 'any', 'spread', 'up')), False, r.choice((4, 8, 14)))
N, Q = 60000, 50000
add('ioi25llama', '3 4\n2 1 3\n0 1 2 0\n2\n0 3 1 3\n1 3 1 3\n', [
    (10, lambda r: [llama(r, 1, N, Q, 'one'), llama(r, 1, 9, 30, 'one', w=8)]),
    (14, lambda r: [llama(r, N, N, Q, 'up'), llama(r, 6, 9, 30, 'up', w=9)]),
    (13, lambda r: [llama(r, 3, N, Q, 'three'), llama(r, 3, 12, 40, 'three')]),
    (21, lambda r: [llama(r, N, N, 10, k) for k in ('any', 'spread', 'slow')] + [llama(r, 9, 12, 10, 'any', w=12)]),
    (25, lambda r: [llama(r, N, N, Q, k) for k in ('any', 'spread', 'slow')] + [llama(r, 300, N, Q, 'spread')]),
    (17, lambda r: [llama(r, N, N, Q, k, False) for k in ('any', 'spread', 'slow')] + [llama(r, 300, N, Q, 'spread', False), llama(r, 40, N, Q, 'slow', False)])], s_llama, 5)

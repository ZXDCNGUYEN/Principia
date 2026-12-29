# Batch 8: Vietnam TST 2025 and 2026 (same conventions as gens4). Some limits are lower than the originals to keep test files small.
import random
from gens import lines
from gens2 import rc
from gens5 import tree
from gens4 import reg
import gens4
G = {}
def add(key, *a): reg(key, *a); G[key] = gens4.G.pop(key)

def t_sort(r, n, q, V=10**9, long=.5):
    Q = []
    for _ in range(q):
        a, b = sorted(rc(r, 1, n, 2)) if r.random() < long else (x := r.randint(1, n), min(n, x + r.randint(0, 12)))
        Q.append([a, b])
    return lines([n, q], rc(r, 1, V, n), *Q)
add('tst25sort', lines([5, 2], [1, 2, 3, 4, 8], [1, 5], [1, 3]), [
    (12, lambda r: [lines([1, 1], [7], [1, 1]), t_sort(r, 20, 20), t_sort(r, 20, 20, 5)]),
    (20, lambda r: [t_sort(r, 2000, 2000), t_sort(r, 1999, 2000, 30, .9)]),
    (15, lambda r: [t_sort(r, 50000, 50000), t_sort(r, 50000, 50000, 10**9, 1)]),
    (15, lambda r: [t_sort(r, 100000, 100000, 100, .9), t_sort(r, 100000, 99999, 2, .9)]),
    (38, lambda r: [t_sort(r, 100000, 100000, 10**9, 1), t_sort(r, 100000, 100000), t_sort(r, 99999, 100000, 100000, .95)])],
    lambda r: t_sort(r, n := r.randint(1, 7), 5, r.choice((3, 20)), .8), 0)

def t_game(r, n, m, q, kind='rand', ln=None):
    pool = list(range(n)); r.shuffle(pool); pool = pool[:max(1, n // r.choice((1, 2, 3)))]
    if kind == 'hot': h = [pool[min(len(pool) - 1, int(r.expovariate(8 / len(pool))))] for _ in range(m)]
    elif kind == 'perm': h = [pool[i % len(pool)] for i in range(m)]
    else: h = [r.choice(pool) for _ in range(m)]
    Q = []
    for _ in range(q):
        if ln is None: a, b = sorted(rc(r, 0, m - 1, 2))
        else: a = r.randint(0, m - 1); b = min(m - 1, a + r.randint(0, ln))
        Q.append([a, b, h[r.randint(a, b)] if r.random() < .6 else r.randint(0, n - 1)])
    return lines([n, m, q], h, *Q)
add('tst26game', lines([4, 3, 2], [2, 0, 3], [1, 1, 1], [0, 0, 1]), [
    (5, lambda r: [lines([1, 1, 1], [0], [0, 0, 0]), t_game(r, 500, 500, 500), t_game(r, 100, 500, 500, 'hot')]),
    (10, lambda r: [t_game(r, 5000, 5000, 5000), t_game(r, 700, 5000, 5000, 'perm'), t_game(r, 5000, 4000, 5000, 'hot')]),
    (33, lambda r: [t_game(r, 100000, 100000, 100000, ln=2), t_game(r, 3000, 100000, 100000, 'hot', 2), t_game(r, 30000, 100000, 500, 'perm', 390)]),
    (52, lambda r: [t_game(r, 100000, 100000, 100000), t_game(r, 40000, 100000, 100000, 'hot'), t_game(r, 30000, 100000, 100000, 'perm'), t_game(r, 500, 99999, 100000)])],
    lambda r: t_game(r, r.randint(1, 7), r.randint(1, 9), 8, r.choice(('rand', 'hot', 'perm'))), 0)

def one(r, n, k, q, shape='rand', near=0):
    e = [[i, i + 1] for i in range(n - 1)] if shape == 'line' else [[a - 1, b - 1] for a, b in tree(r, n, shape)]
    g = [[] for _ in range(n)]
    for a, b in e: g[a].append(b); g[b].append(a)
    def pr():
        a = r.randrange(n)
        if not near: return [a, r.randrange(n)]
        b = a; p = -1
        for _ in range(int(r.expovariate(1 / near))):
            c = [x for x in g[b] if x != p]
            if not c: break
            p, b = b, r.choice(c)
        return [a, b]
    return [[n, k, q]] + e + [pr() for _ in range(k)] + [pr() for _ in range(q)]
def many(r, T, *a, **k): return lines(T, *sum([one(r, *a, **k) for _ in range(T)], []))
SH = ('rand', 'deep', 'bin', 'path', 'star')
def mix(r, T, n, ks=(2, 3, 5)): return lines(T, *sum([one(r, r.randint(1, n), r.randint(1, n), n, r.choice(SH), r.choice(ks)) for _ in range(T)], []))
add('tst26station', lines(1, [6, 2, 2], [0, 1], [0, 2], [0, 5], [1, 3], [2, 4], [3, 1], [4, 2], [5, 0], [5, 1]), [
    (5, lambda r: [mix(r, 50, 14), mix(r, 50, 14, (1, 2)), lines(1, [1, 1, 1], [0, 0], [0, 0])]),
    (10, lambda r: [mix(r, 5, 100), many(r, 1, 500, 500, 500, 'rand', near=2), many(r, 1, 500, 200, 500, 'deep', near=6)]),
    (10, lambda r: [many(r, 1, 3000, 3000, 3000, 'rand', near=2), many(r, 3, 1000, 600, 1000, 'bin', near=3), many(r, 1, 3000, 1000, 3000, 'deep', near=8)]),
    (20, lambda r: [many(r, 1, 50000, 50000, 50000, 'line', near=1.5), many(r, 1, 50000, 3000, 50000, 'line', near=20), many(r, 5, 10000, 5000, 10000, 'line', near=4)]),
    (55, lambda r: [many(r, 1, 50000, 50000, 50000, 'rand', near=1.5), many(r, 1, 50000, 12000, 50000, 'rand', near=5), many(r, 1, 50000, 9000, 50000, 'deep', near=9), many(r, 1, 50000, 40000, 50000, 'bin', near=2), many(r, 1, 50000, 6000, 50000, 'path', near=12), many(r, 1, 50000, 50000, 50000, 'star')])],
    lambda r: mix(r, 6, 8, (1, 2, 3)), 0)

# ---- function tasks: the input is read by the header in server/graders ----
def t_color(r, cases):
    out = [len(cases)]
    for n, k, skew in cases:
        a = list(range(k)) + [min(k - 1, int(r.expovariate(1) * k * .15)) if skew else r.randrange(k) for _ in range(n - k)]
        name = list(range(k)); r.shuffle(name); r.shuffle(a); out += [[n, k], [name[x] for x in a]]
    return lines(*out)
def small_color(r, K, T=300): return t_color(r, [(n := r.randint(3, 10), r.randint(3, min(n, K)), r.random() < .3) for _ in range(T)])
add('tst26color', lines(2, [6, 3], [0, 1, 2, 0, 0, 1], [5, 3], [2, 1, 0, 2, 2]), [
    (10, lambda r: [small_color(r, 3), small_color(r, 3, 1000)]),
    (20, lambda r: [small_color(r, 10), small_color(r, 10, 1500), t_color(r, [(10, 10, 0)] * 50 + [(4, 4, 0)] * 50 + [(10, 9, 0)] * 50)]),
    (70, lambda r: [t_color(r, [(256, 32, i % 2) for i in range(70)]), t_color(r, [(256, r.randint(3, 32), i % 2) for i in range(70)]),
        t_color(r, [(n := r.randint(3, 256), r.randint(3, min(32, n)), i % 2) for i in range(140)]), t_color(r, [(256, k, 0) for k in range(3, 33) for _ in range(2)]),
        t_color(r, [(32, 32, 0)] * 200 + [(33, 32, 0)] * 200)])], None, 0)

def t_tree(r, n, kind, lab=True):
    if kind == 'line': ch = [[i + 1] for i in range(n - 1)] + [[]]
    else:
        H = r.choice([h for h in range(9) if h <= n - 1 <= 8 * h]); z = [1] * H; left = n - 1 - H
        while left:
            i = r.randrange(H)
            if z[i] < 8: z[i] += 1; left -= 1
        ch = [[]]; prev = [0]
        for k in z:
            cur = []
            for _ in range(k):
                v = r.choice(prev) if kind == 'rand' else prev[r.randrange(1 + len(prev) // 3)]
                ch[v].append(len(ch)); cur.append(len(ch)); ch.append([])
            prev = cur
    q = list(range(n)); r.shuffle(q); o = [None] * n
    for i in range(n): x = [q[c] for c in ch[i]]; r.shuffle(x); o[q[i]] = [len(x)] + x
    return [[n]] + o
def trees(r, sizes, kinds): return lines(len(sizes), *sum([t_tree(r, n, r.choice(kinds)) for n in sizes], []))
ANY = ('rand', 'thin')
add('tst26magic', lines(2, [4], [1, 2], [0], [1, 3], [1, 1], [3], [0], [1, 0], [1, 1]), [
    (10, lambda r: [trees(r, [r.randint(1, 9) for _ in range(100)], ('line',)), trees(r, [9] * 100, ('line',))]),
    (90, lambda r: [trees(r, [r.randint(1, 9) for _ in range(100)], ANY), trees(r, [r.randint(10, 31) for _ in range(100)], ANY)] + [trees(r, [32] * 100, k) for k in (ANY, ANY, ('rand',), ('thin',))])], None, 0)

def t_vm(r, n, kind):
    if kind == 'id': return [[n]] + [[i, i + 1] for i in range(1, n)]
    f = {'line': lambda i: i - 1, 'rand': lambda i: r.randrange(i), 'deep': lambda i: max(0, i - r.randint(1, 3)), 'star': lambda i: 0, 'bin': lambda i: (i - 1) // 2}[kind]
    p = list(range(1, n + 1)); r.shuffle(p); e = [[p[f(i)], p[i]] for i in range(1, n)]
    r.shuffle(e); return [[n]] + e
def vms(r, sizes, kinds): return lines(len(sizes), *sum([t_vm(r, n, kinds[i % len(kinds)]) for i, n in enumerate(sizes)], []))
VK = ('rand', 'deep', 'line', 'bin', 'star')
def vm_group(lo, hi, T=50): return lambda r: [vms(r, [r.randint(lo, hi) for _ in range(T)], VK), vms(r, [hi] * 20, VK)]
add('tst26vm', lines(2, [4], [1, 2], [2, 3], [3, 4], [3], [1, 2], [2, 3]), [
    (7, lambda r: [vms(r, list(range(1, 11)), ('id',))]), (10, vm_group(1, 10)),
    (15, lambda r: [vms(r, [r.randint(2, 30) for _ in range(50)], ('line',)), vms(r, [30] * 50, ('line',))]),
    (10, vm_group(2, 30)), (10, vm_group(31, 60)), (10, vm_group(61, 100)), (10, vm_group(101, 120)), (10, vm_group(121, 150)),
    (18, lambda r: [vms(r, [r.randint(151, 200) for _ in range(20)], VK), vms(r, [200] * 20, ('rand', 'deep')), vms(r, [200] * 10, ('line', 'star', 'bin'))])], None, 0)

def low(n, S, E):
    """Lower bound on the number of turns: for each level, everything above it must leave before its chain does."""
    nx = [[] for _ in range(n)]; h = [0] * n
    def f(v):
        if not h[v]: h[v] = 1 + max([f(x) for x in nx[v]], default=0)
        return h[v]
    for u, v in E: nx[u].append(v)
    for v in range(n): f(v)
    return max(l + -(-sum(x > l for x in h) // S) for l in range(max(h)))
def t_fest(r, n, S, kind, d):
    import sys; b = sys.modules['build']; import refs9
    exe = b.comp('r_tst26fest', refs9.R['tst26fest'])
    while True:   # general orders are NP-hard: keep only inputs where the reference meets the lower bound
        p = list(range(n)); r.shuffle(p)
        if kind == 'forest': E = [[p[r.randrange(max(0, i - d), i)], p[i]] for i in range(1, n) if r.random() < .93]
        else: E = sorted({(r.randrange(max(0, i - d), i), i) for i in range(1, n) for _ in range(r.randint(0, 3))}); E = [[p[a], p[c]] for a, c in E]
        r.shuffle(E); inp = lines([n, len(E), S], *E)
        if kind != 'gen' or b.run(exe, inp) == f'OK {low(n, S, E)}': return inp
add('tst26fest', lines([2, 1, 1], [0, 1]), [
    (10, lambda r: [lines([2, 1, 1], [1, 0]), lines([2, 1, 2], [1, 0]), lines([2, 0, 2]), lines([2, 0, 1])]),
    (20, lambda r: [t_fest(r, 9, 2, 'forest', 9), t_fest(r, 200, 5, 'forest', 200), t_fest(r, 200, 3, 'forest', 12), t_fest(r, 199, 20, 'forest', 40)]),
    (20, lambda r: [t_fest(r, 8, 2, 'S2', 4), t_fest(r, 200, 2, 'S2', 200), t_fest(r, 200, 2, 'S2', 6), t_fest(r, 151, 2, 'S2', 3)]),
    (50, lambda r: [t_fest(r, 10, 3, 'gen', 6), t_fest(r, 60, 4, 'gen', 15), t_fest(r, 200, 3, 'gen', 10), t_fest(r, 200, 7, 'gen', 30), t_fest(r, 200, 25, 'gen', 100), t_fest(r, 200, 200, 'gen', 60), t_fest(r, 200, 1, 'gen', 200), t_fest(r, 180, 12, 'gen', 50)])], None, 0)

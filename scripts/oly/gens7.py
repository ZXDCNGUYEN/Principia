# Batch 7: VOI 2021, 2020 and 2019 (same conventions as gens4). Some limits are lower than the originals to keep test files small.
import math, random
from gens import lines
from gens2 import rc
from gens5 import tree
from gens4 import reg
import gens4
G = {}
def add(key, *a): reg(key, *a); G[key] = gens4.G.pop(key)

# ---------------- VOI 2021 ----------------
def t_noel(r, n, d, kind='rand'):
    c = list(range(1, 2 * n + 1))
    if kind == 'rand': r.shuffle(c)
    else:   # two similar halves: many children can be served
        a = list(range(1, 2 * n, 2)); r.shuffle(a); b = [x + 1 for x in a]
        for _ in range(n // 6 if kind == 'near' else n):
            i = r.randrange(n); j = min(n - 1, i + r.randint(0, 5)); b[i], b[j] = b[j], b[i]
        c = a + b
        for _ in range(n // 10): i, j = r.randrange(2 * n), r.randrange(2 * n); c[i], c[j] = c[j], c[i]
    return lines([n, d], c)
add('voi21noel', lines([3, 1], [1, 5, 6, 3, 4, 2]), [
    (40, lambda r: [lines([1, 1], [2, 1]), t_noel(r, 10, 5), t_noel(r, 10, 2, 'near'), t_noel(r, 9, 1, 'mix')]),
    (40, lambda r: [t_noel(r, 100, 5), t_noel(r, 100, 5, 'near'), t_noel(r, 100, 1, 'mix'), t_noel(r, 97, 3, 'near')]),
    (20, lambda r: [t_noel(r, 1000, 5), t_noel(r, 1000, 5, 'near'), t_noel(r, 1000, 2, 'near'), t_noel(r, 999, 4, 'mix')])],
    lambda r: t_noel(r, r.randint(1, 6), r.randint(1, 5), r.choice(('rand', 'near', 'mix'))), 0)

def t_net(r, n, k, a=None, b=None, shape='rand'):
    a = a or r.randint(2, max(2, n // 6)); b = b or r.randint(a, n - 1)
    return lines([n, k, a, min(b, n - 1)], *tree(r, n, shape))
add('voi21net', lines([6, 3, 2, 3], [1, 2], [2, 3], [3, 4], [4, 5], [3, 6]), [
    (20, lambda r: [t_net(r, 5, 2), t_net(r, 100, 2, 3, 20), t_net(r, 100, 2, shape='path')]),
    (30, lambda r: [t_net(r, 100, 3, 2, 99), t_net(r, 100, 3, 5, 15, 'deep'), t_net(r, 99, 3, shape='path')]),
    (20, lambda r: [t_net(r, 100, 4, 6, 20), t_net(r, 100, 4, 30, 60, 'deep'), t_net(r, 100, 4, 2, 4, 'star')]),
    (20, lambda r: [t_net(r, 1000, 3, 10, 40), t_net(r, 1000, 3, 300, 800, 'path'), t_net(r, 1000, 3, 100, 400, 'deep')]),
    (10, lambda r: [t_net(r, 1000, 4, 10, 60), t_net(r, 1000, 4, 2, 999, 'path'), t_net(r, 1000, 4, 200, 500, 'deep'), t_net(r, 1000, 4, 2, 4, 'star'), t_net(r, 1000, 4, 12, 30, 'bin')])],
    lambda r: t_net(r, r.randint(5, 8), r.randint(1, 4), 2, shape=r.choice(('rand', 'path', 'deep', 'star'))), 1)

def t_or(r, n, k, V, L=None, R=None, kind='rand'):
    if kind == 'pow': a = [1 << r.randint(0, V.bit_length() - 1) for _ in range(n)]
    elif kind == 'sparse':
        a = [sum(1 << b for b in range(V.bit_length()) if r.random() < .15) for _ in range(n)]; a = [x if x <= V else 1 for x in a]
    else: a = rc(r, 0, V, n)
    if L is None: L = r.randint(0, V); R = r.randint(L, V)
    return lines([n, k, L, R], a)
add('voi21or', lines([5, 2, 1, 7], [1, 2, 5, 6, 4]), [
    (20, lambda r: [t_or(r, 1, 1, 0, 0, 0), t_or(r, 20, 5, 200, 0, 255), t_or(r, 20, 3, 200, 50, 180, 'sparse'), t_or(r, 18, 9, 200, 100, 255, 'sparse')]),
    (20, lambda r: [t_or(r, 200, 2, 200, 0, 255), t_or(r, 200, 5, 200, 60, 254, 'sparse'), t_or(r, 200, 100, 7, 0, 7)]),
    (20, lambda r: [t_or(r, 200000, 4, 1000000, 0b11 << 4, 0b11 << 4, 'pow'), t_or(r, 200000, 50, 1000000, (1 << 19) + 2 + 4 + 1 + 32 + 64, (1 << 19) + 2 + 4 + 1 + 32 + 64, 'pow'), t_or(r, 100000, 6, 1000000, 4368, 4368, 'pow'), t_or(r, 1000, 3, 1000000, 10, 10, 'pow')]),
    (20, lambda r: [t_or(r, 200000, 3, 1000000, 998244, 998244), t_or(r, 200000, 4, 1000000, 349524, 349524, 'sparse'), t_or(r, 150000, 100000, 65535, 65535, 65535, 'sparse')]),
    (20, lambda r: [t_or(r, 200000, 3, 1000000, 0, 1000000, 'sparse'), t_or(r, 200000, 2, 1000000, 1234, 987654), t_or(r, 200000, 5, 1000000, 0, 524287, 'sparse')])],
    lambda r: t_or(r, n := r.randint(1, 9), r.randint(1, n), r.choice((3, 10, 60)), kind=r.choice(('rand', 'sparse', 'pow'))), 0)

def t_bonus21(r, n, m, C, V, ln=6, hub=0):
    """C: total number of letters, labels are prefixes of a few long words."""
    avg = max(1, C // n); base = [''.join(r.choice('AB' if r.random() < .7 else 'ABCXYZ') for _ in range(min(ln, C))) for _ in range(max(1, n // 50 + 1) if n > 50 else 3)]
    rows, left = [], C
    P = rc(r, 1, V, max(2, min(V, m // 3 + 2)))
    for i in range(n):
        room = left - (n - i - 1); w = r.choice(base); k = max(1, min(room, len(w), int(r.expovariate(1 / avg)) + 1)); left -= k
        s = w[:k] if r.random() < .9 else w[:k - 1] + r.choice('ABCQ')
        rows += [s, r.choice(P) if m and r.random() < .9 else r.randint(1, V)]
    prs = [[r.choice(P), r.choice(P[:hub] if hub and r.random() < .8 else P)][::r.choice((1, -1))] for _ in range(m)]
    return lines([n, m], *rows, *prs)
add('voi21bonus', lines([4, 1], 'ABA', 5, 'BC', 10, 'AB', 5, 'A', 6, [6, 10]), [
    (40, lambda r: [lines([1, 0], 'Z', 100000), t_bonus21(r, 100, 100, 3000, 1000, 100), t_bonus21(r, 100, 60, 400, 30), t_bonus21(r, 100, 100, 500, 100000, hub=2)]),
    (40, lambda r: [t_bonus21(r, 100000, 0, 300000, 100000, 12), t_bonus21(r, 1000, 0, 300000, 100000, 1000), t_bonus21(r, 100000, 0, 300000, 9, 40), lines([700, 0], *sum([['A' * (700 - i), r.randint(1, 100000)] for i in range(700)], []))]),
    (20, lambda r: [t_bonus21(r, 100000, 100000, 300000, 100000, 12), t_bonus21(r, 100000, 100000, 200000, 100000, 8, 1), t_bonus21(r, 60000, 100000, 300000, 100000, 30, 20), t_bonus21(r, 100000, 90000, 150000, 700, 5)])],
    lambda r: t_bonus21(r, r.randint(1, 8), r.randint(0, 5), 20, r.choice((3, 9)), 5), 0)

def split(r, T, n, parts):
    """n numbers summing to T which merge back well: cut T into parts, then halve numbers at random."""
    a = []; rest = T
    for _ in range(parts - 1): x = r.choice((1, 3, 5, 7)) << r.randint(0, max(0, (T // parts).bit_length() - 3)); a.append(x); rest -= x
    a.append(rest); a = a[:n - 1] + [sum(a[n - 1:])]
    while len(a) < n:
        b = []; need = n - len(a)
        for x in a:
            if need and x % 2 == 0 and r.random() < .6: b += [x // 2] * 2; need -= 1
            elif need and x % 2 and r.random() < .3: b += [x + 1, -1]; need -= 1
            else: b.append(x)
        a = b
    return a
def t_rmat(r, m, n, T, parts=3, noise=3):
    if m == 1: return lines([1, n], split(r, T, n, parts))
    R, C = split(r, T, m, min(m, parts)), split(r, T, n, min(n, parts)); A = [rc(r, -noise, noise, n) for _ in range(m)]
    if n == 1: return lines([m, 1], *[[x] for x in R])
    for i in range(m - 1): A[i][-1] = R[i] - sum(A[i][:-1])
    for j in range(n): A[-1][j] = C[j] - sum(A[i][j] for i in range(m - 1))
    assert max(abs(x) for q in A for x in q) <= 10 ** 6
    return lines([m, n], *A)
add('voi21rmat', lines([3, 5], [1, 2, 3, 4, 5], [5, 4, 3, 2, 1], [4, -1, -1, -1, 2]), [
    (30, lambda r: [lines([1, 1], [-5]), t_rmat(r, 1, 10, 64, 1), t_rmat(r, 1, 10, 48, 2), lines([1, 10], [1, 1, 2, 2, 1, 1, 4, 4, 8, 16]), lines([1, 10], [0, 0, 0, 1, 1, 0, 0, -2, -2, -4])]),
    (20, lambda r: [t_rmat(r, 1, 100, 4096, 1), t_rmat(r, 1, 100, 6000, 4), lines([1, 100], r.choices((1, 2, 4), (3, 2, 1), k=100)), lines([1, 100], r.choices((0, 1, -1), k=100))]),
    (30, lambda r: [t_rmat(r, 20, 25, 1024, 2), t_rmat(r, 5, 100, 4096, 3), t_rmat(r, 500, 1, 8192, 3), t_rmat(r, 22, 22, 640, 1)]),
    (10, lambda r: [t_rmat(r, 70, 70, 65536, 2), t_rmat(r, 5, 1000, 65536, 5), t_rmat(r, 1, 5000, 1 << 18, 9)]),
    (10, lambda r: [t_rmat(r, 400, 500, 1 << 18, 3), t_rmat(r, 1, 200000, 1 << 19, 1), t_rmat(r, 2, 100000, 999999, 40), lines([1, 200000], r.choices((1, 2, 4, 8), (8, 4, 2, 1), k=200000)), lines([1, 200000], [1] * 200000)])],
    lambda r: t_rmat(r, r.randint(1, 3), r.randint(1, 4), r.choice((8, 12, 16, 20)), r.randint(1, 3), 2) if r.random() < .6 else lines([1, n := r.randint(1, 8)], r.choices((-2, -1, 0, 1, 2, 4), (1, 2, 1, 4, 3, 2), k=n)), 2)

def t_team(r, n, m, kind='rand', W=10**9, loc=0):
    if kind == 'perm' or kind.startswith('cyc'):
        while True:
            q = list(range(1, n + 1)); r.shuffle(q); p = [0] * (n + 1); i = 0
            L = n if kind == 'cyc' else max(2, n // 5)
            while i < n:
                k = min(n - i, L if kind == 'cyc' else r.randint(2, L + 1))
                if n - i - k == 1: k += 1
                for j in range(k): p[q[i + j]] = q[i + (j + 1) % k]
                i += k
            break
    else:
        q = list(range(1, n + 1)); r.shuffle(q); p = [0] * (n + 1)
        c = {'rand': 1 + n // 40, 'one': 1, 'big': 1}[kind]; L = max(2, n // 3) if kind == 'big' else r.randint(2, min(n, 9)); i = 0
        while c and i + L <= n:
            for j in range(L): p[q[i + j]] = q[i + (j + 1) % L]
            i += L; c -= 1; L = r.randint(2, min(9, n))
        for j in range(i, n): p[q[j]] = q[r.randint(max(0, j - 30) if loc else 0, j - 1)]
    Q = []; tries = 0
    while len(Q) < m and tries < 50 * m + 50:
        tries += 1; u, v = r.randint(1, n), r.randint(1, n)
        if u != v and p[u] != v and p[v] != u: Q.append([u, v, r.randint(1, W)])
    return lines(n, *[[p[i], r.randint(1, W)] for i in range(1, n + 1)], len(Q), *Q)
add('voi21team', lines(5, [2, 3], [3, 4], [4, 1], [5, 3], [1, 2], 2, [1, 4, 2], [1, 3, 1]), [
    (20, lambda r: [lines(2, [2, 5], [1, 7], 0), t_team(r, 1000, 0, 'perm'), t_team(r, 999, 0, 'cyc'), t_team(r, 1000, 0, 'cyc')]),
    (20, lambda r: [t_team(r, 1000, 0), t_team(r, 1000, 0, 'big'), t_team(r, 997, 0, 'one', 10)]),
    (25, lambda r: [t_team(r, 1000, 1000), t_team(r, 1000, 1000, 'big'), t_team(r, 999, 1000, 'one', 20, 1), t_team(r, 999, 1000, 'cyc')]),
    (15, lambda r: [t_team(r, 50000, 50000, 'cyc'), t_team(r, 49999, 50000, 'cyc'), t_team(r, 50000, 50000, 'perm')]),
    (20, lambda r: [t_team(r, 50000, 50000, 'big'), t_team(r, 50000, 50000, 'one'), t_team(r, 49999, 50000, 'big', 100, 1), t_team(r, 50000, 50000)])],
    lambda r: t_team(r, r.randint(2, 9), r.randint(0, 6), r.choice(('perm', 'cyc', 'rand', 'one', 'big')), r.choice((3, 20))), 2)

# ---------------- VOI 2020 ----------------
def t_b20(r, n, k, V=10**9, kind='rand'):
    a = rc(r, 1, V, n) if kind == 'rand' else [r.randint(1, V // 10) if (i // r.choice((1, 1, 2))) % 2 else V - r.randint(0, V // 10) for i in range(n)]
    return lines([n, k], a)
add('voi20bonus', lines([6, 2], [1, 3, 10, 2, 1, 4]), [
    (40, lambda r: [lines([2, 1], [7, 7]), t_b20(r, 300, 1), t_b20(r, 300, 2), t_b20(r, 299, 2, kind='zig')]),
    (40, lambda r: [t_b20(r, 30, 15), t_b20(r, 30, 15, kind='zig'), t_b20(r, 28, 14, 20)]),
    (20, lambda r: [t_b20(r, 300, 150), t_b20(r, 300, 100), t_b20(r, 299, 70, kind='zig'), t_b20(r, 300, 145, 50)])],
    lambda r: t_b20(r, n := r.randint(2, 8), r.randint(1, n // 2), 20), 0)

def t_bus(r, n, m, W=10**9, kind='rand'):
    e = tree(r, n, 'deep' if kind != 'rand' else 'rand'); p = list(range(1, n + 1))
    if kind == 'one':   # A joins each half, the only links between the halves are parallel lines of B
        q = p[:]; r.shuffle(q); h = n // 2; X, Y = q[:h], q[h:]; e = []
        for Z in (X, Y): e += [[1, Z[r.randint(max(0, i - 5), i - 1)], Z[i], r.randint(1, W)] for i in range(1, len(Z))]
        k = r.randint(1, 3); u, v = r.choice(X), r.choice(Y); e += [[2, u, v, r.randint(1, W)] for _ in range(k)]
        while len(e) < m:
            Z = r.choice((X, Y))
            if len(Z) < 2: break
            i = r.randrange(len(Z)); j = min(len(Z) - 1, i + r.randint(1, 9))
            if i != j: e.append([1, Z[i], Z[j], r.randint(1, W)])
        r.shuffle(e); return lines([n, len(e), X[0], Y[-1]], *e)
    pos = {}
    if kind == 'long':  # neighbours on a hidden line: long optimal routes
        r.shuffle(p); e = [[p[i], p[i + 1]] for i in range(n - 1)]
        while len(e) < m: i = r.randrange(n - 1); e.append([p[i], p[min(n - 1, i + r.randint(1, 4))]])
    while len(e) < m:
        u, v = r.sample(range(1, n + 1), 2); e.append([u, v])
    s, t = (p[0], p[-1]) if kind == 'long' else r.sample(range(1, n + 1), 2); r.shuffle(e)
    return lines([n, len(e), s, t], *[[1 if kind == 'A' else r.randint(1, 2), u, v, r.randint(1, W)] for u, v in e])
add('voi20bus', lines([6, 7, 1, 4], [1, 1, 2, 4], [2, 2, 3, 7], [1, 3, 4, 6], [2, 1, 6, 5], [1, 6, 5, 5], [2, 5, 4, 8], [2, 2, 5, 2]), [
    (20, lambda r: [lines([2, 1, 1, 2], [1, 1, 2, 5]), t_bus(r, 5000, 20000, kind='A'), t_bus(r, 40000, 50000, kind='A')]),
    (30, lambda r: [t_bus(r, 5000, 5000), t_bus(r, 1500, 5000), t_bus(r, 1000, 5000, 1000, 'long'), t_bus(r, 2000, 5000, kind='long')]),
    (20, lambda r: [t_bus(r, 20000, 50000, kind='one'), t_bus(r, 40000, 50000, kind='one')]),
    (30, lambda r: [t_bus(r, 20000, 50000, kind='long'), t_bus(r, 10000, 50000, kind='long'), t_bus(r, 25000, 50000), t_bus(r, 49000, 50000, kind='long')])],
    lambda r: t_bus(r, n := r.randint(2, 7), r.randint(n, 11), r.choice((5, 30)), r.choice(('rand', 'long', 'A', 'one'))), 1)

def poly(r, size, cells):
    """Corners of a random simple rectilinear polygon inside a size x size box."""
    c = {(0, 0)}; ring = [(1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0), (-1, -1), (0, -1), (1, -1)]
    for _ in range(cells * 4):
        if len(c) >= cells: break
        x, y = r.choice(sorted(c)) if cells < 60 else r.choice(tuple(c)); dx, dy = r.choice(ring[::2]); x += dx; y += dy
        if (x, y) in c or max(abs(x), abs(y)) > size // 2 - 1: continue
        o = [(x + a, y + b) in c for a, b in ring]; starts = [i for i in range(8) if o[i] and not o[i - 1]]
        if len(starts) == 1 and any(o[::2]): c.add((x, y))
    v = {}
    for x, y in c:
        for q in ((x, y), (x + 1, y), (x, y + 1), (x + 1, y + 1)): v[q] = v.get(q, 0) + 1
    p = [q for q, k in v.items() if k % 2]
    if len(p) > 100: return poly(r, size, cells * 3 // 4)
    m = size // 2 + 1; r.shuffle(p); return p, m
def star(r, big, cells, four=False, box=10**6):
    p, m = poly(r, 20 if cells > 1 else 4, 1 if four else cells)
    W = r.randint(2 * m, max(2 * m, big)); H = r.randint(2 * m, max(2 * m, big)); ox, oy = r.randint(-box, box - W), r.randint(-box, box - H)
    X, Y = sorted(r.sample(range(W + 1), 2 * m + 1)), sorted(r.sample(range(H + 1), 2 * m + 1))
    return [[len(p), r.choice((90, 180, 270))]] + [[X[x + m] + ox, Y[y + m] + oy] for x, y in p]
def t_stars(r, n, d, big, cells=60, four=False, box=10**6): return lines([n, d], *sum([star(r, big, cells, four, box) for _ in range(n)], []))
add('voi20stars', lines([2, 1], [4, 270], [4, 4], [1, 4], [1, 1], [4, 1], [4, 90], [5, 5], [9, 5], [5, 9], [9, 9]), [
    (25, lambda r: [t_stars(r, 1, 0, 10, four=True, box=20), t_stars(r, 1000, 0, 100000, four=True), t_stars(r, 1000, 0, 2000000, four=True)]),
    (25, lambda r: [t_stars(r, 1000, 999999, 100000, four=True), t_stars(r, 1000, 1000000, 40000, four=True), t_stars(r, 1000, 7, 1000000, four=True)]),
    (25, lambda r: [t_stars(r, 2, 5, 2000000, 100), t_stars(r, 2, 999998, 2000000, 60), t_stars(r, 2, 123457, 1500000, 30), t_stars(r, 2, 0, 40, 100, box=25)]),
    (25, lambda r: [t_stars(r, 1000, 1000000, 200000, 100), t_stars(r, 1000, 999999, 60000, 80), t_stars(r, 1000, 3, 1500000, 90)])],
    lambda r: t_stars(r, r.randint(1, 4), r.randint(0, 5), 24, r.choice((1, 4, 12, 40)), box=14), 1)

def t_light20(r, m, n, k, ok=True, big=False):
    cells = r.sample(range(m * n), k); s = []; D = [[0] * (n + 1) for _ in range(m + 1)]; t = r.randint(1, 2)
    for z in cells:
        a, b = divmod(z, n); x = r.randint(a, m - 1) if big else min(m - 1, a + int(r.expovariate(.2))); y = r.randint(b, n - 1) if big else min(n - 1, b + int(r.expovariate(.2)))
        s.append([a + 1, b + 1, x + 1, y + 1]); w = r.randint(0, 2); D[a][b] += w; D[x + 1][b] -= w; D[a][y + 1] -= w; D[x + 1][y + 1] += w
    A = [[0] * n for _ in range(m)]
    for i in range(m):
        for j in range(n):
            if i: D[i][j] += D[i - 1][j]
            if j: D[i][j] += D[i][j - 1]
            if i and j: D[i][j] -= D[i - 1][j - 1]
            A[i][j] = (t - D[i][j]) % 3
    if not ok: i, j = r.randrange(m), r.randrange(n); A[i][j] = (A[i][j] + 1) % 3
    return lines([m, n, k], *A, *s)
add('voi20light', lines([2, 3, 3], [2, 1, 0], [2, 1, 0], [1, 1, 2, 3], [1, 2, 2, 3], [1, 3, 2, 3]), [
    (40, lambda r: [t_light20(r, 1, 1, 1), t_light20(r, 1, 10, 10), t_light20(r, 1, 10, 6), t_light20(r, 1, 10, 5, False), t_light20(r, 1, 9, 9, big=True)]),
    (40, lambda r: [t_light20(r, 20, 50, 1000), t_light20(r, 1, 1000, 1000, big=True), t_light20(r, 31, 32, 500), t_light20(r, 25, 40, 700, False), t_light20(r, 1000, 1, 600)]),
    (20, lambda r: [t_light20(r, 300, 330, 90000), t_light20(r, 316, 316, 316 * 316, big=True), t_light20(r, 1, 100000, 60000), t_light20(r, 50, 2000, 50000, False)])],
    lambda r: t_light20(r, m := r.randint(1, 3), n := r.randint(1, 3), r.randint(1, min(7, m * n)), r.random() < .7, r.random() < .5), 1)

def t_build(r, n, keep=.6, W=10**9, H=None, gap=0):
    """Random guillotine cut of a box; only some of the pieces hold a building."""
    H = H or W; out = []; st = [(0, 0, W, H, int(n / keep) + 1)]
    while st:
        x, y, p, q, k = st.pop()
        if k <= 1 or max(p - x, q - y) < 2: out.append((x, y, p, q)); continue
        a = max(1, min(k - 1, round(k * r.uniform(.3, .7))))
        if p - x >= q - y: c = min(p - 1, max(x + 1, x + round((p - x) * a / k))); st += [(x, y, c, q, a), (c, y, p, q, k - a)]
        else: c = min(q - 1, max(y + 1, y + round((q - y) * a / k))); st += [(x, y, p, c, a), (x, c, p, q, k - a)]
    r.shuffle(out); out = out[:n]
    if gap: out = [(x + 1, y, p, q) if r.random() < gap and p - x > 1 else (x, y, p, q) for x, y, p, q in out]
    return lines(len(out), *[[x, q, p, y] for x, y, p, q in out])
def big_parts(rows, least=15):
    """Keep only the groups of touching buildings that have an odd size of at least `least` (small groups would make every answer 0)."""
    f = list(range(len(rows)))
    def g(x):
        while f[x] != x: f[x] = f[f[x]]; x = f[x]
        return x
    for A, B, lo, hi in ((2, 0, 3, 1), (1, 3, 0, 2)):   # right side against left side, top against bottom
        by = {}
        for i, q in enumerate(rows): by.setdefault(q[A], ([], []))[0].append((q[lo], q[hi], i)); by.setdefault(q[B], ([], []))[1].append((q[lo], q[hi], i))
        for u, v in by.values():
            u.sort(); v.sort(); j = 0
            for l, h, i in u:
                while j < len(v) and v[j][1] < l: j += 1
                k = j
                while k < len(v) and v[k][0] <= h: f[g(i)] = g(v[k][2]); k += 1
    c = {}
    for i in range(len(rows)): c.setdefault(g(i), []).append(i)
    return [rows[i] for z in c.values() for i in (z if len(z) % 2 else z[:0]) if len(z) >= least]
def t_parts(r, n, *a, least=15, **k):
    while True:
        rows = big_parts([list(map(int, x.split())) for x in t_build(r, n, *a, **k).split('\n')[1:-1]], least)
        if rows: r.shuffle(rows); return lines(len(rows), *rows)
def t_stair(r, n, W=9000):   # a long chain of touching corners with small side branches
    x = y = 0; o = []
    while len(o) < n:
        a, b = r.randint(2, W), r.randint(2, W); o.append([x, y + b, x + a, y])
        if r.random() < .3 and len(o) < n: o.append([x + a, y + 1, x + a + 1, y])   # hangs on the right side
        x += a; y += b
    r.shuffle(o); return lines(n, *o)
add('voi20build', lines(6, [1, 3, 4, 1], [4, 1, 8, 0], [6, 2, 9, 1], [4, 4, 8, 2], [5, 6, 7, 4], [6, 7, 9, 6]), [
    (30, lambda r: [lines(1, [0, 1, 1, 0]), t_build(r, 1000, .6), t_parts(r, 1000, .6), t_parts(r, 1000, .7, gap=.3, least=30), t_parts(r, 999, .9), t_stair(r, 999)]),
    (30, lambda r: [t_parts(r, 50000, .6, 1000, least=1000), t_parts(r, 50000, .56, 1000, least=60), t_parts(r, 30000, .75, 1000, gap=.3, least=500), t_build(r, 40000, .65, 1000), t_build(r, 401, 1, 1000, 1)]),
    (40, lambda r: [t_parts(r, 50000, .6, least=800), t_parts(r, 50000, .56, least=40), t_parts(r, 50000, .85, gap=.3, least=2000), t_stair(r, 49999), t_build(r, 50000, 1), t_build(r, 50000, .7)])],
    lambda r: t_build(r, r.randint(1, 9), r.choice((.5, .7, 1)), r.choice((4, 9)), gap=r.choice((0, .4))) if r.random() < .8 else t_stair(r, r.randint(2, 8), 4), 0)

def t_quake(r, n, c, V=10**6, shape='rand', D=10**6, skew=False):
    p = [r.randint(0, V) if not skew or r.random() < .1 else r.randint(0, max(1, V // 1000)) for _ in range(n)]
    return lines([n, c], p, *[[min(a, b), max(a, b), r.randint(1, D)] for a, b in tree(r, n, shape)])
add('voi20quake', lines([4, 10], [12, 9, 49, 51], [1, 2, 1], [1, 3, 1], [2, 4, 2]), [
    (20, lambda r: [t_quake(r, 3, 10, 50, D=9), t_quake(r, 3, 1), t_quake(r, 3, 1000000), lines([3, 7], [4, 4, 4], [1, 2, 3], [2, 3, 5]), t_quake(r, 3, 3, 10, D=20)]),
    (40, lambda r: [t_quake(r, 3000, 1000, shape='path'), t_quake(r, 3000, 7, 50, 'path', 100), t_quake(r, 2999, 1000000, shape='path', skew=True), t_quake(r, 100, 5, 9, 'path')]),
    (40, lambda r: [t_quake(r, 3000, 1000), t_quake(r, 3000, 3, 20, 'deep', 50), t_quake(r, 3000, 100, 1000, 'star'), t_quake(r, 2999, 1000000, 10**6, 'bin', skew=True), t_quake(r, 3000, 1, 5, 'deep')])],
    lambda r: t_quake(r, r.randint(1, 7), r.choice((1, 2, 3, 10)), r.choice((3, 12)), r.choice(('rand', 'path', 'star')), 9), 2)

# ---------------- VOI 2019 ----------------
def t_solar(r, m, n, q, turn=.5, X=1000):
    Q = []
    for i in range(q):
        if r.random() < turn and i < q - 1: Q.append([0, r.randint(0, X), r.randint(0, X)])
        else: a, b = sorted(rc(r, 1, m, 2)); c, d = sorted(rc(r, 1, n, 2)); Q.append([1, a, c, b, d])
    return lines([m, n], *[rc(r, 1, 1000, n) for _ in range(m)], q, *Q)
add('voi19solar', lines([4, 5], [1, 2, 5, 2, 1], [4, 3, 1, 2, 3], [2, 3, 5, 3, 1], [3, 2, 1, 1, 5], 5, [0, 2, 1], [1, 2, 2, 3, 4], [0, 2, 4], [1, 1, 1, 1, 1], [1, 3, 2, 4, 5]), [
    (40, lambda r: [t_solar(r, 1, 1, 1, 0), t_solar(r, 100, 100, 1000, 0), t_solar(r, 100, 1, 1000, 0), t_solar(r, 90, 100, 1000, 0)]),
    (30, lambda r: [t_solar(r, 100, 100, 1000), t_solar(r, 7, 100, 1000), t_solar(r, 99, 98, 1000, .3)]),
    (30, lambda r: [t_solar(r, 500, 500, 50000), t_solar(r, 499, 500, 50000, .2), t_solar(r, 500, 3, 50000, .8)])],
    lambda r: t_solar(r, r.randint(1, 4), r.randint(1, 4), 8, .5, 9), 1)

def t_run(r, H, L, K, easy, W=3, same=False, extra=0, cut=0):
    """Strip of H x L crossings with many shortest routes. Everybody heads right/down, so the routes overlap; friends who
    refuse to change their time start on Nam's anti-diagonal (streets have equal length when there are such friends)."""
    n = H * L; p = list(range(1, n + 1)); r.shuffle(p); id_ = lambda i, j: p[max(0, min(H - 1, i)) * L + max(0, min(L - 1, j))]; e = {}
    c = r.randint(1, W); eq = easy < K - 1 and r.random() < .85
    col = [c] * L if eq else rc(r, 1, W, L); row = [c] * H if eq else rc(r, 1, W, H)
    for i in range(H):
        for j in range(L):
            if j + 1 < L: e[id_(i, j), id_(i, j + 1)] = col[j] + (r.randint(0, W) if r.random() < extra else 0)
            if i + 1 < H and (r.random() >= cut or j == 0): e[id_(i, j), id_(i + 1, j)] = row[i]
    E = [[*u[::r.choice((1, -1))], w] for u, w in e.items()]; r.shuffle(E)
    i0, j0 = r.randint(0, H // 3), r.randint(0, L // 10); i1, j1 = r.randint(2 * H // 3, H - 1), r.randint(L - 1 - L // 10, L - 1); F = []
    for k in range(K - 1):
        z = 1 if k < easy else 0; d = r.randint(-min(i0, H // 3), H // 2)
        if same: x, y = i0, j0
        elif z: x, y = r.randint(0, H - 1), r.randint(0, L - 1)
        else: d = max(-i0, min(d, j0)); x, y = i0 + d, j0 - d
        u, v = r.randint(x, H - 1), r.randint(y, L - 1) if not z else min(L - 1, y + r.randint(1, max(1, L // 2)))
        F.append([z, id_(x, y), id_(u, v)] if r.random() < .93 else [z, id_(u, v), id_(x, y)])
    r.shuffle(F); return lines([n, len(E), K], *E, [id_(i0, j0), id_(i1, j1)], *F)
add('voi19run', lines([7, 8, 4], [2, 1, 2], [2, 4, 2], [4, 3, 2], [4, 5, 1], [1, 5, 3], [1, 7, 3], [5, 6, 2], [7, 6, 8], [1, 4], [0, 3, 2], [1, 7, 6], [0, 1, 2]), [
    (20, lambda r: [t_run(r, 10, 100, 2, 0, same=True), t_run(r, 100, 250, 2, 1, 10**9, same=True), t_run(r, 5, 5000, 2, 0, 1000, same=True, extra=.05)]),
    (20, lambda r: [t_run(r, 10, 10, 2, 1), t_run(r, 4, 25, 2, 0, 1), t_run(r, 5, 20, 2, 1, 1, extra=.2), t_run(r, 1, 100, 2, 1)]),
    (30, lambda r: [t_run(r, 20, 1250, 2, 1), t_run(r, 150, 160, 2, 1, 10**9 // 2), t_run(r, 3, 8000, 2, 0, 1), t_run(r, 40, 600, 2, 1, 4, extra=.03, cut=.3)]),
    (20, lambda r: [t_run(r, 20, 1250, 10, 0, 1), t_run(r, 100, 250, 10, 0, 2), t_run(r, 6, 4000, 9, 0, 1, cut=.4)]),
    (10, lambda r: [t_run(r, 20, 1250, 10, 5), t_run(r, 100, 250, 10, 5, 10**9 // 2), t_run(r, 5, 5000, 10, 4, 1, extra=.02), t_run(r, 1, 40000, 6, 5, 1000), t_run(r, 40, 600, 10, 5, 2, cut=.3)])],
    lambda r: t_run(r, r.randint(1, 3), r.randint(2, 4), k := r.randint(2, 4), r.randint(0, k - 1), r.choice((1, 2, 3)), r.random() < .2, .3, .3), 4)

def num(r, L): return str(r.randint(1, 9)) + ''.join(str(r.randint(0, 9)) for _ in range(L - 1))
def t_pal(r, La, Lb):
    a, b = num(r, La), num(r, Lb)
    if (len(a), a) > (len(b), b): a, b = b, a
    return lines([a, b])
def full(k): return lines(['1' + '0' * (k - 1), '9' * k])
add('voi19pal', lines([1, 100]), [
    (20, lambda r: [lines([1, 1]), lines([1, 100000]), t_pal(r, 5, 5), t_pal(r, 3, 5), lines([3111, 3111])]),
    (30, lambda r: [full(k) for k in (2, 7, 10, 15, 16, 17, 18)]),
    (30, lambda r: [lines([1, 10**18]), t_pal(r, 18, 18), t_pal(r, 9, 18), t_pal(r, 12, 13), lines([100010001000, 777788889999])]),
    (20, lambda r: [t_pal(r, 50000, 50000), lines(['1', '1' + '0' * 50000]), t_pal(r, 40001, 49999), t_pal(r, 100, 3001)])],
    lambda r: t_pal(r, r.randint(1, 4), r.randint(1, 5)) if r.random() < .8 else lines([x := r.randint(10**6, 9999000), x + r.randint(0, 900)]), 0)

def t_zip(r, m, a, b, k, al='ABCDEFGHIJKLMNOPQRSTUVWXYZ', noise=.3):
    u, v = (''.join(r.choice(al) for _ in range(x)) for x in (a, b))
    while len(v) < m: u, v = v, v + u
    return lines([m, a, b, k], ''.join(r.choice(al) if r.random() < noise else c for c in v[:m]))
add('voi19zip', lines([6, 2, 1, 1], 'CABAAC'), [
    (30, lambda r: [t_zip(r, 2, 1, 1, 0), t_zip(r, 1000, 7, 4, 0), t_zip(r, 1000, 1, 300, 0, 'AB'), t_zip(r, 1000, 400, 600, 0), t_zip(r, 999, 123, 45, 0, noise=.1)]),
    (40, lambda r: [t_zip(r, 1000, 5, 5, 10, 'AB', .4), t_zip(r, 1000, 1, 9, 10, 'AB', .5), t_zip(r, 990, 3, 4, 7, 'AB', .7), t_zip(r, 100, 8, 1, 9, 'AB', .6)]),
    (30, lambda r: [t_zip(r, 100000, 5000, 3000, 2000), t_zip(r, 100000, 10000, 20000, 9000, 'ABC', .6), t_zip(r, 100000, 1, 1, 1), t_zip(r, 100000, 30000, 100, 5000, 'AB', .5), t_zip(r, 99999, 25, 37, 20, noise=.95)])],
    lambda r: t_zip(r, m := r.randint(2, 14), a := r.randint(1, min(3, m - 1)), b := r.randint(1, min(3, m - a)), r.randint(0, min(3, a + b)), 'ABC', .6), 1)

def t_rob(r, n, w=(2, 2, 6, 2, 2), rows=3):
    return lines(n, *[''.join(r.choices('ST.#*', w, k=n)) if i < rows else '#' * n for i in range(3)])
add('voi19robot', lines(10, 'T.*S..##S#', '**###T#T.S', '.*S*.*.##T#'[:0] + '.*S.*.##T#'), [
    (30, lambda r: [t_rob(r, 1, rows=1), t_rob(r, 100, (2, 2, 4, 1, 0), 1), t_rob(r, 100, (1, 1, 8, 1, 0), 1), t_rob(r, 99, (3, 3, 2, 0, 0), 1)]),
    (30, lambda r: [t_rob(r, 100, (2, 2, 6, 2, 0)), t_rob(r, 100, (1, 1, 9, 2, 0)), t_rob(r, 100, (1, 1, 20, 3, 0)), t_rob(r, 97, (4, 1, 5, 1, 0))]),
    (30, lambda r: [t_rob(r, 100000, (2, 2, 6, 1, 3), 2), t_rob(r, 100000, (1, 1, 10, 2, 3), 2), t_rob(r, 100000, (1, 1, 3, 0, 1), 1), t_rob(r, 1000, (1, 3, 9, 1, 5), 2)]),
    (10, lambda r: [t_rob(r, 100000, (2, 2, 8, 2, 3)), t_rob(r, 100000, (1, 1, 20, 3, 4)), t_rob(r, 100000, (1, 1, 9, 1, 9)), t_rob(r, 99999, (3, 1, 9, 1, 2))])],
    lambda r: t_rob(r, r.randint(1, 5), r.choice(((2, 2, 6, 2, 2), (1, 1, 6, 1, 2), (1, 1, 3, 0, 3)))), 3)

def cr(o, a, b): return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
def hull(P):   # counter-clockwise, strictly convex
    P = sorted(set(P)); o = []
    for Q in (P, P[::-1]):
        k = len(o)
        for x in Q:
            while len(o) - k >= 2 and cr(o[-2], o[-1], x) <= 0: o.pop()
            o.append(x)
        o.pop()
    return o
def convex(r, n, R):
    while True:
        if n <= 10: h = hull([(r.randint(-R, R), r.randint(-R, R)) for _ in range(n + 6)])
        else:
            ex = r.uniform(.4, 1); h = hull([(round(R * math.cos(t)), round(ex * R * math.sin(t))) for t in sorted(r.uniform(0, 2 * math.pi) for _ in range(n))])
        if len(h) >= 3:
            while len(h) > n: h.pop(r.randrange(len(h)))
            return h
def t_fill(r, n, R, kind, ordered=False, near=None):
    LIM = 10**8
    while True:
        h = [(2 * x, 2 * y) for x, y in convex(r, n, R // 2)][::-1]   # clockwise, even coordinates
        i = r.randrange(len(h)); h = h[i:] + h[:i]; a, b, rest = h[0], h[1], h[2:]
        dx, dy = b[0] - a[0], b[1] - a[1]; g = math.gcd(dx, dy); mx, my = (a[0] + b[0]) // 2, (a[1] + b[1]) // 2
        if kind == 'line': k = lambda: r.randint(-2 * g, 3 * g); s, t = k(), k(); c, d = (a[0] + s * dx // g, a[1] + s * dy // g), (a[0] + t * dx // g, a[1] + t * dy // g)
        elif kind == 'axis':
            z = r.choice((1, -1)); T = r.choice((1, 2, 3)) * g; s, t = r.sample(range(1, T + 2), 2); c, d = ((mx - z * s * dy // g, my + z * s * dx // g) for s in (s, t))
        elif kind == 'square': z = r.choice((1, -1)); c, d = (b[0] - z * dy, b[1] + z * dx), (a[0] - z * dy, a[1] + z * dx)
        else: c, d = (mx - dy // 2, my + dx // 2), (mx + dy // 2, my - dx // 2)
        if r.random() < .5: c, d = d, c
        if max(map(abs, c + d)) > LIM or (near and max(map(abs, a + b + c + d)) > near) or c == d: continue
        if not ordered:
            r.shuffle(rest)
            if r.random() < .5: a, b = b, a
        return lines(len(h), a, b, *rest, c + d)
add('voi19fill', lines(4, [4, 0], [0, 0], [0, 4], [4, 4], [-1, 0, 5, 0]), [
    (30, lambda r: [t_fill(r, 3, 1000, 'line', True), t_fill(r, 100, 3 * 10**7, 'line', True), t_fill(r, 10, 10**7, 'line', True), t_fill(r, 60, 10**5, 'line', True)]),
    (30, lambda r: [t_fill(r, n, 5, 'axis', near=5) for n in (3, 4, 6, 6, 5)] + [t_fill(r, 10, 7, 'axis', near=5)]),
    (20, lambda r: [t_fill(r, 100, 3 * 10**7, 'axis'), t_fill(r, 80, 10**5, 'axis'), t_fill(r, 9, 2 * 10**7, 'axis'), t_fill(r, 40, 1000, 'axis'), t_fill(r, 5, 2 * 10**7, 'axis')]),
    (20, lambda r: [t_fill(r, 100, 5 * 10**7, 'square'), t_fill(r, 4, 2 * 10**7, 'square'), t_fill(r, 50, 10**6, 'diag'), t_fill(r, 9, 3 * 10**7, 'square'), t_fill(r, 3, 100, 'diag')])],
    lambda r: t_fill(r, r.randint(3, 7), r.choice((4, 12, 40)), r.choice(('line', 'axis', 'axis', 'square', 'diag'))), 0)

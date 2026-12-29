# Batch 12: IOI 2024 (same conventions as gens8).
import random
from gens import lines
from gens4 import reg
import gens4
from refs13 import R
G = {}
def add(key, *a): reg(key, *a); G[key] = gens4.G.pop(key)
M9 = 10**9

def nile(r, n, q, w=M9, W=None, unit=False, close=False):
    """close: B is only a little below A, so the choice of who travels alone matters less than the pairing."""
    W = W or [r.randint(1, w) for _ in range(n)]; a = []
    for x in W: b = 1 if unit else r.randint(1, M9 - 1000) if close else r.randint(1, M9 - 1); a.append([x, b + (1 if unit else r.randint(1, 1000 if close else M9 - b)), b])
    gap = max(1, 4 * (max(W) - min(W)) // max(1, n)); e = [r.randint(1, min(M9, r.choice((gap, 3 * gap, max(gap, w))))) for _ in range(q)]
    return lines([n], *a, [q], *[[x] for x in e])
def clumps(r, n): c = [r.randint(1, M9) for _ in range(max(1, n // 40))]; return [min(M9, max(1, r.choice(c) + r.randint(-3000, 3000))) for _ in range(n)]
def s_nile(r): n = r.randint(1, 9); return nile(r, n, 5, r.choice((4, 15, 40)))
add('ioi24nile', '5\n15 5 1\n12 4 2\n2 5 2\n10 6 3\n21 3 2\n3\n5\n9\n1\n', [
    (6, lambda r: [nile(r, n, q, W=[1] * n) for n, q in ((2000, 5), (1999, 3), (1, 1), (7, 5))]),
    (13, lambda r: [nile(r, n, 5, W=list(range(1, n + 1)), close=c) for n, c in ((50000, 0), (49999, 1), (2, 0), (11, 0))]),
    (17, lambda r: [nile(r, 50000, 5, unit=True), nile(r, 49999, 5, 40000, unit=True), nile(r, 50000, 5, W=clumps(r, 50000), unit=True), nile(r, 9, 5, 30, unit=True)]),
    (11, lambda r: [nile(r, 2000, 5), nile(r, 1999, 5, 1500), nile(r, 2000, 5, W=clumps(r, 2000), close=True)] + [nile(r, r.randint(2, 12), 5, 40) for _ in range(4)]),
    (20, lambda r: [nile(r, 50000, 5), nile(r, 49999, 5, 30000, close=True), nile(r, 50000, 5, W=clumps(r, 50000))]),
    (15, lambda r: [nile(r, 50000, 50000, unit=True), nile(r, 49999, 50000, W=clumps(r, 49999), unit=True)]),
    (18, lambda r: [nile(r, 50000, 50000), nile(r, 49999, 50000, W=clumps(r, 49999), close=True), nile(r, 50000, 50000, W=clumps(r, 50000)), nile(r, 50000, 50000, W=[1 + 20000 * i + (i % 3) for i in range(49999)] + [M9])])], s_nile, 3)

def msg(r, T, S, ways=range(9)):
    out = []
    for i in range(T):
        s = r.choice((S, S, r.randint(1, S), max(1, S - r.randint(0, 17)))); k = i % 6
        c = [1] * 15 + [0] * 16
        if k == 0: c = c[::-1]
        elif k == 2: c = [(j + r.randint(0, 0)) % 2 for j in range(31)]
        elif k == 3: x = r.randrange(31); c = c[x:] + c[:x]
        elif k > 3: r.shuffle(c)
        z = r.random(); m = [0] * s if z < .08 else [1] * s if z < .16 else [r.randint(0, 1) for _ in range(s)]
        out += [[s, r.choice(ways), r.randrange(10**9)], m, c]
    return lines([T], *out)
add('ioi24msg', '1\n4 0 1\n0 1 1 0\n0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1\n', [
    (10, lambda r: [msg(r, 400, 64), msg(r, 400, 5), msg(r, 400, 64, (4, 5, 8))]),
    (90, lambda r: [msg(r, 300, 1024), msg(r, 300, 1024, (4, 5)), msg(r, 300, 1024, (0, 6, 7, 8)), msg(r, 300, 1024, (1, 2, 3)), msg(r, 400, 300)])], None, 0)

SH = {'rand': lambda r, i: r.randrange(i), 'path': lambda r, i: i - 1, 'deep': lambda r, i: max(0, i - 1 - r.randrange(4)), 'star': lambda r, i: 0 if r.random() < .9 else r.randrange(i), 'bin': lambda r, i: (i - 1) // 2}
def tree(r, n, q, shape, w=(0, 10**6), one=False, mono=False, C=10**6):
    p = [SH[shape](r, i) for i in range(1, n)]; W = [r.randint(*w) for _ in range(n)]
    if mono:
        W = [r.randint(0, 1000)]
        for x in p: W.append(min(10**6, W[x] + r.choice((0, r.randint(0, 200)))))
    e = []
    for _ in range(q):
        L = 1 if one else max(1, int(C ** r.random())); R = r.choice((r.randint(L, C), min(C, L * r.randint(1, 50) + r.randint(0, L)), L if r.random() < .1 else r.randint(L, C))); e.append([L, R])
    return lines([n], p, W, [q], *e) if n > 1 else f'1\n\n{W[0]}\n{q}\n' + lines(*e)
def s_tree(r): return tree(r, r.randint(1, 9), 5, r.choice(tuple(SH)), (0, r.choice((1, 3, 9))), C=r.choice((3, 12)))
A = tuple(SH)
add('ioi24tree', '3\n0 0\n1 1 1\n2\n1 1\n1 2\n', [
    (10, lambda r: [tree(r, 100000, 10, s, mono=True) for s in ('rand', 'path')] + [tree(r, 9, 10, 'rand', mono=True, C=12)]),
    (13, lambda r: [tree(r, 2000, 10, s) for s in A] + [tree(r, r.randint(1, 12), 10, 'rand', (0, 9), C=20) for _ in range(3)]),
    (18, lambda r: [tree(r, 60000, 10, s) for s in ('rand', 'deep', 'star', 'path')]),
    (7, lambda r: [tree(r, 100000, 50000, 'rand', (1, 1)), tree(r, 100000, 50000, 'deep', (1, 1))]),
    (11, lambda r: [tree(r, 100000, 50000, 'rand', (0, 1)), tree(r, 99999, 50000, 'path', (0, 1))]),
    (22, lambda r: [tree(r, 100000, 50000, 'rand', one=True), tree(r, 100000, 50000, 'star', one=True), tree(r, 100000, 50000, 'deep', one=True, C=60000)]),
    (19, lambda r: [tree(r, 100000, 50000, s) for s in ('rand', 'deep', 'bin')])], s_tree, 0)

def hin(a, b): return lines([len(a), len(b)], a, b)
def exists(a, b):
    import build
    return not build.run(build.comp('r_ioi24hier', R['ioi24hier']), hin(a, b)).startswith('-1')
def fooled(a, b):
    """A solution that only builds the candidate and does not verify it answers wrongly."""
    import build
    return not build.run(build.comp('v_ioi24hier', R['ioi24hier'].replace('ok = check(eA', 'check(eA')), hin(a, b)).startswith('-1')
def subs(a):
    s = {()}
    for x in a: s |= {v + (x,) for v in s}
    return s
def inside(v, u): it = iter(u); return all(x in it for x in v)
def block(r, k, want, n=6):
    """A small pair with (want) or without a universal common subsequence; without: the longest common subsequence is still unique."""
    while True:
        a = [r.randrange(k) for _ in range(r.randint(2, n))]; b = a[:]
        for _ in range(r.randint(1, 4)):
            if len(b) > 1 and r.random() < .5: b.pop(r.randrange(len(b)))
            else: b.insert(r.randint(0, len(b)), r.randrange(k))
        c = subs(a) & subs(b); m = max(map(len, c)); u = [v for v in c if len(v) == m]
        if len(u) == 1 and m > 1 and all(inside(v, u[0]) for v in c) == want and (want or fooled(a, b)): return a, b
def blocks(r, n, bad, k=3, limit=200000):
    """Blocks with separate letters: the whole pair has an answer exactly when every block has one."""
    pool = [block(r, k, True) for _ in range(150)]; A, B, o, la, lb = [], [], [], 0, 0
    while True:
        a, b = r.choice(pool)
        if max(la + len(a), lb + len(b)) + 8 > n or (len(o) + 2) * k > limit: break
        o.append((a, b)); la += len(a); lb += len(b)
    if bad: x = block(r, k, False, 8); o[r.randrange(len(o) * 4 // 5, len(o))] = x
    ids = r.sample(range(limit + 1), k * len(o))
    for i, x in enumerate(o): A += [ids[k * i + v] for v in x[0]]; B += [ids[k * i + v] for v in x[1]]
    return (A, B) if bad or r.random() < .5 else (B, A)
def runs(r, n, k, bad=False):
    """b is a subsequence of a at first; then b gets letters too, as long as an answer still exists."""
    B = [r.randrange(k) for _ in range(n * 3 // 4)]; A = []
    for x in B: A += [x] * r.choice((1, 1, 1, 2))
    del A[n:]; B = B[:n // 2]; size = 400
    for _ in range(18):
        C = B[:]; at = {r.randrange(len(C)) for _ in range(size)}
        C = [y for i, x in enumerate(B) for y in ([x, r.choice((x, B[i - 1], r.randrange(k)))] if i in at else [x])]
        if len(C) <= n and exists(A, C): B = C; size *= 2
        else: size = max(1, size // 4)
    for _ in range(60):
        if not bad or not exists(A, B): return A, B
        j = r.randrange(len(B) - 1); B[j], B[j + 1] = B[j + 1], B[j]
    raise ValueError('still has an answer')
def few(r, n, bad):
    """Every letter occurs at most three times in total."""
    u = r.sample(range(200001), n * 3 // 4); side = [r.randint(0, 3) for _ in u]; A, B = [], []
    for i, x in enumerate(u):
        A.append(x); B.append(x)
        if side[i] == 0 and len(A) < n: A.append(x)
        if side[i] == 1 and len(B) < n: B.append(x)
    if bad: i = r.randrange(len(A) * 3 // 4, len(A) - 3); A[i], A[i + 2] = A[i + 2], A[i]
    return A, B
def perm(r, n, sw): a = r.sample(range(n), n); b = a[:]; i = r.randrange(n - 1); b[i], b[i + 1] = (b[i + 1], b[i]) if sw else (b[i], b[i + 1]); return a, b
def s_hier(r):
    k = r.randint(1, 4)
    if r.random() < .5: return hin(*block(r, max(2, k), r.random() < .5, 9))
    return hin([r.randrange(k) for _ in range(r.randint(1, 9))], [r.randrange(k) for _ in range(r.randint(1, 9))])
add('ioi24hier', '6 5\n0 0 1 0 1 2\n2 0 1 0 2\n', [
    (3, lambda r: [hin(*perm(r, 100000, 0)), hin(*perm(r, 100000, 1)), hin([0], [0]), hin(*perm(r, 5, 1)), hin(list(range(50000)), list(range(50000))[::-1])]),
    (15, lambda r: [hin(*few(r, 100000, b)) for b in (0, 1)] + [hin([0, 0, 2], [1, 1]), hin([1, 2, 1], [2]), hin(*few(r, 30, 1)), hin(*few(r, 30, 0))]),
    (10, lambda r: [hin(*runs(r, 100000, 2)), hin(*runs(r, 100000, 2, True)), hin([0, 1, 0], [1, 0, 1]), hin([0] * 99999, [0] * 100000), hin([0] * 9 + [1] * 7, [0] * 4 + [1] * 11), hin(*block(r, 2, False)), hin(*block(r, 2, True)), hin([i % 2 for i in range(99999)], [i % 2 for i in range(100000)])]),
    (16, lambda r: [hin(*blocks(r, 100000, False)), hin(*runs(r, 100000, 300)), hin(*runs(r, 100000, 100000)), hin([5, 5, 7], [1, 1, 3, 200000]), hin(*block(r, 3, True))]),
    (14, lambda r: [hin(*blocks(r, 3000, b, k)) for b, k in ((0, 3), (1, 3), (1, 4))] + [hin(*runs(r, 3000, 40, True)), hin(*runs(r, 3000, 40)), hin([r.randrange(50) for _ in range(3000)], [r.randrange(50) for _ in range(3000)])] + [hin(*block(r, 3, False)) for _ in range(3)]),
    (42, lambda r: [hin(*blocks(r, 100000, b, k)) for b, k in ((1, 3), (1, 2), (0, 4), (1, 4))] + [hin(*runs(r, 100000, k, b)) for k, b in ((30000, True), (20, True), (1000, False))])], s_hier, 3)

def mosaic(r, n, q, kind='any', d=.5, rect='any'):
    x = [int(r.random() < d) for _ in range(n)]; y = [int(r.random() < d) for _ in range(n)]
    if kind == 'zero': x = [0] * n; y = [0] * n
    y[0] = x[0]; o = []
    for _ in range(q):
        t, b = sorted((r.randrange(n), r.randrange(n))); l, z = sorted((r.randrange(n), r.randrange(n))); k = r.random()
        if k < .15: t = r.randint(0, min(3, b))
        elif k < .3: l = r.randint(0, min(3, z))
        elif k < .4: b = min(n - 1, t + r.randint(0, 5))
        if rect == 'top': t = b = 0
        if rect in ('row', 'cell'): b = t
        if rect == 'cell': z = l
        o.append([t, b, l, z])
    return lines([n], x, y, [q], *o)
def s_mos(r): return mosaic(r, r.randint(1, 9), 20, d=r.choice((.1, .5, .9)))
N, Q = 100000, 40000
add('ioi24mosaic', '4\n1 0 1 0\n1 1 0 1\n2\n0 3 0 3\n2 3 0 2\n', [
    (5, lambda r: [mosaic(r, n, 10, d=d) for n, d in ((1, 0), (1, 1), (2, .5), (2, .5), (2, 0), (2, .3))]),
    (7, lambda r: [mosaic(r, 200, 200, d=d) for d in (.5, .1, .9)] + [mosaic(r, k, 200) for k in (3, 4, 5, 17)]),
    (7, lambda r: [mosaic(r, N, Q, d=d, rect='top') for d in (.5, .05)]),
    (10, lambda r: [mosaic(r, 5000, Q, d=d) for d in (.5, .1, .95)]),
    (8, lambda r: [mosaic(r, N, Q, 'zero'), mosaic(r, N - 1, Q, 'zero')]),
    (22, lambda r: [mosaic(r, N, Q, d=d, rect='cell') for d in (.5, .1, .9)]),
    (19, lambda r: [mosaic(r, N, Q, d=d, rect='row') for d in (.5, .1, .9)]),
    (22, lambda r: [mosaic(r, N, Q, d=d) for d in (.5, .05, .95)] + [mosaic(r, N - 1, Q)])], s_mos, 1)

def sphinx(r, n, kind, col):
    if kind == 'path': e = [[i, i + 1] for i in range(n - 1)]
    elif kind == 'full': e = [[i, j] for i in range(n) for j in range(i + 1, n)]
    elif kind == 'bip': h = max(1, n // 2); e = [[i, j] for i in range(h) for j in range(h, n)]
    else:
        q = list(range(n)); r.shuffle(q); S = {tuple(sorted((q[i], q[0 if kind == 'star' else r.randrange(i)]))) for i in range(1, n)}
        for _ in range({'dense': 12 * n, 'sparse': n}.get(kind, 0)): a, b = r.sample(range(n), 2); S.add((min(a, b), max(a, b)))
        e = [list(x) for x in S]; r.shuffle(e)
    if col == 'perm': c = r.sample(range(n), n)
    elif col == 'pairs': q = r.sample(range(n), n); c = [q[i // 2] for i in range(n)]
    else: c = [r.randrange(min(n, col)) for _ in range(n)] if col > 1 else [r.randrange(n)] * n
    return lines([n, len(e)], c, *e)
add('ioi24sphinx', '4 4\n2 0 0 0\n0 1\n1 2\n0 2\n0 3\n', [
    (3, lambda r: ['2 1\n%d %d\n0 1\n' % x for x in ((0, 0), (1, 1), (0, 1), (1, 0))]),
    (7, lambda r: [sphinx(r, 50, k, c) for k, c in (('tree', 2), ('dense', 4), ('star', 'perm'), ('bip', 'perm'), ('sparse', 3), ('full', 1))] + [sphinx(r, r.randint(3, 7), 'tree', 3) for _ in range(4)]),
    (33, lambda r: [sphinx(r, 250, 'path', c) for c in (1, 2, 3, 'pairs', 'perm', 63)]),
    (21, lambda r: [sphinx(r, 250, 'full', c) for c in (1, 2, 63, 'pairs', 'perm')]),
    (36, lambda r: [sphinx(r, 250, k, c) for k, c in (('tree', 2), ('tree', 'perm'), ('star', 'perm'), ('star', 2), ('dense', 3), ('dense', 'perm'), ('bip', 'perm'), ('bip', 5), ('sparse', 2), ('sparse', 63), ('dense', 1))])], None, 1)

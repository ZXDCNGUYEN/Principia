# Batch 9: the rest of Vietnam TST 2025 (same conventions as gens8).
import random
from gens import lines
from gens4 import reg
import gens4
G = {}
def add(key, *a): reg(key, *a); G[key] = gens4.G.pop(key)

add('tst25pow', '2\n', [
    (5, lambda r: ['1\n', '3\n', '4\n', '5\n']),
    (15, lambda r: [f'{n}\n' for n in (6, 9, 13, 23, 31, 47, 49, 50)]),
    (80, lambda r: [f'{n}\n' for n in (97, 128, 500, 1009, 4096, 9973, 16384, 19937, 19999, 20000)])], None, 0)

def maze(r, n, k):
    """Trees with degree at most 3. bin, tern: complete; twin: two equal halves joined by an edge."""
    if k == 'line': e = [(i, i + 1) for i in range(1, n)]
    elif k == 'bin': e = [(i // 2, i) for i in range(2, n + 1)]
    elif k == 'tern':
        e = []; q = [1]; d = {1: 3}
        for v in q:
            for _ in range(d[v]):
                if len(q) < n: c = len(q) + 1; e.append((v, c)); q.append(c); d[c] = 2
    elif k == 'twin':
        h = n // 2; x = maze(r, h, r.choice(('bin', 'rand'))); dg = [0] * (h + 1)
        for a, b in x: dg[a] += 1; dg[b] += 1
        o = r.choice([i for i in range(1, h + 1) if dg[i] < 3]); e = x + [(a + h, b + h) for a, b in x] + [(o, o + h)]
    else:
        dg = [0] * (n + 1); e = []; o = [1]
        for i in range(2, n + 1):
            while True:
                j = r.randrange(len(o)) if k == 'rand' else max(0, len(o) - 1 - int(r.expovariate(.3))); a = o[j]
                if dg[a] < 3: break
                o[j] = o[-1]; o.pop()
            e.append((a, i)); dg[a] += 1; dg[i] += 1; o.append(i)
    return e
def t_maze(r, n, k, lamp='r', start=None):
    e = maze(r, n, k); n = len(e) + 1; p = list(range(1, n + 1)); r.shuffle(p)
    e = [[p[a - 1], p[b - 1]][::r.choice((1, -1))] for a, b in e]; r.shuffle(e)
    s = {'0': '0' * n, '1': '1' * n}.get(lamp) or ''.join(r.choice('01') for _ in range(n))
    return lines(n, *e, [p[start - 1] if start else r.randint(1, n), r.randint(1, n)], s)
add('tst25maze', '4\n1 2\n2 3\n2 4\n3 1\n0110\n', [
    (10, lambda r: [t_maze(r, 1, 'line'), t_maze(r, 2, 'line', '0'), t_maze(r, 3, 'line', '1'), t_maze(r, 15, 'bin', '0'), t_maze(r, 16, 'twin', '1'), t_maze(r, 10, 'tern', '0'), t_maze(r, 18, 'rand'), t_maze(r, 18, 'line', '0'), t_maze(r, 14, 'twin', '0')]),
    (10, lambda r: [t_maze(r, 101, 'line', '0', 1), t_maze(r, 5000, 'line', '1', 1700), t_maze(r, 99999, 'line', '0'), t_maze(r, 100000, 'line', 'r')]),
    (80, lambda r: [t_maze(r, 65535, 'bin', '0', 65535), t_maze(r, 65535, 'bin', 'r', 40000), t_maze(r, 98302, 'tern', '0', 98302), t_maze(r, 98302, 'tern', '1', 60000), t_maze(r, 65534, 'twin', '0', 32000),
        t_maze(r, 100000, 'twin', 'r'), t_maze(r, 100000, 'rand', '0'), t_maze(r, 99999, 'mix', 'r'), t_maze(r, 2047, 'bin', '1', 2000)])], None, 0)

def chain(r, n, w):
    """A permutation whose graph is connected and has a diameter of about 2n/w."""
    q = sorted(range(n), key=lambda i: i + r.random() * w * r.choice((1, 2))); p = [0] * n
    for a, i in enumerate(q): p[i] = a + 1
    m = 0
    for i in range(n - 1):
        m = max(m, p[i])
        if m == i + 1: p[i], p[i + 1] = p[i + 1], p[i]; m = max(m, p[i])
    return p
def t_perm(r, n, q, p, kind='any', D=None):
    Q = []; D = min(n, D or n)
    for _ in range(q):
        a, b = sorted((r.randint(1, D), r.randint(1, D)))
        if kind == 'all': a, b = 1, n
        if kind == 'near': b = r.randint(1, min(n, 20)); a = r.randint(1, b) if r.random() < .5 else 1
        Q.append([r.randint(1, n), a, b])
    return lines([n, q], p, *Q)
def rnd(r, n): p = list(range(1, n + 1)); r.shuffle(p); return p
def cut(r, n, k):  # several connected parts
    p = []
    while len(p) < n: m = min(n - len(p), r.randint(1, max(1, 2 * n // k))); p += [x + len(p) for x in chain(r, m, r.choice((1, 2, 8)))]
    return p
add('tst25perm', lines([6, 2], [4, 1, 5, 3, 6, 2], [1, 1, 1], [2, 1, 2]), [
    (8, lambda r: [t_perm(r, 1, 3, [1]), t_perm(r, 300, 300, chain(r, 300, 1), 'any', 90), t_perm(r, 300, 300, rnd(r, 300), 'any', 4), t_perm(r, 299, 300, cut(r, 299, 5), 'any', 60)]),
    (18, lambda r: [t_perm(r, 5000, 5000, chain(r, 5000, 1), 'any', 1500), t_perm(r, 5000, 5000, chain(r, 5000, 7), 'any', 400), t_perm(r, 5000, 5000, cut(r, 5000, 6), 'any', 700)]),
    (26, lambda r: [t_perm(r, 50000, 50000, chain(r, 50000, 20), 'near'), t_perm(r, 50000, 50000, chain(r, 50000, 2), 'near'), t_perm(r, 50000, 50000, rnd(r, 50000), 'near')]),
    (22, lambda r: [t_perm(r, 100000, 100000, chain(r, 100000, 1), 'all'), t_perm(r, 50000, 50000, cut(r, 50000, 9), 'all'), t_perm(r, 50000, 50000, chain(r, 50000, 200), 'all')]),
    (26, lambda r: [t_perm(r, 100000, 100000, chain(r, 100000, 1), 'any', 60000), t_perm(r, 100000, 100000, chain(r, 100000, 3), 'any', 25000), t_perm(r, 50000, 50000, cut(r, 50000, 5), 'any', 9000), t_perm(r, 50000, 50000, chain(r, 50000, 300), 'any', 250)])],
    lambda r: t_perm(r, n := r.randint(1, 40), 12, r.choice((lambda: chain(r, n, r.choice((1, 2, 4))), lambda: rnd(r, n), lambda: cut(r, n, 3)))(), r.choice(('any', 'any', 'all', 'near'))), 0)

def points(r, kind):
    B = 1 << 27; x = lambda a: r.randrange(B) * 8 + a
    if kind == 'eight': q = [[x(0), x(0)] for _ in range(8)] + [[x(r.randrange(8)), x(r.randrange(8))] for _ in range(21)]
    elif kind == 'corner': q = [[x(a), x(b)] for a, b in ([(0, 0), (0, 1), (1, 0), (1, 1)] * 7 + [r.choice(((0, 0), (0, 1), (1, 0), (1, 1)))])]
    elif kind == 'small': q = [[r.randrange(3), r.randrange(3)] for _ in range(29)]
    else: q = [[x(r.randrange(8)), x(r.randrange(8))] for _ in range(29)]
    r.shuffle(q); return q
def t_point(r, T, kinds): return lines(T, *sum([points(r, kinds[i % len(kinds)]) for i in range(T)], []))
add('tst25point', lines(1, *[[8 * i, 8 * i] for i in range(8)], *[[i, 2 * i + 1] for i in range(21)]), [
    (20, lambda r: [t_point(r, 100, ('eight',)), t_point(r, 100, ('eight',))]),
    (80, lambda r: [t_point(r, 100, ('any',)), t_point(r, 100, ('any',)), t_point(r, 100, ('small', 'any')), t_point(r, 100, ('corner',)), t_point(r, 100, ('any', 'corner', 'eight', 'small'))])], None, 0)

def t_match(c): return lines(len(c), *[list(x) for x in c])
def trip(lo, hi): return [(n, l, q) for n in range(lo, hi + 1) for l in range(1, n + 1) for q in range(l, n + 1)]
def few(r, n): c = trip(n, n); r.shuffle(c); return t_match([(n, 1, n), (n, 1, 1), (n, n, n)] + c[:5])
add('tst25match', t_match([(4, 1, 4), (4, 2, 3)]), [
    (10, lambda r: [t_match(trip(4, 4))])] + [(10, lambda r, n=n: [few(r, n)] + ([t_match(trip(5, 5))] if n == 5 else [])) for n in range(5, 11)] + [
    (30, lambda r: [few(r, 11), few(r, 12), few(r, 13), t_match([(13, l, q) for l, q in ((1, 7), (6, 13), (4, 9), (7, 7), (2, 12), (1, 2))])])], None, 0)

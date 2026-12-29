# Batch 11: APIO 2026 (same conventions as gens8).
import random
from gens import lines
from gens4 import reg
import gens4
G = {}
def add(key, *a): reg(key, *a); G[key] = gens4.G.pop(key)
M9 = 10**9

def bike(r, n, shape, kind='any', big=M9, all_diff=False):
    """kind: any; one: a single station has bikes; few: most stations are already right; zero: many edges without flow; alt: surpluses and shortages alternate."""
    if kind == 'one': a = [0] * n; a[r.randrange(n)] = min(M9, big * n)
    else: a = [r.randint(0, big) for _ in range(n)]
    b = a[:]
    if kind == 'one':
        i = a.index(max(a)); left = a[i]; c = sorted(r.randint(1, left - 1) for _ in range(n - 2)) if n > 2 else []; c = [0] + c + [left]; v = [y - x for x, y in zip(c, c[1:])]
        o = [x for x in range(n) if x != i]; b = [0] * n
        for x, y in zip(o, v): b[x] = y
        if all_diff and 0 in v: return bike(r, n, shape, kind, big, all_diff)
        if not all_diff:
            for x in o:
                if r.random() < .7: b[i] += b[x]; b[x] = 0
            if a == b: y = o[0]; b[i] -= 1; b[y] += 1
    elif kind in ('zero', 'alt'):
        for i in range(0, n - 1, 2):
            if kind == 'alt' or r.random() < .6: t = min(r.randint(0, a[i]), M9 - b[i + 1]); b[i] -= t; b[i + 1] += t
    else:
        for _ in range(max(1, n if kind == 'any' else n // 20 + 1)): x, y = r.randrange(n), r.randrange(n); t = min(r.randint(0, b[x]), M9 - b[y]) if x != y else 0; b[x] -= t; b[y] += t
    if all_diff and kind != 'one':           # every station gives to or takes from a partner
        a = [r.randint(2, max(2, big // 2)) for _ in range(n)]; b = a[:]; o = list(range(n))
        if kind == 'any': r.shuffle(o)
        if n % 2: x, y, z = o[-3:] if n > 2 else o; b[x] -= 2; b[y] += 1; b[z] += 1; o = o[:-3]
        for x, y in zip(o[::2], o[1::2]):
            if r.random() < .5: x, y = y, x
            t = r.randint(1, b[x]); b[x] -= t; b[y] += t
    if a == b or max(b) > M9: return bike(r, n, shape, kind, big, all_diff)
    if shape == 'line': return [[n], a, b, *[[i, i + 1] for i in range(n - 1)]]
    f = {'rand': lambda i: r.randrange(i), 'deep': lambda i: max(0, i - 1 - r.randrange(3)), 'star': lambda i: 0 if r.random() < .9 else r.randrange(i), 'bin': lambda i: (i - 1) // 2}[shape]
    q = list(range(n)); r.shuffle(q); e = [[q[i], q[f(i)]][::r.choice((1, -1))] for i in range(1, n)]; r.shuffle(e)
    return [[n], [a[q.index(i)] for i in range(n)] if n < 50 else a, [b[q.index(i)] for i in range(n)] if n < 50 else b, *e]
def t_bike(c): return lines(len(c), *sum(c, []))
SH = ('rand', 'deep', 'star', 'bin')
add('apio26bike', '1\n4\n10 1 5 0\n10 0 3 3\n0 1\n1 2\n1 3\n', [
    (4, lambda r: [t_bike([bike(r, 50000, 'line', 'one', all_diff=True)]), t_bike([bike(r, r.randint(2, 40), 'line', 'one', 100, True) for _ in range(1500)])]),
    (11, lambda r: [t_bike([bike(r, r.randint(2, 7), 'line', k, 6, True) for _ in range(10)]) for k in ('any', 'zero', 'alt', 'any', 'one')]),
    (16, lambda r: [t_bike([bike(r, 50000, 'line', 'any', all_diff=True)]), t_bike([bike(r, 50000, 'line', 'alt', 3, True)]), t_bike([bike(r, r.randint(2, 30), 'line', r.choice(('any', 'alt')), 4, True) for _ in range(3000)])]),
    (9, lambda r: [t_bike([bike(r, 50000, 'rand', 'one')]), t_bike([bike(r, 25000, s, 'one') for s in ('deep', 'bin')]), t_bike([bike(r, r.randint(2, 40), r.choice(SH), 'one', 50) for _ in range(1500)])]),
    (24, lambda r: ['1\n5\n3 0 1 2 2\n2 2 1 3 0\n2 0\n2 4\n2 3\n2 1\n'] + [t_bike([bike(r, r.randint(2, 12), r.choice(SH + ('line',)), r.choice(('any', 'few', 'zero', 'alt')), r.choice((2, 5, M9))) for _ in range(40)]) for _ in range(4)] + [t_bike([bike(r, 250, s, k) for s, k in (('deep', 'any'), ('rand', 'zero'))])]),
    (15, lambda r: [t_bike([bike(r, 5000, 'rand', 'any')]), t_bike([bike(r, 5000, 'deep', 'few')]), t_bike([bike(r, r.randint(2, 40), r.choice(SH), r.choice(('any', 'few', 'zero')), 3) for _ in range(230)])]),
    (21, lambda r: [t_bike([bike(r, 50000, 'rand', 'any')]), t_bike([bike(r, 50000, 'deep', 'zero')]), t_bike([bike(r, 25000, 'deep', 'any'), bike(r, 25000, 'star', 'few')]), t_bike([bike(r, 50000, 'line', 'few')]), t_bike([bike(r, 2, 'line', 'any', 5) for _ in range(20000)])])], None, 0)

def net(r, n, B, shape, where):
    """A tree in which every vertex has degree 1 or at least B; at least 7 vertices."""
    n = max(n, 7, B + 1); e = [(0, i) for i in range(1, B + 1)]; deg = [B] + [1] * B; inner = [0]; leaf = list(range(1, B + 1))
    while len(deg) < n:
        m = len(deg)
        if n - m >= B - 1 and r.random() < {'bushy': .5, 'long': 1, 'rand': .93, 'star': .02}[shape]:
            i = len(leaf) - 1 if shape == 'long' and r.random() < .98 else r.randrange(len(leaf)); v = leaf.pop(i); k = B - 1; inner.append(v)
        else: v = r.choice(inner); k = 1
        for _ in range(k): e.append((v, len(deg))); leaf.append(len(deg)); deg[v] += 1; deg.append(1)
    n = len(deg); lv = [i for i in range(n) if deg[i] == 1]
    pool = {'any': range(n), 'leaf': lv, 'ends': lv[-6:] if r.random() < .5 else lv[:3] + lv[-3:], 'close': range(6), 'inner': inner}[where]
    if len(set(pool)) < 6: pool = range(n)
    p = r.sample(sorted(set(pool)), 6); q = list(range(n)); r.shuffle(q); r.shuffle(e)
    return [[n], *[sorted((q[a], q[b])) for a, b in e], sorted(q[x] for x in p)]
def line_net(r, n, p=None): return [[n], *[[i, i + 1] for i in range(n - 1)], sorted(p or r.sample(range(n), 6))]
def t_net(sub, B, c): return lines([sub, len(c), B], *sum(c, []))
W = ('any', 'leaf', 'ends', 'close', 'inner'); S4 = ('bushy', 'long', 'rand', 'star')
def nets(sub, B): return lambda r: [t_net(sub, B, [net(r, 80000, B, s, w)]) for s, w in (('rand', 'leaf'), ('long', 'ends'))] + [t_net(sub, B, [net(r, r.choice((7, 9, 12, 20, 40)), B, r.choice(S4), r.choice(W)) for _ in range(3500)]) for _ in range(2)] + [t_net(sub, B, [net(r, 1000, B, s, w) for s in S4 for w in W])]
add('apio26nav', '5 1 2\n9\n0 1\n0 2\n0 3\n2 4\n2 5\n2 6\n2 7\n7 8\n1 3 4 5 6 7\n', [
    (6, lambda r: [t_net(1, 2, [net(r, 7, 2, r.choice(S4), 'any') for _ in range(10000)])]),
    (14, lambda r: [t_net(2, 2, [line_net(r, 100000)]), t_net(2, 2, [line_net(r, 60000, [0, 1, 2, 59997, 59998, 59999])]), t_net(2, 2, [line_net(r, r.randint(7, 25)) for _ in range(5000)])]),
    (20, nets(3, 5)), (20, nets(4, 4)), (40, nets(5, 2))], None, 0)

def party(r, n, k, reveal=0, kind='any'):
    p = list(range(n)); r.shuffle(p); f = [i for i in range(n) for _ in range(n)]; q = list(range(n)); r.shuffle(q)
    if kind == 'any': r.shuffle(f)
    elif kind == 'blocks': f = sum([r.sample(range(n), n) for _ in range(n)], [])
    elif kind == 'sorted': f = [q[x] for x in f]
    elif kind == 'near': f = [q[x] for x in sorted(f, key=lambda x: x + r.random() * 3)]
    elif kind == 'round': f = q * n
    elif kind == 'heavy':                   # the first bags use only two or three flavours
        c = [n] * n; h = q[:r.choice((2, 3))]; f = []
        while len(f) <= n + 3 and any(c[x] for x in h): x = r.choice([x for x in h if c[x]]); l = r.randint(1, c[x]); f += [x] * l; c[x] -= l
        o = [x for x in range(n) for _ in range(c[x])]; r.shuffle(o); f += o
    return [[n, k, reveal], p, f]
KD = ('any', 'blocks', 'sorted', 'near', 'round', 'heavy')
def games(r, K, reveal=0, kinds=KD, lo=2):
    ks = lambda n: n if K == 'n' else K; out = []
    for size, cnt in ((30, 1), (15, 8), (8, 50), (4, 400), (3, 400)):
        if size < lo: continue
        for part in range(3 if size == 30 else 1): out.append(lines(cnt, *sum([party(r, size if size > 8 else r.randint(max(lo, size - 2), size), 0, reveal, r.choice(kinds)) for _ in range(cnt)], [])))
    for i, t in enumerate(out):              # K depends on N
        l = t.split('\n')
        for j in range(1, len(l) - 1, 3): n, _, z = l[j].split(); l[j] = f'{n} {ks(int(n))} {z}'
        out[i] = '\n'.join(l)
    return out
add('apio26party', '1\n2 2 0\n1 0\n1 0 0 1\n', [
    (8, lambda r: [lines(400, *sum([party(r, 2, 1, 0, r.choice(KD)) for _ in range(400)], []))]), (7, lambda r: games(r, 1, 1)), (14, lambda r: games(r, 1, 0, ('blocks', 'blocks', 'round'))),
    (18, lambda r: games(r, 'n')), (21, lambda r: games(r, 3, lo=3)), (32, lambda r: games(r, 1))], None, 0)

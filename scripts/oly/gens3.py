# Test generators for batch 3. The first test is the sample printed in the original task.
import random
from gens import lines
from gens2 import rc
G = {}
def grid(rng, n, lo, hi): return [rc(rng, lo, hi, n) for _ in range(n)]
def perm(rng, n): p = list(range(1, n + 1)); rng.shuffle(p); return p
def tree(rng, n, deep=False): return [[rng.randint(max(1, i - 3) if deep else 1, i - 1), i] for i in range(2, n + 1)]

def t_loan(r, N):
    while True:
        k, m = r.randint(1, max(1, int(N ** r.random()))), r.randint(1, max(1, int(N ** r.random())))
        if k * m < N: return lines([N, k, m])
G['loan'] = (lambda r: [lines([10, 3, 3])] + [t_loan(r, N) for N in (2, 50, 1000, 10**6, 10**9, 10**12, 10**12, 10**12 - 7, 999999999989, 10**12)] + [lines([10**12, 10**12 - 1, 1]), lines([10**12, 1, 1])], lambda r: t_loan(r, r.randint(2, 60)))
def t_worm(r, n, m, C):
    e = [x + [r.randint(1, C)] for x in tree(r, n)]
    while len(e) < m:
        a, b = r.randint(1, n), r.randint(1, n)
        if a != b: e.append([a, b, r.randint(1, C)])
    r.shuffle(e); return lines([n, len(e)], perm(r, n), *e)
G['wormsort'] = (lambda r: [lines([4, 4], [3, 2, 1, 4], [1, 2, 9], [1, 3, 7], [2, 3, 10], [2, 4, 3]), lines([4, 1], [1, 2, 3, 4], [4, 2, 13])] + [t_worm(r, n, m, C) for n, m, C in ((2, 1, 5), (10, 15, 20), (1000, 1000, 10**9), (15000, 15000, 10**9), (3000, 20000, 10**9), (15000, 20000, 100))], lambda r: t_worm(r, r.randint(2, 7), r.randint(1, 10), 9))
def t_ber(r, n, k, C): return lines([n, k], rc(r, 1, C, n))
G['berries'] = (lambda r: [lines([5, 4], [3, 6, 8, 4, 2])] + [t_ber(r, n, k, C) for n, k, C in ((1, 2, 10), (3, 10, 1000), (1000, 1000, 1000), (1000, 2, 1000), (500, 1000, 1000), (10, 1000, 1000), (900, 700, 50), (1000, 1000, 1))], lambda r: t_ber(r, r.randint(1, 3), r.choice((2, 4)), 6))
def t_sw(r, n, m, k): return lines([n, m, k], *[sorted(r.sample(range(1, n + 1), 2)) for _ in range(m)])
G['swapity'] = (lambda r: [lines([7, 2, 2], [2, 5], [3, 7])] + [t_sw(r, *a) for a in ((100, 10, 100), (2, 1, 10**9), (1000, 50, 1000), (15000, 100, 10**9), (15000, 100, 999999937), (15000, 3, 123456789))], lambda r: t_sw(r, r.randint(2, 8), r.randint(1, 4), r.randint(1, 30)))
def t_tri(r, n, C):
    s = set()
    while len(s) < n: s.add((r.randint(-C, C), r.randint(-C, C)))
    s = list(s); r.shuffle(s); return lines(n, *[list(x) for x in s])
G['trisum'] = (lambda r: [lines(4, [0, 0], [0, 1], [1, 0], [1, 2])] + [t_tri(r, n, C) for n, C in ((3, 1), (200, 20), (5000, 60), (15000, 100), (15000, 10000), (15000, 90))], lambda r: t_tri(r, r.randint(3, 9), 2))
def t_clock(r, n, deep=False, fit=None):
    e = tree(r, n, deep); a = rc(r, 1, 12, n)
    if fit is not None:
        d = [0] * (n + 1)
        for x, y in e: d[y] = 1 - d[x]
        s = sum(a[i] * (1 - 2 * d[i + 1]) for i in range(1, n)); a[0] = (fit - s) % 12 or 12
    return lines(n, a, *e)
G['clocktree'] = (lambda r: [lines(4, [11, 10, 11, 11], [1, 2], [2, 3], [2, 4])] + [t_clock(r, n, d, f) for n, d, f in ((2, 0, 0), (10, 0, 1), (100, 0, 11), (2500, 1, 0), (2500, 0, 1), (2500, 1, 11), (2500, 0, 5), (2400, 1, 1))], lambda r: t_clock(r, r.randint(2, 4), False, r.choice((None, 0, 1, 11))))
G['spacedout'] = (lambda r: [lines(4, [3, 3, 1, 1], [1, 1, 3, 1], [3, 3, 1, 1], [1, 1, 3, 3])] + [lines(n, *grid(r, n, 0, C)) for n, C in ((2, 5), (4, 1000), (10, 1000), (100, 1000), (200, 1000), (199, 3))], lambda r: (lambda n: lines(n, *grid(r, n, 0, 9)))(r.randint(2, 4)))
def t_dance(r, n, k, w=None):
    out = []
    for _ in range(k):
        a = r.randint(1, n - 1); b = r.randint(a + 1, min(n, a + (w or n))); out.append([a, b])
    return lines([n, k], *out)
G['dance'] = (lambda r: [lines([5, 4], [1, 3], [1, 2], [2, 3], [2, 4])] + [t_dance(r, *a) for a in ((2, 1), (100, 200), (2000, 4000, 3), (20000, 15000), (15000, 20000, 2), (15000, 15000))], lambda r: t_dance(r, r.randint(2, 7), r.randint(1, 8)))
def t_notime(r, n, q, C):
    s = ''.join(chr(65 + r.randrange(C)) for _ in range(n)); return lines([n, q], s, *[sorted((r.randint(1, n), r.randint(1, n))) for _ in range(q)])
G['notime'] = (lambda r: [lines([8, 2], 'ABBAABCB', [3, 6], [1, 4])] + [t_notime(r, *a) for a in ((1, 1, 3), (100, 100, 26), (5000, 5000, 5), (25000, 15000, 26), (25000, 15000, 2), (25000, 15000, 8))], lambda r: t_notime(r, r.randint(1, 12), 3, 4))
def t_comfy(r, n, C, dense=False):
    if dense: s = [(x, y) for x in range(C + 1) for y in range(C + 1)]; r.shuffle(s); s = s[:n]
    else:
        s = set()
        while len(s) < n: s.add((r.randint(0, C), r.randint(0, C)))
        s = list(s); r.shuffle(s)
    return lines(n, *[list(x) for x in s])
G['comfy'] = (lambda r: [lines(9, [0, 1], [1, 0], [1, 1], [1, 2], [2, 1], [2, 2], [3, 1], [3, 2], [4, 1])] + [t_comfy(r, *a) for a in ((1, 0, True), (4, 1, True), (400, 30), (5000, 80), (15000, 173, True), (15000, 300), (15000, 1000))], lambda r: t_comfy(r, r.randint(1, 10), 3))
def t_year(r, n, k, C): return lines([n, k], *r.sample([x for x in range(1, C + 1) if x % 12] if C < 10**5 else range(1, C + 1), n))
G['yearcow'] = (lambda r: [lines([5, 3], 101, 85, 100, 46, 95)] + [t_year(r, *a) for a in ((1, 1, 100), (10, 3, 1000), (1000, 50, 90000), (15000, 100, 10**9), (15000, 1, 10**9), (15000, 15000, 10**9), (15000, 12000, 10**6))], lambda r: (lambda n: t_year(r, n, r.randint(1, n), 140))(r.randint(1, 7)))
def t_green(r, n, vals): return lines(n, *[[r.choice(vals) for _ in range(n)] for _ in range(n)])
G['green'] = (lambda r: [lines(3, [57, 120, 87], [200, 100, 150], [2, 141, 135])] + [t_green(r, n, v) for n, v in ((1, [100]), (20, [99, 100, 101, 150]), (100, list(range(90, 200))), (250, [100] * 3 + [101] * 200 + [99]), (250, [100]), (250, list(range(100, 201))), (250, [1] + [100, 180] * 30))], lambda r: t_green(r, r.randint(1, 5), [90, 100, 100, 101, 120, 150]))
def t_soul(r, n, C): return lines(n, *[[r.randint(1, max(1, int(C ** r.uniform(0.3, 1)))), r.randint(1, max(1, int(C ** r.uniform(0.3, 1))))] for _ in range(n)])
G['soulmates'] = (lambda r: [lines(6, [31, 13], [12, 8], [25, 6], [10, 24], [1, 1], [997, 120])] + [t_soul(r, 10, C) for C in (10, 1000, 10**5, 10**9, 10**12, 10**15, 10**18, 10**18)] + [lines(3, [10**18, 10**18], [1, 10**18], [10**18, 1])], lambda r: t_soul(r, 5, 200))
G['frisbee'] = (lambda r: [lines(7, [4, 3, 1, 2, 5, 6, 7])] + [lines(n, perm(r, n)) for n in (1, 2, 10, 1000, 5000, 30000, 30000)] + [lines(30000, list(range(30000, 0, -1)))], lambda r: (lambda n: lines(n, perm(r, n)))(r.randint(1, 9)))
def t_veg3(r, n, w=(1, 1, 1)): return lines(n, ''.join(r.choices('RGY', w, k=n)))
def t_veg3x(r, a, b, c): s = list('R' * a + 'G' * b + 'Y' * c); r.shuffle(s); return lines(len(s), ''.join(s))
G['veg3'] = (lambda r: [lines(5, 'RRGYY'), lines(6, 'RRRRRG'), lines(20, 'YYGYYYGGGGRGYYGRGRYG')] + [t_veg3(r, n) for n in (1, 15, 60, 400, 399)] + [t_veg3x(r, 200, 200, 0), t_veg3x(r, 200, 100, 100), t_veg3x(r, 30, 180, 190), lines(400, 'R' * 134 + 'G' * 133 + 'Y' * 133)], lambda r: t_veg3(r, r.randint(1, 8)))
def t_st(r, n, L, T): return lines([n, L], sorted(r.sample(range(1, L), n)), rc(r, 0, T, n))
G['stamps3'] = (lambda r: [lines([6, 25], [3, 4, 7, 17, 21, 23], [11, 7, 17, 10, 8, 10])] + [t_st(r, *a) for a in ((1, 2, 3), (12, 200, 200), (15, 10**9, 10**9), (100, 200, 200), (200, 10**9, 10**9), (200, 10**8, 10**9), (200, 300, 600), (199, 10**9, 10**8))], lambda r: t_st(r, r.randint(1, 9), 25, 30))
def t_snow(r, n, q, C, W):
    x = set()
    while len(x) < n: x.add(r.randint(-C, C))
    return lines([n, q], sorted(x), *rc(r, -W, W, q))
G['snowball'] = (lambda r: [lines([4, 3], [-2, 3, 5, 8], 2, -4, 7)] + [t_snow(r, *a) for a in ((1, 4, 10**12, 10**9), (10, 10, 100, 20), (2000, 2000, 10**6, 10**4), (15000, 15000, 10**12, 10**6), (15000, 15000, 10**12, 10**12), (15000, 15000, 10**8, 100))], lambda r: t_snow(r, r.randint(1, 6), r.randint(1, 5), 12, 9))
def t_cast(r, n, q, C, pw=False):
    a = [min(C, (1 << r.randint(0, C.bit_length() - 1)) * r.choice((1, 1, 3, 5))) if pw else r.randint(1, C) for _ in range(n)]; t = sum(x & -x for x in a)
    return lines(n, *a, q, *sorted(rc(r, 1, min(t, 10**15), q)))
G['castella'] = (lambda r: [lines(4, 14, 9, 8, 12, 6, 2, 3, 5, 7, 11, 13), lines(13, 1, 4, 1, 4, 2, 1, 3, 5, 6, 2, 3, 7, 3, 8, 2, 10, 11, 13, 15, 17, 18, 20)] + [t_cast(r, *a) for a in ((1, 1, 1), (20, 20, 8), (1000, 1000, 10**9), (15000, 15000, 10**9), (15000, 15000, 10**9, True))], lambda r: t_cast(r, r.randint(1, 5), 4, 24))
def t_self(r, n, m, A, Bm, same=False): a = rc(r, 1, A, n); return lines([n, m], a, a if same else rc(r, 1, Bm, n))
G['selfstudy'] = (lambda r: [lines([3, 3], [19, 4, 5], [2, 6, 2])] + [t_self(r, *a) for a in ((1, 1, 10, 10), (100, 1, 1000, 1000), (1000, 30, 10**9, 10**9, True), (15000, 10**9, 10**9, 10**9), (15000, 10**9, 10**9, 10), (15000, 10**9, 10**9, 10**9, True), (15000, 7, 100, 10**9))], lambda r: (lambda nm: t_self(r, nm[0], nm[1], 12, 12))(r.choice(((1, 1), (1, 4), (2, 1), (2, 2), (2, 3), (3, 1), (3, 2)))))
G['stones2'] = (lambda r: [lines(6, 1, 2, 1, 2, 3, 2)] + [lines(n, *rc(r, 1, C, n)) for n, C in ((1, 1), (10, 5), (2000, 2000), (15000, 2), (20000, 10**9), (20000, 20000), (20000, 200000))], lambda r: (lambda n: lines(n, *rc(r, 1, r.randint(1, 8), n)))(r.randint(1, 10)))
def t_room(r, n, T, A): return lines([n, T], rc(r, 1, A, n))
G['roomtemp'] = (lambda r: [lines([2, 4], [19, 24]), lines([3, 1], [21, 19, 23]), lines([6, 8], [24, 22, 21, 25, 29, 17])] + [t_room(r, *a) for a in ((2, 10**9, 10**9), (3000, 2, 10**9), (10, 3000, 10**9), (30000, 10**9, 10**9), (30000, 999999937, 10**9), (50, 10**8, 10**9))], lambda r: t_room(r, r.randint(2, 5), r.randint(1, 15), 40))
def t_disp(r, n, M, chain=False, C=None): return lines([n, M], *[[0 if i == 1 else r.randint(max(1, i - 2) if chain else 1, i - 1), r.randint(1, min(M, C or M)), r.randint(1, 10**9 if n > 50 else 9)] for i in range(1, n + 1)])
G['dispatch'] = (lambda r: [lines([5, 4], [0, 3, 3], [1, 3, 5], [2, 2, 2], [1, 2, 4], [2, 3, 1])] + [t_disp(r, *a) for a in ((1, 1), (3000, 10**9, False, 10**6), (15000, 10**9), (15000, 10**9, True, 10**6), (15000, 10**9, True, 10**5), (15000, 10**6, False, 1000))], lambda r: t_disp(r, r.randint(1, 8), r.randint(1, 15)))
def t_split(r, n, k, C, z=0.0): return lines([n, k], [0 if r.random() < z else r.randint(0, C) for _ in range(n)])
G['splitseq'] = (lambda r: [lines([7, 3], [4, 1, 3, 4, 0, 2, 3])] + [t_split(r, *a) for a in ((2, 1, 10), (10, 9, 10**4), (50, 20, 10**4), (1000, 200, 10**4), (20000, 200, 10**4), (20000, 150, 10**4, 0.7), (20000, 200, 0), (20000, 1, 10**4))], lambda r: (lambda n: t_split(r, n, r.randint(1, n - 1), 5, 0.3))(r.randint(2, 9)))
def t_sculp(r, n, a, b, C): return lines([n, a, b], rc(r, 0, C, n))
G['sculptures'] = (lambda r: [lines([6, 1, 3], [8, 1, 2, 1, 5, 4])] + [t_sculp(r, *a) for a in ((1, 1, 1, 10), (20, 5, 9, 10**9), (50, 3, 20, 10), (100, 1, 40, 20), (100, 30, 70, 10**9), (100, 7, 9, 10**9), (2000, 1, 900, 10**9), (2000, 1, 5, 10**9), (1500, 1, 1500, 100))], lambda r: (lambda n: (lambda ab: t_sculp(r, n, ab[0], ab[1], r.choice((3, 20, 100))))(sorted((r.randint(1, n), r.randint(1, n)))))(r.randint(1, 9)))
def t_riv(r, n, k, W, deep=False):
    lab = perm(r, n); p = {0: 0}; rows = {}
    for i in range(1, n + 1): rows[lab[i - 1]] = [r.randint(0, W), 0 if i == 1 else ([0] + lab)[r.randint(max(0, i - 3) if deep else 0, i - 1)], r.randint(1, W)]
    return lines([n, k], *[rows[i] for i in range(1, n + 1)])
G['rivers'] = (lambda r: [lines([4, 2], [1, 0, 1], [1, 1, 10], [10, 2, 5], [1, 2, 3])] + [t_riv(r, *a) for a in ((2, 1, 10), (20, 5, 100), (100, 50, 400), (100, 10, 400, True), (100, 1, 400, True), (100, 50, 400, True), (99, 25, 1000))], lambda r: (lambda n: t_riv(r, n, r.randint(1, n), 9, r.random() < .5))(r.randint(2, 8)))
def t_sails(r, n, H):
    out = []
    for _ in range(n): h = r.randint(1, H); out.append([h, r.randint(1, h)])
    return lines(n, *out)
G['sails'] = (lambda r: [lines(6, [3, 2], [5, 3], [4, 1], [2, 1], [4, 3], [3, 2])] + [t_sails(r, n, H) for n, H in ((2, 1), (10, 10), (1000, 1000), (15000, 100000), (15000, 100), (15000, 3000), (5, 100000))], lambda r: t_sails(r, r.randint(2, 5), 5))
def t_mecho(r, n, S, pt, hives):
    while True:
        g = [['T' if r.random() < pt else 'G' for _ in range(n)] for _ in range(n)]
        cells = r.sample([(i, j) for i in range(n) for j in range(n)], 2 + hives); M, D = cells[0], cells[1]
        g[M[0]][M[1]] = 'M'; g[D[0]][D[1]] = 'D'
        for a, b in cells[2:]: g[a][b] = 'H'
        seen = {M}; st = [M]; home = hive = False
        while st:
            x, y = st.pop()
            for u, v in ((x+1, y), (x-1, y), (x, y+1), (x, y-1)):
                if 0 <= u < n and 0 <= v < n and (u, v) not in seen:
                    c = g[u][v]
                    if c == 'D': home = True
                    elif c == 'H': hive = True
                    elif c == 'G': seen.add((u, v)); st.append((u, v))
        if home and hive: return lines([n, S], *[''.join(x) for x in g])
_m = ['TTTTTTT', 'TGGGGGT', 'TGGGGGT', 'MGGGGGD', 'TGGGGGT', 'TGGGGGT']
G['mecho'] = (lambda r: [lines([7, 3], *_m, 'THHHHHT'), lines([7, 3], *_m, 'TGHHGGT')] + [t_mecho(r, *a) for a in ((10, 2, .2, 1), (60, 3, .25, 1), (200, 1000, .3, 1), (200, 2, .1, 1), (250, 1, .3, 1), (250, 7, .33, 2), (250, 3, .2, 40))], lambda r: t_mecho(r, r.randint(2, 6), r.randint(1, 3), .25, 1))

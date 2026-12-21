# Test generators for batch 2 of the olympiad archive. First test of each problem is the official sample (or our own when noted).
from gens import G, lines

def rc(rng, lo, hi, n): return [rng.randint(lo, hi) for _ in range(n)]

# USACO 2016 Dec Silver · Moocast
def t_moocast(rng, n, C=25000):
    return lines(n, *[[rng.randint(0, C), rng.randint(0, C), rng.randint(1, max(1, C // 8))] for _ in range(n)])
G['moocast'] = (lambda r: [lines(4, [1, 3, 5], [5, 4, 3], [7, 2, 1], [6, 1, 1])] + [t_moocast(r, n, C) for n, C in ((1, 10), (5, 20), (30, 100), (100, 1000), (200, 25000), (200, 3000), (200, 500))],
                lambda r: t_moocast(r, r.randint(1, 9), 20))

# USACO 2018 Jan Silver · Lifeguards
def t_life(rng, n, T):
    out = [n]
    for _ in range(n):
        a = rng.randint(0, T - 1); b = rng.randint(a + 1, min(T, a + 1 + rng.randint(1, max(1, T // 3)))); out.append([a, b])
    return lines(*out)
G['lifeguards'] = (lambda r: [lines(3, [5, 9], [1, 4], [3, 7])] + [t_life(r, n, T) for n, T in ((1, 10), (2, 10), (10, 50), (1000, 10**5), (30000, 10**9), (30000, 10**6))],
                   lambda r: t_life(r, r.randint(1, 7), 20))

# USACO 2018 Jan Silver · Rental Service
def t_rent(rng, n, m, R, C=10**6):
    return lines([n, m, R], *rc(rng, 1, C, n), *[[rng.randint(1, C), rng.randint(1, C)] for _ in range(m)], *rc(rng, 1, C, R))
G['rental'] = (lambda r: [lines([5, 3, 4], 6, 2, 4, 7, 1, [10, 25], [2, 10], [15, 15], 250, 80, 100, 40)] +
               [t_rent(r, n, m, R, C) for n, m, R, C in ((1, 1, 1, 10), (10, 5, 3, 100), (1000, 1000, 1000, 10**4), (30000, 30000, 30000, 10**6), (30000, 10, 30000, 10**6), (30000, 30000, 5, 10**6))],
               lambda r: t_rent(r, r.randint(1, 8), r.randint(1, 4), r.randint(1, 8), 30))

# USACO 2018 Dec Silver · Convention
def t_conv(rng, n, T):
    m = rng.randint(1, n); c = (n + m - 1) // m + rng.randint(0, 2)
    return lines([n, m, c], rc(rng, 0, T, n))
G['convention'] = (lambda r: [lines([6, 3, 2], [1, 1, 10, 14, 4, 3])] + [t_conv(r, n, T) for n, T in ((1, 10), (10, 100), (1000, 10**4), (30000, 10**9), (30000, 1000))],
                   lambda r: t_conv(r, r.randint(1, 9), 30))

# USACO 2016 Jan Silver · Subsequences Summing to Sevens
def t_sev(rng, n, C=10**6): return lines(n, *rc(rng, 0, C, n))
G['sevens'] = (lambda r: [lines(7, 3, 5, 1, 6, 2, 14, 10)] + [t_sev(r, n) for n in (1, 2, 50, 1000, 50000, 50000)] + [lines(3, 1, 1, 1)],
               lambda r: t_sev(r, r.randint(1, 14), 20))

# USACO 2016 Jan Silver · Angry Cows
def t_angry(rng, n, C):
    return lines([n, rng.randint(1, max(1, n // 3))], rc(rng, 0, C, n))
G['angry'] = (lambda r: [lines([7, 2], [20, 25, 18, 8, 10, 3, 1])] + [t_angry(r, n, C) for n, C in ((1, 10), (10, 100), (1000, 10**5), (50000, 10**9), (50000, 10**6))],
              lambda r: t_angry(r, r.randint(1, 9), 40))

# USACO 2015 Dec Silver · Breed Counting
def t_breed(rng, n, q):
    out = [[n, q]] + rc(rng, 1, 3, n)
    for _ in range(q):
        a = rng.randint(1, n); b = rng.randint(a, n); out.append([a, b])
    return lines(*out)
G['breedcount'] = (lambda r: [lines([6, 3], 2, 1, 1, 3, 2, 1, [1, 6], [3, 3], [2, 4])] + [t_breed(r, n, q) for n, q in ((1, 1), (10, 10), (1000, 1000), (30000, 30000))],
                   lambda r: t_breed(r, r.randint(1, 10), r.randint(1, 6)))

# USACO 2017 Feb Silver · Why Did the Cow Cross the Road (chickens help cows)
def t_help(rng, c, n, T):
    out = [[c, n]] + rc(rng, 0, T, c)
    for _ in range(n):
        a = rng.randint(0, T); out.append([a, rng.randint(a, min(T, a + rng.randint(0, max(1, T // 4))))])
    return lines(*out)
G['helpcross'] = (lambda r: [lines([5, 4], 7, 8, 6, 2, 9, [2, 5], [4, 9], [0, 3], [8, 13])] + [t_help(r, c, n, T) for c, n, T in ((1, 1, 5), (10, 10, 30), (1000, 1000, 10**4), (20000, 20000, 10**9), (20000, 20000, 10**5))],
                  lambda r: t_help(r, r.randint(1, 7), r.randint(1, 7), 20))

# USACO 2019 Jan Silver · Icy Perimeter
def t_icy(rng, n, p=0.5):
    return lines(n, *[''.join('#' if rng.random() < p else '.' for _ in range(n)) for _ in range(n)])
G['icyperim'] = (lambda r: [lines(6, '##....', '....#.', '.#..#.', '.#####', '...###', '....##')] + [t_icy(r, n, p) for n, p in ((1, 1.0), (5, 0.5), (50, 0.45), (300, 0.55), (500, 0.5), (500, 0.6))],
                 lambda r: t_icy(r, r.randint(1, 6), r.random()))

# USACO 2018 Open Silver · Out of Sorts
def t_oos(rng, n, C): return lines(n, *rc(rng, 0, C, n))
G['outofsorts'] = (lambda r: [lines(5, 1, 5, 3, 8, 2)] + [t_oos(r, n, C) for n, C in ((1, 5), (10, 3), (1000, 10**9), (30000, 10**9), (30000, 10))],
                   lambda r: t_oos(r, r.randint(1, 10), 6))

# IOI 1999 · Little Shop of Flowers
def t_flow(rng, F, V): return lines([F, V], *[rc(rng, -50, 50, V) for _ in range(F)])
G['flowers'] = (lambda r: [lines([3, 5], [7, 23, -5, -24, 16], [5, 21, -4, 10, 23], [-21, 5, -4, -20, 20])] + [t_flow(r, F, V) for F, V in ((1, 1), (2, 5), (10, 30), (50, 100), (100, 100), (60, 100))],
                lambda r: (lambda F: t_flow(r, F, r.randint(F, 7)))(r.randint(1, 5)))

# IOI 1998 · Polygon
def t_poly(rng, n, V=3, xmax=12):
    xs = set(rng.sample(range(n), min(n, rng.randint(0, xmax))))
    return lines(n, [x for i in range(n) for x in ('x' if i in xs else 't', rng.randint(-V, V))])
G['polygon'] = (lambda r: [lines(4, ['t', -7, 't', 4, 'x', 2, 'x', 5])] + [t_poly(r, n, V, x) for n, V, x in ((3, 5, 2), (6, 9, 4), (15, 9, 8), (30, 4, 12), (50, 3, 14), (50, 4, 12))],
                lambda r: t_poly(r, r.randint(3, 6), 5, 6))

# IOI 2000 · Post Office
def t_post(rng, V, P, C=10000): return lines([V, P], sorted(rng.sample(range(1, C + 1), V)))
G['postoffice'] = (lambda r: [lines([10, 5], [1, 2, 3, 6, 7, 9, 11, 22, 44, 50])] + [t_post(r, V, P) for V, P in ((1, 1), (5, 2), (50, 7), (300, 30), (300, 1), (300, 15))],
                   lambda r: (lambda V: t_post(r, V, r.randint(1, V), 60))(r.randint(1, 9)))

# IOI 2003 · Trail Maintenance
def t_trail(rng, n, w, C=10000):
    return lines([n, w], *[[a, b, rng.randint(1, C)] for a, b in ((rng.randint(1, n), rng.randint(1, n)) for _ in range(w))])
G['trail'] = (lambda r: [lines([4, 6], [1, 2, 10], [1, 3, 8], [3, 2, 3], [1, 4, 3], [1, 3, 6], [2, 1, 2])] + [t_trail(r, n, w) for n, w in ((2, 3), (10, 40), (50, 500), (200, 6000), (200, 2000))],
              lambda r: t_trail(r, r.randint(2, 6), r.randint(1, 12), 20))

# IOI 2004 · Phidias
def t_phid(rng, W, H, n):
    return lines([W, H], n, *[[rng.randint(1, W), rng.randint(1, H)] for _ in range(n)])
G['phidias'] = (lambda r: [lines([21, 11], 4, [10, 4], [6, 2], [7, 5], [15, 10])] + [t_phid(r, W, H, n) for W, H, n in ((1, 1, 1), (10, 10, 3), (50, 70, 20), (300, 300, 200), (300, 250, 30), (299, 300, 5))],
                lambda r: t_phid(r, r.randint(1, 8), r.randint(1, 8), r.randint(1, 4)))

# IOI 2006 · Deciphering the Mayan Writing
def t_mayan(rng, g, s, alpha):
    W = ''.join(rng.choice(alpha) for _ in range(g)); T = list(''.join(rng.choice(alpha) for _ in range(s)))
    for _ in range(max(1, s // (4 * g))):   # plant some permutations of W
        i = rng.randint(0, s - g); w = list(W); rng.shuffle(w); T[i:i + g] = w
    return lines([g, s], W, ''.join(T))
G['mayan'] = (lambda r: [lines([4, 11], 'cAda', 'AbrAcadAbRa')] + [t_mayan(r, g, s, a) for g, s, a in ((1, 1, 'a'), (3, 20, 'ab'), (10, 1000, 'abcAB'), (100, 100000, 'abcdefgABCDEFG'), (3000, 300000, 'abAB'), (5, 300000, 'aB'))],
              lambda r: (lambda g: t_mayan(r, g, r.randint(g, 18), 'abA'))(r.randint(1, 4)))

# IOI 2009 · Garage
def t_garage(rng, n, m):
    out = [[n, m]] + rc(rng, 1, 100, n) + rc(rng, 1, 10000, m)
    order = list(range(1, m + 1)); rng.shuffle(order); inside, waiting, ev, nxt = [], 0, [], 0
    present = []
    while nxt < m or present:
        if nxt < m and (not present or rng.random() < 0.55):
            ev.append(order[nxt]); present.append(order[nxt]); nxt += 1
        else:
            c = present.pop(rng.randrange(len(present))); ev.append(-c)
    return lines(*out, *ev)
G['garage'] = (lambda r: [lines([3, 4], 2, 3, 5, 200, 100, 300, 800, 3, 2, -3, 1, 4, -4, -2, -1)] + [t_garage(r, n, m) for n, m in ((1, 1), (2, 5), (5, 30), (50, 1000), (100, 2000), (3, 2000))],
               None)

# IOI 2015 · Boxes with Souvenirs
def t_box(rng, n, k, L): return lines([n, k, L], sorted(rc(rng, 0, L - 1, n)))
G['boxes'] = (lambda r: [lines([3, 2, 8], [1, 2, 5])] + [t_box(r, n, k, L) for n, k, L in ((1, 1, 1), (10, 3, 20), (1000, 10, 10**6), (60000, 1, 10**9), (60000, 60000, 10**9), (60000, 700, 10**9), (60000, 50, 1000))],
              lambda r: (lambda n: t_box(r, n, r.randint(1, n), r.randint(1, 30)))(r.randint(1, 9)))

# JOI 2021 Final · Growing Vegetables is Fun 4
def t_veg(rng, n, C): return lines(n, rc(rng, 1, C, n))
G['veg4'] = (lambda r: [lines(5, [3, 2, 2, 3, 1])] + [t_veg(r, n, C) for n, C in ((1, 5), (2, 3), (100, 10), (1000, 10**9), (60000, 10**9), (60000, 5))],
             lambda r: t_veg(r, r.randint(1, 5), 4))

# JOI 2020 Final · Just Long Neckties (our own sample)
def t_neck(rng, n, C): return lines(n, rc(rng, 1, C, n + 1), rc(rng, 1, C, n))
G['neckties'] = (lambda r: [lines(3, [4, 3, 7, 6], [2, 6, 4])] + [t_neck(r, n, C) for n, C in ((1, 10), (5, 10), (1000, 10**9), (50000, 10**9), (50000, 100))],
                 lambda r: t_neck(r, r.randint(1, 6), 15))

# VOI 2016 · SEQ198
def t_198(rng, n, C): return lines(n, rc(rng, -C, C, n))
G['seq198'] = (lambda r: [lines(6, [1, 2, 10, 11, 19, 20])] + [t_198(r, n, C) for n, C in ((1, 5), (10, 10), (100, 30), (2000, 50), (2000, 10**9), (2000, 300))],
               lambda r: t_198(r, r.randint(1, 12), 12))

# VOI 2008 · Trò chơi với dãy số (SEQGAME)
def t_sg(rng, n, C): return lines(n, rc(rng, -C, C, n), rc(rng, -C, C, n))
G['sgame'] = (lambda r: [lines(2, [1, -2], [2, 3])] + [t_sg(r, n, C) for n, C in ((1, 10), (10, 100), (1000, 10**9), (30000, 10**9), (30000, 1000))],
              lambda r: t_sg(r, r.randint(1, 8), 20))

# Sixth batch: classic tasks on trees, graphs, grids, DP, greedy, geometry, bits,
# data structures and number theory. Every task comes in two versions: one instance,
# and many independent instances ("nhiều bộ test"). Reference answers are computed here.
# Run from the project root:  python3 scripts/gen-code-tests-6.py
import json, os, random, math, heapq, itertools, bisect
from collections import Counter, deque, defaultdict
from functools import lru_cache
import sys
sys.setrecursionlimit(100000)
random.seed(6)
R = random.randint
MOD = 10**9 + 7
PROBS = []
SEEN = set()

def arr(a): return ' '.join(map(str, a))
def T(i, o): return {'stdin': i, 'expectedOutput': o}

def task(key, diff, lect, tags, lim, title, st, inp, out, ed, sizes, msizes=None):
    """Register a task. gen(size) returns (input, output) for one instance."""
    def deco(gen0):
        import time; t0 = time.time()
        def gen(x):
            for _ in range(30):
                r = gen0(x)
                if r[1].strip(): return r
            raise AssertionError(key)
        cases = [T(*gen(s)) for s in sizes]
        tv, te = title
        add(f'g6-{key}', diff, tags, lect, lim, (tv, te), st, inp, out, ed, cases)
        ms = msizes or [max(2, sizes[len(sizes) // 2] // 4)] * 3
        mcases = []
        for k, s in enumerate(ms):
            t = (2, 8, 25)[k % 3]
            parts = [gen(max(1, s if j else max(1, s // 2))) for j in range(t)]
            mcases.append(T(f"{t}\n" + ''.join(p[0] for p in parts), ''.join(p[1] for p in parts)))
        print(f"{key} {time.time() - t0:.1f}s", flush=True)
        md = {'easy': 'medium', 'medium': 'medium', 'hard': 'hard'}[diff]
        add(f'g6-{key}-t', md, tags + ['multi-test'], lect, 'tổng kích thước nhỏ, $t \\le 25$', (tv + ' (nhiều bộ test)', te + ' (multiple test cases)'),
            ('Bài gồm $t$ bộ test độc lập. ' + st[0], 'There are $t$ independent test cases. ' + st[1]),
            ('Dòng đầu chứa $t$. Tiếp theo là $t$ bộ test, mỗi bộ có dạng: ' + inp[0], 'First line: $t$. Then $t$ test cases, each: ' + inp[1]),
            ('Lần lượt in đáp án của từng bộ test. Mỗi bộ: ' + out[0], 'Answer each test case in order. Each: ' + out[1]),
            ('Giải từng bộ test như bài một bộ; nhớ khởi tạo lại dữ liệu giữa các bộ. ' + ed[0], 'Solve each case separately; reset your data between cases. ' + ed[1]), mcases)
        return gen0
    return deco

def add(id, diff, tags, lecture, limits, title, st, inp, out, ed, cases):
    assert id not in SEEN, id
    SEEN.add(id)
    PROBS.append(dict(id=id, difficulty=diff, tags=tags, lecture=lecture, limits=limits,
                      title={'vi': title[0], 'en': title[1]}, statement={'vi': st[0], 'en': st[1]},
                      input={'vi': inp[0], 'en': inp[1]}, output={'vi': out[0], 'en': out[1]},
                      editorial={'vi': ed[0], 'en': ed[1]}, _tests=cases))

# ================================================================== trees
def rtree(n, w=False):
    p = list(range(1, n + 1)); random.shuffle(p)
    es = []
    for i in range(2, n + 1):
        j = R(max(1, i - 30), i - 1) if random.random() < .5 else R(1, i - 1)
        u, v = p[i - 1], p[j - 1]
        if random.random() < .5: u, v = v, u
        es.append((u, v, R(1, 100)) if w else (u, v))
    random.shuffle(es)
    return es
def tadj(n, es):
    g = [[] for _ in range(n + 1)]
    for e in es:
        w = e[2] if len(e) > 2 else 1
        g[e[0]].append((e[1], w)); g[e[1]].append((e[0], w))
    return g
def tin(n, es): return f"{n}\n" + ''.join(' '.join(map(str, e)) + "\n" for e in es)
def bfs_tree(g, s, n):
    d = [-1] * (n + 1); par = [0] * (n + 1); order = [s]; d[s] = 0
    for u in order:
        for v, w in g[u]:
            if d[v] < 0: d[v] = d[u] + w; par[v] = u; order.append(v)
    return d, par, order
TIN = ('Dòng 1: $n$. $n-1$ dòng tiếp, mỗi dòng hai đỉnh $u, v$ là một cạnh của cây.', 'Line 1: $n$. Then $n-1$ edges $u\\ v$.')
TINW = ('Dòng 1: $n$. $n-1$ dòng tiếp, mỗi dòng $u, v, w$: cạnh $u$–$v$ độ dài $w$.', 'Line 1: $n$. Then $n-1$ lines $u\\ v\\ w$.')
ONE = ('Một số.', 'One number.')
NL = ('$n$ số trên một dòng.', '$n$ numbers on one line.')
QL = ('$q$ dòng, mỗi dòng một đáp án.', '$q$ lines.')
TS = (1, 6, 60, 400, 1500)

@task('tree-diameter', 'easy', 'trees', ['tree', 'bfs'], 'n ≤ 1500', ('Đường kính cây', 'Tree diameter'),
      ('Cho cây $n$ đỉnh. Tìm số cạnh trên đường đi dài nhất giữa hai đỉnh.', 'Find the number of edges on the longest path.'), TIN, ONE,
      ('BFS từ đỉnh bất kỳ tới đỉnh xa nhất $u$, rồi BFS từ $u$.', 'Two BFS passes.'), TS)
def _(n):
    es = rtree(n); g = tadj(n, es); d, _, _ = bfs_tree(g, 1, n); u = max(range(1, n + 1), key=lambda i: d[i]); d, _, _ = bfs_tree(g, u, n)
    return tin(n, es), f"{max(d[1:])}\n"

@task('tree-diameter-w', 'easy', 'trees', ['tree', 'dfs'], 'n ≤ 1500, w ≤ 100', ('Đường kính cây có trọng số', 'Weighted tree diameter'),
      ('Cho cây $n$ đỉnh có độ dài cạnh. Tìm độ dài đường đi dài nhất.', 'Find the longest path length.'), TINW, ONE,
      ('Hai lần DFS vẫn đúng vì trọng số dương.', 'Two DFS passes work with positive weights.'), TS)
def _(n):
    es = rtree(n, True); g = tadj(n, es); d, _, _ = bfs_tree(g, 1, n); u = max(range(1, n + 1), key=lambda i: d[i]); d, _, _ = bfs_tree(g, u, n)
    return tin(n, es), f"{max(d[1:])}\n"

@task('tree-leaves', 'easy', 'trees', ['tree'], 'n ≤ 1500', ('Đếm lá', 'Count leaves'),
      ('Cho cây $n \\ge 2$ đỉnh. Đếm số đỉnh có bậc 1.', 'Count vertices of degree 1.'), TIN, ONE, ('Đếm bậc từng đỉnh.', 'Count degrees.'), (2, 6, 60, 400, 1500))
def _(n):
    n = max(n, 2); es = rtree(n); deg = Counter(x for e in es for x in e)
    return tin(n, es), f"{sum(1 for v in range(1, n + 1) if deg[v] == 1)}\n"

@task('tree-height', 'easy', 'trees', ['tree', 'bfs'], 'n ≤ 1500', ('Chiều cao cây', 'Tree height'),
      ('Cho cây $n$ đỉnh, gốc là đỉnh 1. Độ sâu của đỉnh là số cạnh tới gốc. In độ sâu lớn nhất.', 'Root at 1; print the maximum depth.'), TIN, ONE, ('BFS từ gốc.', 'BFS from the root.'), TS)
def _(n):
    es = rtree(n); d, _, _ = bfs_tree(tadj(n, es), 1, n); return tin(n, es), f"{max(d[1:])}\n"

@task('tree-subtree-size', 'easy', 'dp-tree', ['tree', 'dfs'], 'n ≤ 1500', ('Kích thước cây con', 'Subtree sizes'),
      ('Cho cây gốc 1. Với mỗi đỉnh $v = 1..n$ in số đỉnh trong cây con gốc $v$.', 'Print each subtree size.'), TIN, NL, ('Duyệt theo thứ tự BFS ngược, cộng dồn lên cha.', 'Accumulate in reverse BFS order.'), TS)
def _(n):
    es = rtree(n); _, par, order = bfs_tree(tadj(n, es), 1, n); sz = [1] * (n + 1)
    for u in reversed(order[1:]): sz[par[u]] += sz[u]
    return tin(n, es), arr(sz[1:]) + "\n"

@task('tree-sum-all-pairs', 'medium', 'contribution-technique', ['tree', 'contribution'], 'n ≤ 1500, w ≤ 100', ('Tổng khoảng cách mọi cặp đỉnh', 'Sum of all pairwise distances'),
      ('Cho cây có trọng số. Tính tổng khoảng cách $d(u, v)$ trên mọi cặp $u < v$.', 'Sum $d(u,v)$ over pairs $u<v$.'), TINW, ONE,
      ('Cạnh nối cây con kích thước $s$ được dùng $s(n-s)$ lần.', 'An edge splitting $s$ and $n-s$ vertices is used $s(n-s)$ times.'), TS)
def _(n):
    es = rtree(n, True); g = tadj(n, es); _, par, order = bfs_tree(g, 1, n); sz = [1] * (n + 1)
    for u in reversed(order[1:]): sz[par[u]] += sz[u]
    wpar = {}
    for u, v, w in es: wpar[(u, v)] = wpar[(v, u)] = w
    return tin(n, es), f"{sum(sz[u] * (n - sz[u]) * wpar[(u, par[u])] for u in order[1:])}\n"

@task('tree-sum-dist-each', 'hard', 'dp-tree', ['tree', 'rerooting'], 'n ≤ 1500', ('Tổng khoảng cách từ mỗi đỉnh', 'Sum of distances from every vertex'),
      ('Cho cây không trọng số. Với mỗi đỉnh $v$ in tổng khoảng cách từ $v$ tới mọi đỉnh khác.', 'For each $v$ print $\\sum_u d(v,u)$.'), TIN, NL,
      ('Đổi gốc (rerooting): $f(c) = f(p) + n - 2\\,sz(c)$.', 'Rerooting: $f(c)=f(p)+n-2sz(c)$.'), TS)
def _(n):
    es = rtree(n); g = tadj(n, es); d, par, order = bfs_tree(g, 1, n); sz = [1] * (n + 1)
    for u in reversed(order[1:]): sz[par[u]] += sz[u]
    f = [0] * (n + 1); f[1] = sum(d[1:])
    for u in order[1:]: f[u] = f[par[u]] + n - 2 * sz[u]
    return tin(n, es), arr(f[1:]) + "\n"

@task('tree-eccentricity', 'hard', 'dp-tree', ['tree', 'diameter'], 'n ≤ 1500', ('Độ lệch tâm của mọi đỉnh', 'Eccentricity of every vertex'),
      ('Với mỗi đỉnh $v$ in khoảng cách tới đỉnh xa $v$ nhất (cây không trọng số).', 'For each vertex print the distance to the farthest vertex.'), TIN, NL,
      ('Đỉnh xa nhất luôn là một đầu mút đường kính: lấy max khoảng cách tới hai đầu mút.', 'The farthest vertex is a diameter endpoint.'), TS)
def _(n):
    es = rtree(n); g = tadj(n, es); d0, _, _ = bfs_tree(g, 1, n); a = max(range(1, n + 1), key=lambda i: d0[i])
    da, _, _ = bfs_tree(g, a, n); b = max(range(1, n + 1), key=lambda i: da[i]); db, _, _ = bfs_tree(g, b, n)
    return tin(n, es), arr([max(da[i], db[i]) for i in range(1, n + 1)]) + "\n"

@task('tree-center', 'medium', 'trees', ['tree', 'diameter'], 'n ≤ 1500', ('Tâm của cây', 'Tree center'),
      ('Tâm cây là các đỉnh có độ lệch tâm nhỏ nhất (1 hoặc 2 đỉnh). In các đỉnh tâm theo thứ tự tăng dần.', 'Print the center vertices in increasing order.'), TIN, ('Một dòng gồm 1 hoặc 2 số.', 'One or two numbers.'),
      ('Bóc lá dần, hoặc lấy điểm giữa đường kính.', 'Peel leaves or take the middle of a diameter.'), TS)
def _(n):
    es = rtree(n); g = tadj(n, es); d0, _, _ = bfs_tree(g, 1, n); a = max(range(1, n + 1), key=lambda i: d0[i])
    da, _, _ = bfs_tree(g, a, n); b = max(range(1, n + 1), key=lambda i: da[i]); db, _, _ = bfs_tree(g, b, n)
    e = [max(da[i], db[i]) for i in range(n + 1)]; m = min(e[1:])
    return tin(n, es), arr([i for i in range(1, n + 1) if e[i] == m]) + "\n"

def lca_prep(n, es):
    g = tadj(n, es); d, par, order = bfs_tree(g, 1, n)
    dep = [0] * (n + 1)
    for u in order[1:]: dep[u] = dep[par[u]] + 1
    def lca(u, v):
        while dep[u] > dep[v]: u = par[u]
        while dep[v] > dep[u]: v = par[v]
        while u != v: u, v = par[u], par[v]
        return u
    return d, dep, par, lca
TQ = ('Dòng 1: $n$. $n-1$ dòng cạnh $u, v$. Tiếp theo $q$, rồi $q$ dòng truy vấn $u, v$.', 'Line 1: $n$; $n-1$ edges; then $q$ and $q$ queries $u\\ v$.')

@task('tree-lca', 'medium', 'lca', ['tree', 'lca'], 'n, q ≤ 1500', ('Tổ tiên chung gần nhất', 'Lowest common ancestor'),
      ('Cây gốc 1. Trả lời $q$ truy vấn: tổ tiên chung gần nhất của $u$ và $v$.', 'Answer LCA queries (root 1).'), TQ, QL, ('Nhảy nhị phân (binary lifting) hoặc Euler tour + RMQ.', 'Binary lifting or Euler tour + RMQ.'), TS)
def _(n):
    es = rtree(n); _, _, _, lca = lca_prep(n, es); qs = [(R(1, n), R(1, n)) for _ in range(min(n, 800))]
    return tin(n, es) + f"{len(qs)}\n" + ''.join(f"{u} {v}\n" for u, v in qs), ''.join(f"{lca(u, v)}\n" for u, v in qs)

@task('tree-dist-queries', 'medium', 'lca', ['tree', 'lca'], 'n, q ≤ 1500, w ≤ 100', ('Khoảng cách giữa hai đỉnh', 'Distance queries'),
      ('Cây có trọng số. Mỗi truy vấn hỏi độ dài đường đi giữa $u$ và $v$.', 'Answer distance queries on a weighted tree.'),
      ('Dòng 1: $n$. $n-1$ dòng $u, v, w$. Tiếp theo $q$, rồi $q$ dòng $u, v$.', 'Line 1: $n$; $n-1$ lines $u\\ v\\ w$; then $q$ queries.'), QL,
      ('$d(u,v) = d_u + d_v - 2d_{lca}$.', '$d(u,v)=d_u+d_v-2d_{lca}$.'), TS)
def _(n):
    es = rtree(n, True); d, _, _, lca = lca_prep(n, es); qs = [(R(1, n), R(1, n)) for _ in range(min(n, 800))]
    return tin(n, es) + f"{len(qs)}\n" + ''.join(f"{u} {v}\n" for u, v in qs), ''.join(f"{d[u] + d[v] - 2 * d[lca(u, v)]}\n" for u, v in qs)

@task('tree-kth-ancestor', 'medium', 'euler-tour-binary-lifting', ['tree', 'binary-lifting'], 'n, q ≤ 1500', ('Tổ tiên thứ k', 'K-th ancestor'),
      ('Cây gốc 1. Truy vấn $(v, k)$: in đỉnh cách $v$ đúng $k$ bước về phía gốc, hoặc $-1$ nếu không có.', 'Print the k-th ancestor or -1.'),
      ('Dòng 1: $n$. $n-1$ dòng cạnh. Tiếp theo $q$, rồi $q$ dòng $v, k$.', 'Tree, then $q$ queries $v\\ k$.'), QL, ('Binary lifting: tách $k$ thành tổng lũy thừa của 2.', 'Binary lifting.'), TS)
def _(n):
    es = rtree(n); _, dep, par, _ = lca_prep(n, es); qs = [(R(1, n), R(0, max(1, n // 3))) for _ in range(min(n, 800))]
    def anc(v, k):
        if k > dep[v]: return -1
        for _ in range(k): v = par[v]
        return v
    return tin(n, es) + f"{len(qs)}\n" + ''.join(f"{v} {k}\n" for v, k in qs), ''.join(f"{anc(v, k)}\n" for v, k in qs)

def path_nodes(u, v, dep, par):
    a, b = [], []
    while dep[u] > dep[v]: a.append(u); u = par[u]
    while dep[v] > dep[u]: b.append(v); v = par[v]
    while u != v: a.append(u); b.append(v); u, v = par[u], par[v]
    return a + [u] + b
TVQ = ('Dòng 1: $n$. Dòng 2: $n$ giá trị $a_1..a_n$. $n-1$ dòng cạnh. Tiếp theo $q$, rồi $q$ dòng $u, v$.', 'Line 1: $n$; line 2: values; $n-1$ edges; $q$ queries.')

@task('tree-path-sum', 'medium', 'lca', ['tree', 'lca', 'prefix'], 'n, q ≤ 1500, |a_i| ≤ 1000', ('Tổng giá trị trên đường đi', 'Path sum queries'),
      ('Mỗi đỉnh có giá trị $a_v$. Mỗi truy vấn hỏi tổng giá trị các đỉnh trên đường đi $u$–$v$ (tính cả hai đầu).', 'Sum of vertex values on the path.'), TVQ, QL,
      ('Tổng tiền tố từ gốc: $S_u + S_v - 2S_{lca} + a_{lca}$.', 'Root prefix sums.'), TS)
def _(n):
    es = rtree(n); _, dep, par, _ = lca_prep(n, es); a = [0] + [R(-1000, 1000) for _ in range(n)]; qs = [(R(1, n), R(1, n)) for _ in range(min(n, 500))]
    return f"{n}\n{arr(a[1:])}\n" + tin(n, es)[len(f'{n}\n'):] + f"{len(qs)}\n" + ''.join(f"{u} {v}\n" for u, v in qs), ''.join(f"{sum(a[x] for x in path_nodes(u, v, dep, par))}\n" for u, v in qs)

@task('tree-path-max', 'hard', 'hld', ['tree', 'binary-lifting', 'hld'], 'n, q ≤ 1500', ('Giá trị lớn nhất trên đường đi', 'Path maximum queries'),
      ('Mỗi đỉnh có giá trị $a_v$. Mỗi truy vấn hỏi giá trị lớn nhất trên đường đi $u$–$v$.', 'Maximum vertex value on the path.'), TVQ, QL,
      ('Binary lifting lưu max trên mỗi bước nhảy, hoặc HLD + segment tree.', 'Binary lifting with maxima, or HLD.'), TS)
def _(n):
    es = rtree(n); _, dep, par, _ = lca_prep(n, es); a = [0] + [R(-10**6, 10**6) for _ in range(n)]; qs = [(R(1, n), R(1, n)) for _ in range(min(n, 500))]
    return f"{n}\n{arr(a[1:])}\n" + tin(n, es)[len(f'{n}\n'):] + f"{len(qs)}\n" + ''.join(f"{u} {v}\n" for u, v in qs), ''.join(f"{max(a[x] for x in path_nodes(u, v, dep, par))}\n" for u, v in qs)

def tree_dp_mis(n, es, val=None):
    _, par, order = bfs_tree(tadj(n, es), 1, n); val = val or [1] * (n + 1)
    take = [0] * (n + 1); skip = [0] * (n + 1)
    for u in reversed(order):
        take[u] += val[u]
        if u != 1: take[par[u]] += skip[u]; skip[par[u]] += max(take[u], skip[u])
    return max(take[1], skip[1])

@task('tree-mis', 'medium', 'dp-tree', ['tree', 'dp'], 'n ≤ 1500', ('Tập độc lập lớn nhất trên cây', 'Maximum independent set on a tree'),
      ('Chọn nhiều đỉnh nhất sao cho không có hai đỉnh được chọn nào kề nhau.', 'Pick the most vertices with no two adjacent.'), TIN, ONE,
      ('DP hai trạng thái chọn/không chọn mỗi đỉnh.', 'Two-state DP.'), TS)
def _(n):
    es = rtree(n); return tin(n, es), f"{tree_dp_mis(n, es)}\n"

@task('tree-vertex-cover', 'medium', 'dp-tree', ['tree', 'dp'], 'n ≤ 1500', ('Phủ đỉnh nhỏ nhất trên cây', 'Minimum vertex cover on a tree'),
      ('Chọn ít đỉnh nhất sao cho mỗi cạnh có ít nhất một đầu mút được chọn.', 'Fewest vertices touching every edge.'), TIN, ONE,
      ('Phủ đỉnh nhỏ nhất $= n -$ tập độc lập lớn nhất, hoặc DP trực tiếp.', '$n-$ MIS, or a direct DP.'), TS)
def _(n):
    es = rtree(n); return tin(n, es), f"{n - tree_dp_mis(n, es)}\n"

@task('tree-mwis', 'medium', 'dp-tree', ['tree', 'dp'], 'n ≤ 1500, 1 ≤ a_i ≤ 10^6', ('Tập độc lập trọng số lớn nhất', 'Maximum-weight independent set'),
      ('Mỗi đỉnh có giá trị $a_v > 0$. Chọn các đỉnh đôi một không kề nhau để tổng giá trị lớn nhất.', 'Max total value of a set of pairwise non-adjacent vertices.'),
      ('Dòng 1: $n$. Dòng 2: $a_1..a_n$. $n-1$ dòng cạnh.', 'Line 1: $n$; line 2: values; $n-1$ edges.'), ONE, ('DP chọn/không chọn có trọng số.', 'Weighted take/skip DP.'), TS)
def _(n):
    es = rtree(n); a = [0] + [R(1, 10**6) for _ in range(n)]
    return f"{n}\n{arr(a[1:])}\n" + tin(n, es)[len(f'{n}\n'):], f"{tree_dp_mis(n, es, a)}\n"

@task('tree-matching', 'medium', 'dp-tree', ['tree', 'greedy', 'matching'], 'n ≤ 1500', ('Cặp ghép lớn nhất trên cây', 'Maximum matching on a tree'),
      ('Chọn nhiều cạnh nhất sao cho không có hai cạnh chung đỉnh.', 'Most edges with no shared endpoint.'), TIN, ONE,
      ('Tham lam từ lá lên: ghép lá với cha nếu cả hai còn tự do.', 'Greedy from the leaves up.'), TS)
def _(n):
    es = rtree(n); _, par, order = bfs_tree(tadj(n, es), 1, n); used = [False] * (n + 1); c = 0
    for u in reversed(order[1:]):
        if not used[u] and not used[par[u]]: used[u] = used[par[u]] = True; c += 1
    return tin(n, es), f"{c}\n"

@task('tree-pairs-dist-k', 'hard', 'centroid', ['tree', 'centroid', 'dp'], 'n ≤ 600', ('Đếm cặp đỉnh cách nhau đúng K', 'Pairs at distance exactly K'),
      ('Cho cây và số $K$. Đếm số cặp $u < v$ có $d(u, v) = K$ (số cạnh).', 'Count pairs at distance $K$.'),
      ('Dòng 1: $n, K$. $n-1$ dòng cạnh.', 'Line 1: $n\\ K$; then edges.'), ONE, ('DP đếm số đỉnh theo độ sâu trong cây con, hoặc centroid decomposition.', 'Depth-count DP or centroid decomposition.'), (2, 6, 40, 250, 600))
def _(n):
    n = max(n, 2); es = rtree(n); g = tadj(n, es); K = R(1, max(1, min(n - 1, 8)))
    c = sum(sum(1 for x in bfs_tree(g, s, n)[0][s + 1:] if x == K) for s in range(1, n + 1))
    return f"{n} {K}\n" + tin(n, es)[len(f'{n}\n'):], f"{c}\n"

@task('tree-subtree-sum', 'easy', 'dp-tree', ['tree', 'dfs'], 'n ≤ 1500', ('Tổng giá trị cây con', 'Subtree sums'),
      ('Cây gốc 1, đỉnh $v$ có giá trị $a_v$. Với mỗi đỉnh in tổng giá trị trong cây con của nó.', 'Print each subtree sum.'),
      ('Dòng 1: $n$. Dòng 2: $a_1..a_n$. $n-1$ dòng cạnh.', 'Line 1: $n$; line 2: values; edges.'), NL, ('Cộng dồn theo thứ tự hậu tố.', 'Post-order accumulation.'), TS)
def _(n):
    es = rtree(n); a = [0] + [R(-1000, 1000) for _ in range(n)]; _, par, order = bfs_tree(tadj(n, es), 1, n); s = a[:]
    for u in reversed(order[1:]): s[par[u]] += s[u]
    return f"{n}\n{arr(a[1:])}\n" + tin(n, es)[len(f'{n}\n'):], arr(s[1:]) + "\n"

@task('tree-level-count', 'easy', 'trees', ['tree', 'bfs'], 'n ≤ 1500', ('Số đỉnh trên mỗi tầng', 'Vertices per level'),
      ('Cây gốc 1. In số đỉnh ở độ sâu $0, 1, 2, \\ldots$ cho tới độ sâu lớn nhất.', 'Print the number of vertices at each depth.'), TIN, ('Một dòng các số.', 'One line.'), ('BFS theo tầng.', 'Level-order BFS.'), TS)
def _(n):
    es = rtree(n); d, _, _ = bfs_tree(tadj(n, es), 1, n); c = Counter(d[1:])
    return tin(n, es), arr([c[i] for i in range(max(d[1:]) + 1)]) + "\n"

@task('tree-preorder', 'easy', 'trees', ['tree', 'dfs'], 'n ≤ 1500', ('Thứ tự duyệt trước', 'Preorder traversal'),
      ('Cây gốc 1. DFS từ gốc, tại mỗi đỉnh thăm các con theo thứ tự chỉ số tăng dần. In thứ tự thăm.', 'DFS from 1 visiting children in increasing order; print the order.'), TIN, NL,
      ('DFS bằng ngăn xếp, sắp xếp danh sách kề.', 'Iterative DFS with sorted adjacency.'), TS)
def _(n):
    es = rtree(n); g = tadj(n, es); out = []; st = [(1, 0)]
    while st:
        u, p = st.pop(); out.append(u)
        for v, _ in sorted(g[u], reverse=True):
            if v != p: st.append((v, u))
    return tin(n, es), arr(out) + "\n"

@task('tree-distinct-colors', 'hard', 'small-to-large', ['tree', 'small-to-large'], 'n ≤ 1500', ('Số màu khác nhau trong cây con', 'Distinct colors in subtrees'),
      ('Cây gốc 1, đỉnh $v$ có màu $c_v$. Với mỗi đỉnh in số màu khác nhau trong cây con của nó.', 'Distinct colors in each subtree.'),
      ('Dòng 1: $n$. Dòng 2: $c_1..c_n$. $n-1$ dòng cạnh.', 'Line 1: $n$; line 2: colors; edges.'), NL, ('Gộp tập nhỏ vào tập lớn (small-to-large).', 'Small-to-large merging.'), TS)
def _(n):
    es = rtree(n); c = [0] + [R(1, max(1, n // 3)) for _ in range(n)]; _, par, order = bfs_tree(tadj(n, es), 1, n)
    S = [None] + [{c[i]} for i in range(1, n + 1)]; ans = [0] * (n + 1)
    for u in reversed(order):
        ans[u] = len(S[u])
        if u != 1:
            p = par[u]
            if len(S[p]) < len(S[u]): S[p], S[u] = S[u], S[p]
            S[p] |= S[u]
    return f"{n}\n{arr(c[1:])}\n" + tin(n, es)[len(f'{n}\n'):], arr(ans[1:]) + "\n"

@task('tree-paths-le-k', 'hard', 'centroid', ['tree', 'centroid'], 'n ≤ 400, w ≤ 100', ('Đếm đường đi ngắn hơn K', 'Paths of length at most K'),
      ('Cây có trọng số và số $K$. Đếm số cặp $u < v$ có $d(u, v) \\le K$.', 'Count pairs with $d(u,v)\\le K$.'),
      ('Dòng 1: $n, K$. $n-1$ dòng $u, v, w$.', 'Line 1: $n\\ K$; weighted edges.'), ONE, ('Centroid decomposition + sắp xếp + hai con trỏ.', 'Centroid decomposition with two pointers.'), (2, 6, 40, 200, 400))
def _(n):
    n = max(n, 2); es = rtree(n, True); g = tadj(n, es); K = R(1, 400)
    c = sum(sum(1 for x in bfs_tree(g, s, n)[0][s + 1:] if x <= K) for s in range(1, n + 1))
    return f"{n} {K}\n" + tin(n, es)[len(f'{n}\n'):], f"{c}\n"

# ================================================================== graphs
def rgraph(n, m, w=False, directed=False, conn=False, wlo=1, whi=100):
    es = set(); out = []
    if conn:
        p = list(range(1, n + 1)); random.shuffle(p)
        for i in range(1, n):
            u, v = p[R(0, i - 1)], p[i]; es.add((min(u, v), max(u, v)) if not directed else (u, v)); out.append((u, v))
    tries = 0
    while len(out) < m and tries < 20 * m + 50:
        tries += 1; u, v = R(1, n), R(1, n)
        if u == v: continue
        k = (u, v) if directed else (min(u, v), max(u, v))
        if k in es: continue
        es.add(k); out.append((u, v))
    random.shuffle(out)
    return [(u, v, R(wlo, whi)) for u, v in out] if w else out
def gin(n, es, extra=''): return f"{n} {len(es)}{extra}\n" + ''.join(' '.join(map(str, e)) + "\n" for e in es)
def gadj(n, es, directed=False):
    g = [[] for _ in range(n + 1)]
    for e in es:
        w = e[2] if len(e) > 2 else 1
        g[e[0]].append((e[1], w))
        if not directed: g[e[1]].append((e[0], w))
    return g
def bfs(g, srcs, n):
    d = [-1] * (n + 1); q = deque()
    for s in srcs: d[s] = 0; q.append(s)
    while q:
        u = q.popleft()
        for v, _ in g[u]:
            if d[v] < 0: d[v] = d[u] + 1; q.append(v)
    return d
def dijkstra(g, s, n):
    d = [None] * (n + 1); d[s] = 0; pq = [(0, s)]
    while pq:
        x, u = heapq.heappop(pq)
        if x > d[u]: continue
        for v, w in g[u]:
            if d[v] is None or x + w < d[v]: d[v] = x + w; heapq.heappush(pq, (d[v], v))
    return d
def comps(g, n):
    c = [0] * (n + 1); k = 0
    for s in range(1, n + 1):
        if c[s]: continue
        k += 1; c[s] = k; st = [s]
        while st:
            u = st.pop()
            for v, _ in g[u]:
                if not c[v]: c[v] = k; st.append(v)
    return k, c
GIN = ('Dòng 1: $n, m$. $m$ dòng tiếp, mỗi dòng một cạnh $u, v$ (đồ thị vô hướng, không cạnh lặp, không khuyên).', 'Line 1: $n\\ m$; then $m$ undirected edges.')
GINW = ('Dòng 1: $n, m$. $m$ dòng tiếp, mỗi dòng $u, v, w$: cạnh vô hướng độ dài $w$.', 'Line 1: $n\\ m$; then $m$ lines $u\\ v\\ w$.')
DIN = ('Dòng 1: $n, m$. $m$ dòng tiếp, mỗi dòng một cung có hướng $u \\to v$.', 'Line 1: $n\\ m$; then $m$ directed edges.')
GS = (2, 8, 60, 300, 1000)
def mfor(n): return R(n - 1, min(n * (n - 1) // 2, 3 * n)) if n > 1 else 0

@task('graph-components', 'easy', 'dsu', ['graph', 'dfs', 'dsu'], 'n ≤ 1000, m ≤ 3000', ('Đếm thành phần liên thông', 'Count connected components'),
      ('Đếm số thành phần liên thông của đồ thị vô hướng.', 'Count connected components.'), GIN, ONE, ('DFS/BFS hoặc DSU.', 'DFS/BFS or DSU.'), GS)
def _(n):
    es = rgraph(n, R(0, n)); return gin(n, es), f"{comps(gadj(n, es), n)[0]}\n"

@task('graph-largest-component', 'easy', 'dsu', ['graph', 'dsu'], 'n ≤ 1000', ('Thành phần liên thông lớn nhất', 'Largest component'),
      ('In số đỉnh của thành phần liên thông lớn nhất.', 'Size of the largest component.'), GIN, ONE, ('DSU lưu kích thước.', 'DSU with sizes.'), GS)
def _(n):
    es = rgraph(n, R(0, n)); k, c = comps(gadj(n, es), n); return gin(n, es), f"{max(Counter(c[1:]).values())}\n"

@task('graph-bipartite', 'easy', 'graph', ['graph', 'bfs', 'bipartite'], 'n ≤ 1000', ('Kiểm tra đồ thị hai phía', 'Bipartite check'),
      ('In YES nếu có thể tô các đỉnh bằng 2 màu sao cho mỗi cạnh nối hai màu khác nhau, ngược lại in NO.', 'YES if the graph is 2-colorable.'), GIN, ('YES hoặc NO.', 'YES or NO.'), ('BFS tô màu xen kẽ.', 'BFS 2-coloring.'), GS)
def _(n):
    if random.random() < .5:
        side = [0] + [R(0, 1) for _ in range(n)]; cand = [(u, v) for u, v in rgraph(n, 2 * n) if side[u] != side[v]]; es = cand
    else: es = rgraph(n, R(0, 2 * n))
    g = gadj(n, es); col = [-1] * (n + 1); ok = True
    for s in range(1, n + 1):
        if col[s] >= 0: continue
        col[s] = 0; q = [s]
        for u in q:
            for v, _ in g[u]:
                if col[v] < 0: col[v] = col[u] ^ 1; q.append(v)
                elif col[v] == col[u]: ok = False
    return gin(n, es), ("YES" if ok else "NO") + "\n"

def lowlink(n, g):
    tin_ = [0] * (n + 1); low = [0] * (n + 1); t = [1]; bridges = 0; art = set()
    for s in range(1, n + 1):
        if tin_[s]: continue
        tin_[s] = low[s] = t[0]; t[0] += 1; st = [(s, 0, iter(g[s]))]; ch = 0
        while st:
            u, p, it = st[-1]
            nxt = next(it, None)
            if nxt is None:
                st.pop()
                if st:
                    pu = st[-1][0]; low[pu] = min(low[pu], low[u])
                    if low[u] > tin_[pu]: bridges += 1
                    if low[u] >= tin_[pu] and pu != s: art.add(pu)
                continue
            v = nxt[0]
            if v == p: continue
            if tin_[v]: low[u] = min(low[u], tin_[v])
            else:
                tin_[v] = low[v] = t[0]; t[0] += 1; st.append((v, u, iter(g[v])))
                if u == s: ch += 1
        if ch > 1: art.add(s)
    return bridges, len(art)

@task('graph-bridges', 'medium', 'bridges-euler', ['graph', 'dfs', 'bridges'], 'n ≤ 1000', ('Đếm cầu', 'Count bridges'),
      ('Cầu là cạnh mà khi xoá đi số thành phần liên thông tăng. Đếm số cầu.', 'Count bridges.'), GIN, ONE, ('Tarjan: cạnh $(u,v)$ là cầu nếu $low_v > tin_u$.', 'Tarjan low-link.'), GS)
def _(n):
    es = rgraph(n, R(max(0, n - 1), int(1.3 * n))); return gin(n, es), f"{lowlink(n, gadj(n, es))[0]}\n"

@task('graph-articulation', 'medium', 'bridges-euler', ['graph', 'dfs', 'articulation'], 'n ≤ 1000', ('Đếm khớp', 'Count articulation points'),
      ('Khớp là đỉnh mà khi xoá đi (cùng các cạnh kề) số thành phần liên thông tăng. Đếm số khớp.', 'Count cut vertices.'), GIN, ONE, ('Tarjan: $low_v \\ge tin_u$, gốc cần ít nhất 2 con.', 'Tarjan; root needs 2 children.'), GS)
def _(n):
    es = rgraph(n, R(max(0, n - 1), int(1.3 * n))); return gin(n, es), f"{lowlink(n, gadj(n, es))[1]}\n"

@task('graph-bfs-1n', 'easy', 'graph', ['graph', 'bfs'], 'n ≤ 1000', ('Đường đi ngắn nhất không trọng số', 'Unweighted shortest path'),
      ('In số cạnh ít nhất trên đường đi từ 1 tới $n$, hoặc $-1$ nếu không tới được.', 'Fewest edges from 1 to $n$, or -1.'), GIN, ONE, ('BFS.', 'BFS.'), GS)
def _(n):
    es = rgraph(n, R(0, 2 * n)); return gin(n, es), f"{bfs(gadj(n, es), [1], n)[n]}\n"

@task('graph-bfs-all', 'easy', 'graph', ['graph', 'bfs'], 'n ≤ 1000', ('Khoảng cách từ đỉnh 1', 'Distances from vertex 1'),
      ('Với mỗi đỉnh $v$ in số cạnh ít nhất từ 1 tới $v$ ($-1$ nếu không tới được).', 'BFS distances from 1.'), GIN, NL, ('BFS.', 'BFS.'), GS)
def _(n):
    es = rgraph(n, R(0, 2 * n)); return gin(n, es), arr(bfs(gadj(n, es), [1], n)[1:]) + "\n"

@task('graph-count-shortest', 'medium', 'shortest-paths', ['graph', 'bfs', 'counting'], 'n ≤ 1000', ('Đếm đường đi ngắn nhất', 'Count shortest paths'),
      ('Đếm số đường đi ngắn nhất (theo số cạnh) từ 1 tới $n$, modulo $10^9+7$. In 0 nếu không tới được.', 'Number of shortest paths 1→n mod $10^9+7$.'), GIN, ONE,
      ('BFS, cộng số cách của các đỉnh ở tầng trước.', 'BFS with path counts.'), GS)
def _(n):
    es = rgraph(n, R(n, 3 * n)); g = gadj(n, es); d = bfs(g, [1], n); order = sorted((x, v) for v, x in enumerate(d) if v and x >= 0); c = [0] * (n + 1); c[1] = 1
    for x, u in order:
        for v, _ in g[u]:
            if d[v] == x + 1: c[v] = (c[v] + c[u]) % MOD
    return gin(n, es), f"{c[n]}\n"

@task('graph-has-cycle', 'easy', 'dsu', ['graph', 'dsu'], 'n ≤ 1000', ('Đồ thị có chu trình không?', 'Does the graph have a cycle?'),
      ('In YES nếu đồ thị vô hướng có chu trình, ngược lại NO.', 'YES if there is a cycle.'), GIN, ('YES hoặc NO.', 'YES or NO.'), ('Có chu trình khi và chỉ khi $m > n - c$.', 'Cycle iff $m > n - c$.'), GS)
def _(n):
    es = rgraph(n, R(0, n)) if random.random() < .5 else [(u, v) for u, v in rtree(n)][:R(0, n - 1)]
    k, _ = comps(gadj(n, es), n); return gin(n, es), ("YES" if len(es) > n - k else "NO") + "\n"

@task('graph-girth', 'hard', 'graph', ['graph', 'bfs'], 'n ≤ 300', ('Chu trình ngắn nhất', 'Shortest cycle (girth)'),
      ('In độ dài chu trình ngắn nhất của đồ thị vô hướng, hoặc $-1$ nếu không có chu trình.', 'Girth or -1.'), GIN, ONE, ('BFS từ mỗi đỉnh, gặp cạnh không thuộc cây BFS thì cập nhật.', 'BFS from each vertex.'), (3, 8, 40, 150, 300))
def _(n):
    es = rgraph(n, R(max(0, n - 2), int(1.2 * n) + 1)); g = gadj(n, es); best = None
    for s in range(1, n + 1):
        d = [-1] * (n + 1); p = [0] * (n + 1); d[s] = 0; q = deque([s])
        while q:
            u = q.popleft()
            for v, _ in g[u]:
                if d[v] < 0: d[v] = d[u] + 1; p[v] = u; q.append(v)
                elif p[u] != v: L = d[u] + d[v] + 1; best = L if best is None or L < best else best
    return gin(n, es), f"{best if best is not None else -1}\n"

@task('graph-triangles', 'medium', 'graph', ['graph', 'counting'], 'n ≤ 300', ('Đếm tam giác', 'Count triangles'),
      ('Đếm số bộ ba đỉnh đôi một có cạnh nối.', 'Count triangles.'), GIN, ONE, ('Định hướng cạnh từ bậc nhỏ tới bậc lớn rồi duyệt, $O(m\\sqrt m)$.', 'Degree ordering, $O(m\\sqrt m)$.'), (3, 8, 40, 150, 300))
def _(n):
    es = rgraph(n, R(0, 4 * n)); S = set((min(u, v), max(u, v)) for u, v in es); g = [set() for _ in range(n + 1)]
    for u, v in es: g[u].add(v); g[v].add(u)
    return gin(n, es), f"{sum(len(g[u] & g[v]) for u, v in S) // 3}\n"

@task('graph-euler-circuit', 'medium', 'bridges-euler', ['graph', 'euler'], 'n ≤ 1000', ('Có chu trình Euler không?', 'Euler circuit exists?'),
      ('In YES nếu có chu trình đi qua mỗi cạnh đúng một lần (đồ thị có ít nhất một cạnh), ngược lại NO.', 'YES if an Euler circuit exists.'), GIN, ('YES hoặc NO.', 'YES or NO.'),
      ('Các đỉnh có cạnh cùng một thành phần liên thông và mọi bậc chẵn.', 'Edges connected and all degrees even.'), GS)
def _(n):
    n = max(n, 3)
    if random.random() < .5:
        cyc = list(range(1, n + 1)); random.shuffle(cyc); es = [(cyc[i], cyc[(i + 1) % n]) for i in range(n)]
    else: es = rgraph(n, R(1, 2 * n))
    deg = Counter(x for e in es for x in e); k, c = comps(gadj(n, es), n)
    ok = len(es) > 0 and all(d % 2 == 0 for d in deg.values()) and len({c[v] for v in deg}) == 1
    return gin(n, es), ("YES" if ok else "NO") + "\n"

@task('graph-dist-exactly-k', 'easy', 'graph', ['graph', 'bfs'], 'n ≤ 1000', ('Số đỉnh cách đúng K', 'Vertices at distance K'),
      ('Đếm số đỉnh có khoảng cách ngắn nhất (số cạnh) từ đỉnh 1 bằng đúng $K$.', 'Count vertices at BFS distance $K$ from 1.'),
      ('Dòng 1: $n, m, K$. $m$ dòng cạnh vô hướng.', 'Line 1: $n\\ m\\ K$; edges.'), ONE, ('BFS.', 'BFS.'), GS)
def _(n):
    es = rgraph(n, R(0, 2 * n)); K = R(0, 4); d = bfs(gadj(n, es), [1], n); return gin(n, es, f" {K}"), f"{d.count(K) if K else 1}\n"

@task('graph-multi-source', 'medium', 'bfs-variants', ['graph', 'bfs'], 'n ≤ 1000', ('BFS nhiều nguồn', 'Multi-source BFS'),
      ('Có $k$ đỉnh là trạm cứu hỏa. Với mỗi đỉnh in khoảng cách (số cạnh) tới trạm gần nhất, $-1$ nếu không tới được.', 'Distance to the nearest source.'),
      ('Dòng 1: $n, m, k$. Dòng 2: $k$ đỉnh nguồn. $m$ dòng cạnh.', 'Line 1: $n\\ m\\ k$; line 2: sources; edges.'), NL, ('Đưa mọi nguồn vào hàng đợi BFS cùng lúc.', 'Push all sources first.'), GS)
def _(n):
    es = rgraph(n, R(0, 2 * n)); k = R(1, max(1, n // 10)); src = random.sample(range(1, n + 1), k)
    return f"{n} {len(es)} {k}\n{arr(src)}\n" + gin(n, es)[len(f'{n} {len(es)}\n'):], arr(bfs(gadj(n, es), src, n)[1:]) + "\n"

@task('graph-diameter', 'medium', 'graph', ['graph', 'bfs'], 'n ≤ 300', ('Đường kính đồ thị', 'Graph diameter'),
      ('Đồ thị liên thông. In khoảng cách ngắn nhất lớn nhất giữa hai đỉnh.', 'Max over pairs of the shortest distance.'), GIN, ONE, ('BFS từ mọi đỉnh, $O(nm)$.', 'BFS from all vertices.'), (2, 8, 40, 150, 300))
def _(n):
    es = rgraph(n, R(n - 1, 2 * n), conn=True); g = gadj(n, es); return gin(n, es), f"{max(max(bfs(g, [s], n)[1:]) for s in range(1, n + 1))}\n"

@task('graph-dijkstra-1n', 'medium', 'shortest-paths', ['graph', 'dijkstra'], 'n ≤ 1000, w ≤ 10^6', ('Dijkstra từ 1 tới n', 'Dijkstra 1 to n'),
      ('In độ dài đường đi ngắn nhất từ 1 tới $n$ hoặc $-1$.', 'Shortest path length or -1.'), GINW, ONE, ('Dijkstra với hàng đợi ưu tiên.', 'Dijkstra with a heap.'), GS)
def _(n):
    es = rgraph(n, R(0, 3 * n), w=True, whi=10**6); d = dijkstra(gadj(n, es), 1, n); return gin(n, es), f"{d[n] if d[n] is not None else -1}\n"

@task('graph-dijkstra-all', 'medium', 'shortest-paths', ['graph', 'dijkstra'], 'n ≤ 1000', ('Khoảng cách có trọng số từ đỉnh 1', 'Weighted distances from 1'),
      ('In khoảng cách ngắn nhất từ 1 tới mọi đỉnh, $-1$ nếu không tới được.', 'Dijkstra distances, -1 if unreachable.'), GINW, NL, ('Dijkstra.', 'Dijkstra.'), GS)
def _(n):
    es = rgraph(n, R(0, 3 * n), w=True); d = dijkstra(gadj(n, es), 1, n); return gin(n, es), arr([x if x is not None else -1 for x in d[1:]]) + "\n"

def dsu_mst(n, es, rev=False):
    p = list(range(n + 1))
    def f(x):
        while p[x] != x: p[x] = p[p[x]]; x = p[x]
        return x
    tot = 0; used = []
    for u, v, w in sorted(es, key=lambda e: -e[2] if rev else e[2]):
        a, b = f(u), f(v)
        if a != b: p[a] = b; tot += w; used.append(w)
    return tot, used

@task('graph-mst', 'medium', 'mst', ['graph', 'mst', 'dsu'], 'n ≤ 1000', ('Cây khung nhỏ nhất', 'Minimum spanning tree'),
      ('Đồ thị liên thông có trọng số. In tổng trọng số cây khung nhỏ nhất.', 'MST weight (graph is connected).'), GINW, ONE, ('Kruskal + DSU.', 'Kruskal + DSU.'), GS)
def _(n):
    es = rgraph(n, R(n - 1, 3 * n), w=True, conn=True); return gin(n, es), f"{dsu_mst(n, es)[0]}\n"

@task('graph-max-st', 'medium', 'mst', ['graph', 'mst'], 'n ≤ 1000', ('Cây khung lớn nhất', 'Maximum spanning tree'),
      ('Đồ thị liên thông có trọng số. In tổng trọng số cây khung lớn nhất.', 'Maximum spanning tree weight.'), GINW, ONE, ('Kruskal xét cạnh giảm dần.', 'Kruskal in decreasing order.'), GS)
def _(n):
    es = rgraph(n, R(n - 1, 3 * n), w=True, conn=True); return gin(n, es), f"{dsu_mst(n, es, True)[0]}\n"

@task('graph-bottleneck', 'medium', 'mst', ['graph', 'mst', 'binary-search'], 'n ≤ 1000', ('Đường đi có cạnh lớn nhất nhỏ nhất', 'Minimax path'),
      ('Tìm đường đi từ 1 tới $n$ sao cho cạnh dài nhất trên đường là nhỏ nhất. In độ dài cạnh đó, hoặc $-1$.', 'Minimize the maximum edge on a 1→n path.'), GINW, ONE,
      ('Thêm cạnh theo thứ tự tăng vào DSU tới khi 1 và $n$ liên thông.', 'Add edges by weight until 1 and n connect.'), GS)
def _(n):
    n = max(n, 2); es = rgraph(n, R(0, 3 * n), w=True); p = list(range(n + 1))
    def f(x):
        while p[x] != x: p[x] = p[p[x]]; x = p[x]
        return x
    ans = -1
    for u, v, w in sorted(es, key=lambda e: e[2]):
        p[f(u)] = f(v)
        if f(1) == f(n): ans = w; break
    return gin(n, es), f"{ans}\n"

@task('graph-floyd', 'medium', 'shortest-paths', ['graph', 'floyd'], 'n ≤ 100', ('Truy vấn khoảng cách (Floyd)', 'Distance queries (Floyd)'),
      ('Trả lời $q$ truy vấn khoảng cách ngắn nhất giữa $u$ và $v$ ($-1$ nếu không tới được).', 'Answer all-pairs distance queries.'),
      ('Dòng 1: $n, m$. $m$ dòng $u, v, w$. Tiếp theo $q$ và $q$ dòng $u, v$.', 'Graph, then $q$ queries.'), QL, ('Floyd–Warshall $O(n^3)$.', 'Floyd–Warshall.'), (2, 6, 20, 60, 100))
def _(n):
    es = rgraph(n, R(0, 3 * n), w=True); g = gadj(n, es); qs = [(R(1, n), R(1, n)) for _ in range(min(300, n * n))]
    D = {s: dijkstra(g, s, n) for s in set(u for u, _ in qs)}
    return gin(n, es) + f"{len(qs)}\n" + ''.join(f"{u} {v}\n" for u, v in qs), ''.join(f"{D[u][v] if D[u][v] is not None else -1}\n" for u, v in qs)

@task('graph-within-d', 'easy', 'shortest-paths', ['graph', 'dijkstra'], 'n ≤ 1000', ('Số đỉnh trong bán kính D', 'Vertices within distance D'),
      ('Đếm số đỉnh (kể cả đỉnh 1) có khoảng cách ngắn nhất từ đỉnh 1 không quá $D$.', 'Count vertices with distance ≤ D from 1.'),
      ('Dòng 1: $n, m, D$. $m$ dòng $u, v, w$.', 'Line 1: $n\\ m\\ D$; weighted edges.'), ONE, ('Dijkstra rồi đếm.', 'Dijkstra then count.'), GS)
def _(n):
    es = rgraph(n, R(0, 3 * n), w=True); D = R(0, 300); d = dijkstra(gadj(n, es), 1, n)
    return gin(n, es, f" {D}"), f"{sum(1 for x in d[1:] if x is not None and x <= D)}\n"

def scc(n, es):
    g = [[] for _ in range(n + 1)]; rg = [[] for _ in range(n + 1)]
    for u, v in es: g[u].append(v); rg[v].append(u)
    seen = [False] * (n + 1); order = []
    for s in range(1, n + 1):
        if seen[s]: continue
        seen[s] = True; st = [(s, iter(g[s]))]
        while st:
            u, it = st[-1]; v = next(it, None)
            if v is None: st.pop(); order.append(u)
            elif not seen[v]: seen[v] = True; st.append((v, iter(g[v])))
    comp = [0] * (n + 1); k = 0
    for s in reversed(order):
        if comp[s]: continue
        k += 1; comp[s] = k; st = [s]
        while st:
            u = st.pop()
            for v in rg[u]:
                if not comp[v]: comp[v] = k; st.append(v)
    return k, comp

@task('digraph-scc', 'medium', 'scc-2sat', ['graph', 'scc'], 'n ≤ 1000', ('Đếm thành phần liên thông mạnh', 'Count strongly connected components'),
      ('Đếm số thành phần liên thông mạnh của đồ thị có hướng.', 'Count SCCs.'), DIN, ONE, ('Kosaraju hoặc Tarjan.', 'Kosaraju or Tarjan.'), GS)
def _(n):
    es = rgraph(n, R(0, 2 * n), directed=True); return gin(n, es), f"{scc(n, es)[0]}\n"

@task('digraph-largest-scc', 'medium', 'scc-2sat', ['graph', 'scc'], 'n ≤ 1000', ('Thành phần liên thông mạnh lớn nhất', 'Largest SCC'),
      ('In số đỉnh của thành phần liên thông mạnh lớn nhất.', 'Size of the largest SCC.'), DIN, ONE, ('Kosaraju rồi đếm.', 'Kosaraju then count.'), GS)
def _(n):
    es = rgraph(n, R(0, 2 * n), directed=True); return gin(n, es), f"{max(Counter(scc(n, es)[1][1:]).values())}\n"

def rdag(n, m):
    p = list(range(1, n + 1)); random.shuffle(p); pos = {v: i for i, v in enumerate(p)}
    es = rgraph(n, m, directed=True); return [(u, v) if pos[u] < pos[v] else (v, u) for u, v in es]
def topo(n, es):
    indeg = [0] * (n + 1); g = [[] for _ in range(n + 1)]
    for u, v in es: g[u].append(v); indeg[v] += 1
    h = [v for v in range(1, n + 1) if indeg[v] == 0]; heapq.heapify(h); out = []
    while h:
        u = heapq.heappop(h); out.append(u)
        for v in g[u]:
            indeg[v] -= 1
            if indeg[v] == 0: heapq.heappush(h, v)
    return out, g

@task('digraph-is-dag', 'easy', 'topo-sort-dag', ['graph', 'topological-sort'], 'n ≤ 1000', ('Đồ thị có hướng có chu trình không?', 'Is it a DAG?'),
      ('In YES nếu đồ thị có hướng không có chu trình, ngược lại NO.', 'YES if acyclic.'), DIN, ('YES hoặc NO.', 'YES or NO.'), ('Thuật toán Kahn: DAG khi lấy ra được đủ $n$ đỉnh.', 'Kahn: all $n$ vertices removed.'), GS)
def _(n):
    es = rdag(n, R(0, 2 * n)) if random.random() < .5 else rgraph(n, R(0, 2 * n), directed=True)
    return gin(n, es), ("YES" if len(topo(n, es)[0]) == n else "NO") + "\n"

@task('digraph-topo-lex', 'medium', 'topo-sort-dag', ['graph', 'topological-sort', 'heap'], 'n ≤ 1000', ('Thứ tự tô-pô nhỏ nhất', 'Lexicographically smallest topological order'),
      ('Đồ thị là DAG. In thứ tự tô-pô có thứ tự từ điển nhỏ nhất.', 'Smallest topological order.'), DIN, NL, ('Kahn với hàng đợi ưu tiên min.', 'Kahn with a min-heap.'), GS)
def _(n):
    es = rdag(n, R(0, 2 * n)); return gin(n, es), arr(topo(n, es)[0]) + "\n"

@task('dag-longest-path', 'medium', 'topo-sort-dag', ['graph', 'dag', 'dp'], 'n ≤ 1000', ('Đường đi dài nhất trên DAG', 'Longest path in a DAG'),
      ('Đồ thị là DAG. In số cạnh của đường đi dài nhất.', 'Edges on the longest path.'), DIN, ONE, ('DP theo thứ tự tô-pô.', 'DP in topological order.'), GS)
def _(n):
    es = rdag(n, R(0, 2 * n)); order, g = topo(n, es); f = [0] * (n + 1)
    for u in order:
        for v in g[u]: f[v] = max(f[v], f[u] + 1)
    return gin(n, es), f"{max(f[1:])}\n"

@task('dag-count-paths', 'medium', 'topo-sort-dag', ['graph', 'dag', 'dp'], 'n ≤ 1000', ('Đếm đường đi trên DAG', 'Count paths in a DAG'),
      ('Đồ thị là DAG. Đếm số đường đi từ 1 tới $n$, modulo $10^9+7$.', 'Paths 1→n mod $10^9+7$.'), DIN, ONE, ('DP theo thứ tự tô-pô.', 'DP in topological order.'), GS)
def _(n):
    n = max(n, 2); es = rdag(n, R(n, 3 * n)); order, g = topo(n, es); f = [0] * (n + 1); f[1] = 1
    for u in order:
        for v in g[u]: f[v] = (f[v] + f[u]) % MOD
    return gin(n, es), f"{f[n]}\n"

@task('digraph-reach', 'easy', 'graph', ['graph', 'dfs'], 'n ≤ 1000', ('Số đỉnh tới được từ đỉnh 1', 'Reachable from vertex 1'),
      ('Đếm số đỉnh (kể cả 1) tới được từ đỉnh 1 theo các cung có hướng.', 'Count vertices reachable from 1.'), DIN, ONE, ('DFS/BFS.', 'DFS/BFS.'), GS)
def _(n):
    es = rgraph(n, R(0, 2 * n), directed=True); d = bfs(gadj(n, es, True), [1], n); return gin(n, es), f"{sum(1 for x in d[1:] if x >= 0)}\n"

@task('digraph-01-reverse', 'hard', 'bfs-variants', ['graph', '0-1-bfs'], 'n ≤ 1000', ('Đảo ít cung nhất', 'Fewest reversed edges'),
      ('Được đi theo chiều cung miễn phí, hoặc đi ngược chiều với chi phí 1. In chi phí nhỏ nhất từ 1 tới $n$, hoặc $-1$.', 'Forward costs 0, backward 1; min cost 1→n.'), DIN, ONE,
      ('BFS 0-1 với deque.', '0-1 BFS.'), GS)
def _(n):
    n = max(n, 2); es = rgraph(n, R(0, 2 * n), directed=True); g = [[] for _ in range(n + 1)]
    for u, v in es: g[u].append((v, 0)); g[v].append((u, 1))
    d = dijkstra(g, 1, n); return gin(n, es), f"{d[n] if d[n] is not None else -1}\n"

@task('dag-shortest-neg', 'medium', 'topo-sort-dag', ['graph', 'dag', 'dp'], 'n ≤ 1000, |w| ≤ 1000', ('Đường đi ngắn nhất trên DAG có cạnh âm', 'Shortest path in a DAG with negative edges'),
      ('Đồ thị là DAG, cung có thể có trọng số âm. In độ dài đường đi ngắn nhất từ 1 tới $n$, hoặc UNREACHABLE.', 'Shortest 1→n or UNREACHABLE.'),
      ('Dòng 1: $n, m$. $m$ dòng $u, v, w$ (cung $u \\to v$).', 'Line 1: $n\\ m$; then $u\\ v\\ w$.'), ('Một số hoặc UNREACHABLE.', 'A number or UNREACHABLE.'), ('Thư giãn cạnh theo thứ tự tô-pô.', 'Relax in topological order.'), GS)
def _(n):
    n = max(n, 2); es0 = rdag(n, R(n, 3 * n)); es = [(u, v, R(-1000, 1000)) for u, v in es0]; order, _ = topo(n, es0); g = [[] for _ in range(n + 1)]
    for u, v, w in es: g[u].append((v, w))
    INF = None; d = [INF] * (n + 1); d[1] = 0
    for u in order:
        if d[u] is None: continue
        for v, w in g[u]:
            if d[v] is None or d[u] + w < d[v]: d[v] = d[u] + w
    return gin(n, es), f"{d[n] if d[n] is not None else 'UNREACHABLE'}\n"

@task('graph-bellman-ford', 'hard', 'shortest-paths', ['graph', 'bellman-ford'], 'n ≤ 100, m ≤ 300', ('Bellman–Ford và chu trình âm', 'Bellman–Ford with negative cycles'),
      ('Đồ thị có hướng, cung có thể âm. In khoảng cách ngắn nhất từ 1 tới $n$; in -INF nếu có thể nhỏ tùy ý (chu trình âm nằm trên đường đi), UNREACHABLE nếu không tới được.', 'Shortest 1→n, -INF, or UNREACHABLE.'),
      ('Dòng 1: $n, m$. $m$ dòng $u, v, w$.', 'Line 1: $n\\ m$; then edges.'), ('Một số, -INF hoặc UNREACHABLE.', 'Number, -INF or UNREACHABLE.'),
      ('Chạy $n-1$ vòng, rồi thêm $n$ vòng nữa: đỉnh nào còn giảm được thì lan -INF tới những đỉnh nó tới được.', 'Extra $n$ rounds to spread -INF.'), (2, 6, 20, 60, 100))
def _(n):
    n = max(n, 2); es = [(u, v, R(-20, 100)) for u, v in rgraph(n, R(n, 3 * n), directed=True)]
    d = [None] * (n + 1); d[1] = 0
    for _ in range(n - 1):
        for u, v, w in es:
            if d[u] is not None and (d[v] is None or d[u] + w < d[v]): d[v] = d[u] + w
    neg = [False] * (n + 1)
    for _ in range(n):
        for u, v, w in es:
            if d[u] is not None and (d[v] is None or d[u] + w < d[v]): d[v] = d[u] + w; neg[v] = True
            if neg[u]: neg[v] = True
    ans = 'UNREACHABLE' if d[n] is None else '-INF' if neg[n] else d[n]
    return gin(n, es), f"{ans}\n"

# ================================================================== grids
def rgrid(n, m, p=.25): return [''.join('#' if random.random() < p else '.' for _ in range(m)) for _ in range(n)]
def grin(n, m, g, extra=''): return f"{n} {m}{extra}\n" + ''.join(r + "\n" for r in g)
GRIN = ('Dòng 1: $n, m$. $n$ dòng tiếp, mỗi dòng $m$ ký tự: \'.\' là ô trống, \'#\' là ô cấm.', 'Line 1: $n\\ m$; then $n$ rows of \'.\' and \'#\'.')
NGRIN = ('Dòng 1: $n, m$. $n$ dòng tiếp, mỗi dòng $m$ số nguyên.', 'Line 1: $n\\ m$; then the number grid.')
GRS = (1, 4, 15, 40, 80)
D4 = ((1, 0), (-1, 0), (0, 1), (0, -1))
D8 = D4 + ((1, 1), (1, -1), (-1, 1), (-1, -1))
def gsize(s): return max(1, s), max(1, R(max(1, s // 2), s))
def regions(g, ch, dirs):
    n, m = len(g), len(g[0]); seen = [[False] * m for _ in range(n)]; out = []
    for i in range(n):
        for j in range(m):
            if g[i][j] != ch or seen[i][j]: continue
            seen[i][j] = True; st = [(i, j)]; cells = []
            while st:
                x, y = st.pop(); cells.append((x, y))
                for dx, dy in dirs:
                    a, b = x + dx, y + dy
                    if 0 <= a < n and 0 <= b < m and not seen[a][b] and g[a][b] == ch: seen[a][b] = True; st.append((a, b))
            out.append(cells)
    return out

@task('grid-regions', 'easy', 'graph', ['grid', 'dfs'], 'n, m ≤ 80', ('Đếm vùng trống', 'Count empty regions'),
      ('Đếm số vùng liên thông (4 hướng) gồm các ô trống.', 'Count 4-connected regions of empty cells.'), GRIN, ONE, ('DFS/BFS loang trên lưới.', 'Flood fill.'), GRS)
def _(s):
    n, m = gsize(s); g = rgrid(n, m, .4); return grin(n, m, g), f"{len(regions(g, '.', D4))}\n"

@task('grid-largest-region', 'easy', 'graph', ['grid', 'dfs'], 'n, m ≤ 80', ('Vùng trống lớn nhất', 'Largest empty region'),
      ('In số ô của vùng trống liên thông (4 hướng) lớn nhất, 0 nếu không có ô trống.', 'Size of the largest region.'), GRIN, ONE, ('Loang và đếm.', 'Flood fill and count.'), GRS)
def _(s):
    n, m = gsize(s); g = rgrid(n, m, .45); r = regions(g, '.', D4); return grin(n, m, g), f"{max((len(c) for c in r), default=0)}\n"

@task('grid-regions-8', 'easy', 'graph', ['grid', 'dfs'], 'n, m ≤ 80', ('Đếm đảo (8 hướng)', 'Count islands (8 directions)'),
      ('Các ô \'#\' là đất. Hai ô đất kề nhau nếu chung cạnh hoặc chung đỉnh. Đếm số đảo.', 'Count 8-connected regions of \'#\'.'), GRIN, ONE, ('Loang 8 hướng.', '8-direction flood fill.'), GRS)
def _(s):
    n, m = gsize(s); g = rgrid(n, m, .3); return grin(n, m, g), f"{len(regions(g, '#', D8))}\n"

def grid_bfs(g, sx, sy, cost01=False, n=None, m=None):
    n, m = len(g), len(g[0]); d = [[None] * m for _ in range(n)]; d[sx][sy] = 0; q = deque([(sx, sy)])
    while q:
        x, y = q.popleft()
        for dx, dy in D4:
            a, b = x + dx, y + dy
            if not (0 <= a < n and 0 <= b < m): continue
            c = (1 if g[a][b] == '#' else 0) if cost01 else 1
            if not cost01 and g[a][b] == '#': continue
            if d[a][b] is None or d[x][y] + c < d[a][b]:
                d[a][b] = d[x][y] + c
                (q.appendleft if c == 0 and cost01 else q.append)((a, b))
    return d

@task('grid-shortest', 'easy', 'graph', ['grid', 'bfs'], 'n, m ≤ 80', ('Đường đi ngắn nhất trên lưới', 'Shortest path on a grid'),
      ('Đi từ ô $(1,1)$ tới ô $(n,m)$, mỗi bước sang ô trống chung cạnh. In số bước ít nhất hoặc $-1$. Hai ô đầu cuối luôn trống.', 'Fewest steps from top-left to bottom-right, or -1.'), GRIN, ONE, ('BFS.', 'BFS.'), GRS)
def _(s):
    n, m = gsize(s); g = rgrid(n, m, .3); g[0] = '.' + g[0][1:]; g[-1] = g[-1][:-1] + '.'; d = grid_bfs(g, 0, 0)
    return grin(n, m, g), f"{d[-1][-1] if d[-1][-1] is not None else -1}\n"

@task('grid-break-walls', 'medium', 'bfs-variants', ['grid', '0-1-bfs'], 'n, m ≤ 80', ('Phá ít tường nhất', 'Break the fewest walls'),
      ('Đi từ $(1,1)$ tới $(n,m)$; bước vào ô \'#\' tốn 1 lần phá tường, ô \'.\' miễn phí. In số lần phá ít nhất. Hai ô đầu cuối luôn trống.', 'Min walls entered from top-left to bottom-right.'), GRIN, ONE, ('BFS 0-1.', '0-1 BFS.'), GRS)
def _(s):
    n, m = gsize(s); g = rgrid(n, m, .45); g[0] = '.' + g[0][1:]; g[-1] = g[-1][:-1] + '.'
    n_, m_ = n, m; dist = {(0, 0): 0}; pq = [(0, 0, 0)]
    while pq:
        c, x, y = heapq.heappop(pq)
        if c > dist[(x, y)]: continue
        for dx, dy in D4:
            a, b = x + dx, y + dy
            if 0 <= a < n_ and 0 <= b < m_:
                nc = c + (g[a][b] == '#')
                if nc < dist.get((a, b), 10**9): dist[(a, b)] = nc; heapq.heappush(pq, (nc, a, b))
    return grin(n, m, g), f"{dist[(n - 1, m - 1)]}\n"

@task('grid-paths-count', 'easy', 'dp', ['grid', 'dp'], 'n, m ≤ 80', ('Đếm đường đi trên lưới', 'Count grid paths'),
      ('Chỉ được đi sang phải hoặc xuống dưới, không vào ô \'#\'. Đếm số đường đi từ $(1,1)$ tới $(n,m)$ modulo $10^9+7$.', 'Right/down paths avoiding walls, mod $10^9+7$.'), GRIN, ONE, ('$f_{i,j} = f_{i-1,j} + f_{i,j-1}$.', 'Standard grid DP.'), GRS)
def _(s):
    n, m = gsize(s); g = rgrid(n, m, .15); f = [[0] * m for _ in range(n)]
    for i in range(n):
        for j in range(m):
            if g[i][j] == '#': continue
            f[i][j] = 1 if i == j == 0 else ((f[i - 1][j] if i else 0) + (f[i][j - 1] if j else 0)) % MOD
    return grin(n, m, g), f"{f[-1][-1]}\n"

def ngrid(n, m, lo=-50, hi=50): return [[R(lo, hi) for _ in range(m)] for _ in range(n)]
def ngin(n, m, a, extra=''): return f"{n} {m}{extra}\n" + ''.join(arr(r) + "\n" for r in a)

@task('grid-min-path-sum', 'easy', 'dp', ['grid', 'dp'], 'n, m ≤ 80', ('Đường đi tổng nhỏ nhất', 'Minimum path sum'),
      ('Đi từ $(1,1)$ tới $(n,m)$ chỉ sang phải hoặc xuống. In tổng nhỏ nhất của các ô đi qua.', 'Min sum right/down path.'), NGRIN, ONE, ('DP lưới.', 'Grid DP.'), GRS)
def _(s):
    n, m = gsize(s); a = ngrid(n, m, 0, 100); f = [[0] * m for _ in range(n)]
    for i in range(n):
        for j in range(m):
            f[i][j] = a[i][j] + (0 if i == j == 0 else min(f[i - 1][j] if i else 10**18, f[i][j - 1] if j else 10**18))
    return ngin(n, m, a), f"{f[-1][-1]}\n"

@task('grid-max-path-sum', 'easy', 'dp', ['grid', 'dp'], 'n, m ≤ 80', ('Đường đi tổng lớn nhất', 'Maximum path sum'),
      ('Đi từ $(1,1)$ tới $(n,m)$ chỉ sang phải hoặc xuống. In tổng lớn nhất (ô có thể âm).', 'Max sum right/down path.'), NGRIN, ONE, ('DP lưới.', 'Grid DP.'), GRS)
def _(s):
    n, m = gsize(s); a = ngrid(n, m); f = [[0] * m for _ in range(n)]
    for i in range(n):
        for j in range(m):
            f[i][j] = a[i][j] + (0 if i == j == 0 else max(f[i - 1][j] if i else -10**18, f[i][j - 1] if j else -10**18))
    return ngin(n, m, a), f"{f[-1][-1]}\n"

@task('grid-largest-square', 'medium', 'dp', ['grid', 'dp'], 'n, m ≤ 80', ('Hình vuông trống lớn nhất', 'Largest empty square'),
      ('In cạnh của hình vuông lớn nhất chỉ gồm ô trống (0 nếu không có).', 'Side of the largest all-empty square.'), GRIN, ONE, ('$f_{i,j} = 1 + \\min(f_{i-1,j}, f_{i,j-1}, f_{i-1,j-1})$.', 'Classic square DP.'), GRS)
def _(s):
    n, m = gsize(s); g = rgrid(n, m, .2); f = [[0] * m for _ in range(n)]; best = 0
    for i in range(n):
        for j in range(m):
            if g[i][j] == '.': f[i][j] = 1 + (min(f[i - 1][j], f[i][j - 1], f[i - 1][j - 1]) if i and j else 0); best = max(best, f[i][j])
    return grin(n, m, g), f"{best}\n"

@task('grid-count-squares', 'medium', 'dp', ['grid', 'dp'], 'n, m ≤ 80', ('Đếm hình vuông trống', 'Count empty squares'),
      ('Đếm số hình vuông (mọi kích thước, cạnh song song lưới) chỉ gồm ô trống.', 'Count all-empty squares of every size.'), GRIN, ONE, ('Tổng các giá trị $f_{i,j}$ của DP hình vuông.', 'Sum of the square DP.'), GRS)
def _(s):
    n, m = gsize(s); g = rgrid(n, m, .2); f = [[0] * m for _ in range(n)]; tot = 0
    for i in range(n):
        for j in range(m):
            if g[i][j] == '.': f[i][j] = 1 + (min(f[i - 1][j], f[i][j - 1], f[i - 1][j - 1]) if i and j else 0); tot += f[i][j]
    return grin(n, m, g), f"{tot}\n"

@task('grid-largest-rect', 'hard', 'monotonic-stack', ['grid', 'stack'], 'n, m ≤ 80', ('Hình chữ nhật trống lớn nhất', 'Largest empty rectangle'),
      ('In diện tích hình chữ nhật lớn nhất chỉ gồm ô trống.', 'Area of the largest all-empty rectangle.'), GRIN, ONE, ('Mỗi hàng là một histogram, dùng ngăn xếp đơn điệu.', 'Histogram per row + monotonic stack.'), GRS)
def _(s):
    n, m = gsize(s); g = rgrid(n, m, .2); h = [0] * m; best = 0
    for i in range(n):
        h = [h[j] + 1 if g[i][j] == '.' else 0 for j in range(m)]
        for j in range(m):
            mn = h[j]
            for k in range(j, m):
                mn = min(mn, h[k])
                if mn == 0: break
                best = max(best, mn * (k - j + 1))
    return grin(n, m, g), f"{best}\n"

@task('grid-rect-sum', 'easy', 'prefix-sum', ['grid', 'prefix-sum'], 'n, m ≤ 80, q ≤ 1000', ('Tổng hình chữ nhật', 'Rectangle sum queries'),
      ('Trả lời $q$ truy vấn: tổng các số trong hình chữ nhật từ $(r_1, c_1)$ tới $(r_2, c_2)$.', 'Sum over sub-rectangles.'),
      ('Dòng 1: $n, m$. $n$ dòng số. Tiếp theo $q$, rồi $q$ dòng $r_1, c_1, r_2, c_2$.', 'Grid, then $q$ queries.'), QL, ('Tổng tiền tố 2 chiều.', '2D prefix sums.'), GRS)
def _(s):
    n, m = gsize(s); a = ngrid(n, m, -1000, 1000); qs = []
    for _ in range(min(1000, 5 * n * m)):
        r1, r2 = sorted((R(1, n), R(1, n))); c1, c2 = sorted((R(1, m), R(1, m))); qs.append((r1, c1, r2, c2))
    P = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n):
        for j in range(m): P[i + 1][j + 1] = a[i][j] + P[i][j + 1] + P[i + 1][j] - P[i][j]
    return ngin(n, m, a) + f"{len(qs)}\n" + ''.join(f"{a_} {b} {c} {d}\n" for a_, b, c, d in qs), ''.join(f"{P[c][d] - P[a_ - 1][d] - P[c][b - 1] + P[a_ - 1][b - 1]}\n" for a_, b, c, d in qs)

@task('grid-perimeter', 'easy', 'graph', ['grid', 'simulation'], 'n, m ≤ 80', ('Chu vi các ô đất', 'Perimeter of land cells'),
      ('Mỗi ô \'#\' là một hình vuông đơn vị. Tính tổng chu vi của hình tạo bởi mọi ô \'#\' (cạnh chung giữa hai ô \'#\' không tính).', 'Perimeter of the union of \'#\' cells.'), GRIN, ONE,
      ('Mỗi ô \'#\' góp 4, trừ 2 cho mỗi cặp ô \'#\' kề cạnh.', '4 per cell minus 2 per adjacent pair.'), GRS)
def _(s):
    n, m = gsize(s); g = rgrid(n, m, .4); p = 0
    for i in range(n):
        for j in range(m):
            if g[i][j] == '#':
                for dx, dy in D4:
                    a, b = i + dx, j + dy
                    if not (0 <= a < n and 0 <= b < m) or g[a][b] != '#': p += 1
    return grin(n, m, g), f"{p}\n"

@task('grid-holes', 'medium', 'graph', ['grid', 'dfs'], 'n, m ≤ 80', ('Đếm hồ kín', 'Count enclosed regions'),
      ('Đếm số vùng trống liên thông (4 hướng) không chạm biên của lưới.', 'Count empty regions not touching the border.'), GRIN, ONE, ('Loang và kiểm tra có ô nằm trên biên không.', 'Flood fill and check the border.'), GRS)
def _(s):
    n, m = gsize(s); g = rgrid(n, m, .5)
    c = sum(1 for r in regions(g, '.', D4) if all(0 < x < n - 1 and 0 < y < m - 1 for x, y in r))
    return grin(n, m, g), f"{c}\n"

@task('grid-knight', 'easy', 'bfs-variants', ['grid', 'bfs'], 'n, m ≤ 80', ('Quân mã trên bàn cờ', 'Knight distance'),
      ('Bàn cờ $n \\times m$ có ô cấm. Quân mã đi từ $(1,1)$ tới $(n,m)$. In số nước ít nhất hoặc $-1$. Hai ô đầu cuối trống.', 'Fewest knight moves, or -1.'), GRIN, ONE, ('BFS với 8 nước đi của mã.', 'BFS with knight moves.'), GRS)
def _(s):
    n, m = gsize(s); g = rgrid(n, m, .2); g[0] = '.' + g[0][1:]; g[-1] = g[-1][:-1] + '.'
    K = [(1, 2), (2, 1), (-1, 2), (-2, 1), (1, -2), (2, -1), (-1, -2), (-2, -1)]; d = {(0, 0): 0}; q = deque([(0, 0)])
    while q:
        x, y = q.popleft()
        for dx, dy in K:
            a, b = x + dx, y + dy
            if 0 <= a < n and 0 <= b < m and g[a][b] == '.' and (a, b) not in d: d[(a, b)] = d[(x, y)] + 1; q.append((a, b))
    return grin(n, m, g), f"{d.get((n - 1, m - 1), -1)}\n"

@task('grid-max-subrect', 'hard', 'dp', ['grid', 'kadane'], 'n, m ≤ 50', ('Hình chữ nhật con tổng lớn nhất', 'Maximum-sum sub-rectangle'),
      ('In tổng lớn nhất của một hình chữ nhật con khác rỗng.', 'Max sum of a non-empty sub-rectangle.'), NGRIN, ONE, ('Cố định cặp hàng, chạy Kadane trên tổng cột, $O(n^2m)$.', 'Fix two rows, Kadane over columns.'), (1, 4, 12, 30, 50))
def _(s):
    n, m = gsize(s); a = ngrid(n, m); best = -10**18
    for i in range(n):
        col = [0] * m
        for k in range(i, n):
            for j in range(m): col[j] += a[k][j]
            cur = -10**18
            for x in col: cur = max(x, cur + x); best = max(best, cur)
    return ngin(n, m, a), f"{best}\n"

@task('grid-k-breaks', 'hard', 'bfs-variants', ['grid', 'bfs', 'state'], 'n, m ≤ 40, K ≤ 5', ('Đường ngắn nhất được phá K tường', 'Shortest path with K wall breaks'),
      ('Đi từ $(1,1)$ tới $(n,m)$, được đi vào tối đa $K$ ô \'#\'. In số bước ít nhất hoặc $-1$. Hai ô đầu cuối trống.', 'Fewest steps entering at most $K$ walls.'),
      ('Dòng 1: $n, m, K$. $n$ dòng lưới.', 'Line 1: $n\\ m\\ K$; grid.'), ONE, ('BFS trên trạng thái (ô, số tường đã phá).', 'BFS over (cell, breaks used).'), (1, 4, 12, 25, 40))
def _(s):
    n, m = gsize(s); g = rgrid(n, m, .5); g[0] = '.' + g[0][1:]; g[-1] = g[-1][:-1] + '.'; K = R(0, 5)
    d = {(0, 0, 0): 0}; q = deque([(0, 0, 0)]); ans = -1
    while q:
        x, y, k = q.popleft()
        if (x, y) == (n - 1, m - 1): ans = d[(x, y, k)]; break
        for dx, dy in D4:
            a, b = x + dx, y + dy
            if 0 <= a < n and 0 <= b < m:
                nk = k + (g[a][b] == '#')
                if nk <= K and (a, b, nk) not in d: d[(a, b, nk)] = d[(x, y, k)] + 1; q.append((a, b, nk))
    return grin(n, m, g, f" {K}"), f"{ans}\n"

# ================================================================== DP
AIN = ('Dòng 1: $n$. Dòng 2: $n$ số nguyên $a_1..a_n$.', 'Line 1: $n$. Line 2: $a_1..a_n$.')
AS = (1, 5, 50, 500, 2000)
def ra(n, lo=-100, hi=100): return [R(lo, hi) for _ in range(n)]
def ain(a, extra=''): return f"{len(a)}{extra}\n{arr(a)}\n"
KIN = ('Dòng 1: $n, W$. $n$ dòng tiếp, mỗi dòng $w_i, v_i$ (khối lượng, giá trị).', 'Line 1: $n\\ W$; then $n$ lines $w_i\\ v_i$.')

def knap_gen(n, bounded=False):
    W = R(1, 1000); items = [(R(1, 100), R(1, 1000)) + ((R(1, 5),) if bounded else ()) for _ in range(n)]
    return W, items

@task('knapsack-01', 'medium', 'classic-dp', ['dp', 'knapsack'], 'n ≤ 100, W ≤ 1000', ('Cái túi 0/1', '0/1 knapsack'),
      ('Mỗi đồ vật dùng tối đa một lần. Chọn đồ vật có tổng khối lượng không quá $W$ để tổng giá trị lớn nhất.', 'Each item at most once; maximize value within capacity $W$.'), KIN, ONE,
      ('$f_c = \\max(f_c, f_{c-w} + v)$, duyệt $c$ giảm dần.', 'Iterate capacity downward.'), (1, 5, 20, 60, 100))
def _(n):
    W, it = knap_gen(n); f = [0] * (W + 1)
    for w, v in it:
        for c in range(W, w - 1, -1): f[c] = max(f[c], f[c - w] + v)
    return f"{n} {W}\n" + ''.join(f"{w} {v}\n" for w, v in it), f"{f[W]}\n"

@task('knapsack-unbounded', 'medium', 'classic-dp', ['dp', 'knapsack'], 'n ≤ 100, W ≤ 1000', ('Cái túi không giới hạn', 'Unbounded knapsack'),
      ('Mỗi đồ vật dùng bao nhiêu lần cũng được. Tổng khối lượng không quá $W$, tối đa tổng giá trị.', 'Unlimited copies; maximize value.'), KIN, ONE, ('Duyệt $c$ tăng dần.', 'Iterate capacity upward.'), (1, 5, 20, 60, 100))
def _(n):
    W, it = knap_gen(n); f = [0] * (W + 1)
    for w, v in it:
        for c in range(w, W + 1): f[c] = max(f[c], f[c - w] + v)
    return f"{n} {W}\n" + ''.join(f"{w} {v}\n" for w, v in it), f"{f[W]}\n"

@task('knapsack-bounded', 'hard', 'classic-dp', ['dp', 'knapsack'], 'n ≤ 60, W ≤ 1000, c_i ≤ 5', ('Cái túi có giới hạn số lượng', 'Bounded knapsack'),
      ('Đồ vật $i$ có $c_i$ bản. Tổng khối lượng không quá $W$, tối đa tổng giá trị.', 'Item $i$ has $c_i$ copies.'),
      ('Dòng 1: $n, W$. $n$ dòng $w_i, v_i, c_i$.', 'Line 1: $n\\ W$; then $w_i\\ v_i\\ c_i$.'), ONE, ('Tách số lượng theo lũy thừa của 2 rồi làm cái túi 0/1.', 'Binary splitting into 0/1 items.'), (1, 5, 15, 40, 60))
def _(n):
    W, it = knap_gen(n, True); f = [0] * (W + 1)
    for w, v, c in it:
        for _ in range(c):
            for cap in range(W, w - 1, -1): f[cap] = max(f[cap], f[cap - w] + v)
    return f"{n} {W}\n" + ''.join(f"{w} {v} {c}\n" for w, v, c in it), f"{f[W]}\n"

CIN = ('Dòng 1: $n, S$. Dòng 2: $n$ mệnh giá đôi một khác nhau.', 'Line 1: $n\\ S$; line 2: coin values.')
def coins(n): n = min(n, 30); return sorted(random.sample(range(1, 60), n)), R(0, 3000)

@task('coin-ways', 'medium', 'classic-dp', ['dp', 'coins'], 'n ≤ 30, S ≤ 3000', ('Số cách đổi tiền', 'Coin change: ways'),
      ('Đếm số cách tạo tổng $S$ từ các đồng xu (mỗi loại không giới hạn, không tính thứ tự), modulo $10^9+7$.', 'Combinations summing to $S$ mod $10^9+7$.'), CIN, ONE, ('Duyệt từng loại xu ở vòng ngoài.', 'Coins in the outer loop.'), (1, 3, 8, 20, 30))
def _(n):
    c, S = coins(n); f = [1] + [0] * S
    for x in c:
        for s in range(x, S + 1): f[s] = (f[s] + f[s - x]) % MOD
    return f"{len(c)} {S}\n{arr(c)}\n", f"{f[S]}\n"

@task('coin-ordered', 'medium', 'classic-dp', ['dp', 'coins'], 'n ≤ 30, S ≤ 3000', ('Số dãy đồng xu có tổng S', 'Coin change: ordered ways'),
      ('Đếm số dãy (có thứ tự) các đồng xu có tổng $S$, modulo $10^9+7$.', 'Ordered sequences summing to $S$.'), CIN, ONE, ('Duyệt tổng ở vòng ngoài.', 'Sum in the outer loop.'), (1, 3, 8, 20, 30))
def _(n):
    c, S = coins(n); f = [1] + [0] * S
    for s in range(1, S + 1): f[s] = sum(f[s - x] for x in c if x <= s) % MOD
    return f"{len(c)} {S}\n{arr(c)}\n", f"{f[S]}\n"

@task('coin-min', 'easy', 'classic-dp', ['dp', 'coins'], 'n ≤ 30, S ≤ 3000', ('Ít đồng xu nhất', 'Fewest coins'),
      ('In số đồng xu ít nhất có tổng đúng $S$, hoặc $-1$.', 'Fewest coins summing to $S$, or -1.'), CIN, ONE, ('$f_s = 1 + \\min f_{s-x}$.', 'Classic DP.'), (1, 3, 8, 20, 30))
def _(n):
    c, S = coins(n); c = [x for x in c if x > 1] or c; INF = 10**9; f = [0] + [INF] * S
    for s in range(1, S + 1): f[s] = min([f[s - x] + 1 for x in c if x <= s] + [INF])
    return f"{len(c)} {S}\n{arr(c)}\n", f"{f[S] if f[S] < INF else -1}\n"

def lis_len(a, strict=True):
    t = []
    for x in a:
        i = (bisect.bisect_left if strict else bisect.bisect_right)(t, x)
        if i == len(t): t.append(x)
        else: t[i] = x
    return len(t)

@task('lis-length', 'medium', 'classic-dp', ['dp', 'lis', 'binary-search'], 'n ≤ 2000', ('Dãy con tăng dài nhất', 'Longest increasing subsequence'),
      ('In độ dài dãy con tăng chặt dài nhất.', 'Length of the longest strictly increasing subsequence.'), AIN, ONE, ('Patience sorting $O(n \\log n)$.', 'Patience sorting.'), AS)
def _(n):
    a = ra(n, 1, max(2, n)); return ain(a), f"{lis_len(a)}\n"

@task('lnds-length', 'medium', 'classic-dp', ['dp', 'lis'], 'n ≤ 2000', ('Dãy con không giảm dài nhất', 'Longest non-decreasing subsequence'),
      ('In độ dài dãy con không giảm dài nhất.', 'Longest non-decreasing subsequence.'), AIN, ONE, ('Như LIS nhưng dùng upper_bound.', 'LIS with upper_bound.'), AS)
def _(n):
    a = ra(n, 1, 20); return ain(a), f"{lis_len(a, False)}\n"

@task('lis-count', 'hard', 'classic-dp', ['dp', 'lis', 'counting'], 'n ≤ 2000', ('Đếm dãy con tăng dài nhất', 'Count longest increasing subsequences'),
      ('Đếm số dãy con tăng chặt có độ dài lớn nhất (theo vị trí), modulo $10^9+7$.', 'Number of LIS, mod $10^9+7$.'), AIN, ONE, ('DP $O(n^2)$ lưu (độ dài, số cách), hoặc BIT theo giá trị.', '$O(n^2)$ or BIT.'), AS)
def _(n):
    a = ra(n, 1, max(2, n // 2)); L = [1] * n; C = [1] * n
    for i in range(n):
        for j in range(i):
            if a[j] < a[i]:
                if L[j] + 1 > L[i]: L[i] = L[j] + 1; C[i] = C[j]
                elif L[j] + 1 == L[i]: C[i] = (C[i] + C[j]) % MOD
    m = max(L); return ain(a), f"{sum(C[i] for i in range(n) if L[i] == m) % MOD}\n"

@task('max-sum-is', 'medium', 'classic-dp', ['dp', 'lis'], 'n ≤ 2000', ('Dãy con tăng có tổng lớn nhất', 'Maximum-sum increasing subsequence'),
      ('In tổng lớn nhất của một dãy con tăng chặt (các phần tử dương).', 'Max sum of a strictly increasing subsequence.'), AIN, ONE, ('$f_i = a_i + \\max_{j<i, a_j<a_i} f_j$, có thể dùng BIT.', 'DP, optionally with a BIT.'), AS)
def _(n):
    a = ra(n, 1, 1000); f = []
    for i in range(n): f.append(a[i] + max([f[j] for j in range(i) if a[j] < a[i]] + [0]))
    return ain(a), f"{max(f)}\n"

@task('lcs', 'medium', 'classic-dp', ['dp', 'lcs', 'string'], '|s|, |t| ≤ 1000', ('Xâu con chung dài nhất', 'Longest common subsequence'),
      ('Cho hai xâu $s, t$. In độ dài dãy con chung dài nhất.', 'LCS length of two strings.'), ('Hai dòng: $s$ và $t$.', 'Two lines: $s$, $t$.'), ONE, ('DP bảng $O(|s||t|)$.', 'Table DP.'), (1, 5, 50, 300, 1000))
def _(n):
    k = R(2, 4); s = ''.join(random.choice('abcd'[:k]) for _ in range(n)); t = ''.join(random.choice('abcd'[:k]) for _ in range(R(1, n)))
    p = [0] * (len(t) + 1)
    for c in s:
        q = [0] * (len(t) + 1)
        for j in range(len(t)): q[j + 1] = p[j] + 1 if c == t[j] else max(p[j + 1], q[j])
        p = q
    return f"{s}\n{t}\n", f"{p[-1]}\n"

@task('edit-distance', 'medium', 'classic-dp', ['dp', 'string'], '|s|, |t| ≤ 1000', ('Khoảng cách chỉnh sửa', 'Edit distance'),
      ('Số phép chèn, xoá, thay ký tự ít nhất để biến $s$ thành $t$.', 'Levenshtein distance.'), ('Hai dòng: $s$ và $t$.', 'Two lines: $s$, $t$.'), ONE, ('DP bảng.', 'Table DP.'), (1, 5, 50, 300, 1000))
def _(n):
    s = ''.join(random.choice('abc') for _ in range(n)); t = ''.join(random.choice('abc') for _ in range(R(1, n)))
    p = list(range(len(t) + 1))
    for i, c in enumerate(s):
        q = [i + 1] + [0] * len(t)
        for j in range(len(t)): q[j + 1] = min(p[j] + (c != t[j]), p[j + 1] + 1, q[j] + 1)
        p = q
    return f"{s}\n{t}\n", f"{p[-1]}\n"

@task('max-subarray', 'easy', 'classic-dp', ['dp', 'kadane'], 'n ≤ 2000', ('Đoạn con tổng lớn nhất', 'Maximum subarray sum'),
      ('In tổng lớn nhất của một đoạn con liên tiếp khác rỗng.', 'Kadane.'), AIN, ONE, ('Thuật toán Kadane.', 'Kadane.'), AS)
def _(n):
    a = ra(n); best = cur = a[0]
    for x in a[1:]: cur = max(x, cur + x); best = max(best, cur)
    return ain(a), f"{best}\n"

@task('max-subarray-one-del', 'medium', 'classic-dp', ['dp', 'kadane'], 'n ≤ 2000', ('Đoạn con tổng lớn nhất được xoá một phần tử', 'Max subarray with one deletion'),
      ('Chọn một đoạn con liên tiếp, được xoá tối đa một phần tử trong đoạn (đoạn sau khi xoá phải khác rỗng). In tổng lớn nhất.', 'Max subarray sum allowing one deletion.'), AIN, ONE,
      ('DP hai trạng thái: chưa xoá / đã xoá.', 'Two-state DP.'), AS)
def _(n):
    a = ra(n); f0 = a[0]; f1 = -10**18; best = a[0]
    for x in a[1:]:
        f1 = max(f1 + x, f0); f0 = max(f0 + x, x); best = max(best, f0, f1)
    return ain(a), f"{best}\n"

@task('house-robber', 'easy', 'classic-dp', ['dp'], 'n ≤ 2000', ('Chọn các phần tử không kề nhau', 'Non-adjacent maximum sum'),
      ('Chọn một số phần tử (có thể không chọn) sao cho không có hai phần tử kề nhau, tổng lớn nhất. Các số không âm.', 'Max sum with no two adjacent.'), AIN, ONE, ('$f_i = \\max(f_{i-1}, f_{i-2} + a_i)$.', 'Classic DP.'), AS)
def _(n):
    a = ra(n, 0, 1000); x = y = 0
    for v in a: x, y = max(x, y + v), x
    return ain(a), f"{x}\n"

@task('house-robber-circle', 'medium', 'classic-dp', ['dp'], 'n ≤ 2000', ('Chọn không kề nhau trên vòng tròn', 'Non-adjacent on a circle'),
      ('Như bài trước nhưng $a_1$ và $a_n$ cũng được coi là kề nhau (khi $n \\ge 2$).', 'Same, but the array is circular.'), AIN, ONE, ('Giải hai lần: bỏ $a_1$, hoặc bỏ $a_n$.', 'Run twice: without $a_1$, without $a_n$.'), AS)
def _(n):
    a = ra(n, 0, 1000)
    def lin(b):
        x = y = 0
        for v in b: x, y = max(x, y + v), x
        return x
    return ain(a), f"{a[0] if n == 1 else max(lin(a[1:]), lin(a[:-1]))}\n"

@task('stairs-k', 'easy', 'classic-dp', ['dp', 'prefix-sum'], 'n ≤ 10^5, k ≤ 100', ('Leo cầu thang k bước', 'Stairs with up to k steps'),
      ('Mỗi lần leo $1..k$ bậc. Đếm số cách leo đúng $n$ bậc, modulo $10^9+7$.', 'Ways to climb $n$ with steps $1..k$.'), ('Một dòng: $n, k$.', 'One line: $n\\ k$.'), ONE, ('$f_n = \\sum_{j=1}^{k} f_{n-j}$ với tổng trượt.', 'Sliding-window sum.'), (1, 10, 1000, 30000, 100000))
def _(n):
    k = R(1, 100); f = [1] + [0] * n; s = 1
    for i in range(1, n + 1):
        f[i] = s % MOD; s += f[i]
        if i - k >= 0: s -= f[i - k]
    return f"{n} {k}\n", f"{f[n]}\n"

@task('partition-equal', 'medium', 'classic-dp', ['dp', 'subset-sum', 'bitset'], 'n ≤ 100, a_i ≤ 100', ('Chia hai phần bằng nhau', 'Equal-sum partition'),
      ('In YES nếu chia được dãy thành hai nhóm có tổng bằng nhau, ngược lại NO.', 'YES if the array splits into two equal sums.'), AIN, ('YES hoặc NO.', 'YES or NO.'), ('Subset sum tới $S/2$, có thể dùng bitset.', 'Subset sum / bitset.'), (1, 4, 20, 60, 100))
def _(n):
    a = ra(n, 1, 100); S = sum(a); b = 1
    for x in a: b |= b << x
    return ain(a), ("YES" if S % 2 == 0 and b >> (S // 2) & 1 else "NO") + "\n"

@task('subset-sum-count', 'medium', 'classic-dp', ['dp', 'subset-sum'], 'n ≤ 100, S ≤ 5000', ('Đếm tập con có tổng S', 'Count subsets with sum S'),
      ('Đếm số tập con (theo vị trí) có tổng bằng $S$, modulo $10^9+7$.', 'Subsets with sum $S$.'), ('Dòng 1: $n, S$. Dòng 2: dãy dương.', 'Line 1: $n\\ S$; line 2: array.'), ONE, ('Cái túi đếm 0/1.', '0/1 counting DP.'), (1, 4, 20, 60, 100))
def _(n):
    a = ra(n, 1, 100); S = R(0, min(5000, sum(a))); f = [1] + [0] * S
    for x in a:
        for s in range(S, x - 1, -1): f[s] = (f[s] + f[s - x]) % MOD
    return ain(a, f" {S}"), f"{f[S]}\n"

@task('min-partition-diff', 'medium', 'classic-dp', ['dp', 'subset-sum'], 'n ≤ 100, a_i ≤ 100', ('Chia hai nhóm chênh lệch ít nhất', 'Minimum partition difference'),
      ('Chia dãy thành hai nhóm (có thể rỗng) để hiệu hai tổng nhỏ nhất. In hiệu đó.', 'Minimize the difference of the two group sums.'), AIN, ONE, ('Subset sum rồi tìm tổng gần $S/2$ nhất.', 'Subset sum near $S/2$.'), (1, 4, 20, 60, 100))
def _(n):
    a = ra(n, 1, 100); S = sum(a); b = 1
    for x in a: b |= b << x
    return ain(a), f"{min(abs(S - 2 * s) for s in range(S + 1) if b >> s & 1)}\n"

@task('matrix-chain', 'hard', 'open-close-interval-dp', ['dp', 'interval-dp'], 'n ≤ 100', ('Nhân dãy ma trận', 'Matrix chain multiplication'),
      ('Ma trận $i$ có kích thước $d_{i-1} \\times d_i$. In số phép nhân vô hướng ít nhất để nhân cả dãy.', 'Min scalar multiplications.'),
      ('Dòng 1: $n$ (số ma trận). Dòng 2: $n+1$ số $d_0..d_n$.', 'Line 1: $n$; line 2: $d_0..d_n$.'), ONE, ('DP đoạn $O(n^3)$.', 'Interval DP.'), (1, 3, 10, 40, 100))
def _(n):
    d = [R(1, 100) for _ in range(n + 1)]; f = [[0] * n for _ in range(n)]
    for L in range(2, n + 1):
        for i in range(n - L + 1):
            j = i + L - 1; f[i][j] = min(f[i][k] + f[k + 1][j] + d[i] * d[k + 1] * d[j + 1] for k in range(i, j))
    return f"{n}\n{arr(d)}\n", f"{f[0][n - 1]}\n"

@task('palindrome-cuts', 'medium', 'classic-dp', ['dp', 'string', 'palindrome'], '|s| ≤ 1000', ('Cắt xâu thành các palindrome', 'Palindrome partitioning'),
      ('In số lần cắt ít nhất để mọi mảnh đều là palindrome.', 'Fewest cuts into palindromes.'), ('Một dòng: $s$.', 'One line: $s$.'), ONE, ('Tính bảng palindrome rồi DP, $O(n^2)$.', 'Palindrome table + DP.'), (1, 5, 50, 300, 1000))
def _(n):
    s = ''.join(random.choice('ab' if random.random() < .5 else 'abc') for _ in range(n)); f = [-1] + [10**9] * n
    for c in range(n):
        for l, r in ((c, c), (c, c + 1)):
            while l >= 0 and r < n and s[l] == s[r]: f[r + 1] = min(f[r + 1], f[l] + 1); l -= 1; r += 1
    return f"{s}\n", f"{f[n]}\n"

@task('merge-stones', 'hard', 'open-close-interval-dp', ['dp', 'interval-dp'], 'n ≤ 100', ('Gộp đống sỏi', 'Merging stones'),
      ('Mỗi lần gộp hai đống kề nhau, chi phí bằng tổng của hai đống. In chi phí nhỏ nhất để gộp thành một đống.', 'Min cost to merge adjacent piles into one.'), AIN, ONE, ('DP đoạn với tổng tiền tố.', 'Interval DP with prefix sums.'), (1, 3, 10, 40, 100))
def _(n):
    a = ra(n, 1, 1000); P = [0]
    for x in a: P.append(P[-1] + x)
    f = [[0] * n for _ in range(n)]
    for L in range(2, n + 1):
        for i in range(n - L + 1):
            j = i + L - 1; f[i][j] = min(f[i][k] + f[k + 1][j] for k in range(i, j)) + P[j + 1] - P[i]
    return ain(a), f"{f[0][n - 1]}\n"

@task('brackets-fill', 'medium', 'classic-dp', ['dp', 'brackets'], '|s| ≤ 1000', ('Điền dấu ? thành ngoặc đúng', 'Fill ? to get balanced brackets'),
      ('Xâu gồm \'(\', \')\' và \'?\'. Đếm số cách thay mỗi \'?\' bằng một ngoặc để được dãy ngoặc đúng, modulo $10^9+7$.', 'Count balanced completions.'), ('Một dòng: $s$.', 'One line: $s$.'), ONE,
      ('DP theo số ngoặc mở đang chờ.', 'DP over the open-bracket balance.'), (2, 6, 40, 300, 1000))
def _(n):
    s = ''.join(random.choice('(()??') for _ in range(n)); f = [1] + [0] * (n + 1)
    for c in s:
        g = [0] * (n + 2)
        for b in range(n + 1):
            if not f[b]: continue
            if c in '(?': g[b + 1] = (g[b + 1] + f[b]) % MOD
            if c in ')?' and b: g[b - 1] = (g[b - 1] + f[b]) % MOD
        f = g
    return f"{s}\n", f"{f[0]}\n"

def digits_count(N, ok_digit_seq):
    """brute helper not used"""

@task('digit-sum-count', 'hard', 'dp-digit', ['dp', 'digit-dp'], 'N ≤ 10^18, S ≤ 200', ('Đếm số có tổng chữ số S', 'Numbers with digit sum S'),
      ('Đếm số nguyên trong $[1, N]$ có tổng chữ số bằng $S$.', 'Count $x\\in[1,N]$ with digit sum $S$.'), ('Một dòng: $N, S$.', 'One line: $N\\ S$.'), ONE, ('Digit DP (vị trí, tổng, đã nhỏ hơn chưa).', 'Digit DP.'), (1, 2, 5, 12, 18))
def _(k):
    N = R(1, 10**k); S = R(1, 9 * len(str(N))); d = list(map(int, str(N)))
    @lru_cache(None)
    def f(i, s, tight):
        if s < 0: return 0
        if i == len(d): return 1 if s == 0 else 0
        return sum(f(i + 1, s - x, tight and x == d[i]) for x in range((d[i] if tight else 9) + 1))
    return f"{N} {S}\n", f"{f(0, S, True)}\n"

@task('no-adjacent-equal-digits', 'hard', 'dp-digit', ['dp', 'digit-dp'], '0 ≤ L ≤ R ≤ 10^18', ('Số không có hai chữ số kề bằng nhau', 'No two adjacent equal digits'),
      ('Đếm số nguyên trong $[L, R]$ mà không có hai chữ số liền kề bằng nhau.', 'Count numbers in $[L,R]$ with no equal adjacent digits.'), ('Một dòng: $L, R$.', 'One line: $L\\ R$.'), ONE,
      ('Digit DP với trạng thái chữ số trước và cờ "đã bắt đầu".', 'Digit DP with the previous digit.'), (1, 2, 5, 12, 18))
def _(k):
    def cnt(N):
        if N < 0: return 0
        d = list(map(int, str(N)))
        @lru_cache(None)
        def f(i, prev, tight, started):
            if i == len(d): return 1
            r = 0
            for x in range((d[i] if tight else 9) + 1):
                if started and x == prev: continue
                r += f(i + 1, x, tight and x == d[i], started or x > 0)
            return r
        return f(0, -1, True, False)
    a, b = sorted((R(0, 10**k), R(0, 10**k))); return f"{a} {b}\n", f"{cnt(b) - cnt(a - 1)}\n"

@task('nondecreasing-digits', 'medium', 'dp-digit', ['dp', 'digit-dp'], 'N ≤ 10^18', ('Số có chữ số không giảm', 'Numbers with non-decreasing digits'),
      ('Đếm số nguyên trong $[1, N]$ có các chữ số không giảm từ trái sang phải.', 'Count $x\\in[1,N]$ with non-decreasing digits.'), ('Một dòng: $N$.', 'One line: $N$.'), ONE, ('Digit DP với chữ số trước.', 'Digit DP.'), (1, 2, 5, 12, 18))
def _(k):
    N = R(1, 10**k); d = list(map(int, str(N)))
    @lru_cache(None)
    def f(i, prev, tight):
        if i == len(d): return 1
        return sum(f(i + 1, x, tight and x == d[i]) for x in range(prev, (d[i] if tight else 9) + 1))
    return f"{N}\n", f"{f(0, 0, True) - 1}\n"

def mat_in(n, M): return f"{n}\n" + ''.join(arr(r) + "\n" for r in M)
MIN_ = ('Dòng 1: $n$. $n$ dòng tiếp, mỗi dòng $n$ số: ma trận chi phí $c_{ij}$.', 'Line 1: $n$; then the $n\\times n$ cost matrix.')

@task('tsp', 'hard', 'dp-bitmask', ['dp', 'bitmask', 'tsp'], 'n ≤ 12', ('Người du lịch (TSP)', 'Travelling salesman'),
      ('Xuất phát từ thành phố 1, đi qua mọi thành phố đúng một lần rồi quay về 1. Chi phí đi từ $i$ tới $j$ là $c_{ij}$. In tổng chi phí nhỏ nhất.', 'Min Hamiltonian cycle cost.'), MIN_, ONE,
      ('DP bitmask $O(2^n n^2)$.', 'Bitmask DP.'), (2, 3, 6, 9, 12))
def _(n):
    c = [[0 if i == j else R(1, 100) for j in range(n)] for i in range(n)]; INF = 10**9; f = [[INF] * n for _ in range(1 << n)]; f[1][0] = 0
    for m in range(1 << n):
        for i in range(n):
            if f[m][i] == INF: continue
            for j in range(n):
                if not m >> j & 1: f[m | 1 << j][j] = min(f[m | 1 << j][j], f[m][i] + c[i][j])
    return mat_in(n, c), f"{min(f[(1 << n) - 1][i] + c[i][0] for i in range(n)) if n > 1 else 0}\n"

@task('assignment-bitmask', 'medium', 'dp-bitmask', ['dp', 'bitmask'], 'n ≤ 12', ('Phân công bằng bitmask', 'Assignment via bitmask DP'),
      ('$n$ người, $n$ việc; người $i$ làm việc $j$ tốn $c_{ij}$. Mỗi người một việc khác nhau, in tổng chi phí nhỏ nhất.', 'Min-cost perfect assignment.'), MIN_, ONE, ('$f[mask]$ = chi phí khi các việc trong mask đã giao cho $|mask|$ người đầu.', 'DP over used jobs.'), (1, 3, 6, 9, 12))
def _(n):
    c = [[R(1, 100) for _ in range(n)] for _ in range(n)]; f = [10**9] * (1 << n); f[0] = 0
    for m in range(1 << n):
        i = bin(m).count('1')
        if i >= n: continue
        for j in range(n):
            if not m >> j & 1: f[m | 1 << j] = min(f[m | 1 << j], f[m] + c[i][j])
    return mat_in(n, c), f"{f[-1]}\n"

@task('hamiltonian-paths', 'hard', 'dp-bitmask', ['dp', 'bitmask', 'graph'], 'n ≤ 12', ('Đếm đường đi Hamilton', 'Count Hamiltonian paths'),
      ('Đồ thị có hướng. Đếm số đường đi từ 1 tới $n$ đi qua mỗi đỉnh đúng một lần.', 'Count Hamiltonian paths from 1 to $n$.'), DIN, ONE, ('DP bitmask $f[mask][v]$.', 'Bitmask DP.'), (2, 3, 6, 9, 12))
def _(n):
    es = rgraph(n, R(n, n * (n - 1) * 2 // 3 + 1), directed=True); g = [[] for _ in range(n)]
    for u, v in es: g[u - 1].append(v - 1)
    f = [[0] * n for _ in range(1 << n)]; f[1][0] = 1
    for m in range(1 << n):
        for u in range(n):
            if f[m][u]:
                for v in g[u]:
                    if not m >> v & 1: f[m | 1 << v][v] += f[m][u]
    return gin(n, es), f"{f[-1][n - 1]}\n"

@task('lcis', 'hard', 'classic-dp', ['dp', 'lis', 'lcs'], 'n, m ≤ 500', ('Dãy con chung tăng dài nhất', 'Longest common increasing subsequence'),
      ('Cho hai dãy $a$ và $b$. In độ dài dãy con chung tăng chặt dài nhất.', 'LCIS length.'), ('Dòng 1: $n$. Dòng 2: $a$. Dòng 3: $m$. Dòng 4: $b$.', 'n, a, m, b.'), ONE, ('DP $O(nm)$ giữ max tốt nhất khi duyệt $b$.', '$O(nm)$ DP.'), (1, 5, 30, 200, 500))
def _(n):
    a = ra(n, 1, 30); b = ra(R(1, n), 1, 30); f = [0] * len(b)
    for x in a:
        cur = 0
        for j, y in enumerate(b):
            if y == x: f[j] = max(f[j], cur + 1)
            elif y < x: cur = max(cur, f[j])
    return f"{n}\n{arr(a)}\n{len(b)}\n{arr(b)}\n", f"{max(f + [0])}\n"

@task('max-product-subarray', 'medium', 'classic-dp', ['dp'], 'n ≤ 2000, |a_i| ≤ 3', ('Đoạn con tích lớn nhất', 'Maximum product subarray'),
      ('In tích lớn nhất của một đoạn con liên tiếp khác rỗng.', 'Max product of a non-empty subarray.'), AIN, ONE, ('Giữ cả tích lớn nhất và nhỏ nhất kết thúc tại $i$.', 'Track max and min ending here.'), (1, 5, 40, 200, 600))
def _(n):
    a = ra(n, -3, 3); hi = lo = best = a[0]
    for x in a[1:]:
        c = (x, hi * x, lo * x); hi, lo = max(c), min(c); best = max(best, hi)
    return ain(a), f"{best}\n"

@task('egg-drop', 'hard', 'classic-dp', ['dp'], 'K ≤ 10, N ≤ 10^4', ('Thả trứng', 'Egg drop'),
      ('Có $K$ quả trứng và tòa nhà $N$ tầng. In số lần thả ít nhất để chắc chắn tìm được tầng cao nhất trứng không vỡ.', 'Minimum drops in the worst case.'), ('Một dòng: $K, N$.', 'One line: $K\\ N$.'), ONE,
      ('$f[t][k]$ = số tầng xử lý được với $t$ lần thả, $k$ trứng: $f[t][k] = f[t-1][k-1] + f[t-1][k] + 1$.', 'Floors coverable with $t$ drops.'), (1, 10, 100, 2000, 10000))
def _(N):
    K = R(1, 10); f = [0] * (K + 1); t = 0
    while f[K] < N:
        t += 1
        for k in range(K, 0, -1): f[k] = f[k] + f[k - 1] + 1
    return f"{K} {N}\n", f"{t}\n"

@task('rod-cutting', 'easy', 'classic-dp', ['dp'], 'n ≤ 2000', ('Cắt thanh gỗ', 'Rod cutting'),
      ('Đoạn dài $i$ bán được $p_i$. Cắt thanh dài $n$ thành các đoạn nguyên để tổng tiền lớn nhất.', 'Max revenue cutting a rod of length $n$.'), ('Dòng 1: $n$. Dòng 2: $p_1..p_n$.', 'Line 1: $n$; line 2: prices.'), ONE, ('$f_i = \\max_j (p_j + f_{i-j})$.', 'Unbounded DP.'), (1, 5, 50, 500, 2000))
def _(n):
    p = ra(n, 1, 1000); f = [0] * (n + 1)
    for i in range(1, n + 1): f[i] = max(p[j - 1] + f[i - j] for j in range(1, i + 1))
    return ain(p), f"{f[n]}\n"

@task('zigzag-subsequence', 'medium', 'classic-dp', ['dp', 'greedy'], 'n ≤ 2000', ('Dãy con răng cưa dài nhất', 'Longest zigzag subsequence'),
      ('Dãy con răng cưa có hiệu liên tiếp đổi dấu luân phiên (khác 0). In độ dài dãy con răng cưa dài nhất (dãy 1 phần tử có độ dài 1).', 'Longest alternating subsequence.'), AIN, ONE,
      ('DP hai trạng thái lên/xuống, hoặc đếm số điểm đổi chiều.', 'Up/down DP.'), AS)
def _(n):
    a = ra(n, 1, 20); up = down = 1
    for i in range(1, n):
        if a[i] > a[i - 1]: up = down + 1
        elif a[i] < a[i - 1]: down = up + 1
    return ain(a), f"{max(up, down)}\n"

@task('weighted-intervals', 'hard', 'classic-dp', ['dp', 'binary-search', 'intervals'], 'n ≤ 2000', ('Lập lịch có trọng số', 'Weighted interval scheduling'),
      ('Có $n$ công việc $[s_i, e_i)$ với tiền công $p_i$. Chọn các việc không giao nhau (được kết thúc đúng lúc việc khác bắt đầu) để tổng tiền lớn nhất.', 'Max profit of non-overlapping jobs.'),
      ('Dòng 1: $n$. $n$ dòng $s_i, e_i, p_i$.', 'Line 1: $n$; then $s\\ e\\ p$.'), ONE, ('Sắp xếp theo thời điểm kết thúc, DP + tìm kiếm nhị phân.', 'Sort by end, DP + binary search.'), AS)
def _(n):
    J = []
    for _ in range(n):
        s = R(0, 10000); J.append((s, s + R(1, 500), R(1, 1000)))
    js = sorted(J, key=lambda x: x[1]); ends = [j[1] for j in js]; f = [0] * (n + 1)
    for i, (s, e, p) in enumerate(js):
        k = bisect.bisect_right(ends, s, 0, i); f[i + 1] = max(f[i], f[k] + p)
    return f"{n}\n" + ''.join(f"{s} {e} {p}\n" for s, e, p in J), f"{f[n]}\n"

@task('frog-k', 'easy', 'classic-dp', ['dp'], 'n ≤ 2000, k ≤ 100', ('Con ếch nhảy tối đa k ô', 'Frog with jumps up to k'),
      ('Ếch ở cột 1, mỗi lần nhảy từ $i$ tới $j \\in (i, i+k]$, tốn $|h_i - h_j|$. In chi phí nhỏ nhất tới cột $n$.', 'Min cost to reach column $n$.'),
      ('Dòng 1: $n, k$. Dòng 2: $h_1..h_n$.', 'Line 1: $n\\ k$; line 2: heights.'), ONE, ('$f_j = \\min_{i} f_i + |h_i - h_j|$.', 'Classic DP.'), AS)
def _(n):
    k = R(1, 100); h = ra(n, 1, 10**4); f = [0] + [10**18] * (n - 1)
    for j in range(1, n): f[j] = min(f[i] + abs(h[i] - h[j]) for i in range(max(0, j - k), j))
    return ain(h, f" {k}"), f"{f[-1]}\n"

# ================================================================== greedy, stacks, sorting
@task('next-greater', 'easy', 'monotonic-stack', ['stack'], 'n ≤ 2000', ('Phần tử lớn hơn tiếp theo (giá trị)', 'Next greater value'),
      ('Với mỗi $i$ in giá trị đầu tiên bên phải $a_i$ lớn hơn $a_i$, hoặc $-1$.', 'Next greater value to the right or -1.'), AIN, NL, ('Ngăn xếp đơn điệu giảm.', 'Monotonic stack.'), AS)
def _(n):
    a = ra(n, 1, 50); r = [-1] * n; st = []
    for i, x in enumerate(a):
        while st and a[st[-1]] < x: r[st.pop()] = x
        st.append(i)
    return ain(a), arr(r) + "\n"

@task('prev-smaller', 'easy', 'monotonic-stack', ['stack'], 'n ≤ 2000', ('Vị trí nhỏ hơn gần nhất bên trái', 'Previous smaller index'),
      ('Với mỗi $i$ in chỉ số $j < i$ lớn nhất có $a_j < a_i$, hoặc 0.', 'Nearest smaller to the left, or 0.'), AIN, NL, ('Ngăn xếp đơn điệu tăng.', 'Monotonic stack.'), AS)
def _(n):
    a = ra(n, 1, 50); r = []; st = []
    for i, x in enumerate(a):
        while st and a[st[-1]] >= x: st.pop()
        r.append(st[-1] + 1 if st else 0); st.append(i)
    return ain(a), arr(r) + "\n"

@task('histogram', 'medium', 'monotonic-stack', ['stack'], 'n ≤ 2000', ('Hình chữ nhật lớn nhất trong biểu đồ cột', 'Largest rectangle in a histogram'),
      ('Các cột rộng 1, cao $a_i$. In diện tích hình chữ nhật lớn nhất nằm trong biểu đồ.', 'Largest rectangle area.'), AIN, ONE, ('Ngăn xếp đơn điệu tìm biên trái/phải.', 'Monotonic stack.'), AS)
def _(n):
    a = ra(n, 0, 1000); best = 0; st = []
    for i, x in enumerate(a + [0]):
        s = i
        while st and st[-1][1] >= x:
            j, h = st.pop(); best = max(best, h * (i - j)); s = j
        st.append((s, x))
    return ain(a), f"{best}\n"

@task('sum-subarray-min', 'medium', 'monotonic-stack', ['stack', 'contribution'], 'n ≤ 2000', ('Tổng min của mọi đoạn con', 'Sum of subarray minimums'),
      ('Tính tổng $\\min(a_l..a_r)$ trên mọi đoạn con, modulo $10^9+7$.', 'Sum of minimums of all subarrays.'), AIN, ONE, ('Mỗi $a_i$ là min của $(i - L)(R - i)$ đoạn.', 'Contribution with monotonic stacks.'), AS)
def _(n):
    a = ra(n, 1, 10**6); t = 0
    for l in range(n):
        m = a[l]
        for r in range(l, n): m = min(m, a[r]); t += m
    return ain(a), f"{t % MOD}\n"

@task('sum-subarray-range', 'hard', 'monotonic-stack', ['stack', 'contribution'], 'n ≤ 2000', ('Tổng (max − min) của mọi đoạn con', 'Sum of subarray ranges'),
      ('Tính tổng $\\max - \\min$ trên mọi đoạn con.', 'Sum of (max−min) over all subarrays.'), AIN, ONE, ('Tổng max trừ tổng min, mỗi phần dùng ngăn xếp đơn điệu.', 'Sum of maxima minus sum of minima.'), AS)
def _(n):
    a = ra(n, 1, 10**4); t = 0
    for l in range(n):
        lo = hi = a[l]
        for r in range(l, n): lo = min(lo, a[r]); hi = max(hi, a[r]); t += hi - lo
    return ain(a), f"{t}\n"

@task('rain-water', 'medium', 'two-pointers', ['two-pointers', 'stack'], 'n ≤ 2000', ('Hứng nước mưa', 'Trapping rain water'),
      ('Các cột cao $a_i$, rộng 1. In lượng nước đọng lại sau mưa.', 'Trapped water.'), AIN, ONE, ('Nước tại $i$ = $\\min(\\max$ trái, $\\max$ phải$) - a_i$.', 'Prefix/suffix maxima.'), AS)
def _(n):
    a = ra(n, 0, 100); L = list(itertools.accumulate(a, max)); Rr = list(itertools.accumulate(a[::-1], max))[::-1]
    return ain(a), f"{sum(min(L[i], Rr[i]) - a[i] for i in range(n))}\n"

IIN = ('Dòng 1: $n$. $n$ dòng tiếp, mỗi dòng $l_i, r_i$ ($l_i \\le r_i$).', 'Line 1: $n$; then $n$ intervals $l\\ r$.')
def rint(n, M=10000): return [tuple(sorted((R(0, M), R(0, M)))) for _ in range(n)]
def iin(I): return f"{len(I)}\n" + ''.join(f"{l} {r}\n" for l, r in I)

@task('activity-selection', 'easy', 'greedy', ['greedy', 'intervals'], 'n ≤ 2000', ('Chọn nhiều đoạn không giao nhau', 'Activity selection'),
      ('Chọn nhiều đoạn $[l_i, r_i]$ nhất sao cho không có hai đoạn nào có điểm chung.', 'Max number of pairwise disjoint closed intervals.'), IIN, ONE, ('Tham lam theo đầu mút phải tăng dần.', 'Greedy by right end.'), AS)
def _(n):
    I = rint(n); last = -1; c = 0
    for l, r in sorted(I, key=lambda x: x[1]):
        if l > last: c += 1; last = r
    return iin(I), f"{c}\n"

@task('max-overlap', 'easy', 'sweep-line', ['sweep-line', 'intervals'], 'n ≤ 2000', ('Số phòng họp tối thiểu', 'Minimum meeting rooms'),
      ('Mỗi cuộc họp chiếm khoảng $[l_i, r_i)$. In số phòng ít nhất để tổ chức tất cả.', 'Max number of overlapping half-open intervals.'), IIN, ONE, ('Quét sự kiện, xử lý kết thúc trước bắt đầu tại cùng thời điểm.', 'Sweep events.'), AS)
def _(n):
    I = [(l, r + 1 if l == r else r) for l, r in rint(n)]; ev = sorted([(l, 1) for l, r in I] + [(r, -1) for l, r in I], key=lambda e: (e[0], e[1])); c = best = 0
    for _, d in ev: c += d; best = max(best, c)
    return iin(I), f"{best}\n"

@task('union-length', 'easy', 'sweep-line', ['sorting', 'intervals'], 'n ≤ 2000', ('Tổng độ dài hợp các đoạn', 'Length of the union'),
      ('In tổng độ dài phần trục số bị phủ bởi ít nhất một đoạn $[l_i, r_i]$.', 'Total covered length.'), IIN, ONE, ('Sắp xếp theo $l$ rồi gộp.', 'Sort and merge.'), AS)
def _(n):
    I = sorted(rint(n)); t = 0; cl, cr = I[0]
    for l, r in I[1:]:
        if l > cr: t += cr - cl; cl, cr = l, r
        else: cr = max(cr, r)
    return iin(I), f"{t + cr - cl}\n"

@task('stab-points', 'medium', 'greedy', ['greedy', 'intervals'], 'n ≤ 2000', ('Ít điểm nhất chạm mọi đoạn', 'Minimum stabbing points'),
      ('Chọn ít điểm nguyên nhất sao cho mỗi đoạn $[l_i, r_i]$ chứa ít nhất một điểm.', 'Fewest points hitting every interval.'), IIN, ONE, ('Tham lam: đặt điểm tại đầu mút phải nhỏ nhất chưa được chạm.', 'Greedy on right ends.'), AS)
def _(n):
    I = rint(n); last = -1; c = 0
    for l, r in sorted(I, key=lambda x: x[1]):
        if l > last: c += 1; last = r
    return iin(I), f"{c}\n"

@task('deadline-jobs', 'medium', 'greedy', ['greedy', 'heap'], 'n ≤ 2000', ('Việc có hạn chót', 'Jobs with deadlines'),
      ('Mỗi việc làm trong 1 đơn vị thời gian, phải xong trước hạn $d_i$ (tức làm ở một thời điểm $1..d_i$) và được $p_i$. Tối đa tổng tiền.', 'Unit jobs with deadlines; maximize profit.'),
      ('Dòng 1: $n$. $n$ dòng $d_i, p_i$.', 'Line 1: $n$; then $d\\ p$.'), ONE, ('Sắp theo hạn, dùng heap min bỏ việc rẻ nhất khi quá tải.', 'Sort by deadline, min-heap.'), AS)
def _(n):
    J = [(R(1, max(1, n // 2)), R(1, 1000)) for _ in range(n)]; h = []
    for d, p in sorted(J):
        heapq.heappush(h, p)
        if len(h) > d: heapq.heappop(h)
    return f"{n}\n" + ''.join(f"{d} {p}\n" for d, p in J), f"{sum(h)}\n"

@task('huffman-cost', 'medium', 'greedy', ['greedy', 'heap'], 'n ≤ 2000', ('Gộp dây với chi phí nhỏ nhất', 'Minimum merge cost (Huffman)'),
      ('Mỗi lần gộp hai sợi dây bất kỳ dài $x, y$ tốn $x + y$. In tổng chi phí nhỏ nhất để gộp tất cả thành một.', 'Huffman merge cost.'), AIN, ONE, ('Luôn gộp hai sợi ngắn nhất (heap).', 'Always merge the two smallest.'), AS)
def _(n):
    a = ra(n, 1, 1000); h = a[:]; heapq.heapify(h); t = 0
    while len(h) > 1:
        x = heapq.heappop(h) + heapq.heappop(h); t += x; heapq.heappush(h, x)
    return ain(a), f"{t}\n"

@task('jump-game', 'medium', 'greedy', ['greedy', 'bfs'], 'n ≤ 2000', ('Nhảy ít lần nhất', 'Minimum jumps'),
      ('Đứng ở ô 1, từ ô $i$ được nhảy tới ô bất kỳ trong $(i, i + a_i]$. In số lần nhảy ít nhất tới ô $n$, hoặc $-1$.', 'Fewest jumps to reach $n$.'), AIN, ONE, ('Tham lam theo tầng (BFS trên đoạn).', 'Greedy layered BFS.'), AS)
def _(n):
    a = ra(n, 0, 6); d = [None] * n; d[0] = 0
    for i in range(n):
        if d[i] is None: continue
        for j in range(i + 1, min(n, i + a[i] + 1)):
            if d[j] is None or d[j] > d[i] + 1: d[j] = d[i] + 1
    return ain(a), f"{d[-1] if d[-1] is not None else -1}\n"

@task('gas-station', 'medium', 'greedy', ['greedy', 'prefix-sum'], 'n ≤ 2000', ('Trạm xăng vòng tròn', 'Gas station circuit'),
      ('Trạm $i$ cho $g_i$ lít, đi từ trạm $i$ tới $i+1$ (vòng tròn) tốn $c_i$ lít. In chỉ số nhỏ nhất có thể xuất phát với bình rỗng và đi hết một vòng, hoặc $-1$.', 'Smallest valid start, or -1.'),
      ('Dòng 1: $n$. Dòng 2: $g_1..g_n$. Dòng 3: $c_1..c_n$.', 'n, gas, cost.'), ONE, ('Nếu tổng đủ, điểm bắt đầu là sau vị trí có tổng tiền tố nhỏ nhất.', 'Start after the prefix minimum.'), AS)
def _(n):
    g = ra(n, 0, 10); c = ra(n, 0, 10); ans = -1
    for s in range(n):
        t = 0; ok = True
        for k in range(n):
            i = (s + k) % n; t += g[i] - c[i]
            if t < 0: ok = False; break
        if ok: ans = s + 1; break
    return f"{n}\n{arr(g)}\n{arr(c)}\n", f"{ans}\n"

@task('stock-one', 'easy', 'greedy', ['greedy'], 'n ≤ 2000', ('Mua bán cổ phiếu một lần', 'Stock: one transaction'),
      ('Giá ngày $i$ là $a_i$. Mua một lần rồi bán vào ngày sau (hoặc không giao dịch). In lợi nhuận lớn nhất.', 'Max profit with one buy and one later sell.'), AIN, ONE, ('Giữ giá nhỏ nhất đã gặp.', 'Track the running minimum.'), AS)
def _(n):
    a = ra(n, 1, 1000); lo = a[0]; best = 0
    for x in a: best = max(best, x - lo); lo = min(lo, x)
    return ain(a), f"{best}\n"

@task('stock-many', 'easy', 'greedy', ['greedy'], 'n ≤ 2000', ('Mua bán cổ phiếu nhiều lần', 'Stock: unlimited transactions'),
      ('Được mua bán nhiều lần nhưng giữ tối đa một cổ phiếu. In lợi nhuận lớn nhất.', 'Unlimited transactions, hold at most one.'), AIN, ONE, ('Cộng mọi lần giá tăng.', 'Sum of positive differences.'), AS)
def _(n):
    a = ra(n, 1, 1000); return ain(a), f"{sum(max(0, a[i] - a[i - 1]) for i in range(1, n))}\n"

@task('stock-fee', 'medium', 'classic-dp', ['dp', 'greedy'], 'n ≤ 2000', ('Mua bán cổ phiếu có phí', 'Stock with a transaction fee'),
      ('Như bài nhiều lần nhưng mỗi lần bán mất phí $F$. In lợi nhuận lớn nhất.', 'Unlimited transactions with fee $F$ per sale.'), ('Dòng 1: $n, F$. Dòng 2: giá.', 'Line 1: $n\\ F$; line 2: prices.'), ONE, ('DP hai trạng thái đang giữ / không giữ.', 'Hold / free DP.'), AS)
def _(n):
    a = ra(n, 1, 1000); F = R(0, 50); free, hold = 0, -a[0]
    for x in a[1:]: free, hold = max(free, hold + x - F), max(hold, free - x)
    return ain(a, f" {F}"), f"{free}\n"

@task('inversions', 'medium', 'fenwick', ['fenwick', 'merge-sort'], 'n ≤ 2000', ('Đếm nghịch thế', 'Count inversions'),
      ('Đếm số cặp $i < j$ có $a_i > a_j$.', 'Count inversions.'), AIN, ONE, ('Merge sort hoặc Fenwick.', 'Merge sort or Fenwick.'), AS)
def _(n):
    a = ra(n, 1, 10**6); return ain(a), f"{sum(a[i] > a[j] for i in range(n) for j in range(i + 1, n))}\n"

def rperm(n): p = list(range(1, n + 1)); random.shuffle(p); return p
def perm_cycles(p):
    seen = [False] * (len(p) + 1); c = 0
    for i in range(1, len(p) + 1):
        if not seen[i]:
            c += 1; j = i
            while not seen[j]: seen[j] = True; j = p[j - 1]
    return c
PIN = ('Dòng 1: $n$. Dòng 2: hoán vị $p_1..p_n$ của $1..n$.', 'Line 1: $n$; line 2: a permutation.')

@task('perm-cycles', 'easy', 'graph', ['permutation'], 'n ≤ 2000', ('Số chu trình của hoán vị', 'Cycles of a permutation'),
      ('Đếm số chu trình của hoán vị (đồ thị $i \\to p_i$).', 'Count cycles of $i\\to p_i$.'), PIN, ONE, ('Duyệt và đánh dấu.', 'Walk and mark.'), AS)
def _(n):
    p = rperm(n); return ain(p), f"{perm_cycles(p)}\n"

@task('min-swaps-sort', 'medium', 'greedy', ['permutation', 'greedy'], 'n ≤ 2000', ('Ít phép đổi chỗ nhất để sắp xếp', 'Minimum swaps to sort'),
      ('Mỗi phép đổi chỗ hai phần tử bất kỳ. In số phép ít nhất để hoán vị thành $1, 2, \\ldots, n$.', 'Min swaps to sort a permutation.'), PIN, ONE, ('Đáp án $= n -$ số chu trình.', '$n -$ cycles.'), AS)
def _(n):
    p = rperm(n); return ain(p), f"{n - perm_cycles(p)}\n"

@task('running-median', 'medium', 'stl', ['heap', 'median'], 'n ≤ 2000', ('Trung vị khi thêm dần', 'Running median'),
      ('Thêm lần lượt $a_1, a_2, \\ldots$. Sau mỗi lần thêm in trung vị dưới (phần tử thứ $\\lceil k/2 \\rceil$ khi sắp tăng $k$ số đã có).', 'Lower median after each insertion.'), AIN, NL, ('Hai heap: max-heap nửa dưới, min-heap nửa trên.', 'Two heaps.'), AS)
def _(n):
    a = ra(n, -1000, 1000); s = []; out = []
    for x in a: bisect.insort(s, x); out.append(s[(len(s) + 1) // 2 - 1])
    return ain(a), arr(out) + "\n"

@task('window-distinct', 'medium', 'sliding-window-deque', ['sliding-window', 'hashing'], 'n ≤ 2000', ('Số giá trị khác nhau mỗi cửa sổ', 'Distinct values in each window'),
      ('Với mỗi đoạn độ dài $k$ liên tiếp, in số giá trị khác nhau.', 'Distinct count for every window of length $k$.'), ('Dòng 1: $n, k$. Dòng 2: dãy.', 'Line 1: $n\\ k$; line 2: array.'), ('$n-k+1$ số.', '$n-k+1$ numbers.'),
      ('Bảng đếm tần số, thêm phần tử mới, bỏ phần tử cũ.', 'Frequency map over the window.'), AS)
def _(n):
    a = ra(n, 1, 10); k = R(1, n); return ain(a, f" {k}"), arr([len(set(a[i:i + k])) for i in range(n - k + 1)]) + "\n"

@task('boats', 'easy', 'two-pointers', ['greedy', 'two-pointers'], 'n ≤ 2000', ('Số thuyền ít nhất', 'Minimum boats'),
      ('Mỗi thuyền chở tối đa 2 người, tổng cân nặng không quá $L$ (mỗi người nặng $\\le L$). In số thuyền ít nhất.', 'Fewest boats carrying ≤2 people with total ≤ L.'),
      ('Dòng 1: $n, L$. Dòng 2: cân nặng.', 'Line 1: $n\\ L$; line 2: weights.'), ONE, ('Sắp xếp, ghép người nhẹ nhất với nặng nhất nếu được.', 'Sort and two pointers.'), AS)
def _(n):
    L = R(50, 200); a = ra(n, 1, L); b = sorted(a); i, j, c = 0, n - 1, 0
    while i <= j:
        if b[i] + b[j] <= L: i += 1
        j -= 1; c += 1
    return ain(a, f" {L}"), f"{c}\n"

@task('assign-cookies', 'easy', 'greedy', ['greedy', 'sorting'], 'n, m ≤ 2000', ('Chia bánh', 'Assign cookies'),
      ('Trẻ $i$ vui nếu nhận bánh cỡ $\\ge g_i$; mỗi bánh cho một trẻ. In số trẻ vui nhiều nhất.', 'Max satisfied children.'), ('Dòng 1: $n, m$. Dòng 2: $g_1..g_n$. Dòng 3: $s_1..s_m$.', 'n m, greeds, sizes.'), ONE,
      ('Sắp xếp hai dãy rồi ghép tham lam.', 'Sort both, greedy match.'), AS)
def _(n):
    g = ra(n, 1, 100); s = ra(R(1, n), 1, 100); gs, ss = sorted(g), sorted(s); i = 0
    for x in ss:
        if i < n and x >= gs[i]: i += 1
    return f"{n} {len(s)}\n{arr(g)}\n{arr(s)}\n", f"{i}\n"

@task('remove-k-digits', 'medium', 'monotonic-stack', ['stack', 'greedy'], '|N| ≤ 2000', ('Xoá k chữ số để số nhỏ nhất', 'Remove k digits'),
      ('Xoá đúng $k$ chữ số của số $N$ (giữ thứ tự các chữ số còn lại) để được số nhỏ nhất. In kết quả không có số 0 ở đầu (in 0 nếu rỗng).', 'Smallest number after removing $k$ digits.'),
      ('Dòng 1: $N$ (xâu chữ số). Dòng 2: $k$.', 'Line 1: $N$; line 2: $k$.'), ('Một số.', 'One number.'), ('Ngăn xếp tăng: bỏ chữ số lớn hơn chữ số mới khi còn quyền xoá.', 'Increasing stack.'), (1, 5, 50, 500, 2000))
def _(n):
    s = str(R(1, 9)) + ''.join(str(R(0, 9)) for _ in range(n - 1)); k = R(0, n); st = []; kk = k
    for c in s:
        while kk and st and st[-1] > c: st.pop(); kk -= 1
        st.append(c)
    st = st[:len(st) - kk]; r = ''.join(st).lstrip('0') or '0'
    return f"{s}\n{k}\n", r + "\n"

@task('visible-people', 'medium', 'monotonic-stack', ['stack'], 'n ≤ 2000', ('Nhìn thấy bao nhiêu người', 'How many can each see'),
      ('Người $i$ nhìn thấy người $j > i$ nếu mọi người đứng giữa thấp hơn cả hai. Chiều cao đôi một khác nhau. Với mỗi người in số người nhìn thấy bên phải.', 'Visible people to the right.'), AIN, NL,
      ('Ngăn xếp giảm, đếm số phần tử bị bật ra cộng 1 nếu còn phần tử.', 'Monotonic stack from the right.'), AS)
def _(n):
    a = random.sample(range(1, 10 * n + 1), n); r = []
    for i in range(n):
        c = 0; mx = 0
        for j in range(i + 1, n):
            if mx < min(a[i], a[j]): c += 1
            mx = max(mx, a[j])
            if a[j] > a[i]: break
        r.append(c)
    return ain(a), arr(r) + "\n"

@task('smallest-subseq-k', 'medium', 'monotonic-stack', ['stack', 'greedy'], 'n ≤ 2000', ('Dãy con độ dài k nhỏ nhất', 'Lexicographically smallest subsequence of length k'),
      ('In dãy con (giữ thứ tự) độ dài $k$ nhỏ nhất theo thứ tự từ điển.', 'Smallest subsequence of length $k$.'), ('Dòng 1: $n, k$. Dòng 2: dãy.', 'Line 1: $n\\ k$; line 2: array.'), ('$k$ số.', '$k$ numbers.'),
      ('Ngăn xếp tăng, chỉ bật khi còn đủ phần tử phía sau.', 'Stack, pop while enough remain.'), AS)
def _(n):
    a = ra(n, 1, 9); k = R(1, n); st = []
    for i, x in enumerate(a):
        while st and st[-1] > x and len(st) - 1 + n - i >= k: st.pop()
        if len(st) < k: st.append(x)
    return ain(a, f" {k}"), arr(st) + "\n"

@task('min-insert-brackets', 'easy', 'stl', ['stack', 'brackets'], '|s| ≤ 2000', ('Thêm ít ngoặc nhất', 'Fewest insertions for balance'),
      ('Xâu gồm \'(\' và \')\'. In số ngoặc ít nhất cần chèn để được dãy ngoặc đúng.', 'Min insertions to balance.'), ('Một dòng: $s$.', 'One line: $s$.'), ONE, ('Đếm số ngoặc mở đang chờ và số ngoặc đóng thừa.', 'Track balance.'), (1, 5, 50, 500, 2000))
def _(n):
    s = ''.join(random.choice('()') for _ in range(n)); b = c = 0
    for ch in s:
        if ch == '(': b += 1
        elif b: b -= 1
        else: c += 1
    return f"{s}\n", f"{b + c}\n"

@task('pair-chain', 'medium', 'greedy', ['greedy', 'intervals'], 'n ≤ 2000', ('Chuỗi cặp số dài nhất', 'Longest chain of pairs'),
      ('Cặp $(c, d)$ nối sau cặp $(a, b)$ nếu $b < c$. In độ dài chuỗi dài nhất (chọn cặp theo thứ tự tùy ý).', 'Longest chain with $b<c$.'), IIN, ONE, ('Tham lam theo phần tử thứ hai.', 'Greedy by second element.'), AS)
def _(n):
    I = rint(n, 3000); last = -10**9; c = 0
    for a, b in sorted(I, key=lambda x: x[1]):
        if a > last: c += 1; last = b
    return iin(I), f"{c}\n"

@task('two-sum-closest', 'medium', 'two-pointers', ['two-pointers', 'sorting'], 'n ≤ 2000', ('Tổng hai số gần K nhất', 'Two-sum closest to K'),
      ('In $\\min |a_i + a_j - K|$ với $i < j$ ($n \\ge 2$).', 'Min $|a_i+a_j-K|$.'), ('Dòng 1: $n, K$. Dòng 2: dãy.', 'Line 1: $n\\ K$; line 2: array.'), ONE, ('Sắp xếp + hai con trỏ.', 'Sort + two pointers.'), (2, 5, 50, 500, 2000))
def _(n):
    n = max(n, 2); a = ra(n, -10**5, 10**5); K = R(-10**5, 10**5); b = sorted(a); i, j = 0, n - 1; best = 10**18
    while i < j:
        s = b[i] + b[j]; best = min(best, abs(s - K))
        if s < K: i += 1
        else: j -= 1
    return ain(a, f" {K}"), f"{best}\n"

# ================================================================== geometry (integer answers)
def rpts(n, M=1000, distinct=True):
    s = set()
    while len(s) < n: s.add((R(-M, M), R(-M, M)))
    return list(s)
PTIN = ('Dòng 1: $n$. $n$ dòng tiếp, mỗi dòng tọa độ nguyên $x, y$ (các điểm phân biệt).', 'Line 1: $n$; then $n$ distinct integer points.')
def ptin(P): return f"{len(P)}\n" + ''.join(f"{x} {y}\n" for x, y in P)
def cross(o, a, b): return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
def hull(P):
    P = sorted(set(P))
    if len(P) <= 2: return P
    lo, up = [], []
    for p in P:
        while len(lo) >= 2 and cross(lo[-2], lo[-1], p) <= 0: lo.pop()
        lo.append(p)
    for p in reversed(P):
        while len(up) >= 2 and cross(up[-2], up[-1], p) <= 0: up.pop()
        up.append(p)
    return lo[:-1] + up[:-1]
def area2(poly): return abs(sum(poly[i][0] * poly[(i + 1) % len(poly)][1] - poly[(i + 1) % len(poly)][0] * poly[i][1] for i in range(len(poly))))
def star_poly(n, M=1000):
    """Simple polygon, star-shaped around the origin (angles strictly increasing, gaps < pi)."""
    P = []
    for i in range(n):
        t = 2 * math.pi * (i + random.random() * .8) / n; r = R(M // 4, M)
        P.append((round(r * math.cos(t)), round(r * math.sin(t))))
    P.sort(key=lambda p: math.atan2(p[1], p[0]))
    out = []
    for p in P:
        if p == (0, 0): continue
        if out and out[-1][0] * p[1] - out[-1][1] * p[0] == 0 and out[-1][0] * p[0] + out[-1][1] * p[1] > 0: continue
        out.append(p)
    return out
GS2 = (3, 6, 40, 300, 1000)

@task('polygon-area', 'easy', 'polygon-geometry', ['geometry', 'shoelace'], 'n ≤ 1000', ('Diện tích đa giác', 'Polygon area'),
      ('Cho đa giác đơn có các đỉnh theo thứ tự. In **hai lần** diện tích (một số nguyên).', 'Print twice the area.'), PTIN, ONE, ('Công thức dây giày.', 'Shoelace formula.'), GS2)
def _(n):
    P = star_poly(max(3, n)); return ptin(P), f"{area2(P)}\n"

@task('hull-size', 'medium', 'convex-hull', ['geometry', 'convex-hull'], 'n ≤ 1000', ('Số đỉnh bao lồi', 'Convex hull size'),
      ('In số đỉnh của bao lồi (không tính điểm nằm giữa cạnh).', 'Number of strict hull vertices.'), PTIN, ONE, ('Monotone chain.', 'Monotone chain.'), GS2)
def _(n):
    P = rpts(max(3, n), 50 if n < 50 else 1000); return ptin(P), f"{len(hull(P))}\n"

@task('hull-area', 'medium', 'convex-hull', ['geometry', 'convex-hull'], 'n ≤ 1000', ('Diện tích bao lồi', 'Convex hull area'),
      ('In hai lần diện tích bao lồi của tập điểm.', 'Twice the hull area.'), PTIN, ONE, ('Bao lồi rồi dùng công thức dây giày.', 'Hull + shoelace.'), GS2)
def _(n):
    P = rpts(max(3, n)); h = hull(P); return ptin(P), f"{area2(h) if len(h) >= 3 else 0}\n"

@task('farthest-pair', 'hard', 'rotating-calipers', ['geometry', 'rotating-calipers'], 'n ≤ 1000', ('Cặp điểm xa nhất', 'Farthest pair'),
      ('In bình phương khoảng cách lớn nhất giữa hai điểm.', 'Squared diameter.'), PTIN, ONE, ('Bao lồi + rotating calipers.', 'Hull + rotating calipers.'), (2, 6, 40, 300, 1000))
def _(n):
    P = rpts(max(2, n)); h = hull(P)
    return ptin(P), f"{max((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 for a in h for b in h)}\n"

@task('closest-pair', 'hard', 'divide-and-conquer', ['geometry', 'divide-and-conquer'], 'n ≤ 1000', ('Cặp điểm gần nhất', 'Closest pair'),
      ('In bình phương khoảng cách nhỏ nhất giữa hai điểm phân biệt.', 'Squared closest distance.'), PTIN, ONE, ('Chia để trị hoặc quét với set.', 'Divide and conquer or sweep.'), (2, 6, 40, 300, 1000))
def _(n):
    P = sorted(rpts(max(2, n))); best = 10**18
    for i in range(len(P)):
        for j in range(i + 1, len(P)):
            dx = P[j][0] - P[i][0]
            if dx * dx >= best: break
            best = min(best, dx * dx + (P[j][1] - P[i][1]) ** 2)
    return ptin(P), f"{best}\n"

def on_seg(p, a, b): return cross(a, b, p) == 0 and min(a[0], b[0]) <= p[0] <= max(a[0], b[0]) and min(a[1], b[1]) <= p[1] <= max(a[1], b[1])
def pip(poly, p):
    n = len(poly); inside = False
    for i in range(n):
        a, b = poly[i], poly[(i + 1) % n]
        if on_seg(p, a, b): return 'BOUNDARY'
        if (a[1] > p[1]) != (b[1] > p[1]):
            xint = a[0] + (p[1] - a[1]) * (b[0] - a[0]) / (b[1] - a[1])
            if p[0] < xint: inside = not inside
    return 'INSIDE' if inside else 'OUTSIDE'

@task('point-in-polygon', 'medium', 'polygon-geometry', ['geometry', 'ray-casting'], 'n, q ≤ 300', ('Điểm trong đa giác', 'Point in polygon'),
      ('Cho đa giác đơn và $q$ điểm. Với mỗi điểm in INSIDE, OUTSIDE hoặc BOUNDARY.', 'Classify each query point.'),
      ('Dòng 1: $n$. $n$ dòng đỉnh đa giác. Dòng tiếp: $q$. $q$ dòng điểm.', 'Polygon, then $q$ points.'), QL, ('Tia cắt (ray casting), kiểm tra trên cạnh trước.', 'Ray casting with a boundary check.'), (3, 6, 30, 100, 300))
def _(n):
    P = star_poly(max(3, n), 100); qs = [(R(-110, 110), R(-110, 110)) for _ in range(min(300, 4 * n))] + [P[0]]
    return ptin(P) + f"{len(qs)}\n" + ''.join(f"{x} {y}\n" for x, y in qs), ''.join(pip(P, q) + "\n" for q in qs)

@task('segments-intersect', 'medium', 'geometry-basics', ['geometry', 'orientation'], 'n ≤ 300', ('Đếm cặp đoạn thẳng cắt nhau', 'Count intersecting segment pairs'),
      ('Cho $n$ đoạn thẳng. Đếm số cặp đoạn có ít nhất một điểm chung.', 'Count pairs of segments that touch or cross.'),
      ('Dòng 1: $n$. $n$ dòng $x_1, y_1, x_2, y_2$.', 'Line 1: $n$; then segments.'), ONE, ('Kiểm tra định hướng (cross product) cho mọi cặp.', 'Orientation tests on all pairs.'), (2, 6, 30, 120, 300))
def _(n):
    S = [((R(0, 30), R(0, 30)), (R(0, 30), R(0, 30))) for _ in range(n)]
    def sgn(x): return (x > 0) - (x < 0)
    def inter(a, b, c, d):
        d1, d2, d3, d4 = sgn(cross(a, b, c)), sgn(cross(a, b, d)), sgn(cross(c, d, a)), sgn(cross(c, d, b))
        if d1 * d2 < 0 and d3 * d4 < 0: return True
        return on_seg(c, a, b) or on_seg(d, a, b) or on_seg(a, c, d) or on_seg(b, c, d)
    c = sum(inter(*S[i], *S[j]) for i in range(n) for j in range(i + 1, n))
    return f"{n}\n" + ''.join(f"{a[0]} {a[1]} {b[0]} {b[1]}\n" for a, b in S), f"{c}\n"

@task('collinear-triples', 'medium', 'geometry-basics', ['geometry', 'counting'], 'n ≤ 200', ('Đếm bộ ba thẳng hàng', 'Collinear triples'),
      ('Đếm số bộ ba điểm thẳng hàng.', 'Count collinear triples.'), PTIN, ONE, ('Với mỗi điểm, nhóm các điểm khác theo hướng đã chuẩn hóa.', 'Group by normalized direction.'), (3, 6, 30, 100, 200))
def _(n):
    P = rpts(max(3, n), 8 if n < 100 else 12); m = len(P)
    c = sum(1 for i in range(m) for j in range(i + 1, m) for k in range(j + 1, m) if cross(P[i], P[j], P[k]) == 0)
    return ptin(P), f"{c}\n"

@task('max-points-line', 'medium', 'geometry-basics', ['geometry', 'hashing'], 'n ≤ 300', ('Nhiều điểm nhất trên một đường thẳng', 'Max points on a line'),
      ('In số điểm lớn nhất cùng nằm trên một đường thẳng.', 'Max collinear points.'), PTIN, ONE, ('Với mỗi điểm, đếm hướng $(dx, dy)/\\gcd$.', 'Count normalized directions.'), (1, 6, 30, 120, 300))
def _(n):
    P = rpts(n, 10 if n < 150 else 15); best = 1
    for i, a in enumerate(P):
        c = Counter()
        for b in P[i + 1:]:
            dx, dy = b[0] - a[0], b[1] - a[1]; g = math.gcd(dx, dy); dx //= g; dy //= g
            if dx < 0 or (dx == 0 and dy < 0): dx, dy = -dx, -dy
            c[(dx, dy)] += 1
        if c: best = max(best, max(c.values()) + 1)
    return ptin(P), f"{best}\n"

@task('pick-lattice', 'medium', 'polygon-geometry', ['geometry', 'pick'], 'n ≤ 1000', ('Số điểm nguyên bên trong đa giác', 'Interior lattice points (Pick)'),
      ('Đa giác đơn có đỉnh nguyên. In số điểm nguyên nằm hẳn bên trong.', 'Interior lattice points.'), PTIN, ONE, ('Định lý Pick: $I = A - B/2 + 1$.', 'Pick\'s theorem.'), GS2)
def _(n):
    P = star_poly(max(3, n)); A2 = area2(P); B = sum(math.gcd(abs(P[i][0] - P[(i + 1) % len(P)][0]), abs(P[i][1] - P[(i + 1) % len(P)][1])) for i in range(len(P)))
    return ptin(P), f"{(A2 - B + 2) // 2}\n"

@task('manhattan-max', 'medium', 'geometry-basics', ['geometry', 'manhattan'], 'n ≤ 2000', ('Khoảng cách Manhattan lớn nhất', 'Max Manhattan distance'),
      ('In $\\max |x_i - x_j| + |y_i - y_j|$.', 'Max Manhattan distance.'), PTIN, ONE, ('Biến đổi $u = x + y$, $v = x - y$.', 'Rotate to $x\\pm y$.'), (1, 6, 50, 500, 2000))
def _(n):
    P = rpts(n, 10**6); u = [x + y for x, y in P]; v = [x - y for x, y in P]
    return ptin(P), f"{max(max(u) - min(u), max(v) - min(v))}\n"

@task('rect-union-area', 'hard', 'sweep-line', ['geometry', 'sweep-line'], 'n ≤ 200', ('Diện tích hợp các hình chữ nhật', 'Area of union of rectangles'),
      ('Cho $n$ hình chữ nhật cạnh song song trục. In diện tích phần hợp.', 'Area of the union.'), ('Dòng 1: $n$. $n$ dòng $x_1, y_1, x_2, y_2$ ($x_1 < x_2$, $y_1 < y_2$).', 'Line 1: $n$; then rectangles.'), ONE,
      ('Nén tọa độ + quét, hoặc segment tree.', 'Compression + sweep.'), (1, 4, 20, 80, 200))
def _(n):
    Rs = []
    for _ in range(n):
        x1, x2 = sorted(random.sample(range(0, 1000), 2)); y1, y2 = sorted(random.sample(range(0, 1000), 2)); Rs.append((x1, y1, x2, y2))
    xs = sorted({x for r in Rs for x in (r[0], r[2])}); A = 0
    for i in range(len(xs) - 1):
        a, b = xs[i], xs[i + 1]; ys = sorted((r[1], r[3]) for r in Rs if r[0] <= a and r[2] >= b); L = 0; cl = cr = None
        for y1, y2 in ys:
            if cr is None or y1 > cr:
                if cr is not None: L += cr - cl
                cl, cr = y1, y2
            else: cr = max(cr, y2)
        if cr is not None: L += cr - cl
        A += L * (b - a)
    return f"{n}\n" + ''.join(arr(r) + "\n" for r in Rs), f"{A}\n"

# ================================================================== bits
NIN = ('Một dòng: $N$.', 'One line: $N$.')
BS = (1, 3, 6, 12, 18)
@task('popcount-sum', 'medium', 'bitmask-bitset', ['bits', 'math'], 'N ≤ 10^18', ('Tổng số bit 1 từ 1 tới N', 'Total set bits from 1 to N'),
      ('In tổng số bit 1 trong biểu diễn nhị phân của $1, 2, \\ldots, N$.', 'Sum of popcounts of $1..N$.'), NIN, ONE, ('Bit $k$ bật đúng $\\lfloor (N+1)/2^{k+1} \\rfloor 2^k + \\max(0, (N+1) \\bmod 2^{k+1} - 2^k)$ lần.', 'Count per bit.'), BS)
def _(k):
    N = R(1, 10**k); t = 0
    for b in range(62):
        c = 1 << (b + 1); t += (N + 1) // c * (1 << b) + max(0, (N + 1) % c - (1 << b))
    return f"{N}\n", f"{t}\n"

@task('xor-1-to-n', 'easy', 'bitmask-bitset', ['bits'], 'N ≤ 10^18', ('XOR từ 1 tới N', 'XOR of 1..N'),
      ('In $1 \\oplus 2 \\oplus \\cdots \\oplus N$.', 'XOR of $1..N$.'), NIN, ONE, ('Kết quả lặp theo $N \\bmod 4$.', 'Pattern by $N \\bmod 4$.'), BS)
def _(k):
    N = R(1, 10**k); return f"{N}\n", f"{[N, 1, N + 1, 0][N % 4]}\n"

@task('max-xor-pair', 'medium', 'trie', ['bits', 'trie'], 'n ≤ 2000', ('Cặp có XOR lớn nhất', 'Maximum XOR pair'),
      ('In $\\max a_i \\oplus a_j$ ($n \\ge 2$, $0 \\le a_i < 2^{30}$).', 'Max XOR of two elements.'), AIN, ONE, ('Trie nhị phân, đi ngược bit.', 'Binary trie.'), (2, 5, 50, 500, 2000))
def _(n):
    a = ra(max(2, n), 0, 2**30 - 1); best = 0; pre = set()
    for b in range(29, -1, -1):
        best <<= 1; pre = {x >> b for x in a}
        if any((best | 1) ^ p in pre for p in pre): best |= 1
    return ain(a), f"{best}\n"

@task('max-xor-subarray', 'hard', 'trie', ['bits', 'trie', 'prefix'], 'n ≤ 2000', ('Đoạn con có XOR lớn nhất', 'Maximum XOR subarray'),
      ('In XOR lớn nhất của một đoạn con liên tiếp khác rỗng.', 'Max XOR of a subarray.'), AIN, ONE, ('XOR tiền tố + trie.', 'Prefix XOR + trie.'), AS)
def _(n):
    a = ra(n, 0, 2**20 - 1); P = [0]
    for x in a: P.append(P[-1] ^ x)
    return ain(a), f"{max(P[i] ^ P[j] for i in range(n + 1) for j in range(i + 1, n + 1))}\n"

def pair_bit_sum(a, op):
    return sum(op(a[i], a[j]) for i in range(len(a)) for j in range(i + 1, len(a)))
for key, sym, op, vi in (('xor', '\\oplus', lambda x, y: x ^ y, 'XOR'), ('and', '\\,\\&\\,', lambda x, y: x & y, 'AND'), ('or', '\\mid', lambda x, y: x | y, 'OR')):
    @task(f'pair-{key}-sum', 'medium', 'contribution-technique', ['bits', 'contribution'], 'n ≤ 2000', (f'Tổng {vi} mọi cặp', f'Sum of pairwise {vi}'),
          (f'Tính $\\sum_{{i<j}} (a_i {sym} a_j)$.', f'Sum of $a_i {sym} a_j$ over pairs.'), AIN, ONE, ('Tách theo từng bit: đếm số phần tử có bit bật.', 'Count per bit.'), AS)
    def _(n, op=op):
        a = ra(n, 0, 2**20 - 1); c = [sum(x >> b & 1 for x in a) for b in range(20)]
        if op(1, 0) == 1 and op(1, 1) == 0: t = sum(c[b] * (n - c[b]) << b for b in range(20))
        elif op(1, 0) == 0: t = sum(c[b] * (c[b] - 1) // 2 << b for b in range(20))
        else: t = sum((n * (n - 1) // 2 - (n - c[b]) * (n - c[b] - 1) // 2) << b for b in range(20))
        return ain(a), f"{t}\n"

@task('gray-code', 'easy', 'bitmask-bitset', ['bits', 'constructive'], 'n ≤ 12', ('Mã Gray', 'Gray code'),
      ('In dãy mã Gray chuẩn $n$ bit: $g_i = i \\oplus (i \\gg 1)$ với $i = 0..2^n-1$.', 'Print the reflected Gray code.'), ('Một dòng: $n$.', 'One line: $n$.'), ('$2^n$ số.', '$2^n$ numbers.'), ('$g_i = i \\oplus (i \\gg 1)$.', '$g_i=i\\oplus(i\\gg1)$.'), (1, 2, 5, 9, 12))
def _(n): return f"{n}\n", arr([i ^ (i >> 1) for i in range(1 << n)]) + "\n"

@task('next-same-popcount', 'medium', 'bitmask-bitset', ['bits'], 'x < 2^{40}, q ≤ 1000', ('Số kế tiếp cùng số bit 1', 'Next number with the same popcount'),
      ('Với mỗi $x > 0$, in số nhỏ nhất lớn hơn $x$ có cùng số bit 1.', 'Next larger number with the same popcount.'), ('Dòng 1: $q$. $q$ dòng mỗi dòng một số $x$.', 'Line 1: $q$; then values.'), QL,
      ('Mẹo Gosper: $c = x \\& -x$, $r = x + c$, kết quả $r | (((x \\oplus r) \\gg 2) / c)$.', 'Gosper\'s hack.'), (1, 5, 50, 300, 1000))
def _(q):
    xs = [R(1, 2**40) for _ in range(q)]
    def nx(x): c = x & -x; r = x + c; return r | (((x ^ r) >> 2) // c)
    return f"{q}\n" + ''.join(f"{x}\n" for x in xs), ''.join(f"{nx(x)}\n" for x in xs)

@task('max-and-pair', 'medium', 'bitmask-bitset', ['bits', 'greedy'], 'n ≤ 2000', ('Cặp có AND lớn nhất', 'Maximum AND pair'),
      ('In $\\max a_i \\,\\&\\, a_j$ với $i \\ne j$ ($n \\ge 2$).', 'Max AND of two elements.'), AIN, ONE, ('Tham lam từ bit cao: giữ bit nếu còn ít nhất 2 số chứa mặt nạ.', 'Greedy by bit.'), (2, 5, 50, 500, 2000))
def _(n):
    a = ra(max(2, n), 0, 2**30 - 1); r = 0
    for b in range(29, -1, -1):
        if sum(1 for x in a if x & (r | 1 << b) == r | 1 << b) >= 2: r |= 1 << b
    return ain(a), f"{r}\n"

def xor_basis(a):
    B = []
    for x in a:
        for b in B: x = min(x, x ^ b)
        if x: B.append(x); B.sort(reverse=True)
    return B

@task('distinct-subset-xor', 'medium', 'gauss-xor-basis', ['bits', 'linear-basis'], 'n ≤ 2000', ('Số giá trị XOR tập con khác nhau', 'Distinct subset XORs'),
      ('Đếm số giá trị khác nhau của XOR các tập con (kể cả tập rỗng cho giá trị 0).', 'Number of distinct subset XOR values.'), AIN, ONE, ('Đáp án $2^r$ với $r$ là hạng cơ sở tuyến tính.', '$2^{rank}$.'), AS)
def _(n):
    a = ra(n, 0, 2**R(3, 30) - 1); return ain(a), f"{1 << len(xor_basis(a))}\n"

@task('max-subset-xor', 'medium', 'gauss-xor-basis', ['bits', 'linear-basis'], 'n ≤ 2000', ('XOR tập con lớn nhất', 'Maximum subset XOR'),
      ('In XOR lớn nhất của một tập con.', 'Max subset XOR.'), AIN, ONE, ('Cơ sở tuyến tính, tham lam từ bit cao.', 'Linear basis, greedy.'), AS)
def _(n):
    a = ra(n, 0, 2**30 - 1); r = 0
    for b in sorted(xor_basis(a), reverse=True): r = max(r, r ^ b)
    return ain(a), f"{r}\n"

@task('min-xor-pair', 'easy', 'sorting', ['bits', 'sorting'], 'n ≤ 2000', ('Cặp có XOR nhỏ nhất', 'Minimum XOR pair'),
      ('In $\\min a_i \\oplus a_j$ với $i \\ne j$ ($n \\ge 2$).', 'Min XOR of two elements.'), AIN, ONE, ('Sau khi sắp xếp, cặp tốt nhất nằm kề nhau.', 'Adjacent after sorting.'), (2, 5, 50, 500, 2000))
def _(n):
    a = ra(max(2, n), 0, 2**30 - 1); b = sorted(a); return ain(a), f"{min(b[i] ^ b[i + 1] for i in range(len(b) - 1))}\n"

@task('range-and', 'easy', 'bitmask-bitset', ['bits'], 'L ≤ R ≤ 10^18', ('AND của mọi số trong đoạn', 'AND of a range'),
      ('In $L \\,\\&\\, (L+1) \\,\\&\\, \\cdots \\,\\&\\, R$.', 'AND of all integers in $[L,R]$.'), ('Một dòng: $L, R$.', 'One line: $L\\ R$.'), ONE, ('Tiền tố nhị phân chung của $L$ và $R$.', 'Common binary prefix.'), BS)
def _(k):
    L0 = R(1, 10**k); R0 = L0 + R(0, 10**max(0, k - 2) * 3); L, Rr, sh = L0, R0, 0
    while L != Rr: L >>= 1; Rr >>= 1; sh += 1
    return f"{L0} {R0}\n", f"{L << sh}\n"

# ================================================================== data structures (operations)
OPS_IN = ('Dòng 1: $q$. $q$ dòng thao tác như mô tả.', 'Line 1: $q$; then $q$ operations.')
OUTL = ('Mỗi thao tác cần in cho ra một dòng.', 'One line per printing operation.')
QS = (1, 10, 100, 800, 2000)

@task('stack-ops', 'easy', 'stl', ['stack', 'simulation'], 'q ≤ 2000', ('Mô phỏng ngăn xếp', 'Stack simulation'),
      ('Thao tác: "push x", "pop" (bỏ phần tử đỉnh, nếu rỗng thì bỏ qua), "top" (in đỉnh hoặc EMPTY), "size" (in kích thước).', 'push x / pop / top / size.'), OPS_IN, OUTL, ('Dùng std::stack hoặc vector.', 'std::stack.'), QS)
def _(q):
    st = []; ops = []; out = []
    for _ in range(q):
        t = random.choice(['push', 'push', 'pop', 'top', 'size'])
        if t == 'push': x = R(-100, 100); st.append(x); ops.append(f"push {x}")
        elif t == 'pop': ops.append('pop'); st and st.pop()
        elif t == 'top': ops.append('top'); out.append(str(st[-1]) if st else 'EMPTY')
        else: ops.append('size'); out.append(str(len(st)))
    return f"{q}\n" + ''.join(o + "\n" for o in ops), ''.join(o + "\n" for o in out)

@task('queue-ops', 'easy', 'stl', ['queue', 'simulation'], 'q ≤ 2000', ('Mô phỏng hàng đợi', 'Queue simulation'),
      ('Thao tác: "push x", "pop" (bỏ phần tử đầu, nếu rỗng bỏ qua), "front" (in phần tử đầu hoặc EMPTY), "size".', 'push x / pop / front / size.'), OPS_IN, OUTL, ('std::queue.', 'std::queue.'), QS)
def _(q):
    d = deque(); ops = []; out = []
    for _ in range(q):
        t = random.choice(['push', 'push', 'pop', 'front', 'size'])
        if t == 'push': x = R(-100, 100); d.append(x); ops.append(f"push {x}")
        elif t == 'pop': ops.append('pop'); d and d.popleft()
        elif t == 'front': ops.append('front'); out.append(str(d[0]) if d else 'EMPTY')
        else: ops.append('size'); out.append(str(len(d)))
    return f"{q}\n" + ''.join(o + "\n" for o in ops), ''.join(o + "\n" for o in out)

@task('deque-ops', 'easy', 'stl', ['deque', 'simulation'], 'q ≤ 2000', ('Mô phỏng hàng đợi hai đầu', 'Deque simulation'),
      ('Thao tác: "pushf x", "pushb x", "popf", "popb" (bỏ qua nếu rỗng), "front", "back" (in giá trị hoặc EMPTY).', 'Deque operations.'), OPS_IN, OUTL, ('std::deque.', 'std::deque.'), QS)
def _(q):
    d = deque(); ops = []; out = []
    for _ in range(q):
        t = random.choice(['pushf', 'pushb', 'pushb', 'popf', 'popb', 'front', 'back'])
        if t.startswith('push'):
            x = R(-100, 100); (d.appendleft if t == 'pushf' else d.append)(x); ops.append(f"{t} {x}")
        elif t.startswith('pop'): ops.append(t); d and (d.popleft() if t == 'popf' else d.pop())
        else: ops.append(t); out.append(str((d[0] if t == 'front' else d[-1])) if d else 'EMPTY')
    return f"{q}\n" + ''.join(o + "\n" for o in ops), ''.join(o + "\n" for o in out)

@task('pq-ops', 'easy', 'stl', ['heap'], 'q ≤ 2000', ('Hàng đợi ưu tiên', 'Priority queue'),
      ('Thao tác: "add x" (thêm $x$), "max" (in và xoá phần tử lớn nhất, in EMPTY nếu rỗng).', 'add x / max (print and remove).'), OPS_IN, OUTL, ('std::priority_queue.', 'std::priority_queue.'), QS)
def _(q):
    h = []; ops = []; out = []
    for _ in range(q):
        if random.random() < .6: x = R(-1000, 1000); heapq.heappush(h, -x); ops.append(f"add {x}")
        else: ops.append('max'); out.append(str(-heapq.heappop(h)) if h else 'EMPTY')
    return f"{q}\n" + ''.join(o + "\n" for o in ops), ''.join(o + "\n" for o in out)

@task('set-lower-bound', 'medium', 'stl', ['set', 'binary-search'], 'q ≤ 2000', ('Tập hợp và lower_bound', 'Set with lower_bound'),
      ('Thao tác: "ins x", "del x" (nếu có), "lb x" (in phần tử nhỏ nhất $\\ge x$ hoặc $-1$).', 'Insert, erase, lower_bound.'), OPS_IN, OUTL, ('std::set.', 'std::set.'), QS)
def _(q):
    S = []; ops = []; out = []
    for _ in range(q):
        t = random.choice(['ins', 'ins', 'del', 'lb', 'lb']); x = R(1, 200)
        ops.append(f"{t} {x}")
        if t == 'ins':
            if x not in S: bisect.insort(S, x)
        elif t == 'del':
            if x in S: S.remove(x)
        else:
            i = bisect.bisect_left(S, x); out.append(str(S[i]) if i < len(S) else '-1')
    return f"{q}\n" + ''.join(o + "\n" for o in ops), ''.join(o + "\n" for o in out)

@task('kth-smallest-online', 'medium', 'pbds', ['order-statistics', 'fenwick'], 'q ≤ 2000', ('Phần tử nhỏ thứ k (trực tuyến)', 'Online k-th smallest'),
      ('Thao tác: "add x" (thêm vào đa tập), "kth k" (in phần tử nhỏ thứ $k$, hoặc $-1$ nếu không đủ).', 'Multiset with k-th queries.'), OPS_IN, OUTL, ('Fenwick theo giá trị + tìm kiếm nhị phân, hoặc ordered_set.', 'Fenwick descent or PBDS.'), QS)
def _(q):
    S = []; ops = []; out = []
    for _ in range(q):
        if random.random() < .6: x = R(1, 10**5); bisect.insort(S, x); ops.append(f"add {x}")
        else: k = R(1, max(1, len(S) + 2)); ops.append(f"kth {k}"); out.append(str(S[k - 1]) if k <= len(S) else '-1')
    return f"{q}\n" + ''.join(o + "\n" for o in ops), ''.join(o + "\n" for o in out)

AQIN = ('Dòng 1: $n, q$. Dòng 2: $a_1..a_n$. $q$ dòng thao tác.', 'Line 1: $n\\ q$; line 2: array; $q$ operations.')
def rlr(n): l = R(1, n); return l, R(l, n)

def opsio(n, a0, ops, out): return f"{n} {len(ops)}\n{arr(a0)}\n" + ''.join(o + "\n" for o in ops), ''.join(o + "\n" for o in out)

@task('point-update-range-sum', 'easy', 'fenwick', ['fenwick', 'segment-tree'], 'n, q ≤ 2000', ('Cập nhật điểm, tổng đoạn', 'Point update, range sum'),
      ('Thao tác "1 i x": gán $a_i = x$. Thao tác "2 l r": in tổng $a_l..a_r$.', 'Assign and range-sum queries.'), AQIN, OUTL, ('Fenwick tree.', 'Fenwick tree.'), QS)
def _(n):
    a = ra(n, -1000, 1000); a0 = a[:]; ops = []; out = []
    for _ in range(n):
        if random.random() < .5: i = R(1, n); x = R(-1000, 1000); a[i - 1] = x; ops.append(f"1 {i} {x}")
        else: l, r = rlr(n); ops.append(f"2 {l} {r}"); out.append(str(sum(a[l - 1:r])))
    return opsio(n, a0, ops, out)

@task('range-add-point-query', 'easy', 'difference-array', ['fenwick', 'difference-array'], 'n, q ≤ 2000', ('Cộng đoạn, hỏi điểm', 'Range add, point query'),
      ('Thao tác "1 l r x": cộng $x$ vào $a_l..a_r$. Thao tác "2 i": in $a_i$.', 'Range add and point queries.'), AQIN, OUTL, ('Fenwick trên mảng hiệu.', 'Fenwick over differences.'), QS)
def _(n):
    a = ra(n, -1000, 1000); a0 = a[:]; ops = []; out = []
    for _ in range(n):
        if random.random() < .5:
            l, r = rlr(n); x = R(-100, 100); ops.append(f"1 {l} {r} {x}")
            for j in range(l - 1, r): a[j] += x
        else: i = R(1, n); ops.append(f"2 {i}"); out.append(str(a[i - 1]))
    return opsio(n, a0, ops, out)

@task('range-add-range-sum', 'hard', 'lazy-propagation', ['segment-tree', 'lazy'], 'n, q ≤ 2000', ('Cộng đoạn, tổng đoạn', 'Range add, range sum'),
      ('Thao tác "1 l r x": cộng $x$ vào $a_l..a_r$. Thao tác "2 l r": in tổng $a_l..a_r$.', 'Range add and range sum.'), AQIN, OUTL, ('Segment tree lazy hoặc hai Fenwick.', 'Lazy segment tree or two BITs.'), QS)
def _(n):
    a = ra(n, -1000, 1000); a0 = a[:]; ops = []; out = []
    for _ in range(n):
        l, r = rlr(n)
        if random.random() < .5:
            x = R(-100, 100); ops.append(f"1 {l} {r} {x}")
            for j in range(l - 1, r): a[j] += x
        else: ops.append(f"2 {l} {r}"); out.append(str(sum(a[l - 1:r])))
    return opsio(n, a0, ops, out)

@task('point-update-range-min', 'medium', 'segment-tree', ['segment-tree'], 'n, q ≤ 2000', ('Cập nhật điểm, min đoạn', 'Point update, range minimum'),
      ('Thao tác "1 i x": gán $a_i = x$. Thao tác "2 l r": in $\\min a_l..a_r$.', 'Assign and range-min.'), AQIN, OUTL, ('Segment tree.', 'Segment tree.'), QS)
def _(n):
    a = ra(n, -10**6, 10**6); a0 = a[:]; ops = []; out = []
    for _ in range(n):
        if random.random() < .5: i = R(1, n); x = R(-10**6, 10**6); a[i - 1] = x; ops.append(f"1 {i} {x}")
        else: l, r = rlr(n); ops.append(f"2 {l} {r}"); out.append(str(min(a[l - 1:r])))
    return opsio(n, a0, ops, out)

DSUIN = ('Dòng 1: $n, q$. $q$ dòng: "union u v" hoặc "same u v".', 'Line 1: $n\\ q$; then union / same operations.')
@task('dsu-same', 'easy', 'dsu', ['dsu'], 'n, q ≤ 2000', ('Hợp nhất và kiểm tra cùng nhóm', 'Union and same-set queries'),
      ('"union u v" gộp hai nhóm. "same u v" in YES nếu $u, v$ cùng nhóm, ngược lại NO.', 'DSU with same-set queries.'), DSUIN, OUTL, ('DSU nén đường đi.', 'DSU with path compression.'), QS)
def _(n):
    p = list(range(n + 1))
    def f(x):
        while p[x] != x: p[x] = p[p[x]]; x = p[x]
        return x
    ops = []; out = []
    for _ in range(n):
        u, v = R(1, n), R(1, n)
        if random.random() < .5: ops.append(f"union {u} {v}"); p[f(u)] = f(v)
        else: ops.append(f"same {u} {v}"); out.append('YES' if f(u) == f(v) else 'NO')
    return f"{n} {len(ops)}\n" + ''.join(o + "\n" for o in ops), ''.join(o + "\n" for o in out)

@task('dsu-size', 'easy', 'dsu', ['dsu'], 'n, q ≤ 2000', ('Kích thước nhóm', 'Component size queries'),
      ('"union u v" gộp hai nhóm. "size u" in số phần tử trong nhóm chứa $u$.', 'DSU with size queries.'), ('Dòng 1: $n, q$. $q$ dòng: "union u v" hoặc "size u".', 'Line 1: $n\\ q$; operations.'), OUTL, ('DSU lưu kích thước ở gốc.', 'Sizes at roots.'), QS)
def _(n):
    p = list(range(n + 1)); sz = [1] * (n + 1)
    def f(x):
        while p[x] != x: p[x] = p[p[x]]; x = p[x]
        return x
    ops = []; out = []
    for _ in range(n):
        u, v = R(1, n), R(1, n)
        if random.random() < .5:
            ops.append(f"union {u} {v}"); a, b = f(u), f(v)
            if a != b: p[a] = b; sz[b] += sz[a]
        else: ops.append(f"size {u}"); out.append(str(sz[f(u)]))
    return f"{n} {len(ops)}\n" + ''.join(o + "\n" for o in ops), ''.join(o + "\n" for o in out)

RQIN = ('Dòng 1: $n, q$. Dòng 2: $a_1..a_n$. $q$ dòng truy vấn.', 'Line 1: $n\\ q$; array; queries.')
@task('range-distinct', 'hard', 'sqrt-mo', ['mo', 'offline', 'fenwick'], 'n, q ≤ 2000', ('Số giá trị khác nhau trên đoạn', 'Distinct values in a range'),
      ('Mỗi truy vấn $l, r$: in số giá trị khác nhau trong $a_l..a_r$.', 'Distinct count queries.'), RQIN, QL, ('Thuật toán Mo, hoặc offline + Fenwick theo lần xuất hiện cuối.', 'Mo\'s algorithm or offline BIT.'), QS)
def _(n):
    a = ra(n, 1, max(2, n // 3)); qs = [rlr(n) for _ in range(n)]
    return f"{n} {n}\n{arr(a)}\n" + ''.join(f"{l} {r}\n" for l, r in qs), ''.join(f"{len(set(a[l - 1:r]))}\n" for l, r in qs)

@task('range-kth', 'hard', 'wavelet-tree', ['wavelet-tree', 'persistent'], 'n, q ≤ 2000', ('Phần tử nhỏ thứ k trên đoạn', 'K-th smallest in a range'),
      ('Mỗi truy vấn $l, r, k$: in phần tử nhỏ thứ $k$ của $a_l..a_r$.', 'K-th smallest in $[l,r]$.'), RQIN, QL, ('Wavelet tree hoặc persistent segment tree.', 'Wavelet or persistent segment tree.'), QS)
def _(n):
    a = ra(n, -10**6, 10**6); qs = []
    for _ in range(n):
        l, r = rlr(n); qs.append((l, r, R(1, r - l + 1)))
    return f"{n} {n}\n{arr(a)}\n" + ''.join(f"{l} {r} {k}\n" for l, r, k in qs), ''.join(f"{sorted(a[l - 1:r])[k - 1]}\n" for l, r, k in qs)

@task('range-count-le', 'hard', 'wavelet-tree', ['merge-sort-tree', 'offline'], 'n, q ≤ 2000', ('Đếm phần tử không vượt x trên đoạn', 'Count ≤ x in a range'),
      ('Mỗi truy vấn $l, r, x$: đếm số $i \\in [l, r]$ có $a_i \\le x$.', 'Count elements ≤ x in $[l,r]$.'), RQIN, QL, ('Offline sắp theo $x$ + Fenwick, hoặc merge sort tree.', 'Offline BIT or merge sort tree.'), QS)
def _(n):
    a = ra(n, -1000, 1000); qs = []
    for _ in range(n):
        l, r = rlr(n); qs.append((l, r, R(-1000, 1000)))
    return f"{n} {n}\n{arr(a)}\n" + ''.join(f"{l} {r} {x}\n" for l, r, x in qs), ''.join(f"{sum(1 for v in a[l - 1:r] if v <= x)}\n" for l, r, x in qs)

@task('josephus', 'medium', 'segment-tree', ['simulation', 'math'], 'n ≤ 10^5', ('Bài toán Josephus', 'Josephus problem'),
      ('$n$ người đứng vòng tròn đánh số $1..n$. Bắt đầu đếm từ người 1, người thứ $k$ bị loại, rồi đếm tiếp từ người kế. In người còn lại cuối cùng.', 'Last survivor.'), ('Một dòng: $n, k$.', 'One line: $n\\ k$.'), ONE,
      ('Công thức truy hồi $J(n) = (J(n-1) + k) \\bmod n$.', 'Recurrence.'), (1, 10, 1000, 30000, 100000))
def _(n):
    k = R(1, 1000); j = 0
    for i in range(2, n + 1): j = (j + k) % i
    return f"{n} {k}\n", f"{j + 1}\n"

@task('lru-misses', 'medium', 'stl', ['simulation', 'hashing'], 'n ≤ 2000', ('Bộ nhớ đệm LRU', 'LRU cache misses'),
      ('Bộ nhớ đệm chứa tối đa $C$ trang, khi đầy thì bỏ trang lâu không dùng nhất. Cho dãy truy cập, in số lần trang không có sẵn (miss).', 'Count LRU misses.'), ('Dòng 1: $n, C$. Dòng 2: dãy trang.', 'Line 1: $n\\ C$; line 2: pages.'), ONE,
      ('Danh sách liên kết + bảng băm, hoặc set theo thời điểm dùng gần nhất.', 'Linked list + hash map.'), AS)
def _(n):
    C = R(1, 20); a = ra(n, 1, 40); cache = []; miss = 0
    for x in a:
        if x in cache: cache.remove(x)
        else:
            miss += 1
            if len(cache) == C: cache.pop(0)
        cache.append(x)
    return ain(a, f" {C}"), f"{miss}\n"

@task('kmp-count', 'easy', 'kmp-z', ['string', 'kmp'], '|t|, |p| ≤ 5000', ('Đếm số lần xuất hiện của mẫu', 'Count pattern occurrences'),
      ('Đếm số vị trí xuất hiện (có thể chồng lên nhau) của xâu $p$ trong xâu $t$.', 'Count (overlapping) occurrences of $p$ in $t$.'), ('Dòng 1: $t$. Dòng 2: $p$.', 'Line 1: $t$; line 2: $p$.'), ONE, ('KMP hoặc Z-function.', 'KMP or Z.'), (1, 10, 100, 1000, 5000))
def _(n):
    k = R(1, 3); t = ''.join(random.choice('abc'[:k]) for _ in range(n)); p = ''.join(random.choice('abc'[:k]) for _ in range(R(1, min(5, n))))
    return f"{t}\n{p}\n", f"{sum(1 for i in range(len(t) - len(p) + 1) if t[i:i + len(p)] == p)}\n"

@task('distinct-words', 'easy', 'string-hashing', ['string', 'hashing'], 'n ≤ 2000', ('Số xâu khác nhau', 'Distinct strings'),
      ('Cho $n$ xâu. In số xâu đôi một khác nhau.', 'Number of distinct strings.'), ('Dòng 1: $n$. $n$ dòng mỗi dòng một xâu.', 'Line 1: $n$; then strings.'), ONE, ('set hoặc băm.', 'Set or hashing.'), AS)
def _(n):
    w = [''.join(random.choice('ab') for _ in range(R(1, 6))) for _ in range(n)]; return f"{n}\n" + ''.join(x + "\n" for x in w), f"{len(set(w))}\n"

@task('anagram-groups', 'easy', 'string-hashing', ['string', 'hashing', 'sorting'], 'n ≤ 2000', ('Đếm nhóm đảo chữ', 'Anagram groups'),
      ('Hai xâu cùng nhóm nếu là đảo chữ của nhau. In số nhóm.', 'Number of anagram classes.'), ('Dòng 1: $n$. $n$ dòng mỗi dòng một xâu.', 'Line 1: $n$; then strings.'), ONE, ('Khoá = xâu đã sắp xếp ký tự.', 'Key = sorted string.'), AS)
def _(n):
    w = [''.join(random.choice('abc') for _ in range(R(1, 5))) for _ in range(n)]; return f"{n}\n" + ''.join(x + "\n" for x in w), f"{len({''.join(sorted(x)) for x in w})}\n"

# ================================================================== number theory & combinatorics
def inv(x, p=MOD): return pow(x, p - 2, p)
FN = 2 * 10**6 + 5
FACT = [1] * FN
for _i in range(1, FN): FACT[_i] = FACT[_i - 1] * _i % MOD
def C(n, k): return 0 if k < 0 or k > n else FACT[n] * inv(FACT[k]) % MOD * inv(FACT[n - k]) % MOD
@task('ncr-queries', 'medium', 'modular-combinatorics', ['combinatorics', 'modular'], 'n ≤ 10^6, q ≤ 1000', ('Tổ hợp modulo', 'Binomial coefficients mod p'),
      ('Mỗi truy vấn $n, k$: in $\\binom{n}{k} \\bmod (10^9+7)$ (bằng 0 nếu $k > n$).', 'Answer $\\binom nk$ mod $10^9+7$.'), ('Dòng 1: $q$. $q$ dòng $n, k$.', 'Line 1: $q$; then $n\\ k$.'), QL,
      ('Tiền xử lý giai thừa và nghịch đảo giai thừa.', 'Precompute factorials.'), (1, 10, 100, 500, 1000))
def _(q):
    qs = [(R(0, 10**6), R(0, 10**6)) for _ in range(q)]; qs = [(n, k if random.random() < .2 else R(0, n)) for n, k in qs]
    return f"{q}\n" + ''.join(f"{n} {k}\n" for n, k in qs), ''.join(f"{C(n, k)}\n" for n, k in qs)

def matmul(A, B, m): return [[sum(A[i][k] * B[k][j] for k in range(len(B))) % m for j in range(len(B[0]))] for i in range(len(A))]
def matpow(A, e, m):
    Rm = [[int(i == j) for j in range(len(A))] for i in range(len(A))]
    while e:
        if e & 1: Rm = matmul(Rm, A, m)
        A = matmul(A, A, m); e >>= 1
    return Rm
for K in (2, 3, 4):
    @task(f'linear-rec-{K}', 'hard', 'matrix-power', ['matrix', 'recurrence'], 'n ≤ 10^18', (f'Truy hồi tuyến tính bậc {K}', f'Linear recurrence of order {K}'),
          (f'Dãy $f$ có $f_0..f_{{{K - 1}}}$ cho trước và $f_n = c_1 f_{{n-1}} + \\cdots + c_{{{K}}} f_{{n-{K}}}$. In $f_n \\bmod (10^9+7)$.', f'Order-{K} linear recurrence mod $10^9+7$.'),
          (f'Dòng 1: $n$. Dòng 2: $c_1..c_{{{K}}}$. Dòng 3: $f_0..f_{{{K - 1}}}$.', 'n; coefficients; initial values.'), ONE, ('Lũy thừa ma trận đồng hành $O(K^3 \\log n)$.', 'Companion matrix power.'), (1, 3, 9, 15, 18))
    def _(k, K=K):
        n = R(0, 10**k); c = [R(0, 10) for _ in range(K)]; f0 = [R(0, 10) for _ in range(K)]
        if n < K: ans = f0[n]
        else:
            M = [c] + [[int(j == i) for j in range(K)] for i in range(K - 1)]; P = matpow(M, n - K + 1, MOD)
            ans = sum(P[0][j] * f0[K - 1 - j] for j in range(K)) % MOD
        return f"{n}\n{arr(c)}\n{arr(f0)}\n", f"{ans}\n"

@task('modpow-queries', 'easy', 'number-theory-cp', ['modular', 'fast-power'], 'a, b, m ≤ 10^18, q ≤ 1000', ('Lũy thừa nhanh', 'Fast modular power'),
      ('Mỗi truy vấn $a, b, m$: in $a^b \\bmod m$.', 'Answer $a^b \\bmod m$.'), ('Dòng 1: $q$. $q$ dòng $a, b, m$.', 'Line 1: $q$; then $a\\ b\\ m$.'), QL, ('Bình phương và nhân, dùng __int128 cho phép nhân.', 'Binary exponentiation with __int128.'), (1, 10, 100, 500, 1000))
def _(q):
    qs = [(R(0, 10**18), R(0, 10**18), R(1, 10**18)) for _ in range(q)]
    return f"{q}\n" + ''.join(f"{a} {b} {m}\n" for a, b, m in qs), ''.join(f"{pow(a, b, m)}\n" for a, b, m in qs)

@task('modinv-queries', 'easy', 'number-theory-cp', ['modular', 'inverse'], 'q ≤ 1000', ('Nghịch đảo modulo', 'Modular inverse'),
      ('Mỗi truy vấn $a, m$ ($m \\ge 2$): in $x \\in [0, m)$ với $ax \\equiv 1 \\pmod m$, hoặc $-1$ nếu không tồn tại.', 'Modular inverse or -1.'), ('Dòng 1: $q$. $q$ dòng $a, m$.', 'Line 1: $q$; then $a\\ m$.'), QL, ('Euclid mở rộng.', 'Extended Euclid.'), (1, 10, 100, 500, 1000))
def _(q):
    qs = [(R(1, 10**9), R(2, 10**9)) for _ in range(q)]
    def f(a, m):
        try: return pow(a, -1, m)
        except ValueError: return -1
    return f"{q}\n" + ''.join(f"{a} {m}\n" for a, m in qs), ''.join(f"{f(a, m)}\n" for a, m in qs)

@task('factorial-zeros', 'easy', 'number-theory-cp', ['math', 'legendre'], 'N ≤ 10^18', ('Số chữ số 0 tận cùng của N!', 'Trailing zeros of N!'),
      ('In số chữ số 0 ở cuối của $N!$.', 'Trailing zeros of $N!$.'), NIN, ONE, ('Công thức Legendre với $p = 5$.', 'Legendre with $p=5$.'), BS)
def _(k):
    N = R(1, 10**k); t = 0; p = 5
    while p <= N: t += N // p; p *= 5
    return f"{N}\n", f"{t}\n"

@task('crt-two', 'medium', 'number-theory-cp', ['crt', 'math'], 'm_i ≤ 10^9', ('Định lý số dư Trung Hoa (hai phương trình)', 'CRT for two congruences'),
      ('Tìm $x$ nhỏ nhất $\\ge 0$ với $x \\equiv a_1 \\pmod{m_1}$ và $x \\equiv a_2 \\pmod{m_2}$ (moduli có thể không nguyên tố cùng nhau). In $-1$ nếu vô nghiệm.', 'Smallest solution or -1.'),
      ('Một dòng: $a_1, m_1, a_2, m_2$ ($0 \\le a_i < m_i$).', 'One line: $a_1\\ m_1\\ a_2\\ m_2$.'), ONE, ('Euclid mở rộng; có nghiệm khi $\\gcd(m_1, m_2) \\mid a_2 - a_1$.', 'Extended Euclid.'), (1, 10, 1000, 10**6, 10**9))
def _(M):
    m1, m2 = R(1, M), R(1, M); a1, a2 = R(0, m1 - 1), R(0, m2 - 1)
    if random.random() < .5: x = R(0, 10**9); a1, a2 = x % m1, x % m2
    g = math.gcd(m1, m2)
    if (a2 - a1) % g: ans = -1
    else:
        L = m1 // g * m2; t = (a2 - a1) // g * pow(m1 // g, -1, m2 // g) % (m2 // g) if m2 // g > 1 else 0; ans = (a1 + m1 * t) % L
    return f"{a1} {m1} {a2} {m2}\n", f"{ans}\n"

@task('floor-sum', 'medium', 'multiplicative-sums', ['math', 'sqrt-decomposition'], 'N ≤ 10^12', ('Tổng phần nguyên N/i', 'Sum of floor(N/i)'),
      ('In $\\sum_{i=1}^{N} \\lfloor N/i \\rfloor$.', 'Sum of $\\lfloor N/i\\rfloor$.'), NIN, ONE, ('Gom các $i$ có cùng giá trị $\\lfloor N/i \\rfloor$, $O(\\sqrt N)$.', 'Divisor blocks.'), (1, 2, 4, 8, 12))
def _(k):
    N = R(1, 10**k); t = 0; i = 1
    while i <= N:
        q = N // i; j = N // q; t += q * (j - i + 1); i = j + 1
    return f"{N}\n", f"{t}\n"

@task('phi-sum', 'medium', 'sieve', ['math', 'sieve', 'phi'], 'N ≤ 10^6', ('Tổng hàm Euler', 'Sum of Euler\'s totient'),
      ('In $\\sum_{i=1}^{N} \\varphi(i)$.', 'Sum of $\\varphi(i)$.'), NIN, ONE, ('Sàng tính $\\varphi$ tuyến tính.', 'Totient sieve.'), (1, 10, 1000, 10**5, 10**6))
def _(N):
    ph = list(range(N + 1))
    for i in range(2, N + 1):
        if ph[i] == i:
            for j in range(i, N + 1, i): ph[j] -= ph[j] // i
    return f"{N}\n", f"{sum(ph[1:])}\n"

@task('segmented-sieve', 'hard', 'sieve', ['sieve', 'primes'], 'R ≤ 10^12, R − L ≤ 10^5', ('Đếm số nguyên tố trong đoạn lớn', 'Primes in a large range'),
      ('Đếm số nguyên tố trong $[L, R]$.', 'Count primes in $[L,R]$.'), ('Một dòng: $L, R$.', 'One line: $L\\ R$.'), ONE, ('Sàng phân đoạn với các số nguyên tố $\\le \\sqrt R$.', 'Segmented sieve.'), (10, 1000, 10**6, 10**9, 10**12))
def _(M):
    L = R(1, M); Rr = L + R(0, min(10**5, M)); seg = [True] * (Rr - L + 1); lim = math.isqrt(Rr)
    sv = bytearray([1]) * (lim + 1)
    for i in range(2, lim + 1):
        if sv[i]:
            sv[i * i::i] = bytearray(len(sv[i * i::i]))
            for j in range(max(i * i, (L + i - 1) // i * i), Rr + 1, i): seg[j - L] = False
    c = sum(1 for i, ok in enumerate(seg) if ok and L + i >= 2)
    return f"{L} {Rr}\n", f"{c}\n"

@task('stars-bars', 'easy', 'modular-combinatorics', ['combinatorics'], 'n, k ≤ 10^6', ('Chia kẹo (stars and bars)', 'Stars and bars'),
      ('Đếm số cách chia $n$ viên kẹo giống nhau cho $k$ bạn (có bạn có thể không được kẹo), modulo $10^9+7$.', '$\\binom{n+k-1}{k-1}$ mod $10^9+7$.'), ('Một dòng: $n, k$.', 'One line: $n\\ k$.'), ONE,
      ('$\\binom{n+k-1}{k-1}$.', '$\\binom{n+k-1}{k-1}$.'), (1, 10, 1000, 10**5, 10**6))
def _(M):
    n, k = R(0, M), R(1, M); return f"{n} {k}\n", f"{C(n + k - 1, k - 1)}\n"

@task('gcd-sum-n', 'medium', 'mobius-dirichlet', ['math', 'phi'], 'N ≤ 10^12', ('Tổng gcd(i, N)', 'Sum of gcd(i, N)'),
      ('In $\\sum_{i=1}^{N} \\gcd(i, N)$.', 'Pillai\'s function.'), NIN, ONE, ('$\\sum_{d \\mid N} d\\,\\varphi(N/d)$.', 'Sum over divisors.'), (1, 2, 4, 8, 12))
def _(k):
    N = R(1, 10**k); f = {}; x = N; p = 2
    while p * p <= x:
        while x % p == 0: f[p] = f.get(p, 0) + 1; x //= p
        p += 1
    if x > 1: f[x] = f.get(x, 0) + 1
    t = 1
    for p, e in f.items(): t *= (e + 1) * p ** e - e * p ** (e - 1)
    return f"{N}\n", f"{t}\n"

@task('lucas', 'hard', 'p-adic-lucas', ['combinatorics', 'lucas'], 'n ≤ 10^18, p ≤ 1000 nguyên tố', ('Định lý Lucas', 'Lucas\' theorem'),
      ('In $\\binom{n}{k} \\bmod p$ với $p$ nguyên tố nhỏ.', '$\\binom nk \\bmod p$ for a small prime.'), ('Một dòng: $n, k, p$.', 'One line: $n\\ k\\ p$.'), ONE, ('Viết $n, k$ trong cơ số $p$ và nhân các tổ hợp chữ số.', 'Digits in base $p$.'), (1, 3, 6, 12, 18))
def _(k):
    p = random.choice([2, 3, 5, 7, 11, 13, 97, 101, 997]); n = R(0, 10**k); kk = R(0, n); r = 1; a, b = n, kk
    while a or b: r = r * (math.comb(a % p, b % p) if b % p <= a % p else 0) % p; a //= p; b //= p
    return f"{n} {kk} {p}\n", f"{r}\n"

@task('base-convert', 'easy', 'big-integers', ['math', 'base'], 'N ≤ 10^18, 2 ≤ b ≤ 36', ('Đổi cơ số', 'Base conversion'),
      ('In $N$ trong cơ số $b$ (chữ số lớn hơn 9 dùng A–Z).', 'Write $N$ in base $b$.'), ('Một dòng: $N, b$.', 'One line: $N\\ b$.'), ('Một xâu.', 'One string.'), ('Chia lấy dư liên tiếp.', 'Repeated division.'), BS)
def _(k):
    N = R(0, 10**k); b = R(2, 36); D = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'; s = ''; x = N
    while x: s = D[x % b] + s; x //= b
    return f"{N} {b}\n", (s or '0') + "\n"

@task('pow2-digit-sum', 'medium', 'big-integers', ['big-integer'], 'n ≤ 3000', ('Tổng chữ số của 2^n', 'Digit sum of 2^n'),
      ('In tổng các chữ số thập phân của $2^n$.', 'Digit sum of $2^n$.'), ('Một dòng: $n$.', 'One line: $n$.'), ONE, ('Số lớn: nhân đôi mảng chữ số $n$ lần.', 'Big-integer doubling.'), (1, 10, 100, 1000, 3000))
def _(n): return f"{n}\n", f"{sum(map(int, str(2 ** n)))}\n"

@task('fraction-sum', 'medium', 'number-theory-cp', ['math', 'gcd'], 'n ≤ 20', ('Cộng phân số', 'Adding fractions'),
      ('Cho $n$ phân số $p_i / q_i$. In tổng ở dạng tối giản "P/Q" ($Q > 0$).', 'Sum in lowest terms.'), ('Dòng 1: $n$. $n$ dòng $p_i, q_i$ ($q_i > 0$).', 'Line 1: $n$; then $p\\ q$.'), ('Một dòng P/Q.', 'One line P/Q.'),
      ('Cộng dần và rút gọn bằng gcd; cẩn thận tràn số (dùng số lớn hoặc __int128).', 'Add and reduce by gcd.'), (1, 3, 8, 14, 20))
def _(n):
    from fractions import Fraction
    F = [(R(-100, 100), R(1, 30)) for _ in range(n)]; s = sum((Fraction(p, q) for p, q in F), Fraction(0))
    return f"{n}\n" + ''.join(f"{p} {q}\n" for p, q in F), f"{s.numerator}/{s.denominator}\n"

@task('pisano', 'medium', 'matrix-power', ['math', 'fibonacci'], 'm ≤ 2000', ('Chu kỳ Pisano', 'Pisano period'),
      ('In chu kỳ của dãy Fibonacci modulo $m$ ($m \\ge 2$).', 'Period of Fibonacci mod $m$.'), ('Một dòng: $m$.', 'One line: $m$.'), ONE, ('Duyệt tới khi gặp lại cặp (0, 1); chu kỳ không quá $6m$.', 'Iterate until (0,1) repeats.'), (2, 10, 100, 1000, 2000))
def _(m):
    m = max(2, m); a, b, i = 0, 1, 0
    while True:
        a, b = b, (a + b) % m; i += 1
        if a == 0 and b == 1: break
    return f"{m}\n", f"{i}\n"

@task('nonneg-solutions', 'medium', 'diophantine-pell', ['math', 'diophantine'], 'a, b ≤ 1000, n ≤ 10^6', ('Đếm nghiệm không âm ax + by = n', 'Non-negative solutions of ax + by = n'),
      ('Đếm số cặp nguyên $x, y \\ge 0$ với $ax + by = n$.', 'Count non-negative solutions.'), ('Một dòng: $a, b, n$.', 'One line: $a\\ b\\ n$.'), ONE, ('Euclid mở rộng tìm một nghiệm rồi đếm theo bước $b/g$.', 'Extended Euclid then count.'), (1, 10, 1000, 10**5, 10**6))
def _(M):
    a, b = R(1, 1000), R(1, 1000); n = R(0, M)
    c = sum(1 for x in range(n // a + 1) if (n - a * x) % b == 0)
    return f"{a} {b} {n}\n", f"{c}\n"

# ================================================================== write out
TP = 'src/data/codeProblemTests6'
SP = 'src/data/codeProblemSamples.json'
samples = json.load(open(SP))
tests = []
for p in PROBS:
    ts = p.pop('_tests')
    assert ts and all(t['expectedOutput'] for t in ts), p['id']
    tests.append({'id': p['id'], 'tests': ts})
    samples[p['id']] = ts[0]
chunks, cur, size = [], [], 0
for t in tests:
    s = len(json.dumps(t, ensure_ascii=False))
    if cur and size + s > 4_000_000: chunks.append(cur); cur, size = [], 0
    cur.append(t); size += s
chunks.append(cur)
for f in os.listdir('src/data'):
    if f.startswith('codeProblemTests6'): os.remove(os.path.join('src/data', f))
for i, ch in enumerate(chunks):
    json.dump(ch, open(f'{TP}{i}.json' if i else f'{TP}.json', 'w'), ensure_ascii=False)
json.dump(samples, open(SP, 'w'), ensure_ascii=False)
ts = ("import type { CodeProblem } from './codeProblems.ts';\n\n/** Sixth batch: classic tasks (trees, graphs, grids, DP, greedy, geometry, bits, data structures, number theory), generated by scripts/gen-code-tests-6.py. */\n"
      "export const CODE_PROBLEMS_6: Array<CodeProblem & { editorial: { vi: string; en: string } }> = " + json.dumps(PROBS, ensure_ascii=False, separators=(',', ':')) + ";\n")
open('src/data/codeProblems6.ts', 'w').write(ts)
print(len(PROBS), 'problems,', len(chunks), 'test files,', sum(len(json.dumps(c)) for c in chunks) // 1024, 'KB')
print(Counter(p['difficulty'] for p in PROBS))

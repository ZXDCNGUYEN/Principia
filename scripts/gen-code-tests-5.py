# Fifth batch: a large practice set built from problem families.
# Each family combines an operation (sum, xor, gcd, ...) with a task structure
# (whole array, range queries, sliding window, counting subarrays, ...), so every
# problem asks for something different and is solved with the techniques from the lectures.
# Run from the project root:  python3 scripts/gen-code-tests-5.py
import json, random, math, os, sys
from functools import reduce
from collections import Counter, deque
sys.setrecursionlimit(1 << 20)
random.seed(20261221)
R = random.randint
MOD = 10**9 + 7
arr = lambda a: ' '.join(map(str, a))
PROBS = []

def T(i, o): return {'stdin': i, 'expectedOutput': o}

def add(id, diff, tags, lecture, limits, title, st, inp, out, ed, cases):
    assert id not in SEEN, id
    SEEN.add(id)
    PROBS.append(dict(id=id, difficulty=diff, tags=tags, lecture=lecture, limits=limits,
                      title={'vi': title[0], 'en': title[1]}, statement={'vi': st[0], 'en': st[1]},
                      input={'vi': inp[0], 'en': inp[1]}, output={'vi': out[0], 'en': out[1]},
                      editorial={'vi': ed[0], 'en': ed[1]}, _tests=cases))
SEEN = set()

# ------------------------------------------------------------------ helpers
N_SIEVE = 200001
spf = list(range(N_SIEVE))
for i in range(2, int(N_SIEVE ** 0.5) + 1):
    if spf[i] == i:
        for j in range(i * i, N_SIEVE, i):
            if spf[j] == j: spf[j] = i
def isprime(n): return n >= 2 and (spf[n] == n if n < N_SIEVE else all(n % p for p in range(2, int(n ** .5) + 1)))
def factor(n):
    f = {}
    while n > 1 and n < N_SIEVE:
        p = spf[n]; f[p] = f.get(p, 0) + 1; n //= p
    p = 2
    while n > 1 and p * p <= n:
        while n % p == 0: f[p] = f.get(p, 0) + 1; n //= p
        p += 1
    if n > 1: f[n] = f.get(n, 0) + 1
    return f
def lcm(a, b): return a // math.gcd(a, b) * b

# ================================================================== A. array operations
# name, vi phrase, en phrase, function, value generator, monotone-when-extending (for "longest"), lecture
def g_any(): return R(-50, 50)
def g_pos(): return R(1, 60)
def g_small(): return R(0, 20)
def g_gcd(): return R(1, 6) * random.choice([1, 2, 3, 4, 6, 12])
def g_big(): return R(1, 10**6)
OPS = [
    ('sum', 'tổng các phần tử', 'the sum of the elements', lambda a: sum(a), g_any, False, 'prefix-sum'),
    ('psum', 'tổng các phần tử (các số đều dương)', 'the sum of the elements (all positive)', lambda a: sum(a), g_pos, True, 'two-pointers'),
    ('xor', 'XOR của các phần tử', 'the XOR of the elements', lambda a: reduce(lambda x, y: x ^ y, a, 0), g_small, False, 'bitmask-bitset'),
    ('or', 'OR (phép hoặc bit) của các phần tử', 'the bitwise OR of the elements', lambda a: reduce(lambda x, y: x | y, a, 0), g_small, True, 'bitmask-bitset'),
    ('and', 'AND (phép và bit) của các phần tử', 'the bitwise AND of the elements', lambda a: reduce(lambda x, y: x & y, a), lambda: R(0, 63), False, 'bitmask-bitset'),
    ('min', 'giá trị nhỏ nhất', 'the minimum', min, g_any, False, 'sparse-table'),
    ('max', 'giá trị lớn nhất', 'the maximum', max, g_any, True, 'sparse-table'),
    ('range', 'hiệu giữa giá trị lớn nhất và nhỏ nhất', 'the maximum minus the minimum', lambda a: max(a) - min(a), g_any, True, 'sliding-window-deque'),
    ('gcd', 'ước chung lớn nhất', 'the greatest common divisor', lambda a: reduce(math.gcd, a), g_gcd, False, 'number-theory-cp'),
    ('lcm', 'bội chung nhỏ nhất (lấy dư cho $10^9+7$)', 'the least common multiple modulo $10^9+7$', lambda a: reduce(lcm, a) % MOD, lambda: R(1, 30), True, 'number-theory-cp'),
    ('prod', 'tích các phần tử, lấy dư cho $10^9+7$', 'the product modulo $10^9+7$', lambda a: reduce(lambda x, y: x * y % MOD, a, 1), lambda: R(1, 10**9), False, 'modular-combinatorics'),
    ('even', 'số lượng phần tử chẵn', 'the number of even elements', lambda a: sum(x % 2 == 0 for x in a), g_big, True, 'prefix-sum'),
    ('prime', 'số lượng phần tử là số nguyên tố', 'the number of prime elements', lambda a: sum(isprime(x) for x in a), lambda: R(1, 200000), True, 'sieve'),
    ('square', 'số lượng phần tử là số chính phương', 'the number of perfect squares', lambda a: sum(math.isqrt(x) ** 2 == x for x in a), lambda: random.choice([R(0, 400), R(0, 20) ** 2]), True, 'prefix-sum'),
    ('distinct', 'số lượng giá trị khác nhau', 'the number of distinct values', lambda a: len(set(a)), lambda: R(1, 15), True, 'sqrt-mo'),
    ('sqsum', 'tổng bình phương các phần tử', 'the sum of squares', lambda a: sum(x * x for x in a), g_any, False, 'prefix-sum'),
    ('digits', 'tổng các chữ số của mọi phần tử', 'the total digit sum of all elements', lambda a: sum(sum(map(int, str(x))) for x in a), g_big, True, 'prefix-sum'),
    ('mode', 'số lần xuất hiện của giá trị xuất hiện nhiều nhất', 'the highest frequency of any value', lambda a: max(Counter(a).values()), lambda: R(1, 8), True, 'sqrt-mo'),
]
OPMAP = {o[0]: o for o in OPS}

def rnd_array(gen, n): return [gen() for _ in range(n)]

STRUCT_TITLES = {
    'whole': ('{T} của dãy', '{T} of an array'),
    'prefix': ('{T} của mọi tiền tố', '{T} of every prefix'),
    'suffix': ('{T} của mọi hậu tố', '{T} of every suffix'),
    'range': ('Truy vấn đoạn: {t}', 'Range queries: {t}'),
    'window': ('Cửa sổ trượt: {t}', 'Sliding window: {t}'),
    'count': ('Đếm đoạn con có {t} bằng K', 'Count subarrays whose {t} equals K'),
    'longest': ('Đoạn con dài nhất có {t} không quá K', 'Longest subarray with {t} at most K'),
    'split': ('Chia đôi dãy: {t} hai phần gần nhau nhất', 'Split the array: closest {t}'),
    'equalsplit': ('Đếm cách chia đôi có {t} bằng nhau', 'Count splits with equal {t}'),
    'remove': ('Xoá một phần tử để {t} lớn nhất', 'Remove one element to maximise {t}'),
    'update': ('Cập nhật điểm và truy vấn {t}', 'Point updates and {t} queries'),
    'best': ('Đoạn con độ dài K có {t} lớn nhất', 'Length-K subarray with the largest {t}'),
}

def cap(s): return s[0].upper() + s[1:]

for key, tvi, ten, f, gen, mono, lect in OPS:
    TV, TE = cap(tvi.split(' (')[0].split(',')[0]), cap(ten.split(' (')[0].split(' modulo')[0])
    tv, te = tvi.split(' (')[0].split(',')[0], ten.split(' (')[0].split(' modulo')[0]
    vals_note_vi = ' Mọi số đều dương.' if key == 'psum' else ''
    modnote_vi = ' Kết quả lấy dư cho $10^9+7$.' if key in ('lcm', 'prod') else ''
    modnote_en = ' Output it modulo $10^9+7$.' if key in ('lcm', 'prod') else ''
    sizes = [6, 10, 40, 150, 600, 1500]

    # whole
    def mk(n, gen=gen, f=f): a = rnd_array(gen, n); return T(f"{n}\n{arr(a)}\n", f"{f(a)}\n")
    add(f'g5-{key}-whole', 'easy', ['array', key], lect, 'n ≤ 2000', (STRUCT_TITLES['whole'][0].format(T=TV), STRUCT_TITLES['whole'][1].format(T=TE)),
        (f'Cho dãy $a_1, a_2, \\ldots, a_n$. Hãy tính {tvi}.{vals_note_vi}', f'Given $a_1, \\ldots, a_n$, compute {ten}.'),
        ('Dòng 1: $n$. Dòng 2: $n$ số nguyên.', 'Line 1: $n$. Line 2: $n$ integers.'), ('Một số.', 'One number.'),
        (f'Duyệt một lượt và cập nhật dần kết quả. $O(n)$.', 'One pass. $O(n)$.'), [mk(n) for n in sizes])

    # prefix / suffix
    for kind in ('prefix', 'suffix'):
        def mk(n, gen=gen, f=f, kind=kind):
            a = rnd_array(gen, n)
            res = [f(a[:i + 1]) for i in range(n)] if kind == 'prefix' else [f(a[i:]) for i in range(n)]
            return T(f"{n}\n{arr(a)}\n", arr(res) + "\n")
        w = 'tiền tố $a_1..a_i$' if kind == 'prefix' else 'hậu tố $a_i..a_n$'
        we = 'prefix $a_1..a_i$' if kind == 'prefix' else 'suffix $a_i..a_n$'
        add(f'g5-{key}-{kind}', 'easy', ['array', key, kind], lect, 'n ≤ 1000', (STRUCT_TITLES[kind][0].format(T=TV), STRUCT_TITLES[kind][1].format(T=TE)),
            (f'Cho dãy $a_1, \\ldots, a_n$. Với mỗi $i$ từ 1 đến $n$, in {tvi} của {w}.{vals_note_vi}', f'For each $i$, print {ten} of the {we}.'),
            ('Dòng 1: $n$. Dòng 2: $n$ số.', 'Line 1: $n$. Line 2: the array.'), ('$n$ số trên một dòng.', '$n$ numbers on one line.'),
            ('Giữ kết quả của đoạn trước và gộp thêm một phần tử mỗi bước, không tính lại từ đầu.' if key not in ('distinct', 'mode') else 'Dùng mảng đếm (hoặc map) để cập nhật khi thêm một phần tử.',
             'Extend the previous answer by one element each step.'), [mk(n) for n in sizes[:5]])

    # range queries
    def mk(n, q, gen=gen, f=f):
        a = rnd_array(gen, n); qs = []
        for _ in range(q):
            l = R(1, n); r = R(l, n); qs.append((l, r))
        return T(f"{n} {q}\n{arr(a)}\n" + ''.join(f"{l} {r}\n" for l, r in qs), ''.join(f"{f(a[l-1:r])}\n" for l, r in qs))
    how = {'sum': 'mảng cộng dồn', 'psum': 'mảng cộng dồn', 'xor': 'XOR cộng dồn (tiền tố)', 'sqsum': 'mảng cộng dồn của bình phương', 'digits': 'mảng cộng dồn',
           'even': 'mảng cộng dồn đếm', 'prime': 'sàng rồi cộng dồn', 'square': 'mảng cộng dồn đếm', 'prod': 'segment tree (tích có thể bằng 0 theo modulo nên tránh chia)',
           'min': 'sparse table $O(1)$ mỗi truy vấn', 'max': 'sparse table', 'gcd': 'sparse table (gcd lũy đẳng)', 'or': 'sparse table hoặc đếm bit theo tiền tố', 'and': 'đếm bit theo tiền tố',
           'range': 'hai sparse table cho max và min', 'lcm': 'segment tree với lcm', 'distinct': 'thuật toán Mo hoặc Fenwick offline', 'mode': 'thuật toán Mo'}[key]
    add(f'g5-{key}-range', 'medium', ['array', key, 'queries'], lect, 'n, q ≤ 2000', (STRUCT_TITLES['range'][0].format(t=tv), STRUCT_TITLES['range'][1].format(t=te)),
        (f'Cho dãy $a_1, \\ldots, a_n$ và $q$ truy vấn, mỗi truy vấn gồm $l, r$: in {tvi} của đoạn $a_l, \\ldots, a_r$.{vals_note_vi}', f'Answer $q$ queries: {ten} of $a_l..a_r$.'),
        ('Dòng 1: $n, q$. Dòng 2: dãy. $q$ dòng tiếp: $l, r$ ($1 \\le l \\le r \\le n$).', 'Line 1: $n, q$. Line 2: array. Then $q$ lines $l, r$.'),
        ('$q$ dòng, mỗi dòng một đáp án.', 'One answer per line.'), (f'Tiền xử lý bằng {how}.', f'Preprocess ({how}).'),
        [mk(5, 5), mk(10, 10), mk(80, 80), mk(500, 500), mk(2000, 2000)])

    # sliding window
    def mk(n, k, gen=gen, f=f):
        a = rnd_array(gen, n); return T(f"{n} {k}\n{arr(a)}\n", arr([f(a[i:i + k]) for i in range(n - k + 1)]) + "\n")
    add(f'g5-{key}-window', 'medium', ['array', key, 'sliding-window'], 'sliding-window-deque', 'k ≤ n ≤ 1000', (STRUCT_TITLES['window'][0].format(t=tv), STRUCT_TITLES['window'][1].format(t=te)),
        (f'Cho dãy $a_1, \\ldots, a_n$ và số $k$. Với mỗi đoạn liên tiếp độ dài $k$ (từ trái sang phải), in {tvi} của đoạn đó.{vals_note_vi}', f'For every window of length $k$, print {ten}.'),
        ('Dòng 1: $n, k$. Dòng 2: dãy.', 'Line 1: $n, k$. Line 2: array.'), ('$n - k + 1$ số trên một dòng.', '$n-k+1$ numbers.'),
        ('Khi trượt cửa sổ, thêm phần tử mới và bỏ phần tử cũ. Với min/max dùng deque đơn điệu; với đếm dùng mảng tần số.', 'Add the new element, drop the old one (monotonic deque for min/max).'),
        [mk(6, 3), mk(10, 1), mk(50, 7), mk(400, 30), mk(1000, 100)])

    # best window of length K
    def mk(n, k, gen=gen, f=f):
        a = rnd_array(gen, n); return T(f"{n} {k}\n{arr(a)}\n", f"{max(f(a[i:i + k]) for i in range(n - k + 1))}\n")
    add(f'g5-{key}-best', 'medium', ['array', key, 'sliding-window'], 'sliding-window-deque', 'k ≤ n ≤ 1000', (STRUCT_TITLES['best'][0].format(t=tv), STRUCT_TITLES['best'][1].format(t=te)),
        (f'Trong mọi đoạn con liên tiếp độ dài đúng $k$, tìm giá trị lớn nhất của {tvi} của đoạn.{vals_note_vi}{modnote_vi}', f'Over all windows of length $k$, find the largest {ten}.{modnote_en}'),
        ('Dòng 1: $n, k$. Dòng 2: dãy.', 'Line 1: $n, k$. Line 2: array.'), ('Một số.', 'One number.'),
        ('Tính giá trị cho từng cửa sổ bằng kỹ thuật cửa sổ trượt rồi lấy lớn nhất.', 'Sliding window, take the maximum.'),
        [mk(6, 2), mk(10, 10), mk(60, 5), mk(400, 40), mk(1000, 250)])

    # count subarrays with value K
    def mk(n, gen=gen, f=f):
        a = rnd_array(gen, n); cnt = Counter()
        for i in range(n):
            for j in range(i, n): cnt[f(a[i:j + 1])] += 1
        K = random.choice(list(cnt.keys())) if random.random() < .9 else 10**9 + 5
        return T(f"{n} {K}\n{arr(a)}\n", f"{cnt[K]}\n")
    if key not in ('lcm', 'prod', 'sqsum', 'digits'):
        add(f'g5-{key}-count', 'hard' if key in ('min', 'max', 'range', 'gcd', 'or', 'and', 'distinct', 'mode') else 'medium', ['array', key, 'counting'], lect, 'n ≤ 120',
            (STRUCT_TITLES['count'][0].format(t=tv), STRUCT_TITLES['count'][1].format(t=te)),
            (f'Đếm số đoạn con liên tiếp $a_l, \\ldots, a_r$ ($l \\le r$) có {tvi} bằng đúng $K$.{vals_note_vi}', f'Count subarrays whose {ten} equals $K$.'),
            ('Dòng 1: $n, K$. Dòng 2: dãy.', 'Line 1: $n, K$. Line 2: array.'), ('Một số.', 'One number.'),
            ('Với tổng/XOR: đếm cặp tiền tố bằng map. Với min, max, gcd, OR: mỗi đầu phải chỉ có $O(\\log)$ giá trị khác nhau, hoặc dùng hai con trỏ đếm “≤ K” trừ “≤ K−1”.',
             'Prefix sums with a hash map, or two pointers counting (≤K) − (≤K−1).'), [mk(n) for n in (5, 8, 30, 80, 120)])

    # longest subarray with value <= K (monotone ops)
    if mono:
        def mk(n, gen=gen, f=f):
            a = rnd_array(gen, n); vals = sorted(f(a[i:j + 1]) for i in range(n) for j in range(i, min(n, i + 12)))
            K = random.choice(vals); best = 0
            for i in range(n):
                for j in range(i, n):
                    if f(a[i:j + 1]) <= K: best = max(best, j - i + 1)
                    else: break
            return T(f"{n} {K}\n{arr(a)}\n", f"{best}\n")
        add(f'g5-{key}-longest', 'medium', ['array', key, 'two-pointers'], 'two-pointers', 'n ≤ 150', (STRUCT_TITLES['longest'][0].format(t=tv), STRUCT_TITLES['longest'][1].format(t=te)),
            (f'Tìm độ dài lớn nhất của một đoạn con liên tiếp có {tvi} không vượt quá $K$ (in 0 nếu không có).{vals_note_vi}', f'Longest subarray whose {ten} is at most $K$ (0 if none).'),
            ('Dòng 1: $n, K$. Dòng 2: dãy.', 'Line 1: $n, K$. Line 2: array.'), ('Một số.', 'One number.'),
            ('Giá trị không giảm khi mở rộng đoạn, nên dùng hai con trỏ: tăng đầu phải, khi vượt $K$ thì dịch đầu trái. $O(n)$.', 'Monotone when extending: two pointers.'),
            [mk(n) for n in (5, 10, 40, 100, 150)])

    # split into two non-empty parts: minimise |f(left) - f(right)|
    def mk(n, gen=gen, f=f):
        a = rnd_array(gen, n); return T(f"{n}\n{arr(a)}\n", f"{min(abs(f(a[:i]) - f(a[i:])) for i in range(1, n))}\n")
    add(f'g5-{key}-split', 'medium', ['array', key, 'prefix'], 'prefix-sum', '2 ≤ n ≤ 1000', (STRUCT_TITLES['split'][0].format(t=tv), STRUCT_TITLES['split'][1].format(t=te)),
        (f'Chia dãy thành hai phần liên tiếp khác rỗng $a_1..a_i$ và $a_{{i+1}}..a_n$. Gọi $L$, $R$ là {tvi} của hai phần{" (sau khi lấy dư)" if key in ("lcm", "prod") else ""}. Tìm giá trị nhỏ nhất của $|L - R|$.{vals_note_vi}',
         f'Split into a non-empty prefix and suffix; minimise $|L-R|$ where $L, R$ are their {ten}.'),
        ('Dòng 1: $n$. Dòng 2: dãy.', 'Line 1: $n$. Line 2: array.'), ('Một số.', 'One number.'),
        ('Tính giá trị cho mọi tiền tố và mọi hậu tố trong $O(n)$, rồi thử mọi điểm chia.', 'Prefix and suffix values, try every cut.'),
        [mk(n) for n in (2, 5, 30, 300, 1000)])

    # count equal splits
    def mk(n, gen=gen, f=f):
        a = rnd_array(gen, n); return T(f"{n}\n{arr(a)}\n", f"{sum(f(a[:i]) == f(a[i:]) for i in range(1, n))}\n")
    add(f'g5-{key}-equalsplit', 'easy', ['array', key, 'prefix'], 'prefix-sum', '2 ≤ n ≤ 1000', (STRUCT_TITLES['equalsplit'][0].format(t=tv), STRUCT_TITLES['equalsplit'][1].format(t=te)),
        (f'Có bao nhiêu vị trí $i$ ($1 \\le i < n$) sao cho {tvi} của $a_1..a_i$ bằng {tvi} của $a_{{i+1}}..a_n$?{vals_note_vi}', f'How many cuts give equal {ten} on both sides?'),
        ('Dòng 1: $n$. Dòng 2: dãy.', 'Line 1: $n$. Line 2: array.'), ('Một số.', 'One number.'),
        ('Tiền xử lý giá trị tiền tố và hậu tố, so sánh tại mỗi điểm chia.', 'Prefix and suffix arrays.'),
        [mk(n) for n in (2, 6, 40, 400, 1000)])

    # remove one element to maximise
    def mk(n, gen=gen, f=f):
        a = rnd_array(gen, n); return T(f"{n}\n{arr(a)}\n", f"{max(f(a[:i] + a[i + 1:]) for i in range(n))}\n")
    add(f'g5-{key}-remove', 'medium', ['array', key, 'prefix'], lect, '2 ≤ n ≤ 500', (STRUCT_TITLES['remove'][0].format(t=tv), STRUCT_TITLES['remove'][1].format(t=te)),
        (f'Xoá đúng một phần tử khỏi dãy. Tìm giá trị lớn nhất có thể của {tvi} của các phần tử còn lại.{vals_note_vi}{modnote_vi}', f'Delete exactly one element to maximise {ten} of the rest.{modnote_en}'),
        ('Dòng 1: $n$. Dòng 2: dãy.', 'Line 1: $n$. Line 2: array.'), ('Một số.', 'One number.'),
        ('Gộp kết quả tiền tố $a_1..a_{i-1}$ với hậu tố $a_{i+1}..a_n$ cho từng $i$ (kỹ thuật tiền tố – hậu tố).', 'Combine prefix and suffix values around each index.'),
        [mk(n) for n in (2, 5, 30, 200, 500)])

    # point updates + range queries
    if key not in ('distinct', 'mode'):
        def mk(n, q, gen=gen, f=f):
            a = rnd_array(gen, n); inp = [f"{n} {q}", arr(a)]; out = []
            for _ in range(q):
                if random.random() < .5:
                    i = R(1, n); v = gen(); a[i - 1] = v; inp.append(f"1 {i} {v}")
                else:
                    l = R(1, n); r = R(l, n); inp.append(f"2 {l} {r}"); out.append(str(f(a[l - 1:r])))
            return T('\n'.join(inp) + '\n', '\n'.join(out) + ('\n' if out else ''))
        add(f'g5-{key}-update', 'hard', ['array', key, 'segment-tree'], 'segment-tree', 'n, q ≤ 2000', (STRUCT_TITLES['update'][0].format(t=tv), STRUCT_TITLES['update'][1].format(t=te)),
            (f'Cho dãy $a_1..a_n$ và $q$ thao tác: `1 i v` gán $a_i = v$; `2 l r` in {tvi} của đoạn $a_l..a_r$.{vals_note_vi}', f'Operations: `1 i v` sets $a_i=v$; `2 l r` prints {ten} of $a_l..a_r$.'),
            ('Dòng 1: $n, q$. Dòng 2: dãy. $q$ dòng thao tác.', 'Line 1: $n, q$. Line 2: array. Then $q$ operations.'), ('Mỗi thao tác loại 2 in một dòng.', 'One line per type-2 operation.'),
            ('Segment tree: mỗi nút lưu giá trị của đoạn mình quản lý, gộp hai con bằng phép toán tương ứng. $O(\\log n)$ mỗi thao tác.', 'Segment tree with the matching merge.'),
            [mk(5, 6), mk(20, 30), mk(200, 300), mk(2000, 2000)])

# ================================================================== B. number functions
def ndiv(n): return reduce(lambda x, e: x * (e + 1), factor(n).values(), 1)
def sdiv(n): return reduce(lambda x, pe: x * (pe[0] ** (pe[1] + 1) - 1) // (pe[0] - 1), factor(n).items(), 1)
def phi(n):
    r = n
    for p in factor(n): r = r // p * (p - 1)
    return r
def mu(n):
    f = factor(n)
    return 0 if any(e > 1 for e in f.values()) else (-1) ** len(f)
def collatz(n):
    c = 0
    while n != 1: n = n // 2 if n % 2 == 0 else 3 * n + 1; c += 1
    return c
def droot(n): return 0 if n == 0 else 1 + (n - 1) % 9
NFUN = [
    ('ndiv', 'số ước dương của $x$', 'the number of divisors of $x$', ndiv, 'number-theory-cp'),
    ('sdiv', 'tổng các ước dương của $x$', 'the sum of divisors of $x$', sdiv, 'number-theory-cp'),
    ('phi', 'giá trị hàm Euler $\\varphi(x)$', "Euler's totient $\\varphi(x)$", phi, 'number-theory-cp'),
    ('mu', 'giá trị hàm Möbius $\\mu(x)$', 'the Möbius function $\\mu(x)$', mu, 'mobius-dirichlet'),
    ('omega', 'số ước nguyên tố khác nhau của $x$', 'the number of distinct prime factors of $x$', lambda n: len(factor(n)), 'sieve'),
    ('bigomega', 'số thừa số nguyên tố của $x$ tính cả bội', 'the number of prime factors of $x$ with multiplicity', lambda n: sum(factor(n).values()), 'sieve'),
    ('lpf', 'ước nguyên tố lớn nhất của $x$ (quy ước bằng 1 khi $x = 1$)', 'the largest prime factor of $x$ (1 for $x=1$)', lambda n: max(factor(n), default=1), 'sieve'),
    ('spf', 'ước nguyên tố nhỏ nhất của $x$ (quy ước bằng 1 khi $x = 1$)', 'the smallest prime factor of $x$ (1 for $x=1$)', lambda n: min(factor(n), default=1), 'sieve'),
    ('isprime', '1 nếu $x$ là số nguyên tố, ngược lại 0', '1 if $x$ is prime, else 0', lambda n: int(isprime(n)), 'sieve'),
    ('digsum', 'tổng các chữ số của $x$', 'the digit sum of $x$', lambda n: sum(map(int, str(n))), 'complexity'),
    ('digprod', 'tích các chữ số của $x$', 'the product of the digits of $x$', lambda n: reduce(lambda a, b: a * b, map(int, str(n)), 1), 'complexity'),
    ('rev', 'số đảo ngược của $x$ (bỏ số 0 ở đầu)', 'the reverse of $x$ (drop leading zeros)', lambda n: int(str(n)[::-1]), 'complexity'),
    ('popcount', 'số bit 1 trong biểu diễn nhị phân của $x$', 'the number of 1 bits of $x$', lambda n: bin(n).count('1'), 'bitmask-bitset'),
    ('ctz', 'số chữ số 0 tận cùng trong biểu diễn nhị phân của $x$', 'the number of trailing zero bits of $x$', lambda n: (n & -n).bit_length() - 1, 'bitmask-bitset'),
    ('pal', '1 nếu $x$ đối xứng (đọc xuôi ngược như nhau), ngược lại 0', '1 if $x$ is a decimal palindrome, else 0', lambda n: int(str(n) == str(n)[::-1]), 'complexity'),
    ('binpal', '1 nếu biểu diễn nhị phân của $x$ đối xứng, ngược lại 0', '1 if the binary form of $x$ is a palindrome', lambda n: int(bin(n)[2:] == bin(n)[2:][::-1]), 'bitmask-bitset'),
    ('collatz', 'số bước Collatz để $x$ về 1 (chẵn thì chia 2, lẻ thì nhân 3 cộng 1)', 'the number of Collatz steps from $x$ to 1', collatz, 'complexity'),
    ('droot', 'căn số học của $x$ (cộng các chữ số lặp lại đến khi còn một chữ số)', 'the digital root of $x$', droot, 'number-theory-cp'),
    ('aliquot', 'tổng các ước dương nhỏ hơn $x$ của $x$', 'the sum of proper divisors of $x$', lambda n: sdiv(n) - n, 'number-theory-cp'),
    ('sqfree', '1 nếu $x$ không chia hết cho bình phương số nguyên tố nào, ngược lại 0', '1 if $x$ is square-free, else 0', lambda n: int(mu(n) != 0), 'mobius-dirichlet'),
    ('isqrt', 'phần nguyên của căn bậc hai của $x$', 'the integer square root of $x$', math.isqrt, 'binary-search'),
]
for key, dvi, den, g, lect in NFUN:
    short = dvi.split(' (')[0].split(' của $x$')[0]
    sh_en = den.split(' (')[0].split(' of $x$')[0]
    titlev = cap(short.replace('1 nếu $x$ là ', 'kiểm tra ').replace('1 nếu ', 'kiểm tra ').replace(', ngược lại 0', '').replace('giá trị ', ''))
    titlee = cap(sh_en.replace('1 if $x$ is ', 'is ').replace('1 if ', '').replace(', else 0', ''))
    # single
    add(f'g5-n-{key}-one', 'easy', ['math', key], lect, '1 ≤ x ≤ 10^{12}' if key not in ('collatz',) else '1 ≤ x ≤ 10^6', (titlev, titlee),
        (f'Cho số nguyên dương $x$. In {dvi}.', f'Given $x$, print {den}.'), ('Một số $x$.', 'One integer $x$.'), ('Một số.', 'One number.'),
        ('Phân tích thừa số bằng thử chia tới $\\sqrt{x}$, hoặc làm trực tiếp theo định nghĩa.', 'Trial division up to $\\sqrt x$ or direct computation.'),
        [T(f"{x}\n", f"{g(x)}\n") for x in ([1, 12, 97, 360, R(10**5, 10**6), R(10**9, 10**12) if key != 'collatz' else R(10**5, 10**6), 2**R(20, 39) if key not in ('collatz',) else 2**19, 999983])])
    # many
    def mk(t, hi, g=g):
        xs = [R(1, hi) for _ in range(t)]; return T(f"{t}\n" + ''.join(f"{x}\n" for x in xs), ''.join(f"{g(x)}\n" for x in xs))
    add(f'g5-n-{key}-many', 'medium', ['math', key, 'sieve'], 'sieve', 't ≤ 2000, x ≤ 2·10^5', (titlev + ' (nhiều truy vấn)', titlee + ' (many queries)'),
        (f'Cho $t$ số $x$. Với mỗi số in {dvi}.', f'For each of $t$ numbers print {den}.'), ('Dòng 1: $t$. $t$ dòng tiếp mỗi dòng một số.', 'Line 1: $t$. Then $t$ numbers.'), ('$t$ dòng.', '$t$ lines.'),
        ('Sàng ước nguyên tố nhỏ nhất (spf) tới $2\\cdot 10^5$ để phân tích mỗi số trong $O(\\log x)$.', 'Sieve smallest prime factors, factor each query in $O(\\log x)$.'),
        [mk(5, 30), mk(50, 1000), mk(500, 200000), mk(2000, 200000)])
    # sum over 1..n
    def mk(n, g=g): return T(f"{n}\n", f"{sum(g(i) for i in range(1, n + 1))}\n")
    add(f'g5-n-{key}-sum', 'medium', ['math', key, 'sieve'], 'sieve', 'n ≤ 2·10^5', (f'Tổng {short} với x từ 1 đến n', f'Sum of {sh_en} for x = 1..n'),
        (f'Gọi $f(x)$ là {dvi}. Tính $f(1) + f(2) + \\cdots + f(n)$.', f'Let $f(x)$ be {den}. Compute $\\sum_{{x=1}}^n f(x)$.'), ('Một số $n$.', 'One integer $n$.'), ('Một số.', 'One number.'),
        ('Sàng một lần cho mọi số từ 1 đến $n$ (sàng tuyến tính hoặc sàng ước), cộng lại.', 'Sieve all values up to $n$ and add.'),
        [mk(1), mk(10), mk(1000), mk(R(50000, 100000)), mk(200000)])
    # range queries of count with property f(x) == K
    def mk(q, hi, g=g):
        qs = []
        for _ in range(q):
            l = R(1, hi); r = R(l, min(hi, l + 3000)); K = g(R(l, r)); qs.append((l, r, K))
        return T(f"{q}\n" + ''.join(f"{l} {r} {K}\n" for l, r, K in qs), ''.join(f"{sum(g(x) == K for x in range(l, r + 1))}\n" for l, r, K in qs))
    add(f'g5-n-{key}-count', 'medium', ['math', key, 'prefix-sum'], 'prefix-sum', 'q ≤ 300, 1 ≤ l ≤ r ≤ 2·10^5', (f'Đếm số có {short} bằng K', f'Count numbers whose {sh_en} equals K'),
        (f'Gọi $f(x)$ là {dvi}. Trả lời $q$ truy vấn: có bao nhiêu số $x$ trong đoạn $[l, r]$ mà $f(x) = K$?', f'Let $f(x)$ be {den}. For each query count $x \\in [l, r]$ with $f(x)=K$.'),
        ('Dòng 1: $q$. $q$ dòng tiếp: $l, r, K$.', 'Line 1: $q$. Then $q$ lines $l, r, K$.'), ('$q$ dòng.', '$q$ lines.'),
        ('Sàng $f$ cho mọi số, rồi với mỗi giá trị $K$ lưu danh sách vị trí (hoặc mảng cộng dồn theo $K$) và chặt nhị phân.', 'Sieve $f$, store positions per value, binary search.'),
        [mk(3, 50), mk(20, 2000), mk(100, 200000), mk(300, 200000)])
    # argmax in range
    def mk(q, hi, g=g):
        qs = []
        for _ in range(q):
            l = R(1, hi); r = R(l, min(hi, l + 3000)); qs.append((l, r))
        out = []
        for l, r in qs:
            best = max(range(l, r + 1), key=lambda x: (g(x), -x)); out.append(f"{best} {g(best)}\n")
        return T(f"{q}\n" + ''.join(f"{l} {r}\n" for l, r in qs), ''.join(out))
    add(f'g5-n-{key}-argmax', 'medium', ['math', key, 'sparse-table'], 'sparse-table', 'q ≤ 300, r ≤ 2·10^5', (f'Số có {short} lớn nhất trong đoạn', f'Number with the largest {sh_en} in a range'),
        (f'Gọi $f(x)$ là {dvi}. Với mỗi truy vấn $[l, r]$, tìm số $x$ trong đoạn có $f(x)$ lớn nhất; nếu nhiều số cùng lớn nhất thì chọn $x$ nhỏ nhất. In $x$ và $f(x)$.',
         f'Let $f(x)$ be {den}. For each $[l, r]$ print the smallest $x$ maximising $f(x)$, and $f(x)$.'),
        ('Dòng 1: $q$. $q$ dòng $l, r$.', 'Line 1: $q$. Then $q$ lines $l, r$.'), ('$q$ dòng, mỗi dòng hai số.', '$q$ lines with two numbers.'),
        ('Sàng $f$, rồi dùng sparse table lưu cặp $(f(x), -x)$ để trả lời max đoạn trong $O(1)$.', 'Sieve then a sparse table on $(f(x), -x)$.'),
        [mk(3, 100), mk(30, 5000), mk(300, 200000)])

# ================================================================== C. integer sequences mod p
def seq_table(name, n):
    if name == 'fib':
        a = [0, 1]
        for i in range(2, n + 1): a.append((a[-1] + a[-2]) % MOD)
    elif name == 'trib':
        a = [0, 0, 1]
        for i in range(3, n + 1): a.append((a[-1] + a[-2] + a[-3]) % MOD)
    elif name == 'catalan':
        a = [1]
        for i in range(1, n + 1): a.append(a[-1] * 2 * (2 * i - 1) * pow(i + 1, MOD - 2, MOD) % MOD)
    elif name == 'derange':
        a = [1, 0]
        for i in range(2, n + 1): a.append((i - 1) * (a[-1] + a[-2]) % MOD)
    elif name == 'fact':
        a = [1]
        for i in range(1, n + 1): a.append(a[-1] * i % MOD)
    elif name == 'pow2m1':
        a = [(pow(2, i, MOD) - 1) % MOD for i in range(n + 1)]
    elif name == 'nocons':  # binary strings of length n without two consecutive 1s
        a = [1, 2]
        for i in range(2, n + 1): a.append((a[-1] + a[-2]) % MOD)
    elif name == 'stairs3':
        a = [1, 1, 2]
        for i in range(3, n + 1): a.append((a[-1] + a[-2] + a[-3]) % MOD)
    elif name == 'tile3':  # 3 x n tilings with dominoes
        a = [1, 0, 3, 0]
        for i in range(4, n + 1): a.append((4 * a[i - 2] - a[i - 4]) % MOD)
    elif name == 'tri2':  # 2 x n tilings with dominoes and L-trominoes
        a = [1, 1, 2, 5]
        for i in range(4, n + 1): a.append((2 * a[-1] + a[-3]) % MOD)
    elif name == 'motzkin':
        a = [1, 1]
        for i in range(2, n + 1): a.append(((2 * i + 1) * a[-1] + (3 * i - 3) * a[-2]) * pow(i + 2, MOD - 2, MOD) % MOD)
    elif name == 'central':
        f = seq_table('fact', 2 * n); a = [f[2 * i] * pow(f[i] * f[i] % MOD, MOD - 2, MOD) % MOD for i in range(n + 1)]
    elif name == 'partition':
        a = [1] + [0] * n
        for k in range(1, n + 1):
            for i in range(k, n + 1): a[i] = (a[i] + a[i - k]) % MOD
    elif name == 'distinctpart':
        a = [1] + [0] * n
        for k in range(1, n + 1):
            for i in range(n, k - 1, -1): a[i] = (a[i] + a[i - k]) % MOD
    elif name == 'bell':
        row = [1]; a = [1]
        for i in range(1, n + 1):
            nr = [row[-1]]
            for x in row: nr.append((nr[-1] + x) % MOD)
            row = nr; a.append(row[0])
    elif name == 'involution':
        a = [1, 1]
        for i in range(2, n + 1): a.append((a[-1] + (i - 1) * a[-2]) % MOD)
    return a[:n + 1]
SEQS = [
    ('fib', 'số Fibonacci $F_n$ ($F_0 = 0, F_1 = 1$)', 'the Fibonacci number $F_n$', 'matrix-power', 'F_n = F_{n-1} + F_{n-2}'),
    ('trib', 'số Tribonacci $T_n$ ($T_0 = T_1 = 0, T_2 = 1$)', 'the Tribonacci number $T_n$', 'matrix-power', 'T_n = T_{n-1} + T_{n-2} + T_{n-3}'),
    ('catalan', 'số Catalan $C_n$', 'the Catalan number $C_n$', 'modular-combinatorics', 'C_n = \\frac{1}{n+1}\\binom{2n}{n}'),
    ('derange', 'số hoán vị độ dài $n$ không có điểm cố định', 'the number of derangements of $n$', 'modular-combinatorics', 'D_n = (n-1)(D_{n-1} + D_{n-2})'),
    ('fact', '$n!$', '$n!$', 'modular-combinatorics', 'n! = n \\cdot (n-1)!'),
    ('pow2m1', 'số tập con khác rỗng của tập $n$ phần tử', 'the number of non-empty subsets of an $n$-set', 'modular-combinatorics', '2^n - 1'),
    ('nocons', 'số xâu nhị phân độ dài $n$ không có hai chữ số 1 liền nhau', 'binary strings of length $n$ without two adjacent 1s', 'dp', 'a_n = a_{n-1} + a_{n-2}'),
    ('stairs3', 'số cách leo $n$ bậc thang, mỗi bước leo 1, 2 hoặc 3 bậc', 'ways to climb $n$ stairs taking 1, 2 or 3 steps', 'dp', 'a_n = a_{n-1} + a_{n-2} + a_{n-3}'),
    ('tile3', 'số cách lát kín bảng $3 \\times n$ bằng quân domino $1 \\times 2$', 'domino tilings of a $3 \\times n$ board', 'broken-profile-dp', 'a_n = 4a_{n-2} - a_{n-4}'),
    ('tri2', 'số cách lát bảng $2 \\times n$ bằng domino và tromino chữ L', 'tilings of $2 \\times n$ with dominoes and L-trominoes', 'dp', 'a_n = 2a_{n-1} + a_{n-3}'),
    ('motzkin', 'số Motzkin $M_n$', 'the Motzkin number $M_n$', 'generating-functions', '(n+2)M_n = (2n+1)M_{n-1} + (3n-3)M_{n-2}'),
    ('central', 'hệ số nhị thức trung tâm $\\binom{2n}{n}$', 'the central binomial $\\binom{2n}{n}$', 'modular-combinatorics', '\\binom{2n}{n} = \\frac{(2n)!}{n!^2}'),
    ('partition', 'số cách phân tích $n$ thành tổng các số nguyên dương (không kể thứ tự)', 'the partition number $p(n)$', 'generating-functions', 'knapsack-style DP over part sizes'),
    ('distinctpart', 'số cách phân tích $n$ thành tổng các số nguyên dương đôi một khác nhau', 'partitions of $n$ into distinct parts', 'classic-dp', '0/1 knapsack over part sizes'),
    ('bell', 'số Bell $B_n$ (số cách chia tập $n$ phần tử thành các nhóm)', 'the Bell number $B_n$', 'modular-combinatorics', 'tam giác Bell'),
    ('involution', 'số hoán vị độ dài $n$ là nghịch đảo của chính nó', 'the number of involutions of $n$', 'modular-combinatorics', 'a_n = a_{n-1} + (n-1)a_{n-2}'),
]
for key, dvi, den, lect, rec in SEQS:
    lim = 2000 if key in ('partition', 'distinctpart', 'bell') else 100000
    tab = seq_table(key, lim)
    add(f'g5-s-{key}-one', 'easy', ['combinatorics', 'dp', key], lect, f'n ≤ {lim}', (cap(dvi.split(' (')[0]), cap(den)),
        (f'Cho $n$. In {dvi}, lấy dư cho $10^9+7$.', f'Print {den} modulo $10^9+7$.'), ('Một số $n$.', 'One integer $n$.'), ('Một số.', 'One number.'),
        (f'Quy hoạch động theo công thức ${rec}$.', f'DP with ${rec}$.'),
        [T(f"{n}\n", f"{tab[n]}\n") for n in (0, 1, 2, 5, 10, R(100, 1000), lim)])
    def mk(q, tab=tab, lim=lim):
        ns = [R(0, lim) for _ in range(q)]; return T(f"{q}\n" + ''.join(f"{n}\n" for n in ns), ''.join(f"{tab[n]}\n" for n in ns))
    add(f'g5-s-{key}-many', 'medium', ['combinatorics', 'dp', key], lect, f'q ≤ 2000, n ≤ {lim}', (cap(dvi.split(' (')[0]) + ' (nhiều truy vấn)', cap(den) + ' (many queries)'),
        (f'Trả lời $q$ truy vấn, mỗi truy vấn cho $n$: in {dvi}, lấy dư cho $10^9+7$.', f'For each query $n$, print {den} modulo $10^9+7$.'),
        ('Dòng 1: $q$. $q$ dòng mỗi dòng một số $n$.', 'Line 1: $q$. Then $q$ values.'), ('$q$ dòng.', '$q$ lines.'),
        ('Tính sẵn bảng tới giá trị lớn nhất một lần, mỗi truy vấn tra bảng $O(1)$.', 'Precompute once, answer in $O(1)$.'), [mk(5), mk(100), mk(2000)])
    pre = [0]
    for v in tab: pre.append((pre[-1] + v) % MOD)
    add(f'g5-s-{key}-prefix', 'medium', ['combinatorics', 'dp', key, 'prefix-sum'], lect, f'n ≤ {lim}', (f'Tổng tiền tố: {dvi.split(" (")[0]}', f'Prefix sum of {den}'),
        (f'Gọi $a_i$ là {dvi.replace("$n$", "$i$").replace("_n", "_i").replace("{2n}{n}", "{2i}{i}").replace("$n!$", "$i!$")}. Tính $a_0 + a_1 + \\cdots + a_n$ lấy dư $10^9+7$.', f'Let $a_i$ be the $i$-th value of this sequence. Compute $\\sum_{{i=0}}^n a_i \\bmod 10^9+7$.'),
        ('Một số $n$.', 'One integer $n$.'), ('Một số.', 'One number.'), ('Tính bảng rồi cộng dồn.', 'Table then prefix sum.'),
        [T(f"{n}\n", f"{pre[n + 1]}\n") for n in (0, 3, 10, R(100, 1000), lim)])
    def mk(q, tab=tab, lim=lim):
        qs = []
        for _ in range(q):
            l = R(0, lim); r = R(l, lim); qs.append((l, r))
        return T(f"{q}\n" + ''.join(f"{l} {r}\n" for l, r in qs), ''.join(f"{(pre[r + 1] - pre[l]) % MOD}\n" for l, r in qs))
    add(f'g5-s-{key}-rangesum', 'medium', ['combinatorics', key, 'prefix-sum'], 'prefix-sum', f'q ≤ 2000, r ≤ {lim}', (f'Tổng đoạn: {dvi.split(" (")[0]}', f'Range sums of {den}'),
        (f'Gọi $a_i$ là giá trị thứ $i$ của dãy: {dvi} (thay $n$ bởi $i$). Với mỗi truy vấn $l, r$ in $a_l + \\cdots + a_r$ lấy dư $10^9+7$.', f'Range sums of the sequence ({den}) modulo $10^9+7$.'),
        ('Dòng 1: $q$. $q$ dòng $l, r$.', 'Line 1: $q$. Then $q$ lines $l, r$.'), ('$q$ dòng.', '$q$ lines.'), ('Bảng giá trị và mảng cộng dồn.', 'Table plus prefix sums.'), [mk(5), mk(200), mk(2000)])

# ================================================================== D. string properties
def longest_pal(s):
    best = 0
    for c in range(len(s)):
        for l, r in ((c, c), (c, c + 1)):
            while l >= 0 and r < len(s) and s[l] == s[r]: l -= 1; r += 1
            best = max(best, r - l - 1)
    return best
def count_pal(s):
    n = len(s); c = 0
    for m in range(n):
        for l, r in ((m, m), (m, m + 1)):
            while l >= 0 and r < n and s[l] == s[r]: c += 1; l -= 1; r += 1
    return c
def prefix_fn(s):
    p = [0] * len(s)
    for i in range(1, len(s)):
        k = p[i - 1]
        while k and s[i] != s[k]: k = p[k - 1]
        if s[i] == s[k]: k += 1
        p[i] = k
    return p
def period(s): return len(s) - prefix_fn(s)[-1]
def border(s): return prefix_fn(s)[-1]
def distinct_sub(s): return len({s[i:j] for i in range(len(s)) for j in range(i + 1, len(s) + 1)})
def distinct_pal(s): return len({s[i:j] for i in range(len(s)) for j in range(i + 1, len(s) + 1) if s[i:j] == s[i:j][::-1]})
def longest_run(s):
    b = c = 1
    for i in range(1, len(s)):
        c = c + 1 if s[i] == s[i - 1] else 1; b = max(b, c)
    return b
def lrs(s):
    n = len(s); best = 0
    for L in range(1, n):
        seen = set(); ok = False
        for i in range(n - L + 1):
            t = s[i:i + L]
            if t in seen: ok = True; break
            seen.add(t)
        if ok: best = L
        else: break
    return best
def min_rot(s):
    return min(range(len(s)), key=lambda i: (s[i:] + s[:i], i))
def inv_pairs(s): return sum(s[i] > s[j] for i in range(len(s)) for j in range(i + 1, len(s)))
def lis_chars(s):
    import bisect
    d = []
    for ch in s:
        k = bisect.bisect_left(d, ch)
        if k == len(d): d.append(ch)
        else: d[k] = ch
    return len(d)
def lps_subseq(s):
    n = len(s); dp = [[0] * n for _ in range(n)]
    for i in range(n - 1, -1, -1):
        dp[i][i] = 1
        for j in range(i + 1, n): dp[i][j] = dp[i + 1][j - 1] + 2 if s[i] == s[j] else max(dp[i + 1][j], dp[i][j - 1])
    return dp[0][n - 1]
SFUN = [
    ('lpal', 'độ dài xâu con đối xứng (liên tiếp) dài nhất', 'the length of the longest palindromic substring', longest_pal, 'manacher'),
    ('cpal', 'số xâu con liên tiếp đối xứng (tính theo vị trí)', 'the number of palindromic substrings (by position)', count_pal, 'manacher'),
    ('dpal', 'số xâu con đối xứng khác nhau', 'the number of distinct palindromic substrings', distinct_pal, 'palindromic-tree'),
    ('dsub', 'số xâu con liên tiếp khác nhau (khác rỗng)', 'the number of distinct non-empty substrings', distinct_sub, 'suffix-array'),
    ('period', 'chu kỳ nhỏ nhất (độ dài $p$ nhỏ nhất để $s_i = s_{i+p}$ với mọi $i$ hợp lệ)', 'the smallest period', period, 'kmp-z'),
    ('border', 'độ dài tiền tố dài nhất (khác cả xâu) đồng thời là hậu tố', 'the longest proper border', border, 'kmp-z'),
    ('run', 'độ dài đoạn ký tự giống nhau liên tiếp dài nhất', 'the longest run of equal characters', longest_run, 'two-pointers'),
    ('lrs', 'độ dài xâu con xuất hiện ít nhất hai lần dài nhất', 'the length of the longest repeated substring', lrs, 'suffix-array'),
    ('minrot', 'vị trí bắt đầu (đánh số từ 0, nhỏ nhất) của phép quay vòng nhỏ nhất theo thứ tự từ điển', 'the start (0-based, smallest) of the lexicographically minimal rotation', min_rot, 'lyndon'),
    ('inv', 'số cặp $i < j$ với $s_i > s_j$', 'the number of pairs $i<j$ with $s_i > s_j$', inv_pairs, 'fenwick'),
    ('lis', 'độ dài dãy con (không cần liên tiếp) tăng ngặt dài nhất của các ký tự', 'the longest strictly increasing subsequence of characters', lis_chars, 'classic-dp'),
    ('lps', 'độ dài dãy con (không cần liên tiếp) đối xứng dài nhất', 'the longest palindromic subsequence', lps_subseq, 'classic-dp'),
    ('distinctch', 'số ký tự khác nhau', 'the number of distinct characters', lambda s: len(set(s)), 'stl'),
    ('maxfreq', 'số lần xuất hiện của ký tự xuất hiện nhiều nhất', 'the highest character frequency', lambda s: max(Counter(s).values()), 'stl'),
]
def rnd_str(n, k): return ''.join(random.choice('abcdefghijklmnopqrstuvwxyz'[:k]) for _ in range(n))
for key, dvi, den, h, lect in SFUN:
    heavy = key in ('dsub', 'dpal', 'inv', 'lrs', 'lps')
    sizes = (1, 5, 12, 40, 120) if heavy else (1, 5, 30, 300, 2000)
    ttl = cap(dvi.split(' (')[0])
    add(f'g5-str-{key}', 'medium' if heavy else 'easy', ['string', key], lect, f'|s| ≤ {sizes[-1]}', (ttl, cap(den)),
        (f'Cho xâu $s$ gồm chữ cái thường. In {dvi}.', f'Given a lowercase string $s$, print {den}.'), ('Một dòng chứa $s$.', 'One line with $s$.'), ('Một số.', 'One number.'),
        (f'Xem bài giảng liên quan. Với giới hạn này có thể duyệt trực tiếp; bản khó cần thuật toán tuyến tính.', 'See the linked lecture.'),
        [T(f"{s}\n", f"{h(s)}\n") for s in [rnd_str(n, k) for n, k in zip(sizes, (1, 2, 3, 2, 3))] + ['abacaba', 'aaaaab']])
    def mk(t, n, h=h):
        ss = [rnd_str(R(1, n), R(1, 4)) for _ in range(t)]; return T(f"{t}\n" + ''.join(s + "\n" for s in ss), ''.join(f"{h(s)}\n" for s in ss))
    add(f'g5-str-{key}-many', 'medium', ['string', key], lect, 'tổng độ dài ≤ 4000', (ttl + ' (nhiều xâu)', cap(den) + ' (many strings)'),
        (f'Cho $t$ xâu. Với mỗi xâu in {dvi}.', f'For each of $t$ strings print {den}.'), ('Dòng 1: $t$. $t$ dòng tiếp mỗi dòng một xâu.', 'Line 1: $t$. Then $t$ strings.'), ('$t$ dòng.', '$t$ lines.'),
        ('Xử lý từng xâu độc lập.', 'Handle each string independently.'), [mk(3, 6), mk(30, 20 if heavy else 60), mk(60, 40 if heavy else 120)])
    def mk(n, q, h=h):
        s = rnd_str(n, R(2, 3)); qs = []
        for _ in range(q):
            l = R(1, n); r = R(l, min(n, l + (25 if heavy else 200))); qs.append((l, r))
        return T(f"{s}\n{q}\n" + ''.join(f"{l} {r}\n" for l, r in qs), ''.join(f"{h(s[l - 1:r])}\n" for l, r in qs))
    add(f'g5-str-{key}-sub', 'hard', ['string', key, 'queries'], lect, '|s| ≤ 500, q ≤ 200', (ttl + ' của xâu con', cap(den) + ' of substrings'),
        (f'Cho xâu $s$ và $q$ truy vấn $l, r$. Với mỗi truy vấn in {dvi} của xâu con $s_l s_{{l+1}} \\ldots s_r$.', f'For each query print {den} of $s[l..r]$.'),
        ('Dòng 1: $s$. Dòng 2: $q$. $q$ dòng $l, r$.', 'Line 1: $s$. Line 2: $q$. Then $q$ lines.'), ('$q$ dòng.', '$q$ lines.'),
        ('Có thể giải từng truy vấn trực tiếp vì đoạn ngắn; bản tổng quát cần tiền xử lý.', 'Short substrings allow direct work per query.'), [mk(10, 5), mk(100, 50), mk(500, 200)])
    def mk(n, h=h):
        s = rnd_str(n, R(2, 3)); return T(f"{s}\n", arr([h(s[:i + 1]) for i in range(n)]) + "\n")
    add(f'g5-str-{key}-prefix', 'medium', ['string', key, 'prefix'], lect, '|s| ≤ 200' if not heavy else '|s| ≤ 40', (ttl + ' của mọi tiền tố', cap(den) + ' of every prefix'),
        (f'Cho xâu $s$ độ dài $n$. Với mỗi $i$ từ 1 đến $n$, in {dvi} của tiền tố $s_1 \\ldots s_i$.', f'Print {den} for every prefix.'), ('Một dòng chứa $s$.', 'One line with $s$.'), ('$n$ số trên một dòng.', '$n$ numbers.'),
        ('Cập nhật đáp án khi thêm từng ký tự (ví dụ hàm tiền tố, cây palindrome).', 'Update incrementally per character.'), [mk(n) for n in ((3, 8, 40) if heavy else (3, 20, 200))])

# ================================================================== E. pair conditions
PAIRS = [
    ('sumk', 'a_i + a_j = K', lambda x, y, K: x + y == K, 'two-pointers'),
    ('sumle', 'a_i + a_j \\le K', lambda x, y, K: x + y <= K, 'two-pointers'),
    ('summod', 'a_i + a_j chia hết cho K', lambda x, y, K: (x + y) % K == 0, 'prefix-sum'),
    ('diffk', '|a_i - a_j| = K', lambda x, y, K: abs(x - y) == K, 'binary-search'),
    ('diffle', '|a_i - a_j| \\le K', lambda x, y, K: abs(x - y) <= K, 'two-pointers'),
    ('xork', 'a_i \\oplus a_j = K', lambda x, y, K: x ^ y == K, 'bitmask-bitset'),
    ('andz', '(a_i \\,\\&\\, a_j) = 0', lambda x, y, K: x & y == 0, 'sos-dp'),
    ('coprime', '\\gcd(a_i, a_j) = 1', lambda x, y, K: math.gcd(x, y) == 1, 'mobius-dirichlet'),
    ('prodsq', 'a_i \\cdot a_j là số chính phương', lambda x, y, K: math.isqrt(x * y) ** 2 == x * y, 'number-theory-cp'),
    ('eq', 'a_i = a_j', lambda x, y, K: x == y, 'stl'),
    ('gtr', 'a_i > a_j', lambda x, y, K: x > y, 'fenwick'),
    ('gtr2', 'a_i > 2a_j', lambda x, y, K: x > 2 * y, 'divide-and-conquer'),
    ('divides', 'a_i chia hết cho a_j hoặc a_j chia hết cho a_i', lambda x, y, K: x % y == 0 or y % x == 0, 'sieve'),
    ('samedig', 'a_i và a_j có cùng tổng chữ số', lambda x, y, K: sum(map(int, str(x))) == sum(map(int, str(y))), 'stl'),
    ('samepop', 'a_i và a_j có cùng số bit 1', lambda x, y, K: bin(x).count('1') == bin(y).count('1'), 'bitmask-bitset'),
]
for key, cond, c, lect in PAIRS:
    def mk(n, c=c, key=key):
        a = [R(1, 60 if key not in ('prodsq', 'coprime', 'divides') else 50) for _ in range(n)]
        K = R(1, 12) if key in ('summod', 'diffk', 'diffle') else R(2, 100) if key in ('sumk', 'sumle') else R(0, 63)
        return T(f"{n} {K}\n{arr(a)}\n", f"{sum(c(a[i], a[j], K) for i in range(n) for j in range(i + 1, n))}\n")
    add(f'g5-pair-{key}', 'medium', ['array', 'counting', key], lect, 'n ≤ 1000, 1 ≤ a_i ≤ 60', (f'Đếm cặp: ${cond}$', f'Count pairs: ${cond}$'.replace('chia hết cho', 'divisible by').replace('là số chính phương', 'is a square')),
        (f'Cho dãy $a_1..a_n$ và số $K$ (có thể không dùng tới). Đếm số cặp chỉ số $i < j$ thỏa ${cond}$.', f'Count index pairs $i<j$ with ${cond}$.'),
        ('Dòng 1: $n, K$. Dòng 2: dãy.', 'Line 1: $n, K$. Line 2: array.'), ('Một số.', 'One number.'),
        ('Giá trị nhỏ nên đếm theo tần số giá trị (mảng đếm), hoặc sắp xếp + hai con trỏ / Fenwick tuỳ điều kiện.', 'Count by value frequency, or sort + two pointers / Fenwick.'),
        [mk(n) for n in (2, 6, 50, 300, 1000)])

# ================================================================== write out
TP = 'src/data/codeProblemTests5.json'
SP = 'src/data/codeProblemSamples.json'
samples = json.load(open(SP))
tests = []
for p in PROBS:
    ts = p.pop('_tests')
    assert ts and all(t['expectedOutput'] for t in ts), p['id']
    tests.append({'id': p['id'], 'tests': ts})
    samples[p['id']] = ts[0]
# split hidden tests into files of ~4 MB
chunks, cur, size = [], [], 0
for t in tests:
    s = len(json.dumps(t, ensure_ascii=False))
    if cur and size + s > 4_000_000: chunks.append(cur); cur, size = [], 0
    cur.append(t); size += s
chunks.append(cur)
for f in os.listdir('src/data'):
    if f.startswith('codeProblemTests5'): os.remove(os.path.join('src/data', f))
for i, ch in enumerate(chunks):
    json.dump(ch, open(f'src/data/codeProblemTests5{chr(97 + i)}.json'.replace('5a.json', '5.json') if i == 0 else f'src/data/codeProblemTests5{i}.json', 'w'), ensure_ascii=False)
json.dump(samples, open(SP, 'w'), ensure_ascii=False)
ts = ("import type { CodeProblem } from './codeProblems.ts';\n\n/** Fifth batch: problem families (operation × task), generated by scripts/gen-code-tests-5.py. */\n"
      "export const CODE_PROBLEMS_5: Array<CodeProblem & { editorial: { vi: string; en: string } }> = " + json.dumps(PROBS, ensure_ascii=False, separators=(',', ':')) + ";\n")
open('src/data/codeProblems5.ts', 'w').write(ts)
print(len(PROBS), 'problems,', len(chunks), 'test files,', sum(len(json.dumps(c)) for c in chunks) // 1024, 'KB')
print(Counter(p['difficulty'] for p in PROBS))

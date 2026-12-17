import type { Lecture } from './types';

/** Advanced CS lectures following the competitive-programming roadmap (generated, edit freely). */
export const CS_ADVANCED_LECTURES: Lecture[] = [
  {
    "id": "bitmask-bitset",
    "subject": "cs",
    "group": "techniques",
    "level": 2,
    "title": {
      "vi": "Thao tác bit, bitmask và bitset",
      "en": "Bit tricks, bitmasks and bitset"
    },
    "summary": {
      "vi": "Các phép AND, OR, XOR, dịch bit, duyệt tập con bằng bitmask và tăng tốc 64 lần với bitset.",
      "en": "AND, OR, XOR, shifts, iterating subsets with bitmasks and 64x speed-ups with bitset."
    },
    "body": "## Các phép toán bit\n- `a & b`, `a | b`, `a ^ b`, `~a`, `a << k` (nhân $2^k$), `a >> k` (chia $2^k$).\n- Bit thứ $i$ của $x$: `(x >> i) & 1`. Bật bit: `x | (1 << i)`. Tắt bit: `x & ~(1 << i)`. Đảo bit: `x ^ (1 << i)`.\n- Bit thấp nhất: `x & -x`. Xoá bit thấp nhất: `x & (x - 1)`.\n- Hàm có sẵn: `__builtin_popcount(x)`, `__builtin_ctz(x)` (số 0 cuối), `__builtin_clz(x)`; bản `ll` thêm hậu tố `ll`.\n\n> **Tính chất XOR.** $a \\oplus a = 0$, $a \\oplus 0 = a$, có giao hoán và kết hợp. Vì vậy XOR mọi phần tử sẽ cho ra số xuất hiện lẻ lần.\n\n## Duyệt tập con bằng bitmask\nVới $n \\le 20$, mỗi số `mask` từ $0$ đến $2^n - 1$ là một tập con.\n\n```cpp\nfor (int mask = 0; mask < (1 << n); mask++) {\n    long long sum = 0;\n    for (int i = 0; i < n; i++)\n        if (mask >> i & 1) sum += a[i];\n}\n// Duyệt mọi tập con s của mask (tổng cộng O(3^n)):\nfor (int s = mask; s; s = (s - 1) & mask) { /* ... */ }\n```\n\n## bitset\n`bitset<N>` lưu $N$ bit, các phép `&`, `|`, `<<` chạy theo khối 64 bit, nhanh gấp khoảng 64 lần vòng lặp thường.\n\n```cpp\n// Bài toán tổng con: có chọn được tập có tổng S không? O(n * S / 64)\nbitset<100001> can;\ncan[0] = 1;\nfor (int x : a) can |= can << x;\ncout << (can[S] ? \"YES\" : \"NO\");\n```"
  },
  {
    "id": "difference-array",
    "subject": "cs",
    "group": "techniques",
    "level": 1,
    "title": {
      "vi": "Mảng hiệu và cập nhật đoạn",
      "en": "Difference arrays and range updates"
    },
    "summary": {
      "vi": "Cộng một giá trị vào cả đoạn trong O(1), mảng hiệu hai chiều và kết hợp với mảng cộng dồn.",
      "en": "Add a value to a whole range in O(1), 2D difference arrays and pairing with prefix sums."
    },
    "body": "## Ý tưởng\nMảng hiệu $d_i = a_i - a_{i-1}$. Khi cộng $v$ vào đoạn $[l, r]$ của $a$, chỉ hai phần tử của $d$ thay đổi: $d_l \\mathrel{+}= v$, $d_{r+1} \\mathrel{-}= v$. Cuối cùng lấy cộng dồn của $d$ để khôi phục $a$.\n\n```cpp\nvector<long long> d(n + 2, 0);\nfor (auto [l, r, v] : queries) { d[l] += v; d[r + 1] -= v; }\nfor (int i = 1; i <= n; i++) a[i] = a[i - 1] + d[i]; // a[0] = 0\n```\n\n> **Độ phức tạp.** $q$ truy vấn cập nhật và một lần khôi phục: $O(n + q)$ thay vì $O(nq)$.\n\n## Hai chiều\nCộng $v$ vào hình chữ nhật $(x_1, y_1)$–$(x_2, y_2)$:\n\n```cpp\nd[x1][y1] += v; d[x1][y2 + 1] -= v;\nd[x2 + 1][y1] -= v; d[x2 + 1][y2 + 1] += v;\n// rồi lấy cộng dồn 2 chiều\n```\n\n## Ứng dụng\n- Đếm số đoạn phủ mỗi điểm (sweep): $+1$ ở đầu đoạn, $-1$ sau cuối đoạn.\n- Mảng hiệu bậc hai để cộng cấp số cộng vào đoạn.",
    "practice": [
      "range-sum"
    ]
  },
  {
    "id": "sliding-window-deque",
    "subject": "cs",
    "group": "techniques",
    "level": 2,
    "title": {
      "vi": "Cửa sổ trượt và deque đơn điệu",
      "en": "Sliding window and monotonic deque"
    },
    "summary": {
      "vi": "Tìm min/max của mọi cửa sổ độ dài k trong O(n), stack đơn điệu tìm phần tử lớn hơn gần nhất.",
      "en": "Min/max of every window of length k in O(n) and monotonic stacks for next greater element."
    },
    "body": "## Min của mọi cửa sổ độ dài k\nGiữ trong deque các **chỉ số** có giá trị tăng dần. Phần tử đầu deque luôn là min của cửa sổ.\n\n```cpp\ndeque<int> dq;\nfor (int i = 0; i < n; i++) {\n    while (!dq.empty() && a[dq.back()] >= a[i]) dq.pop_back();\n    dq.push_back(i);\n    if (dq.front() <= i - k) dq.pop_front();\n    if (i >= k - 1) cout << a[dq.front()] << ' ';\n}\n```\n\n> **Vì sao O(n)?** Mỗi chỉ số được đẩy vào và lấy ra khỏi deque tối đa một lần.\n\n## Stack đơn điệu\nTìm phần tử lớn hơn gần nhất bên phải của mỗi vị trí:\n\n```cpp\nvector<int> nxt(n, -1); stack<int> st;\nfor (int i = 0; i < n; i++) {\n    while (!st.empty() && a[st.top()] < a[i]) { nxt[st.top()] = i; st.pop(); }\n    st.push(i);\n}\n```\n\n## Ứng dụng\n- Hình chữ nhật lớn nhất trong histogram: $O(n)$.\n- Tối ưu DP dạng $dp_i = \\min_{i-k \\le j < i} dp_j + c_i$.",
    "practice": [
      "max-subarray"
    ]
  },
  {
    "id": "stress-testing",
    "subject": "cs",
    "group": "basics",
    "level": 1,
    "title": {
      "vi": "Debug, sinh test và stress test",
      "en": "Debugging, test generation and stress testing"
    },
    "summary": {
      "vi": "Quy trình tìm lỗi: viết lời giải trâu, sinh test ngẫu nhiên, so sánh tự động và thu nhỏ test sai.",
      "en": "Finding bugs: write a brute force, generate random tests, compare automatically and shrink the failing case."
    },
    "body": "## Các lỗi hay gặp\n- Tràn số: dùng `long long` khi tích có thể vượt $2 \\cdot 10^9$.\n- Chỉ số mảng lệch 1, mảng khai báo thiếu.\n- Quên khởi tạo lại biến giữa các test.\n- Đọc/ghi chậm: thêm `ios::sync_with_stdio(false); cin.tie(nullptr);`.\n\n## Stress test\n1. Viết **lời giải trâu** đơn giản, chắc chắn đúng nhưng chậm.\n2. Viết **trình sinh test** nhỏ, ngẫu nhiên theo seed.\n3. Chạy cả hai trên hàng nghìn test, dừng ở test cho kết quả khác.\n\n```bash\nfor i in $(seq 1 1000); do\n  ./gen $i > in.txt\n  ./sol < in.txt > out1.txt\n  ./brute < in.txt > out2.txt\n  if ! cmp -s out1.txt out2.txt; then echo \"Sai ở test $i\"; break; fi\ndone\n```\n\n```cpp\n// gen.cpp: sinh mảng ngẫu nhiên theo seed\nint main(int argc, char** argv) {\n    mt19937 rng(atoi(argv[1]));\n    int n = rng() % 8 + 1;\n    cout << n << '\\n';\n    for (int i = 0; i < n; i++) cout << rng() % 10 << ' ';\n}\n```\n\n> **Mẹo.** Test nhỏ ($n \\le 8$) giúp thấy lỗi dễ hơn. Trên Principia, trang **Công cụ → Sinh test** làm sẵn cả ba bước trên.\n\n## Debug có hệ thống\n- In ra trạng thái trung gian với `cerr` (không ảnh hưởng output chấm).\n- Dùng `assert(điều_kiện)` để bắt sai sớm.\n- Biên dịch với `-fsanitize=address,undefined` để bắt truy cập ngoài mảng."
  },
  {
    "id": "dsu",
    "subject": "cs",
    "group": "ds",
    "level": 2,
    "title": {
      "vi": "Disjoint Set Union (DSU)",
      "en": "Disjoint Set Union (DSU)"
    },
    "summary": {
      "vi": "Gộp tập và kiểm tra cùng tập gần như O(1) với nén đường đi và hợp theo kích thước; ứng dụng Kruskal.",
      "en": "Union and find in almost O(1) with path compression and union by size; used in Kruskal."
    },
    "body": "## Cấu trúc\nMỗi tập là một cây; `p[x]` là cha của $x$, gốc là đại diện của tập.\n\n```cpp\nstruct DSU {\n    vector<int> p, sz;\n    DSU(int n) : p(n), sz(n, 1) { iota(p.begin(), p.end(), 0); }\n    int find(int x) { return p[x] == x ? x : p[x] = find(p[x]); }\n    bool unite(int a, int b) {\n        a = find(a); b = find(b);\n        if (a == b) return false;\n        if (sz[a] < sz[b]) swap(a, b);\n        p[b] = a; sz[a] += sz[b];\n        return true;\n    }\n};\n```\n\n> **Độ phức tạp.** Với nén đường đi và hợp theo kích thước, mỗi thao tác tốn $O(\\alpha(n))$, trong đó $\\alpha$ là hàm Ackermann ngược, gần như hằng số.\n\n## Ứng dụng\n- Đếm thành phần liên thông khi thêm cạnh dần.\n- Thuật toán Kruskal tìm cây khung nhỏ nhất.\n- Xử lý offline truy vấn xoá cạnh: đảo ngược thành thêm cạnh.\n- DSU có rollback (bỏ nén đường đi) cho bài chia để trị theo thời gian.",
    "practice": [
      "components"
    ]
  },
  {
    "id": "segment-tree",
    "subject": "cs",
    "group": "ds",
    "level": 2,
    "title": {
      "vi": "Cây phân đoạn (Segment Tree)",
      "en": "Segment tree"
    },
    "summary": {
      "vi": "Truy vấn đoạn và cập nhật điểm trong O(log n), cài đặt đệ quy và lặp, ví dụ tổng và min.",
      "en": "Range queries and point updates in O(log n), recursive and iterative versions, sum and min."
    },
    "body": "## Ý tưởng\nMỗi nút quản lý một đoạn; nút gốc là $[0, n)$, hai con chia đôi. Truy vấn đoạn bất kỳ được ghép từ $O(\\log n)$ nút.\n\n```cpp\nint n; vector<long long> t; // kích thước 4n\nvoid build(int v, int l, int r, const vector<int>& a) {\n    if (l == r) { t[v] = a[l]; return; }\n    int m = (l + r) / 2;\n    build(2*v, l, m, a); build(2*v+1, m+1, r, a);\n    t[v] = t[2*v] + t[2*v+1];\n}\nvoid update(int v, int l, int r, int pos, int val) {\n    if (l == r) { t[v] = val; return; }\n    int m = (l + r) / 2;\n    if (pos <= m) update(2*v, l, m, pos, val); else update(2*v+1, m+1, r, pos, val);\n    t[v] = t[2*v] + t[2*v+1];\n}\nlong long query(int v, int l, int r, int ql, int qr) {\n    if (qr < l || r < ql) return 0;\n    if (ql <= l && r <= qr) return t[v];\n    int m = (l + r) / 2;\n    return query(2*v, l, m, ql, qr) + query(2*v+1, m+1, r, ql, qr);\n}\n```\n\n> **Phép ghép.** Segment tree dùng được với mọi phép có tính kết hợp: tổng, min, max, gcd, nhân ma trận…\n\n## Bản lặp (bottom-up), ngắn và nhanh\n```cpp\nvoid upd(int p, long long v) { for (t[p += n] = v; p > 1; p >>= 1) t[p>>1] = t[p] + t[p^1]; }\nlong long qry(int l, int r) { // [l, r)\n    long long res = 0;\n    for (l += n, r += n; l < r; l >>= 1, r >>= 1) {\n        if (l & 1) res += t[l++];\n        if (r & 1) res += t[--r];\n    }\n    return res;\n}\n```\n\n## Biến thể\n- Lazy propagation: cập nhật cả đoạn (bài riêng).\n- Đi xuống cây (walk) để tìm vị trí đầu tiên có tổng tiền tố $\\ge k$ trong $O(\\log n)$.\n- Segment tree trên tọa độ đã nén, segment tree 2D, segment tree beats.",
    "practice": [
      "range-sum"
    ]
  },
  {
    "id": "lazy-propagation",
    "subject": "cs",
    "group": "ds",
    "level": 3,
    "title": {
      "vi": "Lazy propagation: cập nhật đoạn trên segment tree",
      "en": "Lazy propagation"
    },
    "summary": {
      "vi": "Cộng/gán giá trị cho cả đoạn và truy vấn đoạn, cùng trong O(log n), bằng nhãn trì hoãn.",
      "en": "Range add/assign and range query, both O(log n), with deferred tags."
    },
    "body": "## Ý tưởng\nKhi một nút nằm trọn trong đoạn cập nhật, ta sửa giá trị nút và **ghi nhãn** `lz[v]` thay vì đi xuống con. Nhãn chỉ được đẩy xuống khi cần thăm con.\n\n```cpp\nvector<long long> t, lz;\nvoid apply(int v, int len, long long x) { t[v] += x * len; lz[v] += x; }\nvoid push(int v, int l, int r) {\n    if (!lz[v]) return;\n    int m = (l + r) / 2;\n    apply(2*v, m - l + 1, lz[v]); apply(2*v+1, r - m, lz[v]);\n    lz[v] = 0;\n}\nvoid add(int v, int l, int r, int ql, int qr, long long x) {\n    if (qr < l || r < ql) return;\n    if (ql <= l && r <= qr) { apply(v, r - l + 1, x); return; }\n    push(v, l, r);\n    int m = (l + r) / 2;\n    add(2*v, l, m, ql, qr, x); add(2*v+1, m+1, r, ql, qr, x);\n    t[v] = t[2*v] + t[2*v+1];\n}\nlong long sum(int v, int l, int r, int ql, int qr) {\n    if (qr < l || r < ql) return 0;\n    if (ql <= l && r <= qr) return t[v];\n    push(v, l, r);\n    int m = (l + r) / 2;\n    return sum(2*v, l, m, ql, qr) + sum(2*v+1, m+1, r, ql, qr);\n}\n```\n\n> **Ghép nhãn.** Khi có cả \"gán\" và \"cộng\", phải định nghĩa thứ tự áp dụng: gán xoá nhãn cộng cũ; cộng sau gán thì cộng vào giá trị gán.\n\n## Bài tập gợi ý\n- CSES *Range Update Queries*, *Range Updates and Sums*.\n- Đếm số bit 1 trên đoạn với thao tác lật đoạn."
  },
  {
    "id": "fenwick",
    "subject": "cs",
    "group": "ds",
    "level": 2,
    "title": {
      "vi": "Cây Fenwick (BIT)",
      "en": "Fenwick tree (BIT)"
    },
    "summary": {
      "vi": "Tổng tiền tố và cập nhật điểm trong O(log n) với chưa tới 10 dòng code; BIT 2D và đếm nghịch thế.",
      "en": "Prefix sums with point updates in O(log n) in under 10 lines; 2D BIT and inversion counting."
    },
    "body": "## Cài đặt\nPhần tử `bit[i]` lưu tổng đoạn $(i - \\text{lowbit}(i), i]$, với $\\text{lowbit}(i) = i \\,\\&\\, (-i)$.\n\n```cpp\nint n; vector<long long> bit; // chỉ số từ 1\nvoid add(int i, long long v) { for (; i <= n; i += i & -i) bit[i] += v; }\nlong long pre(int i) { long long s = 0; for (; i > 0; i -= i & -i) s += bit[i]; return s; }\nlong long range(int l, int r) { return pre(r) - pre(l - 1); }\n```\n\n## Đếm nghịch thế\nSố cặp $i < j$ mà $a_i > a_j$: duyệt từ trái sang, đếm số phần tử đã gặp lớn hơn $a_j$.\n\n```cpp\nlong long inv = 0;\nfor (int j = 0; j < N; j++) {      // a đã nén về 1..n\n    inv += j - pre(a[j]);\n    add(a[j], 1);\n}\n```\n\n## Biến thể\n- Cập nhật đoạn, truy vấn điểm: dùng BIT trên mảng hiệu.\n- Cập nhật đoạn, truy vấn đoạn: hai BIT.\n- BIT 2D: hai vòng lặp lồng nhau, $O(\\log^2 n)$.\n- Tìm vị trí $k$-th bằng nhảy nhị phân trên BIT trong $O(\\log n)$.\n\n> **So với segment tree.** BIT ngắn và nhanh hơn nhưng chỉ dùng cho phép có phần tử nghịch đảo (tổng, XOR) khi cần truy vấn đoạn."
  },
  {
    "id": "sparse-table",
    "subject": "cs",
    "group": "ds",
    "level": 2,
    "title": {
      "vi": "Sparse table và RMQ",
      "en": "Sparse table and RMQ"
    },
    "summary": {
      "vi": "Truy vấn min/max/gcd trên đoạn trong O(1) sau khi tiền xử lý O(n log n), dùng cho LCA.",
      "en": "Range min/max/gcd in O(1) after O(n log n) preprocessing, also used for LCA."
    },
    "body": "## Ý tưởng\n`st[k][i]` là min của đoạn $[i, i + 2^k)$. Một đoạn $[l, r]$ bất kỳ được phủ bởi hai đoạn độ dài $2^k$ chồng nhau, với $k = \\lfloor \\log_2(r - l + 1) \\rfloor$.\n\n```cpp\nint K = __lg(n) + 1;\nvector<vector<int>> st(K, vector<int>(n));\nst[0] = a;\nfor (int k = 1; k < K; k++)\n    for (int i = 0; i + (1 << k) <= n; i++)\n        st[k][i] = min(st[k-1][i], st[k-1][i + (1 << (k-1))]);\nauto qmin = [&](int l, int r) {\n    int k = __lg(r - l + 1);\n    return min(st[k][l], st[k][r - (1 << k) + 1]);\n};\n```\n\n> **Điều kiện O(1).** Phép phải **lũy đẳng**: $f(x, x) = x$ (min, max, gcd, AND, OR). Với tổng, phải tách đoạn rời nhau và tốn $O(\\log n)$.\n\n## Ứng dụng\n- RMQ tĩnh (mảng không đổi).\n- LCA bằng Euler tour + RMQ: $O(1)$ mỗi truy vấn.\n- Kiểm tra gcd đoạn, kết hợp chặt nhị phân hoặc hai con trỏ."
  },
  {
    "id": "trie",
    "subject": "cs",
    "group": "ds",
    "level": 2,
    "title": {
      "vi": "Trie (cây tiền tố) và trie nhị phân",
      "en": "Trie and binary trie"
    },
    "summary": {
      "vi": "Lưu tập xâu theo tiền tố, đếm xâu có tiền tố cho trước, trie bit tìm cặp XOR lớn nhất.",
      "en": "Store strings by prefix, count strings with a given prefix, binary trie for maximum XOR pair."
    },
    "body": "## Trie cho xâu\nMỗi nút là một tiền tố; cạnh mang một ký tự.\n\n```cpp\nstruct Trie {\n    vector<array<int, 26>> nxt = {{}};\n    vector<int> cnt = {0};\n    void insert(const string& s) {\n        int v = 0;\n        for (char c : s) {\n            int k = c - 'a';\n            if (!nxt[v][k]) { nxt[v][k] = nxt.size(); nxt.push_back({}); cnt.push_back(0); }\n            v = nxt[v][k]; cnt[v]++;\n        }\n    }\n    int countPrefix(const string& p) {\n        int v = 0;\n        for (char c : p) { v = nxt[v][c - 'a']; if (!v) return 0; }\n        return cnt[v];\n    }\n};\n```\n\n## Trie nhị phân và XOR lớn nhất\nChèn các số theo bit từ cao xuống thấp. Với mỗi $x$, đi theo nhánh có bit **ngược** với bit của $x$ nếu có.\n\n```cpp\nint best = 0, v = 0;\nfor (int b = 29; b >= 0; b--) {\n    int want = !((x >> b) & 1);\n    if (nxt[v][want]) { best |= 1 << b; v = nxt[v][want]; }\n    else v = nxt[v][!want];\n}\n```\n\n> **Độ phức tạp.** Mỗi thao tác $O(L)$ với $L$ là độ dài xâu hoặc số bit.\n\n## Mở rộng\n- Aho–Corasick là trie cộng liên kết lỗi (bài riêng).\n- Trie bền vững trả lời XOR lớn nhất trên đoạn."
  },
  {
    "id": "sqrt-mo",
    "subject": "cs",
    "group": "ds",
    "level": 3,
    "title": {
      "vi": "Chia căn và thuật toán Mo",
      "en": "Square-root decomposition and Mo’s algorithm"
    },
    "summary": {
      "vi": "Chia mảng thành khối √n để cập nhật/truy vấn; sắp xếp truy vấn offline theo Mo trong O((n+q)√n).",
      "en": "Split into √n blocks for updates and queries; Mo’s offline ordering in O((n+q)√n)."
    },
    "body": "## Chia khối\nChia mảng thành các khối kích thước $B \\approx \\sqrt n$, lưu thông tin tổng hợp của mỗi khối. Truy vấn đoạn = phần lẻ hai đầu ($O(B)$) + các khối đầy ($O(n/B)$).\n\n## Thuật toán Mo\nTrả lời offline $q$ truy vấn đoạn $[l, r]$ khi có thể **thêm/bớt một phần tử** nhanh.\n\n```cpp\nint B = max(1, (int)(n / sqrt(q)));\nsort(qs.begin(), qs.end(), [&](auto& x, auto& y) {\n    if (x.l / B != y.l / B) return x.l < y.l;\n    return (x.l / B & 1) ? x.r > y.r : x.r < y.r; // thứ tự zig-zag\n});\nint L = 0, R = -1;\nfor (auto& q : qs) {\n    while (R < q.r) add(++R);\n    while (L > q.l) add(--L);\n    while (R > q.r) remove(R--);\n    while (L < q.l) remove(L++);\n    ans[q.id] = current;\n}\n```\n\n> **Độ phức tạp.** $O((n + q)\\sqrt n)$ lần gọi add/remove.\n\n## Ví dụ\nĐếm số giá trị phân biệt trên đoạn: `cnt[x]` và biến `distinct` thay đổi khi `cnt` chuyển 0 ↔ 1.\n\n## Mở rộng\n- Mo có cập nhật: thêm chiều thời gian, $O(n^{5/3})$.\n- Mo trên cây qua Euler tour."
  },
  {
    "id": "persistent-segtree",
    "subject": "cs",
    "group": "ds",
    "level": 3,
    "title": {
      "vi": "Cấu trúc dữ liệu bền vững",
      "en": "Persistent data structures"
    },
    "summary": {
      "vi": "Segment tree bền vững giữ mọi phiên bản bằng cách tạo O(log n) nút mới mỗi lần sửa; tìm k-th trên đoạn.",
      "en": "Persistent segment tree keeps every version by creating O(log n) nodes per update; k-th on a range."
    },
    "body": "## Ý tưởng\nKhi cập nhật, chỉ các nút trên đường từ gốc tới lá thay đổi. Tạo bản sao của $O(\\log n)$ nút đó, các nút còn lại **dùng chung** với phiên bản cũ.\n\n```cpp\nstruct Node { int l, r, cnt; };\nvector<Node> T = {{0, 0, 0}};\nint upd(int prev, int lo, int hi, int pos) {\n    int cur = T.size(); T.push_back(T[prev]); T[cur].cnt++;\n    if (lo < hi) {\n        int m = (lo + hi) / 2;\n        if (pos <= m) { int x = upd(T[prev].l, lo, m, pos); T[cur].l = x; }\n        else { int x = upd(T[prev].r, m + 1, hi, pos); T[cur].r = x; }\n    }\n    return cur;\n}\n```\n\n## Phần tử nhỏ thứ k trên đoạn [l, r]\nPhiên bản `root[i]` chứa $a_1..a_i$ (đã nén). Số phần tử trong đoạn bằng hiệu hai phiên bản.\n\n```cpp\nint kth(int u, int v, int lo, int hi, int k) { // u = root[l-1], v = root[r]\n    if (lo == hi) return lo;\n    int m = (lo + hi) / 2, left = T[T[v].l].cnt - T[T[u].l].cnt;\n    return k <= left ? kth(T[u].l, T[v].l, lo, m, k) : kth(T[u].r, T[v].r, m + 1, hi, k - left);\n}\n```\n\n> **Bộ nhớ.** $O(n \\log n)$ nút; cấp phát trước khoảng $20n$ nút.\n\n## Ứng dụng\n- Truy vấn trên phiên bản cũ (undo, time travel).\n- Đếm số phần tử $\\le x$ trên đoạn online."
  },
  {
    "id": "treap",
    "subject": "cs",
    "group": "ds",
    "level": 3,
    "title": {
      "vi": "Treap và cây cân bằng",
      "en": "Treap and balanced trees"
    },
    "summary": {
      "vi": "Treap kết hợp BST theo khóa và heap theo độ ưu tiên ngẫu nhiên; split/merge, treap ngầm định cho thao tác trên dãy.",
      "en": "Treap combines a BST by key with a heap by random priority; split/merge and implicit treaps for sequences."
    },
    "body": "## Treap\nMỗi nút có khóa `key` (thứ tự BST) và độ ưu tiên ngẫu nhiên `pri` (thứ tự heap). Độ sâu kỳ vọng $O(\\log n)$.\n\n```cpp\nmt19937 rng(chrono::steady_clock::now().time_since_epoch().count());\nstruct Node { int key, pri, sz = 1; Node *l = nullptr, *r = nullptr; Node(int k) : key(k), pri(rng()) {} };\nint sz(Node* t) { return t ? t->sz : 0; }\nvoid pull(Node* t) { t->sz = 1 + sz(t->l) + sz(t->r); }\nvoid split(Node* t, int k, Node*& a, Node*& b) { // a: key < k\n    if (!t) { a = b = nullptr; return; }\n    if (t->key < k) { split(t->r, k, t->r, b); a = t; } else { split(t->l, k, a, t->l); b = t; }\n    pull(t);\n}\nNode* merge(Node* a, Node* b) {\n    if (!a || !b) return a ? a : b;\n    if (a->pri > b->pri) { a->r = merge(a->r, b); pull(a); return a; }\n    b->l = merge(a, b->l); pull(b); return b;\n}\n```\n\n## Treap ngầm định (implicit)\nKhông lưu khóa; vị trí được suy từ kích thước cây con. Hỗ trợ cắt/ghép dãy, đảo đoạn (với nhãn lazy), chèn vào giữa, tất cả $O(\\log n)$.\n\n> **Khi nào cần?** Khi đề yêu cầu cắt dán, đảo ngược đoạn, hoặc thứ tự k trong tập động. Nếu chỉ cần tập có thứ tự, hãy dùng `set` hoặc `__gnu_pbds::tree` (có `find_by_order`).\n\n## Cây cân bằng khác\n- Splay tree: đưa nút vừa truy cập lên gốc, khấu hao $O(\\log n)$.\n- AVL, đỏ đen: `std::set` dùng cây đỏ đen."
  },
  {
    "id": "hld",
    "subject": "cs",
    "group": "ds",
    "level": 3,
    "title": {
      "vi": "Heavy-Light Decomposition (HLD)",
      "en": "Heavy-light decomposition"
    },
    "summary": {
      "vi": "Chia cây thành các chuỗi nặng để truy vấn/cập nhật đường đi u–v bằng O(log² n) với segment tree.",
      "en": "Split a tree into heavy chains to query and update u–v paths in O(log² n) with a segment tree."
    },
    "body": "## Ý tưởng\nVới mỗi nút, con có cây con lớn nhất là **con nặng**. Các cạnh nặng nối thành chuỗi. Đường đi từ một nút lên gốc đi qua tối đa $O(\\log n)$ chuỗi.\n\n```cpp\nvector<int> g[N]; int par[N], dep[N], heavy[N], head[N], pos[N], sz[N], cur = 0;\nint dfs(int v) {\n    sz[v] = 1; heavy[v] = -1; int mx = 0;\n    for (int u : g[v]) if (u != par[v]) {\n        par[u] = v; dep[u] = dep[v] + 1; sz[v] += dfs(u);\n        if (sz[u] > mx) mx = sz[u], heavy[v] = u;\n    }\n    return sz[v];\n}\nvoid decompose(int v, int h) {\n    head[v] = h; pos[v] = cur++;\n    if (heavy[v] != -1) decompose(heavy[v], h);\n    for (int u : g[v]) if (u != par[v] && u != heavy[v]) decompose(u, u);\n}\nlong long queryPath(int a, int b) {\n    long long res = 0;\n    for (; head[a] != head[b]; b = par[head[b]]) {\n        if (dep[head[a]] > dep[head[b]]) swap(a, b);\n        res += segQuery(pos[head[b]], pos[b]);\n    }\n    if (dep[a] > dep[b]) swap(a, b);\n    return res + segQuery(pos[a], pos[b]);\n}\n```\n\n> **Vì sao O(log n) chuỗi?** Mỗi lần đi qua cạnh nhẹ, kích thước cây con ít nhất gấp đôi.\n\n## Ứng dụng\n- Tổng/max trên đường đi, cập nhật giá trị nút hoặc cạnh.\n- Cây con của $v$ là đoạn liên tiếp $[pos_v, pos_v + sz_v)$, nên cũng truy vấn cây con được."
  },
  {
    "id": "centroid",
    "subject": "cs",
    "group": "ds",
    "level": 3,
    "title": {
      "vi": "Phân rã trọng tâm (Centroid Decomposition)",
      "en": "Centroid decomposition"
    },
    "summary": {
      "vi": "Chia để trị trên cây bằng trọng tâm; đếm cặp đường đi có độ dài k trong O(n log n).",
      "en": "Divide and conquer on trees via centroids; count paths of length k in O(n log n)."
    },
    "body": "## Trọng tâm\nTrọng tâm là nút mà khi xoá đi, mỗi thành phần còn lại có không quá $n/2$ nút. Cây nào cũng có trọng tâm.\n\n```cpp\nint sz[N]; bool removed[N];\nint calcSize(int v, int p) { sz[v] = 1; for (int u : g[v]) if (u != p && !removed[u]) sz[v] += calcSize(u, v); return sz[v]; }\nint centroid(int v, int p, int total) {\n    for (int u : g[v]) if (u != p && !removed[u] && sz[u] * 2 > total) return centroid(u, v, total);\n    return v;\n}\nvoid solve(int v) {\n    int c = centroid(v, -1, calcSize(v, -1));\n    removed[c] = true;\n    // xử lý mọi đường đi đi qua c\n    for (int u : g[c]) if (!removed[u]) solve(u);\n}\n```\n\n> **Độ sâu.** Cây phân rã có độ sâu $O(\\log n)$, nên mỗi nút thuộc $O(\\log n)$ lần xử lý.\n\n## Đếm đường đi độ dài k\nTại trọng tâm $c$, duyệt từng cây con, đếm khoảng cách tới $c$ vào mảng `cnt`. Với nút cách $c$ một khoảng $d$, cộng `cnt[k - d]` từ các cây con đã xét trước.\n\n## Ứng dụng khác\n- Truy vấn \"nút đỏ gần nhất\" động: lưu đáp án tại mỗi tổ tiên trên cây phân rã.\n- Kết hợp với FFT để đếm mọi độ dài cùng lúc."
  },
  {
    "id": "shortest-paths",
    "subject": "cs",
    "group": "graphs",
    "level": 2,
    "title": {
      "vi": "Đường đi ngắn nhất: Dijkstra, Bellman–Ford, Floyd",
      "en": "Shortest paths: Dijkstra, Bellman–Ford, Floyd"
    },
    "summary": {
      "vi": "Dijkstra với hàng đợi ưu tiên, Bellman–Ford phát hiện chu trình âm, Floyd–Warshall mọi cặp và 0-1 BFS.",
      "en": "Dijkstra with a priority queue, Bellman–Ford with negative cycles, Floyd–Warshall all pairs and 0-1 BFS."
    },
    "body": "## Dijkstra (trọng số không âm)\n```cpp\nvector<long long> dist(n, LLONG_MAX);\npriority_queue<pair<long long,int>, vector<pair<long long,int>>, greater<>> pq;\ndist[s] = 0; pq.push({0, s});\nwhile (!pq.empty()) {\n    auto [d, v] = pq.top(); pq.pop();\n    if (d != dist[v]) continue;          // bỏ bản ghi cũ\n    for (auto [u, w] : g[v])\n        if (d + w < dist[u]) { dist[u] = d + w; pq.push({dist[u], u}); }\n}\n```\n> **Độ phức tạp.** $O((n + m)\\log n)$. Sai nếu có cạnh âm.\n\n## Bellman–Ford\nLặp $n - 1$ lần, mỗi lần nới lỏng mọi cạnh: $O(nm)$. Nếu lần thứ $n$ còn nới lỏng được thì có **chu trình âm**.\n\n## Floyd–Warshall (mọi cặp)\n```cpp\nfor (int k = 0; k < n; k++)\n    for (int i = 0; i < n; i++)\n        for (int j = 0; j < n; j++)\n            d[i][j] = min(d[i][j], d[i][k] + d[k][j]);\n```\n$O(n^3)$, dùng khi $n \\le 500$. Vòng `k` phải ở ngoài cùng.\n\n## 0-1 BFS\nCạnh trọng số 0 hoặc 1: dùng deque, cạnh 0 đẩy vào đầu, cạnh 1 đẩy vào cuối. $O(n + m)$.",
    "practice": [
      "shortest-path"
    ]
  },
  {
    "id": "mst",
    "subject": "cs",
    "group": "graphs",
    "level": 2,
    "title": {
      "vi": "Cây khung nhỏ nhất: Kruskal và Prim",
      "en": "Minimum spanning tree: Kruskal and Prim"
    },
    "summary": {
      "vi": "Tính chất lát cắt, Kruskal với DSU, Prim với heap và các biến thể như cây khung lớn nhất, MST thứ hai.",
      "en": "Cut property, Kruskal with DSU, Prim with a heap and variants such as maximum and second-best MST."
    },
    "body": "## Tính chất lát cắt\n> Với mọi lát cắt chia đỉnh thành hai phần, cạnh nhẹ nhất bắc qua lát cắt thuộc một cây khung nhỏ nhất nào đó.\n\n## Kruskal\nSắp xếp cạnh tăng dần, thêm cạnh nếu hai đầu chưa cùng thành phần.\n```cpp\nsort(edges.begin(), edges.end()); // {w, u, v}\nDSU d(n); long long total = 0;\nfor (auto [w, u, v] : edges) if (d.unite(u, v)) total += w;\n```\n$O(m \\log m)$.\n\n## Prim\nGiống Dijkstra nhưng khóa là trọng số cạnh nối vào cây, không phải khoảng cách: $O(m \\log n)$. Với đồ thị dày dùng bản $O(n^2)$.\n\n## Biến thể\n- Cây khung lớn nhất: sắp giảm dần.\n- Cạnh lớn nhất trên đường đi giữa hai đỉnh trong MST (bài minimax): dùng binary lifting.\n- Borůvka: mỗi vòng mỗi thành phần chọn cạnh nhẹ nhất ra ngoài, $O(m \\log n)$, hợp với đồ thị ẩn."
  },
  {
    "id": "scc-2sat",
    "subject": "cs",
    "group": "graphs",
    "level": 3,
    "title": {
      "vi": "Thành phần liên thông mạnh, sắp xếp tô pô và 2-SAT",
      "en": "SCC, topological sort and 2-SAT"
    },
    "summary": {
      "vi": "Thuật toán Tarjan/Kosaraju, sắp xếp tô pô bằng Kahn và giải 2-SAT bằng đồ thị suy diễn.",
      "en": "Tarjan/Kosaraju, Kahn’s topological sort and solving 2-SAT with the implication graph."
    },
    "body": "## Sắp xếp tô pô (Kahn)\n```cpp\nqueue<int> q; for (int v = 0; v < n; v++) if (!indeg[v]) q.push(v);\nwhile (!q.empty()) { int v = q.front(); q.pop(); order.push_back(v);\n    for (int u : g[v]) if (--indeg[u] == 0) q.push(u); }\n// order.size() < n  => đồ thị có chu trình\n```\n\n## Tarjan tìm SCC\n```cpp\nint tin[N], low[N], comp[N], timer = 0, ncomp = 0; bool onst[N]; stack<int> st;\nvoid dfs(int v) {\n    tin[v] = low[v] = ++timer; st.push(v); onst[v] = true;\n    for (int u : g[v]) {\n        if (!tin[u]) { dfs(u); low[v] = min(low[v], low[u]); }\n        else if (onst[u]) low[v] = min(low[v], tin[u]);\n    }\n    if (low[v] == tin[v]) {\n        while (true) { int u = st.top(); st.pop(); onst[u] = false; comp[u] = ncomp; if (u == v) break; }\n        ncomp++;\n    }\n}\n```\nTarjan đánh số SCC theo **thứ tự tô pô ngược** của đồ thị nén.\n\n## 2-SAT\nMỗi biến $x$ có hai đỉnh $x$ và $\\neg x$. Mệnh đề $(a \\lor b)$ tạo hai cạnh $\\neg a \\to b$ và $\\neg b \\to a$.\n> Có nghiệm khi và chỉ khi không biến nào có $x$ và $\\neg x$ cùng SCC. Gán $x = $ true nếu `comp[x] < comp[¬x]` (với cách đánh số của Tarjan)."
  },
  {
    "id": "lca",
    "subject": "cs",
    "group": "graphs",
    "level": 2,
    "title": {
      "vi": "Tổ tiên chung gần nhất (LCA) và nâng nhị phân",
      "en": "Lowest common ancestor and binary lifting"
    },
    "summary": {
      "vi": "Binary lifting tìm LCA, khoảng cách và tổ tiên thứ k trong O(log n); Euler tour để truy vấn cây con.",
      "en": "Binary lifting for LCA, distances and k-th ancestors in O(log n); Euler tour for subtree queries."
    },
    "body": "## Binary lifting\n`up[k][v]` là tổ tiên thứ $2^k$ của $v$.\n```cpp\nconst int LOG = 18; int up[LOG][N], dep[N];\nvoid dfs(int v, int p) {\n    up[0][v] = p;\n    for (int k = 1; k < LOG; k++) up[k][v] = up[k-1][ up[k-1][v] ];\n    for (int u : g[v]) if (u != p) { dep[u] = dep[v] + 1; dfs(u, v); }\n}\nint lca(int a, int b) {\n    if (dep[a] < dep[b]) swap(a, b);\n    for (int k = LOG - 1; k >= 0; k--) if (dep[a] - (1 << k) >= dep[b]) a = up[k][a];\n    if (a == b) return a;\n    for (int k = LOG - 1; k >= 0; k--) if (up[k][a] != up[k][b]) a = up[k][a], b = up[k][b];\n    return up[0][a];\n}\n```\n> Khoảng cách: $d(a, b) = dep_a + dep_b - 2\\,dep_{lca(a,b)}$.\n\n## Euler tour\nGhi `tin[v]` khi vào và `tout[v]` khi ra khỏi $v$. Cây con của $v$ là đoạn $[tin_v, tout_v]$, nên truy vấn cây con trở thành truy vấn đoạn trên mảng (Fenwick, segment tree).\n- $u$ là tổ tiên của $v$ khi $tin_u \\le tin_v$ và $tout_v \\le tout_u$.\n\n## Ứng dụng\n- Tổng/max trên đường đi bằng cách lưu thêm giá trị vào `up`.\n- Virtual tree: dựng cây nhỏ chỉ gồm các đỉnh quan trọng và LCA của chúng.",
    "practice": [
      "tree-diameter"
    ]
  },
  {
    "id": "bridges-euler",
    "subject": "cs",
    "group": "graphs",
    "level": 3,
    "title": {
      "vi": "Cầu, khớp và đường đi Euler",
      "en": "Bridges, articulation points and Euler paths"
    },
    "summary": {
      "vi": "Tìm cầu và khớp bằng low-link, thành phần song liên thông, điều kiện và thuật toán Hierholzer cho chu trình Euler.",
      "en": "Bridges and articulation points with low-link, biconnected components, and Hierholzer’s Euler circuit."
    },
    "body": "## Cầu và khớp\nDuyệt DFS, `low[v]` là thời điểm nhỏ nhất với tới được từ cây con của $v$ qua tối đa một cạnh ngược.\n```cpp\nvoid dfs(int v, int pe) {\n    tin[v] = low[v] = ++timer; int child = 0;\n    for (auto [u, id] : g[v]) {\n        if (id == pe) continue;\n        if (tin[u]) low[v] = min(low[v], tin[u]);\n        else {\n            dfs(u, id); low[v] = min(low[v], low[u]); child++;\n            if (low[u] > tin[v]) bridge[id] = true;\n            if (pe != -1 && low[u] >= tin[v]) cut[v] = true;\n        }\n    }\n    if (pe == -1 && child > 1) cut[v] = true;\n}\n```\n> Cạnh $(v, u)$ là **cầu** khi `low[u] > tin[v]`; đỉnh $v$ (không phải gốc) là **khớp** khi có con $u$ với `low[u] >= tin[v]`.\n\n## Đường đi Euler\n- Vô hướng: có chu trình Euler khi liên thông và mọi đỉnh bậc chẵn; có đường đi Euler khi đúng 0 hoặc 2 đỉnh bậc lẻ.\n- Có hướng: chu trình Euler khi mọi đỉnh có bán bậc vào = bán bậc ra.\n\nThuật toán Hierholzer $O(m)$: đi theo cạnh chưa dùng, khi kẹt thì thêm đỉnh vào kết quả và lùi lại; đảo ngược kết quả.\n\n## Đường đi Hamilton\nKhông có điều kiện đơn giản; với $n \\le 20$ dùng DP bitmask $O(2^n n^2)$."
  },
  {
    "id": "max-flow",
    "subject": "cs",
    "group": "graphs",
    "level": 3,
    "title": {
      "vi": "Luồng cực đại: Dinic và lát cắt nhỏ nhất",
      "en": "Maximum flow: Dinic and minimum cut"
    },
    "summary": {
      "vi": "Mạng luồng, đồ thị thặng dư, định lý luồng cực đại – lát cắt nhỏ nhất, Dinic và luồng chi phí nhỏ nhất.",
      "en": "Flow networks, residual graphs, max-flow min-cut, Dinic and min-cost flow."
    },
    "body": "## Khái niệm\nMỗi cạnh có sức chứa $c(u, v)$. Luồng thỏa mãn giới hạn sức chứa và bảo toàn tại mọi đỉnh trừ nguồn $s$ và đích $t$. Đồ thị thặng dư có cạnh ngược để \"hoàn lại\" luồng.\n\n> **Định lý.** Giá trị luồng cực đại bằng tổng sức chứa của lát cắt $s$–$t$ nhỏ nhất.\n\n## Dinic\n1. BFS từ $s$ trên đồ thị thặng dư để gán mức `level`.\n2. DFS đẩy luồng chỉ theo cạnh `level[u] = level[v] + 1`, dùng con trỏ `it[v]` để không thăm lại cạnh đã bão hòa.\n3. Lặp lại đến khi $t$ không tới được.\n\n```cpp\nstruct E { int to; long long cap; };\nvector<E> e; vector<vector<int>> g; vector<int> lvl, it;\nvoid addEdge(int u, int v, long long c) { g[u].push_back(e.size()); e.push_back({v, c}); g[v].push_back(e.size()); e.push_back({u, 0}); }\nlong long dfs(int v, int t, long long f) {\n    if (v == t) return f;\n    for (int& i = it[v]; i < (int)g[v].size(); i++) {\n        int id = g[v][i]; int u = e[id].to;\n        if (e[id].cap > 0 && lvl[u] == lvl[v] + 1)\n            if (long long d = dfs(u, t, min(f, e[id].cap))) { e[id].cap -= d; e[id ^ 1].cap += d; return d; }\n    }\n    return 0;\n}\n```\n> Độ phức tạp $O(V^2 E)$, với đồ thị hai phía sức chứa 1 là $O(E\\sqrt V)$.\n\n## Mở rộng\n- Lát cắt nhỏ nhất: các đỉnh còn tới được từ $s$ sau thuật toán.\n- Luồng chi phí nhỏ nhất (MCMF): thay BFS bằng SPFA/Dijkstra với thế vị.\n- Định lý Menger, König, Hall đều suy ra từ max-flow min-cut."
  },
  {
    "id": "matching",
    "subject": "cs",
    "group": "graphs",
    "level": 3,
    "title": {
      "vi": "Cặp ghép trên đồ thị hai phía",
      "en": "Bipartite matching"
    },
    "summary": {
      "vi": "Thuật toán Kuhn tìm đường tăng, định lý König và Hall, Hungarian cho bài phân công chi phí nhỏ nhất.",
      "en": "Kuhn’s augmenting paths, König and Hall theorems, and the Hungarian method for assignment."
    },
    "body": "## Kuhn (đường tăng)\n```cpp\nvector<int> mt(m, -1); vector<char> used;\nbool tryKuhn(int v) {\n    if (used[v]) return false; used[v] = true;\n    for (int u : g[v]) if (mt[u] == -1 || tryKuhn(mt[u])) { mt[u] = v; return true; }\n    return false;\n}\nint match = 0;\nfor (int v = 0; v < n; v++) { used.assign(n, false); if (tryKuhn(v)) match++; }\n```\n$O(VE)$, đủ nhanh cho $n \\le 1000$ trong đa số bài.\n\n## Định lý quan trọng\n> **König.** Trên đồ thị hai phía, cặp ghép lớn nhất bằng phủ đỉnh nhỏ nhất.\n\n> **Hall.** Phía trái có cặp ghép đầy đủ khi và chỉ khi mọi tập con $S$ có $|N(S)| \\ge |S|$.\n\n- Tập độc lập lớn nhất $= n - $ cặp ghép lớn nhất.\n- Phủ đường đi tối thiểu trên DAG $= n - $ cặp ghép trên đồ thị tách đôi.\n\n## Hungarian\nBài phân công $n$ người cho $n$ việc với tổng chi phí nhỏ nhất: $O(n^3)$."
  },
  {
    "id": "string-hashing",
    "subject": "cs",
    "group": "strings",
    "level": 2,
    "title": {
      "vi": "Hash xâu (Rolling hash)",
      "en": "String hashing"
    },
    "summary": {
      "vi": "Hash đa thức, so sánh xâu con trong O(1), chọn cơ số và modulo để tránh đụng độ, double hash.",
      "en": "Polynomial hashing, comparing substrings in O(1), choosing base and modulus, double hashing."
    },
    "body": "## Hash đa thức\n$h(s) = \\sum s_i \\cdot p^{i} \\bmod M$. Lưu hash tiền tố để lấy hash xâu con bất kỳ.\n```cpp\nconst long long M = 1e9 + 7, P = 131;\nvector<long long> h(n + 1), pw(n + 1, 1);\nfor (int i = 0; i < n; i++) { h[i+1] = (h[i] * P + s[i]) % M; pw[i+1] = pw[i] * P % M; }\nauto get = [&](int l, int r) { // [l, r)\n    return ((h[r] - h[l] * pw[r - l]) % M + M) % M;\n};\n```\n> **Đụng độ.** Xác suất hai xâu khác nhau trùng hash khoảng $1/M$ mỗi cặp. Với nhiều so sánh, dùng **hai modulo** hoặc modulo $2^{61} - 1$ và cơ số ngẫu nhiên để tránh bị test chống hash.\n\n## Ứng dụng\n- So sánh hai xâu con trong $O(1)$.\n- Xâu con đối xứng dài nhất: hash xuôi và ngược + chặt nhị phân.\n- Tiền tố chung dài nhất của hai hậu tố: chặt nhị phân trên hash, $O(\\log n)$.\n- Đếm xâu con phân biệt độ dài $k$: đưa hash vào `unordered_set`."
  },
  {
    "id": "kmp-z",
    "subject": "cs",
    "group": "strings",
    "level": 2,
    "title": {
      "vi": "KMP và hàm Z",
      "en": "KMP and the Z-function"
    },
    "summary": {
      "vi": "Hàm tiền tố π, tìm mọi vị trí xuất hiện của mẫu trong O(n+m), hàm Z và chu kỳ nhỏ nhất của xâu.",
      "en": "Prefix function π, finding all occurrences in O(n+m), the Z-function and the shortest period."
    },
    "body": "## Hàm tiền tố (KMP)\n$\\pi_i$ là độ dài tiền tố thực sự dài nhất của $s[0..i]$ đồng thời là hậu tố của nó.\n```cpp\nvector<int> prefix(const string& s) {\n    int n = s.size(); vector<int> pi(n);\n    for (int i = 1; i < n; i++) {\n        int j = pi[i-1];\n        while (j > 0 && s[i] != s[j]) j = pi[j-1];\n        if (s[i] == s[j]) j++;\n        pi[i] = j;\n    }\n    return pi;\n}\n```\nTìm mẫu $p$ trong $t$: tính $\\pi$ của `p + '#' + t`; vị trí có $\\pi = |p|$ là một lần xuất hiện. $O(n + m)$.\n\n## Hàm Z\n$z_i$ là độ dài tiền tố chung dài nhất của $s$ và $s[i..]$.\n```cpp\nvector<int> zfunc(const string& s) {\n    int n = s.size(); vector<int> z(n);\n    for (int i = 1, l = 0, r = 0; i < n; i++) {\n        if (i < r) z[i] = min(r - i, z[i - l]);\n        while (i + z[i] < n && s[z[i]] == s[i + z[i]]) z[i]++;\n        if (i + z[i] > r) l = i, r = i + z[i];\n    }\n    return z;\n}\n```\n> **Chu kỳ.** Chu kỳ nhỏ nhất của $s$ là $n - \\pi_{n-1}$; nếu nó chia hết $n$ thì $s$ là lặp của một xâu ngắn hơn.\n\n## Đọc thêm\n- Automaton KMP, thuật toán Manacher (palindrome) trong $O(n)$."
  },
  {
    "id": "suffix-array",
    "subject": "cs",
    "group": "strings",
    "level": 3,
    "title": {
      "vi": "Mảng hậu tố và LCP",
      "en": "Suffix array and LCP"
    },
    "summary": {
      "vi": "Dựng mảng hậu tố O(n log n) bằng nhân đôi, mảng LCP Kasai và đếm số xâu con phân biệt.",
      "en": "Building a suffix array in O(n log n) by doubling, Kasai’s LCP array and counting distinct substrings."
    },
    "body": "## Dựng bằng nhân đôi\nSắp xếp các hậu tố theo cặp (hạng $2^k$ ký tự đầu, hạng $2^k$ ký tự tiếp theo).\n```cpp\nvector<int> suffixArray(string s) {\n    s += '$'; int n = s.size();\n    vector<int> sa(n), rk(n), tmp(n);\n    iota(sa.begin(), sa.end(), 0);\n    for (int i = 0; i < n; i++) rk[i] = s[i];\n    for (int k = 1;; k <<= 1) {\n        auto cmp = [&](int a, int b) { return make_pair(rk[a], rk[(a + k) % n]) < make_pair(rk[b], rk[(b + k) % n]); };\n        sort(sa.begin(), sa.end(), cmp);\n        tmp[sa[0]] = 0;\n        for (int i = 1; i < n; i++) tmp[sa[i]] = tmp[sa[i-1]] + cmp(sa[i-1], sa[i]);\n        rk = tmp;\n        if (rk[sa[n-1]] == n - 1) break;\n    }\n    sa.erase(sa.begin()); return sa;\n}\n```\nBản trên là $O(n\\log^2 n)$; dùng counting sort để được $O(n \\log n)$.\n\n## Mảng LCP (Kasai, O(n))\n`lcp[i]` là tiền tố chung dài nhất của hai hậu tố đứng cạnh nhau `sa[i]` và `sa[i+1]`.\n\n> **Số xâu con phân biệt** $= \\frac{n(n+1)}{2} - \\sum lcp_i$.\n\n## Ứng dụng\n- Xâu con lặp lại dài nhất: $\\max lcp$.\n- Xâu con chung dài nhất của hai xâu: nối `a + '#' + b`.\n- So sánh hai xâu con bất kỳ bằng RMQ trên LCP.\n- Suffix automaton là lựa chọn khác, $O(n)$."
  },
  {
    "id": "aho-corasick",
    "subject": "cs",
    "group": "strings",
    "level": 3,
    "title": {
      "vi": "Aho–Corasick: tìm nhiều mẫu cùng lúc",
      "en": "Aho–Corasick multi-pattern matching"
    },
    "summary": {
      "vi": "Trie các mẫu cộng liên kết hậu tố (fail link), tìm mọi lần xuất hiện của nhiều mẫu và DP trên automaton.",
      "en": "A trie of patterns with failure links, finding all occurrences of many patterns and DP on the automaton."
    },
    "body": "## Dựng automaton\n1. Chèn mọi mẫu vào trie.\n2. BFS từ gốc tính `link[v]`: nút ứng với hậu tố thực sự dài nhất của xâu tại $v$ có trong trie.\n3. Tính luôn chuyển trạng thái `go[v][c]` cho mọi ký tự.\n\n```cpp\nvoid build() {\n    queue<int> q;\n    for (int c = 0; c < 26; c++) if (nxt[0][c]) q.push(nxt[0][c]);\n    while (!q.empty()) {\n        int v = q.front(); q.pop();\n        for (int c = 0; c < 26; c++) {\n            int u = nxt[v][c];\n            if (u) { link[u] = nxt[link[v]][c]; q.push(u); }\n            else nxt[v][c] = nxt[link[v]][c];\n        }\n        out[v] += out[link[v]]; // số mẫu kết thúc tại v hoặc hậu tố của nó\n    }\n}\n```\nDuyệt văn bản: `v = nxt[v][c]` cho mỗi ký tự, cộng `out[v]`. Tổng $O(\\sum|p| \\cdot \\Sigma + |t|)$.\n\n> **DP trên automaton.** Đếm xâu độ dài $n$ không chứa mẫu cấm nào: trạng thái là (độ dài, nút), chỉ đi tới nút không kết thúc mẫu.\n\n## Ứng dụng\n- Lọc từ cấm, đếm số lần xuất hiện của từng mẫu (cộng ngược theo cây link)."
  },
  {
    "id": "dp-bitmask",
    "subject": "cs",
    "group": "dp-adv",
    "level": 3,
    "title": {
      "vi": "DP bitmask và SOS DP",
      "en": "Bitmask DP and SOS DP"
    },
    "summary": {
      "vi": "Trạng thái là tập con: bài người du lịch, phân công; DP tổng trên tập con (SOS) trong O(n 2^n).",
      "en": "States are subsets: travelling salesman, assignment; sum over subsets DP in O(n 2^n)."
    },
    "body": "## Bài người du lịch (TSP)\n$dp[mask][v]$: chi phí nhỏ nhất đi qua đúng các đỉnh trong `mask`, đang ở $v$.\n```cpp\nfor (auto& r : dp) fill(r.begin(), r.end(), INF);\ndp[1][0] = 0;\nfor (int mask = 1; mask < (1 << n); mask++)\n    for (int v = 0; v < n; v++) if (dp[mask][v] < INF && (mask >> v & 1))\n        for (int u = 0; u < n; u++) if (!(mask >> u & 1))\n            dp[mask | 1 << u][u] = min(dp[mask | 1 << u][u], dp[mask][v] + w[v][u]);\n```\n$O(2^n n^2)$, dùng cho $n \\le 20$.\n\n## SOS DP (tổng trên tập con)\nTính $F[mask] = \\sum_{s \\subseteq mask} f[s]$ cho mọi mask trong $O(n 2^n)$ thay vì $O(3^n)$.\n```cpp\nfor (int i = 0; i < n; i++)\n    for (int mask = 0; mask < (1 << n); mask++)\n        if (mask >> i & 1) F[mask] += F[mask ^ (1 << i)];\n```\n\n## DP theo profile (broken profile)\nLát gạch domino lên lưới $n \\times m$ với $n$ nhỏ: trạng thái là bitmask các ô của cột hiện tại đã bị lấp."
  },
  {
    "id": "dp-tree",
    "subject": "cs",
    "group": "dp-adv",
    "level": 3,
    "title": {
      "vi": "DP trên cây và rerooting",
      "en": "Tree DP and rerooting"
    },
    "summary": {
      "vi": "DP con–cha trên cây, tập độc lập lớn nhất, đổi gốc để tính đáp án cho mọi gốc trong O(n).",
      "en": "Child-to-parent tree DP, maximum independent set, rerooting to answer for every root in O(n)."
    },
    "body": "## DP trên cây\nDuyệt DFS, tính $dp[v]$ từ các con. Ví dụ tập độc lập lớn nhất:\n- $dp[v][0]$: không chọn $v$ $= \\sum \\max(dp[u][0], dp[u][1])$.\n- $dp[v][1]$: chọn $v$ $= 1 + \\sum dp[u][0]$.\n\n```cpp\nvoid dfs(int v, int p) {\n    dp[v][0] = 0; dp[v][1] = 1;\n    for (int u : g[v]) if (u != p) {\n        dfs(u, v);\n        dp[v][0] += max(dp[u][0], dp[u][1]);\n        dp[v][1] += dp[u][0];\n    }\n}\n```\n\n## Rerooting (đổi gốc)\nBài: với mỗi đỉnh, tính tổng khoảng cách tới mọi đỉnh khác.\n1. DFS lần 1 tính `sz[v]` và `down[v]` = tổng khoảng cách tới các đỉnh trong cây con.\n2. DFS lần 2 đẩy đáp án từ cha xuống con:\n$$ans[u] = ans[v] - sz[u] + (n - sz[u])$$\n\n> **Mẹo.** Khi phép gộp không có nghịch đảo (ví dụ max), lưu tiền tố và hậu tố của các con để loại trừ một con.\n\n## Small-to-large (DSU on tree)\nGộp tập của con nhỏ vào con lớn: mỗi phần tử bị chuyển $O(\\log n)$ lần, tổng $O(n \\log n)$ (hoặc $O(n \\log^2 n)$ với `set`).",
    "practice": [
      "tree-diameter"
    ]
  },
  {
    "id": "dp-digit",
    "subject": "cs",
    "group": "dp-adv",
    "level": 3,
    "title": {
      "vi": "DP chữ số",
      "en": "Digit DP"
    },
    "summary": {
      "vi": "Đếm số trong [L, R] thỏa tính chất theo chữ số bằng trạng thái (vị trí, chặn trên, đã bắt đầu, ...).",
      "en": "Count numbers in [L, R] with digit properties using states (position, tight, started, ...)."
    },
    "body": "## Khung bài\nĐếm số $x \\in [0, N]$ thỏa điều kiện; đáp án cho $[L, R]$ là $f(R) - f(L - 1)$.\n\nTrạng thái: vị trí $pos$, cờ `tight` (các chữ số trước bằng đúng $N$), cờ `started` (đã gặp chữ số khác 0), cộng thêm thông tin cần nhớ (tổng chữ số, số dư…).\n\n```cpp\nstring D; long long memo[20][200][2];\nlong long go(int pos, int sum, bool tight) { // đếm số có tổng chữ số = S\n    if (pos == (int)D.size()) return sum == S;\n    long long& r = memo[pos][sum][tight];\n    if (r != -1) return r;\n    r = 0; int lim = tight ? D[pos] - '0' : 9;\n    for (int d = 0; d <= lim && sum + d <= S; d++) r += go(pos + 1, sum + d, tight && d == lim);\n    return r;\n}\nlong long f(long long N) { if (N < 0) return 0; D = to_string(N); memset(memo, -1, sizeof memo); return go(0, 0, true); }\n```\n\n> **Độ phức tạp.** (số vị trí) × (số trạng thái) × 10.\n\n## Ví dụ hay gặp\n- Đếm số chia hết cho $k$: nhớ số dư.\n- Đếm số không có hai chữ số liền kề giống nhau: nhớ chữ số trước và cờ `started`.\n- Tổng các chữ số của mọi số trong $[L, R]$."
  },
  {
    "id": "dp-optimization",
    "subject": "cs",
    "group": "dp-adv",
    "level": 3,
    "title": {
      "vi": "Tối ưu DP: CHT, Li Chao, chia để trị, Knuth",
      "en": "DP optimisation: CHT, Li Chao, D&C, Knuth"
    },
    "summary": {
      "vi": "Convex hull trick cho dp dạng min(m·x + b), Li Chao tree, chia để trị khi điểm tối ưu đơn điệu, Knuth.",
      "en": "Convex hull trick for min(m·x + b), Li Chao tree, divide and conquer with monotone optimum, Knuth."
    },
    "body": "## Convex Hull Trick\nDP dạng $dp_i = \\min_j (m_j x_i + b_j)$: mỗi $j$ là một đường thẳng, cần min tại $x_i$.\n- Hệ số góc đơn điệu và $x$ đơn điệu: deque, $O(n)$.\n- Tổng quát: **Li Chao tree**, thêm đường thẳng và truy vấn điểm trong $O(\\log C)$.\n\n```cpp\nstruct Line { long long m, b; long long eval(long long x) const { return m * x + b; } };\nLine t[4 * MAXC];\nvoid add(int v, int l, int r, Line nw) {\n    int m = (l + r) / 2;\n    bool lef = nw.eval(l) < t[v].eval(l), mid = nw.eval(m) < t[v].eval(m);\n    if (mid) swap(t[v], nw);\n    if (l == r) return;\n    if (lef != mid) add(2*v, l, m, nw); else add(2*v+1, m+1, r, nw);\n}\n```\n\n## Chia để trị\n$dp[k][i] = \\min_{j < i} dp[k-1][j] + C(j, i)$ và điểm tối ưu $opt(i)$ không giảm theo $i$: tính $dp$ ở giữa, rồi đệ quy hai nửa với khoảng $opt$ thu hẹp. $O(kn \\log n)$.\n\n## Knuth\nVới DP đoạn $dp[l][r] = \\min_{l \\le k < r} dp[l][k] + dp[k+1][r] + C(l, r)$ khi $C$ thỏa bất đẳng thức tứ giác: $opt[l][r-1] \\le opt[l][r] \\le opt[l+1][r]$, giảm từ $O(n^3)$ xuống $O(n^2)$.\n\n> **Aliens trick (WQS).** Bỏ ràng buộc \"đúng k nhóm\" bằng phạt $\\lambda$ mỗi nhóm rồi chặt nhị phân $\\lambda$."
  },
  {
    "id": "modular-combinatorics",
    "subject": "cs",
    "group": "math-cp",
    "level": 2,
    "title": {
      "vi": "Số học modulo và tổ hợp",
      "en": "Modular arithmetic and combinatorics"
    },
    "summary": {
      "vi": "Lũy thừa nhanh, nghịch đảo modulo bằng Fermat, tính C(n, k) mod p, Lucas, bao hàm – loại trừ, Catalan.",
      "en": "Fast power, modular inverse via Fermat, C(n, k) mod p, Lucas, inclusion–exclusion and Catalan numbers."
    },
    "body": "## Lũy thừa nhanh và nghịch đảo\n```cpp\nconst long long MOD = 1e9 + 7;\nlong long power(long long a, long long b) { long long r = 1; a %= MOD;\n    for (; b; b >>= 1, a = a * a % MOD) if (b & 1) r = r * a % MOD; return r; }\nlong long inv(long long a) { return power(a, MOD - 2); } // Fermat, MOD nguyên tố\n```\n\n## Tổ hợp\n```cpp\nvector<long long> f(N), fi(N);\nf[0] = 1; for (int i = 1; i < N; i++) f[i] = f[i-1] * i % MOD;\nfi[N-1] = inv(f[N-1]); for (int i = N - 1; i > 0; i--) fi[i-1] = fi[i] * i % MOD;\nauto C = [&](int n, int k) { return k < 0 || k > n ? 0 : f[n] * fi[k] % MOD * fi[n-k] % MOD; };\n```\n\n> **Định lý Lucas.** Với $p$ nguyên tố nhỏ: $\\binom{n}{k} \\equiv \\prod \\binom{n_i}{k_i} \\pmod p$, trong đó $n_i, k_i$ là các chữ số cơ số $p$.\n\n## Công thức đếm hay dùng\n- Chia kẹo Euler: số nghiệm nguyên không âm của $x_1 + \\dots + x_k = n$ là $\\binom{n+k-1}{k-1}$.\n- Catalan: $C_n = \\frac{1}{n+1}\\binom{2n}{n}$, đếm dãy ngoặc đúng, cây nhị phân.\n- Bao hàm – loại trừ: $|A_1 \\cup \\dots \\cup A_n| = \\sum_{S \\ne \\emptyset} (-1)^{|S|+1} |\\cap_{i \\in S} A_i|$.\n- Derangement: $D_n = (n-1)(D_{n-1} + D_{n-2})$.\n- Burnside: số cách tô màu khác nhau qua phép quay $= \\frac{1}{|G|}\\sum_g \\text{Fix}(g)$.",
    "practice": [
      "pow-mod"
    ]
  },
  {
    "id": "number-theory-cp",
    "subject": "cs",
    "group": "math-cp",
    "level": 3,
    "title": {
      "vi": "Lý thuyết số cho lập trình thi đấu",
      "en": "Number theory for competitive programming"
    },
    "summary": {
      "vi": "Euclid mở rộng, phi Euler, định lý Trung Hoa (CRT), kiểm tra nguyên tố Miller–Rabin và phân tích Pollard Rho.",
      "en": "Extended Euclid, Euler’s phi, the Chinese remainder theorem, Miller–Rabin and Pollard’s rho."
    },
    "body": "## Euclid mở rộng\nTìm $x, y$ với $ax + by = \\gcd(a, b)$; dùng để tìm nghịch đảo khi modulo không nguyên tố.\n```cpp\nlong long extgcd(long long a, long long b, long long& x, long long& y) {\n    if (!b) { x = 1; y = 0; return a; }\n    long long g = extgcd(b, a % b, y, x); y -= a / b * x; return g;\n}\n```\n\n## Phi Euler\n$\\varphi(n) = n \\prod_{p \\mid n} (1 - 1/p)$. Định lý Euler: $a^{\\varphi(n)} \\equiv 1 \\pmod n$ khi $\\gcd(a, n) = 1$. Sàng $\\varphi$ cho mọi số đến $N$ trong $O(N \\log\\log N)$.\n\n## Định lý Trung Hoa (CRT)\nHệ $x \\equiv a_i \\pmod{m_i}$ với các $m_i$ đôi một nguyên tố cùng nhau có nghiệm duy nhất modulo $\\prod m_i$. Ghép từng cặp bằng Euclid mở rộng.\n\n## Miller–Rabin và Pollard Rho\n- Miller–Rabin với các cơ số $\\{2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37\\}$ kiểm tra chính xác mọi số 64 bit.\n- Pollard Rho phân tích số $\\le 10^{18}$ thành thừa số nguyên tố trong khoảng $O(n^{1/4})$.\n\n> **Logarit rời rạc (BSGS).** Tìm $x$ với $a^x \\equiv b \\pmod p$ trong $O(\\sqrt p)$ bằng chia thành bước lớn và bước nhỏ.\n\n## Nâng cao\nHàm Möbius $\\mu$ và tích chập Dirichlet: $\\sum_{d \\mid n} \\mu(d) = [n = 1]$, dùng để đếm cặp nguyên tố cùng nhau: $\\sum_{d} \\mu(d) \\lfloor n/d \\rfloor^2$.",
    "practice": [
      "gcd-lcm"
    ]
  },
  {
    "id": "matrix-power",
    "subject": "cs",
    "group": "math-cp",
    "level": 2,
    "title": {
      "vi": "Lũy thừa ma trận và truy hồi tuyến tính",
      "en": "Matrix exponentiation and linear recurrences"
    },
    "summary": {
      "vi": "Tính số Fibonacci thứ 10^18, đếm đường đi độ dài k trên đồ thị và truy hồi tuyến tính bằng lũy thừa ma trận.",
      "en": "The 10^18-th Fibonacci number, counting walks of length k and linear recurrences with matrix power."
    },
    "body": "## Ý tưởng\nTruy hồi tuyến tính bậc $k$ viết thành $v_{n+1} = A v_n$, nên $v_n = A^n v_0$. Lũy thừa nhanh ma trận $k \\times k$: $O(k^3 \\log n)$.\n\n> **Fibonacci.** $\\begin{pmatrix} F_{n+1} \\\\ F_n \\end{pmatrix} = \\begin{pmatrix} 1 & 1 \\\\ 1 & 0 \\end{pmatrix}^n \\begin{pmatrix} 1 \\\\ 0 \\end{pmatrix}$.\n\n```cpp\nusing Mat = vector<vector<long long>>;\nMat mul(const Mat& A, const Mat& B) {\n    int n = A.size(); Mat C(n, vector<long long>(n));\n    for (int i = 0; i < n; i++) for (int k = 0; k < n; k++) if (A[i][k])\n        for (int j = 0; j < n; j++) C[i][j] = (C[i][j] + A[i][k] * B[k][j]) % MOD;\n    return C;\n}\nMat mpow(Mat A, long long p) {\n    int n = A.size(); Mat R(n, vector<long long>(n));\n    for (int i = 0; i < n; i++) R[i][i] = 1;\n    for (; p; p >>= 1, A = mul(A, A)) if (p & 1) R = mul(R, A);\n    return R;\n}\n```\n\n## Đếm đường đi\nVới ma trận kề $A$, phần tử $(A^k)_{ij}$ là số đường đi độ dài đúng $k$ từ $i$ tới $j$.\n\n## Mở rộng\n- Khử Gauss giải hệ tuyến tính, tính định thức, hạng: $O(n^3)$.\n- Định lý Kirchhoff: số cây khung = định thức của ma trận Laplace bỏ một hàng và một cột.\n- Berlekamp–Massey tìm truy hồi ngắn nhất từ các số hạng đầu."
  },
  {
    "id": "fft-ntt",
    "subject": "cs",
    "group": "math-cp",
    "level": 3,
    "title": {
      "vi": "FFT và NTT: nhân đa thức nhanh",
      "en": "FFT and NTT: fast polynomial multiplication"
    },
    "summary": {
      "vi": "Nhân hai đa thức bậc n trong O(n log n) bằng biến đổi Fourier nhanh và NTT modulo 998244353.",
      "en": "Multiply two degree-n polynomials in O(n log n) with FFT and NTT modulo 998244353."
    },
    "body": "## Ý tưởng\nĐa thức bậc $< n$ xác định bởi giá trị tại $n$ điểm. Chọn các điểm là căn bậc $n$ của đơn vị, việc tính giá trị (và nội suy ngược) chia để trị được trong $O(n \\log n)$. Nhân hai đa thức = nhân từng điểm.\n\n## NTT (modulo 998244353 = 119·2²³ + 1, căn nguyên thủy 3)\n```cpp\nconst int MOD = 998244353, G = 3;\nvoid ntt(vector<long long>& a, bool invert) {\n    int n = a.size();\n    for (int i = 1, j = 0; i < n; i++) { int bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) swap(a[i], a[j]); }\n    for (int len = 2; len <= n; len <<= 1) {\n        long long w = power(G, (MOD - 1) / len); if (invert) w = power(w, MOD - 2);\n        for (int i = 0; i < n; i += len) { long long wn = 1;\n            for (int j = 0; j < len / 2; j++) {\n                long long u = a[i+j], v = a[i+j+len/2] * wn % MOD;\n                a[i+j] = (u + v) % MOD; a[i+j+len/2] = (u - v + MOD) % MOD; wn = wn * w % MOD; } }\n    }\n    if (invert) { long long ni = power(n, MOD - 2); for (auto& x : a) x = x * ni % MOD; }\n}\n```\n\n> **Nhân.** Bổ sung 0 tới lũy thừa của 2 $\\ge |a| + |b| - 1$, NTT cả hai, nhân từng phần tử, NTT ngược.\n\n## Ứng dụng\n- Đếm số cách tạo tổng: tích các đa thức sinh.\n- So khớp xâu có ký tự đại diện.\n- FWHT cho tích chập XOR/AND/OR; FPS (nghịch đảo, log, exp của chuỗi lũy thừa)."
  },
  {
    "id": "game-theory",
    "subject": "cs",
    "group": "math-cp",
    "level": 2,
    "title": {
      "vi": "Lý thuyết trò chơi: Nim và Sprague–Grundy",
      "en": "Game theory: Nim and Sprague–Grundy"
    },
    "summary": {
      "vi": "Trạng thái thắng/thua, trò Nim và XOR, số Grundy (mex) và ghép nhiều trò chơi độc lập.",
      "en": "Winning/losing positions, Nim and XOR, Grundy numbers via mex and sums of independent games."
    },
    "body": "## Trạng thái thắng/thua\n- Trạng thái **thua** (P): mọi nước đi đều dẫn tới trạng thái thắng của đối thủ.\n- Trạng thái **thắng** (N): có ít nhất một nước đi tới trạng thái thua.\n\n## Trò Nim\nCó các đống sỏi $a_1, \\dots, a_n$, mỗi lượt bốc số sỏi dương bất kỳ từ một đống, ai không bốc được thì thua.\n> **Định lý Bouton.** Người đi trước thắng khi và chỉ khi $a_1 \\oplus a_2 \\oplus \\dots \\oplus a_n \\ne 0$.\n\n## Số Grundy\n$g(s) = \\text{mex}\\{ g(t) : t \\text{ là trạng thái sau một nước từ } s \\}$, với mex là số tự nhiên nhỏ nhất không có trong tập.\n```cpp\nint grundy(int s) {\n    if (memo[s] != -1) return memo[s];\n    set<int> seen;\n    for (int take : moves) if (take <= s) seen.insert(grundy(s - take));\n    int g = 0; while (seen.count(g)) g++;\n    return memo[s] = g;\n}\n```\n> **Sprague–Grundy.** Trò chơi tổng của nhiều trò độc lập có số Grundy bằng XOR các số Grundy thành phần. Người đi trước thắng khi XOR khác 0.\n\n## Mẹo\nIn bảng $g(s)$ cho $s$ nhỏ để tìm chu kỳ, rồi chứng minh hoặc dùng chu kỳ cho $s$ lớn."
  },
  {
    "id": "probability-expected",
    "subject": "cs",
    "group": "math-cp",
    "level": 3,
    "title": {
      "vi": "Xác suất và kỳ vọng trong lập trình",
      "en": "Probability and expected value"
    },
    "summary": {
      "vi": "Tính tuyến tính của kỳ vọng, DP kỳ vọng, xác suất modulo p và thuật toán ngẫu nhiên.",
      "en": "Linearity of expectation, expected-value DP, probabilities modulo p and randomised algorithms."
    },
    "body": "## Tuyến tính của kỳ vọng\n> $E[X + Y] = E[X] + E[Y]$, **kể cả khi X, Y không độc lập**.\n\nVí dụ: kỳ vọng số điểm cố định của hoán vị ngẫu nhiên $= \\sum_i P(p_i = i) = n \\cdot \\frac1n = 1$.\n\n## DP kỳ vọng\nTung xúc xắc đến khi tổng $\\ge n$, kỳ vọng số lần tung: $E[s] = 1 + \\frac16 \\sum_{d=1}^{6} E[s + d]$, tính ngược từ $s = n$ về $0$.\n\nThu thập đủ $n$ loại phiếu: $E = n \\sum_{k=1}^{n} \\frac1k \\approx n \\ln n$.\n\n## Xác suất modulo\nĐề thường yêu cầu in $P \\cdot Q^{-1} \\bmod 998244353$ với $P/Q$ là phân số tối giản: làm mọi phép chia bằng nhân nghịch đảo.\n\n## Thuật toán ngẫu nhiên\n- Trộn mảng (`shuffle` với `mt19937`) để tránh test xấu cho quicksort, treap.\n- Kiểm tra $A \\cdot B = C$ của ma trận bằng vectơ ngẫu nhiên (Freivalds) trong $O(n^2)$.\n- Hash có cơ số ngẫu nhiên chống test đặc biệt."
  },
  {
    "id": "geometry-basics",
    "subject": "cs",
    "group": "geometry",
    "level": 2,
    "title": {
      "vi": "Hình học tính toán cơ bản",
      "en": "Computational geometry basics"
    },
    "summary": {
      "vi": "Tích có hướng, hướng ba điểm, giao hai đoạn thẳng, diện tích đa giác (Shoelace), định lý Pick, điểm trong đa giác.",
      "en": "Cross product, orientation, segment intersection, polygon area (shoelace), Pick’s theorem, point in polygon."
    },
    "body": "## Vectơ và tích có hướng\n```cpp\nstruct P { long long x, y; P operator-(P o) const { return {x - o.x, y - o.y}; } };\nlong long cross(P a, P b) { return a.x * b.y - a.y * b.x; }\nlong long orient(P a, P b, P c) { return cross(b - a, c - a); } // >0: quay trái\n```\n> Dùng số nguyên khi có thể để tránh sai số; nếu phải dùng số thực, so sánh với `eps`.\n\n## Giao hai đoạn thẳng\nĐoạn $AB$ và $CD$ cắt nhau khi $C, D$ nằm khác phía $AB$ và $A, B$ nằm khác phía $CD$ (dấu `orient` trái nhau), cộng các trường hợp thẳng hàng kiểm tra bằng hình chiếu.\n\n## Diện tích đa giác (Shoelace)\n$$S = \\frac12 \\left| \\sum_{i} (x_i y_{i+1} - x_{i+1} y_i) \\right|$$\n\n> **Định lý Pick.** Đa giác đỉnh nguyên: $S = I + \\frac{B}{2} - 1$, với $I$ điểm nguyên bên trong, $B$ điểm nguyên trên biên ($B = \\sum \\gcd(|dx|, |dy|)$).\n\n## Điểm trong đa giác\nBắn tia sang phải, đếm số cạnh cắt: lẻ là trong. Với đa giác lồi dùng chặt nhị phân $O(\\log n)$.\n\n## Tiếp theo\nBao lồi, rotating calipers, cặp điểm gần nhất (chia để trị hoặc sweep line), giao nửa mặt phẳng.",
    "practice": [
      "convex-hull"
    ]
  }
];

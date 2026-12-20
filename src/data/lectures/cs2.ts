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
  },
  {
    "id": "cartesian-tree",
    "subject": "cs",
    "group": "ds",
    "level": 3,
    "title": {
      "vi": "Cây Cartesian (Cartesian Tree)",
      "en": "Cartesian tree"
    },
    "summary": {
      "vi": "Cây vừa là BST theo chỉ số vừa là heap theo giá trị; dựng O(n) bằng stack, liên hệ với RMQ và LCA.",
      "en": "A tree that is a BST by index and a heap by value; O(n) construction with a stack, links to RMQ and LCA."
    },
    "body": "## Định nghĩa\nCây Cartesian của mảng $a$: gốc là vị trí có giá trị nhỏ nhất; cây con trái dựng từ phần bên trái, cây con phải từ phần bên phải. Duyệt trung thứ tự cho lại đúng thứ tự chỉ số.\n\n> **Tính chất.** $\\min(a_l..a_r)$ chính là giá trị tại $\\text{LCA}(l, r)$ trên cây Cartesian. Vì vậy RMQ và LCA quy về nhau.\n\n## Dựng trong O(n) bằng stack\nStack giữ nhánh phải nhất của cây hiện tại (giá trị tăng dần).\n```cpp\nvector<int> par(n, -1), lc(n, -1), rc(n, -1); vector<int> st;\nfor (int i = 0; i < n; i++) {\n    int last = -1;\n    while (!st.empty() && a[st.back()] > a[i]) last = st.back(), st.pop_back();\n    if (last != -1) { lc[i] = last; par[last] = i; }\n    if (!st.empty()) { rc[st.back()] = i; par[i] = st.back(); }\n    st.push_back(i);\n}\nint root = st[0];\n```\n\n## Ứng dụng\n- Bài histogram: diện tích lớn nhất = $\\max_v a_v \\cdot sz_v$ với $sz_v$ là kích thước cây con.\n- Đếm tổng min của mọi đoạn con: mỗi nút $v$ là min của $(v - L_v)(R_v - v)$ đoạn.\n- Treap chính là cây Cartesian với khóa là key và giá trị là độ ưu tiên ngẫu nhiên."
  },
  {
    "id": "wavelet-tree",
    "subject": "cs",
    "group": "ds",
    "level": 3,
    "title": {
      "vi": "Wavelet tree",
      "en": "Wavelet tree"
    },
    "summary": {
      "vi": "Trả lời phần tử nhỏ thứ k, đếm số phần tử ≤ x trên đoạn trong O(log σ) bằng cách chia theo giá trị.",
      "en": "k-th smallest and count ≤ x on a range in O(log σ) by splitting on values."
    },
    "body": "## Ý tưởng\nMỗi nút quản lý một khoảng giá trị $[lo, hi]$ và dãy con các phần tử thuộc khoảng đó (giữ thứ tự gốc). Nút chia các phần tử thành nửa $\\le mid$ (sang trái) và $> mid$ (sang phải), lưu mảng đếm tiền tố `b[i]` = số phần tử trong $i$ phần tử đầu đi sang trái.\n\n```cpp\nstruct Wavelet {\n    int lo, hi; Wavelet *l = 0, *r = 0; vector<int> b;\n    Wavelet(int* from, int* to, int x, int y) : lo(x), hi(y) {\n        if (lo == hi || from >= to) return;\n        int mid = (lo + hi) / 2; auto f = [mid](int v) { return v <= mid; };\n        b.reserve(to - from + 1); b.push_back(0);\n        for (auto it = from; it != to; it++) b.push_back(b.back() + f(*it));\n        auto pivot = stable_partition(from, to, f);\n        l = new Wavelet(from, pivot, lo, mid); r = new Wavelet(pivot, to, mid + 1, hi);\n    }\n    int kth(int L, int R, int k) { // [L, R], 1-indexed, k-th smallest\n        if (L > R) return 0;\n        if (lo == hi) return lo;\n        int inLeft = b[R] - b[L - 1];\n        if (k <= inLeft) return l->kth(b[L - 1] + 1, b[R], k);\n        return r->kth(L - b[L - 1], R - b[R], k - inLeft);\n    }\n};\n```\n\n> **Độ phức tạp.** Dựng $O(n \\log \\sigma)$, mỗi truy vấn $O(\\log \\sigma)$ với $\\sigma$ là số giá trị (nén tọa độ trước).\n\n## Truy vấn hỗ trợ\n- Phần tử nhỏ thứ $k$ trên đoạn.\n- Đếm số phần tử $\\le x$ (hoặc bằng $x$) trên đoạn.\n- Tổng các phần tử $\\le x$ nếu lưu thêm tổng tiền tố.\n- Có thể hoán đổi hai phần tử kề nhau trong $O(\\log \\sigma)$."
  },
  {
    "id": "splay-link-cut",
    "subject": "cs",
    "group": "ds",
    "level": 3,
    "title": {
      "vi": "Splay tree và Link-Cut tree",
      "en": "Splay trees and link-cut trees"
    },
    "summary": {
      "vi": "Splay đưa nút vừa truy cập lên gốc với chi phí khấu hao O(log n); link-cut tree quản lý rừng động với link, cut, truy vấn đường đi.",
      "en": "Splay moves accessed nodes to the root in amortised O(log n); link-cut trees handle dynamic forests with link, cut and path queries."
    },
    "body": "## Splay tree\nMỗi lần truy cập nút $x$, thực hiện các phép xoay **zig**, **zig-zig**, **zig-zag** để đưa $x$ lên gốc. Phân tích thế năng cho chi phí khấu hao $O(\\log n)$ mỗi thao tác.\n\n## Link-Cut tree\nQuản lý một rừng thay đổi: nối cạnh (`link`), cắt cạnh (`cut`), hỏi tổng/max trên đường đi, hỏi gốc. Cây được chia thành các **đường ưu tiên**, mỗi đường lưu trong một splay theo độ sâu.\n\n```cpp\nstruct LCT {\n    int ch[N][2], p[N], rev[N]; long long val[N], sum[N];\n    bool isRoot(int x) { return ch[p[x]][0] != x && ch[p[x]][1] != x; }\n    void pull(int x) { sum[x] = sum[ch[x][0]] + sum[ch[x][1]] + val[x]; }\n    void push(int x) { if (rev[x]) { swap(ch[x][0], ch[x][1]); rev[ch[x][0]] ^= 1; rev[ch[x][1]] ^= 1; rev[x] = 0; } }\n    void rotate(int x) {\n        int y = p[x], z = p[y], d = ch[y][1] == x;\n        if (!isRoot(y)) ch[z][ch[z][1] == y] = x;\n        p[x] = z; ch[y][d] = ch[x][!d]; p[ch[x][!d]] = y; ch[x][!d] = y; p[y] = x;\n        pull(y); pull(x);\n    }\n    void splay(int x) {\n        static int stk[N]; int top = 0, y = x; stk[top++] = y;\n        while (!isRoot(y)) stk[top++] = y = p[y];\n        while (top) push(stk[--top]);\n        for (; !isRoot(x); rotate(x)) { int y = p[x]; if (!isRoot(y)) rotate((ch[y][0] == x) == (ch[p[y]][0] == y) ? y : x); }\n    }\n    void access(int x) { for (int last = 0; x; last = x, x = p[x]) { splay(x); ch[x][1] = last; pull(x); } }\n    void makeRoot(int x) { access(x); splay(x); rev[x] ^= 1; }\n    void link(int x, int y) { makeRoot(x); p[x] = y; }\n    void cut(int x, int y) { makeRoot(x); access(y); splay(y); ch[y][0] = p[x] = 0; pull(y); }\n    long long query(int x, int y) { makeRoot(x); access(y); splay(y); return sum[y]; }\n};\n```\n> Mọi thao tác $O(\\log n)$ khấu hao. Chỉ số nút bắt đầu từ 1, nút 0 là nút rỗng.\n\n## Khi nào dùng\n- Cây khung nhỏ nhất động, kết nối động khi chỉ có thêm/xoá cạnh của rừng.\n- Bài \"thêm cạnh, nếu tạo chu trình thì xoá cạnh lớn nhất trên chu trình\"."
  },
  {
    "id": "segment-tree-beats",
    "subject": "cs",
    "group": "ds",
    "level": 3,
    "title": {
      "vi": "Segment tree beats",
      "en": "Segment tree beats"
    },
    "summary": {
      "vi": "Hỗ trợ a_i = min(a_i, x) trên đoạn cùng truy vấn tổng/max bằng cách lưu max, max thứ hai và số lần xuất hiện.",
      "en": "Supports a_i = min(a_i, x) on ranges with sum/max queries by storing max, second max and its count."
    },
    "body": "## Bài toán\nThao tác \"chmin\": $a_i \\leftarrow \\min(a_i, x)$ với $i \\in [l, r]$, và hỏi tổng đoạn. Lazy thông thường không làm được vì mỗi phần tử thay đổi khác nhau.\n\n## Ý tưởng (Ji Ruyi)\nMỗi nút lưu `mx1` (lớn nhất), `mx2` (lớn thứ hai, nghiêm ngặt), `cnt` (số lần `mx1` xuất hiện), `sum`.\n- Nếu $x \\ge mx1$: không làm gì.\n- Nếu $mx2 < x < mx1$: chỉ các phần tử bằng `mx1` bị giảm, cập nhật `sum -= (mx1 - x) * cnt`, `mx1 = x`, gắn nhãn.\n- Nếu $x \\le mx2$: **đi tiếp xuống con** (break condition thất bại).\n\n```cpp\nvoid chmin(int v, int l, int r, int ql, int qr, long long x) {\n    if (qr < l || r < ql || mx1[v] <= x) return;\n    if (ql <= l && r <= qr && mx2[v] < x) { applyMin(v, x); return; }\n    push(v); int m = (l + r) / 2;\n    chmin(2*v, l, m, ql, qr, x); chmin(2*v+1, m+1, r, ql, qr, x);\n    pull(v);\n}\n```\n> **Độ phức tạp.** Chứng minh bằng thế năng (số giá trị phân biệt trong các nút): $O((n + q)\\log n)$, có thêm cộng đoạn thì $O((n+q)\\log^2 n)$.\n\n## Mở rộng\n- Kết hợp chmin, chmax, cộng đoạn và tổng trong cùng một cây.\n- Truy vấn lịch sử (max lịch sử của mỗi phần tử)."
  },
  {
    "id": "segment-tree-variants",
    "subject": "cs",
    "group": "ds",
    "level": 3,
    "title": {
      "vi": "Các biến thể segment tree",
      "en": "Segment tree variants"
    },
    "summary": {
      "vi": "Merge sort tree, segment tree động (tạo nút khi cần), segment tree 2D, gộp segment tree và đi xuống cây.",
      "en": "Merge sort tree, dynamic segment tree, 2D segment tree, merging segment trees and tree descent."
    },
    "body": "## Merge sort tree\nMỗi nút lưu mảng **đã sắp xếp** các phần tử của đoạn. Đếm số phần tử $\\le x$ trên đoạn: $O(\\log^2 n)$ bằng `upper_bound` trên $O(\\log n)$ nút. Bộ nhớ $O(n \\log n)$.\n\n## Segment tree động\nTọa độ tới $10^9$ mà không nén được (online): chỉ tạo nút khi đi tới.\n```cpp\nstruct Node { long long s = 0; int l = 0, r = 0; };\nvector<Node> t(2);  // nút 1 là gốc\nvoid add(int v, long long lo, long long hi, long long p, long long x) {\n    t[v].s += x; if (lo == hi) return;\n    long long m = (lo + hi) / 2;\n    if (p <= m) { if (!t[v].l) { t[v].l = t.size(); t.emplace_back(); } add(t[v].l, lo, m, p, x); }\n    else { if (!t[v].r) { t[v].r = t.size(); t.emplace_back(); } add(t[v].r, m + 1, hi, p, x); }\n}\n```\n\n## Segment tree 2D\nSegment tree theo hàng, mỗi nút chứa một segment tree theo cột: truy vấn hình chữ nhật $O(\\log^2 n)$, bộ nhớ $O(n^2)$ (hoặc động).\n\n## Gộp segment tree (merge)\nMỗi đỉnh cây có một segment tree động theo giá trị; gộp con vào cha bằng đệ quy song song, tổng chi phí $O(n \\log n)$. Dùng cho bài \"đếm/k-th trong cây con\".\n\n## Đi xuống cây (walk)\nTìm vị trí đầu tiên có tổng tiền tố $\\ge k$ hoặc phần tử đầu tiên $\\ge x$ trong $O(\\log n)$ bằng cách quyết định sang trái/phải dựa trên thông tin nút con."
  },
  {
    "id": "pbds",
    "subject": "cs",
    "group": "ds",
    "level": 2,
    "title": {
      "vi": "Policy-based data structures (PBDS)",
      "en": "Policy-based data structures (PBDS)"
    },
    "summary": {
      "vi": "Cây có thứ tự của GNU: find_by_order, order_of_key; hash table nhanh gp_hash_table.",
      "en": "GNU ordered tree with find_by_order and order_of_key; the fast gp_hash_table."
    },
    "body": "## Ordered set\n```cpp\n#include <ext/pb_ds/assoc_container.hpp>\n#include <ext/pb_ds/tree_policy.hpp>\nusing namespace __gnu_pbds;\ntemplate <class T>\nusing ordered_set = tree<T, null_type, less<T>, rb_tree_tag, tree_order_statistics_node_update>;\n\nordered_set<int> s;\ns.insert(5); s.insert(1); s.insert(9);\n*s.find_by_order(1);   // phần tử nhỏ thứ 2 (chỉ số 0) -> 5\ns.order_of_key(6);     // số phần tử < 6 -> 2\n```\n> Mọi thao tác $O(\\log n)$. Muốn cho phép trùng, lưu `pair<giá_trị, chỉ_số>`.\n\n## Hash table\n`gp_hash_table<int, int>` thường nhanh hơn `unordered_map` vài lần. Để tránh test chống hash, dùng hàm băm ngẫu nhiên:\n```cpp\nstruct chash { size_t operator()(uint64_t x) const {\n    static const uint64_t R = chrono::steady_clock::now().time_since_epoch().count();\n    x += R + 0x9e3779b97f4a7c15; x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9; x = (x ^ (x >> 27)) * 0x94d049bb133111eb;\n    return x ^ (x >> 31); } };\ngp_hash_table<long long, int, chash> mp;\n```\n\n## Ứng dụng\n- Đếm nghịch thế online, tìm trung vị động, xếp hạng người chơi."
  },
  {
    "id": "rollback-dsu",
    "subject": "cs",
    "group": "ds",
    "level": 3,
    "title": {
      "vi": "DSU rollback và kết nối động offline",
      "en": "Rollback DSU and offline dynamic connectivity"
    },
    "summary": {
      "vi": "DSU có thể hoàn tác (không nén đường đi) kết hợp chia để trị trên thời gian để xử lý thêm/xoá cạnh.",
      "en": "An undoable DSU (no path compression) with divide and conquer over time to handle edge insertions and deletions."
    },
    "body": "## DSU có hoàn tác\nBỏ nén đường đi, chỉ hợp theo kích thước (độ sâu $O(\\log n)$). Mỗi lần hợp ghi lại thay đổi vào stack để hoàn tác.\n```cpp\nstruct RDSU {\n    vector<int> p, sz; vector<pair<int,int>> hist; int comps;\n    RDSU(int n) : p(n), sz(n, 1), comps(n) { iota(p.begin(), p.end(), 0); }\n    int find(int x) { while (p[x] != x) x = p[x]; return x; }\n    void unite(int a, int b) {\n        a = find(a); b = find(b);\n        if (a == b) { hist.push_back({-1, -1}); return; }\n        if (sz[a] < sz[b]) swap(a, b);\n        p[b] = a; sz[a] += sz[b]; comps--; hist.push_back({a, b});\n    }\n    void undo() { auto [a, b] = hist.back(); hist.pop_back(); if (a == -1) return; p[b] = b; sz[a] -= sz[b]; comps++; }\n};\n```\n\n## Kết nối động offline\nMỗi cạnh tồn tại trong một khoảng thời gian $[l, r]$. Dựng segment tree trên trục thời gian, gắn cạnh vào $O(\\log q)$ nút phủ khoảng đó. DFS cây: vào nút thì `unite` các cạnh, xuống lá thì trả lời truy vấn, ra thì `undo`.\n\n> **Độ phức tạp.** $O(q \\log q \\log n)$.\n\n## Ứng dụng khác\n- Kiểm tra đồ thị hai phía động (DSU lưu chẵn lẻ).\n- Bài cần \"thử\" thêm cạnh rồi quay lại trong quay lui."
  },
  {
    "id": "sparse-ds-misc",
    "subject": "cs",
    "group": "ds",
    "level": 2,
    "title": {
      "vi": "Stack, queue, heap và các cấu trúc cơ bản",
      "en": "Stacks, queues, heaps and other basics"
    },
    "summary": {
      "vi": "Cài đặt và ứng dụng stack, queue, deque, heap, hàng đợi hai stack, min-stack, interval tree và cấu trúc đoạn bằng set.",
      "en": "Stacks, queues, deques, heaps, two-stack queues, min-stacks, interval trees and interval sets."
    },
    "body": "## Stack và queue có min\n- Min-stack: lưu cặp (giá trị, min đến lúc đó), mọi thao tác $O(1)$.\n- Queue có min: dùng hai min-stack (đẩy vào stack vào, lấy ra từ stack ra, đổ khi rỗng), khấu hao $O(1)$.\n\n## Heap\n`priority_queue` là max-heap. Mẹo:\n- Min-heap: `priority_queue<T, vector<T>, greater<T>>`.\n- Xoá phần tử bất kỳ: dùng heap thứ hai chứa phần tử \"đã xoá\", khi đỉnh hai heap trùng thì cùng pop.\n- Trung vị động: hai heap (max-heap nửa dưới, min-heap nửa trên).\n\n## Quản lý đoạn bằng set (Chtholly / interval set)\nLưu các đoạn rời nhau có cùng giá trị trong `map<int, int>` (đầu đoạn → giá trị). Gán đoạn $[l, r]$: tách tại $l$ và $r+1$, xoá các đoạn ở giữa, chèn một đoạn mới. Khấu hao tốt khi có nhiều thao tác gán.\n\n```cpp\nmap<int, int> seg; // seg[l] = giá trị của đoạn bắt đầu tại l\nauto split = [&](int x) { auto it = prev(seg.upper_bound(x)); if (it->first == x) return it; return seg.emplace(x, it->second).first; };\nvoid assign(int l, int r, int v) { auto R = split(r + 1), Lt = split(l); seg.erase(Lt, R); seg[l] = v; }\n```\n\n## Interval tree\nLưu các khoảng, hỏi mọi khoảng chứa điểm $x$: segment tree trên tọa độ, mỗi nút giữ danh sách khoảng phủ trọn nút."
  },
  {
    "id": "coordinate-compression",
    "subject": "cs",
    "group": "techniques",
    "level": 1,
    "title": {
      "vi": "Nén tọa độ",
      "en": "Coordinate compression"
    },
    "summary": {
      "vi": "Đưa các giá trị lớn (đến 10^9) về 0..k-1 giữ nguyên thứ tự để dùng làm chỉ số mảng, BIT, segment tree.",
      "en": "Map large values (up to 10^9) to 0..k-1 keeping order so they can index arrays, BITs and segment trees."
    },
    "body": "## Cách làm\n```cpp\nvector<int> vals = a;\nsort(vals.begin(), vals.end());\nvals.erase(unique(vals.begin(), vals.end()), vals.end());\nfor (int& x : a) x = lower_bound(vals.begin(), vals.end(), x) - vals.begin();\n```\nSau bước này $0 \\le a_i < k$ với $k$ là số giá trị phân biệt. $O(n \\log n)$.\n\n> **Lưu ý.** Nếu truy vấn có giá trị không xuất hiện trong mảng, hãy đưa cả giá trị truy vấn vào `vals` trước khi nén (xử lý offline).\n\n## Khi nén đoạn\nVới các đoạn $[l, r]$ cần giữ \"khoảng trống\" giữa hai điểm, thêm cả $r + 1$ vào danh sách để không bị dính đoạn.\n\n## Ứng dụng\n- Đếm nghịch thế, LIS bằng BIT.\n- Quét đường (sweep line) trên tọa độ lớn.\n- Segment tree trên các đầu mút đoạn."
  },
  {
    "id": "binary-search-answer",
    "subject": "cs",
    "group": "techniques",
    "level": 2,
    "title": {
      "vi": "Chặt nhị phân đáp án và parallel binary search",
      "en": "Binary search on the answer and parallel binary search"
    },
    "summary": {
      "vi": "Biến bài tối ưu thành bài kiểm tra có/không đơn điệu; chặt nhị phân trên số thực; chặt song song cho nhiều truy vấn.",
      "en": "Turn optimisation into a monotone yes/no check; binary search on reals; parallel binary search for many queries."
    },
    "body": "## Khung bài\nNếu hàm $check(x)$ đơn điệu (sai…sai, đúng…đúng), tìm $x$ nhỏ nhất làm $check$ đúng:\n```cpp\nlong long lo = 0, hi = 2e18; // check(hi) đúng\nwhile (lo < hi) {\n    long long mid = lo + (hi - lo) / 2;\n    if (check(mid)) hi = mid; else lo = mid + 1;\n}\n```\nVí dụ: chia mảng thành $k$ đoạn liên tiếp sao cho tổng lớn nhất nhỏ nhất → $check(S)$: tham lam đếm số đoạn khi mỗi đoạn có tổng $\\le S$.\n\n## Số thực\nLặp cố định 100 lần thay vì so sánh với eps: `for (int it = 0; it < 100; it++)`.\n\n## Parallel binary search\nCó $q$ truy vấn, mỗi truy vấn cần chặt nhị phân trên **thời điểm** (ví dụ \"sau bao nhiêu cập nhật thì điều kiện đúng\"). Thay vì chặt riêng từng truy vấn, mỗi vòng:\n1. Mỗi truy vấn có khoảng $[lo_i, hi_i]$ và $mid_i$.\n2. Sắp các truy vấn theo $mid_i$, áp dụng lần lượt các cập nhật từ đầu và kiểm tra từng truy vấn khi tới $mid_i$.\n3. Thu hẹp khoảng.\n\n> Tổng: $O(\\log T \\cdot (T + q) \\cdot \\text{chi phí cập nhật})$.\n\n## Ternary search\nHàm lồi một đỉnh: chặt tam phân, hoặc chặt nhị phân trên dấu của $f(x+1) - f(x)$ với số nguyên.",
    "practice": [
      "count-le"
    ]
  },
  {
    "id": "meet-in-the-middle",
    "subject": "cs",
    "group": "techniques",
    "level": 2,
    "title": {
      "vi": "Meet-in-the-middle",
      "en": "Meet in the middle"
    },
    "summary": {
      "vi": "Chia bài vét cạn 2^n thành hai nửa 2^(n/2), ghép kết quả bằng sắp xếp và chặt nhị phân hoặc hai con trỏ.",
      "en": "Split a 2^n brute force into two 2^(n/2) halves and combine them with sorting and binary search or two pointers."
    },
    "body": "## Ý tưởng\nVới $n \\le 40$, $2^{40}$ quá lớn nhưng $2^{20} \\approx 10^6$ thì được. Chia mảng thành hai nửa, liệt kê mọi tổng con của mỗi nửa, rồi ghép.\n\n## Đếm số tập con có tổng bằng S\n```cpp\nvector<long long> sums(const vector<long long>& v) {\n    vector<long long> r = {0};\n    for (long long x : v) { int sz = r.size(); for (int i = 0; i < sz; i++) r.push_back(r[i] + x); }\n    return r;\n}\nauto A = sums(left), B = sums(right);\nsort(B.begin(), B.end());\nlong long cnt = 0;\nfor (long long x : A) cnt += upper_bound(B.begin(), B.end(), S - x) - lower_bound(B.begin(), B.end(), S - x);\n```\n> **Độ phức tạp.** $O(2^{n/2} \\cdot n)$.\n\n## Ứng dụng khác\n- Tổng con lớn nhất không vượt $S$.\n- Bài 4-SUM: ghép cặp hai phần tử ở mỗi nửa.\n- Tìm đường đi giữa hai trạng thái (BFS hai chiều).\n- Logarit rời rạc BSGS cũng là meet-in-the-middle."
  },
  {
    "id": "cdq-offline",
    "subject": "cs",
    "group": "techniques",
    "level": 3,
    "title": {
      "vi": "Xử lý offline và chia để trị CDQ",
      "en": "Offline processing and CDQ divide and conquer"
    },
    "summary": {
      "vi": "Sắp xếp lại truy vấn để trả lời dễ hơn; CDQ chia để trị trên thời gian/chỉ số cho bài đếm điểm 3 chiều.",
      "en": "Reorder queries to make them easier; CDQ divide and conquer over time/index for 3D dominance counting."
    },
    "body": "## Xử lý offline\nKhi được đọc hết truy vấn trước, có thể:\n- Sắp truy vấn theo đầu phải, quét mảng và dùng BIT (ví dụ đếm số giá trị phân biệt trên đoạn).\n- Đảo ngược thứ tự (xoá cạnh → thêm cạnh với DSU).\n- Gom truy vấn theo khối (Mo).\n\n## CDQ chia để trị\nBài đếm điểm 3 chiều: với mỗi điểm $i$, đếm số $j$ có $a_j \\le a_i$, $b_j \\le b_i$, $c_j \\le c_i$.\n1. Sắp theo $a$.\n2. `solve(l, r)`: đệ quy hai nửa; rồi đếm đóng góp của nửa trái lên nửa phải: sắp hai nửa theo $b$, quét bằng hai con trỏ, chèn $c$ của nửa trái vào BIT và truy vấn cho nửa phải.\n\n```cpp\nvoid cdq(int l, int r) {\n    if (r - l <= 1) return;\n    int m = (l + r) / 2; cdq(l, m); cdq(m, r);\n    // p[l..m) và p[m..r) đã được sắp theo b sau đệ quy (dùng merge)\n    int i = l;\n    for (int j = m; j < r; j++) {\n        while (i < m && p[i].b <= p[j].b) bit.add(p[i].c, p[i].w), i++;\n        p[j].ans += bit.sum(p[j].c);\n    }\n    for (int k = l; k < i; k++) bit.add(p[k].c, -p[k].w);\n    inplace_merge(p.begin() + l, p.begin() + m, p.begin() + r, [](auto& x, auto& y) { return x.b < y.b; });\n}\n```\n> $O(n \\log^2 n)$. Thay \"a\" bằng thời gian để xử lý cập nhật và truy vấn đan xen.\n\n## Ứng dụng\n- Đếm nghịch thế động, LIS 3 chiều, tối ưu DP có điều kiện hai chiều."
  },
  {
    "id": "contribution-technique",
    "subject": "cs",
    "group": "techniques",
    "level": 2,
    "title": {
      "vi": "Kỹ thuật đóng góp (contribution)",
      "en": "Contribution technique"
    },
    "summary": {
      "vi": "Thay vì duyệt mọi đối tượng rồi tính, đếm xem mỗi phần tử góp vào bao nhiêu đối tượng: tổng min mọi đoạn, tổng khoảng cách trên cây.",
      "en": "Count how much each element contributes instead of enumerating objects: sum of mins over all subarrays, sum of tree distances."
    },
    "body": "## Ý tưởng\n$$\\sum_{\\text{đối tượng}} f = \\sum_{\\text{phần tử } x} (\\text{giá trị của } x) \\times (\\text{số đối tượng mà } x \\text{ góp})$$\n\n## Tổng min của mọi đoạn con\nPhần tử $a_i$ là min của đoạn $[l, r]$ khi $L_i < l \\le i \\le r < R_i$, với $L_i$ là vị trí gần nhất bên trái có giá trị $< a_i$ và $R_i$ bên phải có giá trị $\\le a_i$ (xử lý trùng). Đóng góp: $a_i (i - L_i)(R_i - i)$. Tính $L, R$ bằng stack đơn điệu: $O(n)$.\n\n## Tổng khoảng cách mọi cặp đỉnh trên cây\nCạnh $(v, parent)$ nằm trên đường đi của $sz_v (n - sz_v)$ cặp. Tổng $= \\sum w_e \\cdot sz_v (n - sz_v)$.\n\n## Tổng XOR mọi cặp\nXét từng bit $b$: nếu có $c$ số có bit $b$ bằng 1 thì đóng góp $c (n - c) 2^b$.\n\n> **Mẹo.** Khi đề hỏi \"tổng trên mọi tập con/đoạn/cặp\", hãy nghĩ ngay tới đếm đóng góp."
  },
  {
    "id": "aliens-trick",
    "subject": "cs",
    "group": "dp-adv",
    "level": 3,
    "title": {
      "vi": "Aliens trick (WQS binary search) và Monge",
      "en": "Aliens trick (WQS) and Monge arrays"
    },
    "summary": {
      "vi": "Bỏ ràng buộc \"chọn đúng k\" bằng phạt λ cho mỗi lần chọn rồi chặt nhị phân λ; điều kiện lồi và mảng Monge.",
      "en": "Drop the \"exactly k\" constraint by charging λ per pick and binary searching λ; convexity and Monge arrays."
    },
    "body": "## Bài toán\nTính $f(k)$ = giá trị tối ưu khi chọn **đúng** $k$ nhóm/đoạn, trong đó $f$ lồi theo $k$. DP trực tiếp có thêm chiều $k$: $O(nk)$ hoặc tệ hơn.\n\n## Ý tưởng\nVới mỗi $\\lambda$, giải bài **không ràng buộc** $g(\\lambda) = \\min_k f(k) + \\lambda k$ (mỗi nhóm bị phạt $\\lambda$), đồng thời ghi số nhóm $cnt$ đạt tối ưu. Vì $f$ lồi, $cnt$ giảm khi $\\lambda$ tăng. Chặt nhị phân $\\lambda$ để $cnt = k$, đáp án $= g(\\lambda) - \\lambda k$.\n\n```cpp\npair<long long,int> solve(long long lambda); // trả về (giá trị tối ưu có phạt, số nhóm), ưu tiên ít nhóm khi bằng\nlong long lo = -1e12, hi = 1e12;\nwhile (lo < hi) { long long mid = lo + (hi - lo) / 2; if (solve(mid).second <= k) hi = mid; else lo = mid + 1; }\nlong long ans = solve(lo).first - lo * k;\n```\n> **Lưu ý.** Khi nhiều $k$ cùng tối ưu, phải thống nhất cách phá hòa (ưu tiên ít nhóm) và trừ $\\lambda k$ chứ không phải $\\lambda \\cdot cnt$.\n\n## Mảng Monge\nMa trận $C$ thỏa $C(a, c) + C(b, d) \\le C(a, d) + C(b, c)$ với $a \\le b \\le c \\le d$. Khi chi phí là Monge, các kỹ thuật chia để trị, Knuth, SMAWK và Aliens đều áp dụng được."
  },
  {
    "id": "small-to-large",
    "subject": "cs",
    "group": "techniques",
    "level": 3,
    "title": {
      "vi": "Small-to-large và DSU on tree",
      "en": "Small-to-large and DSU on tree"
    },
    "summary": {
      "vi": "Gộp tập nhỏ vào tập lớn; DSU on tree (sack) trả lời truy vấn trên mọi cây con trong O(n log n).",
      "en": "Merge small sets into large ones; DSU on tree (sack) answers queries over all subtrees in O(n log n)."
    },
    "body": "## Small-to-large\nKhi gộp hai tập, luôn chèn phần tử của tập **nhỏ** vào tập **lớn**. Mỗi phần tử bị chuyển tối đa $\\log n$ lần (vì tập chứa nó ít nhất gấp đôi mỗi lần).\n\n```cpp\nvoid dfs(int v, int p) {\n    for (int u : g[v]) if (u != p) {\n        dfs(u, v);\n        if (st[u].size() > st[v].size()) swap(st[u], st[v]);\n        for (int x : st[u]) st[v].insert(x);\n    }\n    st[v].insert(color[v]);\n    ans[v] = st[v].size(); // số màu khác nhau trong cây con\n}\n```\n\n## DSU on tree (sack)\nKhông dùng `set`, chỉ dùng một mảng đếm toàn cục:\n1. Xử lý các con nhẹ trước, sau mỗi con nhẹ xoá đóng góp của nó.\n2. Xử lý con nặng, **giữ lại** đóng góp.\n3. Thêm lại các con nhẹ và chính $v$, trả lời truy vấn của $v$.\n\n> Tổng $O(n \\log n)$ thao tác trên mảng đếm, nhanh hơn dùng `set`.\n\n## Ứng dụng\n- Số màu khác nhau, màu xuất hiện nhiều nhất trong mỗi cây con.\n- Đếm cặp đỉnh trong cây con thỏa điều kiện theo độ sâu."
  },
  {
    "id": "virtual-tree",
    "subject": "cs",
    "group": "graphs",
    "level": 3,
    "title": {
      "vi": "Cây ảo (Virtual tree)",
      "en": "Virtual tree"
    },
    "summary": {
      "vi": "Dựng cây rút gọn chỉ gồm k đỉnh quan trọng và LCA của chúng trong O(k log n) để DP trên nhiều truy vấn.",
      "en": "Build a compressed tree of k key vertices and their LCAs in O(k log n) to run DP per query."
    },
    "body": "## Bài toán\nCó nhiều truy vấn, mỗi truy vấn đánh dấu $k_i$ đỉnh, tổng $\\sum k_i$ nhỏ. DP trên cả cây mỗi truy vấn tốn $O(n)$, quá chậm.\n\n## Dựng cây ảo\n1. Sắp các đỉnh đánh dấu theo `tin` (thời điểm DFS).\n2. Thêm LCA của mỗi cặp kề nhau trong thứ tự đó; sắp lại và bỏ trùng. Tập thu được có tối đa $2k - 1$ đỉnh.\n3. Nối mỗi đỉnh (trừ đỉnh đầu) với LCA của nó và đỉnh liền trước trong thứ tự `tin`.\n\n```cpp\nsort(vs.begin(), vs.end(), [&](int a, int b) { return tin[a] < tin[b]; });\nint k = vs.size();\nfor (int i = 0; i + 1 < k; i++) vs.push_back(lca(vs[i], vs[i + 1]));\nsort(vs.begin(), vs.end(), [&](int a, int b) { return tin[a] < tin[b]; });\nvs.erase(unique(vs.begin(), vs.end()), vs.end());\nfor (int i = 0; i + 1 < (int)vs.size(); i++) {\n    int p = lca(vs[i], vs[i + 1]);\n    vt[p].push_back(vs[i + 1]); // cạnh ảo, trọng số = dep[vs[i+1]] - dep[p]\n}\n```\n> Mỗi truy vấn $O(k \\log n)$; sau đó DP trên cây ảo như cây thường.\n\n## Ứng dụng\n- Cắt ít cạnh nhất (tổng trọng số nhỏ nhất) để tách các đỉnh đánh dấu khỏi gốc.\n- Tổng khoảng cách giữa các cặp đỉnh đánh dấu."
  },
  {
    "id": "dominator-tree",
    "subject": "cs",
    "group": "graphs",
    "level": 3,
    "title": {
      "vi": "Cây dominator",
      "en": "Dominator tree"
    },
    "summary": {
      "vi": "Đỉnh d trội v nếu mọi đường từ gốc tới v đều qua d; thuật toán Lengauer–Tarjan và bản đơn giản cho DAG.",
      "en": "d dominates v if every path from the root to v passes d; Lengauer–Tarjan and a simple DAG version."
    },
    "body": "## Định nghĩa\nTrong đồ thị có hướng với gốc $r$, đỉnh $d$ **trội** $v$ nếu mọi đường đi từ $r$ tới $v$ đều đi qua $d$. Dominator trực tiếp $idom(v)$ là đỉnh trội gần $v$ nhất. Các cạnh $idom(v) \\to v$ tạo thành **cây dominator**.\n\n## Trường hợp DAG\nDuyệt theo thứ tự tô pô: $idom(v) = \\text{LCA}$ (trên cây dominator đang dựng) của mọi đỉnh có cạnh vào $v$. Dùng binary lifting: $O((n + m)\\log n)$.\n\n```cpp\nfor (int v : topo) {\n    if (v == root) continue;\n    int d = -1;\n    for (int u : rg[v]) d = (d == -1) ? u : lca(d, u);\n    idom[v] = d; addToLifting(v, d);\n}\n```\n\n## Đồ thị tổng quát: Lengauer–Tarjan\n1. DFS đánh số, tính **semi-dominator** $sdom(v)$ bằng DSU có nén đường đi theo thứ tự ngược DFS.\n2. Suy ra $idom$ từ $sdom$.\nĐộ phức tạp gần tuyến tính $O(m\\,\\alpha(n))$.\n\n> **Ứng dụng.** Đếm các đỉnh mà khi xoá sẽ làm $v$ không tới được từ gốc (chính là tổ tiên của $v$ trên cây dominator), phân tích luồng điều khiển chương trình."
  },
  {
    "id": "mst-advanced",
    "subject": "cs",
    "group": "graphs",
    "level": 3,
    "title": {
      "vi": "Cây khung nâng cao",
      "en": "Advanced spanning trees"
    },
    "summary": {
      "vi": "Borůvka, cây khung nhỏ thứ hai, cây Kruskal tái dựng (KRT), cạnh bắt buộc/có thể trong MST và MST có hướng.",
      "en": "Borůvka, second-best MST, Kruskal reconstruction tree, mandatory/optional MST edges and directed MST."
    },
    "body": "## Borůvka\nMỗi vòng, mỗi thành phần chọn cạnh nhẹ nhất đi ra ngoài, gộp tất cả. Số thành phần giảm ít nhất một nửa mỗi vòng: $O(m \\log n)$. Hợp với đồ thị đầy đủ ẩn (trọng số là XOR, khoảng cách Manhattan…) khi tìm cạnh nhẹ nhất bằng cấu trúc dữ liệu.\n\n## Cây khung nhỏ thứ hai\nVới mỗi cạnh $(u, v, w)$ không thuộc MST, thử thêm nó và bỏ cạnh lớn nhất trên đường $u$–$v$ của MST (tìm bằng binary lifting). Lấy giá trị nhỏ nhất: $O(m \\log n)$.\n\n## Cây Kruskal tái dựng (KRT)\nKhi Kruskal gộp hai thành phần bằng cạnh trọng số $w$, tạo **đỉnh mới** có giá trị $w$ làm cha của hai gốc. Cây thu được có $2n - 1$ đỉnh:\n> Cạnh lớn nhất trên đường đi nhỏ nhất (minimax) giữa $u$ và $v$ = giá trị tại $\\text{LCA}(u, v)$ trên KRT. Tập đỉnh tới được từ $u$ chỉ qua cạnh $\\le x$ là một cây con của KRT.\n\n## Phân loại cạnh\nXét các cạnh cùng trọng số theo nhóm: cạnh nối hai thành phần khác nhau (sau khi gộp mọi cạnh nhẹ hơn) có thể thuộc MST; là **cầu** trong đồ thị con của nhóm đó thì bắt buộc thuộc mọi MST.\n\n## MST có hướng (arborescence)\nThuật toán Chu–Liu/Edmonds: $O(nm)$, hoặc $O(m \\log n)$ với heap gộp được."
  },
  {
    "id": "min-cost-flow",
    "subject": "cs",
    "group": "graphs",
    "level": 3,
    "title": {
      "vi": "Luồng chi phí nhỏ nhất (MCMF)",
      "en": "Minimum-cost flow"
    },
    "summary": {
      "vi": "Tăng luồng theo đường đi ngắn nhất về chi phí trên đồ thị thặng dư, SPFA hoặc Dijkstra với thế vị Johnson.",
      "en": "Augment along cheapest residual paths with SPFA or Dijkstra with Johnson potentials."
    },
    "body": "## Ý tưởng\nMỗi cạnh có sức chứa và chi phí trên một đơn vị luồng; cạnh ngược có chi phí âm. Lặp: tìm đường đi **rẻ nhất** từ $s$ tới $t$ trên đồ thị thặng dư, đẩy hết luồng có thể theo đường đó.\n\n```cpp\nstruct E { int to; int cap; long long cost; };\nbool spfa(int s, int t) {\n    fill(dist.begin(), dist.end(), INF); dist[s] = 0; inq.assign(n, 0);\n    deque<int> q = {s};\n    while (!q.empty()) {\n        int v = q.front(); q.pop_front(); inq[v] = 0;\n        for (int id : g[v]) if (e[id].cap > 0 && dist[v] + e[id].cost < dist[e[id].to]) {\n            dist[e[id].to] = dist[v] + e[id].cost; pe[e[id].to] = id;\n            if (!inq[e[id].to]) { inq[e[id].to] = 1; q.push_back(e[id].to); }\n        }\n    }\n    return dist[t] < INF;\n}\n// lặp: while (spfa(s, t)) { tìm bottleneck theo pe, cập nhật cap hai chiều, cost += f * dist[t]; }\n```\n\n## Thế vị Johnson\nSau lần đầu (Bellman–Ford/SPFA), đặt $h(v) = dist(v)$; chi phí rút gọn $c'(u, v) = c(u, v) + h(u) - h(v) \\ge 0$ nên các lần sau dùng Dijkstra: $O(F \\cdot m \\log n)$.\n\n> **Mô hình hóa.** Bài phân công, vận chuyển, chọn $k$ đường đi rời nhau tổng ngắn nhất, chọn đoạn không giao quá $k$ lớp… đều đưa về MCMF."
  },
  {
    "id": "block-cut-tree",
    "subject": "cs",
    "group": "graphs",
    "level": 3,
    "title": {
      "vi": "Thành phần song liên thông và block-cut tree",
      "en": "Biconnected components and block-cut tree"
    },
    "summary": {
      "vi": "Tách đồ thị thành các khối song liên thông đỉnh, dựng block-cut tree để trả lời truy vấn về đỉnh khớp trên đường đi.",
      "en": "Split a graph into vertex-biconnected blocks and build the block-cut tree for cut-vertex path queries."
    },
    "body": "## Song liên thông đỉnh\nMột **khối** là thành phần không có đỉnh khớp bên trong. Mỗi cạnh thuộc đúng một khối; đỉnh khớp thuộc nhiều khối.\n\nTìm khối trong DFS Tarjan: giữ stack đỉnh; khi gặp con $u$ của $v$ với `low[u] >= tin[v]`, lấy các đỉnh khỏi stack tới $u$, cộng thêm $v$, thành một khối.\n```cpp\nvoid dfs(int v, int p) {\n    tin[v] = low[v] = ++timer; st.push_back(v);\n    for (int u : g[v]) if (u != p) {\n        if (tin[u]) low[v] = min(low[v], tin[u]);\n        else {\n            dfs(u, v); low[v] = min(low[v], low[u]);\n            if (low[u] >= tin[v]) {\n                blocks.push_back({v});\n                while (blocks.back().back() != u) { blocks.back().push_back(st.back()); st.pop_back(); }\n            }\n        }\n    }\n}\n```\n\n## Block-cut tree\nMỗi khối là một đỉnh, mỗi đỉnh gốc của đồ thị là một đỉnh; nối đỉnh gốc với các khối chứa nó. Kết quả là một **cây** (rừng).\n> Đỉnh $w$ nằm trên mọi đường đi từ $a$ tới $b$ khi và chỉ khi $w$ nằm trên đường đi giữa $a$ và $b$ trong block-cut tree.\n\n## Song liên thông cạnh\nXoá mọi cầu, các thành phần còn lại là thành phần song liên thông cạnh; nén lại được **cây cầu**."
  },
  {
    "id": "matroid",
    "subject": "cs",
    "group": "graphs",
    "level": 3,
    "title": {
      "vi": "Matroid và tham lam tổng quát",
      "en": "Matroids and generalised greedy"
    },
    "summary": {
      "vi": "Định nghĩa matroid, vì sao tham lam đúng trên matroid, cơ sở tuyến tính, giao hai matroid.",
      "en": "Matroid axioms, why greedy works on matroids, linear bases and matroid intersection."
    },
    "body": "## Định nghĩa\nMatroid là cặp $(E, \\mathcal I)$, với $\\mathcal I$ là họ các tập \"độc lập\" thỏa:\n1. $\\emptyset \\in \\mathcal I$.\n2. Tập con của tập độc lập là độc lập.\n3. **Trao đổi:** nếu $A, B \\in \\mathcal I$ và $|A| < |B|$ thì có $x \\in B \\setminus A$ để $A \\cup \\{x\\} \\in \\mathcal I$.\n\n## Ví dụ\n- **Matroid đồ thị:** tập cạnh không chứa chu trình (rừng).\n- **Matroid tuyến tính:** tập vectơ độc lập tuyến tính (ví dụ cơ sở XOR).\n- **Matroid phân hoạch:** chọn tối đa $c_i$ phần tử từ nhóm $i$.\n\n> **Định lý.** Trên matroid, thuật toán tham lam \"sắp trọng số giảm dần, thêm phần tử nếu vẫn độc lập\" cho tập độc lập có tổng trọng số lớn nhất. Kruskal là trường hợp riêng.\n\n## Giao hai matroid\nTìm tập lớn nhất độc lập trong cả hai matroid: tăng dần bằng đường tăng trên **đồ thị trao đổi**, $O(r^2 n)$ lần gọi kiểm tra độc lập. Cặp ghép hai phía là giao hai matroid phân hoạch.\n\n## Ví dụ bài\nChọn tập số có tổng giá trị lớn nhất sao cho không có tập con khác rỗng XOR bằng 0: sắp giảm theo giá trị, thêm vào cơ sở XOR nếu độc lập."
  },
  {
    "id": "manacher",
    "subject": "cs",
    "group": "strings",
    "level": 2,
    "title": {
      "vi": "Manacher: xâu con đối xứng",
      "en": "Manacher’s algorithm"
    },
    "summary": {
      "vi": "Tìm bán kính palindrome tại mọi tâm trong O(n), xâu con đối xứng dài nhất và đếm số xâu con đối xứng.",
      "en": "Palindrome radius at every centre in O(n), the longest palindromic substring and counting palindromes."
    },
    "body": "## Ý tưởng\nChèn ký tự phân cách để xử lý chung độ dài chẵn và lẻ: `s = \"#a#b#a#\"`. $d_i$ là bán kính palindrome lớn nhất tâm $i$. Giữ palindrome $[l, r]$ có $r$ lớn nhất; với $i < r$, khởi tạo $d_i$ từ vị trí đối xứng $l + r - i$.\n\n```cpp\nvector<int> manacher(const string& s0) {\n    string s = \"#\"; for (char c : s0) { s += c; s += '#'; }\n    int n = s.size(); vector<int> d(n);\n    for (int i = 0, l = 0, r = -1; i < n; i++) {\n        int k = (i > r) ? 1 : min(d[l + r - i], r - i + 1);\n        while (i - k >= 0 && i + k < n && s[i - k] == s[i + k]) k++;\n        d[i] = k--;\n        if (i + k > r) l = i - k, r = i + k;\n    }\n    return d; // độ dài palindrome gốc tâm i là d[i] - 1\n}\n```\n> **Độ phức tạp.** $O(n)$ vì $r$ chỉ tăng.\n\n## Ứng dụng\n- Xâu con đối xứng dài nhất: $\\max(d_i - 1)$.\n- Số xâu con đối xứng: $\\sum \\lfloor d_i / 2 \\rfloor$ trên xâu đã chèn.\n- Kiểm tra nhanh $s[l..r]$ có đối xứng không."
  },
  {
    "id": "suffix-automaton",
    "subject": "cs",
    "group": "strings",
    "level": 3,
    "title": {
      "vi": "Suffix automaton",
      "en": "Suffix automaton"
    },
    "summary": {
      "vi": "Automaton nhỏ nhất nhận mọi xâu con, dựng online O(n); đếm xâu con phân biệt, số lần xuất hiện, xâu con chung dài nhất.",
      "en": "The minimal automaton of all substrings, built online in O(n); distinct substrings, occurrences and LCS."
    },
    "body": "## Cấu trúc\nMỗi trạng thái là một lớp các xâu con có cùng tập vị trí kết thúc (endpos). Lưu `len` (xâu dài nhất trong lớp), `link` (liên kết hậu tố) và `next[c]`. Số trạng thái $\\le 2n - 1$.\n\n```cpp\nstruct SAM {\n    struct St { int len, link; map<char,int> next; };\n    vector<St> st; int last;\n    SAM() { st.push_back({0, -1, {}}); last = 0; }\n    void extend(char c) {\n        int cur = st.size(); st.push_back({st[last].len + 1, 0, {}});\n        int p = last;\n        while (p != -1 && !st[p].next.count(c)) { st[p].next[c] = cur; p = st[p].link; }\n        if (p != -1) {\n            int q = st[p].next[c];\n            if (st[p].len + 1 == st[q].len) st[cur].link = q;\n            else {\n                int clone = st.size(); st.push_back(st[q]); st[clone].len = st[p].len + 1;\n                while (p != -1 && st[p].next[c] == q) { st[p].next[c] = clone; p = st[p].link; }\n                st[q].link = st[cur].link = clone;\n            }\n        }\n        last = cur;\n    }\n};\n```\n\n## Ứng dụng\n> **Số xâu con phân biệt** $= \\sum_{v \\ne 0} (len_v - len_{link_v})$.\n- Số lần xuất hiện của mỗi xâu con: đặt `cnt = 1` cho trạng thái không phải clone, cộng dồn theo cây link từ `len` lớn xuống.\n- Xâu con chung dài nhất của hai xâu: dựng SAM của xâu thứ nhất, cho xâu thứ hai chạy trên automaton.\n- Xâu con nhỏ thứ $k$ theo thứ tự từ điển."
  },
  {
    "id": "palindromic-tree",
    "subject": "cs",
    "group": "strings",
    "level": 3,
    "title": {
      "vi": "Cây palindrome (Eertree)",
      "en": "Palindromic tree (eertree)"
    },
    "summary": {
      "vi": "Lưu mọi xâu con đối xứng phân biệt với tối đa n + 2 nút; đếm palindrome và số lần xuất hiện của từng cái.",
      "en": "Stores every distinct palindromic substring in at most n + 2 nodes; counts palindromes and their occurrences."
    },
    "body": "## Cấu trúc\nHai gốc ảo: độ dài $-1$ (nút 0) và độ dài $0$ (nút 1). Mỗi nút là một palindrome phân biệt; cạnh $c$ từ nút $X$ tới nút $cXc$; `link` trỏ tới hậu tố đối xứng dài nhất.\n\n```cpp\nstruct Eertree {\n    vector<array<int,26>> nx; vector<int> len, link, cnt; string s; int last = 1;\n    Eertree() { nx.assign(2, {}); len = {-1, 0}; link = {0, 0}; cnt = {0, 0}; }\n    int getLink(int v, int i) { while (true) { int j = i - len[v] - 1; if (j >= 0 && s[j] == s[i]) return v; v = link[v]; } }\n    void add(char ch) {\n        s += ch; int i = s.size() - 1, c = ch - 'a';\n        int cur = getLink(last, i);\n        if (!nx[cur][c]) {\n            int v = nx.size(); nx.push_back({}); len.push_back(len[cur] + 2); cnt.push_back(0);\n            link.push_back(len.back() == 1 ? 1 : nx[getLink(link[cur], i)][c]);\n            nx[cur][c] = v;\n        }\n        last = nx[cur][c]; cnt[last]++;\n    }\n};\n```\n> **Độ phức tạp.** $O(n)$ khấu hao; số palindrome phân biệt của xâu độ dài $n$ không quá $n$.\n\n## Ứng dụng\n- Số palindrome phân biệt = số nút trừ 2.\n- Số lần xuất hiện: cộng `cnt` theo link từ nút mới nhất về cũ.\n- Phân tách xâu thành ít palindrome nhất (với chuỗi chênh lệch)."
  },
  {
    "id": "lyndon",
    "subject": "cs",
    "group": "strings",
    "level": 3,
    "title": {
      "vi": "Phân tích Lyndon và xoay vòng nhỏ nhất",
      "en": "Lyndon factorisation and minimal rotation"
    },
    "summary": {
      "vi": "Thuật toán Duval phân tích xâu thành các từ Lyndon không tăng trong O(n), tìm xoay vòng nhỏ nhất theo thứ tự từ điển.",
      "en": "Duval’s algorithm splits a string into non-increasing Lyndon words in O(n); minimal lexicographic rotation."
    },
    "body": "## Từ Lyndon\nXâu $w$ là từ Lyndon nếu nó nhỏ hơn mọi hậu tố thực sự của nó (tương đương: nhỏ hơn mọi xoay vòng khác). Ví dụ `aab`, `abb`.\n\n> **Định lý.** Mọi xâu phân tích duy nhất thành $w_1 w_2 \\dots w_k$ với các $w_i$ là từ Lyndon và $w_1 \\ge w_2 \\ge \\dots \\ge w_k$.\n\n## Thuật toán Duval, O(n)\n```cpp\nvector<string> duval(const string& s) {\n    int n = s.size(), i = 0; vector<string> res;\n    while (i < n) {\n        int j = i + 1, k = i;\n        while (j < n && s[k] <= s[j]) { k = (s[k] < s[j]) ? i : k + 1; j++; }\n        while (i <= k) { res.push_back(s.substr(i, j - k)); i += j - k; }\n    }\n    return res;\n}\n```\n\n## Xoay vòng nhỏ nhất\nChạy Duval trên $s + s$; xoay vòng nhỏ nhất bắt đầu tại từ Lyndon cuối cùng bắt đầu trước vị trí $n$. Cách khác: thuật toán hai con trỏ (minimum expression) $O(n)$.\n\n## Ứng dụng\n- Chuẩn hóa vòng tròn (necklace) để so sánh hai xâu xoay vòng.\n- Đếm hoặc sinh các necklace."
  },
  {
    "id": "mobius-dirichlet",
    "subject": "cs",
    "group": "math-cp",
    "level": 3,
    "title": {
      "vi": "Hàm Möbius và tích chập Dirichlet",
      "en": "Möbius function and Dirichlet convolution"
    },
    "summary": {
      "vi": "Hàm nhân tính, sàng tuyến tính, nghịch đảo Möbius, đếm cặp nguyên tố cùng nhau và chia khối ⌊n/d⌋.",
      "en": "Multiplicative functions, the linear sieve, Möbius inversion, coprime pair counting and ⌊n/d⌋ blocks."
    },
    "body": "## Định nghĩa\n$\\mu(n) = 0$ nếu $n$ có ước chính phương $> 1$; ngược lại $\\mu(n) = (-1)^k$ với $k$ là số ước nguyên tố. Tích chập Dirichlet: $(f * g)(n) = \\sum_{d \\mid n} f(d) g(n/d)$.\n\n> **Nghịch đảo Möbius.** $g(n) = \\sum_{d \\mid n} f(d) \\iff f(n) = \\sum_{d \\mid n} \\mu(d) g(n/d)$. Mấu chốt: $\\sum_{d \\mid n} \\mu(d) = [n = 1]$.\n\n## Sàng tuyến tính\n```cpp\nvector<int> primes, mu(N), phi(N); vector<bool> comp(N);\nmu[1] = phi[1] = 1;\nfor (int i = 2; i < N; i++) {\n    if (!comp[i]) { primes.push_back(i); mu[i] = -1; phi[i] = i - 1; }\n    for (int p : primes) {\n        if ((long long)i * p >= N) break;\n        comp[i * p] = true;\n        if (i % p == 0) { mu[i * p] = 0; phi[i * p] = phi[i] * p; break; }\n        mu[i * p] = -mu[i]; phi[i * p] = phi[i] * (p - 1);\n    }\n}\n```\n\n## Đếm cặp nguyên tố cùng nhau\n$$\\#\\{(a, b) : 1 \\le a, b \\le n, \\gcd(a, b) = 1\\} = \\sum_{d=1}^{n} \\mu(d) \\left\\lfloor \\frac nd \\right\\rfloor^2$$\n\n## Chia khối\n$\\lfloor n/d \\rfloor$ chỉ có $O(\\sqrt n)$ giá trị khác nhau; với mỗi $l$, khối kết thúc tại $r = \\lfloor n / \\lfloor n/l \\rfloor \\rfloor$. Kết hợp tổng tiền tố của $\\mu$ để tính tổng trên trong $O(\\sqrt n)$."
  },
  {
    "id": "multiplicative-sums",
    "subject": "cs",
    "group": "math-cp",
    "level": 3,
    "title": {
      "vi": "Tổng hàm nhân tính: Du Jiao và Min_25",
      "en": "Sums of multiplicative functions: Du Jiao and Min_25"
    },
    "summary": {
      "vi": "Tính tổng tiền tố của φ, μ hoặc hàm nhân tính đến 10^10 trong O(n^{2/3}) hay O(n^{3/4}/log n).",
      "en": "Prefix sums of φ, μ or other multiplicative functions up to 10^10 in O(n^{2/3}) or O(n^{3/4}/log n)."
    },
    "body": "## Sàng Du Jiao (杜教筛)\nCần $S(n) = \\sum_{i \\le n} f(i)$. Chọn $g$ sao cho tổng tiền tố của $f * g$ và của $g$ tính nhanh. Khi đó\n$$g(1) S(n) = \\sum_{i \\le n} (f * g)(i) - \\sum_{d=2}^{n} g(d)\\, S\\!\\left(\\left\\lfloor \\frac nd \\right\\rfloor\\right)$$\nVí dụ $f = \\mu$, $g = 1$: $\\mu * 1 = \\varepsilon$ nên $S_\\mu(n) = 1 - \\sum_{d \\ge 2} S_\\mu(\\lfloor n/d \\rfloor)$. Với $f = \\varphi$: $\\varphi * 1 = id$, nên $S_\\varphi(n) = \\frac{n(n+1)}{2} - \\sum_{d \\ge 2} S_\\varphi(\\lfloor n/d \\rfloor)$.\n\n> Sàng trước các giá trị đến $n^{2/3}$, phần còn lại đệ quy có nhớ (map) theo chia khối: $O(n^{2/3})$.\n\n```cpp\nunordered_map<long long, long long> memo;\nlong long Sphi(long long n) {\n    if (n < LIM) return pre[n];\n    if (memo.count(n)) return memo[n];\n    long long r = (__int128)n * (n + 1) / 2 % MOD; // nếu cần lấy mod\n    for (long long l = 2, rr; l <= n; l = rr + 1) { rr = n / (n / l); r -= (rr - l + 1) % MOD * Sphi(n / l) % MOD; }\n    return memo[n] = (r % MOD + MOD) % MOD;\n}\n```\n\n## Min_25\nDùng cho hàm nhân tính mà $f(p)$ là đa thức theo $p$: bước 1 tính tổng $f$ trên các số nguyên tố $\\le \\lfloor n/i \\rfloor$ (giống sàng Eratosthenes trên $O(\\sqrt n)$ giá trị), bước 2 cộng phần hợp số bằng đệ quy. Khoảng $O(n^{3/4} / \\log n)$, chạy tốt với $n \\le 10^{10}$–$10^{11}$.\n\n## Đếm số nguyên tố đến n\nThuật toán Lucy (bước 1 của Min_25) đếm $\\pi(10^{11})$ trong khoảng một giây."
  },
  {
    "id": "p-adic-lucas",
    "subject": "cs",
    "group": "math-cp",
    "level": 3,
    "title": {
      "vi": "Lucas, Kummer, Legendre và LTE",
      "en": "Lucas, Kummer, Legendre and LTE"
    },
    "summary": {
      "vi": "Số mũ của p trong n!, trong C(n, k), bổ đề nâng số mũ LTE và tính C(n, k) mod p^e, mod hợp số.",
      "en": "The exponent of p in n! and C(n, k), lifting the exponent, and C(n, k) mod p^e or composite moduli."
    },
    "body": "## Công thức Legendre\n$$v_p(n!) = \\sum_{i \\ge 1} \\left\\lfloor \\frac{n}{p^i} \\right\\rfloor = \\frac{n - s_p(n)}{p - 1}$$\nvới $s_p(n)$ là tổng chữ số của $n$ trong cơ số $p$. Ví dụ số chữ số 0 tận cùng của $n!$ là $v_5(n!)$.\n\n## Định lý Kummer\n$v_p\\binom{n}{k}$ bằng **số lần nhớ** khi cộng $k$ và $n - k$ trong cơ số $p$. Hệ quả: $\\binom{n}{k}$ lẻ khi và chỉ khi $k \\,\\&\\, n = k$ (với $p = 2$).\n\n## Định lý Lucas\n$\\binom{n}{k} \\equiv \\prod_i \\binom{n_i}{k_i} \\pmod p$ với $n_i, k_i$ là chữ số cơ số $p$.\n```cpp\nlong long lucas(long long n, long long k, int p) {\n    if (k == 0) return 1;\n    return C_small(n % p, k % p, p) * lucas(n / p, k / p, p) % p;\n}\n```\n\n## Bổ đề nâng số mũ (LTE)\nVới $p$ lẻ, $p \\mid a - b$, $p \\nmid a, b$: $v_p(a^n - b^n) = v_p(a - b) + v_p(n)$. Với $p = 2$ và $n$ chẵn: $v_2(a^n - b^n) = v_2(a - b) + v_2(a + b) + v_2(n) - 1$.\n\n## C(n, k) modulo hợp số\nPhân tích $m = \\prod p_i^{e_i}$, tính modulo từng $p_i^{e_i}$ (tách phần lũy thừa $p$ và phần còn lại, dùng định lý Wilson tổng quát), rồi ghép bằng CRT."
  },
  {
    "id": "interpolation-bm",
    "subject": "cs",
    "group": "math-cp",
    "level": 3,
    "title": {
      "vi": "Nội suy Lagrange, Berlekamp–Massey, Kitamasa",
      "en": "Lagrange interpolation, Berlekamp–Massey, Kitamasa"
    },
    "summary": {
      "vi": "Tính đa thức bậc d tại điểm bất kỳ từ d+1 giá trị, tìm truy hồi tuyến tính ngắn nhất và số hạng thứ n trong O(k² log n).",
      "en": "Evaluate a degree-d polynomial from d+1 values, find the shortest linear recurrence and the n-th term in O(k² log n)."
    },
    "body": "## Nội suy Lagrange\nĐa thức bậc $d$ biết giá trị tại $x = 0, 1, \\dots, d$:\n$$P(x) = \\sum_{i=0}^{d} y_i \\prod_{j \\ne i} \\frac{x - j}{i - j}$$\nVới các điểm liên tiếp, mẫu số là $i!(d-i)!(-1)^{d-i}$ và tử số dùng tiền tố/hậu tố: $O(d)$.\n> **Ví dụ.** $\\sum_{i=1}^{n} i^k$ là đa thức bậc $k + 1$ theo $n$: tính $k + 2$ giá trị đầu rồi nội suy tại $n = 10^{18}$.\n\n## Berlekamp–Massey\nCho $2k$ số hạng đầu của một dãy thỏa truy hồi tuyến tính bậc $\\le k$ (modulo nguyên tố), tìm truy hồi ngắn nhất trong $O(k^2)$. Mẹo: DP có chuyển trạng thái tuyến tính, tính vài trăm số hạng đầu bằng trâu rồi chạy BM.\n\n## Kitamasa\nCó truy hồi $a_n = \\sum_{i=1}^{k} c_i a_{n-i}$, tính $a_n$ với $n$ cực lớn: biểu diễn $x^n \\bmod$ đa thức đặc trưng $Q(x) = x^k - \\sum c_i x^{k-i}$, lũy thừa nhanh trên đa thức: $O(k^2 \\log n)$ (hoặc $O(k \\log k \\log n)$ với FFT), nhanh hơn ma trận $O(k^3 \\log n)$."
  },
  {
    "id": "fwht",
    "subject": "cs",
    "group": "math-cp",
    "level": 3,
    "title": {
      "vi": "Biến đổi Walsh–Hadamard (FWHT)",
      "en": "Fast Walsh–Hadamard transform"
    },
    "summary": {
      "vi": "Tích chập XOR, AND, OR của hai mảng độ dài 2^n trong O(n 2^n), ứng dụng đếm cặp và trò chơi Nim nhiều đống.",
      "en": "XOR, AND and OR convolutions of length-2^n arrays in O(n 2^n), with pair counting and multi-pile Nim."
    },
    "body": "## Tích chập XOR\n$c_k = \\sum_{i \\oplus j = k} a_i b_j$. Biến đổi $\\hat a$, nhân từng phần tử, biến đổi ngược.\n\n```cpp\nvoid fwht(vector<long long>& a, bool inv) { // XOR, modulo MOD\n    int n = a.size();\n    for (int len = 1; len < n; len <<= 1)\n        for (int i = 0; i < n; i += 2 * len)\n            for (int j = i; j < i + len; j++) {\n                long long u = a[j], v = a[j + len];\n                a[j] = (u + v) % MOD; a[j + len] = (u - v + MOD) % MOD;\n            }\n    if (inv) { long long ni = power(n, MOD - 2); for (auto& x : a) x = x * ni % MOD; }\n}\n```\n\n## AND và OR\n- OR: `a[j + len] += a[j]` (ngược lại: trừ). Chính là SOS DP.\n- AND: `a[j] += a[j + len]` (ngược lại: trừ).\n\n> **Độ phức tạp.** $O(n 2^n)$ với mảng độ dài $2^n$.\n\n## Ứng dụng\n- Đếm số cặp có XOR bằng $k$; số cách chọn $m$ phần tử có XOR bằng $k$ (lũy thừa trên miền biến đổi).\n- Trò Nim: số cách chọn các đống để người đi trước thua (XOR = 0)."
  },
  {
    "id": "fps",
    "subject": "cs",
    "group": "math-cp",
    "level": 3,
    "title": {
      "vi": "Chuỗi lũy thừa hình thức (FPS)",
      "en": "Formal power series"
    },
    "summary": {
      "vi": "Nghịch đảo, căn, log, exp của chuỗi lũy thừa bằng lặp Newton với NTT; ứng dụng đếm phân hoạch và đồ thị.",
      "en": "Inverse, square root, log and exp of power series via Newton iteration with NTT; counting partitions and graphs."
    },
    "body": "## Nghịch đảo bằng lặp Newton\nTìm $B$ với $A B \\equiv 1 \\pmod{x^n}$. Nếu $B_0$ đúng modulo $x^{m}$ thì\n$$B_1 = B_0 (2 - A B_0) \\pmod{x^{2m}}$$\nMỗi bước nhân đôi độ chính xác, tổng $O(n \\log n)$ với NTT.\n\n```cpp\nvector<ll> inverse(const vector<ll>& a, int n) {\n    vector<ll> b = {power(a[0], MOD - 2)};\n    for (int m = 1; m < n; m <<= 1) {\n        vector<ll> cut(a.begin(), a.begin() + min((int)a.size(), 2 * m));\n        vector<ll> t = multiply(multiply(b, b), cut); t.resize(2 * m);\n        b.resize(2 * m);\n        for (int i = 0; i < 2 * m; i++) b[i] = ((2 * b[i] - t[i]) % MOD + MOD) % MOD;\n    }\n    b.resize(n); return b;\n}\n```\n\n## Các phép khác\n- $\\ln A = \\int \\frac{A'}{A}$ (cần $a_0 = 1$).\n- $\\exp A$: Newton $B_1 = B_0 (1 - \\ln B_0 + A)$.\n- Căn: $B_1 = \\frac12 (B_0 + A B_0^{-1})$.\n- Chia đa thức có dư, đánh giá nhiều điểm, nội suy nhanh: $O(n \\log^2 n)$.\n\n## Ứng dụng\n> **Số phân hoạch** $p(n)$: $\\sum p(n) x^n = \\prod_{k \\ge 1} \\frac{1}{1 - x^k}$, tính bằng một lần nghịch đảo (định lý số ngũ giác) hoặc $\\exp$ của $\\sum \\ln$.\n- Đếm đồ thị liên thông có nhãn: $C(x) = \\ln G(x)$ với $G$ là EGF mọi đồ thị."
  },
  {
    "id": "gauss-xor-basis",
    "subject": "cs",
    "group": "math-cp",
    "level": 3,
    "title": {
      "vi": "Khử Gauss và cơ sở XOR",
      "en": "Gaussian elimination and XOR basis"
    },
    "summary": {
      "vi": "Giải hệ phương trình tuyến tính, tính định thức, hạng; khử Gauss trên GF(2) và cơ sở tuyến tính XOR.",
      "en": "Solve linear systems, determinants and rank; elimination over GF(2) and the XOR linear basis."
    },
    "body": "## Khử Gauss\nĐưa ma trận về dạng bậc thang: chọn hàng có phần tử khác 0 ở cột hiện tại (với số thực chọn trị tuyệt đối lớn nhất), đổi lên, khử các hàng còn lại. $O(n^3)$.\n- Định thức = tích đường chéo, đổi dấu mỗi lần đổi hàng.\n- Hạng = số cột có phần tử chốt.\n- Định lý Kirchhoff: số cây khung = định thức ma trận Laplace bỏ một hàng một cột.\n\n## Cơ sở XOR (linear basis)\nTập số 64 bit dưới phép XOR là không gian vectơ trên GF(2). Giữ tối đa 60 số \"chốt\" theo bit cao nhất.\n```cpp\nlong long basis[61];\nbool insert(long long x) {\n    for (int b = 60; b >= 0; b--) if (x >> b & 1) {\n        if (!basis[b]) { basis[b] = x; return true; }\n        x ^= basis[b];\n    }\n    return false; // x biểu diễn được bằng các số đã có\n}\nlong long maxXor() { long long r = 0; for (int b = 60; b >= 0; b--) r = max(r, r ^ basis[b]); return r; }\n```\n> Số giá trị XOR khác nhau tạo được là $2^{r}$, với $r$ là số phần tử cơ sở.\n\n## Ứng dụng\n- XOR lớn nhất của một tập con, XOR lớn thứ $k$.\n- Đường đi có XOR lớn nhất trên đồ thị: XOR của một đường bất kỳ kết hợp với cơ sở các chu trình.\n- Hệ phương trình XOR dùng `bitset` để tăng tốc 64 lần."
  },
  {
    "id": "burnside-polya",
    "subject": "cs",
    "group": "math-cp",
    "level": 3,
    "title": {
      "vi": "Bổ đề Burnside và định lý Pólya",
      "en": "Burnside’s lemma and Pólya enumeration"
    },
    "summary": {
      "vi": "Đếm cấu hình khác nhau khi coi các phép quay/lật là như nhau: vòng cổ, tô màu khối lập phương.",
      "en": "Count configurations up to rotation/reflection: necklaces and coloured cubes."
    },
    "body": "## Bổ đề Burnside\nSố lớp tương đương dưới nhóm phép biến đổi $G$:\n$$\\frac{1}{|G|} \\sum_{g \\in G} \\text{Fix}(g)$$\nvới $\\text{Fix}(g)$ là số cấu hình không đổi khi áp dụng $g$.\n\n## Định lý Pólya\nKhi tô $k$ màu, $\\text{Fix}(g) = k^{c(g)}$ với $c(g)$ là số **chu trình** của hoán vị $g$ trên các vị trí.\n\n## Vòng cổ n hạt, k màu (chỉ xét phép quay)\nPhép quay $i$ bước có $\\gcd(i, n)$ chu trình:\n$$N = \\frac1n \\sum_{i=0}^{n-1} k^{\\gcd(i, n)} = \\frac1n \\sum_{d \\mid n} \\varphi(d)\\, k^{n/d}$$\n\n```cpp\nlong long necklace(long long n, long long k) { // modulo MOD nguyên tố\n    long long s = 0;\n    for (long long d = 1; d * d <= n; d++) if (n % d == 0) {\n        s += phi(d) % MOD * power(k, n / d) % MOD;\n        if (d != n / d) s += phi(n / d) % MOD * power(k, d) % MOD;\n    }\n    return s % MOD * power(n % MOD, MOD - 2) % MOD;\n}\n```\n> Có cả phép lật (vòng tay, nhóm nhị diện): cộng thêm $n$ phép lật và chia cho $2n$.\n\n## Ví dụ khác\nTô màu 6 mặt khối lập phương bằng $k$ màu (24 phép quay): $\\frac{1}{24}(k^6 + 3k^4 + 12k^3 + 8k^2)$."
  },
  {
    "id": "generating-functions",
    "subject": "cs",
    "group": "math-cp",
    "level": 3,
    "title": {
      "vi": "Hàm sinh, số Stirling và Bell",
      "en": "Generating functions, Stirling and Bell numbers"
    },
    "summary": {
      "vi": "Hàm sinh thường và mũ, số Stirling loại 1 và 2, số Bell, số phân hoạch và cách dùng trong bài đếm.",
      "en": "Ordinary and exponential generating functions, Stirling numbers of both kinds, Bell numbers and partitions."
    },
    "body": "## Hàm sinh thường (OGF)\nDãy $a_n$ ↔ $A(x) = \\sum a_n x^n$. Tích hai OGF ↔ tích chập: chọn đồ vật từ hai loại.\n- Số cách chọn đồng xu tạo tổng $n$ từ các mệnh giá $c_i$ (không giới hạn): $\\prod_i \\frac{1}{1 - x^{c_i}}$.\n- Fibonacci: $\\frac{x}{1 - x - x^2}$.\n\n## Hàm sinh mũ (EGF)\n$\\hat A(x) = \\sum a_n \\frac{x^n}{n!}$, dùng khi các đồ vật **có nhãn**. Tích EGF ↔ chia nhãn cho hai phần.\n- Hoán vị: $\\frac{1}{1-x}$; derangement: $\\frac{e^{-x}}{1-x}$.\n\n## Số Stirling\n> **Loại 2** $S(n, k)$: số cách chia $n$ phần tử có nhãn thành $k$ tập không rỗng. $S(n, k) = k\\,S(n-1, k) + S(n-1, k-1)$.\n\n> **Loại 1** $c(n, k)$: số hoán vị $n$ phần tử có đúng $k$ chu trình. $c(n, k) = (n-1)\\,c(n-1, k) + c(n-1, k-1)$.\n\n- Số toàn ánh từ tập $n$ vào tập $k$: $k!\\,S(n, k)$.\n- $x^n = \\sum_k S(n, k)\\, x^{\\underline k}$ (lũy thừa giảm).\n\n## Số Bell\n$B_n = \\sum_k S(n, k)$: số cách phân hoạch tập $n$ phần tử. Tam giác Bell: $B_{n+1} = \\sum_k \\binom nk B_k$.\n\n## Số phân hoạch nguyên\n$p(n)$ đếm cách viết $n$ thành tổng không kể thứ tự. DP $O(n\\sqrt n)$ theo định lý số ngũ giác Euler."
  },
  {
    "id": "diophantine-pell",
    "subject": "cs",
    "group": "math-cp",
    "level": 3,
    "title": {
      "vi": "Phương trình Diophantine và Pell",
      "en": "Diophantine and Pell equations"
    },
    "summary": {
      "vi": "Phương trình ax + by = c, đếm nghiệm trong khoảng, phương trình Pell x² - Dy² = 1 bằng liên phân số.",
      "en": "ax + by = c, counting solutions in a range, and Pell’s equation x² - Dy² = 1 via continued fractions."
    },
    "body": "## Phương trình tuyến tính\n$ax + by = c$ có nghiệm nguyên khi và chỉ khi $g = \\gcd(a, b) \\mid c$. Dùng Euclid mở rộng tìm $(x_0, y_0)$ cho $ax + by = g$, nhân với $c/g$. Nghiệm tổng quát:\n$$x = x_0 + t\\frac bg, \\qquad y = y_0 - t\\frac ag$$\nĐếm nghiệm trong $[x_1, x_2] \\times [y_1, y_2]$: chuyển hai điều kiện thành khoảng của $t$ rồi lấy giao.\n\n## Phương trình Pell\n$x^2 - D y^2 = 1$ với $D$ không chính phương có vô số nghiệm. Nghiệm nhỏ nhất $(x_1, y_1)$ tìm bằng **liên phân số** của $\\sqrt D$; mọi nghiệm sinh bởi\n$$x_k + y_k\\sqrt D = (x_1 + y_1 \\sqrt D)^k$$\nnên có truy hồi tuyến tính, tính nghiệm thứ $k$ bằng lũy thừa ma trận.\n\n```cpp\n// liên phân số của sqrt(D): a0 = floor(sqrt D), m, d, a lặp\nlong long m = 0, d = 1, a0 = sqrtl(D), a = a0;\n// p/q là các xấp xỉ; dừng khi p*p - D*q*q == 1\n```\n\n## Phương trình khác\n- Tổng hai bình phương: $n = x^2 + y^2$ có nghiệm khi mọi ước nguyên tố dạng $4k + 3$ có số mũ chẵn.\n- Bài Frobenius (hai đồng xu nguyên tố cùng nhau $a, b$): số lớn nhất không tạo được là $ab - a - b$."
  },
  {
    "id": "rotating-calipers",
    "subject": "cs",
    "group": "geometry",
    "level": 3,
    "title": {
      "vi": "Rotating calipers",
      "en": "Rotating calipers"
    },
    "summary": {
      "vi": "Đường kính tập điểm, độ rộng nhỏ nhất, hình chữ nhật bao nhỏ nhất bằng hai con trỏ quay quanh bao lồi trong O(n).",
      "en": "Diameter of a point set, minimum width and minimum bounding rectangle with two pointers rotating around the hull in O(n)."
    },
    "body": "## Ý tưởng\nSau khi có bao lồi (ngược chiều kim đồng hồ), với mỗi cạnh $(p_i, p_{i+1})$ đỉnh xa cạnh đó nhất chỉ tiến về một hướng. Hai con trỏ cùng quay một vòng: $O(n)$.\n\n## Đường kính (cặp điểm xa nhất)\n```cpp\nlong long diameter2(const vector<P>& h) { // h: bao lồi CCW, không trùng\n    int n = h.size(); if (n == 1) return 0; if (n == 2) return dist2(h[0], h[1]);\n    long long best = 0;\n    for (int i = 0, j = 1; i < n; i++) {\n        int ni = (i + 1) % n;\n        while (abs(cross(h[ni] - h[i], h[(j + 1) % n] - h[i])) > abs(cross(h[ni] - h[i], h[j] - h[i]))) j = (j + 1) % n;\n        best = max({best, dist2(h[i], h[j]), dist2(h[ni], h[j])});\n    }\n    return best;\n}\n```\n\n## Bài khác\n- **Độ rộng nhỏ nhất:** khoảng cách từ đỉnh xa nhất tới mỗi cạnh, lấy min.\n- **Hình chữ nhật bao nhỏ nhất:** một cạnh hình chữ nhật trùng một cạnh bao lồi; giữ thêm hai con trỏ cho điểm xa nhất theo hai hướng vuông góc.\n- Khoảng cách nhỏ nhất giữa hai đa giác lồi.\n\n> Mọi bài đều cần bao lồi trước: $O(n \\log n)$."
  },
  {
    "id": "sweep-line",
    "subject": "cs",
    "group": "geometry",
    "level": 3,
    "title": {
      "vi": "Sweep line và cặp điểm gần nhất",
      "en": "Sweep line and closest pair"
    },
    "summary": {
      "vi": "Quét đường thẳng qua sự kiện: cặp điểm gần nhất O(n log n), hợp diện tích hình chữ nhật, giao các đoạn thẳng.",
      "en": "Sweep through events: closest pair in O(n log n), union area of rectangles and segment intersections."
    },
    "body": "## Cặp điểm gần nhất\nSắp theo $x$, quét trái sang phải, giữ trong `set` (sắp theo $y$) các điểm có $x$ cách điểm hiện tại không quá $d$ (khoảng cách tốt nhất hiện có). Chỉ cần xét các điểm có $y \\in [y - d, y + d]$, tối đa vài điểm.\n\n```cpp\nsort(p.begin(), p.end());\nset<pair<long long,long long>> S; // (y, x)\nlong long d = LLONG_MAX; int j = 0;\nfor (int i = 0; i < n; i++) {\n    long long r = ceil(sqrt((long double)d));\n    while (p[i].x - p[j].x > r) S.erase({p[j].y, p[j].x}), j++;\n    for (auto it = S.lower_bound({p[i].y - r, LLONG_MIN}); it != S.end() && it->first <= p[i].y + r; it++)\n        d = min(d, sq(p[i].x - it->second) + sq(p[i].y - it->first));\n    S.insert({p[i].y, p[i].x});\n}\n```\n> $O(n \\log n)$. Cách khác: chia để trị.\n\n## Diện tích hợp các hình chữ nhật\nSự kiện: cạnh trái (+1) và cạnh phải (−1) của mỗi hình. Quét theo $x$, segment tree trên tọa độ $y$ đã nén lưu \"độ dài được phủ ít nhất một lần\". Diện tích cộng thêm $(\\text{độ dài phủ}) \\times \\Delta x$. $O(n \\log n)$.\n\n## Giao các đoạn thẳng\nThuật toán Bentley–Ottmann: quét theo $x$, giữ các đoạn đang cắt đường quét theo thứ tự $y$; chỉ cần kiểm tra các đoạn kề nhau. Kiểm tra \"có cặp nào cắt nhau không\" trong $O(n \\log n)$."
  },
  {
    "id": "half-plane-intersection",
    "subject": "cs",
    "group": "geometry",
    "level": 3,
    "title": {
      "vi": "Giao nửa mặt phẳng",
      "en": "Half-plane intersection"
    },
    "summary": {
      "vi": "Tìm vùng giao của n nửa mặt phẳng (một đa giác lồi) trong O(n log n) bằng sắp theo góc và deque.",
      "en": "Intersect n half-planes into a convex polygon in O(n log n) by sorting by angle and using a deque."
    },
    "body": "## Bài toán\nMỗi nửa mặt phẳng là phía **bên trái** một đường thẳng có hướng. Giao của chúng là một đa giác lồi (có thể rỗng hoặc không bị chặn; thêm 4 nửa mặt phẳng của một hộp lớn để luôn bị chặn).\n\n## Thuật toán\n1. Sắp các đường theo góc `atan2` của vectơ chỉ phương; cùng góc chỉ giữ đường \"chặt\" nhất.\n2. Duyệt, dùng deque:\n   - Khi giao điểm của hai đường cuối deque nằm ngoài nửa mặt phẳng mới, bỏ đường cuối.\n   - Tương tự với đầu deque.\n   - Đẩy đường mới vào cuối.\n3. Cuối cùng loại các đường thừa ở cuối so với đầu, và ngược lại.\n4. Các giao điểm liên tiếp trong deque là đỉnh đa giác.\n\n```cpp\n// out(l, p): điểm p nằm bên phải đường l (ngoài nửa mặt phẳng)\nfor (auto& l : lines) {\n    while (dq.size() >= 2 && out(l, inter(dq[dq.size()-1], dq[dq.size()-2]))) dq.pop_back();\n    while (dq.size() >= 2 && out(l, inter(dq[0], dq[1]))) dq.pop_front();\n    dq.push_back(l);\n}\nwhile (dq.size() > 2 && out(dq[0], inter(dq[dq.size()-1], dq[dq.size()-2]))) dq.pop_back();\nwhile (dq.size() > 2 && out(dq.back(), inter(dq[0], dq[1]))) dq.pop_front();\n```\n> $O(n \\log n)$ do sắp xếp. Dùng `long double` và eps cẩn thận.\n\n## Ứng dụng\n- Nhân (kernel) của đa giác: vùng nhìn thấy toàn bộ đa giác.\n- Bài quy hoạch tuyến tính hai biến.\n- Kiểm tra hệ bất phương trình bậc nhất hai ẩn có nghiệm."
  },
  {
    "id": "min-enclosing-circle",
    "subject": "cs",
    "group": "geometry",
    "level": 3,
    "title": {
      "vi": "Đường tròn bao nhỏ nhất",
      "en": "Minimum enclosing circle"
    },
    "summary": {
      "vi": "Thuật toán ngẫu nhiên Welzl tìm đường tròn nhỏ nhất chứa n điểm trong O(n) kỳ vọng.",
      "en": "Welzl’s randomised algorithm for the smallest circle containing n points in expected O(n)."
    },
    "body": "## Thuật toán (bản lặp)\nTrộn ngẫu nhiên các điểm, rồi:\n```cpp\nshuffle(p.begin(), p.end(), rng);\nCircle c = {p[0], 0};\nfor (int i = 1; i < n; i++) if (!inside(c, p[i])) {\n    c = {p[i], 0};\n    for (int j = 0; j < i; j++) if (!inside(c, p[j])) {\n        c = {(p[i] + p[j]) / 2, dist(p[i], p[j]) / 2};\n        for (int k = 0; k < j; k++) if (!inside(c, p[k]))\n            c = circumcircle(p[i], p[j], p[k]);\n    }\n}\n```\n> **Vì sao O(n)?** Xác suất điểm thứ $i$ nằm ngoài đường tròn của $i - 1$ điểm đầu chỉ là $3/i$, nên vòng trong hiếm khi chạy. Kỳ vọng $O(n)$.\n\n## Tâm đường tròn ngoại tiếp\nGiải hệ hai phương trình đường trung trực, hoặc công thức định thức. Cẩn thận ba điểm gần thẳng hàng.\n\n## Biến thể\n- Hình cầu bao nhỏ nhất trong 3D: cùng ý tưởng, thêm một vòng lặp.\n- Bài \"đặt trạm phủ mọi điểm với bán kính nhỏ nhất\" chính là bài này."
  },
  {
    "id": "minkowski-sum",
    "subject": "cs",
    "group": "geometry",
    "level": 3,
    "title": {
      "vi": "Tổng Minkowski và đa giác lồi",
      "en": "Minkowski sum and convex polygons"
    },
    "summary": {
      "vi": "Tổng Minkowski hai đa giác lồi O(n+m) bằng trộn cạnh theo góc, kiểm tra giao/khoảng cách và điểm trong đa giác lồi O(log n).",
      "en": "Minkowski sum of convex polygons in O(n+m) by merging edges by angle, intersection/distance tests and O(log n) point location."
    },
    "body": "## Tổng Minkowski\n$A + B = \\{a + b : a \\in A, b \\in B\\}$. Với hai đa giác lồi, tổng là đa giác lồi có các cạnh là cạnh của $A$ và $B$ **trộn theo góc**.\n\n```cpp\nvector<P> minkowski(vector<P> A, vector<P> B) { // cả hai CCW\n    auto fix = [](vector<P>& v) { rotate(v.begin(), min_element(v.begin(), v.end(), [](P a, P b) { return make_pair(a.y, a.x) < make_pair(b.y, b.x); }), v.end()); };\n    fix(A); fix(B); A.push_back(A[0]); A.push_back(A[1]); B.push_back(B[0]); B.push_back(B[1]);\n    vector<P> r; size_t i = 0, j = 0;\n    while (i < A.size() - 2 || j < B.size() - 2) {\n        r.push_back(A[i] + B[j]);\n        long long c = cross(A[i + 1] - A[i], B[j + 1] - B[j]);\n        if (c >= 0 && i < A.size() - 2) i++;\n        if (c <= 0 && j < B.size() - 2) j++;\n    }\n    return r;\n}\n```\n> $O(n + m)$.\n\n## Ứng dụng\n- Hai đa giác lồi $A$, $B$ giao nhau ⟺ gốc tọa độ nằm trong $A + (-B)$.\n- Khoảng cách nhỏ nhất giữa hai đa giác lồi = khoảng cách từ gốc tới $A + (-B)$.\n- Bài lập kế hoạch chuyển động: mở rộng chướng ngại vật theo hình dạng robot.\n\n## Điểm trong đa giác lồi O(log n)\nChọn đỉnh $p_0$, chặt nhị phân tìm tam giác $(p_0, p_i, p_{i+1})$ chứa hướng của điểm, rồi kiểm tra một tích có hướng."
  },
  {
    "id": "voronoi-3d",
    "subject": "cs",
    "group": "geometry",
    "level": 3,
    "title": {
      "vi": "Voronoi, Delaunay và hình học 3D",
      "en": "Voronoi, Delaunay and 3D geometry"
    },
    "summary": {
      "vi": "Sơ đồ Voronoi, tam giác hóa Delaunay và quan hệ với MST Euclid; vectơ 3D, tích có hướng, bao lồi 3D.",
      "en": "Voronoi diagrams, Delaunay triangulation and the Euclidean MST; 3D vectors, cross products and 3D hulls."
    },
    "body": "## Voronoi và Delaunay\n- **Sơ đồ Voronoi** của $n$ điểm chia mặt phẳng thành các miền, mỗi miền gồm các điểm gần một điểm gốc nhất.\n- **Tam giác hóa Delaunay** là đồ thị đối ngẫu: nối hai điểm nếu miền Voronoi của chúng kề nhau. Tính chất: đường tròn ngoại tiếp mỗi tam giác không chứa điểm nào khác.\n- Có $O(n)$ cạnh; dựng trong $O(n \\log n)$ (Fortune sweep, chia để trị, hoặc ngẫu nhiên tăng dần).\n\n> **Ứng dụng.** MST Euclid là tập con của các cạnh Delaunay, nên chạy Kruskal trên $O(n)$ cạnh thay vì $O(n^2)$. Láng giềng gần nhất của mỗi điểm cũng là một cạnh Delaunay.\n\n## Hình học 3D\n```cpp\nstruct P3 { double x, y, z;\n    P3 operator-(P3 o) const { return {x - o.x, y - o.y, z - o.z}; }\n    double dot(P3 o) const { return x * o.x + y * o.y + z * o.z; }\n    P3 cross(P3 o) const { return {y * o.z - z * o.y, z * o.x - x * o.z, x * o.y - y * o.x}; } };\n// thể tích có dấu của tứ diện abcd = (b-a).cross(c-a).dot(d-a) / 6\n```\n- Bốn điểm đồng phẳng ⟺ thể tích có dấu bằng 0.\n- Khoảng cách từ điểm tới mặt phẳng: $|\\vec n \\cdot (p - a)| / |\\vec n|$.\n- **Bao lồi 3D:** thuật toán tăng dần $O(n^2)$ (đủ cho $n \\le 2000$), hoặc $O(n \\log n)$ ngẫu nhiên. Mỗi điểm mới xoá các mặt \"nhìn thấy\" nó và nối với đường viền.\n\n## Cắt đa giác (polygon clipping)\nSutherland–Hodgman: cắt đa giác bởi từng cạnh của đa giác lồi cắt, $O(nm)$."
  },
  {
    "id": "constructive",
    "subject": "cs",
    "group": "contest",
    "level": 2,
    "title": {
      "vi": "Bài kiến thiết (constructive)",
      "en": "Constructive problems"
    },
    "summary": {
      "vi": "Cách tiếp cận bài yêu cầu dựng một đáp án: thử nhỏ, tìm bất biến, quy nạp, xây dần và các mẫu hay gặp.",
      "en": "How to approach \"build any valid answer\" problems: small cases, invariants, induction and common patterns."
    },
    "body": "## Quy trình\n1. **Thử tay** với $n = 1, 2, 3, 4, 5$, hoặc viết chương trình vét cạn in đáp án cho $n$ nhỏ để tìm quy luật.\n2. Tìm **điều kiện cần** (bất biến, chẵn lẻ, tổng) để biết khi nào in $-1$.\n3. Đoán cách dựng, chứng minh điều kiện đó cũng đủ bằng **quy nạp**: từ đáp án cho $n$ dựng đáp án cho $n + 1$ hoặc $n + 2$.\n\n## Mẫu hay gặp\n- Hoán vị có tính chất: ghép cặp $(i, n + 1 - i)$, xen kẽ lớn nhỏ, xoay vòng.\n- Đồ thị: dựng cây hình sao hoặc đường thẳng, nối theo thứ tự BFS.\n- Lưới: tô bàn cờ, đi zig-zag.\n- Thao tác biến đổi: tìm phép \"đảo được\" để chuẩn hóa hai trạng thái về cùng một dạng, rồi ghép đường đi.\n- Chia trường hợp theo $n \\bmod 4$ hay $n$ chẵn/lẻ.\n\n> **Mẹo.** Luôn viết thêm hàm **kiểm tra** đáp án và stress test với $n$ nhỏ: lỗi ở bài kiến thiết thường nằm ở trường hợp biên.\n\n## Ví dụ\nDựng hoán vị $1..n$ sao cho hiệu tuyệt đối hai phần tử kề nhau đôi một khác nhau: $1, n, 2, n-1, 3, \\dots$ cho các hiệu $n-1, n-2, \\dots, 1$."
  },
  {
    "id": "interactive",
    "subject": "cs",
    "group": "contest",
    "level": 2,
    "title": {
      "vi": "Bài tương tác (interactive)",
      "en": "Interactive problems"
    },
    "summary": {
      "vi": "Cách đọc ghi và flush, đếm số câu hỏi, chặt nhị phân/tam phân qua truy vấn và lỗi thường gặp.",
      "en": "Reading, writing and flushing, counting queries, binary/ternary search through queries and common mistakes."
    },
    "body": "## Nguyên tắc\nChương trình của bạn hỏi, trình chấm trả lời. Sau **mỗi** lần in câu hỏi phải **flush** bộ đệm, nếu không trình chấm không nhận được và bạn bị TLE/Idleness limit.\n```cpp\nint ask(int x) {\n    cout << \"? \" << x << endl;   // endl tự flush; hoặc cout << ... << '\\n' << flush;\n    int r; cin >> r;\n    if (r == -1) exit(0);         // trình chấm báo lỗi\n    return r;\n}\n// Python: print(..., flush=True)\n```\n\n## Kỹ thuật\n- **Chặt nhị phân:** đoán số trong $[1, n]$ với $\\lceil \\log_2 n \\rceil$ câu hỏi.\n- **Giới hạn chặt:** đếm chính xác số câu hỏi tối đa, ví dụ $n + \\log n$; tận dụng thông tin của mỗi câu trả lời.\n- **Thích nghi (adaptive):** trình chấm có thể đổi đáp án miễn còn nhất quán với các câu trả lời trước, nên chiến thuật ngẫu nhiên phải đúng với mọi trường hợp xấu nhất.\n- Tìm phần tử lớn nhất/nhỏ nhất bằng so sánh: $n - 1$ câu; cả hai cùng lúc: $\\lceil 3n/2 \\rceil - 2$ câu bằng ghép cặp.\n\n## Debug\nViết một **trình chấm giả** (local interactor) trả lời theo một đáp án bí mật, chạy hai chương trình nối ống với nhau để thử."
  },
  {
    "id": "randomized-algorithms",
    "subject": "cs",
    "group": "contest",
    "level": 3,
    "title": {
      "vi": "Thuật toán ngẫu nhiên",
      "en": "Randomised algorithms"
    },
    "summary": {
      "vi": "Sinh số ngẫu nhiên đúng cách, Las Vegas và Monte Carlo, ngẫu nhiên hóa để tránh test xấu, hash và kiểm tra ngẫu nhiên.",
      "en": "Proper random generation, Las Vegas vs Monte Carlo, randomising against bad tests, hashing and random checks."
    },
    "body": "## Sinh ngẫu nhiên đúng cách\n```cpp\nmt19937_64 rng(chrono::steady_clock::now().time_since_epoch().count());\nlong long rnd(long long l, long long r) { return uniform_int_distribution<long long>(l, r)(rng); }\n```\nKhông dùng `rand()` (chỉ 15 bit trên Windows) và không dùng seed cố định khi có thể bị hack.\n\n## Hai loại thuật toán\n- **Las Vegas:** luôn đúng, thời gian là ngẫu nhiên (quicksort ngẫu nhiên, treap, đường tròn bao nhỏ nhất).\n- **Monte Carlo:** thời gian cố định, có xác suất sai nhỏ (Miller–Rabin, so sánh hash, Freivalds). Lặp lại $k$ lần để xác suất sai giảm theo hàm mũ.\n\n## Mẹo hay dùng\n- **Phần tử chiếm đa số / xuất hiện ≥ n/k lần:** chọn ngẫu nhiên vài phần tử để thử, xác suất trượt rất nhỏ.\n- **Gán trọng số ngẫu nhiên:** kiểm tra hai tập bằng nhau qua tổng hash ngẫu nhiên; XOR hash cho \"mỗi giá trị xuất hiện chẵn lần\".\n- **Trộn thứ tự xử lý** để thuật toán tăng dần đạt kỳ vọng tốt.\n- **Simulated annealing / leo đồi** cho bài tối ưu có chấm điểm (bài marathon).\n\n> **Freivalds.** Kiểm tra $AB = C$ với ma trận $n \\times n$: chọn vectơ ngẫu nhiên $v$, so sánh $A(Bv)$ với $Cv$ trong $O(n^2)$, sai với xác suất $\\le 1/2$ mỗi lần."
  },
  {
    "id": "proof-techniques",
    "subject": "cs",
    "group": "contest",
    "level": 3,
    "title": {
      "vi": "Kỹ thuật chứng minh và tư duy thuật toán",
      "en": "Proof techniques and algorithmic thinking"
    },
    "summary": {
      "vi": "Bất biến, đơn biến, nguyên lý cực hạn, exchange argument, phân tích khấu hao, thế năng, đếm hai cách, chặn.",
      "en": "Invariants, monovariants, the extremal principle, exchange arguments, amortised and potential analysis, double counting, bounding."
    },
    "body": "## Bất biến và đơn biến\n- **Bất biến:** đại lượng không đổi qua mọi thao tác (tổng mod 2, XOR, màu ô bàn cờ). Dùng để chứng minh **không thể** đạt trạng thái đích.\n- **Đơn biến:** đại lượng chỉ tăng (hoặc chỉ giảm) và bị chặn, chứng minh quá trình **dừng**.\n\n## Exchange argument (đổi chỗ)\nChứng minh tham lam đúng: lấy một đáp án tối ưu khác với lựa chọn tham lam, **đổi** hai phần tử để gần tham lam hơn mà không tệ đi. Ví dụ sắp công việc theo $t_i / w_i$ để tối thiểu tổng thời gian chờ có trọng số: so sánh hai việc kề nhau.\n\n## Nguyên lý cực hạn\nXét phần tử lớn nhất/nhỏ nhất, đường đi dài nhất, cặp gần nhất… Thường cho ngay mâu thuẫn hoặc cấu trúc cần thiết.\n\n## Phân tích khấu hao và thế năng\nTổng chi phí của dãy thao tác chia đều cho số thao tác. **Thế năng** $\\Phi$: chi phí khấu hao = chi phí thật + $\\Delta\\Phi$. Ví dụ: stack đơn điệu, hai con trỏ, vector nhân đôi kích thước, splay tree, DSU.\n\n## Đếm hai cách và chặn\n- Đếm cùng một đại lượng theo hai cách để ra đẳng thức (tổng bậc = $2m$).\n- **Chặn:** chứng minh đáp án $\\ge X$ (cận dưới) rồi chỉ ra cách đạt $X$: đây là khung chuẩn của nhiều bài tham lam và kiến thiết.\n\n> **Thói quen tốt.** Trước khi code, tự hỏi: tại sao thuật toán đúng, tại sao nó dừng, và trường hợp xấu nhất tốn bao nhiêu."
  },
  {
    "id": "contest-strategy",
    "subject": "cs",
    "group": "contest",
    "level": 1,
    "title": {
      "vi": "Chiến thuật thi và luyện tập",
      "en": "Contest strategy and training"
    },
    "summary": {
      "vi": "Đọc hết đề, ước lượng độ khó, lấy điểm subtask, quản lý thời gian, upsolve và kế hoạch luyện tập hàng tuần.",
      "en": "Read every problem, estimate difficulty, take subtask points, manage time, upsolve and plan weekly practice."
    },
    "body": "## Trong phòng thi\n1. **Đọc hết các bài** trong 10–15 phút đầu, ghi giới hạn và ý tưởng ban đầu.\n2. Làm bài dễ nhất trước, nộp sớm để chắc điểm.\n3. Với thi IOI/VOI (chấm subtask): luôn lấy **subtask nhỏ bằng vét cạn** trước khi nghĩ lời giải đầy đủ.\n4. Kẹt quá 30–40 phút thì chuyển bài, quay lại sau.\n5. 20 phút cuối: rà lỗi tràn số, file input/output, xoá dòng debug.\n\n## Checklist trước khi nộp\n- Đọc lại đề: giới hạn, nhiều test, đánh số từ 0 hay 1, định dạng output.\n- `long long`, mảng đủ lớn, khởi tạo lại giữa các test.\n- Thử test biên: $n = 1$, mọi phần tử bằng nhau, giá trị lớn nhất.\n\n## Sau kỳ thi: upsolve\nGiải lại mọi bài chưa làm được trong vòng 1–2 ngày, đọc lời giải chính thức và **ghi chép** ý tưởng chính vào sổ. Đây là cách tăng rating hiệu quả nhất.\n\n## Kế hoạch tuần (theo lộ trình)\n- 4–6 giờ lý thuyết (đọc chuyên đề, cài lại thuật toán).\n- 6–8 giờ giải bài theo chuyên đề, độ khó cao hơn rating hiện tại 100–300.\n- 3–5 giờ thi contest ảo (Codeforces, AtCoder) và upsolve.\n- 2–4 giờ ôn tập, làm lại bài cũ.\n\n> **Nguồn luyện:** Codeforces, AtCoder, CSES, VNOJ, LQDOJ, đề VOI và IOI các năm, ICPC regional."
  },
  {
    "id": "topo-sort-dag",
    "subject": "cs",
    "group": "structures",
    "level": 2,
    "title": {
      "vi": "Sắp xếp tô-pô và quy hoạch động trên DAG",
      "en": "Topological sort and DP on DAGs"
    },
    "summary": {
      "vi": "Thuật toán Kahn, DFS hậu thứ tự, phát hiện chu trình, đường đi dài nhất và đếm đường đi trên đồ thị có hướng không chu trình.",
      "en": "Kahn algorithm, DFS post-order, cycle detection, longest path and path counting on DAGs."
    },
    "body": "## Ý tưởng\nĐồ thị có hướng **không chu trình** (DAG) luôn có thứ tự tô-pô: mọi cạnh $u \\to v$ đều có $u$ đứng trước $v$. Dùng cho lập lịch công việc, thứ tự biên dịch, DP trên đồ thị.\n\n## Thuật toán Kahn (BFS)\n```cpp\nvector<int> indeg(n + 1), order;\nfor (auto [u, v] : edges) adj[u].push_back(v), indeg[v]++;\nqueue<int> q;\nfor (int i = 1; i <= n; i++) if (!indeg[i]) q.push(i);\nwhile (!q.empty()) {\n    int u = q.front(); q.pop(); order.push_back(u);\n    for (int v : adj[u]) if (--indeg[v] == 0) q.push(v);\n}\nbool hasCycle = (int)order.size() < n;\n```\nDùng `priority_queue` thay `queue` để được thứ tự tô-pô **nhỏ nhất theo từ điển**.\n\n## DFS hậu thứ tự\nThêm đỉnh vào danh sách khi DFS **rời** đỉnh, rồi đảo ngược danh sách. Gặp cạnh tới đỉnh đang \"trên ngăn xếp\" (màu xám) là có chu trình.\n\n## DP trên DAG\nDuyệt theo thứ tự tô-pô:\n- Đường đi dài nhất: `dp[v] = max(dp[v], dp[u] + w)`.\n- Đếm số đường đi từ $s$: `cnt[v] += cnt[u]`.\nMọi bài DP đều là DP trên một DAG ẩn các trạng thái.",
    "practice": [
      "topo-sort"
    ]
  },
  {
    "id": "classic-dp",
    "subject": "cs",
    "group": "paradigms",
    "level": 1,
    "title": {
      "vi": "Các bài quy hoạch động kinh điển",
      "en": "Classic dynamic programming problems"
    },
    "summary": {
      "vi": "Cái túi 0/1, dãy con tăng dài nhất O(n log n), xâu con chung dài nhất, khoảng cách sửa xâu, đếm đường đi trên lưới.",
      "en": "Knapsack, LIS in O(n log n), LCS, edit distance and grid path counting."
    },
    "body": "## Cái túi 0/1\n`dp[w]` = giá trị lớn nhất với tổng khối lượng $\\le w$. Duyệt $w$ **giảm dần** để mỗi vật dùng tối đa một lần:\n```cpp\nfor (int i = 0; i < n; i++)\n    for (int w = W; w >= wt[i]; w--)\n        dp[w] = max(dp[w], dp[w - wt[i]] + val[i]);\n```\nDuyệt **tăng dần** thì thành cái túi không giới hạn số lượng.\n\n## Dãy con tăng dài nhất (LIS)\n`tail[k]` = phần tử cuối nhỏ nhất của dãy con tăng độ dài $k+1$. Mảng `tail` tăng nên chặt nhị phân được:\n```cpp\nvector<int> tail;\nfor (int x : a) {\n    auto it = lower_bound(tail.begin(), tail.end(), x); // upper_bound nếu cho phép bằng\n    if (it == tail.end()) tail.push_back(x); else *it = x;\n}\n// đáp án: tail.size()\n```\n\n## Xâu con chung dài nhất (LCS)\n$$dp[i][j] = \\begin{cases} dp[i-1][j-1] + 1 & a_i = b_j \\\\ \\max(dp[i-1][j], dp[i][j-1]) & \\text{ngược lại}\\end{cases}$$\n\n## Khoảng cách sửa xâu (Levenshtein)\n$dp[i][j] = \\min(dp[i-1][j] + 1,\\ dp[i][j-1] + 1,\\ dp[i-1][j-1] + [a_i \\ne b_j])$.\n\n## Đếm đường đi trên lưới\n`dp[i][j] = dp[i-1][j] + dp[i][j-1]`, ô cấm thì bằng 0. Không có ô cấm thì đáp án là $\\binom{n+m-2}{n-1}$.\n\n## Quy trình làm bài DP\n1. Định nghĩa trạng thái rõ ràng. 2. Viết công thức chuyển. 3. Xác định cơ sở và thứ tự tính. 4. Tối ưu bộ nhớ nếu cần (chỉ giữ hàng trước).",
    "practice": [
      "knapsack-01",
      "lis",
      "lcs",
      "edit-distance",
      "grid-paths"
    ]
  },
  {
    "id": "bfs-variants",
    "subject": "cs",
    "group": "structures",
    "level": 2,
    "title": {
      "vi": "BFS trên lưới, BFS 0-1 và BFS nhiều nguồn",
      "en": "Grid BFS, 0-1 BFS and multi-source BFS"
    },
    "summary": {
      "vi": "Các biến thể BFS hay gặp: duyệt lưới 4 hướng, đồ thị trọng số 0/1 với deque, nhiều điểm xuất phát.",
      "en": "Common BFS variants: 4-direction grids, 0/1 weights with a deque, multiple sources."
    },
    "body": "## BFS trên lưới\n```cpp\nint dx[] = {1, -1, 0, 0}, dy[] = {0, 0, 1, -1};\nqueue<pair<int,int>> q; q.push({sx, sy}); dist[sx][sy] = 0;\nwhile (!q.empty()) {\n    auto [x, y] = q.front(); q.pop();\n    for (int d = 0; d < 4; d++) {\n        int nx = x + dx[d], ny = y + dy[d];\n        if (nx < 0 || ny < 0 || nx >= n || ny >= m || g[nx][ny] == '#' || dist[nx][ny] != -1) continue;\n        dist[nx][ny] = dist[x][y] + 1; q.push({nx, ny});\n    }\n}\n```\n\n## BFS nhiều nguồn\nĐẩy **mọi** điểm xuất phát vào hàng đợi với khoảng cách 0. Kết quả là khoảng cách tới nguồn gần nhất (ví dụ: lửa lan, khoảng cách tới ô 1 gần nhất).\n\n## BFS 0-1\nCạnh trọng số 0 hoặc 1: dùng `deque`, cạnh 0 đẩy **đầu**, cạnh 1 đẩy **cuối**. Chạy $O(V+E)$ thay vì Dijkstra $O(E\\log V)$.\n```cpp\ndeque<int> dq; dq.push_front(s); dist[s] = 0;\nwhile (!dq.empty()) {\n    int u = dq.front(); dq.pop_front();\n    for (auto [v, w] : adj[u]) if (dist[u] + w < dist[v]) {\n        dist[v] = dist[u] + w;\n        w ? dq.push_back(v) : dq.push_front(v);\n    }\n}\n```\nVí dụ: số ô tường ít nhất phải phá để đi từ A tới B.\n\n## Trạng thái mở rộng\nKhi có thêm điều kiện (đã nhặt chìa khóa, còn $k$ lần phá tường…), thêm chiều vào trạng thái: `dist[x][y][mask]`.",
    "practice": [
      "grid-bfs",
      "break-walls",
      "shortest-path"
    ]
  },
  {
    "id": "monotonic-stack",
    "subject": "cs",
    "group": "techniques",
    "level": 2,
    "title": {
      "vi": "Ngăn xếp đơn điệu",
      "en": "Monotonic stack"
    },
    "summary": {
      "vi": "Tìm phần tử lớn hơn gần nhất, hình chữ nhật lớn nhất trong biểu đồ, đếm đóng góp của từng phần tử làm min/max.",
      "en": "Next greater element, largest rectangle in histogram, contribution of each element as min/max."
    },
    "body": "## Ý tưởng\nDuy trì ngăn xếp chỉ số mà giá trị **giảm dần** (hoặc tăng dần). Khi gặp phần tử mới, bỏ các phần tử \"vô dụng\" ở đỉnh. Mỗi phần tử vào và ra đúng một lần nên tổng $O(n)$.\n\n## Phần tử lớn hơn gần nhất bên phải\n```cpp\nvector<int> nxt(n, -1); stack<int> st;\nfor (int i = 0; i < n; i++) {\n    while (!st.empty() && a[st.top()] < a[i]) { nxt[st.top()] = i; st.pop(); }\n    st.push(i);\n}\n```\n\n## Hình chữ nhật lớn nhất trong biểu đồ\nVới mỗi cột $i$, tìm $L_i$, $R_i$ là cột thấp hơn gần nhất bên trái, bên phải. Diện tích $h_i \\cdot (R_i - L_i - 1)$. Lấy max.\nMở rộng: hình chữ nhật toàn số 1 lớn nhất trong ma trận, coi mỗi hàng là đáy của một biểu đồ.\n\n## Kỹ thuật đóng góp\nTổng min của mọi đoạn con: phần tử $a_i$ là min của $(i - L_i)(R_i - i)$ đoạn (cẩn thận phần tử bằng nhau: một phía dùng $<$, phía kia dùng $\\le$).\n$$\\sum_{l \\le r} \\min(a_l..a_r) = \\sum_i a_i (i - L_i)(R_i - i).$$\n\n## Liên hệ\nHàng đợi hai đầu đơn điệu (sliding window max) là phiên bản có thêm bỏ phần tử cũ ở đầu.",
    "practice": [
      "next-greater",
      "largest-rectangle",
      "sliding-max",
      "sum-subarray-mins"
    ]
  },
  {
    "id": "ternary-search",
    "subject": "cs",
    "group": "techniques",
    "level": 2,
    "title": {
      "vi": "Chặt tam phân và tối ưu hàm lồi",
      "en": "Ternary search and convex optimization"
    },
    "summary": {
      "vi": "Tìm cực trị hàm đơn đỉnh trên số thực và số nguyên, chặt nhị phân trên đạo hàm, chặt lồng nhau.",
      "en": "Finding the extremum of a unimodal function on reals and integers, binary search on slope."
    },
    "body": "## Hàm đơn đỉnh\n$f$ tăng rồi giảm (hoặc giảm rồi tăng) trên $[l, r]$. Chọn $m_1 < m_2$ trong đoạn:\n- Nếu $f(m_1) < f(m_2)$ (tìm max) thì cực đại nằm trong $[m_1, r]$.\n- Ngược lại nằm trong $[l, m_2]$.\n\n```cpp\ndouble l = 0, r = 1e9;\nfor (int it = 0; it < 100; it++) {\n    double m1 = l + (r - l) / 3, m2 = r - (r - l) / 3;\n    if (f(m1) < f(m2)) l = m1; else r = m2;   // tìm max\n}\n```\n\n## Trên số nguyên\nChặt nhị phân trên \"độ dốc\": tìm $x$ nhỏ nhất với $f(x) \\ge f(x+1)$.\n```cpp\nint lo = L, hi = R;\nwhile (lo < hi) { int m = (lo + hi) / 2; if (f(m) < f(m + 1)) lo = m + 1; else hi = m; }\n```\n\n## Lưu ý\n- Hàm phải **ngặt** đơn đỉnh; có đoạn phẳng thì chặt tam phân có thể sai.\n- Hàm lồi hai biến $f(x, y)$: chặt lồng nhau, $g(x) = \\min_y f(x,y)$ vẫn lồi.\n- Có thể dùng **tỉ lệ vàng** để mỗi bước chỉ tính $f$ một lần.\n\n## Ví dụ\nĐiểm trên đường thẳng gần nhất với điểm cho trước, thời gian nhỏ nhất khi đi qua hai môi trường (khúc xạ), chọn tham số tối ưu cho một hàm chi phí lồi."
  },
  {
    "id": "euler-tour-binary-lifting",
    "subject": "cs",
    "group": "structures",
    "level": 2,
    "title": {
      "vi": "Đường đi Euler trên cây và nhảy nhị phân",
      "en": "Euler tour on trees and binary lifting"
    },
    "summary": {
      "vi": "Thời điểm vào/ra DFS để biến cây con thành đoạn, tổ tiên thứ k, LCA bằng nhảy nhị phân, khoảng cách hai đỉnh.",
      "en": "DFS in/out times to turn subtrees into ranges, k-th ancestor, LCA via binary lifting, distances."
    },
    "body": "## Thời điểm vào, ra\n```cpp\nint tin[N], tout[N], timer = 0;\nvoid dfs(int u, int p) {\n    tin[u] = ++timer;\n    for (int v : adj[u]) if (v != p) dfs(v, u);\n    tout[u] = timer;\n}\n```\nCây con của $u$ là đoạn $[tin_u, tout_u]$ trên mảng thứ tự DFS. Kết hợp Fenwick/segment tree để cập nhật, truy vấn tổng cây con trong $O(\\log n)$.\n\n$u$ là tổ tiên của $v$ $\\iff tin_u \\le tin_v \\le tout_u$.\n\n## Nhảy nhị phân\n`up[k][v]` = tổ tiên thứ $2^k$ của $v$. `up[k][v] = up[k-1][ up[k-1][v] ]`.\n```cpp\nint kth(int v, int k) { for (int j = 0; j < LOG; j++) if (k >> j & 1) v = up[j][v]; return v; }\nint lca(int a, int b) {\n    if (dep[a] < dep[b]) swap(a, b);\n    a = kth(a, dep[a] - dep[b]);\n    if (a == b) return a;\n    for (int j = LOG - 1; j >= 0; j--) if (up[j][a] != up[j][b]) a = up[j][a], b = up[j][b];\n    return up[0][a];\n}\n```\nKhoảng cách: $d(a,b) = dep_a + dep_b - 2\\,dep_{\\text{lca}}$.\n\n## Mở rộng\n- Lưu thêm max/min trọng số cạnh trên mỗi bước nhảy để trả lời \"cạnh lớn nhất trên đường đi\".\n- Euler tour độ dài $2n-1$ + sparse table cho LCA $O(1)$ mỗi truy vấn.",
    "practice": [
      "kth-ancestor",
      "lca",
      "subtree-size",
      "tree-diameter"
    ]
  },
  {
    "id": "divide-and-conquer",
    "subject": "cs",
    "group": "paradigms",
    "level": 2,
    "title": {
      "vi": "Chia để trị",
      "en": "Divide and conquer"
    },
    "summary": {
      "vi": "Sắp xếp trộn, đếm nghịch thế, định lý thợ (Master theorem), cặp điểm gần nhất, nhân nhanh Karatsuba.",
      "en": "Merge sort, inversion counting, Master theorem, closest pair and Karatsuba multiplication."
    },
    "body": "## Khuôn mẫu\nChia bài toán thành các bài con nhỏ hơn, giải đệ quy, rồi **ghép** kết quả.\n\n## Định lý thợ\n> $T(n) = aT(n/b) + O(n^d)$:\n> - $d > \\log_b a$: $T = O(n^d)$\n> - $d = \\log_b a$: $T = O(n^d \\log n)$\n> - $d < \\log_b a$: $T = O(n^{\\log_b a})$\n\nMerge sort: $a = b = 2$, $d = 1$, nên $O(n\\log n)$.\n\n## Đếm nghịch thế bằng merge sort\nKhi trộn, nếu lấy phần tử từ nửa phải trước, mọi phần tử còn lại ở nửa trái đều lớn hơn nó:\n```cpp\nlong long sortCount(vector<int>& a, int l, int r) {\n    if (r - l <= 1) return 0;\n    int m = (l + r) / 2;\n    long long c = sortCount(a, l, m) + sortCount(a, m, r);\n    vector<int> t; int i = l, j = m;\n    while (i < m || j < r) {\n        if (j == r || (i < m && a[i] <= a[j])) t.push_back(a[i++]);\n        else { c += m - i; t.push_back(a[j++]); }\n    }\n    copy(t.begin(), t.end(), a.begin() + l);\n    return c;\n}\n```\n\n## Cặp điểm gần nhất\nChia theo hoành độ, $\\delta = \\min(\\delta_L, \\delta_R)$, chỉ xét các điểm trong dải rộng $2\\delta$ sắp theo tung độ, mỗi điểm so với tối đa 7 điểm kế tiếp. Tổng $O(n\\log n)$.\n\n## Karatsuba\nNhân hai số $n$ chữ số bằng 3 phép nhân cỡ $n/2$ thay vì 4: $O(n^{\\log_2 3}) \\approx O(n^{1{,}585})$.",
    "practice": [
      "inversions",
      "closest-pair"
    ]
  },
  {
    "id": "big-integers",
    "subject": "cs",
    "group": "basics",
    "level": 1,
    "title": {
      "vi": "Số nguyên lớn và tràn số",
      "en": "Big integers and overflow"
    },
    "summary": {
      "vi": "Giới hạn int/long long, cách tránh tràn số, cài đặt cộng, trừ, nhân số lớn bằng mảng chữ số.",
      "en": "int/long long limits, avoiding overflow, implementing big-number addition and multiplication."
    },
    "body": "## Giới hạn kiểu dữ liệu\n- `int`: khoảng $\\pm 2{,}1\\cdot10^9$.\n- `long long`: khoảng $\\pm 9{,}2\\cdot10^{18}$.\n- `__int128`: khoảng $\\pm 1{,}7\\cdot10^{38}$ (GCC), không in trực tiếp được.\n\n## Tránh tràn số\n- `a * b` với `a`, `b` kiểu `int` bị tràn **trước** khi gán vào `long long`. Viết `1LL * a * b`.\n- Nhân modulo $10^{18}$: dùng `__int128` hoặc nhân Ấn Độ (cộng dồn từng bit).\n- Cộng nhiều số modulo: lấy mod sau mỗi phép cộng.\n- So sánh $a/b < c/d$ bằng $ad < bc$ để tránh số thực.\n\n## Số lớn bằng mảng chữ số\nLưu các chữ số theo thứ tự **ngược** (hàng đơn vị trước).\n```cpp\nstring add(string a, string b) {\n    reverse(a.begin(), a.end()); reverse(b.begin(), b.end());\n    string r; int carry = 0;\n    for (size_t i = 0; i < max(a.size(), b.size()) || carry; i++) {\n        int s = carry + (i < a.size() ? a[i] - '0' : 0) + (i < b.size() ? b[i] - '0' : 0);\n        r += char('0' + s % 10); carry = s / 10;\n    }\n    reverse(r.begin(), r.end()); return r;\n}\n```\nNhân hai số $n$ chữ số: $O(n^2)$ kiểu nhân tay; dùng cơ số $10^9$ để nhanh hơn 81 lần; số cực lớn dùng FFT.\n\n## Python\nPython có số nguyên không giới hạn, nhưng chậm hơn C++. Với bài số lớn đơn giản, Python thường là lựa chọn nhanh nhất để code.",
    "practice": [
      "big-add"
    ]
  }
];

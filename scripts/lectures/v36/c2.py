from lib import lec

lec('cs', 'montgomery-barrett', 'math-cp', 3, 'Nhân modulo nhanh: Montgomery và Barrett', 'Fast modular multiplication: Montgomery and Barrett',
 'Thay phép chia lấy dư đắt đỏ bằng phép nhân và dịch bit, tăng tốc các vòng lặp modulo nặng như NTT hay Pollard Rho.',
 'Replace costly modulo division with multiplications and shifts to speed up heavy modular loops such as NTT or Pollard rho.', r'''
## Vấn đề
Phép `%` với số chia không phải hằng số biên dịch rất chậm (hàng chục chu kỳ), còn chậm hơn nữa với số 128 bit. Trong NTT, nhân ma trận hay Pollard Rho, đây là nút thắt.

## Rút gọn Barrett
Tính trước $m' = \lfloor 2^{64} / n \rfloor$. Khi đó $q = \lfloor a \cdot m' / 2^{64} \rfloor$ xấp xỉ $\lfloor a / n \rfloor$ (sai tối đa 1), và $a \bmod n = a - q n$ (trừ thêm $n$ nếu còn $\ge n$).

```cpp
struct Barrett {
    unsigned long long n, im;
    Barrett(unsigned long long n) : n(n), im((unsigned long long)(-1) / n + 1) {}
    unsigned long long reduce(unsigned long long a) const {      // a < n^2, n < 2^32
        unsigned long long q = (unsigned long long)(((__uint128_t)a * im) >> 64);
        unsigned long long r = a - q * n;
        return r >= n ? r + n : r;   // r có thể "âm" do tràn unsigned
    }
};
```

## Nhân Montgomery
Chọn $R = 2^{32}$ (hoặc $2^{64}$) với $\gcd(R, n) = 1$ ($n$ lẻ). Biểu diễn số $a$ dưới dạng $\bar a = aR \bmod n$.
- Hàm **REDC**$(T) = T R^{-1} \bmod n$ chỉ dùng nhân, cộng và dịch bit.
- Tích: $\text{REDC}(\bar a \cdot \bar b) = \overline{ab}$.

> Chuyển sang dạng Montgomery một lần ở đầu, làm mọi phép nhân trong dạng đó, chỉ chuyển về ở cuối.

```cpp
struct Mont {                     // n lẻ, n < 2^31
    uint32_t n, nInv, r2;         // nInv = -n^{-1} mod 2^32
    Mont(uint32_t n) : n(n) {
        nInv = 1; for (int i = 0; i < 5; i++) nInv *= 2 - n * nInv;   // Newton
        nInv = -nInv; r2 = (uint64_t)(-(uint64_t)n) % n;           // 2^64 mod n
    }
    uint32_t reduce(uint64_t t) const {
        uint32_t m = (uint32_t)t * nInv;
        uint32_t r = (t + (uint64_t)m * n) >> 32;
        return r >= n ? r - n : r;
    }
    uint32_t to(uint32_t a) const { return reduce((uint64_t)a * r2); }
    uint32_t mul(uint32_t a, uint32_t b) const { return reduce((uint64_t)a * b); }
    uint32_t from(uint32_t a) const { return reduce(a); }
};
```

## Khi nào nên dùng
- Modulo là **biến** (đọc từ input) và vòng lặp có hàng trăm triệu phép nhân.
- Pollard Rho với $n$ tới $10^{18}$: Montgomery 64 bit nhanh hơn `__int128 %` khoảng 2–4 lần.
- Nếu modulo là hằng số `constexpr`, trình biên dịch đã tự tối ưu thành phép nhân, không cần cài tay.
''', [
 ('Vì sao phép % với số chia là biến lại chậm?', ['Vì phải gọi hàm', 'Vì phép chia phần cứng tốn nhiều chu kỳ', 'Vì dùng bộ nhớ', 'Không chậm'], 1, 'Phép chia chậm hơn phép nhân nhiều lần.'),
 ('Nhân Montgomery yêu cầu điều kiện gì với n?', ['n chẵn', 'n lẻ (gcd(R, n) = 1 với R lũy thừa 2)', 'n nguyên tố', 'n < 1000'], 1, 'Cần nghịch đảo của n modulo R.'),
 ('Barrett thay phép chia bằng?', ['Phép trừ lặp', 'Nhân với nghịch đảo xấp xỉ rồi dịch bit', 'Tra bảng', 'Đệ quy'], 1, 'q ≈ a · ⌊2⁶⁴/n⌋ / 2⁶⁴.'),
 ('Khi modulo là hằng số biên dịch (constexpr), có cần cài Montgomery?', ['Luôn cần', 'Thường không, trình biên dịch tự tối ưu', 'Bắt buộc với NTT', 'Chỉ khi modulo chẵn'], 1, 'Compiler đã đổi phép chia hằng thành phép nhân.'),
 ('Trong dạng Montgomery, số a được lưu là?', ['a', 'a·R mod n', 'a/R', 'a²'], 1, 'ā = aR mod n.'),
])

lec('cs', 'hungarian-assignment', 'graphs', 3, 'Bài toán phân công: Hungarian và Hopcroft–Karp', 'Assignment: Hungarian algorithm and Hopcroft–Karp',
 'Ghép cặp hai phía có trọng số nhỏ nhất trong O(n³) và ghép cặp cực đại không trọng số trong O(E√V).',
 'Minimum-weight bipartite matching in O(n³) and maximum unweighted matching in O(E√V).', r'''
## Hopcroft–Karp: ghép cặp cực đại nhanh
Thuật toán Kuhn tìm từng đường tăng một lần, $O(VE)$. Hopcroft–Karp mỗi pha:
1. BFS từ mọi đỉnh trái chưa ghép, tính tầng (khoảng cách).
2. DFS tìm **tập tối đa các đường tăng ngắn nhất rời nhau** theo đúng tầng.

> Chỉ có $O(\sqrt{V})$ pha, nên tổng $O(E\sqrt{V})$. Với $V = 10^5$, $E = 2 \cdot 10^5$ chạy rất nhanh.

```cpp
// L đỉnh trái 0..n-1, R đỉnh phải 0..m-1, g[u] = danh sách đỉnh phải kề u
vector<int> dist, mL, mR;
bool bfs() {
    queue<int> q; dist.assign(n, -1);
    for (int u = 0; u < n; u++) if (mL[u] < 0) dist[u] = 0, q.push(u);
    bool found = false;
    while (!q.empty()) { int u = q.front(); q.pop();
        for (int v : g[u]) { int w = mR[v];
            if (w < 0) found = true;
            else if (dist[w] < 0) dist[w] = dist[u] + 1, q.push(w); } }
    return found;
}
bool dfs(int u) {
    for (int v : g[u]) { int w = mR[v];
        if (w < 0 || (dist[w] == dist[u] + 1 && dfs(w))) { mL[u] = v; mR[v] = u; return true; } }
    dist[u] = -1; return false;
}
int maxMatching() { mL.assign(n, -1); mR.assign(m, -1); int res = 0;
    while (bfs()) for (int u = 0; u < n; u++) if (mL[u] < 0 && dfs(u)) res++;
    return res; }
```

## Bài toán phân công (Assignment)
Có $n$ người, $n$ việc, chi phí $c_{ij}$. Chọn hoán vị $p$ để $\sum c_{i, p_i}$ nhỏ nhất.

**Thuật toán Hungarian** duy trì thế vị $u_i, v_j$ với $u_i + v_j \le c_{ij}$ (bài toán đối ngẫu). Các cạnh "chặt" ($u_i + v_j = c_{ij}$) tạo đồ thị con; tìm đường tăng trong đó, nếu không có thì điều chỉnh thế vị bằng lượng $\delta$ nhỏ nhất để thêm cạnh chặt mới. Độ phức tạp $O(n^3)$.

```cpp
// a: ma trận (n+1) x (m+1) đánh số từ 1, n <= m. Trả về chi phí nhỏ nhất.
vector<long long> u(n + 1), v(m + 1); vector<int> p(m + 1), way(m + 1);
for (int i = 1; i <= n; i++) {
    p[0] = i; int j0 = 0; vector<long long> minv(m + 1, INF); vector<char> used(m + 1, 0);
    do { used[j0] = 1; int i0 = p[j0], j1 = 0; long long delta = INF;
        for (int j = 1; j <= m; j++) if (!used[j]) {
            long long cur = a[i0][j] - u[i0] - v[j];
            if (cur < minv[j]) minv[j] = cur, way[j] = j0;
            if (minv[j] < delta) delta = minv[j], j1 = j; }
        for (int j = 0; j <= m; j++)
            if (used[j]) u[p[j]] += delta, v[j] -= delta; else minv[j] -= delta;
        j0 = j1; } while (p[j0] != 0);
    do { int j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
}
long long cost = -v[0];
```

## So sánh
| Thuật toán | Bài toán | Độ phức tạp |
| Kuhn | Ghép cực đại | $O(VE)$ |
| Hopcroft–Karp | Ghép cực đại | $O(E\sqrt V)$ |
| Hungarian | Ghép hoàn hảo chi phí nhỏ nhất | $O(n^3)$ |
| Min-cost flow | Tổng quát hơn | chậm hơn |
''', [
 ('Độ phức tạp của Hopcroft–Karp là?', ['O(VE)', 'O(E√V)', 'O(V³)', 'O(E log V)'], 1, 'O(√V) pha, mỗi pha O(E).'),
 ('Hungarian giải bài toán nào?', ['Ghép cặp cực đại không trọng số', 'Phân công chi phí nhỏ nhất', 'Luồng cực đại', 'Cây khung'], 1, 'Assignment problem.'),
 ('Trong Hungarian, thế vị u, v luôn thỏa?', ['u_i + v_j ≥ c_ij', 'u_i + v_j ≤ c_ij', 'u_i = v_j', 'u_i · v_j = c_ij'], 1, 'Điều kiện khả thi của bài đối ngẫu.'),
 ('Mỗi pha của Hopcroft–Karp tìm gì?', ['Một đường tăng bất kỳ', 'Tập tối đa đường tăng ngắn nhất rời nhau', 'Chu trình âm', 'Lát cắt nhỏ nhất'], 1, 'BFS phân tầng rồi DFS.'),
 ('Độ phức tạp của Hungarian cho ma trận n × n là?', ['O(n²)', 'O(n³)', 'O(n⁴)', 'O(2ⁿ)'], 1, 'Bản cài với minv là O(n³).'),
])

lec('cs', 'gomory-hu', 'graphs', 3, 'Cây Gomory–Hu (lát cắt nhỏ nhất mọi cặp)', 'Gomory–Hu tree (all-pairs min cut)',
 'Chỉ với n − 1 lần chạy luồng cực đại, dựng cây có trọng số trả lời lát cắt nhỏ nhất giữa mọi cặp đỉnh.',
 'With n − 1 max-flow runs build a weighted tree that answers the min cut between every pair of vertices.', r'''
## Bài toán
Cho đồ thị vô hướng có trọng số. Hỏi nhiều lần: lát cắt nhỏ nhất giữa $s$ và $t$ là bao nhiêu? Chạy luồng cho mọi cặp tốn $O(n^2)$ lần luồng.

> **Định lý Gomory–Hu.** Tồn tại một cây $T$ trên cùng tập đỉnh sao cho với mọi $s, t$: min-cut$(s, t)$ bằng **trọng số cạnh nhỏ nhất** trên đường đi từ $s$ tới $t$ trong $T$. Cây này dựng được bằng $n - 1$ lần luồng cực đại.

## Thuật toán Gusfield (đơn giản)
Khởi tạo $p[i] = 0$ với mọi $i \ge 1$.
Với $i = 1 \dots n-1$:
1. Chạy luồng cực đại giữa $i$ và $p[i]$ trên **đồ thị gốc**, được giá trị $f$ và tập $S$ (phía của $i$ trong lát cắt).
2. Thêm cạnh $(i, p[i])$ trọng số $f$ vào cây.
3. Với mọi $j > i$ mà $p[j] = p[i]$ và $j \in S$: đặt $p[j] = i$.

```cpp
vector<int> par(n, 0); vector<array<long long,3>> tree;
for (int i = 1; i < n; i++) {
    Dinic D(n); for (auto [u, v, w] : edges) D.addUndirected(u, v, w);
    long long f = D.maxflow(i, par[i]);
    vector<bool> side = D.reachableFromSource();     // BFS trên đồ thị dư
    tree.push_back({i, par[i], f});
    for (int j = i + 1; j < n; j++) if (side[j] && par[j] == par[i]) par[j] = i;
}
```

## Truy vấn
- Min-cut$(s, t)$: cạnh nhỏ nhất trên đường đi trong cây, dùng LCA + bảng thưa, hoặc tính sẵn cho mọi cặp bằng DFS $O(n^2)$.
- Tổng min-cut của mọi cặp: sắp xếp cạnh cây giảm dần, gộp DSU (giống Kruskal), mỗi cạnh trọng số $w$ nối hai tập kích thước $a, b$ đóng góp $w \cdot a \cdot b$.

## Ghi chú
- Chỉ áp dụng cho **đồ thị vô hướng**.
- Mỗi lần luồng dùng Dinic; với $n \le 500$, $m \le 1500$ chạy tốt.
- Bài mẫu: CF 343E "Pumping Stations" (dùng cây Gomory–Hu rồi tham lam).
''', [
 ('Cây Gomory–Hu cần bao nhiêu lần chạy luồng cực đại?', ['n²', 'n − 1', 'log n', 'm'], 1, 'Mỗi đỉnh trừ gốc một lần.'),
 ('Min-cut giữa s và t được đọc từ cây như thế nào?', ['Tổng trọng số trên đường đi', 'Trọng số cạnh nhỏ nhất trên đường đi', 'Trọng số lớn nhất', 'Số cạnh trên đường đi'], 1, 'Cạnh yếu nhất trên đường quyết định.'),
 ('Cây Gomory–Hu áp dụng cho loại đồ thị nào?', ['Có hướng', 'Vô hướng', 'DAG', 'Chỉ cây'], 1, 'Định lý chỉ đúng với đồ thị vô hướng.'),
 ('Tính tổng min-cut mọi cặp từ cây Gomory–Hu bằng kỹ thuật nào?', ['Sắp cạnh giảm dần rồi gộp DSU', 'Floyd', 'Sắp xếp tô-pô', 'Chặt nhị phân'], 0, 'Giống Kruskal, mỗi cạnh đóng góp w·a·b.'),
 ('Trong thuật toán Gusfield, các luồng được chạy trên đồ thị nào?', ['Đồ thị đã co', 'Đồ thị gốc', 'Cây hiện tại', 'Đồ thị đối ngẫu'], 1, 'Gusfield không cần co đỉnh.'),
])

lec('cs', 'kd-tree', 'geometry', 3, 'Cây K-D (K-D Tree)', 'K-D tree',
 'Chia không gian theo trục xen kẽ để tìm điểm gần nhất và truy vấn hình chữ nhật trên điểm nhiều chiều.',
 'Split space along alternating axes for nearest-neighbour and rectangle queries on multi-dimensional points.', r'''
## Cấu trúc
Cây K-D lưu $n$ điểm $k$ chiều. Tại nút độ sâu $d$, chọn trục $d \bmod k$ (hoặc trục có độ trải rộng lớn nhất), lấy **trung vị** theo trục đó làm nút, các điểm nhỏ hơn sang trái, lớn hơn sang phải. Dựng trong $O(n \log n)$ với `nth_element`.

Mỗi nút lưu thêm hình hộp bao (min/max từng trục) của cây con để cắt nhánh.

```cpp
struct P { int x[2]; };
int K = 2; vector<P> pts; struct Node { int l, r, mn[2], mx[2]; }; vector<Node> t;
int build(int lo, int hi, int d) {              // [lo, hi)
    if (lo >= hi) return -1;
    int mid = (lo + hi) / 2;
    nth_element(pts.begin() + lo, pts.begin() + mid, pts.begin() + hi,
        [&](const P& a, const P& b) { return a.x[d] < b.x[d]; });
    int id = mid; t[id].l = build(lo, mid, d ^ 1); t[id].r = build(mid + 1, hi, d ^ 1);
    for (int a = 0; a < 2; a++) {
        t[id].mn[a] = t[id].mx[a] = pts[id].x[a];
        for (int c : {t[id].l, t[id].r}) if (c >= 0)
            t[id].mn[a] = min(t[id].mn[a], t[c].mn[a]), t[id].mx[a] = max(t[id].mx[a], t[c].mx[a]);
    }
    return id;
}
```

## Truy vấn hình chữ nhật
Đếm (hoặc tính tổng) các điểm trong hình chữ nhật $[x_1, x_2] \times [y_1, y_2]$:
- Hộp bao nằm hẳn ngoài → bỏ qua; nằm hẳn trong → lấy giá trị tổng đã lưu.
- Ngược lại xét điểm tại nút và đệ quy hai con.

> Trong 2 chiều, một truy vấn hình chữ nhật thăm $O(\sqrt{n})$ nút; tổng quát $O(n^{1 - 1/k})$.

## Điểm gần nhất
Đi xuống nhánh chứa điểm hỏi trước, cập nhật khoảng cách tốt nhất; chỉ đi nhánh còn lại nếu khoảng cách từ điểm hỏi tới hộp bao của nhánh đó nhỏ hơn kết quả hiện tại. Trung bình rất nhanh với dữ liệu ngẫu nhiên, nhưng trường hợp xấu có thể $O(n)$.

## Thêm điểm động
Thêm vào lá rồi **dựng lại** cây con khi mất cân bằng (scapegoat), hoặc gom $\sqrt{n}$ điểm mới rồi dựng lại cả cây.

## Khi nào dùng
Truy vấn hình chữ nhật trực tuyến, điểm gần nhất, hoặc bài 2D có cập nhật mà CDQ/BIT 2D khó áp dụng. Với truy vấn offline, thường có cách nhanh hơn (quét + BIT).
''', [
 ('Cây K-D chia điểm tại mỗi nút theo?', ['Giá trị trung bình', 'Trung vị theo một trục', 'Điểm đầu tiên', 'Ngẫu nhiên'], 1, 'Trung vị giữ cây cân bằng.'),
 ('Truy vấn hình chữ nhật trên cây K-D 2 chiều tốn khoảng?', ['O(log n)', 'O(√n)', 'O(n)', 'O(1)'], 1, 'O(n^{1−1/k}) với k = 2.'),
 ('Hàm C++ nào giúp dựng cây K-D trong O(n log n)?', ['sort', 'nth_element', 'lower_bound', 'unique'], 1, 'Tìm trung vị trong O(n) trung bình.'),
 ('Khi tìm điểm gần nhất, khi nào bỏ qua một nhánh?', ['Khi nhánh rỗng', 'Khi khoảng cách tới hộp bao của nhánh ≥ kết quả hiện tại', 'Luôn bỏ nhánh phải', 'Không bao giờ'], 1, 'Không thể có điểm tốt hơn trong nhánh đó.'),
 ('Để thêm điểm động mà cây không lệch, thường làm gì?', ['Không làm gì', 'Dựng lại cây con mất cân bằng', 'Xoay cây như AVL', 'Dùng hash'], 1, 'Kỹ thuật scapegoat hoặc dựng lại định kỳ.'),
])

lec('cs', 'tree-isomorphism-advanced', 'structures', 3, 'Cây nâng cao: băm cây, đẳng cấu, mã Prüfer', 'Advanced trees: hashing, isomorphism, Prüfer codes',
 'Kiểm tra hai cây có cùng hình dạng, đếm cây gắn nhãn bằng mã Prüfer và định lý ma trận cây Kirchhoff.',
 'Check whether two trees have the same shape, count labelled trees with Prüfer codes and Kirchhoff’s matrix-tree theorem.', r'''
## Đẳng cấu cây có gốc: thuật toán AHU
Gán cho mỗi đỉnh một **mã** phụ thuộc vào tập mã của các con: sắp xếp mã các con, rồi ánh xạ dãy đó sang một số nguyên mới bằng `map<vector<int>, int>`. Hai cây có gốc đẳng cấu khi và chỉ khi mã gốc bằng nhau. Độ phức tạp $O(n \log n)$.

```cpp
map<vector<int>, int> id;
int encode(int v, int p) {
    vector<int> ch;
    for (int u : g[v]) if (u != p) ch.push_back(encode(u, v));
    sort(ch.begin(), ch.end());
    auto it = id.find(ch); if (it != id.end()) return it->second;
    int k = id.size(); id[ch] = k; return k;
}
```

**Cây không gốc**: tìm trọng tâm (tối đa 2 trọng tâm), lấy mã tại trọng tâm làm đại diện.

## Băm cây
Thay `map` bằng hàm băm, ví dụ $h(v) = 1 + \sum_{c} f(h(c))$ với $f$ là một hàm trộn ngẫu nhiên (như `splitmix64`). Dùng để đếm các cây con khác nhau hoặc so sánh nhanh nhiều cây.

## Mã Prüfer
Mỗi cây gắn nhãn $n$ đỉnh tương ứng **một-một** với một dãy $n - 2$ số trong $[1, n]$:
1. Lặp $n - 2$ lần: xoá lá có nhãn nhỏ nhất, ghi lại nhãn của đỉnh kề với nó.
2. Đỉnh có bậc $d$ xuất hiện đúng $d - 1$ lần trong dãy.

> **Định lý Cayley.** Số cây gắn nhãn trên $n$ đỉnh là $n^{n-2}$. Số cây mà đỉnh $i$ có bậc $d_i$ là $\dfrac{(n-2)!}{\prod (d_i - 1)!}$.

## Định lý ma trận cây (Kirchhoff)
Số cây khung của đồ thị $G$ bằng **định thức** của ma trận Laplace $L = D - A$ sau khi xoá một hàng và một cột bất kỳ. Tính bằng khử Gauss (theo modulo) trong $O(n^3)$.
- Với $K_n$ cho $n^{n-2}$, khớp với Cayley.
- Mở rộng cho đồ thị có hướng (đếm cây khung có gốc) và có trọng số (tổng tích trọng số).

## Ứng dụng
- Đếm số cây con không đẳng cấu, so sánh cấu trúc phân tử hay cây cú pháp.
- Bài đếm cây có ràng buộc bậc: dùng công thức Prüfer.
- Đếm số cây khung theo modulo: Kirchhoff + Gauss.
''', [
 ('Thuật toán AHU kiểm tra điều gì?', ['Cây có cân bằng không', 'Hai cây có gốc có đẳng cấu không', 'Đường kính cây', 'LCA'], 1, 'Gán mã theo tập mã của con.'),
 ('Số cây gắn nhãn trên n đỉnh (định lý Cayley) là?', ['n!', 'n^{n−2}', '2ⁿ', 'Catalan(n)'], 1, 'Qua song ánh với mã Prüfer.'),
 ('Mã Prüfer của cây n đỉnh có độ dài?', ['n', 'n − 1', 'n − 2', '2n'], 2, 'Xoá n − 2 lá.'),
 ('Đỉnh có bậc d xuất hiện bao nhiêu lần trong mã Prüfer?', ['d', 'd − 1', 'd + 1', '1'], 1, 'Mỗi lần xoá một lá kề nó, trừ lần cuối.'),
 ('Định lý ma trận cây tính số cây khung bằng?', ['Hạng ma trận kề', 'Định thức ma trận Laplace bỏ một hàng một cột', 'Trị riêng lớn nhất', 'Tổng bậc'], 1, 'L = D − A.'),
])

lec('cs', 'exchange-argument', 'paradigms', 2, 'Lập luận hoán đổi và chứng minh tham lam', 'Exchange arguments and proving greedy algorithms',
 'Cách chứng minh một thứ tự sắp xếp là tối ưu bằng cách so sánh hai phần tử kề nhau, kèm các bài lập lịch kinh điển.',
 'How to prove a sorting order is optimal by comparing adjacent elements, with classic scheduling problems.', r'''
## Ý tưởng
Giả sử lời giải tối ưu có hai phần tử kề nhau $a, b$ theo thứ tự "sai". Nếu đổi chỗ chúng không làm kết quả tệ đi, thì luôn có lời giải tối ưu theo thứ tự "đúng". Lặp lại (như bubble sort) để đưa toàn bộ về thứ tự đó.

> **Công thức.** Tìm điều kiện "$a$ đứng trước $b$ tốt hơn" chỉ phụ thuộc vào $a$ và $b$, kiểm tra nó là **thứ tự toàn phần** (bắc cầu), rồi sắp xếp theo điều kiện đó.

## Ví dụ 1: giảm tổng thời gian chờ
Có $n$ việc, việc $i$ cần $t_i$ phút và có trọng số $w_i$. Thời điểm hoàn thành $C_i$. Tối thiểu $\sum w_i C_i$.
Xét $a$ rồi $b$ đứng kề nhau, so với $b$ rồi $a$: chỉ hai số hạng thay đổi.
- $a$ trước: $w_a t_a + w_b (t_a + t_b)$.
- $b$ trước: $w_b t_b + w_a (t_a + t_b)$.

$a$ trước tốt hơn khi $w_b t_a < w_a t_b$, tức $\dfrac{t_a}{w_a} < \dfrac{t_b}{w_b}$ (quy tắc Smith).

```cpp
sort(jobs.begin(), jobs.end(), [](const Job& a, const Job& b) {
    return (long long)a.t * b.w < (long long)b.t * a.w;   // tránh chia số thực
});
```

## Ví dụ 2: ghép xâu cho số lớn nhất
Ghép các số thành một số lớn nhất: $a$ trước $b$ khi `a + b > b + a` (so sánh xâu). Cần chứng minh quan hệ này bắc cầu.

## Ví dụ 3: hạn chót và lợi nhuận
Mỗi việc dài 1 đơn vị, có hạn chót $d_i$ và lợi nhuận $p_i$. Chọn tập việc làm kịp hạn để tổng lợi nhuận lớn nhất: duyệt theo hạn chót tăng dần, dùng min-heap giữ các việc đã chọn; nếu số việc vượt hạn chót hiện tại thì bỏ việc lợi nhuận nhỏ nhất.

## Ví dụ 4: Johnson cho 2 máy
Mỗi việc làm trên máy A rồi máy B. Việc có $a_i < b_i$ làm trước, sắp $a$ tăng dần; các việc còn lại làm sau, sắp $b$ giảm dần.

## Cảnh báo
- Bộ so sánh phải là **strict weak ordering**, nếu không `sort` có thể lỗi.
- Dùng nhân chéo số nguyên thay cho chia số thực để tránh sai số.
- Khi tham lam sai, thử phản ví dụ nhỏ bằng duyệt trâu (stress test).
''', [
 ('Lập luận hoán đổi so sánh điều gì?', ['Hai phần tử bất kỳ', 'Hai phần tử kề nhau trong lời giải', 'Phần tử đầu và cuối', 'Mọi hoán vị'], 1, 'Đổi chỗ hai phần tử kề nhau chỉ thay đổi ít số hạng.'),
 ('Quy tắc Smith để tối thiểu Σ w_i C_i là sắp xếp theo?', ['t tăng dần', 'w giảm dần', 't/w tăng dần', 't·w tăng dần'], 2, 'Từ điều kiện w_b t_a < w_a t_b.'),
 ('Ghép các số thành số lớn nhất: a đứng trước b khi?', ['a > b', 'a + b > b + a (ghép xâu)', 'len(a) > len(b)', 'a < b'], 1, 'So sánh hai cách ghép.'),
 ('Vì sao nên dùng nhân chéo thay vì so sánh t_a/w_a < t_b/w_b?', ['Nhanh hơn', 'Tránh sai số số thực', 'Bắt buộc', 'Để code ngắn'], 1, 'Phép chia số thực có thể làm sai thứ tự.'),
 ('Bộ so sánh cho std::sort phải thỏa?', ['Strict weak ordering', 'Đối xứng', 'Trả về số nguyên', 'Phản xạ'], 0, 'Nếu không, sort có hành vi không xác định.'),
])

lec('cs', 'amortized-analysis', 'basics', 2, 'Phân tích khấu hao và phương pháp thế năng', 'Amortised analysis and the potential method',
 'Vì sao vector::push_back, ngăn xếp đơn điệu hay DSU nhanh dù có thao tác tốn kém: phương pháp tổng, ngân hàng và thế năng.',
 'Why vector::push_back, monotonic stacks or DSU are fast despite occasional costly steps: aggregate, banker and potential methods.', r'''
## Vấn đề
Một số thao tác thỉnh thoảng rất đắt, nhưng **trung bình trên cả dãy** lại rẻ. Phân tích khấu hao đo chi phí trung bình trong trường hợp xấu nhất của cả dãy thao tác (không phải trung bình xác suất).

## Phương pháp tổng
Tính tổng chi phí của $n$ thao tác rồi chia cho $n$.
- **Ngăn xếp đơn điệu**: mỗi phần tử được đẩy vào một lần và lấy ra tối đa một lần, tổng $O(n)$ dù có vòng `while` bên trong.
- **Hai con trỏ**: mỗi con trỏ chỉ tiến, tổng $O(n)$.

## Phương pháp ngân hàng
Mỗi thao tác rẻ "gửi tiết kiệm" vài đồng để trả cho thao tác đắt sau này.
- `vector::push_back` nhân đôi dung lượng khi đầy. Mỗi lần thêm trả 3 đồng: 1 cho chính nó, 2 gửi lại để chép phần tử khi mở rộng. Vì vậy mỗi thao tác $O(1)$ khấu hao.

## Phương pháp thế năng
Định nghĩa hàm thế năng $\Phi \ge 0$ của cấu trúc, $\Phi_0 = 0$. Chi phí khấu hao $\hat c_i = c_i + \Phi_i - \Phi_{i-1}$.

> $\sum c_i = \sum \hat c_i - \Phi_n + \Phi_0 \le \sum \hat c_i$. Nếu mỗi $\hat c_i = O(1)$ thì tổng thực tế $O(n)$.

Ví dụ **bộ đếm nhị phân** (tăng 1): chọn $\Phi$ = số bit 1. Một lần tăng làm $t$ bit 1 thành 0 và một bit 0 thành 1: $c = t + 1$, $\Delta\Phi = 1 - t$, nên $\hat c = 2$.

## Ví dụ trong lập trình thi đấu
| Cấu trúc | Khấu hao |
| vector, deque mở rộng | $O(1)$ |
| Ngăn xếp/deque đơn điệu | $O(1)$ mỗi phần tử |
| DSU nén đường + hợp theo hạng | $O(\alpha(n))$ |
| Splay tree | $O(\log n)$ (thế năng $\sum \log$ kích thước) |
| Gộp nhỏ vào lớn | $O(\log n)$ mỗi phần tử |
| KMP (hàm tiền tố) | $O(n)$ tổng |

## Cẩn thận
- Khấu hao không bảo đảm từng thao tác nhanh: không dùng được khi cần **rollback** (ví dụ DSU nén đường không hoàn tác được) hoặc cấu trúc **bền vững** (persistent), vì thao tác đắt có thể bị lặp lại nhiều lần.
''', [
 ('Phân tích khấu hao đo điều gì?', ['Chi phí trung bình theo xác suất', 'Chi phí trung bình trong trường hợp xấu nhất của cả dãy thao tác', 'Chi phí thao tác chậm nhất', 'Bộ nhớ'], 1, 'Không dựa vào xác suất.'),
 ('vector::push_back có chi phí khấu hao?', ['O(1)', 'O(log n)', 'O(n)', 'O(√n)'], 0, 'Nhân đôi dung lượng.'),
 ('Trong ngăn xếp đơn điệu, vì sao tổng chi phí là O(n)?', ['Vòng while chạy tối đa 1 lần', 'Mỗi phần tử được đẩy vào và lấy ra tối đa một lần', 'Dùng mảng tĩnh', 'Do sắp xếp trước'], 1, 'Phương pháp tổng.'),
 ('Hàm thế năng phù hợp cho bộ đếm nhị phân là?', ['Số bit 0', 'Số bit 1', 'Giá trị số', 'Độ dài'], 1, 'Chi phí khấu hao mỗi lần tăng là 2.'),
 ('Vì sao khấu hao không dùng được với cấu trúc có rollback?', ['Vì chậm', 'Thao tác đắt có thể bị lặp lại nhiều lần', 'Vì tốn bộ nhớ', 'Vì sai kết quả'], 1, 'Hoàn tác làm mất "tiền tiết kiệm".'),
])

lec('cs', 'polygon-geometry', 'geometry', 2, 'Đa giác: diện tích, định lý Pick, cắt đa giác', 'Polygons: area, Pick’s theorem and clipping',
 'Công thức dây giày, kiểm tra điểm trong đa giác, định lý Pick cho điểm nguyên và cắt đa giác Sutherland–Hodgman.',
 'Shoelace formula, point-in-polygon tests, Pick’s theorem for lattice points and Sutherland–Hodgman clipping.', r'''
## Diện tích: công thức dây giày
Đa giác đỉnh $(x_0, y_0), \dots, (x_{n-1}, y_{n-1})$ theo thứ tự:
$$2S = \left|\sum_{i} (x_i y_{i+1} - x_{i+1} y_i)\right|.$$
Dấu của tổng (trước khi lấy trị tuyệt đối) cho biết chiều: dương là ngược chiều kim đồng hồ.

```cpp
long long area2(const vector<pair<long long,long long>>& p) {
    long long s = 0; int n = p.size();
    for (int i = 0; i < n; i++) { auto [x1, y1] = p[i]; auto [x2, y2] = p[(i + 1) % n]; s += x1 * y2 - x2 * y1; }
    return llabs(s);                      // = 2 * diện tích
}
```

## Định lý Pick
Với đa giác có các đỉnh nguyên (không tự cắt):
$$S = I + \frac{B}{2} - 1,$$
trong đó $I$ là số điểm nguyên **bên trong**, $B$ là số điểm nguyên **trên biên**. Số điểm nguyên trên cạnh nối hai đỉnh $(x_1, y_1)$, $(x_2, y_2)$ (không tính đầu mút sau) là $\gcd(|x_2 - x_1|, |y_2 - y_1|)$.

> Suy ra $I = \dfrac{2S - B + 2}{2}$: đếm điểm nguyên bên trong mà không cần duyệt.

## Điểm trong đa giác
- **Ray casting**: bắn tia ngang sang phải, đếm số cạnh cắt qua; lẻ là bên trong. Cẩn thận điểm nằm trên cạnh và tia đi qua đỉnh (quy ước nửa mở $y_1 \le y < y_2$).
- Đa giác **lồi**: chặt nhị phân theo góc từ đỉnh $0$, $O(\log n)$ mỗi truy vấn.

## Cắt đa giác (Sutherland–Hodgman)
Cắt đa giác bởi một nửa mặt phẳng: duyệt từng cạnh $P \to Q$:
- $P$ trong, $Q$ trong: thêm $Q$.
- $P$ trong, $Q$ ngoài: thêm giao điểm.
- $P$ ngoài, $Q$ trong: thêm giao điểm rồi $Q$.
- Cả hai ngoài: không thêm.

Cắt lần lượt bởi mọi cạnh của một đa giác lồi để được **giao của đa giác với đa giác lồi** trong $O(nm)$. Với giao của nhiều nửa mặt phẳng dùng thuật toán $O(n \log n)$ ở bài "Half-plane intersection".

## Bài tập gợi ý
- Đếm điểm nguyên trong tam giác có đỉnh nguyên (Pick).
- Diện tích phần chung của hai đa giác lồi.
''', [
 ('Công thức dây giày tính gì?', ['Chu vi', 'Hai lần diện tích (có dấu)', 'Số điểm nguyên', 'Trọng tâm'], 1, 'Σ (x_i y_{i+1} − x_{i+1} y_i).'),
 ('Định lý Pick: S = ?', ['I + B − 1', 'I + B/2 − 1', 'I/2 + B', 'I + B/2 + 1'], 1, 'I điểm trong, B điểm biên.'),
 ('Số điểm nguyên trên đoạn từ (0,0) tới (6,4), không tính một đầu mút, là?', ['2', '4', '6', '10'], 0, 'gcd(6, 4) = 2.'),
 ('Ray casting kết luận điểm nằm trong khi số lần cắt là?', ['Chẵn', 'Lẻ', 'Bằng 0', 'Bằng số cạnh'], 1, 'Mỗi lần cắt đổi trong/ngoài.'),
 ('Sutherland–Hodgman cắt đa giác bởi?', ['Một đường tròn', 'Lần lượt từng nửa mặt phẳng', 'Một đa giác lõm bất kỳ', 'Một điểm'], 1, 'Mỗi cạnh của đa giác lồi cắt một lần.'),
])

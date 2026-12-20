from lib import lec

lec('cs', 'expected-value-dp', 'math-cp', 2, 'Kỳ vọng (Expected Value) và DP xác suất', 'Expected value and probability DP',
 'Tính chất tuyến tính của kỳ vọng, kỳ vọng số bước, DP ngược trên trạng thái và xích Markov hấp thụ.',
 'Linearity of expectation, expected number of steps, backward DP over states and absorbing Markov chains.', r'''
## Kỳ vọng là gì
Biến ngẫu nhiên $X$ nhận giá trị $x_i$ với xác suất $p_i$. Kỳ vọng $E[X] = \sum_i p_i x_i$ là "giá trị trung bình nếu lặp thí nghiệm rất nhiều lần".

> **Tuyến tính của kỳ vọng.** $E[X + Y] = E[X] + E[Y]$ với **mọi** $X, Y$, kể cả khi chúng phụ thuộc nhau. Đây là công cụ mạnh nhất của chủ đề này.

## Kỹ thuật biến chỉ thị
Muốn tính kỳ vọng của một số lượng, hãy viết nó thành tổng các biến chỉ thị $I_k \in \{0, 1\}$, khi đó $E[\sum I_k] = \sum P(I_k = 1)$.
- Hoán vị ngẫu nhiên $n$ phần tử có bao nhiêu điểm bất động? $I_k = [\,p_k = k\,]$, $P = 1/n$, nên kỳ vọng là $n \cdot 1/n = 1$.
- Số cặp nghịch thế kỳ vọng: mỗi cặp $(i, j)$ là nghịch thế với xác suất $1/2$, nên kết quả là $\binom{n}{2}/2$.

## Kỳ vọng số bước: DP ngược
Gọi $E_s$ là số bước kỳ vọng để từ trạng thái $s$ về đích. Nếu từ $s$ đi sang $t$ với xác suất $p_{s,t}$:
$$E_s = 1 + \sum_t p_{s,t} E_t, \qquad E_{\text{đích}} = 0.$$
Nếu đồ thị trạng thái không có chu trình, tính theo thứ tự ngược tô-pô. Ví dụ "gieo xúc xắc đến khi đủ 6 mặt" (coupon collector): khi đã có $k$ mặt, xác suất ra mặt mới là $(6-k)/6$ nên cần trung bình $6/(6-k)$ lần, tổng $6(1 + 1/2 + \dots + 1/6) = 14{,}7$.

```cpp
// dp[i] = số bước kỳ vọng để đi từ ô i tới ô n (mỗi bước gieo xúc xắc 1..6)
vector<double> dp(n + 7, 0);
for (int i = n - 1; i >= 0; i--) {
    double s = 0;
    for (int d = 1; d <= 6; d++) s += dp[min(n, i + d)];
    dp[i] = 1 + s / 6;
}
```

## Khi có chu trình: hệ phương trình
Nếu trạng thái có thể quay lại chính nó (ví dụ $E_s = 1 + \tfrac12 E_s + \tfrac12 E_t$), hãy chuyển vế: $E_s = 2 + E_t$. Tổng quát, đây là một **xích Markov hấp thụ** và ta giải hệ tuyến tính bằng khử Gauss trong $O(n^3)$. Với cấu trúc đặc biệt (trên cây, trên đường thẳng) thường biểu diễn $E_v = a_v E_{cha} + b_v$ để giải trong $O(n)$.

## Kỳ vọng theo modulo
Đề thường yêu cầu in $P \cdot Q^{-1} \bmod 998244353$. Thay mọi phép chia bằng nhân nghịch đảo modulo; mọi biến đổi đại số vẫn đúng.

## Sai lầm hay gặp
- $E[XY] \ne E[X]E[Y]$ nếu $X, Y$ không độc lập.
- $E[1/X] \ne 1/E[X]$, $E[\max] \ne \max E$.
- Kỳ vọng của số lớn nhất: dùng $E[X] = \sum_{k \ge 1} P(X \ge k)$ cho $X$ nguyên không âm.
''', [
 ('Tung đồng xu cân đối đến khi được mặt ngửa. Kỳ vọng số lần tung là?', ['1', '2', '3', '4'], 1, 'Phân phối hình học với p = 1/2 có kỳ vọng 1/p = 2.'),
 ('Tính chất $E[X+Y] = E[X] + E[Y]$ đúng khi nào?', ['Chỉ khi X, Y độc lập', 'Luôn luôn', 'Chỉ khi X, Y cùng phân phối', 'Chỉ khi X, Y không âm'], 1, 'Tuyến tính của kỳ vọng đúng với mọi biến ngẫu nhiên.'),
 ('Kỳ vọng số điểm bất động của một hoán vị ngẫu nhiên n phần tử là?', ['0', '1', 'n/2', 'ln n'], 1, 'Tổng n biến chỉ thị, mỗi biến có xác suất 1/n.'),
 ('Gieo xúc xắc đến khi thấy đủ 6 mặt. Kỳ vọng số lần gieo xấp xỉ?', ['6', '10', '14,7', '36'], 2, '6·(1 + 1/2 + ... + 1/6) ≈ 14,7.'),
 ('Với X nguyên không âm, công thức nào đúng?', ['E[X] = Σ P(X = k)', 'E[X] = Σ_{k≥1} P(X ≥ k)', 'E[X] = max P(X = k)', 'E[X] = P(X ≥ 1)'], 1, 'Mỗi giá trị x được đếm đúng x lần trong tổng các P(X ≥ k).'),
])

lec('cs', 'li-chao-tree', 'dp-adv', 3, 'Cây Li Chao (Li Chao Tree)', 'Li Chao tree',
 'Lưu tập đường thẳng để truy vấn min/max tại một điểm trong O(log C), không cần hệ số góc đơn điệu.',
 'Store lines to query min/max at a point in O(log C), with no monotonicity required.', r'''
## Bài toán
Có các thao tác: thêm đường thẳng $y = kx + m$, và hỏi $\min_i (k_i x + m_i)$ tại một $x$ nguyên trong $[0, C)$. Convex Hull Trick thường cần hệ số góc hoặc truy vấn đơn điệu; Li Chao thì không.

## Ý tưởng
Xây cây phân đoạn trên miền $x$. Mỗi nút giữ **một** đường thẳng "thắng ở điểm giữa" của đoạn. Khi thêm đường mới vào nút $[l, r)$ có $mid$:
1. So sánh hai đường tại $mid$; đường thấp hơn ở lại nút, đường kia bị đẩy xuống.
2. Hai đường thẳng cắt nhau tối đa một lần, nên đường bị đẩy chỉ có thể thắng ở **một nửa**: so sánh tại $l$ để biết đi trái hay phải.

> **Độ phức tạp.** Thêm và truy vấn đều $O(\log C)$. Truy vấn tại $x$: đi từ gốc xuống lá chứa $x$, lấy min các đường gặp trên đường đi.

```cpp
struct Line { long long k, m; long long f(long long x) const { return k * x + m; } };
const long long INF = 4e18;
struct LiChao {
    int n; vector<Line> t;
    LiChao(int n) : n(n), t(4 * n, {0, INF}) {}
    void add(Line nw, int v, int l, int r) {          // [l, r)
        int mid = (l + r) / 2;
        bool lef = nw.f(l) < t[v].f(l), m = nw.f(mid) < t[v].f(mid);
        if (m) swap(t[v], nw);
        if (r - l == 1) return;
        if (lef != m) add(nw, 2 * v, l, mid);
        else add(nw, 2 * v + 1, mid, r);
    }
    long long get(int x, int v, int l, int r) {
        long long res = t[v].f(x);
        if (r - l == 1) return res;
        int mid = (l + r) / 2;
        return min(res, x < mid ? get(x, 2 * v, l, mid) : get(x, 2 * v + 1, mid, r));
    }
};
```

## Biến thể
- **Đoạn thẳng** (chỉ có hiệu lực trên $[a, b]$): tách thành $O(\log C)$ nút như cập nhật đoạn, tổng $O(\log^2 C)$.
- **Li Chao động** (cấp phát nút khi cần) cho miền $x$ tới $10^9$ hoặc giá trị âm.
- **Gộp Li Chao trên cây** (merge nhỏ vào lớn) cho DP trên cây dạng $dp_v = \min_u (dp_u + a_v b_u)$.

## Áp dụng vào DP
$dp_i = \min_{j < i} (dp_j + b_j \cdot a_i)$: sau khi tính $dp_j$, thêm đường $k = b_j$, $m = dp_j$; muốn tính $dp_i$ thì truy vấn tại $x = a_i$. Độ phức tạp $O(n \log C)$.
''', [
 ('Hai đường thẳng phân biệt cắt nhau tối đa bao nhiêu lần?', ['0', '1', '2', 'Vô số'], 1, 'Đây là lý do đường bị đẩy xuống chỉ cần đi vào một nửa.'),
 ('Độ phức tạp của một thao tác thêm đường vào cây Li Chao trên miền C là?', ['O(1)', 'O(log C)', 'O(C)', 'O(log² C)'], 1, 'Mỗi lần chỉ đi xuống một nhánh.'),
 ('Mỗi nút của cây Li Chao lưu gì?', ['Mọi đường đi qua đoạn', 'Một đường thắng tại điểm giữa đoạn', 'Bao lồi các đường', 'Giá trị min của đoạn'], 1, 'Mỗi nút chỉ giữ một đường.'),
 ('Thêm một đoạn thẳng (chỉ có hiệu lực trên [a, b]) tốn bao nhiêu?', ['O(log C)', 'O(log² C)', 'O(C)', 'O(1)'], 1, 'Tách thành O(log C) nút, mỗi nút O(log C).'),
 ('Li Chao hơn CHT kiểu deque ở điểm nào?', ['Nhanh hơn O(1)', 'Không cần hệ số góc hay truy vấn đơn điệu', 'Dùng ít bộ nhớ hơn', 'Hỗ trợ xoá đường'], 1, 'CHT deque cần tính đơn điệu; Li Chao thì không.'),
])

lec('cs', 'slope-trick', 'dp-adv', 3, 'Slope Trick', 'Slope trick',
 'Biểu diễn hàm lồi tuyến tính từng khúc bằng hai heap chứa các điểm gãy để tối ưu DP trong O(n log n).',
 'Represent convex piecewise-linear functions by heaps of breakpoints to speed up DP to O(n log n).', r'''
## Khi nào dùng
DP dạng $f_i(x) = \min_{y \le x} f_{i-1}(y) + |x - a_i|$ trong đó $f$ là hàm **lồi, tuyến tính từng khúc**, hệ số góc là số nguyên. Thay vì lưu cả mảng giá trị theo $x$, ta lưu **các điểm gãy** (nơi hệ số góc tăng 1).

## Biểu diễn
- `L`: max-heap các điểm gãy bên trái điểm cực tiểu (hệ số góc âm).
- `R`: min-heap các điểm gãy bên phải.
- `minf`: giá trị nhỏ nhất của hàm.

> Hàm $|x - a|$ có một điểm gãy $a$ ở cả hai phía: hệ số góc đổi từ $-1$ sang $+1$.

## Các thao tác cơ bản
- **Cộng $(x - a)^+ = \max(0, x - a)$:** `minf += max(0, L.top() - a)`, đẩy `a` vào `L`, rồi chuyển `L.top()` sang `R`.
- **Cộng $(a - x)^+$:** đối xứng với trên.
- **Cộng $|x - a|$:** làm cả hai thao tác trên.
- **Lấy min tiền tố** $g(x) = \min_{y \le x} f(y)$: xoá hết `R` (phần bên phải trở thành nằm ngang).
- **Dịch ngang** $f(x - c)$: cộng "lazy" $c$ vào mọi phần tử của heap.

## Ví dụ kinh điển: biến dãy thành không giảm
Cho dãy $a$, mỗi bước tăng hoặc giảm một phần tử đi 1. Tìm số bước ít nhất để dãy không giảm.

```cpp
priority_queue<long long> L;            // chỉ cần heap trái
long long ans = 0;
for (long long x : a) {
    L.push(x);
    if (L.top() > x) {                  // đỉnh lớn hơn x: phải trả chi phí
        ans += L.top() - x;
        L.pop();
        L.push(x);
    }
}
// ans là đáp án, O(n log n)
```

Với dãy **tăng ngặt**, thay $a_i$ bằng $a_i - i$ rồi giải như trên.

## Mẹo
- Viết tay vài hàm lồi nhỏ, vẽ hệ số góc để kiểm tra thao tác trước khi cài.
- Bài nổi tiếng: CF 713C "Sonya and Problem Wihtout a Legend", APIO 2016 "Fireworks" (slope trick trên cây, gộp heap).
''', [
 ('Slope trick áp dụng cho loại hàm nào?', ['Hàm bất kỳ', 'Hàm lồi tuyến tính từng khúc', 'Hàm bậc hai', 'Hàm tuần hoàn'], 1, 'Hàm được biểu diễn qua các điểm gãy.'),
 ('Lấy min tiền tố g(x) = min_{y ≤ x} f(y) tương ứng thao tác nào?', ['Xoá hết heap trái', 'Xoá hết heap phải', 'Đảo hai heap', 'Cộng hằng số'], 1, 'Phần bên phải điểm cực tiểu thành nằm ngang.'),
 ('Hàm |x − a| có hệ số góc đổi thế nào tại a?', ['Từ 0 sang 1', 'Từ −1 sang +1', 'Từ +1 sang −1', 'Không đổi'], 1, 'Hệ số góc tăng 2 tại a.'),
 ('Bài "biến dãy thành không giảm với ít thao tác ±1 nhất" có độ phức tạp?', ['O(n²)', 'O(n log n)', 'O(n)', 'O(n log² n)'], 1, 'Mỗi phần tử một vài thao tác heap.'),
 ('Muốn dãy tăng ngặt thì biến đổi thế nào trước khi áp dụng?', ['Thay a_i bằng a_i + i', 'Thay a_i bằng a_i − i', 'Sắp xếp dãy', 'Đảo ngược dãy'], 1, 'a_i < a_{i+1} ⇔ a_i − i ≤ a_{i+1} − (i+1).'),
])

lec('cs', 'open-close-interval-dp', 'dp-adv', 3, 'DP mở và đóng khoảng (Open and Close Interval)', 'Open and close interval DP',
 'Duyệt phần tử theo thứ tự giá trị và đếm số "nhóm đang mở", giúp đếm hoán vị hay phân nhóm có chi phí phụ thuộc max − min.',
 'Process elements in sorted order and track the number of open groups to count permutations or partitions whose cost depends on max − min.', r'''
## Bài toán mẫu
Chia $n$ học sinh có điểm $a_i$ thành các nhóm sao cho tổng "độ lệch" $\sum (\max - \min)$ của các nhóm không vượt quá $K$. Đếm số cách chia. ($n \le 200$, $K \le 1000$.)

## Ý tưởng then chốt
Sắp xếp $a$ tăng dần. Duyệt từ trái sang phải, mỗi nhóm là một **khoảng đang mở** khi đã có phần tử nhỏ nhất nhưng chưa có phần tử lớn nhất.

> **Đóng góp từng bước.** $\max - \min = \sum$ các bước nhảy $a_{i+1} - a_i$ nằm giữa min và max. Vì vậy khi đi từ $a_i$ sang $a_{i+1}$, mỗi nhóm đang mở đóng góp thêm $a_{i+1} - a_i$. Tổng chi phí tăng $j \cdot (a_{i+1} - a_i)$ với $j$ là số nhóm đang mở.

## Trạng thái
$dp[i][j][k]$ = số cách xử lý $i$ phần tử đầu, có $j$ nhóm đang mở, tổng chi phí đã tích lũy là $k$.

Với phần tử thứ $i$, cộng trước chi phí $k' = k + j\,(a_i - a_{i-1})$, rồi có 4 lựa chọn:
1. Tự tạo một nhóm một mình: $j$ không đổi, 1 cách.
2. Mở nhóm mới (phần tử là min): $j + 1$, 1 cách.
3. Gia nhập một nhóm đang mở và giữ nó mở: $j$ cách, $j$ không đổi.
4. Gia nhập và đóng một nhóm (phần tử là max): $j$ cách, $j - 1$.

Đáp án là $\sum_{k \le K} dp[n][0][k]$. Độ phức tạp $O(n^2 K)$.

```cpp
dp[0][0][0] = 1;
for (int i = 0; i < n; i++)
  for (int j = 0; j <= i; j++)
    for (int k = 0; k <= K; k++) if (dp[i][j][k]) {
      long long v = dp[i][j][k];
      int nk = k + j * (a[i] - (i ? a[i-1] : a[0]));
      if (nk > K) continue;
      add(dp[i+1][j][nk], v * (j + 1));          // nhóm một mình + gia nhập giữ mở
      add(dp[i+1][j+1][nk], v);                   // mở nhóm mới
      if (j) add(dp[i+1][j-1][nk], v * j);        // đóng một nhóm
    }
```

## Mở rộng: đếm hoán vị theo "connected components"
Thêm các phần tử theo thứ tự giá trị, mỗi "thành phần" là một đoạn liên tiếp trong hoán vị cuối. Phần tử mới có thể: tạo thành phần mới, nối vào đầu hoặc cuối một thành phần, hoặc gộp hai thành phần kề nhau. Kỹ thuật này giải các bài kiểu "đếm hoán vị có $|p_i - p_{i+1}|$ tổng bằng $K$" hay JOI "Skyscraper".
''', [
 ('Bước đầu tiên của DP mở/đóng khoảng thường là gì?', ['Xây cây phân đoạn', 'Sắp xếp các phần tử theo giá trị', 'Nén tọa độ theo chỉ số', 'Đảo ngược mảng'], 1, 'Duyệt theo giá trị để chi phí cộng dần.'),
 ('Khi đi từ a_i sang a_{i+1} với j nhóm đang mở, chi phí tăng bao nhiêu?', ['a_{i+1} − a_i', 'j·(a_{i+1} − a_i)', 'j', '0'], 1, 'Mỗi nhóm đang mở kéo dài thêm một bước.'),
 ('Phần tử gia nhập và đóng một nhóm: có bao nhiêu cách khi đang có j nhóm mở?', ['1', 'j', 'j + 1', '2j'], 1, 'Chọn một trong j nhóm.'),
 ('Đáp án cuối lấy ở trạng thái nào?', ['j = 1', 'j = 0 (không nhóm nào còn mở)', 'j = n', 'Mọi j'], 1, 'Mọi nhóm phải đã đóng.'),
 ('Độ phức tạp của bài chia nhóm mẫu là?', ['O(n K)', 'O(n² K)', 'O(n³ K)', 'O(2ⁿ)'], 1, 'Ba chiều i, j, k với chuyển trạng thái O(1).'),
])

lec('cs', 'broken-profile-dp', 'dp-adv', 3, 'Broken Profile DP (DP theo đường viền)', 'Broken profile DP',
 'DP trên lưới hẹp: lưu trạng thái của "đường viền" giữa phần đã xử lý và chưa xử lý bằng bitmask, ví dụ đếm cách lát domino.',
 'Grid DP storing the frontier between processed and unprocessed cells as a bitmask, e.g. counting domino tilings.', r'''
## Bài toán mẫu
Đếm số cách lát kín lưới $n \times m$ ($n \le 10$, $m \le 1000$) bằng domino $1 \times 2$.

## DP theo cột (profile đầy đủ)
$dp[c][mask]$: đã lát xong các cột $< c$, và $mask$ cho biết ô nào của cột $c$ đã bị domino nằm ngang từ cột trước chiếm. Chuyển trạng thái bằng cách thử mọi cách đặt domino trong cột $c$, độ phức tạp khoảng $O(m \cdot 4^n)$.

## Broken profile: xử lý từng ô
Đi qua các ô theo thứ tự cột rồi hàng. "Đường viền" gồm $n$ ô: phần cuối của cột hiện tại và phần đầu của cột tiếp theo, ghép thành một bitmask $n$ bit. Bit $i$ bằng 1 nghĩa là ô ở hàng $i$ của đường viền đã bị chiếm.

Tại ô $(i, c)$ với trạng thái $mask$:
- Nếu bit $i$ bằng 1: ô đã bị chiếm, xoá bit $i$ (ô của cột sau ở hàng $i$ còn trống), đi tiếp.
- Nếu bit $i$ bằng 0:
  - Đặt domino **ngang**: chiếm ô $(i, c+1)$, nên bật bit $i$.
  - Đặt domino **dọc** nếu $i + 1 < n$ và bit $i+1$ bằng 0: bật bit $i+1$, bit $i$ giữ 0.

> **Độ phức tạp** $O(n \cdot m \cdot 2^n)$, nhanh hơn nhiều so với $O(m \cdot 4^n)$.

```cpp
vector<long long> dp(1 << n, 0), nd(1 << n);
dp[0] = 1;
for (int c = 0; c < m; c++)
  for (int i = 0; i < n; i++) {
    fill(nd.begin(), nd.end(), 0);
    for (int mask = 0; mask < (1 << n); mask++) if (dp[mask]) {
      long long v = dp[mask];
      if (mask >> i & 1) { nd[mask ^ (1 << i)] += v; continue; }
      nd[mask | (1 << i)] += v;                              // ngang
      if (i + 1 < n && !(mask >> (i + 1) & 1))
        nd[mask | (1 << (i + 1))] += v;                      // dọc
    }
    swap(dp, nd);
  }
// đáp án: dp[0]
```

## Mở rộng
- Lưới có ô cấm: ô cấm coi như đã bị chiếm.
- Bài đường đi Hamilton / chu trình trên lưới: dùng "plug DP" với trạng thái phức tạp hơn (lưu cặp ngoặc của các đường cắt qua đường viền).
''', [
 ('Broken profile DP phù hợp với lưới có đặc điểm gì?', ['Cả hai chiều lớn', 'Một chiều nhỏ (≤ 10–12)', 'Lưới vuông', 'Không có ô cấm'], 1, 'Trạng thái có 2^n với n là chiều nhỏ.'),
 ('Độ phức tạp đếm cách lát domino lưới n × m bằng broken profile là?', ['O(n m 2ⁿ)', 'O(m 4ⁿ)', 'O(2^{nm})', 'O(n m)'], 0, 'Mỗi ô duyệt 2^n trạng thái.'),
 ('Bit i của mask bằng 1 có nghĩa là?', ['Ô ở hàng i trên đường viền đã bị chiếm', 'Ô là ô cấm', 'Đặt domino dọc', 'Hàng i đã lát xong'], 0, 'Mask mô tả các ô của đường viền.'),
 ('Lưới 2 × n lát domino có số cách bằng?', ['2ⁿ', 'Số Fibonacci', 'n!', 'Số Catalan'], 1, 'f(n) = f(n−1) + f(n−2).'),
 ('Đặt domino ngang ở ô (i, c) làm gì với mask?', ['Bật bit i', 'Bật bit i + 1', 'Xoá bit i', 'Không đổi'], 0, 'Ô (i, c+1) bị chiếm.'),
])

lec('cs', 'dfs-tree', 'graphs', 3, 'Cây DFS (DFS Tree) và cạnh ngược', 'DFS tree and back edges',
 'Trên đồ thị vô hướng, DFS chỉ tạo cạnh cây và cạnh ngược. Dùng tính chất này cho cầu, chu trình, đồ thị xương rồng và định hướng cạnh.',
 'On undirected graphs DFS yields only tree edges and back edges; use this for bridges, cycles, cacti and edge orientation.', r'''
## Tính chất quan trọng
Chạy DFS trên đồ thị **vô hướng** liên thông, các cạnh được duyệt tạo thành cây DFS. Mọi cạnh còn lại đều là **cạnh ngược**: nối một đỉnh với tổ tiên của nó. Không bao giờ có "cạnh ngang" giữa hai nhánh khác nhau.

> Lý do: nếu có cạnh $(u, v)$ mà $v$ chưa được thăm khi ta đang ở $u$, DFS sẽ đi theo cạnh đó và biến nó thành cạnh cây.

## Hệ quả
- **Cầu**: cạnh cây $(p, v)$ là cầu khi và chỉ khi không có cạnh ngược nào từ cây con của $v$ nhảy lên trên $v$. Đếm bằng mảng $low$ hoặc bằng kỹ thuật "cộng dồn cạnh ngược": $dp[v]$ = số cạnh ngược vượt qua cạnh $(p, v)$.
- **Mỗi cạnh ngược tạo đúng một chu trình cơ sở**: cạnh ngược $(u, a)$ cùng đường đi trên cây từ $a$ xuống $u$.
- **Đồ thị xương rồng** (mỗi cạnh thuộc tối đa một chu trình): mỗi cạnh cây bị phủ bởi tối đa một cạnh ngược.

```cpp
// dp[v] = số cạnh ngược đi qua cạnh (cha(v), v); dp[v] == 0 nghĩa là cầu
void dfs(int v, int p) {
    vis[v] = true; dep[v] = dep[p] + 1;
    for (int u : g[v]) {
        if (u == p) continue;              // (đồ thị không có cạnh lặp)
        if (!vis[u]) { dfs(u, v); dp[v] += dp[u]; }
        else if (dep[u] < dep[v]) dp[v]++;  // cạnh ngược đi lên từ v
        else dp[v]--;                       // cạnh ngược kết thúc tại v
    }
}
```

## Định hướng cạnh thành đồ thị liên thông mạnh
Định hướng cạnh cây đi xuống, cạnh ngược đi lên. Kết quả liên thông mạnh khi và chỉ khi đồ thị không có cầu (định lý Robbins).

## Ứng dụng khác
- Tìm một chu trình bất kỳ, hoặc chu trình độ dài lẻ (cạnh ngược nối hai đỉnh cùng tính chẵn lẻ độ sâu).
- Bài "tìm tập độc lập lớn hoặc chu trình dài": nếu cây DFS có độ sâu lớn thì có chu trình dài, ngược lại các tầng cho tập độc lập.
- Đồ thị có hướng: có thêm cạnh xuôi và cạnh ngang, dùng cho thuật toán Tarjan tìm thành phần liên thông mạnh.
''', [
 ('Trên đồ thị vô hướng, cây DFS có thể có loại cạnh nào ngoài cạnh cây?', ['Cạnh ngang', 'Cạnh ngược', 'Cạnh xuôi và cạnh ngang', 'Không có'], 1, 'Chỉ có cạnh ngược.'),
 ('Cạnh cây (p, v) là cầu khi nào?', ['Khi v là lá', 'Khi không có cạnh ngược từ cây con v vượt lên trên v', 'Khi p là gốc', 'Khi deg(v) = 1'], 1, 'Không có đường vòng thay thế.'),
 ('Mỗi cạnh ngược tạo ra bao nhiêu chu trình cơ sở?', ['0', '1', '2', 'Tùy đồ thị'], 1, 'Cạnh ngược cộng đường trên cây.'),
 ('Định lý Robbins: đồ thị vô hướng định hướng được thành liên thông mạnh khi?', ['Có chu trình Euler', 'Liên thông và không có cầu', 'Là cây', 'Mọi đỉnh bậc chẵn'], 1, 'Định hướng cạnh cây đi xuống, cạnh ngược đi lên.'),
 ('Chu trình lẻ được phát hiện từ cạnh ngược (u, a) khi?', ['dep[u] − dep[a] lẻ', 'dep[u] − dep[a] chẵn', 'u là lá', 'a là gốc'], 1, 'Chu trình có độ dài dep[u] − dep[a] + 1.'),
])

lec('cs', 'planar-graphs', 'graphs', 3, 'Đồ thị phẳng (Planar Graphs)', 'Planar graphs',
 'Công thức Euler V − E + F = 2, giới hạn số cạnh, đồ thị đối ngẫu, duyệt mặt và tô màu.',
 "Euler's formula V − E + F = 2, edge bounds, dual graphs, face traversal and colouring.", r'''
## Định nghĩa
Đồ thị **phẳng** là đồ thị vẽ được trên mặt phẳng sao cho các cạnh không cắt nhau (trừ ở đầu mút). Một cách vẽ như vậy chia mặt phẳng thành các **mặt** (kể cả mặt ngoài vô hạn).

> **Công thức Euler.** Đồ thị phẳng liên thông có $V - E + F = 2$. Với $C$ thành phần liên thông: $V - E + F = 1 + C$.

## Hệ quả quan trọng
- Nếu $V \ge 3$ thì $E \le 3V - 6$ (mỗi mặt có ít nhất 3 cạnh, mỗi cạnh giáp 2 mặt: $3F \le 2E$).
- Đồ thị phẳng không có tam giác: $E \le 2V - 4$.
- Vì vậy $K_5$ ($E = 10 > 9$) và $K_{3,3}$ ($E = 9 > 8$) không phẳng.
- **Định lý Kuratowski/Wagner**: đồ thị phẳng khi và chỉ khi không chứa "bản chia nhỏ" (hay minor) của $K_5$ hoặc $K_{3,3}$.
- Luôn có đỉnh bậc $\le 5$, nên mọi đồ thị phẳng tô được 6 màu bằng tham lam, 5 màu bằng chứng minh ngắn, và 4 màu (định lý bốn màu).

## Ý nghĩa trong lập trình thi đấu
- $E = O(V)$ nên các thuật toán $O(E \log V)$ rất nhanh.
- Đề thường cho lưới, bản đồ, đa giác: đó là đồ thị phẳng.

## Duyệt các mặt
Với mỗi đỉnh, sắp xếp các cạnh kề theo góc cực. Từ cạnh có hướng $u \to v$, cạnh tiếp theo trên cùng một mặt là cạnh liền **sau** cạnh $v \to u$ trong thứ tự góc quanh $v$ (theo chiều kim đồng hồ). Mỗi cạnh có hướng thuộc đúng một mặt, nên tổng $O(E \log E)$.

## Đồ thị đối ngẫu
Mỗi mặt là một đỉnh, hai mặt kề nhau qua một cạnh thì nối với nhau. Ứng dụng nổi bật: **lát cắt nhỏ nhất** giữa $s$ và $t$ trên lưới phẳng bằng **đường đi ngắn nhất** trên đồ thị đối ngẫu, chỉ cần Dijkstra thay vì luồng cực đại (bài "Bunny and wolf", "chặn đường trên lưới").

## Bài tập gợi ý
- Đếm số miền tạo bởi các đoạn thẳng: dùng $F = E - V + 1 + C$.
- Cắt đôi lưới với chi phí nhỏ nhất bằng Dijkstra trên đối ngẫu.
''', [
 ('Công thức Euler cho đồ thị phẳng liên thông là?', ['V + E − F = 2', 'V − E + F = 2', 'V − E − F = 0', 'E = V − 1'], 1, 'V − E + F = 2.'),
 ('Đồ thị phẳng đơn với V ≥ 3 có tối đa bao nhiêu cạnh?', ['2V − 4', '3V − 6', 'V²/4', 'V − 1'], 1, 'Từ 3F ≤ 2E.'),
 ('Đồ thị nào KHÔNG phẳng?', ['K₄', 'K₅', 'Cây bất kỳ', 'Chu trình C₁₀'], 1, 'K₅ có 10 cạnh > 3·5 − 6 = 9.'),
 ('Lát cắt nhỏ nhất s–t trên lưới phẳng có thể tính bằng?', ['DFS', 'Đường đi ngắn nhất trên đồ thị đối ngẫu', 'Kruskal', 'Sắp xếp tô-pô'], 1, 'Lát cắt trên đồ thị phẳng tương ứng đường đi trên đối ngẫu.'),
 ('Mọi đồ thị phẳng luôn có một đỉnh bậc tối đa?', ['3', '4', '5', '6'], 2, 'Vì E ≤ 3V − 6, bậc trung bình < 6.'),
])

lec('cs', 'heuristics', 'contest', 3, 'Thuật toán heuristic: leo đồi, ủ nhiệt, beam search', 'Heuristics: hill climbing, simulated annealing, beam search',
 'Các kỹ thuật tìm lời giải "đủ tốt" cho bài tối ưu NP-khó trong cuộc thi chấm điểm theo chất lượng (AtCoder Heuristic, Marathon).',
 'Techniques for good-enough answers to NP-hard optimisation tasks in score-based contests (AtCoder Heuristic, Marathon).', r'''
## Bối cảnh
Trong các cuộc thi như **AtCoder Heuristic Contest (AHC)**, Topcoder Marathon hay một số bài "output only" của VOI/IOI, đề là bài tối ưu không có thuật toán chính xác đủ nhanh. Điểm phụ thuộc chất lượng lời giải.

## Bộ khung chung
1. Dựng một lời giải ban đầu nhanh (tham lam, ngẫu nhiên).
2. Định nghĩa **hàm đánh giá** (score) và **phép biến đổi lân cận** (đổi chỗ 2 phần tử, đảo đoạn 2-opt, dời một điểm...).
3. Lặp cải thiện cho tới khi hết thời gian.

## Leo đồi (hill climbing)
Thử một biến đổi ngẫu nhiên, chỉ nhận nếu điểm không giảm. Đơn giản nhưng dễ kẹt ở **cực trị địa phương**.

## Ủ nhiệt (simulated annealing)
Nhận cả biến đổi làm điểm xấu đi $\Delta < 0$ với xác suất $e^{\Delta / T}$. Nhiệt độ $T$ giảm dần theo thời gian, ban đầu khám phá rộng, cuối cùng chỉ còn leo đồi.

```cpp
double T0 = 2000, T1 = 1;            // tuỳ thang điểm của bài
auto start = chrono::steady_clock::now();
while (true) {
    double t = elapsed(start) / TIME_LIMIT; if (t >= 1) break;
    double T = T0 * pow(T1 / T0, t);  // giảm theo hàm mũ
    auto mv = random_move(cur);
    double delta = score_after(cur, mv) - score(cur);
    if (delta >= 0 || exp(delta / T) > rnd01()) apply(cur, mv);
    if (score(cur) > best_score) best = cur;
}
```

> **Bí quyết.** Tính $\Delta$ trong $O(1)$ hoặc $O(\log n)$ thay vì tính lại cả điểm: số vòng lặp mỗi giây quyết định chất lượng.

## Beam search
Duyệt theo tầng, ở mỗi tầng chỉ giữ $B$ trạng thái tốt nhất (theo hàm đánh giá). $B = 1$ là tham lam; $B$ lớn tốn thời gian nhưng ít bỏ sót. Phù hợp với bài xây lời giải theo từng bước (đặt quân, đi đường).

## Kỹ thuật khác
- **Multi-start / restart**: chạy lại từ nhiều điểm xuất phát.
- **Tabu search**: cấm lặp lại các bước vừa đi.
- **Thuật toán di truyền**: lai ghép các lời giải tốt.

## Lời khuyên khi thi
- Viết công cụ chấm điểm và sinh test cục bộ ngay từ đầu.
- Đo số vòng lặp/giây; tối ưu hàm tính $\Delta$ trước khi tinh chỉnh tham số.
- Lưu lại lời giải tốt nhất, vì ủ nhiệt có thể kết thúc ở điểm kém hơn.
''', [
 ('Nhược điểm chính của leo đồi là?', ['Quá chậm', 'Dễ kẹt ở cực trị địa phương', 'Không dùng được với số thực', 'Cần nhiều bộ nhớ'], 1, 'Chỉ nhận bước không làm xấu đi.'),
 ('Trong ủ nhiệt, bước làm điểm giảm Δ < 0 được nhận với xác suất?', ['0', 'e^{Δ/T}', '1/2', 'Δ/T'], 1, 'Nhiệt độ cao thì dễ nhận hơn.'),
 ('Beam search với độ rộng B = 1 tương đương?', ['Duyệt toàn bộ', 'Tham lam', 'BFS', 'Quy hoạch động'], 1, 'Mỗi tầng chỉ giữ một trạng thái tốt nhất.'),
 ('Yếu tố quan trọng nhất để ủ nhiệt hiệu quả thường là?', ['Dùng double thay vì float', 'Tính chênh lệch điểm Δ thật nhanh để lặp được nhiều lần', 'Dùng đệ quy', 'In kết quả sớm'], 1, 'Nhiều vòng lặp hơn cho kết quả tốt hơn.'),
 ('Cuộc thi nào nổi tiếng với các bài heuristic?', ['ICPC World Finals', 'AtCoder Heuristic Contest', 'Codeforces Div 3', 'LeetCode Weekly'], 1, 'AHC chấm điểm theo chất lượng lời giải.'),
])

lec('cs', 'communication-problems', 'contest', 3, 'Bài toán giao tiếp (Communication / Two-run)', 'Communication problems',
 'Hai chương trình (hoặc hai lần chạy) trao đổi thông tin qua một kênh hạn chế: mã hoá, giải mã và tiết kiệm từng bit.',
 'Two programs or two runs exchange information over a limited channel: encoding, decoding and saving bits.', r'''
## Dạng bài
Bài **giao tiếp** có hai phần: **Alice** (bộ mã hoá) nhìn dữ liệu và gửi một thông điệp giới hạn; **Bob** (bộ giải mã) chỉ thấy thông điệp và phải khôi phục đáp án. Gặp ở IOI (2010 Saveit, 2019 "Line", 2023 "Message"), JOI Spring Camp, Codeforces "run twice".

## Nguyên tắc
- Đếm thông tin: muốn phân biệt $N$ trường hợp cần ít nhất $\lceil \log_2 N \rceil$ bit.
- Dùng chung thứ tự hoặc cấu trúc mà cả hai bên tính lại được (ví dụ cây BFS từ một đỉnh cố định, thứ tự sắp xếp, hạt giống ngẫu nhiên cố định).
- Gửi **sự khác biệt** thay vì giá trị tuyệt đối: hiệu khoảng cách giữa hai đỉnh kề nhau chỉ thuộc $\{-1, 0, 1\}$, tốn $\log_2 3$ bit.

## Ví dụ: IOI 2010 Saveit (ý tưởng)
Cần truyền khoảng cách từ $H \le 36$ đỉnh mốc tới mọi đỉnh của đồ thị $N \le 1000$ bằng ít bit.
1. Gửi cây BFS từ mốc 0: mỗi đỉnh gửi cha của nó ($10$ bit).
2. Với mỗi mốc $h$ và đỉnh $v$, $d_h(v) - d_h(cha(v)) \in \{-1, 0, 1\}$. Gộp 3 giá trị liên tiếp thành một số cơ số 3 (có 27 khả năng, gửi trong 5 bit).
3. Bob dựng lại cây và cộng dồn hiệu từ gốc.

## Kỹ thuật mã hoá hay dùng
- **Cơ số hỗn hợp**: gộp nhiều giá trị nhỏ thành một số lớn để không lãng phí bit lẻ.
- **Mã hoá tổ hợp**: một tập con $k$ phần tử của $n$ cần $\log_2 \binom{n}{k}$ bit; dùng thứ hạng tổ hợp để mã hoá.
- **Thông tin ngầm**: thứ tự các phần tử, việc có gửi hay không gửi, độ dài thông điệp đều mang thông tin.
- **Mã sửa lỗi** khi kênh có thể bị đổi bit (IOI 2024 "Message": Cleopatra sửa 15 trên 31 bit mỗi gói).

## Lời khuyên
- Tách hàm mã hoá và giải mã, kiểm tra tự động: mã hoá rồi giải mã, so sánh với dữ liệu gốc trên nhiều test ngẫu nhiên.
- Tính trước số bit cần dùng và so với giới hạn của đề để chọn chiến lược.
''', [
 ('Muốn phân biệt N trường hợp cần ít nhất bao nhiêu bit?', ['N', '⌈log₂ N⌉', '√N', 'N/2'], 1, 'Mỗi bit nhân đôi số trường hợp.'),
 ('Vì sao gửi hiệu khoảng cách giữa hai đỉnh kề nhau tiết kiệm bit?', ['Hiệu luôn bằng 0', 'Hiệu chỉ thuộc {−1, 0, 1}', 'Không cần gửi', 'Hiệu luôn dương'], 1, 'Chỉ có 3 khả năng.'),
 ('Gộp 3 giá trị cơ số 3 cần bao nhiêu bit?', ['3', '5', '6', '9'], 1, '27 ≤ 32 = 2⁵.'),
 ('Bài giao tiếp xuất hiện ở kỳ thi nào?', ['Chỉ ICPC', 'IOI và JOI Spring Camp', 'Chỉ LeetCode', 'Không kỳ thi nào'], 1, 'Ví dụ IOI 2010 Saveit, IOI 2024 Message.'),
 ('Cách kiểm tra lời giải bài giao tiếp tốt nhất là?', ['Chỉ nộp thử', 'Tự viết vòng mã hoá rồi giải mã trên nhiều test ngẫu nhiên', 'Đọc lại code', 'Chạy một test mẫu'], 1, 'So sánh với dữ liệu gốc.'),
])

lec('cs', 'primality-factorization', 'math-cp', 3, 'Kiểm tra nguyên tố Miller–Rabin và phân tích Pollard Rho', 'Miller–Rabin primality and Pollard rho factorisation',
 'Kiểm tra số nguyên tố đến 10^18 trong vài chục phép nhân và phân tích thừa số trong khoảng O(n^{1/4}).',
 'Test primality up to 10^18 with a few dozen multiplications and factor numbers in about O(n^{1/4}).', r'''
## Vì sao cần
Thử chia tới $\sqrt{n}$ chỉ dùng được khi $n \le 10^{12}$ hoặc ít. Với $n$ tới $10^{18}$ ta cần thuật toán xác suất.

## Miller–Rabin
Viết $n - 1 = 2^s \cdot d$ với $d$ lẻ. Với cơ sở $a$, số nguyên tố $n$ luôn thỏa một trong hai: $a^d \equiv 1$, hoặc $a^{2^r d} \equiv -1 \pmod n$ với một $r < s$. Nếu cả hai đều sai thì $n$ chắc chắn là hợp số.

> Với $n < 2^{64}$, thử các cơ sở $\{2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37\}$ cho kết quả **chính xác**.

```cpp
using u64 = unsigned long long; using u128 = __uint128_t;
u64 mulmod(u64 a, u64 b, u64 m) { return (u128)a * b % m; }
u64 power(u64 a, u64 e, u64 m) { u64 r = 1; a %= m; while (e) { if (e & 1) r = mulmod(r, a, m); a = mulmod(a, a, m); e >>= 1; } return r; }
bool isPrime(u64 n) {
    if (n < 2) return false;
    for (u64 p : {2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37}) if (n % p == 0) return n == p;
    u64 d = n - 1; int s = 0; while (d % 2 == 0) d /= 2, s++;
    for (u64 a : {2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37}) {
        u64 x = power(a, d, n);
        if (x == 1 || x == n - 1) continue;
        bool comp = true;
        for (int r = 1; r < s && comp; r++) { x = mulmod(x, x, n); if (x == n - 1) comp = false; }
        if (comp) return false;
    }
    return true;
}
```

## Pollard Rho
Xét dãy $x_{k+1} = x_k^2 + c \pmod n$. Theo modulo một ước nguyên tố $p$ của $n$, dãy lặp lại sau khoảng $\sqrt{p}$ bước (nghịch lý ngày sinh). Khi $x_i \equiv x_j \pmod p$ thì $\gcd(|x_i - x_j|, n)$ là một ước không tầm thường.

```cpp
u64 rho(u64 n) {
    if (n % 2 == 0) return 2;
    static mt19937_64 rng(42);
    while (true) {
        u64 x = rng() % n, y = x, c = rng() % (n - 1) + 1, d = 1;
        auto f = [&](u64 v) { return (mulmod(v, v, n) + c) % n; };
        while (d == 1) { x = f(x); y = f(f(y)); d = __gcd(x > y ? x - y : y - x, n); }
        if (d != n) return d;
    }
}
void factor(u64 n, vector<u64>& out) {
    if (n == 1) return;
    if (isPrime(n)) { out.push_back(n); return; }
    u64 d = rho(n); factor(d, out); factor(n / d, out);
}
```

## Độ phức tạp và mẹo
- Miller–Rabin: $O(k \log n)$ phép nhân modulo.
- Pollard Rho: kỳ vọng $O(n^{1/4})$ bước cho mỗi ước. Gộp nhiều tích $|x - y|$ rồi mới lấy gcd (Brent) để nhanh hơn.
- Phép nhân $128$ bit là chỗ chậm nhất; có thể dùng nhân Montgomery.
''', [
 ('Với n < 2⁶⁴, Miller–Rabin với 12 cơ sở nguyên tố đầu tiên cho kết quả?', ['Xác suất đúng 50%', 'Chính xác hoàn toàn', 'Chỉ đúng với n lẻ', 'Sai với số Carmichael'], 1, 'Bộ cơ sở này đã được kiểm chứng là đủ.'),
 ('Pollard Rho tìm ước dựa trên hiện tượng nào?', ['Định lý Fermat', 'Nghịch lý ngày sinh', 'Định lý Wilson', 'Sàng Eratosthenes'], 1, 'Dãy theo modulo p lặp sau khoảng √p bước.'),
 ('Độ phức tạp kỳ vọng của Pollard Rho là khoảng?', ['O(√n)', 'O(n^{1/4})', 'O(log n)', 'O(n)'], 1, '√p với p ≤ √n.'),
 ('Trong Miller–Rabin, viết n − 1 dưới dạng?', ['2^s · d với d lẻ', 'p · q', 'd²', 's! · d'], 0, 'Tách hết thừa số 2.'),
 ('Vì sao cần __uint128_t khi nhân modulo n ≤ 10¹⁸?', ['Để in số lớn', 'Tích hai số 64 bit có thể tràn 64 bit', 'Để chia nhanh', 'Không cần thiết'], 1, 'Tích tới 10³⁶.'),
])

import type { Lecture } from './types';

export const CS_LECTURES: Lecture[] = [
  {
    id: 'complexity',
    subject: 'cs',
    group: 'basics',
    level: 1,
    title: { vi: 'Độ phức tạp thuật toán', en: 'Algorithm complexity' },
    summary: {
      vi: 'Ký hiệu O lớn, cách ước lượng số phép tính và chọn thuật toán theo giới hạn đề bài.',
      en: 'Big-O notation, estimating operation counts and choosing an algorithm from the constraints.',
    },
    body: `## Vì sao cần đo độ phức tạp
Một máy chấm thông thường chạy khoảng $10^8$ phép tính đơn giản mỗi giây. Trước khi code, hãy ước lượng số phép tính theo kích thước dữ liệu $n$ để biết thuật toán có kịp thời gian hay không.

> **Định nghĩa.** $f(n) = O(g(n))$ nếu tồn tại hằng số $c > 0$ và $n_0$ sao cho $f(n) \\le c\\cdot g(n)$ với mọi $n \\ge n_0$.

## Bảng tra nhanh theo giới hạn
- $n \\le 10$–$12$: $O(n!)$, thử mọi hoán vị.
- $n \\le 20$–$25$: $O(2^n \\cdot n)$, duyệt tập con, quay lui.
- $n \\le 500$: $O(n^3)$, ví dụ Floyd–Warshall.
- $n \\le 5000$: $O(n^2)$, quy hoạch động hai chiều.
- $n \\le 10^6$: $O(n \\log n)$, sắp xếp, cây phân đoạn, chặt nhị phân.
- $n \\le 10^8$: $O(n)$ hoặc $O(\\log n)$, công thức toán.

## Quy tắc tính
- Vòng lặp lồng nhau thì **nhân** số lần lặp; các khối nối tiếp thì **lấy lớn nhất**.
- Mỗi lần chia đôi dữ liệu tốn $O(\\log n)$ bước.
- Định lý thợ (Master theorem): với $T(n) = aT(n/b) + O(n^d)$, nếu $d = \\log_b a$ thì $T(n) = O(n^d \\log n)$. Ví dụ sắp xếp trộn: $a = b = 2$, $d = 1$ nên $O(n\\log n)$.

\`\`\`cpp
// O(n^2): đếm cặp (i, j) có a[i] + a[j] = k
for (int i = 0; i < n; i++)
    for (int j = i + 1; j < n; j++)
        if (a[i] + a[j] == k) cnt++;
\`\`\`

## Bộ nhớ
Một mảng \`int\` $10^7$ phần tử chiếm khoảng 40 MB. Hãy cộng kích thước các mảng lớn trước khi nộp.`,
  },
  {
    id: 'stl',
    subject: 'cs',
    group: 'basics',
    level: 1,
    title: { vi: 'C++ STL: các cấu trúc dữ liệu có sẵn', en: 'C++ STL containers' },
    summary: {
      vi: 'vector, pair, sort, set, map, priority_queue, stack, queue, deque và các hàm hay dùng.',
      en: 'vector, pair, sort, set, map, priority_queue, stack, queue, deque and handy algorithms.',
    },
    practice: ['brackets', 'count-le'],
    body: `## vector và pair
\`vector<T>\` là mảng động: \`push_back\` trung bình $O(1)$, truy cập \`v[i]\` $O(1)$.

\`\`\`cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    vector<int> v = {5, 1, 4};
    v.push_back(2);
    sort(v.begin(), v.end());            // 1 2 4 5
    vector<pair<int,int>> p = {{2,1},{1,3}};
    sort(p.begin(), p.end());            // so sánh first, rồi second
}
\`\`\`

## set, multiset, map
Cài đặt bằng cây đỏ đen nên mọi thao tác chèn, xoá, tìm đều $O(\\log n)$ và dữ liệu luôn được sắp xếp.
- \`set<int> s; s.insert(x); s.count(x); s.erase(x);\`
- \`s.lower_bound(x)\`: phần tử nhỏ nhất $\\ge x$.
- \`map<string,int> cnt; cnt[w]++;\` để đếm tần suất.
- \`unordered_map\` trung bình $O(1)$ nhưng không có thứ tự.

## stack, queue, deque, priority_queue
- \`stack\`: vào sau ra trước (LIFO), dùng cho kiểm tra ngoặc, DFS khử đệ quy.
- \`queue\`: vào trước ra trước (FIFO), dùng cho BFS.
- \`deque\`: thêm, bớt ở cả hai đầu $O(1)$, dùng cho cửa sổ trượt.
- \`priority_queue<int>\`: luôn lấy phần tử **lớn nhất** trong $O(\\log n)$. Muốn nhỏ nhất: \`priority_queue<int, vector<int>, greater<int>>\`.

\`\`\`cpp
// Kiểm tra dãy ngoặc đúng bằng stack
bool ok(const string& s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') st.push(c);
        else {
            if (st.empty()) return false;
            char o = st.top(); st.pop();
            if ((o == '(' && c != ')') || (o == '[' && c != ']') || (o == '{' && c != '}')) return false;
        }
    }
    return st.empty();
}
\`\`\`

## Hàm thuật toán hay dùng
- \`lower_bound / upper_bound\` trên mảng đã sắp xếp: $O(\\log n)$.
- \`reverse\`, \`unique\` (dùng sau \`sort\` để xoá trùng), \`next_permutation\`.
- \`accumulate(v.begin(), v.end(), 0LL)\` để tính tổng với kiểu \`long long\`.

> **Mẹo.** Thêm \`ios::sync_with_stdio(false); cin.tie(nullptr);\` ở đầu \`main\` để đọc dữ liệu lớn nhanh hơn.`,
  },
  {
    id: 'sorting',
    subject: 'cs',
    group: 'basics',
    level: 1,
    title: { vi: 'Sắp xếp', en: 'Sorting' },
    summary: {
      vi: 'Sắp xếp chọn, chèn, trộn, nhanh, đếm; tính ổn định và hàm so sánh tuỳ biến.',
      en: 'Selection, insertion, merge, quick and counting sort; stability and custom comparators.',
    },
    body: `## Các thuật toán cơ bản
- **Chọn / chèn / nổi bọt**: $O(n^2)$, dễ cài, chỉ dùng khi $n$ nhỏ.
- **Sắp xếp trộn (merge sort)**: chia đôi, sắp xếp hai nửa, trộn lại. Luôn $O(n\\log n)$, **ổn định**.
- **Sắp xếp nhanh (quick sort)**: chọn chốt, chia hai phía. Trung bình $O(n\\log n)$, xấu nhất $O(n^2)$.
- **Sắp xếp đếm (counting sort)**: khi giá trị nằm trong $[0, K]$, chạy $O(n + K)$.

\`\`\`cpp
void mergeSort(vector<int>& a, int l, int r, vector<int>& tmp) {
    if (r - l <= 1) return;
    int m = (l + r) / 2;
    mergeSort(a, l, m, tmp); mergeSort(a, m, r, tmp);
    int i = l, j = m, k = l;
    while (i < m || j < r)
        tmp[k++] = (j == r || (i < m && a[i] <= a[j])) ? a[i++] : a[j++];
    for (int t = l; t < r; t++) a[t] = tmp[t];
}
\`\`\`

## Cận dưới cho sắp xếp so sánh
> **Định lý.** Mọi thuật toán chỉ dựa trên phép so sánh cần $\\Omega(n\\log n)$ phép so sánh trong trường hợp xấu nhất, vì cây quyết định phải có ít nhất $n!$ lá và $\\log_2 n! = \\Theta(n\\log n)$.

## Hàm so sánh tuỳ biến
\`\`\`cpp
// Sắp xếp theo điểm giảm dần, cùng điểm thì theo tên tăng dần
sort(st.begin(), st.end(), [](const Student& a, const Student& b) {
    if (a.score != b.score) return a.score > b.score;
    return a.name < b.name;
});
\`\`\`
Hàm so sánh phải là "nhỏ hơn chặt": không bao giờ trả về \`true\` cho hai phần tử bằng nhau.

## Ứng dụng
Sau khi sắp xếp: tìm phần tử trùng, đếm số giá trị khác nhau, kỹ thuật hai con trỏ, chặt nhị phân, tham lam theo thứ tự.`,
  },
  {
    id: 'prefix-sum',
    subject: 'cs',
    group: 'techniques',
    level: 1,
    title: { vi: 'Mảng cộng dồn tiền tố & hậu tố (prefix, suffix)', en: 'Prefix and suffix sums' },
    summary: {
      vi: 'Trả lời tổng đoạn trong O(1), mảng hiệu, cộng dồn 2 chiều, max tiền tố và hậu tố.',
      en: 'Range sums in O(1), difference arrays, 2D prefix sums, prefix and suffix maxima.',
    },
    practice: ['range-sum'],
    body: `## Ý tưởng
Đặt $P_0 = 0$ và $P_i = a_1 + a_2 + \\dots + a_i$. Khi đó tổng đoạn
$$a_l + \\dots + a_r = P_r - P_{l-1}$$
Xây $P$ mất $O(n)$, mỗi truy vấn chỉ $O(1)$.

\`\`\`cpp
vector<long long> P(n + 1, 0);
for (int i = 1; i <= n; i++) P[i] = P[i - 1] + a[i];
// tổng đoạn [l, r]
long long sum = P[r] - P[l - 1];
\`\`\`

## Mảng hậu tố (suffix)
$S_i = a_i + a_{i+1} + \\dots + a_n$, xây từ cuối về: $S_i = S_{i+1} + a_i$. Prefix và suffix thường dùng cùng nhau, ví dụ: tích của mọi phần tử **trừ** $a_i$ bằng $\\text{pre}_{i-1} \\cdot \\text{suf}_{i+1}$, hoặc max của mảng khi bỏ đi $a_i$.

## Mảng hiệu: cộng một đoạn nhiều lần
Muốn cộng $x$ vào mọi phần tử trong $[l, r]$ với nhiều thao tác: tăng $D_l$ thêm $x$, giảm $D_{r+1}$ đi $x$, cuối cùng lấy cộng dồn của $D$.

> **Nhận xét.** Mảng hiệu là phép ngược của mảng cộng dồn, giống như đạo hàm là phép ngược của tích phân.

## Cộng dồn hai chiều
$$P_{i,j} = a_{i,j} + P_{i-1,j} + P_{i,j-1} - P_{i-1,j-1}$$
Tổng hình chữ nhật $(x_1, y_1)$ đến $(x_2, y_2)$:
$$P_{x_2,y_2} - P_{x_1-1,y_2} - P_{x_2,y_1-1} + P_{x_1-1,y_1-1}$$

## Bài toán mẫu: đếm đoạn có tổng bằng k
Đoạn $(l, r]$ có tổng $k$ khi $P_r - P_l = k$. Duyệt $r$, dùng \`map\` đếm số lần mỗi giá trị $P_l$ đã xuất hiện: $O(n\\log n)$.`,
  },
  {
    id: 'two-pointers',
    subject: 'cs',
    group: 'techniques',
    level: 2,
    title: { vi: 'Hai con trỏ & cửa sổ trượt', en: 'Two pointers & sliding window' },
    summary: {
      vi: 'Duyệt hai chỉ số cùng chiều hoặc ngược chiều để giảm O(n²) xuống O(n).',
      en: 'Move two indices together or toward each other to turn O(n²) into O(n).',
    },
    practice: ['pair-sum'],
    body: `## Hai con trỏ ngược chiều
Trên mảng **đã sắp xếp**, tìm cặp có tổng bằng $k$: đặt $i$ ở đầu, $j$ ở cuối. Nếu $a_i + a_j < k$ thì tăng $i$, lớn hơn thì giảm $j$.

\`\`\`cpp
int i = 0, j = n - 1;
while (i < j) {
    long long s = a[i] + a[j];
    if (s == k) { /* tìm thấy */ break; }
    if (s < k) i++; else j--;
}
\`\`\`

## Cửa sổ trượt cùng chiều
Tìm đoạn con dài nhất có tổng $\\le S$ (các số không âm): mở rộng $r$, khi tổng vượt $S$ thì tăng $l$. Mỗi chỉ số chỉ tiến, tổng cộng $O(n)$.

\`\`\`cpp
long long sum = 0; int best = 0;
for (int l = 0, r = 0; r < n; r++) {
    sum += a[r];
    while (sum > S) sum -= a[l++];
    best = max(best, r - l + 1);
}
\`\`\`

## Max trên cửa sổ độ dài k bằng deque
Giữ trong deque các chỉ số có giá trị giảm dần; đầu deque là max của cửa sổ. Mỗi chỉ số vào và ra deque một lần nên $O(n)$.

> **Khi nào dùng được?** Khi tính chất "đoạn hợp lệ" là **đơn điệu**: nếu $[l, r]$ hợp lệ thì mọi đoạn con của nó cũng hợp lệ.`,
  },
  {
    id: 'binary-search',
    subject: 'cs',
    group: 'techniques',
    level: 1,
    title: { vi: 'Chặt nhị phân', en: 'Binary search' },
    summary: {
      vi: 'Tìm kiếm trên mảng sắp xếp và chặt nhị phân theo đáp án với hàm kiểm tra đơn điệu.',
      en: 'Search in sorted arrays and binary search on the answer with a monotone predicate.',
    },
    practice: ['count-le'],
    body: `## Trên mảng đã sắp xếp
Mỗi bước loại một nửa khoảng tìm kiếm, nên cần $\\lceil \\log_2 n \\rceil$ bước.

\`\`\`cpp
// vị trí đầu tiên có a[i] >= x (giống lower_bound)
int lo = 0, hi = n;            // đáp án nằm trong [lo, hi]
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (a[mid] >= x) hi = mid; else lo = mid + 1;
}
\`\`\`
Số phần tử $\\le x$ là \`upper_bound(a.begin(), a.end(), x) - a.begin()\`.

## Chặt nhị phân theo đáp án
Nếu có hàm kiểm tra $\\text{ok}(v)$ **đơn điệu** (sai, sai, …, sai, đúng, đúng, …), ta tìm $v$ nhỏ nhất làm $\\text{ok}(v)$ đúng.

> **Ví dụ.** Chia mảng thành tối đa $k$ đoạn liên tiếp sao cho tổng lớn nhất của một đoạn là nhỏ nhất. Hàm $\\text{ok}(v)$: tham lam cắt đoạn khi tổng vượt $v$, đếm số đoạn $\\le k$.

## Chặt nhị phân trên số thực
Lặp cố định khoảng 100 lần thay vì so sánh với $\\varepsilon$:
\`\`\`cpp
double lo = 0, hi = 1e9;
for (int it = 0; it < 100; it++) {
    double mid = (lo + hi) / 2;
    if (f(mid) >= target) hi = mid; else lo = mid;
}
\`\`\`

## Lỗi hay gặp
- Vòng lặp vô hạn khi viết \`lo = mid\` với \`mid = (lo + hi) / 2\`.
- Tràn số khi \`lo + hi\` vượt \`int\`.
- Hàm kiểm tra không thật sự đơn điệu.`,
  },
  {
    id: 'sieve',
    subject: 'cs',
    group: 'techniques',
    level: 1,
    title: { vi: 'Sàng Eratosthenes & số học cho lập trình', en: 'Sieve of Eratosthenes & number theory for coding' },
    summary: {
      vi: 'Sàng số nguyên tố, phân tích thừa số, GCD Euclid, lũy thừa nhanh theo modulo.',
      en: 'Prime sieve, factorisation, Euclid GCD and fast modular exponentiation.',
    },
    practice: ['count-primes', 'gcd-lcm', 'pow-mod'],
    body: `## Sàng Eratosthenes
Đánh dấu mọi bội của từng số nguyên tố, bắt đầu từ $p^2$. Độ phức tạp $O(n\\log\\log n)$.

\`\`\`cpp
vector<bool> isPrime(n + 1, true);
isPrime[0] = isPrime[1] = false;
for (long long p = 2; p * p <= n; p++)
    if (isPrime[p])
        for (long long q = p * p; q <= n; q += p) isPrime[q] = false;
\`\`\`

> **Vì sao bắt đầu từ $p^2$?** Mọi bội $kp$ với $k < p$ đã bị đánh dấu bởi ước nguyên tố nhỏ hơn của $k$.

## Ước nguyên tố nhỏ nhất (SPF)
Lưu $\\text{spf}[x]$ khi sàng, rồi phân tích $x$ thành thừa số trong $O(\\log x)$ bằng cách chia liên tục cho $\\text{spf}[x]$.

## GCD và LCM
$$\\gcd(a, b) = \\gcd(b, a \\bmod b), \\qquad \\text{lcm}(a, b) = \\frac{a}{\\gcd(a,b)}\\cdot b$$
Thuật toán Euclid chạy $O(\\log \\min(a, b))$. Trong C++17 có sẵn \`std::gcd\`.

## Lũy thừa nhanh
$$a^{n} = \\begin{cases} (a^{n/2})^2 & n \\text{ chẵn} \\\\ a\\cdot a^{n-1} & n \\text{ lẻ} \\end{cases}$$
\`\`\`cpp
long long power(long long a, long long n, long long m) {
    long long r = 1; a %= m;
    while (n) { if (n & 1) r = r * a % m; a = a * a % m; n >>= 1; }
    return r;
}
\`\`\`
Với $m$ nguyên tố, nghịch đảo modulo của $a$ là $a^{m-2} \\bmod m$ (định lý Fermat nhỏ).`,
  },
  {
    id: 'backtracking',
    subject: 'cs',
    group: 'paradigms',
    level: 2,
    title: { vi: 'Quay lui (backtracking)', en: 'Backtracking' },
    summary: {
      vi: 'Sinh hoán vị, tổ hợp, tập con; bài toán n quân hậu; cắt nhánh.',
      en: 'Generating permutations, combinations and subsets; n-queens; pruning.',
    },
    practice: ['permutations', 'n-queens'],
    body: `## Khuôn mẫu
Xây lời giải từng bước. Ở mỗi bước thử mọi lựa chọn hợp lệ, đi sâu xuống, rồi **hoàn tác** lựa chọn khi quay về.

\`\`\`cpp
int n; vector<int> cur; vector<bool> used;
void gen() {
    if ((int)cur.size() == n) { /* in cur */ return; }
    for (int v = 1; v <= n; v++) if (!used[v]) {
        used[v] = true; cur.push_back(v);   // chọn
        gen();                               // đi sâu
        cur.pop_back(); used[v] = false;     // hoàn tác
    }
}
\`\`\`
Thử theo $v$ tăng dần thì các hoán vị được in theo thứ tự từ điển. Có $n!$ hoán vị nên chỉ dùng khi $n \\le 10$.

## Tập con và tổ hợp
- Mỗi phần tử: **lấy** hoặc **không lấy**, tạo ra $2^n$ tập con.
- Tổ hợp chập $k$: chỉ thử phần tử lớn hơn phần tử vừa chọn để không lặp.
- Cũng có thể duyệt tập con bằng bitmask: \`for (int mask = 0; mask < (1 << n); mask++)\`.

## Bài toán n quân hậu
Đặt từng hậu theo hàng; đánh dấu cột, đường chéo chính $r - c$ và đường chéo phụ $r + c$ đã bị chiếm.

## Cắt nhánh
> **Nguyên tắc.** Nếu biết chắc nhánh hiện tại không thể cho kết quả tốt hơn đáp án đang có, hãy dừng sớm. Ví dụ bài cái túi: nếu giá trị hiện tại cộng tổng giá trị còn lại vẫn không vượt đáp án tốt nhất thì bỏ nhánh.`,
  },
  {
    id: 'greedy',
    subject: 'cs',
    group: 'paradigms',
    level: 2,
    title: { vi: 'Tham lam (greedy)', en: 'Greedy algorithms' },
    summary: {
      vi: 'Chọn tối ưu cục bộ và chứng minh bằng lập luận hoán đổi; xếp lịch, Huffman, đổi tiền.',
      en: 'Locally optimal choices proven by exchange arguments; scheduling, Huffman, coin change.',
    },
    practice: ['activity-selection'],
    body: `## Ý tưởng
Ở mỗi bước, chọn phương án có vẻ tốt nhất **ngay lúc đó** và không bao giờ quay lại. Tham lam rất nhanh nhưng **cần chứng minh**, vì nhiều bài nhìn giống tham lam mà thật ra phải quy hoạch động.

## Bài toán chọn hoạt động
Có $n$ hoạt động $[s_i, f_i)$. Chọn nhiều hoạt động nhất không giao nhau: sắp xếp theo **thời điểm kết thúc** tăng dần, chọn hoạt động nếu nó bắt đầu sau khi hoạt động trước kết thúc.

\`\`\`cpp
sort(a.begin(), a.end(), [](auto& x, auto& y) { return x.second < y.second; });
int cnt = 0; long long last = LLONG_MIN;
for (auto [s, f] : a) if (s >= last) { cnt++; last = f; }
\`\`\`

> **Chứng minh (hoán đổi).** Giả sử lời giải tối ưu $O$ không chứa hoạt động kết thúc sớm nhất $g$. Thay hoạt động đầu tiên của $O$ bằng $g$: vẫn không giao nhau và số lượng không đổi. Lặp lại lập luận cho phần còn lại.

## Các bài kinh điển
- Đổi tiền với hệ mệnh giá chuẩn (1, 2, 5, 10, …) thì tham lam đúng; với hệ $\\{1, 3, 4\\}$ và số 6 thì sai ($4+1+1$ so với $3+3$).
- Mã Huffman: luôn ghép hai tần suất nhỏ nhất (dùng \`priority_queue\`).
- Xếp việc có hạn chót để tối thiểu độ trễ lớn nhất: làm theo hạn chót tăng dần.
- Cây khung nhỏ nhất (Kruskal, Prim) cũng là thuật toán tham lam.`,
  },
  {
    id: 'dp',
    subject: 'cs',
    group: 'paradigms',
    level: 2,
    title: { vi: 'Quy hoạch động (DP)', en: 'Dynamic programming' },
    summary: {
      vi: 'Trạng thái, công thức truy hồi, thứ tự tính; LIS, cái túi, LCS, DP bitmask.',
      en: 'States, recurrences and evaluation order; LIS, knapsack, LCS, bitmask DP.',
    },
    practice: ['lis', 'knapsack', 'max-subarray', 'coin-change', 'lcs'],
    body: `## Bốn bước thiết kế
1. **Trạng thái**: $dp[\\dots]$ lưu đáp án của bài toán con nào?
2. **Công thức chuyển**: tính $dp$ hiện tại từ các trạng thái nhỏ hơn.
3. **Cơ sở**: giá trị của trạng thái nhỏ nhất.
4. **Thứ tự tính và đáp án cuối**.

> **Điều kiện.** Bài toán có cấu trúc con tối ưu và các bài toán con **trùng lặp**, nên lưu lại để không tính nhiều lần.

## Dãy con tăng dài nhất (LIS)
$dp_i$ là độ dài LIS kết thúc tại $i$: $dp_i = 1 + \\max\\{dp_j : j < i, a_j < a_i\\}$, độ phức tạp $O(n^2)$. Cách $O(n\\log n)$: giữ mảng $t$ với $t_k$ là phần tử cuối nhỏ nhất của dãy tăng độ dài $k+1$.

\`\`\`cpp
vector<int> t;
for (int x : a) {
    auto it = lower_bound(t.begin(), t.end(), x);
    if (it == t.end()) t.push_back(x); else *it = x;
}
// đáp án: t.size()
\`\`\`

## Cái túi 0/1
$dp[w]$ là giá trị lớn nhất với tổng khối lượng $\\le w$. Duyệt $w$ **giảm dần** để mỗi vật chỉ dùng một lần:
\`\`\`cpp
vector<long long> dp(W + 1, 0);
for (int i = 0; i < n; i++)
    for (int w = W; w >= wt[i]; w--)
        dp[w] = max(dp[w], dp[w - wt[i]] + val[i]);
\`\`\`

## Xâu con chung dài nhất (LCS)
$$dp_{i,j} = \\begin{cases} dp_{i-1,j-1} + 1 & s_i = t_j \\\\ \\max(dp_{i-1,j},\\, dp_{i,j-1}) & \\text{ngược lại} \\end{cases}$$

## DP trên bitmask
Khi $n \\le 20$, trạng thái có thể là một tập con. Ví dụ người du lịch (TSP): $dp[\\text{mask}][v]$ là chi phí nhỏ nhất đã thăm tập mask và đang đứng ở $v$, độ phức tạp $O(2^n n^2)$.`,
  },
  {
    id: 'trees',
    subject: 'cs',
    group: 'structures',
    level: 2,
    title: { vi: 'Cây: duyệt, DSU, cây phân đoạn', en: 'Trees: traversal, DSU, segment tree' },
    summary: {
      vi: 'Biểu diễn cây, DFS tính kích thước cây con, Disjoint Set Union, Fenwick và Segment Tree.',
      en: 'Tree representation, subtree sizes by DFS, Disjoint Set Union, Fenwick and segment trees.',
    },
    practice: ['tree-diameter'],
    body: `## Cây là gì
> **Định nghĩa.** Cây là đồ thị vô hướng, liên thông, không có chu trình. Cây $n$ đỉnh có đúng $n - 1$ cạnh và giữa hai đỉnh bất kỳ có đúng một đường đi.

\`\`\`cpp
vector<vector<int>> g(n + 1);
vector<int> sz(n + 1), depth(n + 1);
void dfs(int u, int p) {
    sz[u] = 1;
    for (int v : g[u]) if (v != p) {
        depth[v] = depth[u] + 1;
        dfs(v, u);
        sz[u] += sz[v];
    }
}
\`\`\`

## Disjoint Set Union (DSU)
Quản lý các tập rời nhau: hợp hai tập và hỏi hai phần tử có cùng tập không. Dùng nén đường đi và hợp theo kích thước thì gần như $O(1)$ mỗi thao tác.

\`\`\`cpp
vector<int> par, sz;
int find(int x) { return par[x] == x ? x : par[x] = find(par[x]); }
bool unite(int a, int b) {
    a = find(a); b = find(b);
    if (a == b) return false;
    if (sz[a] < sz[b]) swap(a, b);
    par[b] = a; sz[a] += sz[b];
    return true;
}
\`\`\`

## Cây Fenwick (BIT)
Cập nhật một phần tử và hỏi tổng tiền tố trong $O(\\log n)$, dựa trên bit thấp nhất \`i & -i\`.

## Cây phân đoạn (Segment Tree)
Mỗi nút quản lý một đoạn, nút gốc là $[1, n]$, hai con là hai nửa. Hỗ trợ truy vấn tổng, min, max trên đoạn và cập nhật trong $O(\\log n)$. Với cập nhật cả đoạn, dùng kỹ thuật **lazy propagation**.`,
  },
  {
    id: 'graph',
    subject: 'cs',
    group: 'structures',
    level: 2,
    title: { vi: 'Đồ thị: BFS, DFS, Dijkstra', en: 'Graphs: BFS, DFS, Dijkstra' },
    summary: {
      vi: 'Danh sách kề, thành phần liên thông, đường đi ngắn nhất, sắp xếp tô pô, cây khung nhỏ nhất.',
      en: 'Adjacency lists, connected components, shortest paths, topological sort, minimum spanning trees.',
    },
    practice: ['components', 'shortest-path', 'grid-bfs'],
    body: `## Biểu diễn
Danh sách kề \`vector<vector<int>> g\` tốn $O(n + m)$ bộ nhớ; ma trận kề tốn $O(n^2)$ chỉ hợp khi $n$ nhỏ.

## DFS và thành phần liên thông
\`\`\`cpp
void dfs(int u) {
    vis[u] = true;
    for (int v : g[u]) if (!vis[v]) dfs(v);
}
int comps = 0;
for (int u = 1; u <= n; u++) if (!vis[u]) { comps++; dfs(u); }
\`\`\`

## BFS: đường đi ít cạnh nhất
BFS thăm đỉnh theo khoảng cách tăng dần, nên trên đồ thị không trọng số $\\text{dist}[v]$ là số cạnh ít nhất. Độ phức tạp $O(n + m)$.

## Dijkstra: trọng số không âm
\`\`\`cpp
vector<long long> d(n + 1, LLONG_MAX);
priority_queue<pair<long long,int>, vector<pair<long long,int>>, greater<>> pq;
d[s] = 0; pq.push({0, s});
while (!pq.empty()) {
    auto [du, u] = pq.top(); pq.pop();
    if (du != d[u]) continue;                 // bản cũ, bỏ qua
    for (auto [v, w] : adj[u])
        if (d[u] + w < d[v]) { d[v] = d[u] + w; pq.push({d[v], v}); }
}
\`\`\`
Độ phức tạp $O((n + m)\\log n)$. Có cạnh âm thì dùng Bellman–Ford $O(nm)$.

## Sắp xếp tô pô
Trên đồ thị có hướng không chu trình (DAG), thuật toán Kahn: lần lượt lấy các đỉnh có bán bậc vào bằng 0.

## Cây khung nhỏ nhất
> **Kruskal.** Sắp xếp cạnh theo trọng số tăng dần, thêm cạnh nếu nó nối hai thành phần khác nhau (kiểm tra bằng DSU). Độ phức tạp $O(m\\log m)$.`,
  },
  {
    id: 'convex-hull',
    subject: 'cs',
    group: 'geometry',
    level: 3,
    title: { vi: 'Bao lồi & tích có hướng', en: 'Convex hull & cross product' },
    summary: {
      vi: 'Tích có hướng, kiểm tra hướng quay, thuật toán Andrew (monotone chain), diện tích đa giác.',
      en: 'Cross product, orientation tests, Andrew’s monotone chain and polygon area.',
    },
    practice: ['convex-hull'],
    body: `## Tích có hướng
Với $\\vec u = (x_1, y_1)$ và $\\vec v = (x_2, y_2)$:
$$\\vec u \\times \\vec v = x_1 y_2 - y_1 x_2$$
- Dương: $\\vec v$ nằm bên **trái** $\\vec u$ (quay ngược chiều kim đồng hồ).
- Âm: bên phải. Bằng 0: thẳng hàng.

Dùng số nguyên \`long long\` để tránh sai số dấu phẩy động.

## Diện tích đa giác (công thức dây giày)
$$S = \\frac{1}{2}\\left|\\sum_{i=0}^{n-1} (x_i y_{i+1} - x_{i+1} y_i)\\right|$$

## Thuật toán Andrew
Sắp xếp điểm theo $(x, y)$, dựng bao dưới từ trái sang phải rồi bao trên từ phải sang trái. Khi ba điểm cuối không rẽ trái thì bỏ điểm giữa.

\`\`\`cpp
typedef long long ll;
struct P { ll x, y; bool operator<(const P& o) const { return x < o.x || (x == o.x && y < o.y); } };
ll cross(P o, P a, P b) { return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x); }
vector<P> hull(vector<P> p) {
    sort(p.begin(), p.end());
    p.erase(unique(p.begin(), p.end(), [](P a, P b){ return a.x == b.x && a.y == b.y; }), p.end());
    if (p.size() < 3) return p;
    vector<P> h(2 * p.size()); int k = 0;
    for (size_t i = 0; i < p.size(); i++) {
        while (k >= 2 && cross(h[k-2], h[k-1], p[i]) <= 0) k--;
        h[k++] = p[i];
    }
    for (int i = (int)p.size() - 2, t = k + 1; i >= 0; i--) {
        while (k >= t && cross(h[k-2], h[k-1], p[i]) <= 0) k--;
        h[k++] = p[i];
    }
    h.resize(k - 1);
    return h;   // ngược chiều kim đồng hồ, không có điểm thẳng hàng
}
\`\`\`
Độ phức tạp $O(n\\log n)$, chủ yếu do sắp xếp.

> **Ứng dụng.** Cặp điểm xa nhất (rotating calipers), kiểm tra điểm trong đa giác lồi bằng chặt nhị phân, tối ưu quy hoạch động (convex hull trick).`,
  },
];

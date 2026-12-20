import type { Lecture } from './types';

/** v3.6 lectures: roadmap topics, physics and chemistry by stage (generated from scripts/lectures, edit freely). */
export const EXTRA_LECTURES: Lecture[] = [
  {
    "id": "expected-value-dp",
    "subject": "cs",
    "group": "math-cp",
    "level": 2,
    "title": {
      "vi": "Kỳ vọng (Expected Value) và DP xác suất",
      "en": "Expected value and probability DP"
    },
    "summary": {
      "vi": "Tính chất tuyến tính của kỳ vọng, kỳ vọng số bước, DP ngược trên trạng thái và xích Markov hấp thụ.",
      "en": "Linearity of expectation, expected number of steps, backward DP over states and absorbing Markov chains."
    },
    "body": "## Kỳ vọng là gì\nBiến ngẫu nhiên $X$ nhận giá trị $x_i$ với xác suất $p_i$. Kỳ vọng $E[X] = \\sum_i p_i x_i$ là \"giá trị trung bình nếu lặp thí nghiệm rất nhiều lần\".\n\n> **Tuyến tính của kỳ vọng.** $E[X + Y] = E[X] + E[Y]$ với **mọi** $X, Y$, kể cả khi chúng phụ thuộc nhau. Đây là công cụ mạnh nhất của chủ đề này.\n\n## Kỹ thuật biến chỉ thị\nMuốn tính kỳ vọng của một số lượng, hãy viết nó thành tổng các biến chỉ thị $I_k \\in \\{0, 1\\}$, khi đó $E[\\sum I_k] = \\sum P(I_k = 1)$.\n- Hoán vị ngẫu nhiên $n$ phần tử có bao nhiêu điểm bất động? $I_k = [\\,p_k = k\\,]$, $P = 1/n$, nên kỳ vọng là $n \\cdot 1/n = 1$.\n- Số cặp nghịch thế kỳ vọng: mỗi cặp $(i, j)$ là nghịch thế với xác suất $1/2$, nên kết quả là $\\binom{n}{2}/2$.\n\n## Kỳ vọng số bước: DP ngược\nGọi $E_s$ là số bước kỳ vọng để từ trạng thái $s$ về đích. Nếu từ $s$ đi sang $t$ với xác suất $p_{s,t}$:\n$$E_s = 1 + \\sum_t p_{s,t} E_t, \\qquad E_{\\text{đích}} = 0.$$\nNếu đồ thị trạng thái không có chu trình, tính theo thứ tự ngược tô-pô. Ví dụ \"gieo xúc xắc đến khi đủ 6 mặt\" (coupon collector): khi đã có $k$ mặt, xác suất ra mặt mới là $(6-k)/6$ nên cần trung bình $6/(6-k)$ lần, tổng $6(1 + 1/2 + \\dots + 1/6) = 14{,}7$.\n\n```cpp\n// dp[i] = số bước kỳ vọng để đi từ ô i tới ô n (mỗi bước gieo xúc xắc 1..6)\nvector<double> dp(n + 7, 0);\nfor (int i = n - 1; i >= 0; i--) {\n    double s = 0;\n    for (int d = 1; d <= 6; d++) s += dp[min(n, i + d)];\n    dp[i] = 1 + s / 6;\n}\n```\n\n## Khi có chu trình: hệ phương trình\nNếu trạng thái có thể quay lại chính nó (ví dụ $E_s = 1 + \\tfrac12 E_s + \\tfrac12 E_t$), hãy chuyển vế: $E_s = 2 + E_t$. Tổng quát, đây là một **xích Markov hấp thụ** và ta giải hệ tuyến tính bằng khử Gauss trong $O(n^3)$. Với cấu trúc đặc biệt (trên cây, trên đường thẳng) thường biểu diễn $E_v = a_v E_{cha} + b_v$ để giải trong $O(n)$.\n\n## Kỳ vọng theo modulo\nĐề thường yêu cầu in $P \\cdot Q^{-1} \\bmod 998244353$. Thay mọi phép chia bằng nhân nghịch đảo modulo; mọi biến đổi đại số vẫn đúng.\n\n## Sai lầm hay gặp\n- $E[XY] \\ne E[X]E[Y]$ nếu $X, Y$ không độc lập.\n- $E[1/X] \\ne 1/E[X]$, $E[\\max] \\ne \\max E$.\n- Kỳ vọng của số lớn nhất: dùng $E[X] = \\sum_{k \\ge 1} P(X \\ge k)$ cho $X$ nguyên không âm."
  },
  {
    "id": "li-chao-tree",
    "subject": "cs",
    "group": "dp-adv",
    "level": 3,
    "title": {
      "vi": "Cây Li Chao (Li Chao Tree)",
      "en": "Li Chao tree"
    },
    "summary": {
      "vi": "Lưu tập đường thẳng để truy vấn min/max tại một điểm trong O(log C), không cần hệ số góc đơn điệu.",
      "en": "Store lines to query min/max at a point in O(log C), with no monotonicity required."
    },
    "body": "## Bài toán\nCó các thao tác: thêm đường thẳng $y = kx + m$, và hỏi $\\min_i (k_i x + m_i)$ tại một $x$ nguyên trong $[0, C)$. Convex Hull Trick thường cần hệ số góc hoặc truy vấn đơn điệu; Li Chao thì không.\n\n## Ý tưởng\nXây cây phân đoạn trên miền $x$. Mỗi nút giữ **một** đường thẳng \"thắng ở điểm giữa\" của đoạn. Khi thêm đường mới vào nút $[l, r)$ có $mid$:\n1. So sánh hai đường tại $mid$; đường thấp hơn ở lại nút, đường kia bị đẩy xuống.\n2. Hai đường thẳng cắt nhau tối đa một lần, nên đường bị đẩy chỉ có thể thắng ở **một nửa**: so sánh tại $l$ để biết đi trái hay phải.\n\n> **Độ phức tạp.** Thêm và truy vấn đều $O(\\log C)$. Truy vấn tại $x$: đi từ gốc xuống lá chứa $x$, lấy min các đường gặp trên đường đi.\n\n```cpp\nstruct Line { long long k, m; long long f(long long x) const { return k * x + m; } };\nconst long long INF = 4e18;\nstruct LiChao {\n    int n; vector<Line> t;\n    LiChao(int n) : n(n), t(4 * n, {0, INF}) {}\n    void add(Line nw, int v, int l, int r) {          // [l, r)\n        int mid = (l + r) / 2;\n        bool lef = nw.f(l) < t[v].f(l), m = nw.f(mid) < t[v].f(mid);\n        if (m) swap(t[v], nw);\n        if (r - l == 1) return;\n        if (lef != m) add(nw, 2 * v, l, mid);\n        else add(nw, 2 * v + 1, mid, r);\n    }\n    long long get(int x, int v, int l, int r) {\n        long long res = t[v].f(x);\n        if (r - l == 1) return res;\n        int mid = (l + r) / 2;\n        return min(res, x < mid ? get(x, 2 * v, l, mid) : get(x, 2 * v + 1, mid, r));\n    }\n};\n```\n\n## Biến thể\n- **Đoạn thẳng** (chỉ có hiệu lực trên $[a, b]$): tách thành $O(\\log C)$ nút như cập nhật đoạn, tổng $O(\\log^2 C)$.\n- **Li Chao động** (cấp phát nút khi cần) cho miền $x$ tới $10^9$ hoặc giá trị âm.\n- **Gộp Li Chao trên cây** (merge nhỏ vào lớn) cho DP trên cây dạng $dp_v = \\min_u (dp_u + a_v b_u)$.\n\n## Áp dụng vào DP\n$dp_i = \\min_{j < i} (dp_j + b_j \\cdot a_i)$: sau khi tính $dp_j$, thêm đường $k = b_j$, $m = dp_j$; muốn tính $dp_i$ thì truy vấn tại $x = a_i$. Độ phức tạp $O(n \\log C)$."
  },
  {
    "id": "slope-trick",
    "subject": "cs",
    "group": "dp-adv",
    "level": 3,
    "title": {
      "vi": "Slope Trick",
      "en": "Slope trick"
    },
    "summary": {
      "vi": "Biểu diễn hàm lồi tuyến tính từng khúc bằng hai heap chứa các điểm gãy để tối ưu DP trong O(n log n).",
      "en": "Represent convex piecewise-linear functions by heaps of breakpoints to speed up DP to O(n log n)."
    },
    "body": "## Khi nào dùng\nDP dạng $f_i(x) = \\min_{y \\le x} f_{i-1}(y) + |x - a_i|$ trong đó $f$ là hàm **lồi, tuyến tính từng khúc**, hệ số góc là số nguyên. Thay vì lưu cả mảng giá trị theo $x$, ta lưu **các điểm gãy** (nơi hệ số góc tăng 1).\n\n## Biểu diễn\n- `L`: max-heap các điểm gãy bên trái điểm cực tiểu (hệ số góc âm).\n- `R`: min-heap các điểm gãy bên phải.\n- `minf`: giá trị nhỏ nhất của hàm.\n\n> Hàm $|x - a|$ có một điểm gãy $a$ ở cả hai phía: hệ số góc đổi từ $-1$ sang $+1$.\n\n## Các thao tác cơ bản\n- **Cộng $(x - a)^+ = \\max(0, x - a)$:** `minf += max(0, L.top() - a)`, đẩy `a` vào `L`, rồi chuyển `L.top()` sang `R`.\n- **Cộng $(a - x)^+$:** đối xứng với trên.\n- **Cộng $|x - a|$:** làm cả hai thao tác trên.\n- **Lấy min tiền tố** $g(x) = \\min_{y \\le x} f(y)$: xoá hết `R` (phần bên phải trở thành nằm ngang).\n- **Dịch ngang** $f(x - c)$: cộng \"lazy\" $c$ vào mọi phần tử của heap.\n\n## Ví dụ kinh điển: biến dãy thành không giảm\nCho dãy $a$, mỗi bước tăng hoặc giảm một phần tử đi 1. Tìm số bước ít nhất để dãy không giảm.\n\n```cpp\npriority_queue<long long> L;            // chỉ cần heap trái\nlong long ans = 0;\nfor (long long x : a) {\n    L.push(x);\n    if (L.top() > x) {                  // đỉnh lớn hơn x: phải trả chi phí\n        ans += L.top() - x;\n        L.pop();\n        L.push(x);\n    }\n}\n// ans là đáp án, O(n log n)\n```\n\nVới dãy **tăng ngặt**, thay $a_i$ bằng $a_i - i$ rồi giải như trên.\n\n## Mẹo\n- Viết tay vài hàm lồi nhỏ, vẽ hệ số góc để kiểm tra thao tác trước khi cài.\n- Bài nổi tiếng: CF 713C \"Sonya and Problem Wihtout a Legend\", APIO 2016 \"Fireworks\" (slope trick trên cây, gộp heap)."
  },
  {
    "id": "open-close-interval-dp",
    "subject": "cs",
    "group": "dp-adv",
    "level": 3,
    "title": {
      "vi": "DP mở và đóng khoảng (Open and Close Interval)",
      "en": "Open and close interval DP"
    },
    "summary": {
      "vi": "Duyệt phần tử theo thứ tự giá trị và đếm số \"nhóm đang mở\", giúp đếm hoán vị hay phân nhóm có chi phí phụ thuộc max − min.",
      "en": "Process elements in sorted order and track the number of open groups to count permutations or partitions whose cost depends on max − min."
    },
    "body": "## Bài toán mẫu\nChia $n$ học sinh có điểm $a_i$ thành các nhóm sao cho tổng \"độ lệch\" $\\sum (\\max - \\min)$ của các nhóm không vượt quá $K$. Đếm số cách chia. ($n \\le 200$, $K \\le 1000$.)\n\n## Ý tưởng then chốt\nSắp xếp $a$ tăng dần. Duyệt từ trái sang phải, mỗi nhóm là một **khoảng đang mở** khi đã có phần tử nhỏ nhất nhưng chưa có phần tử lớn nhất.\n\n> **Đóng góp từng bước.** $\\max - \\min = \\sum$ các bước nhảy $a_{i+1} - a_i$ nằm giữa min và max. Vì vậy khi đi từ $a_i$ sang $a_{i+1}$, mỗi nhóm đang mở đóng góp thêm $a_{i+1} - a_i$. Tổng chi phí tăng $j \\cdot (a_{i+1} - a_i)$ với $j$ là số nhóm đang mở.\n\n## Trạng thái\n$dp[i][j][k]$ = số cách xử lý $i$ phần tử đầu, có $j$ nhóm đang mở, tổng chi phí đã tích lũy là $k$.\n\nVới phần tử thứ $i$, cộng trước chi phí $k' = k + j\\,(a_i - a_{i-1})$, rồi có 4 lựa chọn:\n1. Tự tạo một nhóm một mình: $j$ không đổi, 1 cách.\n2. Mở nhóm mới (phần tử là min): $j + 1$, 1 cách.\n3. Gia nhập một nhóm đang mở và giữ nó mở: $j$ cách, $j$ không đổi.\n4. Gia nhập và đóng một nhóm (phần tử là max): $j$ cách, $j - 1$.\n\nĐáp án là $\\sum_{k \\le K} dp[n][0][k]$. Độ phức tạp $O(n^2 K)$.\n\n```cpp\ndp[0][0][0] = 1;\nfor (int i = 0; i < n; i++)\n  for (int j = 0; j <= i; j++)\n    for (int k = 0; k <= K; k++) if (dp[i][j][k]) {\n      long long v = dp[i][j][k];\n      int nk = k + j * (a[i] - (i ? a[i-1] : a[0]));\n      if (nk > K) continue;\n      add(dp[i+1][j][nk], v * (j + 1));          // nhóm một mình + gia nhập giữ mở\n      add(dp[i+1][j+1][nk], v);                   // mở nhóm mới\n      if (j) add(dp[i+1][j-1][nk], v * j);        // đóng một nhóm\n    }\n```\n\n## Mở rộng: đếm hoán vị theo \"connected components\"\nThêm các phần tử theo thứ tự giá trị, mỗi \"thành phần\" là một đoạn liên tiếp trong hoán vị cuối. Phần tử mới có thể: tạo thành phần mới, nối vào đầu hoặc cuối một thành phần, hoặc gộp hai thành phần kề nhau. Kỹ thuật này giải các bài kiểu \"đếm hoán vị có $|p_i - p_{i+1}|$ tổng bằng $K$\" hay JOI \"Skyscraper\"."
  },
  {
    "id": "broken-profile-dp",
    "subject": "cs",
    "group": "dp-adv",
    "level": 3,
    "title": {
      "vi": "Broken Profile DP (DP theo đường viền)",
      "en": "Broken profile DP"
    },
    "summary": {
      "vi": "DP trên lưới hẹp: lưu trạng thái của \"đường viền\" giữa phần đã xử lý và chưa xử lý bằng bitmask, ví dụ đếm cách lát domino.",
      "en": "Grid DP storing the frontier between processed and unprocessed cells as a bitmask, e.g. counting domino tilings."
    },
    "body": "## Bài toán mẫu\nĐếm số cách lát kín lưới $n \\times m$ ($n \\le 10$, $m \\le 1000$) bằng domino $1 \\times 2$.\n\n## DP theo cột (profile đầy đủ)\n$dp[c][mask]$: đã lát xong các cột $< c$, và $mask$ cho biết ô nào của cột $c$ đã bị domino nằm ngang từ cột trước chiếm. Chuyển trạng thái bằng cách thử mọi cách đặt domino trong cột $c$, độ phức tạp khoảng $O(m \\cdot 4^n)$.\n\n## Broken profile: xử lý từng ô\nĐi qua các ô theo thứ tự cột rồi hàng. \"Đường viền\" gồm $n$ ô: phần cuối của cột hiện tại và phần đầu của cột tiếp theo, ghép thành một bitmask $n$ bit. Bit $i$ bằng 1 nghĩa là ô ở hàng $i$ của đường viền đã bị chiếm.\n\nTại ô $(i, c)$ với trạng thái $mask$:\n- Nếu bit $i$ bằng 1: ô đã bị chiếm, xoá bit $i$ (ô của cột sau ở hàng $i$ còn trống), đi tiếp.\n- Nếu bit $i$ bằng 0:\n  - Đặt domino **ngang**: chiếm ô $(i, c+1)$, nên bật bit $i$.\n  - Đặt domino **dọc** nếu $i + 1 < n$ và bit $i+1$ bằng 0: bật bit $i+1$, bit $i$ giữ 0.\n\n> **Độ phức tạp** $O(n \\cdot m \\cdot 2^n)$, nhanh hơn nhiều so với $O(m \\cdot 4^n)$.\n\n```cpp\nvector<long long> dp(1 << n, 0), nd(1 << n);\ndp[0] = 1;\nfor (int c = 0; c < m; c++)\n  for (int i = 0; i < n; i++) {\n    fill(nd.begin(), nd.end(), 0);\n    for (int mask = 0; mask < (1 << n); mask++) if (dp[mask]) {\n      long long v = dp[mask];\n      if (mask >> i & 1) { nd[mask ^ (1 << i)] += v; continue; }\n      nd[mask | (1 << i)] += v;                              // ngang\n      if (i + 1 < n && !(mask >> (i + 1) & 1))\n        nd[mask | (1 << (i + 1))] += v;                      // dọc\n    }\n    swap(dp, nd);\n  }\n// đáp án: dp[0]\n```\n\n## Mở rộng\n- Lưới có ô cấm: ô cấm coi như đã bị chiếm.\n- Bài đường đi Hamilton / chu trình trên lưới: dùng \"plug DP\" với trạng thái phức tạp hơn (lưu cặp ngoặc của các đường cắt qua đường viền)."
  },
  {
    "id": "dfs-tree",
    "subject": "cs",
    "group": "graphs",
    "level": 3,
    "title": {
      "vi": "Cây DFS (DFS Tree) và cạnh ngược",
      "en": "DFS tree and back edges"
    },
    "summary": {
      "vi": "Trên đồ thị vô hướng, DFS chỉ tạo cạnh cây và cạnh ngược. Dùng tính chất này cho cầu, chu trình, đồ thị xương rồng và định hướng cạnh.",
      "en": "On undirected graphs DFS yields only tree edges and back edges; use this for bridges, cycles, cacti and edge orientation."
    },
    "body": "## Tính chất quan trọng\nChạy DFS trên đồ thị **vô hướng** liên thông, các cạnh được duyệt tạo thành cây DFS. Mọi cạnh còn lại đều là **cạnh ngược**: nối một đỉnh với tổ tiên của nó. Không bao giờ có \"cạnh ngang\" giữa hai nhánh khác nhau.\n\n> Lý do: nếu có cạnh $(u, v)$ mà $v$ chưa được thăm khi ta đang ở $u$, DFS sẽ đi theo cạnh đó và biến nó thành cạnh cây.\n\n## Hệ quả\n- **Cầu**: cạnh cây $(p, v)$ là cầu khi và chỉ khi không có cạnh ngược nào từ cây con của $v$ nhảy lên trên $v$. Đếm bằng mảng $low$ hoặc bằng kỹ thuật \"cộng dồn cạnh ngược\": $dp[v]$ = số cạnh ngược vượt qua cạnh $(p, v)$.\n- **Mỗi cạnh ngược tạo đúng một chu trình cơ sở**: cạnh ngược $(u, a)$ cùng đường đi trên cây từ $a$ xuống $u$.\n- **Đồ thị xương rồng** (mỗi cạnh thuộc tối đa một chu trình): mỗi cạnh cây bị phủ bởi tối đa một cạnh ngược.\n\n```cpp\n// dp[v] = số cạnh ngược đi qua cạnh (cha(v), v); dp[v] == 0 nghĩa là cầu\nvoid dfs(int v, int p) {\n    vis[v] = true; dep[v] = dep[p] + 1;\n    for (int u : g[v]) {\n        if (u == p) continue;              // (đồ thị không có cạnh lặp)\n        if (!vis[u]) { dfs(u, v); dp[v] += dp[u]; }\n        else if (dep[u] < dep[v]) dp[v]++;  // cạnh ngược đi lên từ v\n        else dp[v]--;                       // cạnh ngược kết thúc tại v\n    }\n}\n```\n\n## Định hướng cạnh thành đồ thị liên thông mạnh\nĐịnh hướng cạnh cây đi xuống, cạnh ngược đi lên. Kết quả liên thông mạnh khi và chỉ khi đồ thị không có cầu (định lý Robbins).\n\n## Ứng dụng khác\n- Tìm một chu trình bất kỳ, hoặc chu trình độ dài lẻ (cạnh ngược nối hai đỉnh cùng tính chẵn lẻ độ sâu).\n- Bài \"tìm tập độc lập lớn hoặc chu trình dài\": nếu cây DFS có độ sâu lớn thì có chu trình dài, ngược lại các tầng cho tập độc lập.\n- Đồ thị có hướng: có thêm cạnh xuôi và cạnh ngang, dùng cho thuật toán Tarjan tìm thành phần liên thông mạnh."
  },
  {
    "id": "planar-graphs",
    "subject": "cs",
    "group": "graphs",
    "level": 3,
    "title": {
      "vi": "Đồ thị phẳng (Planar Graphs)",
      "en": "Planar graphs"
    },
    "summary": {
      "vi": "Công thức Euler V − E + F = 2, giới hạn số cạnh, đồ thị đối ngẫu, duyệt mặt và tô màu.",
      "en": "Euler's formula V − E + F = 2, edge bounds, dual graphs, face traversal and colouring."
    },
    "body": "## Định nghĩa\nĐồ thị **phẳng** là đồ thị vẽ được trên mặt phẳng sao cho các cạnh không cắt nhau (trừ ở đầu mút). Một cách vẽ như vậy chia mặt phẳng thành các **mặt** (kể cả mặt ngoài vô hạn).\n\n> **Công thức Euler.** Đồ thị phẳng liên thông có $V - E + F = 2$. Với $C$ thành phần liên thông: $V - E + F = 1 + C$.\n\n## Hệ quả quan trọng\n- Nếu $V \\ge 3$ thì $E \\le 3V - 6$ (mỗi mặt có ít nhất 3 cạnh, mỗi cạnh giáp 2 mặt: $3F \\le 2E$).\n- Đồ thị phẳng không có tam giác: $E \\le 2V - 4$.\n- Vì vậy $K_5$ ($E = 10 > 9$) và $K_{3,3}$ ($E = 9 > 8$) không phẳng.\n- **Định lý Kuratowski/Wagner**: đồ thị phẳng khi và chỉ khi không chứa \"bản chia nhỏ\" (hay minor) của $K_5$ hoặc $K_{3,3}$.\n- Luôn có đỉnh bậc $\\le 5$, nên mọi đồ thị phẳng tô được 6 màu bằng tham lam, 5 màu bằng chứng minh ngắn, và 4 màu (định lý bốn màu).\n\n## Ý nghĩa trong lập trình thi đấu\n- $E = O(V)$ nên các thuật toán $O(E \\log V)$ rất nhanh.\n- Đề thường cho lưới, bản đồ, đa giác: đó là đồ thị phẳng.\n\n## Duyệt các mặt\nVới mỗi đỉnh, sắp xếp các cạnh kề theo góc cực. Từ cạnh có hướng $u \\to v$, cạnh tiếp theo trên cùng một mặt là cạnh liền **sau** cạnh $v \\to u$ trong thứ tự góc quanh $v$ (theo chiều kim đồng hồ). Mỗi cạnh có hướng thuộc đúng một mặt, nên tổng $O(E \\log E)$.\n\n## Đồ thị đối ngẫu\nMỗi mặt là một đỉnh, hai mặt kề nhau qua một cạnh thì nối với nhau. Ứng dụng nổi bật: **lát cắt nhỏ nhất** giữa $s$ và $t$ trên lưới phẳng bằng **đường đi ngắn nhất** trên đồ thị đối ngẫu, chỉ cần Dijkstra thay vì luồng cực đại (bài \"Bunny and wolf\", \"chặn đường trên lưới\").\n\n## Bài tập gợi ý\n- Đếm số miền tạo bởi các đoạn thẳng: dùng $F = E - V + 1 + C$.\n- Cắt đôi lưới với chi phí nhỏ nhất bằng Dijkstra trên đối ngẫu."
  },
  {
    "id": "heuristics",
    "subject": "cs",
    "group": "contest",
    "level": 3,
    "title": {
      "vi": "Thuật toán heuristic: leo đồi, ủ nhiệt, beam search",
      "en": "Heuristics: hill climbing, simulated annealing, beam search"
    },
    "summary": {
      "vi": "Các kỹ thuật tìm lời giải \"đủ tốt\" cho bài tối ưu NP-khó trong cuộc thi chấm điểm theo chất lượng (AtCoder Heuristic, Marathon).",
      "en": "Techniques for good-enough answers to NP-hard optimisation tasks in score-based contests (AtCoder Heuristic, Marathon)."
    },
    "body": "## Bối cảnh\nTrong các cuộc thi như **AtCoder Heuristic Contest (AHC)**, Topcoder Marathon hay một số bài \"output only\" của VOI/IOI, đề là bài tối ưu không có thuật toán chính xác đủ nhanh. Điểm phụ thuộc chất lượng lời giải.\n\n## Bộ khung chung\n1. Dựng một lời giải ban đầu nhanh (tham lam, ngẫu nhiên).\n2. Định nghĩa **hàm đánh giá** (score) và **phép biến đổi lân cận** (đổi chỗ 2 phần tử, đảo đoạn 2-opt, dời một điểm...).\n3. Lặp cải thiện cho tới khi hết thời gian.\n\n## Leo đồi (hill climbing)\nThử một biến đổi ngẫu nhiên, chỉ nhận nếu điểm không giảm. Đơn giản nhưng dễ kẹt ở **cực trị địa phương**.\n\n## Ủ nhiệt (simulated annealing)\nNhận cả biến đổi làm điểm xấu đi $\\Delta < 0$ với xác suất $e^{\\Delta / T}$. Nhiệt độ $T$ giảm dần theo thời gian, ban đầu khám phá rộng, cuối cùng chỉ còn leo đồi.\n\n```cpp\ndouble T0 = 2000, T1 = 1;            // tuỳ thang điểm của bài\nauto start = chrono::steady_clock::now();\nwhile (true) {\n    double t = elapsed(start) / TIME_LIMIT; if (t >= 1) break;\n    double T = T0 * pow(T1 / T0, t);  // giảm theo hàm mũ\n    auto mv = random_move(cur);\n    double delta = score_after(cur, mv) - score(cur);\n    if (delta >= 0 || exp(delta / T) > rnd01()) apply(cur, mv);\n    if (score(cur) > best_score) best = cur;\n}\n```\n\n> **Bí quyết.** Tính $\\Delta$ trong $O(1)$ hoặc $O(\\log n)$ thay vì tính lại cả điểm: số vòng lặp mỗi giây quyết định chất lượng.\n\n## Beam search\nDuyệt theo tầng, ở mỗi tầng chỉ giữ $B$ trạng thái tốt nhất (theo hàm đánh giá). $B = 1$ là tham lam; $B$ lớn tốn thời gian nhưng ít bỏ sót. Phù hợp với bài xây lời giải theo từng bước (đặt quân, đi đường).\n\n## Kỹ thuật khác\n- **Multi-start / restart**: chạy lại từ nhiều điểm xuất phát.\n- **Tabu search**: cấm lặp lại các bước vừa đi.\n- **Thuật toán di truyền**: lai ghép các lời giải tốt.\n\n## Lời khuyên khi thi\n- Viết công cụ chấm điểm và sinh test cục bộ ngay từ đầu.\n- Đo số vòng lặp/giây; tối ưu hàm tính $\\Delta$ trước khi tinh chỉnh tham số.\n- Lưu lại lời giải tốt nhất, vì ủ nhiệt có thể kết thúc ở điểm kém hơn."
  },
  {
    "id": "communication-problems",
    "subject": "cs",
    "group": "contest",
    "level": 3,
    "title": {
      "vi": "Bài toán giao tiếp (Communication / Two-run)",
      "en": "Communication problems"
    },
    "summary": {
      "vi": "Hai chương trình (hoặc hai lần chạy) trao đổi thông tin qua một kênh hạn chế: mã hoá, giải mã và tiết kiệm từng bit.",
      "en": "Two programs or two runs exchange information over a limited channel: encoding, decoding and saving bits."
    },
    "body": "## Dạng bài\nBài **giao tiếp** có hai phần: **Alice** (bộ mã hoá) nhìn dữ liệu và gửi một thông điệp giới hạn; **Bob** (bộ giải mã) chỉ thấy thông điệp và phải khôi phục đáp án. Gặp ở IOI (2010 Saveit, 2019 \"Line\", 2023 \"Message\"), JOI Spring Camp, Codeforces \"run twice\".\n\n## Nguyên tắc\n- Đếm thông tin: muốn phân biệt $N$ trường hợp cần ít nhất $\\lceil \\log_2 N \\rceil$ bit.\n- Dùng chung thứ tự hoặc cấu trúc mà cả hai bên tính lại được (ví dụ cây BFS từ một đỉnh cố định, thứ tự sắp xếp, hạt giống ngẫu nhiên cố định).\n- Gửi **sự khác biệt** thay vì giá trị tuyệt đối: hiệu khoảng cách giữa hai đỉnh kề nhau chỉ thuộc $\\{-1, 0, 1\\}$, tốn $\\log_2 3$ bit.\n\n## Ví dụ: IOI 2010 Saveit (ý tưởng)\nCần truyền khoảng cách từ $H \\le 36$ đỉnh mốc tới mọi đỉnh của đồ thị $N \\le 1000$ bằng ít bit.\n1. Gửi cây BFS từ mốc 0: mỗi đỉnh gửi cha của nó ($10$ bit).\n2. Với mỗi mốc $h$ và đỉnh $v$, $d_h(v) - d_h(cha(v)) \\in \\{-1, 0, 1\\}$. Gộp 3 giá trị liên tiếp thành một số cơ số 3 (có 27 khả năng, gửi trong 5 bit).\n3. Bob dựng lại cây và cộng dồn hiệu từ gốc.\n\n## Kỹ thuật mã hoá hay dùng\n- **Cơ số hỗn hợp**: gộp nhiều giá trị nhỏ thành một số lớn để không lãng phí bit lẻ.\n- **Mã hoá tổ hợp**: một tập con $k$ phần tử của $n$ cần $\\log_2 \\binom{n}{k}$ bit; dùng thứ hạng tổ hợp để mã hoá.\n- **Thông tin ngầm**: thứ tự các phần tử, việc có gửi hay không gửi, độ dài thông điệp đều mang thông tin.\n- **Mã sửa lỗi** khi kênh có thể bị đổi bit (IOI 2024 \"Message\": Cleopatra sửa 15 trên 31 bit mỗi gói).\n\n## Lời khuyên\n- Tách hàm mã hoá và giải mã, kiểm tra tự động: mã hoá rồi giải mã, so sánh với dữ liệu gốc trên nhiều test ngẫu nhiên.\n- Tính trước số bit cần dùng và so với giới hạn của đề để chọn chiến lược."
  },
  {
    "id": "primality-factorization",
    "subject": "cs",
    "group": "math-cp",
    "level": 3,
    "title": {
      "vi": "Kiểm tra nguyên tố Miller–Rabin và phân tích Pollard Rho",
      "en": "Miller–Rabin primality and Pollard rho factorisation"
    },
    "summary": {
      "vi": "Kiểm tra số nguyên tố đến 10^18 trong vài chục phép nhân và phân tích thừa số trong khoảng O(n^{1/4}).",
      "en": "Test primality up to 10^18 with a few dozen multiplications and factor numbers in about O(n^{1/4})."
    },
    "body": "## Vì sao cần\nThử chia tới $\\sqrt{n}$ chỉ dùng được khi $n \\le 10^{12}$ hoặc ít. Với $n$ tới $10^{18}$ ta cần thuật toán xác suất.\n\n## Miller–Rabin\nViết $n - 1 = 2^s \\cdot d$ với $d$ lẻ. Với cơ sở $a$, số nguyên tố $n$ luôn thỏa một trong hai: $a^d \\equiv 1$, hoặc $a^{2^r d} \\equiv -1 \\pmod n$ với một $r < s$. Nếu cả hai đều sai thì $n$ chắc chắn là hợp số.\n\n> Với $n < 2^{64}$, thử các cơ sở $\\{2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37\\}$ cho kết quả **chính xác**.\n\n```cpp\nusing u64 = unsigned long long; using u128 = __uint128_t;\nu64 mulmod(u64 a, u64 b, u64 m) { return (u128)a * b % m; }\nu64 power(u64 a, u64 e, u64 m) { u64 r = 1; a %= m; while (e) { if (e & 1) r = mulmod(r, a, m); a = mulmod(a, a, m); e >>= 1; } return r; }\nbool isPrime(u64 n) {\n    if (n < 2) return false;\n    for (u64 p : {2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37}) if (n % p == 0) return n == p;\n    u64 d = n - 1; int s = 0; while (d % 2 == 0) d /= 2, s++;\n    for (u64 a : {2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37}) {\n        u64 x = power(a, d, n);\n        if (x == 1 || x == n - 1) continue;\n        bool comp = true;\n        for (int r = 1; r < s && comp; r++) { x = mulmod(x, x, n); if (x == n - 1) comp = false; }\n        if (comp) return false;\n    }\n    return true;\n}\n```\n\n## Pollard Rho\nXét dãy $x_{k+1} = x_k^2 + c \\pmod n$. Theo modulo một ước nguyên tố $p$ của $n$, dãy lặp lại sau khoảng $\\sqrt{p}$ bước (nghịch lý ngày sinh). Khi $x_i \\equiv x_j \\pmod p$ thì $\\gcd(|x_i - x_j|, n)$ là một ước không tầm thường.\n\n```cpp\nu64 rho(u64 n) {\n    if (n % 2 == 0) return 2;\n    static mt19937_64 rng(42);\n    while (true) {\n        u64 x = rng() % n, y = x, c = rng() % (n - 1) + 1, d = 1;\n        auto f = [&](u64 v) { return (mulmod(v, v, n) + c) % n; };\n        while (d == 1) { x = f(x); y = f(f(y)); d = __gcd(x > y ? x - y : y - x, n); }\n        if (d != n) return d;\n    }\n}\nvoid factor(u64 n, vector<u64>& out) {\n    if (n == 1) return;\n    if (isPrime(n)) { out.push_back(n); return; }\n    u64 d = rho(n); factor(d, out); factor(n / d, out);\n}\n```\n\n## Độ phức tạp và mẹo\n- Miller–Rabin: $O(k \\log n)$ phép nhân modulo.\n- Pollard Rho: kỳ vọng $O(n^{1/4})$ bước cho mỗi ước. Gộp nhiều tích $|x - y|$ rồi mới lấy gcd (Brent) để nhanh hơn.\n- Phép nhân $128$ bit là chỗ chậm nhất; có thể dùng nhân Montgomery."
  },
  {
    "id": "montgomery-barrett",
    "subject": "cs",
    "group": "math-cp",
    "level": 3,
    "title": {
      "vi": "Nhân modulo nhanh: Montgomery và Barrett",
      "en": "Fast modular multiplication: Montgomery and Barrett"
    },
    "summary": {
      "vi": "Thay phép chia lấy dư đắt đỏ bằng phép nhân và dịch bit, tăng tốc các vòng lặp modulo nặng như NTT hay Pollard Rho.",
      "en": "Replace costly modulo division with multiplications and shifts to speed up heavy modular loops such as NTT or Pollard rho."
    },
    "body": "## Vấn đề\nPhép `%` với số chia không phải hằng số biên dịch rất chậm (hàng chục chu kỳ), còn chậm hơn nữa với số 128 bit. Trong NTT, nhân ma trận hay Pollard Rho, đây là nút thắt.\n\n## Rút gọn Barrett\nTính trước $m' = \\lfloor 2^{64} / n \\rfloor$. Khi đó $q = \\lfloor a \\cdot m' / 2^{64} \\rfloor$ xấp xỉ $\\lfloor a / n \\rfloor$ (sai tối đa 1), và $a \\bmod n = a - q n$ (trừ thêm $n$ nếu còn $\\ge n$).\n\n```cpp\nstruct Barrett {\n    unsigned long long n, im;\n    Barrett(unsigned long long n) : n(n), im((unsigned long long)(-1) / n + 1) {}\n    unsigned long long reduce(unsigned long long a) const {      // a < n^2, n < 2^32\n        unsigned long long q = (unsigned long long)(((__uint128_t)a * im) >> 64);\n        unsigned long long r = a - q * n;\n        return r >= n ? r + n : r;   // r có thể \"âm\" do tràn unsigned\n    }\n};\n```\n\n## Nhân Montgomery\nChọn $R = 2^{32}$ (hoặc $2^{64}$) với $\\gcd(R, n) = 1$ ($n$ lẻ). Biểu diễn số $a$ dưới dạng $\\bar a = aR \\bmod n$.\n- Hàm **REDC**$(T) = T R^{-1} \\bmod n$ chỉ dùng nhân, cộng và dịch bit.\n- Tích: $\\text{REDC}(\\bar a \\cdot \\bar b) = \\overline{ab}$.\n\n> Chuyển sang dạng Montgomery một lần ở đầu, làm mọi phép nhân trong dạng đó, chỉ chuyển về ở cuối.\n\n```cpp\nstruct Mont {                     // n lẻ, n < 2^31\n    uint32_t n, nInv, r2;         // nInv = -n^{-1} mod 2^32\n    Mont(uint32_t n) : n(n) {\n        nInv = 1; for (int i = 0; i < 5; i++) nInv *= 2 - n * nInv;   // Newton\n        nInv = -nInv; r2 = (uint64_t)(-(uint64_t)n) % n;           // 2^64 mod n\n    }\n    uint32_t reduce(uint64_t t) const {\n        uint32_t m = (uint32_t)t * nInv;\n        uint32_t r = (t + (uint64_t)m * n) >> 32;\n        return r >= n ? r - n : r;\n    }\n    uint32_t to(uint32_t a) const { return reduce((uint64_t)a * r2); }\n    uint32_t mul(uint32_t a, uint32_t b) const { return reduce((uint64_t)a * b); }\n    uint32_t from(uint32_t a) const { return reduce(a); }\n};\n```\n\n## Khi nào nên dùng\n- Modulo là **biến** (đọc từ input) và vòng lặp có hàng trăm triệu phép nhân.\n- Pollard Rho với $n$ tới $10^{18}$: Montgomery 64 bit nhanh hơn `__int128 %` khoảng 2–4 lần.\n- Nếu modulo là hằng số `constexpr`, trình biên dịch đã tự tối ưu thành phép nhân, không cần cài tay."
  },
  {
    "id": "hungarian-assignment",
    "subject": "cs",
    "group": "graphs",
    "level": 3,
    "title": {
      "vi": "Bài toán phân công: Hungarian và Hopcroft–Karp",
      "en": "Assignment: Hungarian algorithm and Hopcroft–Karp"
    },
    "summary": {
      "vi": "Ghép cặp hai phía có trọng số nhỏ nhất trong O(n³) và ghép cặp cực đại không trọng số trong O(E√V).",
      "en": "Minimum-weight bipartite matching in O(n³) and maximum unweighted matching in O(E√V)."
    },
    "body": "## Hopcroft–Karp: ghép cặp cực đại nhanh\nThuật toán Kuhn tìm từng đường tăng một lần, $O(VE)$. Hopcroft–Karp mỗi pha:\n1. BFS từ mọi đỉnh trái chưa ghép, tính tầng (khoảng cách).\n2. DFS tìm **tập tối đa các đường tăng ngắn nhất rời nhau** theo đúng tầng.\n\n> Chỉ có $O(\\sqrt{V})$ pha, nên tổng $O(E\\sqrt{V})$. Với $V = 10^5$, $E = 2 \\cdot 10^5$ chạy rất nhanh.\n\n```cpp\n// L đỉnh trái 0..n-1, R đỉnh phải 0..m-1, g[u] = danh sách đỉnh phải kề u\nvector<int> dist, mL, mR;\nbool bfs() {\n    queue<int> q; dist.assign(n, -1);\n    for (int u = 0; u < n; u++) if (mL[u] < 0) dist[u] = 0, q.push(u);\n    bool found = false;\n    while (!q.empty()) { int u = q.front(); q.pop();\n        for (int v : g[u]) { int w = mR[v];\n            if (w < 0) found = true;\n            else if (dist[w] < 0) dist[w] = dist[u] + 1, q.push(w); } }\n    return found;\n}\nbool dfs(int u) {\n    for (int v : g[u]) { int w = mR[v];\n        if (w < 0 || (dist[w] == dist[u] + 1 && dfs(w))) { mL[u] = v; mR[v] = u; return true; } }\n    dist[u] = -1; return false;\n}\nint maxMatching() { mL.assign(n, -1); mR.assign(m, -1); int res = 0;\n    while (bfs()) for (int u = 0; u < n; u++) if (mL[u] < 0 && dfs(u)) res++;\n    return res; }\n```\n\n## Bài toán phân công (Assignment)\nCó $n$ người, $n$ việc, chi phí $c_{ij}$. Chọn hoán vị $p$ để $\\sum c_{i, p_i}$ nhỏ nhất.\n\n**Thuật toán Hungarian** duy trì thế vị $u_i, v_j$ với $u_i + v_j \\le c_{ij}$ (bài toán đối ngẫu). Các cạnh \"chặt\" ($u_i + v_j = c_{ij}$) tạo đồ thị con; tìm đường tăng trong đó, nếu không có thì điều chỉnh thế vị bằng lượng $\\delta$ nhỏ nhất để thêm cạnh chặt mới. Độ phức tạp $O(n^3)$.\n\n```cpp\n// a: ma trận (n+1) x (m+1) đánh số từ 1, n <= m. Trả về chi phí nhỏ nhất.\nvector<long long> u(n + 1), v(m + 1); vector<int> p(m + 1), way(m + 1);\nfor (int i = 1; i <= n; i++) {\n    p[0] = i; int j0 = 0; vector<long long> minv(m + 1, INF); vector<char> used(m + 1, 0);\n    do { used[j0] = 1; int i0 = p[j0], j1 = 0; long long delta = INF;\n        for (int j = 1; j <= m; j++) if (!used[j]) {\n            long long cur = a[i0][j] - u[i0] - v[j];\n            if (cur < minv[j]) minv[j] = cur, way[j] = j0;\n            if (minv[j] < delta) delta = minv[j], j1 = j; }\n        for (int j = 0; j <= m; j++)\n            if (used[j]) u[p[j]] += delta, v[j] -= delta; else minv[j] -= delta;\n        j0 = j1; } while (p[j0] != 0);\n    do { int j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);\n}\nlong long cost = -v[0];\n```\n\n## So sánh\n| Thuật toán | Bài toán | Độ phức tạp |\n|---|---|---|\n| Kuhn | Ghép cực đại | $O(VE)$ |\n| Hopcroft–Karp | Ghép cực đại | $O(E\\sqrt V)$ |\n| Hungarian | Ghép hoàn hảo chi phí nhỏ nhất | $O(n^3)$ |\n| Min-cost flow | Tổng quát hơn | chậm hơn |"
  },
  {
    "id": "gomory-hu",
    "subject": "cs",
    "group": "graphs",
    "level": 3,
    "title": {
      "vi": "Cây Gomory–Hu (lát cắt nhỏ nhất mọi cặp)",
      "en": "Gomory–Hu tree (all-pairs min cut)"
    },
    "summary": {
      "vi": "Chỉ với n − 1 lần chạy luồng cực đại, dựng cây có trọng số trả lời lát cắt nhỏ nhất giữa mọi cặp đỉnh.",
      "en": "With n − 1 max-flow runs build a weighted tree that answers the min cut between every pair of vertices."
    },
    "body": "## Bài toán\nCho đồ thị vô hướng có trọng số. Hỏi nhiều lần: lát cắt nhỏ nhất giữa $s$ và $t$ là bao nhiêu? Chạy luồng cho mọi cặp tốn $O(n^2)$ lần luồng.\n\n> **Định lý Gomory–Hu.** Tồn tại một cây $T$ trên cùng tập đỉnh sao cho với mọi $s, t$: min-cut$(s, t)$ bằng **trọng số cạnh nhỏ nhất** trên đường đi từ $s$ tới $t$ trong $T$. Cây này dựng được bằng $n - 1$ lần luồng cực đại.\n\n## Thuật toán Gusfield (đơn giản)\nKhởi tạo $p[i] = 0$ với mọi $i \\ge 1$.\nVới $i = 1 \\dots n-1$:\n1. Chạy luồng cực đại giữa $i$ và $p[i]$ trên **đồ thị gốc**, được giá trị $f$ và tập $S$ (phía của $i$ trong lát cắt).\n2. Thêm cạnh $(i, p[i])$ trọng số $f$ vào cây.\n3. Với mọi $j > i$ mà $p[j] = p[i]$ và $j \\in S$: đặt $p[j] = i$.\n\n```cpp\nvector<int> par(n, 0); vector<array<long long,3>> tree;\nfor (int i = 1; i < n; i++) {\n    Dinic D(n); for (auto [u, v, w] : edges) D.addUndirected(u, v, w);\n    long long f = D.maxflow(i, par[i]);\n    vector<bool> side = D.reachableFromSource();     // BFS trên đồ thị dư\n    tree.push_back({i, par[i], f});\n    for (int j = i + 1; j < n; j++) if (side[j] && par[j] == par[i]) par[j] = i;\n}\n```\n\n## Truy vấn\n- Min-cut$(s, t)$: cạnh nhỏ nhất trên đường đi trong cây, dùng LCA + bảng thưa, hoặc tính sẵn cho mọi cặp bằng DFS $O(n^2)$.\n- Tổng min-cut của mọi cặp: sắp xếp cạnh cây giảm dần, gộp DSU (giống Kruskal), mỗi cạnh trọng số $w$ nối hai tập kích thước $a, b$ đóng góp $w \\cdot a \\cdot b$.\n\n## Ghi chú\n- Chỉ áp dụng cho **đồ thị vô hướng**.\n- Mỗi lần luồng dùng Dinic; với $n \\le 500$, $m \\le 1500$ chạy tốt.\n- Bài mẫu: CF 343E \"Pumping Stations\" (dùng cây Gomory–Hu rồi tham lam)."
  },
  {
    "id": "kd-tree",
    "subject": "cs",
    "group": "geometry",
    "level": 3,
    "title": {
      "vi": "Cây K-D (K-D Tree)",
      "en": "K-D tree"
    },
    "summary": {
      "vi": "Chia không gian theo trục xen kẽ để tìm điểm gần nhất và truy vấn hình chữ nhật trên điểm nhiều chiều.",
      "en": "Split space along alternating axes for nearest-neighbour and rectangle queries on multi-dimensional points."
    },
    "body": "## Cấu trúc\nCây K-D lưu $n$ điểm $k$ chiều. Tại nút độ sâu $d$, chọn trục $d \\bmod k$ (hoặc trục có độ trải rộng lớn nhất), lấy **trung vị** theo trục đó làm nút, các điểm nhỏ hơn sang trái, lớn hơn sang phải. Dựng trong $O(n \\log n)$ với `nth_element`.\n\nMỗi nút lưu thêm hình hộp bao (min/max từng trục) của cây con để cắt nhánh.\n\n```cpp\nstruct P { int x[2]; };\nint K = 2; vector<P> pts; struct Node { int l, r, mn[2], mx[2]; }; vector<Node> t;\nint build(int lo, int hi, int d) {              // [lo, hi)\n    if (lo >= hi) return -1;\n    int mid = (lo + hi) / 2;\n    nth_element(pts.begin() + lo, pts.begin() + mid, pts.begin() + hi,\n        [&](const P& a, const P& b) { return a.x[d] < b.x[d]; });\n    int id = mid; t[id].l = build(lo, mid, d ^ 1); t[id].r = build(mid + 1, hi, d ^ 1);\n    for (int a = 0; a < 2; a++) {\n        t[id].mn[a] = t[id].mx[a] = pts[id].x[a];\n        for (int c : {t[id].l, t[id].r}) if (c >= 0)\n            t[id].mn[a] = min(t[id].mn[a], t[c].mn[a]), t[id].mx[a] = max(t[id].mx[a], t[c].mx[a]);\n    }\n    return id;\n}\n```\n\n## Truy vấn hình chữ nhật\nĐếm (hoặc tính tổng) các điểm trong hình chữ nhật $[x_1, x_2] \\times [y_1, y_2]$:\n- Hộp bao nằm hẳn ngoài → bỏ qua; nằm hẳn trong → lấy giá trị tổng đã lưu.\n- Ngược lại xét điểm tại nút và đệ quy hai con.\n\n> Trong 2 chiều, một truy vấn hình chữ nhật thăm $O(\\sqrt{n})$ nút; tổng quát $O(n^{1 - 1/k})$.\n\n## Điểm gần nhất\nĐi xuống nhánh chứa điểm hỏi trước, cập nhật khoảng cách tốt nhất; chỉ đi nhánh còn lại nếu khoảng cách từ điểm hỏi tới hộp bao của nhánh đó nhỏ hơn kết quả hiện tại. Trung bình rất nhanh với dữ liệu ngẫu nhiên, nhưng trường hợp xấu có thể $O(n)$.\n\n## Thêm điểm động\nThêm vào lá rồi **dựng lại** cây con khi mất cân bằng (scapegoat), hoặc gom $\\sqrt{n}$ điểm mới rồi dựng lại cả cây.\n\n## Khi nào dùng\nTruy vấn hình chữ nhật trực tuyến, điểm gần nhất, hoặc bài 2D có cập nhật mà CDQ/BIT 2D khó áp dụng. Với truy vấn offline, thường có cách nhanh hơn (quét + BIT)."
  },
  {
    "id": "tree-isomorphism-advanced",
    "subject": "cs",
    "group": "structures",
    "level": 3,
    "title": {
      "vi": "Cây nâng cao: băm cây, đẳng cấu, mã Prüfer",
      "en": "Advanced trees: hashing, isomorphism, Prüfer codes"
    },
    "summary": {
      "vi": "Kiểm tra hai cây có cùng hình dạng, đếm cây gắn nhãn bằng mã Prüfer và định lý ma trận cây Kirchhoff.",
      "en": "Check whether two trees have the same shape, count labelled trees with Prüfer codes and Kirchhoff’s matrix-tree theorem."
    },
    "body": "## Đẳng cấu cây có gốc: thuật toán AHU\nGán cho mỗi đỉnh một **mã** phụ thuộc vào tập mã của các con: sắp xếp mã các con, rồi ánh xạ dãy đó sang một số nguyên mới bằng `map<vector<int>, int>`. Hai cây có gốc đẳng cấu khi và chỉ khi mã gốc bằng nhau. Độ phức tạp $O(n \\log n)$.\n\n```cpp\nmap<vector<int>, int> id;\nint encode(int v, int p) {\n    vector<int> ch;\n    for (int u : g[v]) if (u != p) ch.push_back(encode(u, v));\n    sort(ch.begin(), ch.end());\n    auto it = id.find(ch); if (it != id.end()) return it->second;\n    int k = id.size(); id[ch] = k; return k;\n}\n```\n\n**Cây không gốc**: tìm trọng tâm (tối đa 2 trọng tâm), lấy mã tại trọng tâm làm đại diện.\n\n## Băm cây\nThay `map` bằng hàm băm, ví dụ $h(v) = 1 + \\sum_{c} f(h(c))$ với $f$ là một hàm trộn ngẫu nhiên (như `splitmix64`). Dùng để đếm các cây con khác nhau hoặc so sánh nhanh nhiều cây.\n\n## Mã Prüfer\nMỗi cây gắn nhãn $n$ đỉnh tương ứng **một-một** với một dãy $n - 2$ số trong $[1, n]$:\n1. Lặp $n - 2$ lần: xoá lá có nhãn nhỏ nhất, ghi lại nhãn của đỉnh kề với nó.\n2. Đỉnh có bậc $d$ xuất hiện đúng $d - 1$ lần trong dãy.\n\n> **Định lý Cayley.** Số cây gắn nhãn trên $n$ đỉnh là $n^{n-2}$. Số cây mà đỉnh $i$ có bậc $d_i$ là $\\dfrac{(n-2)!}{\\prod (d_i - 1)!}$.\n\n## Định lý ma trận cây (Kirchhoff)\nSố cây khung của đồ thị $G$ bằng **định thức** của ma trận Laplace $L = D - A$ sau khi xoá một hàng và một cột bất kỳ. Tính bằng khử Gauss (theo modulo) trong $O(n^3)$.\n- Với $K_n$ cho $n^{n-2}$, khớp với Cayley.\n- Mở rộng cho đồ thị có hướng (đếm cây khung có gốc) và có trọng số (tổng tích trọng số).\n\n## Ứng dụng\n- Đếm số cây con không đẳng cấu, so sánh cấu trúc phân tử hay cây cú pháp.\n- Bài đếm cây có ràng buộc bậc: dùng công thức Prüfer.\n- Đếm số cây khung theo modulo: Kirchhoff + Gauss."
  },
  {
    "id": "exchange-argument",
    "subject": "cs",
    "group": "paradigms",
    "level": 2,
    "title": {
      "vi": "Lập luận hoán đổi và chứng minh tham lam",
      "en": "Exchange arguments and proving greedy algorithms"
    },
    "summary": {
      "vi": "Cách chứng minh một thứ tự sắp xếp là tối ưu bằng cách so sánh hai phần tử kề nhau, kèm các bài lập lịch kinh điển.",
      "en": "How to prove a sorting order is optimal by comparing adjacent elements, with classic scheduling problems."
    },
    "body": "## Ý tưởng\nGiả sử lời giải tối ưu có hai phần tử kề nhau $a, b$ theo thứ tự \"sai\". Nếu đổi chỗ chúng không làm kết quả tệ đi, thì luôn có lời giải tối ưu theo thứ tự \"đúng\". Lặp lại (như bubble sort) để đưa toàn bộ về thứ tự đó.\n\n> **Công thức.** Tìm điều kiện \"$a$ đứng trước $b$ tốt hơn\" chỉ phụ thuộc vào $a$ và $b$, kiểm tra nó là **thứ tự toàn phần** (bắc cầu), rồi sắp xếp theo điều kiện đó.\n\n## Ví dụ 1: giảm tổng thời gian chờ\nCó $n$ việc, việc $i$ cần $t_i$ phút và có trọng số $w_i$. Thời điểm hoàn thành $C_i$. Tối thiểu $\\sum w_i C_i$.\nXét $a$ rồi $b$ đứng kề nhau, so với $b$ rồi $a$: chỉ hai số hạng thay đổi.\n- $a$ trước: $w_a t_a + w_b (t_a + t_b)$.\n- $b$ trước: $w_b t_b + w_a (t_a + t_b)$.\n\n$a$ trước tốt hơn khi $w_b t_a < w_a t_b$, tức $\\dfrac{t_a}{w_a} < \\dfrac{t_b}{w_b}$ (quy tắc Smith).\n\n```cpp\nsort(jobs.begin(), jobs.end(), [](const Job& a, const Job& b) {\n    return (long long)a.t * b.w < (long long)b.t * a.w;   // tránh chia số thực\n});\n```\n\n## Ví dụ 2: ghép xâu cho số lớn nhất\nGhép các số thành một số lớn nhất: $a$ trước $b$ khi `a + b > b + a` (so sánh xâu). Cần chứng minh quan hệ này bắc cầu.\n\n## Ví dụ 3: hạn chót và lợi nhuận\nMỗi việc dài 1 đơn vị, có hạn chót $d_i$ và lợi nhuận $p_i$. Chọn tập việc làm kịp hạn để tổng lợi nhuận lớn nhất: duyệt theo hạn chót tăng dần, dùng min-heap giữ các việc đã chọn; nếu số việc vượt hạn chót hiện tại thì bỏ việc lợi nhuận nhỏ nhất.\n\n## Ví dụ 4: Johnson cho 2 máy\nMỗi việc làm trên máy A rồi máy B. Việc có $a_i < b_i$ làm trước, sắp $a$ tăng dần; các việc còn lại làm sau, sắp $b$ giảm dần.\n\n## Cảnh báo\n- Bộ so sánh phải là **strict weak ordering**, nếu không `sort` có thể lỗi.\n- Dùng nhân chéo số nguyên thay cho chia số thực để tránh sai số.\n- Khi tham lam sai, thử phản ví dụ nhỏ bằng duyệt trâu (stress test)."
  },
  {
    "id": "amortized-analysis",
    "subject": "cs",
    "group": "basics",
    "level": 2,
    "title": {
      "vi": "Phân tích khấu hao và phương pháp thế năng",
      "en": "Amortised analysis and the potential method"
    },
    "summary": {
      "vi": "Vì sao vector::push_back, ngăn xếp đơn điệu hay DSU nhanh dù có thao tác tốn kém: phương pháp tổng, ngân hàng và thế năng.",
      "en": "Why vector::push_back, monotonic stacks or DSU are fast despite occasional costly steps: aggregate, banker and potential methods."
    },
    "body": "## Vấn đề\nMột số thao tác thỉnh thoảng rất đắt, nhưng **trung bình trên cả dãy** lại rẻ. Phân tích khấu hao đo chi phí trung bình trong trường hợp xấu nhất của cả dãy thao tác (không phải trung bình xác suất).\n\n## Phương pháp tổng\nTính tổng chi phí của $n$ thao tác rồi chia cho $n$.\n- **Ngăn xếp đơn điệu**: mỗi phần tử được đẩy vào một lần và lấy ra tối đa một lần, tổng $O(n)$ dù có vòng `while` bên trong.\n- **Hai con trỏ**: mỗi con trỏ chỉ tiến, tổng $O(n)$.\n\n## Phương pháp ngân hàng\nMỗi thao tác rẻ \"gửi tiết kiệm\" vài đồng để trả cho thao tác đắt sau này.\n- `vector::push_back` nhân đôi dung lượng khi đầy. Mỗi lần thêm trả 3 đồng: 1 cho chính nó, 2 gửi lại để chép phần tử khi mở rộng. Vì vậy mỗi thao tác $O(1)$ khấu hao.\n\n## Phương pháp thế năng\nĐịnh nghĩa hàm thế năng $\\Phi \\ge 0$ của cấu trúc, $\\Phi_0 = 0$. Chi phí khấu hao $\\hat c_i = c_i + \\Phi_i - \\Phi_{i-1}$.\n\n> $\\sum c_i = \\sum \\hat c_i - \\Phi_n + \\Phi_0 \\le \\sum \\hat c_i$. Nếu mỗi $\\hat c_i = O(1)$ thì tổng thực tế $O(n)$.\n\nVí dụ **bộ đếm nhị phân** (tăng 1): chọn $\\Phi$ = số bit 1. Một lần tăng làm $t$ bit 1 thành 0 và một bit 0 thành 1: $c = t + 1$, $\\Delta\\Phi = 1 - t$, nên $\\hat c = 2$.\n\n## Ví dụ trong lập trình thi đấu\n| Cấu trúc | Khấu hao |\n|---|---|\n| vector, deque mở rộng | $O(1)$ |\n| Ngăn xếp/deque đơn điệu | $O(1)$ mỗi phần tử |\n| DSU nén đường + hợp theo hạng | $O(\\alpha(n))$ |\n| Splay tree | $O(\\log n)$ (thế năng $\\sum \\log$ kích thước) |\n| Gộp nhỏ vào lớn | $O(\\log n)$ mỗi phần tử |\n| KMP (hàm tiền tố) | $O(n)$ tổng |\n\n## Cẩn thận\n- Khấu hao không bảo đảm từng thao tác nhanh: không dùng được khi cần **rollback** (ví dụ DSU nén đường không hoàn tác được) hoặc cấu trúc **bền vững** (persistent), vì thao tác đắt có thể bị lặp lại nhiều lần."
  },
  {
    "id": "polygon-geometry",
    "subject": "cs",
    "group": "geometry",
    "level": 2,
    "title": {
      "vi": "Đa giác: diện tích, định lý Pick, cắt đa giác",
      "en": "Polygons: area, Pick’s theorem and clipping"
    },
    "summary": {
      "vi": "Công thức dây giày, kiểm tra điểm trong đa giác, định lý Pick cho điểm nguyên và cắt đa giác Sutherland–Hodgman.",
      "en": "Shoelace formula, point-in-polygon tests, Pick’s theorem for lattice points and Sutherland–Hodgman clipping."
    },
    "body": "## Diện tích: công thức dây giày\nĐa giác đỉnh $(x_0, y_0), \\dots, (x_{n-1}, y_{n-1})$ theo thứ tự:\n$$2S = \\left|\\sum_{i} (x_i y_{i+1} - x_{i+1} y_i)\\right|.$$\nDấu của tổng (trước khi lấy trị tuyệt đối) cho biết chiều: dương là ngược chiều kim đồng hồ.\n\n```cpp\nlong long area2(const vector<pair<long long,long long>>& p) {\n    long long s = 0; int n = p.size();\n    for (int i = 0; i < n; i++) { auto [x1, y1] = p[i]; auto [x2, y2] = p[(i + 1) % n]; s += x1 * y2 - x2 * y1; }\n    return llabs(s);                      // = 2 * diện tích\n}\n```\n\n## Định lý Pick\nVới đa giác có các đỉnh nguyên (không tự cắt):\n$$S = I + \\frac{B}{2} - 1,$$\ntrong đó $I$ là số điểm nguyên **bên trong**, $B$ là số điểm nguyên **trên biên**. Số điểm nguyên trên cạnh nối hai đỉnh $(x_1, y_1)$, $(x_2, y_2)$ (không tính đầu mút sau) là $\\gcd(|x_2 - x_1|, |y_2 - y_1|)$.\n\n> Suy ra $I = \\dfrac{2S - B + 2}{2}$: đếm điểm nguyên bên trong mà không cần duyệt.\n\n## Điểm trong đa giác\n- **Ray casting**: bắn tia ngang sang phải, đếm số cạnh cắt qua; lẻ là bên trong. Cẩn thận điểm nằm trên cạnh và tia đi qua đỉnh (quy ước nửa mở $y_1 \\le y < y_2$).\n- Đa giác **lồi**: chặt nhị phân theo góc từ đỉnh $0$, $O(\\log n)$ mỗi truy vấn.\n\n## Cắt đa giác (Sutherland–Hodgman)\nCắt đa giác bởi một nửa mặt phẳng: duyệt từng cạnh $P \\to Q$:\n- $P$ trong, $Q$ trong: thêm $Q$.\n- $P$ trong, $Q$ ngoài: thêm giao điểm.\n- $P$ ngoài, $Q$ trong: thêm giao điểm rồi $Q$.\n- Cả hai ngoài: không thêm.\n\nCắt lần lượt bởi mọi cạnh của một đa giác lồi để được **giao của đa giác với đa giác lồi** trong $O(nm)$. Với giao của nhiều nửa mặt phẳng dùng thuật toán $O(n \\log n)$ ở bài \"Half-plane intersection\".\n\n## Bài tập gợi ý\n- Đếm điểm nguyên trong tam giác có đỉnh nguyên (Pick).\n- Diện tích phần chung của hai đa giác lồi."
  },
  {
    "id": "polynomial-advanced",
    "subject": "cs",
    "group": "math-cp",
    "level": 3,
    "title": {
      "vi": "Đa thức nâng cao: Bostan–Mori, đánh giá đa điểm, lặp Newton",
      "en": "Advanced polynomials: Bostan–Mori, multipoint evaluation, Newton iteration"
    },
    "summary": {
      "vi": "Tìm hệ số thứ N của phân thức hữu tỉ trong O(k log k log N), đánh giá đa thức tại nhiều điểm và nâng nghiệm bằng lặp Newton (Hensel).",
      "en": "Find the N-th coefficient of a rational series in O(k log k log N), evaluate at many points and lift roots with Newton (Hensel) iteration."
    },
    "body": "## Bostan–Mori: hệ số thứ N của P(x)/Q(x)\nDãy truy hồi tuyến tính bậc $k$ có hàm sinh $P(x)/Q(x)$ với $\\deg Q = k$. Muốn tìm $[x^N] \\dfrac{P(x)}{Q(x)}$ với $N$ tới $10^{18}$.\n\n> Nhân cả tử và mẫu với $Q(-x)$: mẫu mới $Q(x)Q(-x)$ chỉ còn các lũy thừa chẵn, tức là $V(x^2)$. Tách tử $U(x) = P(x)Q(-x)$ thành phần chẵn và lẻ, rồi chỉ giữ phần có cùng tính chẵn lẻ với $N$:\n$$[x^N]\\frac{P(x)}{Q(x)} = [x^{\\lfloor N/2 \\rfloor}]\\frac{U_{N \\bmod 2}(x)}{V(x)}.$$\n\nMỗi bước giảm $N$ một nửa và tốn một phép nhân đa thức bậc $k$ (NTT), tổng $O(k \\log k \\log N)$. Nhanh và đơn giản hơn Kitamasa.\n\n```cpp\n// P, Q: hệ số theo modulo 998244353, Q[0] != 0. Trả về [x^N] P/Q.\nlong long bostanMori(vector<long long> P, vector<long long> Q, long long N) {\n    while (N > 0) {\n        vector<long long> Qm = Q;\n        for (size_t i = 1; i < Qm.size(); i += 2) Qm[i] = (MOD - Qm[i]) % MOD;\n        auto U = multiply(P, Qm), V = multiply(Q, Qm);\n        P.clear(); Q.clear();\n        for (size_t i = N & 1; i < U.size(); i += 2) P.push_back(U[i]);\n        for (size_t i = 0; i < V.size(); i += 2) Q.push_back(V[i]);\n        N >>= 1;\n    }\n    return P[0] * inverse(Q[0]) % MOD;\n}\n```\n\n## Đánh giá đa điểm\nTính $f(x_1), \\dots, f(x_m)$ với $\\deg f = n$. Dựng **cây tích**: lá là $(x - x_i)$, nút trong là tích hai con. Đi từ gốc xuống, tại mỗi nút lấy $f \\bmod$ (đa thức của nút). Ở lá, phần dư chính là $f(x_i)$. Độ phức tạp $O(n \\log^2 n)$. Phép ngược lại là **nội suy nhanh**.\n\n## Lặp Newton cho chuỗi lũy thừa\nMuốn tìm chuỗi $G$ với $F(G) = 0$ (ví dụ nghịch đảo, căn bậc hai, logarit, mũ). Nếu đã có $G_k$ đúng tới $x^k$ thì\n$$G_{2k} = G_k - \\frac{F(G_k)}{F'(G_k)} \\pmod{x^{2k}}.$$\n- Nghịch đảo $1/A$: $G \\leftarrow G(2 - AG)$.\n- Căn bậc hai: $G \\leftarrow \\tfrac12 (G + A/G)$.\nMỗi bước gấp đôi số hệ số đúng, tổng chi phí chỉ gấp hằng số lần một phép nhân: $O(n \\log n)$.\n\n## Bổ đề Hensel\nPhiên bản số học của lặp Newton: nếu $f(a) \\equiv 0 \\pmod{p^k}$ và $f'(a) \\not\\equiv 0 \\pmod p$, thì\n$$a' = a - f(a) \\cdot f'(a)^{-1} \\pmod{p^{2k}}$$\nlà nghiệm theo modulo $p^{2k}$. Ứng dụng: tìm căn bậc hai, nghịch đảo modulo $2^{64}$ (như trong Montgomery), giải phương trình theo modulo lũy thừa nguyên tố."
  },
  {
    "id": "m-wilson-carmichael",
    "subject": "math",
    "group": "number",
    "level": 2,
    "title": {
      "vi": "Định lý Wilson, hàm Carmichael và số giả nguyên tố",
      "en": "Wilson’s theorem, the Carmichael function and pseudoprimes"
    },
    "summary": {
      "vi": "(p − 1)! ≡ −1 (mod p), số mũ nhỏ nhất λ(n) làm mọi a^λ ≡ 1, và vì sao kiểm tra Fermat có thể bị đánh lừa.",
      "en": "(p − 1)! ≡ −1 (mod p), the least exponent λ(n) with a^λ ≡ 1, and why the Fermat test can be fooled."
    },
    "body": "## Định lý Wilson\n> $p$ là số nguyên tố khi và chỉ khi $(p-1)! \\equiv -1 \\pmod p$.\n\n**Chứng minh (chiều thuận).** Trong $\\{1, 2, \\dots, p-1\\}$ mỗi phần tử có nghịch đảo duy nhất. Chỉ $1$ và $p - 1$ là nghịch đảo của chính nó (vì $x^2 \\equiv 1 \\Rightarrow x \\equiv \\pm 1$). Ghép các cặp còn lại, tích mỗi cặp bằng 1, nên $(p-1)! \\equiv 1 \\cdot (p-1) \\equiv -1$.\n\n**Chiều ngược.** Nếu $n = ab$ với $1 < a < n$ thì $a \\mid (n-1)!$ nên $(n-1)! \\not\\equiv -1 \\pmod a$.\n\nHệ quả: với $p$ nguyên tố lẻ, $\\left(\\left(\\tfrac{p-1}{2}\\right)!\\right)^2 \\equiv (-1)^{\\frac{p+1}{2}} \\pmod p$. Khi $p \\equiv 1 \\pmod 4$, $\\left(\\tfrac{p-1}{2}\\right)!$ là một căn bậc hai của $-1$.\n\n## Hàm Carmichael $\\lambda(n)$\n$\\lambda(n)$ là số mũ **nhỏ nhất** sao cho $a^{\\lambda(n)} \\equiv 1 \\pmod n$ với mọi $a$ nguyên tố cùng nhau với $n$.\n- $\\lambda(p^k) = \\varphi(p^k)$ với $p$ lẻ; $\\lambda(2) = 1$, $\\lambda(4) = 2$, $\\lambda(2^k) = 2^{k-2}$ khi $k \\ge 3$.\n- $\\lambda(\\text{lcm}) $: $\\lambda(n) = \\text{lcm}(\\lambda(p_1^{k_1}), \\lambda(p_2^{k_2}), \\dots)$.\n- Luôn có $\\lambda(n) \\mid \\varphi(n)$. Ví dụ $\\lambda(15) = \\text{lcm}(2, 4) = 4$ trong khi $\\varphi(15) = 8$.\n\n## Số giả nguyên tố và số Carmichael\nKiểm tra Fermat: nếu $a^{n-1} \\not\\equiv 1 \\pmod n$ thì $n$ là hợp số. Nhưng có hợp số vượt qua kiểm tra với mọi $a$: **số Carmichael**.\n\n> **Tiêu chuẩn Korselt.** $n$ là số Carmichael khi và chỉ khi $n$ là hợp số, không có ước chính phương, và $p - 1 \\mid n - 1$ với mọi ước nguyên tố $p$ của $n$ (tương đương $\\lambda(n) \\mid n - 1$).\n\nSố Carmichael nhỏ nhất: $561 = 3 \\cdot 11 \\cdot 17$ ($2, 10, 16$ đều chia hết $560$). Vì vậy trong lập trình người ta dùng Miller–Rabin.\n\n## Bài tập\n1. Tìm số dư của $(p-1)!$ khi chia cho $p$ với $p = 101$.\n2. Chứng minh $n > 4$ hợp số thì $(n-1)! \\equiv 0 \\pmod n$.\n3. Tính $\\lambda(1000)$."
  },
  {
    "id": "m-binomial-identities",
    "subject": "math",
    "group": "combinatorics",
    "level": 2,
    "title": {
      "vi": "Đẳng thức tổ hợp: Vandermonde, cây gậy khúc côn cầu, đếm hai cách",
      "en": "Binomial identities: Vandermonde, hockey stick, double counting"
    },
    "summary": {
      "vi": "Các đẳng thức nhị thức hay gặp và kỹ thuật chứng minh bằng đếm hai cách thay cho biến đổi đại số.",
      "en": "Frequently used binomial identities and proofs by double counting instead of algebra."
    },
    "body": "## Đẳng thức cơ bản\n- Đối xứng: $\\binom{n}{k} = \\binom{n}{n-k}$.\n- Pascal: $\\binom{n}{k} = \\binom{n-1}{k-1} + \\binom{n-1}{k}$.\n- Tổng một hàng: $\\sum_k \\binom{n}{k} = 2^n$; tổng đan dấu bằng $0$ (với $n \\ge 1$).\n- Rút gọn: $k\\binom{n}{k} = n\\binom{n-1}{k-1}$, suy ra $\\sum_k k\\binom{n}{k} = n 2^{n-1}$.\n\n## Đẳng thức \"cây gậy khúc côn cầu\" (hockey stick)\n> $\\displaystyle\\sum_{i=r}^{n} \\binom{i}{r} = \\binom{n+1}{r+1}.$\n\n**Đếm hai cách.** Chọn $r + 1$ số từ $\\{1, \\dots, n+1\\}$. Phân loại theo số lớn nhất $i + 1$: còn lại chọn $r$ số từ $i$ số nhỏ hơn, có $\\binom{i}{r}$ cách. Trên tam giác Pascal, các số hạng nằm trên một đường chéo, còn tổng nằm lệch xuống, giống hình cây gậy.\n\n## Đẳng thức Vandermonde\n> $\\displaystyle\\sum_{k} \\binom{m}{k}\\binom{n}{r-k} = \\binom{m+n}{r}.$\n\n**Đếm hai cách.** Chọn $r$ người từ $m$ nam và $n$ nữ; phân loại theo số nam $k$ được chọn. Trường hợp đặc biệt $m = n = r$: $\\sum_k \\binom{n}{k}^2 = \\binom{2n}{n}$.\n\n## Kỹ thuật đếm hai cách\nĐể chứng minh $A = B$, tìm một tập hợp và đếm số phần tử theo hai cách khác nhau, một cách ra $A$, một cách ra $B$.\nVí dụ: $\\sum_k k\\binom{n}{k}^2 = n\\binom{2n-1}{n-1}$. Chọn ủy ban $n$ người từ $n$ nam, $n$ nữ, rồi chọn chủ tịch là một nam trong ủy ban.\n\n## Hàm sinh\n$(1+x)^m (1+x)^n = (1+x)^{m+n}$: so sánh hệ số $x^r$ hai vế cho ngay Vandermonde. Hàm sinh là cách \"cơ học\" khi không nghĩ ra cách đếm.\n\n## Bài tập\n1. Tính $\\sum_{k=0}^{n} \\binom{n}{k}\\binom{n}{k+1}$.\n2. Chứng minh $\\sum_{k} \\binom{n}{2k} = 2^{n-1}$.\n3. Tính $\\binom{3}{3} + \\binom{4}{3} + \\dots + \\binom{10}{3}$."
  },
  {
    "id": "m-geometry-lengths",
    "subject": "math",
    "group": "geometry",
    "level": 2,
    "title": {
      "vi": "Định lý Thales, Stewart và công thức Brahmagupta",
      "en": "Thales, Stewart and Brahmagupta"
    },
    "summary": {
      "vi": "Tỉ lệ đoạn thẳng với đường song song, độ dài đường nối đỉnh với cạnh đối diện, và diện tích tứ giác nội tiếp.",
      "en": "Ratios from parallel lines, the length of a cevian, and the area of a cyclic quadrilateral."
    },
    "body": "## Định lý Thales\n> Một đường thẳng song song với cạnh $BC$ của tam giác $ABC$, cắt $AB$ tại $M$ và $AC$ tại $N$, thì $\\dfrac{AM}{AB} = \\dfrac{AN}{AC} = \\dfrac{MN}{BC}$.\n\nChiều đảo cũng đúng: nếu $\\dfrac{AM}{MB} = \\dfrac{AN}{NC}$ thì $MN \\parallel BC$. Một phiên bản khác của \"định lý Thales\" (góc nội tiếp chắn nửa đường tròn bằng $90^\\circ$) thường dùng để chứng minh vuông góc.\n\n**Hệ quả — tính chất đường phân giác.** Phân giác trong từ $A$ cắt $BC$ tại $D$ thì $\\dfrac{DB}{DC} = \\dfrac{AB}{AC}$.\n\n## Định lý Stewart\nCho tam giác với $a = BC$, $b = CA$, $c = AB$, điểm $D$ trên $BC$ với $BD = m$, $DC = n$ ($m + n = a$), $AD = d$:\n$$b^2 m + c^2 n = a(d^2 + mn).$$\nGhi nhớ: \"man + dad = bmb + cnc\".\n\nHệ quả:\n- **Đường trung tuyến**: $m = n = a/2$ cho $m_a^2 = \\dfrac{2b^2 + 2c^2 - a^2}{4}$.\n- **Đường phân giác**: kết hợp với tính chất phân giác cho $\\ell_a^2 = bc\\left(1 - \\dfrac{a^2}{(b+c)^2}\\right)$.\n\n## Công thức Brahmagupta\n> Tứ giác **nội tiếp** có các cạnh $a, b, c, d$ và nửa chu vi $s$ có diện tích\n$$S = \\sqrt{(s-a)(s-b)(s-c)(s-d)}.$$\n\nCho $d = 0$ ta được **công thức Heron** của tam giác. Với tứ giác bất kỳ (công thức Bretschneider) phải trừ thêm $abcd\\cos^2\\frac{\\alpha + \\gamma}{2}$, nên tứ giác nội tiếp có diện tích **lớn nhất** khi cố định bốn cạnh.\n\n## Ví dụ\nTam giác $5, 6, 7$: trung tuyến tới cạnh $7$ có $m^2 = \\dfrac{2\\cdot 25 + 2\\cdot 36 - 49}{4} = \\dfrac{73}{4}$.\n\n## Bài tập\n1. Tứ giác nội tiếp cạnh $3, 4, 5, 6$: tính diện tích.\n2. Chứng minh công thức đường trung tuyến bằng vectơ."
  },
  {
    "id": "m-miquel-butterfly",
    "subject": "math",
    "group": "geometry",
    "level": 3,
    "title": {
      "vi": "Định lý Miquel và định lý con bướm",
      "en": "Miquel’s theorem and the butterfly theorem"
    },
    "summary": {
      "vi": "Ba đường tròn đồng quy tại điểm Miquel, và định lý con bướm về trung điểm của dây cung.",
      "en": "Three circles concurrent at the Miquel point, and the butterfly theorem about the midpoint of a chord."
    },
    "body": "## Định lý Miquel\n> Cho tam giác $ABC$ và các điểm $D \\in BC$, $E \\in CA$, $F \\in AB$. Ba đường tròn $(AEF)$, $(BFD)$, $(CDE)$ đi qua một điểm chung $M$ (**điểm Miquel**).\n\n**Chứng minh.** Gọi $M$ là giao điểm thứ hai của $(AEF)$ và $(BFD)$. Dùng góc nội tiếp (góc định hướng modulo $180^\\circ$):\n$\\angle(MD, MF) = \\angle(BD, BF)$ và $\\angle(MF, ME) = \\angle(AF, AE)$. Cộng lại: $\\angle(MD, ME) = \\angle(BC, BA) + \\angle(AB, AC) = \\angle(CB, CA)$. Vậy $M, D, C, E$ cùng nằm trên một đường tròn.\n\n## Tứ giác toàn phần và điểm Miquel\nBốn đường thẳng ở vị trí tổng quát tạo 4 tam giác. **Bốn đường tròn ngoại tiếp** các tam giác đó đi qua một điểm chung, cũng gọi là điểm Miquel. Điểm này là tâm của phép vị tự quay biến cạnh này thành cạnh kia, rất hay dùng trong bài thi.\n\n## Định lý con bướm\n> Gọi $M$ là trung điểm dây cung $PQ$ của một đường tròn. Qua $M$ kẻ hai dây $AB$ và $CD$. $AD$ và $BC$ cắt $PQ$ lần lượt tại $X$, $Y$. Khi đó $M$ cũng là trung điểm của $XY$.\n\n**Ý tưởng chứng minh.** Đặt $MX = x$, $MY = y$, $MP = MQ = a$. Biểu diễn tỉ số $\\dfrac{XP \\cdot XQ}{MX^2}$ qua tỉ số diện tích của các tam giác $AMX$, $DMX$ (dùng định lý sin), làm tương tự với $Y$ và các tam giác $BMY$, $CMY$. Nhờ phương tích $MA \\cdot MB = MC \\cdot MD = a^2$, hai tỉ số bằng nhau:\n$$\\frac{a^2 - x^2}{x^2} = \\frac{a^2 - y^2}{y^2},$$\nsuy ra $x = y$. Một cách khác gọn hơn dùng hình học xạ ảnh (phép đối hợp trên đường thẳng $PQ$).\n\n## Áp dụng\n- Chứng minh bốn điểm cùng thuộc một đường tròn: tìm điểm Miquel.\n- Bài có trung điểm dây cung và hai dây đi qua nó: nghĩ tới định lý con bướm.\n\n## Bài tập\n1. Chứng minh rằng nếu $D, E, F$ thẳng hàng thì điểm Miquel nằm trên đường tròn ngoại tiếp $ABC$.\n2. Phát biểu định lý con bướm cho trường hợp $M$ không phải trung điểm (dạng tỉ số)."
  },
  {
    "id": "m-markov-chains",
    "subject": "math",
    "group": "combinatorics",
    "level": 3,
    "title": {
      "vi": "Xích Markov và bước đi ngẫu nhiên",
      "en": "Markov chains and random walks"
    },
    "summary": {
      "vi": "Ma trận chuyển trạng thái, phân phối dừng, xác suất hấp thụ và bài toán người đánh bạc phá sản.",
      "en": "Transition matrices, stationary distributions, absorption probabilities and the gambler’s ruin."
    },
    "body": "## Định nghĩa\n**Xích Markov** là dãy trạng thái $X_0, X_1, \\dots$ mà trạng thái tiếp theo chỉ phụ thuộc trạng thái hiện tại:\n$P(X_{t+1} = j \\mid X_t = i, \\text{quá khứ}) = p_{ij}$. Ma trận $P = (p_{ij})$ có mỗi hàng tổng bằng 1.\n\nPhân phối sau $t$ bước: $\\pi_t = \\pi_0 P^t$. Tính $P^t$ bằng lũy thừa nhị phân ma trận.\n\n## Phân phối dừng\n$\\pi$ là phân phối dừng nếu $\\pi P = \\pi$. Với xích hữu hạn, liên thông và không tuần hoàn, $\\pi_t \\to \\pi$ bất kể $\\pi_0$.\n\n> Bước đi ngẫu nhiên trên đồ thị vô hướng liên thông (đi sang đỉnh kề ngẫu nhiên) có phân phối dừng $\\pi_v = \\dfrac{\\deg v}{2|E|}$.\n\n## Bài toán người đánh bạc phá sản\nCó $k$ đồng, mỗi ván thắng 1 đồng với xác suất $p$, thua 1 đồng với xác suất $q = 1 - p$. Dừng khi còn 0 hoặc đạt $N$. Gọi $a_k$ là xác suất đạt $N$:\n$$a_k = p\\,a_{k+1} + q\\,a_{k-1},\\quad a_0 = 0,\\ a_N = 1.$$\n- $p = q = \\tfrac12$: $a_k = k / N$.\n- $p \\ne q$: $a_k = \\dfrac{1 - (q/p)^k}{1 - (q/p)^N}$.\n\nSố ván kỳ vọng khi $p = \\tfrac12$: $E_k = k(N - k)$.\n\n## Xích hấp thụ\nChia trạng thái thành tạm thời $T$ và hấp thụ $A$. Viết $P = \\begin{pmatrix} Q & R \\\\ 0 & I \\end{pmatrix}$.\n- Ma trận cơ bản $F = (I - Q)^{-1}$: $F_{ij}$ là số lần kỳ vọng ghé $j$ khi xuất phát từ $i$.\n- Xác suất bị hấp thụ: $B = FR$. Số bước kỳ vọng: $F \\mathbf{1}$.\n\n## Ví dụ: tung đồng xu đến khi gặp HH\nTrạng thái: chưa có gì (0), vừa ra H (1), xong (HH). $E_0 = 1 + \\tfrac12 E_1 + \\tfrac12 E_0$, $E_1 = 1 + \\tfrac12 \\cdot 0 + \\tfrac12 E_0$. Giải ra $E_0 = 6$. Tương tự, HT chỉ cần trung bình 4 lần.\n\n## Bài tập\n1. Bước đi ngẫu nhiên trên chu trình $n$ đỉnh: phân phối dừng là gì?\n2. Kỳ vọng số lần tung để gặp chuỗi HTH."
  },
  {
    "id": "p-measurement",
    "subject": "physics",
    "group": "classical",
    "level": 1,
    "title": {
      "vi": "Đo lường, đơn vị và sai số",
      "en": "Measurement, units and uncertainty"
    },
    "summary": {
      "vi": "Hệ SI, đổi đơn vị, chữ số có nghĩa, sai số tuyệt đối và tương đối, phân tích thứ nguyên.",
      "en": "SI units, unit conversion, significant figures, absolute and relative error, dimensional analysis."
    },
    "body": "## Hệ đơn vị SI\nBảy đơn vị cơ bản: mét (m), kilôgam (kg), giây (s), ampe (A), kelvin (K), mol, candela (cd). Mọi đơn vị khác là đơn vị dẫn xuất, ví dụ niutơn $1\\,\\text{N} = 1\\,\\text{kg·m/s}^2$, jun $1\\,\\text{J} = 1\\,\\text{N·m}$.\n\n| Tiền tố | Ký hiệu | Hệ số |\n|---|---|---|\n| kilô | k | $10^3$ |\n| mêga | M | $10^6$ |\n| mili | m | $10^{-3}$ |\n| micrô | μ | $10^{-6}$ |\n| nanô | n | $10^{-9}$ |\n\n> **Đổi đơn vị**: nhân với \"hệ số bằng 1\". Ví dụ $72\\,\\text{km/h} = 72 \\cdot \\dfrac{1000\\,\\text{m}}{3600\\,\\text{s}} = 20\\,\\text{m/s}$. Mẹo: chia km/h cho 3,6.\n\n## Sai số\n- **Sai số tuyệt đối** $\\Delta A$: độ lệch có thể có so với giá trị thật. Kết quả viết $A = \\bar A \\pm \\Delta A$.\n- **Sai số tương đối** $\\delta = \\dfrac{\\Delta A}{\\bar A}$, thường ghi theo phần trăm.\n- Đo nhiều lần: lấy trung bình, $\\Delta A$ là trung bình độ lệch cộng sai số dụng cụ (nửa độ chia nhỏ nhất).\n- Quy tắc lan truyền: tổng/hiệu thì **cộng sai số tuyệt đối**; tích/thương thì **cộng sai số tương đối**. Ví dụ $v = s/t$ thì $\\delta_v = \\delta_s + \\delta_t$.\n\n## Chữ số có nghĩa\nKết quả phép nhân, chia giữ số chữ số có nghĩa bằng của số liệu **ít** chữ số có nghĩa nhất. $2{,}5 \\times 3{,}14 = 7{,}9$ (2 chữ số).\n\n## Phân tích thứ nguyên\nHai vế của một công thức đúng phải cùng thứ nguyên. Dùng để kiểm tra hoặc đoán công thức. Ví dụ chu kỳ con lắc chỉ có thể phụ thuộc $L$ [m] và $g$ [m/s²]: $T \\propto \\sqrt{L/g}$ là tổ hợp duy nhất có thứ nguyên giây."
  },
  {
    "id": "p-kinematics",
    "subject": "physics",
    "group": "classical",
    "level": 1,
    "title": {
      "vi": "Động học: chuyển động thẳng và ném",
      "en": "Kinematics: linear motion and projectiles"
    },
    "summary": {
      "vi": "Vận tốc, gia tốc, chuyển động thẳng biến đổi đều, rơi tự do và ném xiên; đọc đồ thị v–t.",
      "en": "Velocity, acceleration, uniformly accelerated motion, free fall and projectiles; reading v–t graphs."
    },
    "body": "## Các đại lượng\n- **Độ dịch chuyển** $\\Delta x$ (có hướng) khác **quãng đường** $s$ (luôn dương).\n- **Vận tốc trung bình** $v_{tb} = \\Delta x / \\Delta t$; vận tốc tức thời là đạo hàm $v = dx/dt$.\n- **Gia tốc** $a = dv/dt$.\n\n## Chuyển động thẳng biến đổi đều ($a$ không đổi)\n$$v = v_0 + at, \\qquad x = x_0 + v_0 t + \\tfrac12 a t^2, \\qquad v^2 - v_0^2 = 2a\\,\\Delta x.$$\n\n> Trên đồ thị $v$–$t$: **độ dốc** là gia tốc, **diện tích** dưới đồ thị là độ dịch chuyển. Trên đồ thị $x$–$t$: độ dốc là vận tốc.\n\n## Rơi tự do\nBỏ qua sức cản không khí, mọi vật rơi với cùng gia tốc $g \\approx 9{,}8\\,\\text{m/s}^2$. Thả từ độ cao $h$: thời gian rơi $t = \\sqrt{2h/g}$, vận tốc chạm đất $v = \\sqrt{2gh}$.\n\n## Ném xiên\nTách thành hai chuyển động độc lập:\n- Phương ngang: $x = v_0\\cos\\alpha \\cdot t$ (thẳng đều).\n- Phương đứng: $y = v_0 \\sin\\alpha \\cdot t - \\tfrac12 g t^2$.\n\nTừ đó: tầm xa $L = \\dfrac{v_0^2 \\sin 2\\alpha}{g}$ (lớn nhất khi $\\alpha = 45^\\circ$), độ cao cực đại $H = \\dfrac{v_0^2 \\sin^2\\alpha}{2g}$, quỹ đạo là một **parabol**.\n\n## Ví dụ\nÔ tô đang chạy $20\\,\\text{m/s}$ thì phanh với gia tốc $-5\\,\\text{m/s}^2$. Quãng đường dừng: $0 - 20^2 = 2(-5)\\,\\Delta x \\Rightarrow \\Delta x = 40\\,\\text{m}$.\n\n## Mẹo giải bài\n- Chọn trục và gốc tọa độ, ghi dấu của $v_0$, $a$ cẩn thận.\n- Hai vật gặp nhau: cho $x_1(t) = x_2(t)$."
  },
  {
    "id": "p-pressure-fluids",
    "subject": "physics",
    "group": "classical",
    "level": 1,
    "title": {
      "vi": "Áp suất, chất lỏng và lực đẩy Archimedes",
      "en": "Pressure, fluids and Archimedes’ principle"
    },
    "summary": {
      "vi": "Áp suất chất rắn và chất lỏng, bình thông nhau, máy nén thủy lực, lực đẩy Archimedes và sự nổi.",
      "en": "Pressure in solids and liquids, communicating vessels, hydraulic presses, buoyancy and floating."
    },
    "body": "## Áp suất\n$$p = \\frac{F}{S}\\quad (\\text{Pa} = \\text{N/m}^2).$$\nCùng một lực, diện tích bị ép càng nhỏ thì áp suất càng lớn (dao sắc cắt dễ, xe tăng có bánh xích rộng để không lún).\n\n## Áp suất chất lỏng\nỞ độ sâu $h$ trong chất lỏng khối lượng riêng $\\rho$:\n$$p = p_0 + \\rho g h.$$\n> Áp suất chỉ phụ thuộc **độ sâu**, không phụ thuộc hình dạng bình. Vì vậy mực chất lỏng trong **bình thông nhau** (cùng chất lỏng) luôn ngang nhau.\n\n## Nguyên lý Pascal và máy nén thủy lực\nÁp suất tác dụng lên chất lỏng được truyền nguyên vẹn đi mọi hướng. Máy nén thủy lực: $\\dfrac{F}{f} = \\dfrac{S}{s}$. Lực được khuếch đại theo tỉ lệ diện tích, nhưng quãng đường di chuyển giảm theo cùng tỉ lệ (bảo toàn công).\n\n## Lực đẩy Archimedes\nVật nhúng trong chất lỏng chịu lực đẩy hướng lên bằng trọng lượng phần chất lỏng bị chiếm chỗ:\n$$F_A = \\rho_{\\text{lỏng}}\\, g\\, V_{\\text{chìm}}.$$\n\n## Điều kiện nổi\n- $\\rho_{\\text{vật}} < \\rho_{\\text{lỏng}}$: vật nổi, phần chìm $\\dfrac{V_{\\text{chìm}}}{V} = \\dfrac{\\rho_{\\text{vật}}}{\\rho_{\\text{lỏng}}}$.\n- $\\rho_{\\text{vật}} = \\rho_{\\text{lỏng}}$: lơ lửng. $\\rho_{\\text{vật}} > \\rho_{\\text{lỏng}}$: chìm.\n\nVí dụ: băng ($\\rho = 900\\,\\text{kg/m}^3$) trong nước biển ($1030\\,\\text{kg/m}^3$) chìm khoảng $87\\%$ thể tích. Đó là \"phần nổi của tảng băng\".\n\n## Áp suất khí quyển\nKhoảng $1{,}013 \\cdot 10^5\\,\\text{Pa}$, tương đương cột thủy ngân cao $760\\,\\text{mm}$ (thí nghiệm Torricelli) hay cột nước khoảng $10{,}3\\,\\text{m}$."
  },
  {
    "id": "p-heat-transfer",
    "subject": "physics",
    "group": "classical",
    "level": 1,
    "title": {
      "vi": "Nhiệt lượng và truyền nhiệt",
      "en": "Heat and heat transfer"
    },
    "summary": {
      "vi": "Nhiệt dung riêng, phương trình cân bằng nhiệt, nhiệt nóng chảy, hóa hơi và ba cách truyền nhiệt.",
      "en": "Specific heat, heat balance, latent heats of melting and vaporisation, and the three modes of heat transfer."
    },
    "body": "## Nhiệt lượng\nĐể tăng nhiệt độ vật khối lượng $m$ thêm $\\Delta t$:\n$$Q = m c \\Delta t,$$\nvới $c$ là **nhiệt dung riêng** (J/(kg·K)). Nước có $c = 4200$, rất lớn, nên biển điều hòa khí hậu.\n\n## Phương trình cân bằng nhiệt\nKhi các vật trao đổi nhiệt (bỏ qua hao phí): $Q_{\\text{tỏa}} = Q_{\\text{thu}}$. Hai vật đạt cùng nhiệt độ cuối $t$:\n$$m_1 c_1 (t_1 - t) = m_2 c_2 (t - t_2).$$\n\n## Chuyển thể\n- Nóng chảy: $Q = \\lambda m$ (nước đá $\\lambda = 3{,}4 \\cdot 10^5$ J/kg).\n- Hóa hơi: $Q = L m$ (nước $L = 2{,}3 \\cdot 10^6$ J/kg).\n\n> Trong lúc chuyển thể, nhiệt độ **không đổi** dù vẫn nhận nhiệt. Khi giải bài trộn nước đá với nước, kiểm tra xem đá có tan hết không trước khi viết phương trình.\n\n## Ba cách truyền nhiệt\n| Cách | Cơ chế | Ví dụ |\n|---|---|---|\n| Dẫn nhiệt | Truyền qua va chạm phân tử, chủ yếu trong chất rắn | Thìa kim loại nóng lên |\n| Đối lưu | Dòng chất lỏng/khí mang nhiệt đi | Đun nước, gió biển |\n| Bức xạ | Sóng điện từ, truyền được qua chân không | Mặt Trời sưởi ấm Trái Đất |\n\nĐịnh luật Fourier cho dẫn nhiệt: công suất $P = kS\\dfrac{\\Delta T}{d}$. Bức xạ vật đen: $P = \\sigma S T^4$ (Stefan–Boltzmann).\n\n## Ví dụ\nThả $0{,}2\\,\\text{kg}$ đồng ($c = 380$) ở $100^\\circ$C vào $0{,}5\\,\\text{kg}$ nước ở $20^\\circ$C:\n$0{,}2 \\cdot 380 (100 - t) = 0{,}5 \\cdot 4200 (t - 20) \\Rightarrow t \\approx 22{,}8^\\circ$C."
  },
  {
    "id": "p-electric-circuits",
    "subject": "physics",
    "group": "classical",
    "level": 1,
    "title": {
      "vi": "Mạch điện một chiều",
      "en": "DC circuits"
    },
    "summary": {
      "vi": "Cường độ dòng điện, hiệu điện thế, định luật Ohm, mạch nối tiếp và song song, công suất, định luật Kirchhoff.",
      "en": "Current, voltage, Ohm’s law, series and parallel circuits, power and Kirchhoff’s laws."
    },
    "body": "## Đại lượng cơ bản\n- **Cường độ dòng điện** $I = q/t$ (A).\n- **Hiệu điện thế** $U$ (V): công làm dịch chuyển điện tích giữa hai điểm.\n- **Điện trở** $R = \\rho \\dfrac{\\ell}{S}$ (Ω), phụ thuộc vật liệu, chiều dài và tiết diện dây.\n\n> **Định luật Ohm.** $I = \\dfrac{U}{R}$.\n\n## Ghép điện trở\n| | Nối tiếp | Song song |\n|---|---|---|\n| Dòng điện | Bằng nhau | $I = I_1 + I_2 + \\dots$ |\n| Hiệu điện thế | $U = U_1 + U_2 + \\dots$ | Bằng nhau |\n| Điện trở tương đương | $R = R_1 + R_2 + \\dots$ | $\\dfrac1R = \\dfrac1{R_1} + \\dfrac1{R_2} + \\dots$ |\n\nHai điện trở song song: $R = \\dfrac{R_1 R_2}{R_1 + R_2}$, luôn nhỏ hơn điện trở nhỏ nhất.\n\n## Công và công suất\n$$P = UI = I^2 R = \\frac{U^2}{R}, \\qquad A = Pt.$$\nĐịnh luật Joule–Lenz: nhiệt tỏa ra $Q = I^2 R t$. Hóa đơn tiền điện tính theo kWh: $1\\,\\text{kWh} = 3{,}6 \\cdot 10^6\\,\\text{J}$.\n\n## Nguồn điện và định luật Ohm toàn mạch\nNguồn có suất điện động $\\mathcal{E}$ và điện trở trong $r$: $I = \\dfrac{\\mathcal{E}}{R + r}$. Hiệu điện thế hai cực $U = \\mathcal{E} - Ir$.\n\n## Định luật Kirchhoff\n1. **Nút**: tổng dòng vào bằng tổng dòng ra (bảo toàn điện tích).\n2. **Vòng**: tổng đại số các hiệu điện thế trên một vòng kín bằng 0 (bảo toàn năng lượng).\n\nDùng cho mạch phức tạp không tách được thành nối tiếp/song song: đặt ẩn dòng mỗi nhánh, lập hệ phương trình tuyến tính."
  },
  {
    "id": "p-circular-gravity",
    "subject": "physics",
    "group": "classical",
    "level": 2,
    "title": {
      "vi": "Chuyển động tròn và hấp dẫn",
      "en": "Circular motion and gravitation"
    },
    "summary": {
      "vi": "Gia tốc hướng tâm, lực hướng tâm, định luật vạn vật hấp dẫn, vệ tinh, tốc độ vũ trụ và định luật Kepler.",
      "en": "Centripetal acceleration and force, universal gravitation, satellites, escape velocity and Kepler’s laws."
    },
    "body": "## Chuyển động tròn đều\nTốc độ góc $\\omega = \\dfrac{2\\pi}{T}$, tốc độ dài $v = \\omega r$. Dù tốc độ không đổi, hướng vận tốc luôn thay đổi nên có **gia tốc hướng tâm**:\n$$a_{ht} = \\frac{v^2}{r} = \\omega^2 r.$$\nHợp lực hướng vào tâm $F_{ht} = m v^2 / r$ chính là lực giữ vật trên quỹ đạo (lực căng dây, ma sát, trọng lực...). \"Lực ly tâm\" chỉ xuất hiện trong hệ quy chiếu quay.\n\n## Định luật vạn vật hấp dẫn\n$$F = G\\frac{m_1 m_2}{r^2}, \\qquad G = 6{,}67 \\cdot 10^{-11}\\,\\text{N·m}^2/\\text{kg}^2.$$\nGia tốc trọng trường ở độ cao $h$: $g = \\dfrac{GM}{(R + h)^2}$.\n\n## Vệ tinh\nLực hấp dẫn đóng vai trò lực hướng tâm: $\\dfrac{GMm}{r^2} = \\dfrac{mv^2}{r}$, suy ra\n$$v = \\sqrt{\\frac{GM}{r}}, \\qquad T = 2\\pi\\sqrt{\\frac{r^3}{GM}}.$$\n- **Tốc độ vũ trụ cấp 1** (bay sát mặt đất): $v_1 = \\sqrt{gR} \\approx 7{,}9\\,\\text{km/s}$.\n- **Tốc độ vũ trụ cấp 2** (thoát khỏi Trái Đất): $v_2 = \\sqrt{2gR} \\approx 11{,}2\\,\\text{km/s}$, từ bảo toàn năng lượng với thế năng $-GMm/r$.\n- **Vệ tinh địa tĩnh**: $T = 24\\,\\text{h}$, ở độ cao khoảng $36\\,000\\,\\text{km}$.\n\n## Định luật Kepler\n1. Quỹ đạo hành tinh là elip, Mặt Trời ở một tiêu điểm.\n2. Đường nối hành tinh với Mặt Trời quét những diện tích bằng nhau trong những khoảng thời gian bằng nhau (bảo toàn mômen động lượng).\n3. $\\dfrac{T^2}{a^3}$ như nhau với mọi hành tinh: $\\dfrac{T^2}{a^3} = \\dfrac{4\\pi^2}{GM}$."
  },
  {
    "id": "p-rigid-body",
    "subject": "physics",
    "group": "classical",
    "level": 2,
    "title": {
      "vi": "Vật rắn: mômen lực, cân bằng và chuyển động quay",
      "en": "Rigid bodies: torque, equilibrium and rotation"
    },
    "summary": {
      "vi": "Mômen lực, điều kiện cân bằng, đòn bẩy, mômen quán tính, phương trình động lực học quay và bảo toàn mômen động lượng.",
      "en": "Torque, equilibrium conditions, levers, moment of inertia, rotational dynamics and conservation of angular momentum."
    },
    "body": "## Mômen lực\n$$M = F \\cdot d,$$\nvới $d$ là **cánh tay đòn**: khoảng cách từ trục quay tới giá của lực. Lực có giá đi qua trục không làm vật quay.\n\n## Điều kiện cân bằng của vật rắn\n1. Tổng các lực bằng 0: $\\sum \\vec F = \\vec 0$.\n2. Tổng mômen đối với một trục bất kỳ bằng 0: $\\sum M = 0$.\n\n> **Quy tắc đòn bẩy**: $F_1 d_1 = F_2 d_2$. Đòn bẩy cho lợi về lực thì thiệt về đường đi.\n\nMẹo: chọn trục đi qua điểm có nhiều lực chưa biết để chúng có mômen bằng 0.\n\n## Trọng tâm\nĐiểm đặt của trọng lực. Vật cân bằng bền khi trọng tâm thấp nhất có thể; vật đứng trên mặt chân đế không bị lật khi đường thẳng đứng qua trọng tâm còn đi qua mặt chân đế.\n\n## Chuyển động quay quanh trục cố định\nTương tự chuyển động thẳng:\n| Thẳng | Quay |\n|---|---|\n| Khối lượng $m$ | Mômen quán tính $I = \\sum m_i r_i^2$ |\n| $F = ma$ | $M = I\\gamma$ |\n| Động lượng $p = mv$ | Mômen động lượng $L = I\\omega$ |\n| Động năng $\\tfrac12 mv^2$ | $\\tfrac12 I\\omega^2$ |\n\nMột số mômen quán tính: thanh dài $L$ quay quanh trung điểm $\\tfrac1{12}mL^2$; đĩa tròn $\\tfrac12 mR^2$; vành tròn $mR^2$; quả cầu đặc $\\tfrac25 mR^2$. **Định lý trục song song**: $I = I_G + md^2$.\n\n## Bảo toàn mômen động lượng\nKhông có mômen ngoại lực thì $I\\omega$ không đổi. Vận động viên trượt băng thu tay lại (giảm $I$) thì quay nhanh hơn.\n\n## Lăn không trượt\n$v = \\omega R$. Vật lăn xuống dốc cao $h$: $mgh = \\tfrac12 mv^2 + \\tfrac12 I\\omega^2$. Vật có $I$ nhỏ (quả cầu đặc) xuống nhanh hơn vật có $I$ lớn (vành tròn)."
  },
  {
    "id": "p-gas-kinetic",
    "subject": "physics",
    "group": "classical",
    "level": 2,
    "title": {
      "vi": "Thuyết động học phân tử và khí lý tưởng",
      "en": "Kinetic theory and the ideal gas"
    },
    "summary": {
      "vi": "Các định luật Boyle, Charles, Gay-Lussac, phương trình Clapeyron–Mendeleev và ý nghĩa vi mô của nhiệt độ, áp suất.",
      "en": "Boyle, Charles and Gay-Lussac laws, the ideal gas equation and the microscopic meaning of temperature and pressure."
    },
    "body": "## Mô hình khí lý tưởng\nPhân tử coi như chất điểm, chuyển động hỗn loạn không ngừng, chỉ tương tác khi va chạm (đàn hồi). Khí thực gần đúng lý tưởng ở áp suất thấp, nhiệt độ cao.\n\n## Các đẳng quá trình\n| Quá trình | Giữ không đổi | Định luật |\n|---|---|---|\n| Đẳng nhiệt | $T$ | $pV = \\text{const}$ (Boyle–Mariotte) |\n| Đẳng áp | $p$ | $V/T = \\text{const}$ (Gay-Lussac / Charles) |\n| Đẳng tích | $V$ | $p/T = \\text{const}$ (Charles) |\n\n> Nhiệt độ trong các công thức khí luôn là **nhiệt độ tuyệt đối** $T = t(^\\circ\\text{C}) + 273$.\n\n## Phương trình trạng thái\n$$pV = nRT, \\qquad R = 8{,}31\\,\\text{J/(mol·K)}.$$\nVới lượng khí cố định: $\\dfrac{p_1 V_1}{T_1} = \\dfrac{p_2 V_2}{T_2}$. Ở điều kiện tiêu chuẩn ($0^\\circ$C, 1 atm) một mol khí chiếm $22{,}4$ lít.\n\n## Ý nghĩa vi mô\n- **Áp suất** sinh ra do phân tử va chạm thành bình: $p = \\tfrac13 \\rho \\overline{v^2}$.\n- **Nhiệt độ** đo động năng trung bình: $\\overline{E_k} = \\tfrac32 k_B T$, với $k_B = R/N_A = 1{,}38 \\cdot 10^{-23}$ J/K.\n- Tốc độ căn quân phương $v_{rms} = \\sqrt{\\dfrac{3RT}{M}}$. Ở nhiệt độ phòng, phân tử $N_2$ chạy khoảng $500\\,\\text{m/s}$.\n\n## Ví dụ\nLốp xe có áp suất $2\\,\\text{atm}$ ở $27^\\circ$C. Phơi nắng tới $57^\\circ$C (thể tích coi như không đổi): $p_2 = 2 \\cdot \\dfrac{330}{300} = 2{,}2\\,\\text{atm}$."
  },
  {
    "id": "p-magnetism-induction",
    "subject": "physics",
    "group": "classical",
    "level": 2,
    "title": {
      "vi": "Từ trường và cảm ứng điện từ",
      "en": "Magnetic fields and electromagnetic induction"
    },
    "summary": {
      "vi": "Lực Lorentz, lực từ lên dây dẫn, từ thông, định luật Faraday, định luật Lenz và tự cảm.",
      "en": "Lorentz force, force on a current-carrying wire, magnetic flux, Faraday’s and Lenz’s laws and self-inductance."
    },
    "body": "## Từ trường và lực từ\n- Lực lên điện tích chuyển động (**lực Lorentz**): $F = |q| v B \\sin\\alpha$, vuông góc với cả $\\vec v$ và $\\vec B$. Lực này không sinh công nên điện tích chuyển động tròn với bán kính $r = \\dfrac{mv}{|q|B}$.\n- Lực lên đoạn dây dẫn: $F = BI\\ell\\sin\\alpha$. Chiều xác định bằng **quy tắc bàn tay trái**.\n- Từ trường của dây thẳng dài: $B = 2 \\cdot 10^{-7}\\dfrac{I}{r}$; trong ống dây: $B = 4\\pi \\cdot 10^{-7}\\, n I$ ($n$ là số vòng trên một mét).\n\n## Từ thông\n$$\\Phi = BS\\cos\\alpha\\quad(\\text{Wb}),$$\nvới $\\alpha$ là góc giữa $\\vec B$ và pháp tuyến của mặt.\n\n## Định luật Faraday\n> Khi từ thông qua mạch kín biến thiên, trong mạch xuất hiện suất điện động cảm ứng $e = -\\dfrac{\\Delta\\Phi}{\\Delta t}$ (với $N$ vòng dây thì nhân thêm $N$).\n\n## Định luật Lenz\nDòng điện cảm ứng có chiều sao cho từ trường của nó **chống lại** sự biến thiên từ thông sinh ra nó (dấu trừ trong công thức Faraday). Đây là hệ quả của bảo toàn năng lượng.\n\n## Thanh dẫn chuyển động trong từ trường\nThanh dài $\\ell$ trượt với vận tốc $v$ vuông góc với $\\vec B$: $e = B\\ell v$. Nếu nối thành mạch kín điện trở $R$ thì có dòng $I = B\\ell v / R$ và lực hãm $F = B^2\\ell^2 v/R$.\n\n## Tự cảm\nDòng trong cuộn dây thay đổi tạo suất điện động tự cảm $e = -L\\dfrac{\\Delta I}{\\Delta t}$. Năng lượng từ trường $W = \\tfrac12 L I^2$.\n\n## Ứng dụng\nMáy phát điện (quay khung dây trong từ trường), máy biến áp, bếp từ (dòng Foucault), phanh điện từ."
  },
  {
    "id": "p-ac-circuits",
    "subject": "physics",
    "group": "classical",
    "level": 2,
    "title": {
      "vi": "Dòng điện xoay chiều",
      "en": "Alternating current"
    },
    "summary": {
      "vi": "Giá trị hiệu dụng, mạch RLC nối tiếp, cảm kháng, dung kháng, cộng hưởng, hệ số công suất và máy biến áp.",
      "en": "RMS values, series RLC circuits, reactance, resonance, power factor and transformers."
    },
    "body": "## Dòng điện xoay chiều\n$u = U_0\\cos(\\omega t + \\varphi_u)$, $i = I_0\\cos(\\omega t + \\varphi_i)$. Giá trị **hiệu dụng** $U = U_0/\\sqrt2$, $I = I_0/\\sqrt2$: là giá trị của dòng một chiều tỏa cùng nhiệt lượng. Ổ điện gia đình $220\\,\\text{V}$ hiệu dụng, $50\\,\\text{Hz}$.\n\n## Các phần tử\n| Phần tử | Trở kháng | Pha của $u$ so với $i$ |\n|---|---|---|\n| Điện trở $R$ | $R$ | Cùng pha |\n| Cuộn cảm $L$ | $Z_L = \\omega L$ | Sớm $\\pi/2$ |\n| Tụ điện $C$ | $Z_C = \\dfrac{1}{\\omega C}$ | Trễ $\\pi/2$ |\n\n## Mạch RLC nối tiếp\n$$Z = \\sqrt{R^2 + (Z_L - Z_C)^2}, \\quad I = \\frac{U}{Z}, \\quad \\tan\\varphi = \\frac{Z_L - Z_C}{R}.$$\nCó thể dùng **giản đồ vectơ quay** hoặc **số phức**: $\\bar Z = R + j(Z_L - Z_C)$.\n\n## Cộng hưởng\nKhi $Z_L = Z_C$, tức $\\omega_0 = \\dfrac{1}{\\sqrt{LC}}$: tổng trở nhỏ nhất ($Z = R$), dòng điện lớn nhất, $u$ cùng pha với $i$. Ứng dụng trong mạch chọn sóng radio.\n\n## Công suất\n$$P = UI\\cos\\varphi = I^2 R.$$\n$\\cos\\varphi$ là **hệ số công suất**; nhà máy yêu cầu $\\cos\\varphi$ lớn để giảm dòng điện và hao phí trên dây.\n\n## Máy biến áp và truyền tải điện\nMáy biến áp lý tưởng: $\\dfrac{U_1}{U_2} = \\dfrac{N_1}{N_2} = \\dfrac{I_2}{I_1}$.\nCông suất hao phí trên dây: $\\Delta P = \\dfrac{P^2 R}{U^2\\cos^2\\varphi}$. Tăng điện áp truyền tải lên $k$ lần thì hao phí giảm $k^2$ lần, vì vậy đường dây cao thế $500\\,\\text{kV}$."
  },
  {
    "id": "p-geometric-optics",
    "subject": "physics",
    "group": "classical",
    "level": 2,
    "title": {
      "vi": "Quang hình: phản xạ, khúc xạ và thấu kính",
      "en": "Geometric optics: reflection, refraction and lenses"
    },
    "summary": {
      "vi": "Định luật phản xạ, khúc xạ (Snell), phản xạ toàn phần, gương, thấu kính mỏng và mắt.",
      "en": "Laws of reflection and refraction (Snell), total internal reflection, mirrors, thin lenses and the eye."
    },
    "body": "## Phản xạ ánh sáng\nGóc phản xạ bằng góc tới. Gương phẳng cho ảnh ảo, bằng vật, đối xứng với vật qua gương.\n\n## Khúc xạ: định luật Snell\n$$n_1 \\sin i = n_2 \\sin r,$$\nvới chiết suất $n = c/v$ ($n_{\\text{nước}} \\approx 1{,}33$, $n_{\\text{thủy tinh}} \\approx 1{,}5$). Ánh sáng đi vào môi trường chiết quang hơn thì lệch **gần** pháp tuyến.\n\n## Phản xạ toàn phần\nKhi ánh sáng đi từ môi trường chiết quang hơn ($n_1 > n_2$) và góc tới $i \\ge i_{gh}$ với $\\sin i_{gh} = \\dfrac{n_2}{n_1}$, toàn bộ ánh sáng bị phản xạ. Ứng dụng: **cáp quang**, lăng kính phản xạ, sự lấp lánh của kim cương ($n = 2{,}42$).\n\n## Thấu kính mỏng\n$$\\frac1f = \\frac1d + \\frac1{d'}, \\qquad k = -\\frac{d'}{d}.$$\n- Thấu kính hội tụ $f > 0$, phân kỳ $f < 0$. Độ tụ $D = 1/f$ (điốp, $f$ đo bằng mét).\n- $d' > 0$: ảnh thật (ngược chiều); $d' < 0$: ảnh ảo (cùng chiều).\n\nVới thấu kính hội tụ:\n| Vị trí vật | Ảnh |\n|---|---|\n| $d > 2f$ | Thật, ngược, nhỏ hơn vật |\n| $d = 2f$ | Thật, ngược, bằng vật |\n| $f < d < 2f$ | Thật, ngược, lớn hơn vật |\n| $d < f$ | Ảo, cùng chiều, lớn hơn vật (kính lúp) |\n\n## Vẽ ảnh bằng tia đặc biệt\n1. Tia song song trục chính → khúc xạ qua tiêu điểm ảnh $F'$.\n2. Tia qua quang tâm → truyền thẳng.\n3. Tia qua tiêu điểm vật $F$ → khúc xạ song song trục chính.\n\n## Mắt và tật của mắt\n- **Cận thị**: nhìn xa không rõ, đeo kính phân kỳ có $f = -OC_V$.\n- **Viễn thị**: nhìn gần không rõ, đeo kính hội tụ."
  },
  {
    "id": "p-wave-optics",
    "subject": "physics",
    "group": "classical",
    "level": 2,
    "title": {
      "vi": "Quang sóng: giao thoa, nhiễu xạ, tán sắc",
      "en": "Wave optics: interference, diffraction and dispersion"
    },
    "summary": {
      "vi": "Ánh sáng là sóng: thí nghiệm Young, khoảng vân, cách tử nhiễu xạ, tán sắc và quang phổ, phân cực.",
      "en": "Light as a wave: Young’s experiment, fringe spacing, diffraction gratings, dispersion and spectra, polarisation."
    },
    "body": "## Tán sắc ánh sáng\nChiết suất của thủy tinh phụ thuộc bước sóng: tím lệch nhiều nhất, đỏ lệch ít nhất. Ánh sáng trắng qua lăng kính tách thành dải màu liên tục (Newton). Cầu vồng là tán sắc trong giọt nước.\n\n## Giao thoa Young\nHai khe cách nhau $a$, màn cách khe $D$, bước sóng $\\lambda$.\n- Vị trí vân sáng: $x_k = k\\dfrac{\\lambda D}{a}$; vân tối: $x = \\left(k + \\tfrac12\\right)\\dfrac{\\lambda D}{a}$.\n- **Khoảng vân** $i = \\dfrac{\\lambda D}{a}$.\n\n> Điều kiện giao thoa: hai nguồn **kết hợp** (cùng tần số, độ lệch pha không đổi). Hiệu đường đi $d_2 - d_1 = k\\lambda$ cho vân sáng.\n\nVí dụ: $\\lambda = 0{,}6\\,\\mu\\text{m}$, $a = 1\\,\\text{mm}$, $D = 2\\,\\text{m}$: $i = 1{,}2\\,\\text{mm}$.\n\n## Nhiễu xạ và cách tử\nÁnh sáng đi qua khe hẹp bị lệch khỏi đường truyền thẳng. **Cách tử** có chu kỳ $d$ cho các cực đại tại $d\\sin\\theta = k\\lambda$, tách rất rõ các bước sóng gần nhau, dùng trong máy quang phổ. Mặt đĩa CD có màu cầu vồng vì hoạt động như cách tử.\n\n## Các loại quang phổ\n| Loại | Nguồn | Đặc điểm |\n|---|---|---|\n| Liên tục | Vật rắn, lỏng, khí áp suất cao bị nung nóng | Phụ thuộc nhiệt độ, không phụ thuộc chất |\n| Vạch phát xạ | Khí áp suất thấp bị kích thích | Đặc trưng cho nguyên tố |\n| Vạch hấp thụ | Ánh sáng trắng đi qua khí lạnh hơn | Vạch tối đúng vị trí vạch phát xạ |\n\n## Thang sóng điện từ\nSóng vô tuyến, vi sóng, hồng ngoại, ánh sáng nhìn thấy ($0{,}38$–$0{,}76\\,\\mu\\text{m}$), tử ngoại, tia X, tia gamma. Tất cả có cùng bản chất, khác bước sóng.\n\n## Phân cực\nÁnh sáng là sóng ngang: kính lọc phân cực chỉ cho dao động theo một phương đi qua. Định luật Malus: $I = I_0\\cos^2\\theta$."
  },
  {
    "id": "p-nuclear",
    "subject": "physics",
    "group": "quantum",
    "level": 2,
    "title": {
      "vi": "Vật lý hạt nhân và phóng xạ",
      "en": "Nuclear physics and radioactivity"
    },
    "summary": {
      "vi": "Cấu tạo hạt nhân, năng lượng liên kết, các loại phóng xạ, định luật phân rã, phân hạch và nhiệt hạch.",
      "en": "Nuclear structure, binding energy, types of radiation, decay law, fission and fusion."
    },
    "body": "## Cấu tạo hạt nhân\nHạt nhân $^A_Z X$ có $Z$ proton và $N = A - Z$ neutron. **Đồng vị**: cùng $Z$, khác $A$. Lực hạt nhân rất mạnh nhưng chỉ tác dụng ở khoảng cách cỡ $10^{-15}\\,\\text{m}$.\n\n## Năng lượng liên kết\nKhối lượng hạt nhân nhỏ hơn tổng khối lượng các nuclôn: **độ hụt khối** $\\Delta m = Zm_p + Nm_n - m_X$.\n$$W_{lk} = \\Delta m\\, c^2, \\qquad 1\\,\\text{u} \\cdot c^2 = 931{,}5\\,\\text{MeV}.$$\nNăng lượng liên kết **riêng** $W_{lk}/A$ càng lớn thì hạt nhân càng bền; lớn nhất ở vùng sắt ($^{56}$Fe, khoảng $8{,}8$ MeV/nuclôn).\n\n## Phóng xạ\n| Loại | Bản chất | Biến đổi |\n|---|---|---|\n| $\\alpha$ | Hạt nhân $^4_2$He | $A - 4$, $Z - 2$ |\n| $\\beta^-$ | Electron | $Z + 1$ (neutron → proton) |\n| $\\beta^+$ | Positron | $Z - 1$ |\n| $\\gamma$ | Photon năng lượng cao | Không đổi $A, Z$ |\n\nPhản ứng hạt nhân bảo toàn **số khối** và **điện tích** (không bảo toàn khối lượng).\n\n## Định luật phân rã\n$$N(t) = N_0 e^{-\\lambda t} = N_0 \\cdot 2^{-t/T}, \\qquad T = \\frac{\\ln 2}{\\lambda}.$$\nĐộ phóng xạ $H = \\lambda N$ (Bq). Sau $n$ chu kỳ bán rã còn lại $N_0/2^n$. Ứng dụng: định tuổi bằng $^{14}$C ($T \\approx 5730$ năm).\n\n## Phân hạch và nhiệt hạch\n- **Phân hạch**: hạt nhân nặng ($^{235}$U) hấp thụ neutron, vỡ thành hai hạt nhân trung bình và vài neutron, tỏa khoảng $200$ MeV. Phản ứng dây chuyền điều khiển trong lò phản ứng.\n- **Nhiệt hạch**: hai hạt nhân nhẹ hợp thành hạt nhân nặng hơn, ví dụ $^2$H + $^3$H → $^4$He + n, tỏa $17{,}6$ MeV. Nguồn năng lượng của Mặt Trời, cần nhiệt độ hàng chục triệu độ.\n\nCả hai đều tỏa năng lượng vì sản phẩm có năng lượng liên kết riêng lớn hơn (tiến gần đỉnh sắt)."
  },
  {
    "id": "p-statistical",
    "subject": "physics",
    "group": "theoretical",
    "level": 3,
    "title": {
      "vi": "Vật lý thống kê nhập môn",
      "en": "Introduction to statistical physics"
    },
    "summary": {
      "vi": "Vi trạng thái và vĩ trạng thái, entropy Boltzmann, phân bố Boltzmann, định lý phân bố đều năng lượng.",
      "en": "Microstates and macrostates, Boltzmann entropy, the Boltzmann distribution and equipartition."
    },
    "body": "## Vi trạng thái và vĩ trạng thái\nMột **vĩ trạng thái** (áp suất, nhiệt độ...) ứng với rất nhiều **vi trạng thái** (vị trí, vận tốc của từng hạt). Ví dụ tung 100 đồng xu: vĩ trạng thái \"50 ngửa\" có $\\binom{100}{50} \\approx 10^{29}$ vi trạng thái, còn \"100 ngửa\" chỉ có 1.\n\n> **Giả thuyết cơ bản**: hệ cô lập ở cân bằng có xác suất như nhau ở mọi vi trạng thái khả dĩ. Vĩ trạng thái có nhiều vi trạng thái nhất là cái ta quan sát thấy.\n\n## Entropy Boltzmann\n$$S = k_B \\ln \\Omega,$$\nvới $\\Omega$ là số vi trạng thái. Nguyên lý II nhiệt động lực học (entropy của hệ cô lập không giảm) chỉ là phát biểu rằng hệ đi tới vĩ trạng thái **có xác suất cao hơn rất nhiều**.\n\nNhiệt độ định nghĩa qua entropy: $\\dfrac{1}{T} = \\dfrac{\\partial S}{\\partial E}$.\n\n## Phân bố Boltzmann\nHệ nhỏ trao đổi năng lượng với bể nhiệt ở nhiệt độ $T$: xác suất ở trạng thái năng lượng $E_i$ là\n$$p_i = \\frac{e^{-E_i/k_B T}}{Z}, \\qquad Z = \\sum_i e^{-E_i/k_B T}.$$\n$Z$ là **hàm tổng thống kê**; mọi đại lượng nhiệt động tính được từ nó, ví dụ năng lượng trung bình $\\langle E \\rangle = -\\dfrac{\\partial \\ln Z}{\\partial \\beta}$ với $\\beta = 1/k_BT$.\n\nVí dụ: khí quyển đẳng nhiệt có mật độ giảm theo độ cao $n(h) = n_0 e^{-mgh/k_BT}$ (công thức khí áp).\n\n## Định lý phân bố đều năng lượng\nỞ nhiệt độ đủ cao, mỗi bậc tự do bậc hai (như $\\tfrac12 mv_x^2$ hay $\\tfrac12 kx^2$) có năng lượng trung bình $\\tfrac12 k_B T$.\n- Khí đơn nguyên tử: 3 bậc tự do, $U = \\tfrac32 nRT$, $C_V = \\tfrac32 R$.\n- Khí lưỡng nguyên tử: thêm 2 bậc quay, $C_V = \\tfrac52 R$.\n- Chất rắn: 6 bậc (động năng + thế năng), $C = 3R$ (định luật Dulong–Petit).\n\nỞ nhiệt độ thấp các bậc tự do bị \"đóng băng\" do lượng tử hóa, dẫn tới vật lý lượng tử thống kê (Bose–Einstein, Fermi–Dirac)."
  },
  {
    "id": "p-olympiad-methods",
    "subject": "physics",
    "group": "theoretical",
    "level": 3,
    "title": {
      "vi": "Phương pháp giải bài Olympic Vật lý",
      "en": "Problem-solving methods for Physics Olympiads"
    },
    "summary": {
      "vi": "Phân tích thứ nguyên, xấp xỉ, đối xứng, các định luật bảo toàn, dao động nhỏ, hệ quy chiếu và kỹ năng thực nghiệm IPhO.",
      "en": "Dimensional analysis, approximation, symmetry, conservation laws, small oscillations, reference frames and IPhO experimental skills."
    },
    "body": "## 1. Đọc kỹ và vẽ hình\nLiệt kê đại lượng đã biết, cần tìm; vẽ hình với hệ trục rõ ràng. Nhiều lời giải sai do chọn sai chiều dương.\n\n## 2. Phân tích thứ nguyên\nKiểm tra mọi kết quả trung gian. Đoán dạng đáp án trước khi tính: ví dụ tần số dao động của giọt nước dưới sức căng mặt ngoài $\\sigma$ chỉ có thể là $\\omega \\sim \\sqrt{\\sigma/(\\rho R^3)}$.\n\n## 3. Định luật bảo toàn trước, phương trình chuyển động sau\nNăng lượng, động lượng, mômen động lượng cho kết quả nhanh mà không cần biết chi tiết lực. Va chạm: bảo toàn động lượng; nếu đàn hồi thêm bảo toàn động năng; dùng **hệ quy chiếu khối tâm** cho gọn.\n\n## 4. Dao động nhỏ\nVới thế năng $U(x)$ có cực tiểu tại $x_0$: $\\omega = \\sqrt{\\dfrac{U''(x_0)}{m}}$. Với hệ nhiều bậc tự do, viết động năng và thế năng dạng toàn phương rồi tìm **mode chuẩn**.\n\n## 5. Xấp xỉ\n$(1 + x)^n \\approx 1 + nx$, $\\sin x \\approx x$, $\\cos x \\approx 1 - x^2/2$, $e^x \\approx 1 + x$ khi $|x| \\ll 1$. Nhận ra đại lượng nhỏ trong đề (chẳng hạn $h \\ll R$) để rút gọn.\n\n## 6. Đối xứng và trường hợp giới hạn\nDùng đối xứng để rút gọn (định luật Gauss, mạch điện đối xứng có các điểm cùng điện thế). Kiểm tra đáp án ở trường hợp giới hạn: khối lượng bằng 0, góc bằng 0, $R \\to \\infty$.\n\n## 7. Hệ quy chiếu phi quán tính\nThêm lực quán tính $-m\\vec a_0$, lực ly tâm $m\\omega^2 r$ và lực Coriolis $-2m\\vec\\omega \\times \\vec v$ khi làm việc trong hệ quay.\n\n## 8. Kỹ năng thực nghiệm (IPhO chiếm 40% điểm)\n- Lập bảng số liệu có đơn vị và sai số.\n- **Tuyến tính hóa**: biến đổi để đồ thị là đường thẳng (ví dụ vẽ $T^2$ theo $L$ cho con lắc), lấy hệ số góc bằng bình phương tối thiểu.\n- Ước lượng sai số của hệ số góc, nêu nguồn sai số hệ thống.\n\n## Tài liệu luyện thi\nĐề IPhO, APhO các năm; \"200 Puzzling Physics Problems\"; \"Physics Olympiad – Basic to Advanced Exercises\"; bộ đề HSG Quốc gia Việt Nam."
  },
  {
    "id": "ch-matter-mole",
    "subject": "chemistry",
    "group": "general",
    "level": 1,
    "title": {
      "vi": "Chất, nguyên tử, phân tử và mol",
      "en": "Matter, atoms, molecules and the mole"
    },
    "summary": {
      "vi": "Chất tinh khiết và hỗn hợp, nguyên tố, nguyên tử khối, phân tử khối, khái niệm mol và các công thức chuyển đổi.",
      "en": "Pure substances and mixtures, elements, atomic and molecular mass, the mole and conversion formulas."
    },
    "body": "## Chất và hỗn hợp\n- **Chất tinh khiết**: có tính chất xác định (nhiệt độ sôi, nóng chảy cố định). Gồm **đơn chất** (một nguyên tố: O₂, Fe) và **hợp chất** (nhiều nguyên tố: H₂O, NaCl).\n- **Hỗn hợp**: trộn nhiều chất, tách được bằng phương pháp vật lý (lọc, chưng cất, chiết, kết tinh).\n\n## Nguyên tử và phân tử\nNguyên tử gồm hạt nhân (proton mang điện dương, neutron không mang điện) và lớp vỏ electron mang điện âm. Nguyên tử trung hòa điện: số proton = số electron.\n**Nguyên tử khối** đo bằng đơn vị cacbon (u), $1\\,\\text{u} = \\tfrac1{12}$ khối lượng nguyên tử $^{12}$C. Phân tử khối bằng tổng nguyên tử khối: $M_{H_2O} = 2 \\cdot 1 + 16 = 18$.\n\n## Mol\n> **1 mol** là lượng chất chứa $N_A = 6{,}022 \\cdot 10^{23}$ hạt (nguyên tử, phân tử, ion). Khối lượng mol $M$ (g/mol) có giá trị bằng phân tử khối.\n\n| Đại lượng | Công thức |\n|---|---|\n| Số mol từ khối lượng | $n = \\dfrac{m}{M}$ |\n| Số hạt | $N = n \\cdot N_A$ |\n| Thể tích khí (đktc: 0°C, 1 atm) | $V = 22{,}4\\, n$ (lít) |\n| Thể tích khí (25°C, 1 bar) | $V = 24{,}79\\, n$ (lít) |\n| Tỉ khối khí A so với B | $d_{A/B} = \\dfrac{M_A}{M_B}$ |\n\n## Ví dụ\n$8\\,\\text{g}$ khí O₂: $n = 8/32 = 0{,}25$ mol, chứa $0{,}25 \\cdot 6{,}022 \\cdot 10^{23} \\approx 1{,}5 \\cdot 10^{23}$ phân tử, chiếm $5{,}6$ lít ở đktc.\n\n## Công thức hóa học và phần trăm khối lượng\nTrong hợp chất $A_xB_y$: $\\%A = \\dfrac{x M_A}{M_{A_xB_y}} \\cdot 100\\%$. Ngược lại, từ phần trăm khối lượng tìm công thức đơn giản nhất bằng tỉ lệ $\\dfrac{\\%A}{M_A} : \\dfrac{\\%B}{M_B}$."
  },
  {
    "id": "ch-equations",
    "subject": "chemistry",
    "group": "general",
    "level": 1,
    "title": {
      "vi": "Phản ứng hóa học và cân bằng phương trình",
      "en": "Chemical reactions and balancing equations"
    },
    "summary": {
      "vi": "Dấu hiệu phản ứng, định luật bảo toàn khối lượng, cách cân bằng phương trình và các loại phản ứng cơ bản.",
      "en": "Signs of a reaction, conservation of mass, balancing equations and the basic reaction types."
    },
    "body": "## Phản ứng hóa học\nQuá trình biến đổi chất này thành chất khác. Dấu hiệu: tạo kết tủa, khí thoát ra, đổi màu, tỏa nhiệt hoặc phát sáng. Bản chất là **liên kết giữa các nguyên tử thay đổi**, còn số nguyên tử mỗi nguyên tố giữ nguyên.\n\n> **Định luật bảo toàn khối lượng (Lavoisier)**: tổng khối lượng các chất tham gia bằng tổng khối lượng các chất sản phẩm.\n\n## Cân bằng phương trình\nChọn hệ số nguyên nhỏ nhất sao cho số nguyên tử mỗi nguyên tố ở hai vế bằng nhau. Không được sửa chỉ số trong công thức.\n\n**Phương pháp chẵn lẻ / bội chung**: $\\text{Al} + \\text{O}_2 \\to \\text{Al}_2\\text{O}_3$. Oxi: $2$ bên trái, $3$ bên phải, bội chung $6$: $3\\text{O}_2$ và $2\\text{Al}_2\\text{O}_3$, rồi Al: $4$.\n$$4\\text{Al} + 3\\text{O}_2 \\to 2\\text{Al}_2\\text{O}_3.$$\n\n**Phương pháp đại số**: đặt ẩn cho mọi hệ số, lập một phương trình cho mỗi nguyên tố rồi giải. Đây chính là cách hình minh họa \"cân bằng phương trình\" trong bài này hoạt động.\n\n**Đốt cháy hợp chất hữu cơ** $C_xH_y$: cân bằng C trước, H sau, O cuối cùng. $\\text{C}_3\\text{H}_8 + 5\\text{O}_2 \\to 3\\text{CO}_2 + 4\\text{H}_2\\text{O}$.\n\n## Các loại phản ứng\n| Loại | Dạng | Ví dụ |\n|---|---|---|\n| Hóa hợp | A + B → AB | $\\text{CaO} + \\text{H}_2\\text{O} \\to \\text{Ca(OH)}_2$ |\n| Phân hủy | AB → A + B | $\\text{CaCO}_3 \\xrightarrow{t^\\circ} \\text{CaO} + \\text{CO}_2$ |\n| Thế | A + BC → AC + B | $\\text{Fe} + \\text{CuSO}_4 \\to \\text{FeSO}_4 + \\text{Cu}$ |\n| Trao đổi | AB + CD → AD + CB | $\\text{NaCl} + \\text{AgNO}_3 \\to \\text{AgCl}\\downarrow + \\text{NaNO}_3$ |\n| Oxi hóa – khử | Có thay đổi số oxi hóa | Xem bài Oxi hóa – khử |\n\nPhản ứng trao đổi trong dung dịch chỉ xảy ra khi tạo **kết tủa, chất khí hoặc chất điện li yếu** (như nước)."
  },
  {
    "id": "ch-stoichiometry",
    "subject": "chemistry",
    "group": "general",
    "level": 1,
    "title": {
      "vi": "Tính theo phương trình hóa học",
      "en": "Stoichiometry"
    },
    "summary": {
      "vi": "Tính lượng chất theo phương trình, chất hết và chất dư, hiệu suất phản ứng, bảo toàn nguyên tố và bảo toàn khối lượng.",
      "en": "Quantities from equations, limiting and excess reagents, yield, and conservation of atoms and mass."
    },
    "body": "## Các bước\n1. Viết và cân bằng phương trình.\n2. Đổi dữ kiện ra **số mol**.\n3. Dùng **tỉ lệ hệ số** để tìm số mol chất cần tính.\n4. Đổi số mol ra đại lượng đề hỏi (khối lượng, thể tích).\n\n**Ví dụ.** Đốt $5{,}4$ g Al trong O₂ dư: $n_{Al} = 0{,}2$ mol. Theo $4\\text{Al} + 3\\text{O}_2 \\to 2\\text{Al}_2\\text{O}_3$: $n_{Al_2O_3} = 0{,}1$ mol, khối lượng $10{,}2$ g.\n\n## Chất hết, chất dư\nVới $aA + bB \\to \\dots$, so sánh $\\dfrac{n_A}{a}$ và $\\dfrac{n_B}{b}$: chất có tỉ số **nhỏ hơn** hết trước (chất giới hạn), mọi tính toán sản phẩm theo chất này.\n\n> Ví dụ: $0{,}3$ mol H₂ và $0{,}2$ mol O₂: $2\\text{H}_2 + \\text{O}_2 \\to 2\\text{H}_2\\text{O}$. $\\tfrac{0{,}3}{2} = 0{,}15 < \\tfrac{0{,}2}{1}$ nên H₂ hết, tạo $0{,}3$ mol nước, dư $0{,}05$ mol O₂.\n\n## Hiệu suất\n$$H = \\frac{\\text{lượng thực tế}}{\\text{lượng lý thuyết}} \\cdot 100\\%.$$\nTính theo chất tham gia: lượng cần dùng thực tế = lý thuyết $/ H$. Phản ứng nhiều giai đoạn: $H = H_1 \\cdot H_2 \\cdots$.\n\n## Các định luật bảo toàn giúp giải nhanh\n- **Bảo toàn khối lượng**: $m_{\\text{trước}} = m_{\\text{sau}}$.\n- **Bảo toàn nguyên tố**: số mol mỗi nguyên tố không đổi. Đốt hợp chất hữu cơ: $n_C = n_{CO_2}$, $n_H = 2n_{H_2O}$.\n- **Bảo toàn electron** (phản ứng oxi hóa – khử): tổng e nhường = tổng e nhận.\n- **Bảo toàn điện tích** trong dung dịch: tổng điện tích dương = tổng điện tích âm.\n\n## Hỗn hợp hai chất\nĐặt ẩn số mol mỗi chất, lập hệ hai phương trình (khối lượng và một dữ kiện phản ứng)."
  },
  {
    "id": "ch-solutions",
    "subject": "chemistry",
    "group": "physical",
    "level": 1,
    "title": {
      "vi": "Dung dịch và nồng độ",
      "en": "Solutions and concentration"
    },
    "summary": {
      "vi": "Độ tan, nồng độ phần trăm, nồng độ mol, pha loãng, pha trộn bằng sơ đồ đường chéo và chuẩn độ.",
      "en": "Solubility, percent and molar concentration, dilution, mixing by the cross method and titration."
    },
    "body": "## Dung dịch\nHỗn hợp đồng nhất của **chất tan** và **dung môi**. **Độ tan** $S$ là số gam chất tan trong $100$ g nước để tạo dung dịch bão hòa ở một nhiệt độ. Độ tan chất rắn thường tăng theo nhiệt độ, chất khí thì giảm.\n\n## Nồng độ\n| Loại | Công thức |\n|---|---|\n| Nồng độ phần trăm | $C\\% = \\dfrac{m_{ct}}{m_{dd}} \\cdot 100\\%$ |\n| Nồng độ mol | $C_M = \\dfrac{n}{V}$ (mol/L, V tính bằng lít) |\n| Liên hệ | $C_M = \\dfrac{10 \\cdot D \\cdot C\\%}{M}$ ($D$: khối lượng riêng g/mL) |\n\n## Pha loãng\nSố mol chất tan không đổi: $C_1V_1 = C_2V_2$. Ví dụ pha $100$ mL HCl $2$M thành $0{,}5$M cần thể tích cuối $400$ mL, tức thêm $300$ mL nước.\n\n> **An toàn**: khi pha loãng axit sunfuric đặc, rót **từ từ axit vào nước**, không làm ngược lại.\n\n## Pha trộn: sơ đồ đường chéo\nTrộn dung dịch nồng độ $C_1$ với $C_2$ để được $C$ ($C_1 < C < C_2$):\n$$\\frac{m_1}{m_2} = \\frac{C_2 - C}{C - C_1}.$$\nDùng được cho cả $C\\%$ (tỉ lệ khối lượng) và $C_M$ (tỉ lệ thể tích, coi thể tích cộng được). Nước có $C = 0$.\n\n## Chuẩn độ\nXác định nồng độ chưa biết bằng dung dịch chuẩn. Tại **điểm tương đương** số mol phản ứng vừa đủ theo hệ số. Ví dụ chuẩn độ HCl bằng NaOH: $C_{HCl}V_{HCl} = C_{NaOH}V_{NaOH}$. Nhận biết bằng chất chỉ thị (phenolphtalein chuyển hồng khi pH > 8,2) hoặc máy đo pH."
  },
  {
    "id": "ch-periodic-trends",
    "subject": "chemistry",
    "group": "general",
    "level": 1,
    "title": {
      "vi": "Bảng tuần hoàn và quy luật biến đổi",
      "en": "The periodic table and periodic trends"
    },
    "summary": {
      "vi": "Cấu trúc bảng tuần hoàn, vị trí nguyên tố từ cấu hình electron, xu hướng bán kính, độ âm điện, năng lượng ion hóa và tính kim loại.",
      "en": "Structure of the periodic table, locating elements from electron configurations, and trends in radius, electronegativity, ionisation energy and metallic character."
    },
    "body": "## Cấu trúc\nCác nguyên tố xếp theo **điện tích hạt nhân tăng dần**. Hàng ngang là **chu kỳ** (cùng số lớp electron), cột dọc là **nhóm** (cùng số electron hóa trị, tính chất tương tự).\n- Nhóm A (s, p): IA kim loại kiềm, IIA kiềm thổ, VIIA halogen, VIIIA khí hiếm.\n- Nhóm B (d, f): kim loại chuyển tiếp.\n\n## Xác định vị trí từ cấu hình\n- Số lớp electron = số thứ tự chu kỳ.\n- Nguyên tố s, p: số electron lớp ngoài cùng = số thứ tự nhóm A.\n- Ví dụ $Z = 17$: $1s^2 2s^2 2p^6 3s^2 3p^5$ → chu kỳ 3, nhóm VIIA (clo).\n\n## Quy luật biến đổi\n| Đại lượng | Trong một chu kỳ (trái → phải) | Trong một nhóm (trên → dưới) |\n|---|---|---|\n| Bán kính nguyên tử | Giảm | Tăng |\n| Độ âm điện | Tăng | Giảm |\n| Năng lượng ion hóa | Tăng (có ngoại lệ) | Giảm |\n| Tính kim loại | Giảm | Tăng |\n| Tính phi kim | Tăng | Giảm |\n\n> **Giải thích**: trong một chu kỳ, điện tích hạt nhân tăng mà số lớp không đổi nên electron bị hút mạnh hơn. Xuống một nhóm, thêm lớp electron nên electron ngoài cùng xa hạt nhân hơn.\n\n## Ngoại lệ về năng lượng ion hóa\n- $I_1(\\text{B}) < I_1(\\text{Be})$: electron 2p của B dễ tách hơn electron 2s.\n- $I_1(\\text{O}) < I_1(\\text{N})$: N có phân lớp 2p bán bão hòa bền vững.\n\n## Tính axit, bazơ của oxit và hiđroxit\nTrong chu kỳ 3: $\\text{NaOH}$ bazơ mạnh, $\\text{Mg(OH)}_2$ bazơ yếu, $\\text{Al(OH)}_3$ lưỡng tính, $\\text{H}_2\\text{SiO}_3$ axit yếu, $\\text{H}_3\\text{PO}_4$ axit trung bình, $\\text{H}_2\\text{SO}_4$ và $\\text{HClO}_4$ axit mạnh."
  },
  {
    "id": "ch-redox",
    "subject": "chemistry",
    "group": "general",
    "level": 2,
    "title": {
      "vi": "Phản ứng oxi hóa – khử",
      "en": "Redox reactions"
    },
    "summary": {
      "vi": "Số oxi hóa, chất khử và chất oxi hóa, cân bằng bằng phương pháp thăng bằng electron và ứng dụng bảo toàn electron.",
      "en": "Oxidation numbers, reducing and oxidising agents, balancing by the electron method and electron conservation."
    },
    "body": "## Số oxi hóa\nQuy tắc:\n1. Đơn chất có số oxi hóa $0$.\n2. Trong hợp chất: H là $+1$ (trừ hiđrua kim loại), O là $-2$ (trừ peroxit $-1$, OF₂), kim loại kiềm $+1$, kiềm thổ $+2$.\n3. Tổng số oxi hóa trong phân tử bằng $0$, trong ion bằng điện tích ion.\n\nVí dụ: trong $\\text{KMnO}_4$: $+1 + x + 4(-2) = 0 \\Rightarrow x = +7$.\n\n## Khái niệm\n> **Chất khử** nhường electron (số oxi hóa tăng, bị oxi hóa). **Chất oxi hóa** nhận electron (số oxi hóa giảm, bị khử). Mẹo nhớ: \"khử cho, o nhận\".\n\n## Cân bằng bằng phương pháp thăng bằng electron\n1. Xác định nguyên tố thay đổi số oxi hóa.\n2. Viết quá trình oxi hóa và quá trình khử.\n3. Nhân hệ số để **tổng e nhường = tổng e nhận**.\n4. Đặt hệ số vào phương trình, cân bằng các nguyên tố còn lại (thường H, O cuối cùng).\n\n**Ví dụ**: $\\text{Cu} + \\text{HNO}_3 \\to \\text{Cu(NO}_3)_2 + \\text{NO} + \\text{H}_2\\text{O}$.\n- $\\text{Cu}^0 \\to \\text{Cu}^{+2} + 2e$ (nhân 3)\n- $\\text{N}^{+5} + 3e \\to \\text{N}^{+2}$ (nhân 2)\n\n$$3\\text{Cu} + 8\\text{HNO}_3 \\to 3\\text{Cu(NO}_3)_2 + 2\\text{NO} + 4\\text{H}_2\\text{O}.$$\n\n## Bảo toàn electron\nTrong bài toán nhiều chất, không cần viết phương trình: $\\sum n_{e\\,\\text{nhường}} = \\sum n_{e\\,\\text{nhận}}$. Ví dụ $0{,}1$ mol Fe tan hết trong HNO₃ loãng tạo Fe³⁺ và NO: nhường $0{,}3$ mol e, nên $n_{NO} = 0{,}1$ mol.\n\n## Ứng dụng\nPin và ắc quy, luyện kim (khử oxit kim loại bằng C, CO, H₂), sự ăn mòn kim loại, quang hợp và hô hấp."
  },
  {
    "id": "ch-metals",
    "subject": "chemistry",
    "group": "general",
    "level": 2,
    "title": {
      "vi": "Kim loại và dãy điện hóa",
      "en": "Metals and the electrochemical series"
    },
    "summary": {
      "vi": "Tính chất vật lý và hóa học chung của kim loại, dãy hoạt động hóa học, điều chế kim loại và ăn mòn.",
      "en": "General physical and chemical properties of metals, the activity series, metal production and corrosion."
    },
    "body": "## Tính chất vật lý chung\nDẻo, dẫn điện, dẫn nhiệt, ánh kim. Nguyên nhân là **liên kết kim loại**: các electron tự do di chuyển trong mạng tinh thể ion dương. Dẫn điện tốt nhất: Ag > Cu > Au > Al > Fe.\n\n## Tính chất hóa học: tính khử\nKim loại dễ nhường electron: $\\text{M} \\to \\text{M}^{n+} + ne$.\n- Tác dụng với phi kim: $2\\text{Na} + \\text{Cl}_2 \\to 2\\text{NaCl}$.\n- Tác dụng với axit (HCl, H₂SO₄ loãng): kim loại **đứng trước H** giải phóng H₂.\n- Với HNO₃ và H₂SO₄ đặc nóng: hầu hết kim loại (trừ Au, Pt) phản ứng nhưng **không** giải phóng H₂ mà tạo NO, NO₂, SO₂... Al, Fe, Cr bị **thụ động hóa** trong HNO₃ và H₂SO₄ đặc nguội.\n- Tác dụng với dung dịch muối: kim loại mạnh hơn đẩy kim loại yếu hơn ra (trừ kim loại kiềm, kiềm thổ phản ứng với nước trước).\n\n## Dãy điện hóa\n$$\\text{K, Na, Mg, Al, Zn, Fe, Ni, Sn, Pb, (H), Cu, Hg, Ag, Pt, Au}$$\n> Quy tắc $\\alpha$: chất oxi hóa mạnh hơn tác dụng với chất khử mạnh hơn, tạo chất oxi hóa và chất khử yếu hơn. Ví dụ $\\text{Fe} + \\text{Cu}^{2+} \\to \\text{Fe}^{2+} + \\text{Cu}$, nhưng $\\text{Cu} + 2\\text{Fe}^{3+} \\to \\text{Cu}^{2+} + 2\\text{Fe}^{2+}$ vì cặp Fe³⁺/Fe²⁺ đứng sau Cu²⁺/Cu.\n\n## Điều chế kim loại\nKhử ion kim loại $\\text{M}^{n+} + ne \\to \\text{M}$:\n| Phương pháp | Áp dụng |\n|---|---|\n| Điện phân nóng chảy | K đến Al (kim loại rất mạnh) |\n| Nhiệt luyện (khử oxit bằng C, CO, H₂, Al) | Kim loại trung bình: Zn, Fe, Pb, Cu |\n| Thủy luyện (kim loại mạnh đẩy kim loại yếu) | Cu, Ag, Au |\n| Điện phân dung dịch | Kim loại sau Al |\n\n## Ăn mòn kim loại\n- **Hóa học**: kim loại phản ứng trực tiếp với chất oxi hóa (khí Cl₂, O₂ ở nhiệt độ cao).\n- **Điện hóa**: hai kim loại (hoặc kim loại và C) tiếp xúc nhau trong dung dịch điện li tạo pin; kim loại mạnh hơn (cực âm) bị ăn mòn. Đây là nguyên nhân thép gỉ trong không khí ẩm.\n- Chống ăn mòn: sơn, mạ; **bảo vệ điện hóa** bằng cách gắn kẽm vào vỏ tàu biển."
  },
  {
    "id": "ch-nonmetals",
    "subject": "chemistry",
    "group": "general",
    "level": 2,
    "title": {
      "vi": "Phi kim: halogen, oxi – lưu huỳnh, nitơ – photpho, cacbon – silic",
      "en": "Nonmetals: halogens, O–S, N–P, C–Si"
    },
    "summary": {
      "vi": "Tính chất và hợp chất quan trọng của các nhóm phi kim, axit tương ứng và ứng dụng trong đời sống.",
      "en": "Properties and key compounds of the nonmetal groups, their acids and everyday uses."
    },
    "body": "## Tính chất chung\nPhi kim có xu hướng **nhận electron** (tính oxi hóa), độ âm điện lớn. Nhiều phi kim vừa có tính oxi hóa vừa có tính khử (S, N, C).\n\n## Halogen (nhóm VIIA): F, Cl, Br, I\n- Tính oxi hóa giảm dần $\\text{F}_2 > \\text{Cl}_2 > \\text{Br}_2 > \\text{I}_2$. Halogen mạnh đẩy halogen yếu khỏi muối: $\\text{Cl}_2 + 2\\text{NaBr} \\to 2\\text{NaCl} + \\text{Br}_2$.\n- Điều chế Cl₂ trong phòng thí nghiệm: $\\text{MnO}_2 + 4\\text{HCl đặc} \\to \\text{MnCl}_2 + \\text{Cl}_2 + 2\\text{H}_2\\text{O}$.\n- Nhận biết ion halogenua bằng AgNO₃: AgCl trắng, AgBr vàng nhạt, AgI vàng. AgF tan.\n- Nước Javel (NaClO), clorua vôi dùng tẩy trắng, sát trùng.\n\n## Oxi – lưu huỳnh (nhóm VIA)\n- O₃ (ozon) oxi hóa mạnh hơn O₂, tầng ozon hấp thụ tia tử ngoại.\n- S: tính oxi hóa ($\\text{Fe} + \\text{S} \\to \\text{FeS}$) và tính khử ($\\text{S} + \\text{O}_2 \\to \\text{SO}_2$).\n- SO₂ gây mưa axit. H₂S có mùi trứng thối, rất độc.\n- **H₂SO₄ đặc**: tính oxi hóa mạnh, háo nước (làm than hóa đường). Sản xuất theo phương pháp tiếp xúc: S → SO₂ → SO₃ → H₂SO₄ (xúc tác V₂O₅).\n\n## Nitơ – photpho (nhóm VA)\n- N₂ rất bền (liên kết ba), chỉ phản ứng ở nhiệt độ cao.\n- NH₃: tổng hợp Haber $\\text{N}_2 + 3\\text{H}_2 \\rightleftharpoons 2\\text{NH}_3$ (Fe, 450°C, 200 atm). Dung dịch NH₃ có tính bazơ yếu.\n- **HNO₃**: axit mạnh, oxi hóa mạnh với hầu hết kim loại, sản phẩm khử NO₂, NO, N₂O, N₂, NH₄NO₃ tùy nồng độ và kim loại.\n- Phân bón: đạm (N), lân (P₂O₅), kali (K₂O).\n\n## Cacbon – silic (nhóm IVA)\n- Các dạng thù hình của cacbon: kim cương, than chì, fuleren, graphen.\n- CO độc (liên kết với hemoglobin), là chất khử trong luyện kim. CO₂ gây hiệu ứng nhà kính.\n- Si là chất bán dẫn quan trọng; SiO₂ là thành phần chính của cát, thủy tinh."
  },
  {
    "id": "ch-solubility",
    "subject": "chemistry",
    "group": "physical",
    "level": 2,
    "title": {
      "vi": "Cân bằng hòa tan và tích số tan",
      "en": "Solubility equilibria and K_sp"
    },
    "summary": {
      "vi": "Tích số tan Ksp, tính độ tan mol, điều kiện kết tủa, hiệu ứng ion chung và kết tủa phân đoạn.",
      "en": "Solubility product K_sp, molar solubility, precipitation conditions, the common-ion effect and fractional precipitation."
    },
    "body": "## Tích số tan\nMuối ít tan $\\text{A}_m\\text{B}_n$ trong nước bão hòa có cân bằng\n$$\\text{A}_m\\text{B}_n(r) \\rightleftharpoons m\\text{A}^{n+} + n\\text{B}^{m-}, \\qquad K_{sp} = [\\text{A}^{n+}]^m[\\text{B}^{m-}]^n.$$\n$K_{sp}$ chỉ phụ thuộc nhiệt độ.\n\n## Độ tan mol\nGọi $s$ là số mol muối tan trong 1 lít: $[\\text{A}] = ms$, $[\\text{B}] = ns$, nên $K_{sp} = m^m n^n s^{m+n}$.\n- AgCl: $K_{sp} = s^2 = 1{,}8 \\cdot 10^{-10} \\Rightarrow s \\approx 1{,}3 \\cdot 10^{-5}$ M.\n- $\\text{Ag}_2\\text{CrO}_4$: $K_{sp} = 4s^3$.\n\n> Không so sánh độ tan chỉ bằng $K_{sp}$ khi hai muối có công thức khác dạng: $\\text{Ag}_2\\text{CrO}_4$ có $K_{sp} = 1{,}1 \\cdot 10^{-12}$ nhỏ hơn AgCl nhưng lại **tan nhiều hơn** ($s \\approx 6{,}5 \\cdot 10^{-5}$ M).\n\n## Điều kiện kết tủa\nTính tích ion $Q$ với nồng độ hiện tại:\n- $Q > K_{sp}$: có kết tủa.\n- $Q = K_{sp}$: dung dịch bão hòa.\n- $Q < K_{sp}$: chưa kết tủa.\n\n## Hiệu ứng ion chung\nThêm ion đã có trong cân bằng làm **giảm độ tan** (cân bằng chuyển sang trái, nguyên lý Le Chatelier). AgCl trong NaCl $0{,}1$ M: $s = K_{sp}/0{,}1 = 1{,}8 \\cdot 10^{-9}$ M, nhỏ hơn khoảng 7000 lần so với trong nước.\n\n## Kết tủa phân đoạn\nThêm từ từ Ag⁺ vào dung dịch chứa Cl⁻ và I⁻: AgI ($K_{sp} \\approx 8{,}5 \\cdot 10^{-17}$) kết tủa trước. Ứng dụng tách ion và phương pháp chuẩn độ Mohr (dùng CrO₄²⁻ làm chỉ thị).\n\n## Ảnh hưởng của pH\nMuối của axit yếu (CaCO₃, các sunfua, hiđroxit) tan nhiều hơn trong môi trường axit vì anion bị proton hóa. Đó là lý do mưa axit ăn mòn đá vôi."
  },
  {
    "id": "ch-organic-basics",
    "subject": "chemistry",
    "group": "organic",
    "level": 1,
    "title": {
      "vi": "Đại cương hóa hữu cơ và hiđrocacbon",
      "en": "Organic chemistry basics and hydrocarbons"
    },
    "summary": {
      "vi": "Đặc điểm hợp chất hữu cơ, đồng đẳng, đồng phân, danh pháp IUPAC, ankan, anken, ankin và aren.",
      "en": "Features of organic compounds, homologous series, isomers, IUPAC naming, alkanes, alkenes, alkynes and arenes."
    },
    "body": "## Hợp chất hữu cơ\nHợp chất của cacbon (trừ CO, CO₂, muối cacbonat, xianua...). Đặc điểm: liên kết chủ yếu là **cộng hóa trị**, dễ cháy, phản ứng chậm và thường tạo nhiều sản phẩm.\n\nCacbon có hóa trị IV, liên kết với nhau tạo **mạch** thẳng, nhánh hoặc vòng.\n\n## Đồng đẳng và đồng phân\n- **Đồng đẳng**: cùng loại, hơn kém nhau một hay nhiều nhóm CH₂, tính chất hóa học tương tự.\n- **Đồng phân**: cùng công thức phân tử, khác cấu tạo. Ví dụ C₄H₁₀ có butan và isobutan (2-metylpropan). Đồng phân hình học (cis/trans) gặp ở anken.\n\n## Danh pháp IUPAC\nChọn **mạch chính** dài nhất (chứa liên kết bội, nhóm chức), đánh số sao cho nhóm chức hoặc nhánh có số nhỏ nhất, rồi ghép: vị trí nhánh – tên nhánh + tên mạch chính + đuôi.\nVí dụ: $\\text{CH}_3\\text{–CH(CH}_3\\text{)–CH}_2\\text{–CH}_3$ là **2-metylbutan**.\n\n## Các loại hiđrocacbon\n| Loại | Công thức chung | Liên kết | Phản ứng đặc trưng |\n|---|---|---|---|\n| Ankan | $\\text{C}_n\\text{H}_{2n+2}$ | Chỉ liên kết đơn | Thế (với Cl₂, ánh sáng), cháy |\n| Anken | $\\text{C}_n\\text{H}_{2n}$ | Một liên kết đôi | Cộng (H₂, Br₂, HX), trùng hợp |\n| Ankin | $\\text{C}_n\\text{H}_{2n-2}$ | Một liên kết ba | Cộng; ank-1-in tạo kết tủa với AgNO₃/NH₃ |\n| Aren (benzen) | $\\text{C}_n\\text{H}_{2n-6}$ | Vòng thơm | Thế (dễ), cộng (khó) |\n\n> **Nhận biết anken, ankin**: làm mất màu dung dịch brom. Ankan không làm mất màu.\n\n## Quy tắc Markovnikov\nKhi cộng HX vào anken bất đối xứng, H cộng vào cacbon có **nhiều H hơn**, X cộng vào cacbon có ít H hơn. $\\text{CH}_2\\text{=CH–CH}_3 + \\text{HBr} \\to \\text{CH}_3\\text{–CHBr–CH}_3$ (sản phẩm chính).\n\n## Nguồn hiđrocacbon\nDầu mỏ (chưng cất phân đoạn, cracking), khí thiên nhiên (chủ yếu CH₄), than đá."
  },
  {
    "id": "ch-functional-groups",
    "subject": "chemistry",
    "group": "organic",
    "level": 2,
    "title": {
      "vi": "Nhóm chức: ancol, anđehit, axit cacboxylic, este, amin",
      "en": "Functional groups: alcohols, aldehydes, acids, esters, amines"
    },
    "summary": {
      "vi": "Tính chất đặc trưng và phản ứng nhận biết của các nhóm chức hữu cơ quan trọng.",
      "en": "Characteristic properties and identification reactions of the key organic functional groups."
    },
    "body": "## Nhóm chức quyết định tính chất\nNhóm chức là nhóm nguyên tử gây ra phản ứng đặc trưng của hợp chất.\n\n| Loại | Nhóm chức | Ví dụ |\n|---|---|---|\n| Ancol | –OH (gắn C no) | C₂H₅OH (etanol) |\n| Phenol | –OH gắn vòng benzen | C₆H₅OH |\n| Anđehit | –CHO | HCHO, CH₃CHO |\n| Xeton | >C=O | CH₃COCH₃ (axeton) |\n| Axit cacboxylic | –COOH | CH₃COOH (axit axetic) |\n| Este | –COO– | CH₃COOC₂H₅ |\n| Amin | –NH₂ | CH₃NH₂, C₆H₅NH₂ (anilin) |\n\n## Ancol\n- Tác dụng với Na giải phóng H₂.\n- Oxi hóa: ancol bậc 1 → anđehit → axit; ancol bậc 2 → xeton; ancol bậc 3 khó bị oxi hóa.\n- Tách nước (H₂SO₄ đặc, 170°C) tạo anken.\n- Ancol đa chức có ≥ 2 nhóm OH kề nhau (glixerol) hòa tan Cu(OH)₂ tạo dung dịch xanh lam.\n- Nhiệt độ sôi cao hơn hiđrocacbon tương ứng nhờ **liên kết hiđro**.\n\n## Anđehit\nVừa có tính khử vừa có tính oxi hóa. **Phản ứng tráng bạc** với AgNO₃/NH₃ tạo Ag: dùng để nhận biết –CHO (HCHO cho 4Ag mỗi phân tử).\n\n## Axit cacboxylic\nTính axit yếu nhưng mạnh hơn H₂CO₃: tác dụng với CaCO₃ giải phóng CO₂. Phản ứng **este hóa** (thuận nghịch, xúc tác H₂SO₄ đặc):\n$$\\text{RCOOH} + \\text{R'OH} \\rightleftharpoons \\text{RCOOR'} + \\text{H}_2\\text{O}.$$\n\n## Este và chất béo\nEste có mùi thơm (isoamyl axetat mùi chuối). **Thủy phân** trong kiềm (xà phòng hóa) là phản ứng một chiều. Chất béo là este của glixerol với axit béo; xà phòng hóa chất béo tạo xà phòng và glixerol.\n\n## Amin\nCó tính bazơ do cặp electron tự do trên N. Tính bazơ: $\\text{CH}_3\\text{NH}_2 > \\text{NH}_3 > \\text{C}_6\\text{H}_5\\text{NH}_2$. Anilin tạo kết tủa trắng với nước brom."
  },
  {
    "id": "ch-polymers-biomolecules",
    "subject": "chemistry",
    "group": "organic",
    "level": 2,
    "title": {
      "vi": "Polime, cacbohiđrat, protein",
      "en": "Polymers, carbohydrates and proteins"
    },
    "summary": {
      "vi": "Phản ứng trùng hợp và trùng ngưng, các vật liệu polime, glucozơ, tinh bột, xenlulozơ, amino axit và protein.",
      "en": "Addition and condensation polymerisation, polymer materials, glucose, starch, cellulose, amino acids and proteins."
    },
    "body": "## Polime\nPhân tử rất lớn gồm nhiều mắt xích lặp lại. **Hệ số polime hóa** $n$ = phân tử khối polime / phân tử khối mắt xích.\n\n| Phản ứng | Điều kiện monome | Ví dụ |\n|---|---|---|\n| Trùng hợp | Có liên kết bội hoặc vòng kém bền | $n\\,\\text{CH}_2\\text{=CH}_2 \\to (\\text{–CH}_2\\text{–CH}_2\\text{–})_n$ (PE) |\n| Trùng ngưng | Có ít nhất 2 nhóm chức phản ứng được, tách ra phân tử nhỏ (H₂O) | Nilon-6,6 từ hexametylenđiamin và axit ađipic |\n\nVật liệu: chất dẻo (PE, PVC, PS, PMMA), tơ (nilon, tơ tằm, tơ visco), cao su (buna, isopren), keo dán.\n\n## Cacbohiđrat\n| Chất | Loại | Đặc điểm |\n|---|---|---|\n| Glucozơ C₆H₁₂O₆ | Monosaccarit | Có nhóm –CHO và 5 nhóm –OH: tráng bạc, hòa tan Cu(OH)₂ |\n| Fructozơ C₆H₁₂O₆ | Monosaccarit | Đồng phân của glucozơ, ngọt nhất |\n| Saccarozơ C₁₂H₂₂O₁₁ | Đisaccarit | Đường mía, không tráng bạc; thủy phân ra glucozơ + fructozơ |\n| Tinh bột (C₆H₁₀O₅)ₙ | Polisaccarit | Amilozơ và amilopectin; gặp iot cho màu xanh tím |\n| Xenlulozơ (C₆H₁₀O₅)ₙ | Polisaccarit | Mạch thẳng, tạo sợi; thành tế bào thực vật |\n\nQuang hợp: $6\\text{CO}_2 + 6\\text{H}_2\\text{O} \\xrightarrow{\\text{ánh sáng, diệp lục}} \\text{C}_6\\text{H}_{12}\\text{O}_6 + 6\\text{O}_2$.\n\n## Amino axit và protein\n- **Amino axit** có cả nhóm –NH₂ và –COOH, nên **lưỡng tính**, tồn tại dạng ion lưỡng cực.\n- Các amino axit nối với nhau bằng **liên kết peptit** –CO–NH– tạo peptit và protein.\n- Protein bị **đông tụ** khi đun nóng hoặc gặp axit, bazơ, muối kim loại nặng (luộc trứng, nấu canh cua).\n- **Phản ứng màu biure**: protein + Cu(OH)₂ cho màu tím.\n\n## Enzim\nLà protein xúc tác sinh học, rất chọn lọc và hoạt động tốt ở nhiệt độ, pH thích hợp (khoảng 37°C trong cơ thể)."
  },
  {
    "id": "ch-coordination",
    "subject": "chemistry",
    "group": "general",
    "level": 3,
    "title": {
      "vi": "Phức chất và hóa học kim loại chuyển tiếp",
      "en": "Coordination compounds and transition-metal chemistry"
    },
    "summary": {
      "vi": "Phối tử, số phối trí, danh pháp phức chất, hình học, thuyết trường tinh thể và màu sắc của phức.",
      "en": "Ligands, coordination numbers, naming complexes, geometry, crystal field theory and the colour of complexes."
    },
    "body": "## Phức chất\nGồm **ion trung tâm** (thường là kim loại chuyển tiếp) liên kết với các **phối tử** bằng liên kết cho – nhận: phối tử cho cặp electron, ion trung tâm nhận vào orbital trống. Ví dụ $[\\text{Cu(NH}_3)_4]^{2+}$ màu xanh thẫm, $[\\text{Fe(CN)}_6]^{3-}$.\n\n- **Phối tử một càng**: H₂O, NH₃, Cl⁻, CN⁻. **Nhiều càng**: etilenđiamin (2 càng), EDTA (6 càng) tạo phức vòng rất bền (hiệu ứng chelat).\n- **Số phối trí**: số liên kết từ phối tử tới ion trung tâm, thường 2, 4 hoặc 6.\n\n## Hình học\n| Số phối trí | Hình học | Ví dụ |\n|---|---|---|\n| 2 | Thẳng | $[\\text{Ag(NH}_3)_2]^+$ |\n| 4 | Tứ diện | $[\\text{ZnCl}_4]^{2-}$ |\n| 4 | Vuông phẳng | $[\\text{PtCl}_4]^{2-}$, $[\\text{Ni(CN)}_4]^{2-}$ |\n| 6 | Bát diện | $[\\text{Fe(H}_2\\text{O)}_6]^{2+}$ |\n\nPhức vuông phẳng và bát diện có đồng phân hình học (cis/trans). Cisplatin $\\text{cis-[Pt(NH}_3)_2\\text{Cl}_2]$ là thuốc chống ung thư, dạng trans không có tác dụng.\n\n## Thuyết trường tinh thể\nPhối tử làm tách 5 orbital $d$. Trong phức bát diện: 3 orbital $t_{2g}$ thấp hơn, 2 orbital $e_g$ cao hơn, cách nhau năng lượng $\\Delta_o$.\n- **Dãy hóa phổ**: $\\text{I}^- < \\text{Br}^- < \\text{Cl}^- < \\text{F}^- < \\text{H}_2\\text{O} < \\text{NH}_3 < \\text{en} < \\text{CN}^- < \\text{CO}$ (trường yếu → mạnh).\n- Trường mạnh ($\\Delta_o$ lớn) cho phức **spin thấp**, trường yếu cho **spin cao**. Số electron độc thân quyết định tính thuận từ.\n\n## Màu sắc\nElectron hấp thụ photon để nhảy từ $t_{2g}$ lên $e_g$ ($E = \\Delta_o$). Ta thấy **màu bù** của màu bị hấp thụ. $[\\text{Ti(H}_2\\text{O)}_6]^{3+}$ hấp thụ ánh sáng lục – vàng nên có màu tím. Ion $d^0$ và $d^{10}$ (Zn²⁺, Sc³⁺) thường không màu.\n\n## Ứng dụng\nHemoglobin (phức của Fe²⁺), vitamin B₁₂ (Co), chuẩn độ complexon bằng EDTA để xác định độ cứng của nước, xúc tác công nghiệp."
  },
  {
    "id": "ch-spectroscopy",
    "subject": "chemistry",
    "group": "physical",
    "level": 3,
    "title": {
      "vi": "Phổ học: IR, UV–Vis, NMR và khối phổ",
      "en": "Spectroscopy: IR, UV–Vis, NMR and mass spectrometry"
    },
    "summary": {
      "vi": "Cách các phương pháp phổ giúp xác định cấu trúc phân tử: nhóm chức, hệ liên hợp, môi trường hiđro và phân tử khối.",
      "en": "How spectroscopic methods reveal molecular structure: functional groups, conjugation, hydrogen environments and molecular mass."
    },
    "body": "## Nguyên lý chung\nPhân tử hấp thụ bức xạ điện từ khi năng lượng photon $E = h\\nu$ khớp với chênh lệch giữa hai mức năng lượng. Mỗi vùng phổ \"thăm dò\" một loại chuyển mức khác nhau.\n\n| Phương pháp | Bức xạ | Chuyển mức | Cho biết |\n|---|---|---|---|\n| UV–Vis | Tử ngoại, khả kiến | Electron | Hệ liên hợp, nồng độ |\n| IR | Hồng ngoại | Dao động liên kết | Nhóm chức |\n| NMR | Sóng vô tuyến (trong từ trường) | Spin hạt nhân | Môi trường của H, C |\n| MS | Không dùng bức xạ | Ion hóa, phân mảnh | Phân tử khối, mảnh cấu trúc |\n\n## Phổ hồng ngoại (IR)\nMỗi loại liên kết dao động ở số sóng đặc trưng:\n- O–H rộng ở $3200$–$3600\\,\\text{cm}^{-1}$ (ancol), rất rộng $2500$–$3300$ (axit).\n- N–H khoảng $3300$–$3500$.\n- C=O mạnh, sắc ở $1650$–$1750$.\n- C≡N, C≡C khoảng $2100$–$2260$.\n\n## Phổ UV–Vis và định luật Lambert–Beer\n$$A = \\varepsilon\\, \\ell\\, c.$$\nĐộ hấp thụ tỉ lệ với nồng độ, dùng để định lượng. Hệ liên hợp càng dài, bước sóng hấp thụ càng lớn; β-caroten (11 liên kết đôi liên hợp) hấp thụ ánh sáng xanh nên có màu cam.\n\n## Cộng hưởng từ hạt nhân ¹H-NMR\n- **Độ chuyển dịch hóa học** $\\delta$ (ppm): H gần nguyên tử âm điện bị \"phản chắn\", $\\delta$ lớn. Ví dụ: ankan $0{,}9$–$1{,}5$; H cạnh C=O khoảng $2$; H trên C–O $3{,}3$–$4$; H thơm $7$–$8$; anđehit $9$–$10$; axit $10$–$12$.\n- **Diện tích pic** tỉ lệ với số H tương đương.\n- **Tách pic** theo quy tắc $n + 1$: H có $n$ H lân cận cho $n + 1$ vạch. Etanol: CH₃ là vạch ba, CH₂ là vạch bốn.\n\n## Khối phổ (MS)\nPhân tử bị ion hóa thành ion phân tử $M^+$, cho **phân tử khối**. Các mảnh vỡ cho manh mối cấu trúc. Đồng vị Cl ($^{35}$Cl : $^{37}$Cl ≈ 3 : 1) tạo cặp pic $M$, $M + 2$ đặc trưng.\n\n## Kết hợp\nBài xác định cấu trúc thường cho công thức phân tử, tính độ bất bão hòa $k = \\dfrac{2C + 2 + N - H - X}{2}$, rồi dùng IR tìm nhóm chức và NMR ghép khung cacbon."
  }
];

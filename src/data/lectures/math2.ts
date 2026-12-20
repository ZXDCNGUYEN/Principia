import type { Lecture } from './types';

/** Olympiad-level math lectures (generated, edit freely). */
export const MATH_ADVANCED_LECTURES: Lecture[] = [
  {
    "id": "m-crt",
    "subject": "math",
    "group": "number",
    "level": 2,
    "title": {
      "vi": "Định lý thặng dư Trung Hoa (CRT)",
      "en": "Chinese Remainder Theorem"
    },
    "summary": {
      "vi": "Giải hệ đồng dư với các modulo nguyên tố cùng nhau, cách dựng nghiệm và trường hợp modulo không nguyên tố cùng nhau.",
      "en": "Solving systems of congruences, constructing the solution, and the non-coprime case."
    },
    "body": "## Phát biểu\n> **Định lý (CRT).** Nếu $m_1, m_2, \\dots, m_k$ đôi một nguyên tố cùng nhau và $M = m_1 m_2 \\cdots m_k$, thì hệ\n> $$x \\equiv a_1 \\pmod{m_1},\\ \\dots,\\ x \\equiv a_k \\pmod{m_k}$$\n> có **đúng một** nghiệm modulo $M$.\n\n## Cách dựng nghiệm\nĐặt $M_i = M / m_i$ và $y_i = M_i^{-1} \\bmod m_i$ (tồn tại vì $\\gcd(M_i, m_i) = 1$). Khi đó\n$$x = \\sum_{i=1}^{k} a_i M_i y_i \\pmod M.$$\nMỗi số hạng $a_i M_i y_i$ đồng dư $a_i$ theo $m_i$ và chia hết cho mọi $m_j$ khác.\n\n**Ví dụ.** $x \\equiv 2 \\pmod 3$, $x \\equiv 3 \\pmod 5$, $x \\equiv 2 \\pmod 7$. Có $M = 105$, $M_1 = 35 \\equiv 2$, $y_1 = 2$; $M_2 = 21 \\equiv 1$, $y_2 = 1$; $M_3 = 15 \\equiv 1$, $y_3 = 1$. Vậy $x = 2\\cdot35\\cdot2 + 3\\cdot21 + 2\\cdot15 = 233 \\equiv 23 \\pmod{105}$.\n\n## Modulo không nguyên tố cùng nhau\nHệ $x \\equiv a \\pmod m$, $x \\equiv b \\pmod n$ có nghiệm khi và chỉ khi $\\gcd(m, n) \\mid a - b$. Khi đó nghiệm duy nhất modulo $\\operatorname{lcm}(m, n)$. Gộp từng cặp bằng Euclid mở rộng.\n\n## Ứng dụng\n- Tính $N \\bmod M$ khi $M$ là tích nhiều số nguyên tố nhỏ (ví dụ tính $\\binom{n}{k} \\bmod 2022$).\n- Chứng minh tồn tại: \"có $k$ số liên tiếp, mỗi số chia hết cho một bình phương khác 1\".\n- Trong lập trình: nhân số lớn bằng nhiều modulo rồi ghép lại.",
    "practice": [
      "crt-two"
    ]
  },
  {
    "id": "m-lte-legendre",
    "subject": "math",
    "group": "number",
    "level": 3,
    "title": {
      "vi": "Công thức Legendre, định lý Kummer và bổ đề LTE",
      "en": "Legendre, Kummer and Lifting The Exponent"
    },
    "summary": {
      "vi": "Đếm số mũ của số nguyên tố p trong n!, trong hệ số nhị thức, và trong a^n − b^n.",
      "en": "p-adic valuation of n!, of binomial coefficients, and of a^n − b^n."
    },
    "body": "## Ký hiệu\n$v_p(n)$ là số mũ lớn nhất của số nguyên tố $p$ chia hết $n$. Ví dụ $v_2(48) = 4$.\n\n## Công thức Legendre\n> $$v_p(n!) = \\sum_{i \\ge 1} \\left\\lfloor \\frac{n}{p^i} \\right\\rfloor = \\frac{n - s_p(n)}{p - 1},$$\n> với $s_p(n)$ là tổng chữ số của $n$ trong hệ cơ số $p$.\n\n**Ví dụ.** Số chữ số 0 tận cùng của $100!$ là $v_5(100!) = 20 + 4 = 24$.\n\n## Định lý Kummer\n> $v_p\\binom{m+n}{m}$ bằng **số lần nhớ** khi cộng $m$ và $n$ trong hệ cơ số $p$.\n\nHệ quả: $\\binom{n}{k}$ lẻ khi và chỉ khi các bit của $k$ là tập con các bit của $n$ (`(k & n) == k`).\n\n## Bổ đề nâng số mũ (LTE)\nCho $p$ nguyên tố lẻ, $p \\mid a - b$, $p \\nmid a$, $p \\nmid b$. Khi đó\n> $$v_p(a^n - b^n) = v_p(a - b) + v_p(n).$$\n> Nếu thêm $n$ lẻ thì $v_p(a^n + b^n) = v_p(a + b) + v_p(n)$.\n\nVới $p = 2$, $a, b$ lẻ và $n$ chẵn:\n$$v_2(a^n - b^n) = v_2(a - b) + v_2(a + b) + v_2(n) - 1.$$\n\n**Ví dụ.** $v_3(4^{81} - 1) = v_3(3) + v_3(81) = 1 + 4 = 5$.\n\n## Bài tập\n- Tìm $n$ để $2^n \\mid 3^{n} - 1$… (dùng LTE với $p=2$, đáp số $n \\in \\{1, 2, 4\\}$).\n- Chứng minh $\\binom{2n}{n}$ chia hết cho mọi số nguyên tố $p$ thuộc $(n, 2n]$.",
    "practice": [
      "legendre"
    ]
  },
  {
    "id": "m-order-primitive-root",
    "subject": "math",
    "group": "number",
    "level": 3,
    "title": {
      "vi": "Cấp của phần tử, căn nguyên thủy, logarit rời rạc",
      "en": "Order, primitive roots, discrete logarithm"
    },
    "summary": {
      "vi": "Cấp của a modulo n, khi nào tồn tại căn nguyên thủy, cách tìm và ứng dụng để giải phương trình mũ đồng dư.",
      "en": "Multiplicative order, existence and search of primitive roots, and discrete logs."
    },
    "body": "## Cấp của phần tử\nVới $\\gcd(a, n) = 1$, **cấp** $\\operatorname{ord}_n(a)$ là số nguyên dương $d$ nhỏ nhất sao cho $a^d \\equiv 1 \\pmod n$.\n> **Tính chất.** $a^k \\equiv 1 \\pmod n \\iff \\operatorname{ord}_n(a) \\mid k$. Đặc biệt $\\operatorname{ord}_n(a) \\mid \\varphi(n)$.\n\n**Ví dụ.** $\\operatorname{ord}_7(2) = 3$ vì $2^3 = 8 \\equiv 1$.\n\n## Căn nguyên thủy\n$g$ là căn nguyên thủy modulo $n$ nếu $\\operatorname{ord}_n(g) = \\varphi(n)$. Khi đó $g^0, g^1, \\dots, g^{\\varphi(n)-1}$ chạy qua mọi số nguyên tố cùng nhau với $n$.\n> **Định lý.** Căn nguyên thủy modulo $n$ tồn tại khi và chỉ khi $n \\in \\{1, 2, 4, p^k, 2p^k\\}$ với $p$ nguyên tố lẻ.\n\n**Cách tìm.** Phân tích $\\varphi(n) = \\prod q_i^{e_i}$. Số $g$ là căn nguyên thủy khi $g^{\\varphi(n)/q_i} \\not\\equiv 1$ với mọi $i$. Thử $g = 2, 3, \\dots$ là đủ nhanh.\n\n## Logarit rời rạc\nTìm $x$ với $g^x \\equiv b \\pmod p$. Thuật toán **baby-step giant-step** chạy $O(\\sqrt p)$:\n```cpp\n// trả về x nhỏ nhất với a^x = b (mod m), gcd(a, m) = 1; -1 nếu không có\nlong long bsgs(long long a, long long b, long long m) {\n    long long n = sqrtl(m) + 1, an = 1;\n    for (int i = 0; i < n; i++) an = an * a % m;\n    unordered_map<long long, long long> vals;\n    for (long long q = 0, cur = b; q <= n; q++, cur = cur * a % m) vals[cur] = q;\n    for (long long p = 1, cur = 1; p <= n; p++) {\n        cur = cur * an % m;\n        if (vals.count(cur)) return n * p - vals[cur];\n    }\n    return -1;\n}\n```\n\n## Ứng dụng\n- Phương trình $x^k \\equiv a \\pmod p$ chuyển thành phương trình tuyến tính trên số mũ.\n- Chứng minh: nếu $p$ nguyên tố lẻ, $p \\mid a^2 + 1$ thì $p \\equiv 1 \\pmod 4$ (vì $\\operatorname{ord}_p(a) = 4$ chia hết $p-1$).",
    "practice": [
      "discrete-log"
    ]
  },
  {
    "id": "m-quadratic-residues",
    "subject": "math",
    "group": "number",
    "level": 3,
    "title": {
      "vi": "Thặng dư bậc hai, ký hiệu Legendre, luật thuận nghịch",
      "en": "Quadratic residues and reciprocity"
    },
    "summary": {
      "vi": "Khi nào x² ≡ a (mod p) có nghiệm: tiêu chuẩn Euler, ký hiệu Legendre và luật thuận nghịch bậc hai.",
      "en": "When x² ≡ a (mod p) is solvable: Euler criterion, Legendre symbol, quadratic reciprocity."
    },
    "body": "## Định nghĩa\nVới $p$ nguyên tố lẻ, $a$ là **thặng dư bậc hai** modulo $p$ nếu $x^2 \\equiv a$ có nghiệm. Có đúng $\\frac{p-1}{2}$ thặng dư khác 0.\n\n**Ký hiệu Legendre:** $\\left(\\frac{a}{p}\\right) = 1$ nếu $a$ là thặng dư khác 0, $-1$ nếu không phải, $0$ nếu $p \\mid a$.\n\n## Tiêu chuẩn Euler\n> $$\\left(\\frac{a}{p}\\right) \\equiv a^{\\frac{p-1}{2}} \\pmod p.$$\nHệ quả: ký hiệu Legendre có tính nhân, $\\left(\\frac{ab}{p}\\right) = \\left(\\frac{a}{p}\\right)\\left(\\frac{b}{p}\\right)$.\n\n## Các giá trị đặc biệt\n- $\\left(\\frac{-1}{p}\\right) = 1 \\iff p \\equiv 1 \\pmod 4$.\n- $\\left(\\frac{2}{p}\\right) = 1 \\iff p \\equiv \\pm 1 \\pmod 8$.\n\n## Luật thuận nghịch bậc hai (Gauss)\n> Với $p \\ne q$ nguyên tố lẻ: $$\\left(\\frac{p}{q}\\right)\\left(\\frac{q}{p}\\right) = (-1)^{\\frac{p-1}{2}\\cdot\\frac{q-1}{2}}.$$\n\n**Ví dụ.** $\\left(\\frac{3}{11}\\right)$: vì $3 \\equiv 11 \\equiv 3 \\pmod 4$ nên $\\left(\\frac{3}{11}\\right) = -\\left(\\frac{11}{3}\\right) = -\\left(\\frac{2}{3}\\right) = 1$. Thật vậy $5^2 = 25 \\equiv 3$.\n\n## Ứng dụng\n- Định lý Fermat về tổng hai bình phương: $p = a^2 + b^2 \\iff p = 2$ hoặc $p \\equiv 1 \\pmod 4$.\n- Lập trình: thuật toán Tonelli–Shanks / Cipolla tìm căn bậc hai modulo $p$.",
    "practice": [
      "quadratic-residue"
    ]
  },
  {
    "id": "m-arithmetic-functions",
    "subject": "math",
    "group": "number",
    "level": 2,
    "title": {
      "vi": "Hàm số học: τ, σ, φ, μ và phép nghịch đảo Möbius",
      "en": "Arithmetic functions and Möbius inversion"
    },
    "summary": {
      "vi": "Số ước, tổng ước, phi Euler, hàm Möbius, tính nhân tính và tích Dirichlet.",
      "en": "Divisor count, divisor sum, Euler phi, Möbius, multiplicativity and Dirichlet convolution."
    },
    "body": "## Các hàm cơ bản\nVới $n = p_1^{a_1} \\cdots p_k^{a_k}$:\n- Số ước: $\\tau(n) = (a_1+1)(a_2+1)\\cdots(a_k+1)$.\n- Tổng ước: $\\sigma(n) = \\prod \\dfrac{p_i^{a_i+1} - 1}{p_i - 1}$.\n- Phi Euler: $\\varphi(n) = n \\prod \\left(1 - \\dfrac{1}{p_i}\\right)$.\n- Möbius: $\\mu(n) = (-1)^k$ nếu $n$ không có ước chính phương, ngược lại $\\mu(n) = 0$.\n\nTất cả đều là **hàm nhân tính**: $f(mn) = f(m)f(n)$ khi $\\gcd(m,n)=1$.\n\n## Các đẳng thức quan trọng\n> $$\\sum_{d \\mid n} \\varphi(d) = n, \\qquad \\sum_{d \\mid n} \\mu(d) = [n = 1].$$\n\n## Nghịch đảo Möbius\n> Nếu $g(n) = \\sum_{d\\mid n} f(d)$ thì $f(n) = \\sum_{d \\mid n} \\mu(d)\\, g(n/d)$.\n\n**Ví dụ.** Đếm cặp $(a,b)$, $1\\le a,b\\le N$ với $\\gcd(a,b)=1$:\n$$\\sum_{a,b} [\\gcd(a,b)=1] = \\sum_{a,b}\\sum_{d \\mid \\gcd(a,b)} \\mu(d) = \\sum_{d=1}^{N} \\mu(d) \\left\\lfloor \\frac{N}{d}\\right\\rfloor^2.$$\n\n## Tích Dirichlet\n$(f * g)(n) = \\sum_{d \\mid n} f(d) g(n/d)$. Ta có $\\varphi * 1 = \\mathrm{id}$, $\\mu * 1 = \\varepsilon$, $\\tau = 1 * 1$, $\\sigma = \\mathrm{id} * 1$.\n\n## Số hoàn hảo\n$n$ hoàn hảo nếu $\\sigma(n) = 2n$. Định lý Euclid–Euler: mọi số hoàn hảo chẵn có dạng $2^{p-1}(2^p - 1)$ với $2^p - 1$ nguyên tố.",
    "practice": [
      "euler-phi",
      "coprime-pairs"
    ]
  },
  {
    "id": "m-diophantine",
    "subject": "math",
    "group": "number",
    "level": 2,
    "title": {
      "vi": "Phương trình nghiệm nguyên",
      "en": "Diophantine equations"
    },
    "summary": {
      "vi": "Phương trình bậc nhất ax + by = c, bộ ba Pythagoras, phương trình Pell, phương pháp modulo và lùi vô hạn.",
      "en": "Linear equations, Pythagorean triples, Pell equations, modular and descent methods."
    },
    "body": "## Phương trình bậc nhất\n> $ax + by = c$ có nghiệm nguyên $\\iff \\gcd(a,b) \\mid c$. Nếu $(x_0, y_0)$ là một nghiệm, mọi nghiệm là\n> $$x = x_0 + \\frac{b}{d}t,\\quad y = y_0 - \\frac{a}{d}t,\\quad t \\in \\mathbb Z.$$\n\n## Bộ ba Pythagoras\nMọi nghiệm nguyên dương nguyên thủy của $x^2 + y^2 = z^2$ là\n$$x = m^2 - n^2,\\ y = 2mn,\\ z = m^2 + n^2,$$\nvới $m > n > 0$, $\\gcd(m,n)=1$, $m - n$ lẻ.\n\n## Phương trình Pell\n$x^2 - Dy^2 = 1$ ($D$ không chính phương) có vô số nghiệm. Nếu $(x_1, y_1)$ là nghiệm nhỏ nhất thì mọi nghiệm sinh từ\n$$x_k + y_k\\sqrt D = (x_1 + y_1 \\sqrt D)^k.$$\n**Ví dụ.** $x^2 - 2y^2 = 1$: nghiệm nhỏ nhất $(3, 2)$, tiếp theo $(17, 12)$, $(99, 70)$.\n\n## Các phương pháp thường dùng\n- **Xét modulo:** $x^2 + y^2 = 4k + 3$ vô nghiệm vì bình phương mod 4 chỉ là 0 hoặc 1.\n- **Đánh giá / kẹp:** chứng minh $n^2 < x^2 < (n+1)^2$.\n- **Phân tích nhân tử:** $xy - 2x - 3y = 0 \\iff (x-3)(y-2) = 6$.\n- **Lùi vô hạn (Fermat):** $x^4 + y^4 = z^2$ vô nghiệm nguyên dương.\n- **Vieta jumping:** dùng nghiệm thứ hai của phương trình bậc hai để đi xuống nghiệm nhỏ hơn (bài IMO 1988).",
    "practice": [
      "pell-equation",
      "pythagorean-count"
    ]
  },
  {
    "id": "m-pigeonhole",
    "subject": "math",
    "group": "combinatorics",
    "level": 1,
    "title": {
      "vi": "Nguyên lý Dirichlet (chuồng bồ câu)",
      "en": "Pigeonhole principle"
    },
    "summary": {
      "vi": "Nhốt n+1 con vào n chuồng, dạng tổng quát và các bài toán kinh điển.",
      "en": "n+1 pigeons in n holes, the general form and classic problems."
    },
    "body": "## Phát biểu\n> Nếu xếp $n+1$ vật vào $n$ hộp thì có hộp chứa ít nhất 2 vật.\n> **Tổng quát:** xếp $N$ vật vào $k$ hộp thì có hộp chứa ít nhất $\\left\\lceil N/k \\right\\rceil$ vật.\n\n## Ví dụ kinh điển\n- Trong 13 người có 2 người sinh cùng tháng.\n- Trong $n+1$ số nguyên bất kỳ có hai số có hiệu chia hết cho $n$ (xét số dư).\n- Trong $n$ số nguyên có một **đoạn liên tiếp** có tổng chia hết cho $n$: xét $n$ tổng tiền tố $S_1, \\dots, S_n$ và $S_0 = 0$; có $n+1$ tổng mà chỉ $n$ số dư.\n- Chọn $n+1$ số từ $\\{1, \\dots, 2n\\}$ thì có hai số mà số này chia hết số kia (mỗi số viết $2^k \\cdot m$ với $m$ lẻ, chỉ có $n$ giá trị $m$).\n- Trong 5 điểm trong hình vuông cạnh 2, có hai điểm cách nhau không quá $\\sqrt 2$.\n\n## Định lý Erdős–Szekeres\n> Mọi dãy $n^2 + 1$ số thực phân biệt có dãy con tăng hoặc giảm độ dài $n+1$.\n\n## Mẹo\nKhó nhất là chọn **\"chuồng\"**: số dư, phần nguyên, ô lưới, màu, tổng tiền tố…",
    "practice": [
      "shortest-divisible-segment"
    ]
  },
  {
    "id": "m-inclusion-exclusion",
    "subject": "math",
    "group": "combinatorics",
    "level": 2,
    "title": {
      "vi": "Nguyên lý bù trừ",
      "en": "Inclusion–exclusion principle"
    },
    "summary": {
      "vi": "Đếm hợp các tập, số hoán vị không điểm cố định (derangement), số toàn ánh.",
      "en": "Counting unions, derangements and surjections."
    },
    "body": "## Công thức\n> $$\\left|\\bigcup_{i=1}^n A_i\\right| = \\sum_i |A_i| - \\sum_{i<j}|A_i\\cap A_j| + \\sum_{i<j<k}|A_i\\cap A_j\\cap A_k| - \\cdots + (-1)^{n+1}|A_1\\cap\\cdots\\cap A_n|.$$\n\n## Ví dụ 1: đếm số không chia hết\nSố các số từ 1 đến 1000 không chia hết cho 2, 3, 5:\n$$1000 - (500 + 333 + 200) + (166 + 100 + 66) - 33 = 266.$$\n\n## Ví dụ 2: hoán vị không điểm cố định\n$D_n$ = số hoán vị của $n$ phần tử mà không có $i$ nào ở đúng vị trí $i$:\n$$D_n = n!\\sum_{k=0}^{n} \\frac{(-1)^k}{k!}, \\qquad D_n = (n-1)(D_{n-1} + D_{n-2}).$$\n$D_1 = 0, D_2 = 1, D_3 = 2, D_4 = 9, D_5 = 44$. Tỉ lệ $D_n / n! \\to 1/e$.\n\n## Ví dụ 3: số toàn ánh\nSố toàn ánh từ tập $n$ phần tử lên tập $k$ phần tử:\n$$\\sum_{j=0}^{k} (-1)^j \\binom{k}{j} (k-j)^n = k!\\, S(n,k).$$\n\n## Dạng hàm phi Euler\n$\\varphi(n) = n\\prod_{p\\mid n}(1 - 1/p)$ cũng chính là bù trừ trên các ước nguyên tố.\n\n## Trong lập trình\nDuyệt mọi tập con bằng bitmask, dấu là $(-1)^{|S|}$; với $k \\le 20$ thừa số vẫn chạy nhanh.",
    "practice": [
      "derangements",
      "divisible-by-any"
    ]
  },
  {
    "id": "m-catalan-stirling",
    "subject": "math",
    "group": "combinatorics",
    "level": 2,
    "title": {
      "vi": "Số Catalan, Stirling, Bell và phân hoạch",
      "en": "Catalan, Stirling, Bell numbers and partitions"
    },
    "summary": {
      "vi": "Các dãy số đếm kinh điển: công thức, hệ thức truy hồi và bài toán tương ứng.",
      "en": "Classic counting sequences with formulas, recurrences and interpretations."
    },
    "body": "## Số Catalan\n> $$C_n = \\frac{1}{n+1}\\binom{2n}{n},\\qquad C_{n+1} = \\sum_{i=0}^{n} C_i C_{n-i}.$$\n$1, 1, 2, 5, 14, 42, 132, \\dots$ Đếm: dãy ngoặc đúng độ dài $2n$, cây nhị phân $n$ nút, cách chia đa giác $n+2$ cạnh thành tam giác, đường đi lưới không vượt đường chéo.\n\nChứng minh bằng **nguyên lý phản xạ**: số đường xấu từ $(0,0)$ đến $(n,n)$ bằng $\\binom{2n}{n+1}$.\n\n## Số Stirling loại 2\n$S(n,k)$ = số cách chia $n$ phần tử thành $k$ nhóm khác rỗng (không phân biệt nhóm).\n$$S(n,k) = k\\,S(n-1,k) + S(n-1,k-1).$$\n\n## Số Stirling loại 1\n$c(n,k)$ = số hoán vị $n$ phần tử có đúng $k$ chu trình. $c(n,k) = (n-1)c(n-1,k) + c(n-1,k-1)$.\n\n## Số Bell\n$B_n = \\sum_k S(n,k)$: số cách chia tập $n$ phần tử. $B_{n+1} = \\sum_{k} \\binom{n}{k} B_k$. Dãy: $1, 1, 2, 5, 15, 52, 203$.\n\n## Phân hoạch số nguyên\n$p(n)$ = số cách viết $n$ thành tổng các số nguyên dương không kể thứ tự: $p(5) = 7$.\n- Hàm sinh: $\\sum p(n)x^n = \\prod_{k\\ge1} \\frac{1}{1-x^k}$.\n- Số phân hoạch thành các phần **phân biệt** bằng số phân hoạch thành các phần **lẻ** (Euler).\n\n## Chia kẹo Euler\nSố nghiệm nguyên không âm của $x_1 + \\dots + x_k = n$ là $\\binom{n+k-1}{k-1}$.",
    "practice": [
      "catalan-mod",
      "stirling2"
    ]
  },
  {
    "id": "m-probability",
    "subject": "math",
    "group": "combinatorics",
    "level": 1,
    "title": {
      "vi": "Xác suất và kỳ vọng",
      "en": "Probability and expectation"
    },
    "summary": {
      "vi": "Xác suất cổ điển, xác suất có điều kiện, công thức Bayes, kỳ vọng và tính tuyến tính của kỳ vọng.",
      "en": "Classical probability, conditional probability, Bayes, expectation and its linearity."
    },
    "body": "## Xác suất cổ điển\n$P(A) = \\dfrac{|A|}{|\\Omega|}$ khi các kết quả đồng khả năng.\n- $P(\\overline A) = 1 - P(A)$.\n- $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$.\n\n## Xác suất có điều kiện\n$$P(A \\mid B) = \\frac{P(A\\cap B)}{P(B)}.$$\n$A, B$ **độc lập** khi $P(A\\cap B) = P(A)P(B)$.\n\n**Công thức xác suất toàn phần và Bayes**:\n$$P(A) = \\sum_i P(A\\mid B_i)P(B_i),\\qquad P(B_j \\mid A) = \\frac{P(A \\mid B_j)P(B_j)}{P(A)}.$$\n\n## Kỳ vọng\n$E[X] = \\sum x\\,P(X = x)$.\n> **Tuyến tính:** $E[X + Y] = E[X] + E[Y]$, **kể cả khi** $X, Y$ không độc lập.\n\n**Ví dụ.** Kỳ vọng số điểm cố định của một hoán vị ngẫu nhiên: đặt $X_i = 1$ nếu $i$ ở đúng chỗ, $E[X_i] = 1/n$, nên $E = n \\cdot 1/n = 1$.\n\n**Bài toán sưu tập thẻ:** cần trung bình $n\\left(1 + \\frac12 + \\dots + \\frac1n\\right)$ lần mua để có đủ $n$ loại thẻ.\n\n## Phương sai\n$\\operatorname{Var}(X) = E[X^2] - E[X]^2$. Phân phối nhị thức $B(n,p)$: $E = np$, $\\operatorname{Var} = np(1-p)$."
  },
  {
    "id": "m-graph-theory",
    "subject": "math",
    "group": "combinatorics",
    "level": 2,
    "title": {
      "vi": "Lý thuyết đồ thị trong toán: Euler, Hall, Ramsey, Turán",
      "en": "Graph theory: Euler, Hall, Ramsey, Turán"
    },
    "summary": {
      "vi": "Bổ đề bắt tay, chu trình Euler, công thức Euler cho đồ thị phẳng, định lý Hall, König, Ramsey, Turán, Kirchhoff, Cayley.",
      "en": "Handshake lemma, Euler tours, planar formula, Hall, König, Ramsey, Turán, Kirchhoff, Cayley."
    },
    "body": "## Bổ đề bắt tay\n$\\sum_v \\deg(v) = 2|E|$, nên số đỉnh bậc lẻ luôn chẵn.\n\n## Chu trình Euler\n> Đồ thị liên thông có chu trình Euler $\\iff$ mọi đỉnh bậc chẵn. Có đường đi Euler $\\iff$ có 0 hoặc 2 đỉnh bậc lẻ.\n\n## Đồ thị phẳng\n> **Công thức Euler:** $V - E + F = 2$ với đồ thị phẳng liên thông. Suy ra $E \\le 3V - 6$, nên $K_5$ và $K_{3,3}$ không phẳng.\n\n## Ghép cặp\n> **Định lý Hall.** Đồ thị hai phía $(X, Y)$ có ghép cặp phủ $X$ $\\iff$ $|N(S)| \\ge |S|$ với mọi $S \\subseteq X$.\n> **Định lý König.** Trong đồ thị hai phía, kích thước ghép cặp lớn nhất bằng kích thước phủ đỉnh nhỏ nhất.\n\n## Ramsey\n$R(3,3) = 6$: trong 6 người luôn có 3 người đôi một quen nhau hoặc 3 người đôi một lạ nhau, còn 5 người thì không chắc.\n\n## Turán\n> Đồ thị $n$ đỉnh không chứa tam giác có tối đa $\\lfloor n^2/4 \\rfloor$ cạnh (Mantel). Tổng quát, không chứa $K_{r+1}$ thì tối đa $\\left(1 - \\frac1r\\right)\\frac{n^2}{2}$ cạnh.\n\n## Đếm cây khung\n- **Cayley:** có $n^{n-2}$ cây có nhãn trên $n$ đỉnh (chứng minh bằng mã **Prüfer**).\n- **Kirchhoff:** số cây khung = định thức của ma trận Laplace bỏ đi một hàng và một cột."
  },
  {
    "id": "m-interpolation-newton",
    "subject": "math",
    "group": "algebra",
    "level": 2,
    "title": {
      "vi": "Nội suy Lagrange và hằng đẳng thức Newton",
      "en": "Lagrange interpolation and Newton identities"
    },
    "summary": {
      "vi": "Dựng đa thức qua các điểm cho trước, sai phân, và liên hệ giữa tổng lũy thừa với hệ số đa thức.",
      "en": "Building a polynomial through points, finite differences, and power sums vs coefficients."
    },
    "body": "## Nội suy Lagrange\nQua $n+1$ điểm $(x_i, y_i)$ với $x_i$ phân biệt có **đúng một** đa thức bậc $\\le n$:\n> $$P(x) = \\sum_{i=0}^{n} y_i \\prod_{j \\ne i} \\frac{x - x_j}{x_i - x_j}.$$\n\n**Bài toán kinh điển.** $P$ bậc $n$ thỏa $P(k) = \\frac{k}{k+1}$ với $k = 0, \\dots, n$. Tính $P(n+1)$.\nXét $Q(x) = (x+1)P(x) - x$, bậc $n+1$, có nghiệm $0, 1, \\dots, n$, nên $Q(x) = c\\,x(x-1)\\cdots(x-n)$. Thay $x = -1$: $c = \\frac{(-1)^{n+1}}{(n+1)!}$. Suy ra $P(n+1) = \\frac{n + 1 + (-1)^{n+1}}{n+2}$.\n\n## Sai phân\n$\\Delta P(x) = P(x+1) - P(x)$ làm giảm bậc đi 1. Sai phân cấp $n$ của đa thức bậc $n$ là hằng số $n!\\,a_n$:\n$$\\sum_{k=0}^{n} (-1)^{n-k}\\binom{n}{k} P(k) = n!\\,a_n.$$\n\n## Hằng đẳng thức Newton\nVới các nghiệm $x_1, \\dots, x_n$, đặt $p_k = \\sum x_i^k$ và $e_k$ là đa thức đối xứng sơ cấp (hệ số Viète). Khi đó\n> $$p_k - e_1 p_{k-1} + e_2 p_{k-2} - \\cdots + (-1)^{k-1} e_{k-1} p_1 + (-1)^k k\\, e_k = 0.$$\n\n**Ví dụ.** $x + y = 3$, $xy = 1$: $p_2 = e_1 p_1 - 2e_2 = 9 - 2 = 7$, $p_3 = e_1 p_2 - e_2 p_1 = 21 - 3 = 18$.",
    "practice": [
      "lagrange-eval"
    ]
  },
  {
    "id": "m-functional-equations",
    "subject": "math",
    "group": "algebra",
    "level": 3,
    "title": {
      "vi": "Phương trình hàm",
      "en": "Functional equations"
    },
    "summary": {
      "vi": "Các kỹ thuật thế biến, tính đơn ánh/toàn ánh, phương trình Cauchy và các bài mẫu.",
      "en": "Substitutions, injectivity/surjectivity, Cauchy equation and model problems."
    },
    "body": "## Phương trình Cauchy\n> $f(x+y) = f(x) + f(y)$ trên $\\mathbb Q$ có nghiệm duy nhất $f(x) = cx$. Trên $\\mathbb R$, thêm một điều kiện như **liên tục**, **đơn điệu** hoặc **bị chặn trên một khoảng** thì cũng chỉ có $f(x) = cx$.\n\nCác biến thể: $f(x+y)=f(x)f(y) \\Rightarrow f = a^x$; $f(xy) = f(x)+f(y) \\Rightarrow f = c\\ln x$; $f(xy) = f(x)f(y) \\Rightarrow f = x^c$.\n\n## Bộ kỹ thuật cơ bản\n1. **Thế giá trị đặc biệt:** $x = y = 0$, $y = -x$, $y = x$, $y = 1$…\n2. **Đơn ánh:** chứng minh $f(a) = f(b) \\Rightarrow a = b$, rồi \"bỏ $f$\" hai vế.\n3. **Toàn ánh:** tìm $a$ với $f(a) = 0$ hoặc mọi giá trị đều đạt được.\n4. **Tìm điểm cố định**, xét tính chẵn lẻ, tuần hoàn.\n5. **Đoán nghiệm** (thường là $f(x) = x$, $f(x) = 0$, $f(x) = x^2$, $f(x) = c$) rồi chứng minh duy nhất.\n\n## Ví dụ\nTìm $f:\\mathbb R\\to\\mathbb R$ với $f(x + f(y)) = f(x) + y$.\n- Với $x = 0$: $f(f(y)) = f(0) + y$, nên $f$ là song ánh.\n- Có $a$ với $f(a) = 0$. Thế $y = a$: $f(x) = f(x) + a$, nên $a = 0$, $f(0) = 0$ và $f(f(y)) = y$.\n- Thế $x = f(z)$: $f(f(z) + f(y)) = z + y$, áp $f$: $f(z) + f(y) = f(z+y)$ (Cauchy). Kết hợp $f(f(y))=y$ và chặn… thu được $f(x) = x$ hoặc $f(x) = -x$.\n\n## Lưu ý trình bày\nLuôn **thử lại** nghiệm tìm được vào phương trình ban đầu."
  },
  {
    "id": "m-complex-numbers",
    "subject": "math",
    "group": "algebra",
    "level": 2,
    "title": {
      "vi": "Số phức và căn của đơn vị",
      "en": "Complex numbers and roots of unity"
    },
    "summary": {
      "vi": "Dạng lượng giác, công thức Moivre, căn bậc n của đơn vị và ứng dụng vào tổ hợp, hình học.",
      "en": "Polar form, De Moivre, roots of unity and applications to combinatorics and geometry."
    },
    "body": "## Dạng đại số và lượng giác\n$z = a + bi = r(\\cos\\varphi + i\\sin\\varphi) = re^{i\\varphi}$, với $r = |z| = \\sqrt{a^2 + b^2}$.\n> **Moivre:** $\\left(r(\\cos\\varphi + i\\sin\\varphi)\\right)^n = r^n(\\cos n\\varphi + i \\sin n\\varphi)$.\n\nNhân hai số phức: nhân mô-đun, cộng góc. Đây là phép **quay và co giãn** trong mặt phẳng.\n\n## Căn bậc n của đơn vị\nNghiệm của $z^n = 1$ là $\\omega^k$ với $\\omega = e^{2\\pi i/n}$, $k = 0,\\dots,n-1$.\n> $$\\sum_{k=0}^{n-1} \\omega^{jk} = \\begin{cases} n & n \\mid j \\\\ 0 & n \\nmid j\\end{cases}$$\n\n## Bộ lọc căn của đơn vị (roots of unity filter)\nTính $\\sum_{3 \\mid k} \\binom{n}{k}$: với $\\omega = e^{2\\pi i/3}$,\n$$\\sum_{3\\mid k}\\binom nk = \\frac{(1+1)^n + (1+\\omega)^n + (1+\\omega^2)^n}{3} = \\frac{2^n + 2\\cos(n\\pi/3)}{3}.$$\n\n## Ứng dụng hình học\n- Điểm $A, B, C$ thẳng hàng $\\iff \\frac{c - a}{b - a} \\in \\mathbb R$.\n- Tam giác $ABC$ đều (thuận chiều) $\\iff a + \\omega b + \\omega^2 c = 0$.\n- Quay điểm $z$ quanh $z_0$ góc $\\theta$: $z' = z_0 + (z - z_0)e^{i\\theta}$.\n\n## Lượng giác\n$\\cos n\\theta$, $\\sin n\\theta$ khai triển từ $(\\cos\\theta + i\\sin\\theta)^n$; ví dụ $\\cos 3\\theta = 4\\cos^3\\theta - 3\\cos\\theta$."
  },
  {
    "id": "m-linear-algebra",
    "subject": "math",
    "group": "algebra",
    "level": 2,
    "title": {
      "vi": "Ma trận, định thức, khử Gauss, Cayley–Hamilton",
      "en": "Matrices, determinants, Gaussian elimination, Cayley–Hamilton"
    },
    "summary": {
      "vi": "Phép toán ma trận, định thức, giải hệ bằng khử Gauss, trị riêng và định lý Cayley–Hamilton.",
      "en": "Matrix operations, determinants, Gaussian elimination, eigenvalues and Cayley–Hamilton."
    },
    "body": "## Ma trận\nNhân ma trận $A_{m\\times n} B_{n \\times p}$: $(AB)_{ij} = \\sum_k A_{ik}B_{kj}$. Không giao hoán nhưng có kết hợp, nên lũy thừa nhanh $A^n$ trong $O(k^3 \\log n)$.\n\n## Định thức\n- $\\det(AB) = \\det A \\det B$; $\\det A^T = \\det A$.\n- Đổi hai hàng: đổi dấu. Cộng bội một hàng vào hàng khác: không đổi.\n- $A$ khả nghịch $\\iff \\det A \\ne 0$.\n- Định thức Vandermonde: $\\det[x_i^{j}] = \\prod_{i<j}(x_j - x_i)$.\n\n## Khử Gauss\nĐưa ma trận bổ sung $[A\\mid b]$ về dạng bậc thang bằng các phép biến đổi hàng; độ phức tạp $O(n^3)$. Hạng của ma trận = số hàng khác 0 sau khử.\n> **Kronecker–Capelli:** hệ có nghiệm $\\iff \\operatorname{rank}A = \\operatorname{rank}[A\\mid b]$.\n\n## Trị riêng và Cayley–Hamilton\n$\\lambda$ là trị riêng của $A$ nếu $Av = \\lambda v$ với $v \\ne 0$, tức $\\det(A - \\lambda I) = 0$.\n> **Cayley–Hamilton.** Mọi ma trận vuông là nghiệm của đa thức đặc trưng của chính nó: nếu $p(\\lambda) = \\det(\\lambda I - A)$ thì $p(A) = 0$.\n\nVới ma trận $2\\times2$: $A^2 - (\\operatorname{tr}A)A + (\\det A)I = 0$.\n\n**Ứng dụng:** dãy Fibonacci $\\begin{pmatrix}F_{n+1}\\\\F_n\\end{pmatrix} = \\begin{pmatrix}1&1\\\\1&0\\end{pmatrix}^n \\begin{pmatrix}1\\\\0\\end{pmatrix}$.",
    "practice": [
      "fibonacci-huge"
    ]
  },
  {
    "id": "m-jensen-convexity",
    "subject": "math",
    "group": "inequality",
    "level": 2,
    "title": {
      "vi": "Hàm lồi và bất đẳng thức Jensen",
      "en": "Convexity and Jensen inequality"
    },
    "summary": {
      "vi": "Hàm lồi, lõm, bất đẳng thức Jensen, Karamata và phương pháp tiếp tuyến.",
      "en": "Convex and concave functions, Jensen, Karamata and the tangent line trick."
    },
    "body": "## Hàm lồi\n$f$ lồi trên $I$ nếu $f(tx + (1-t)y) \\le tf(x) + (1-t)f(y)$. Nếu $f'' \\ge 0$ trên $I$ thì $f$ lồi.\n\n## Bất đẳng thức Jensen\n> Nếu $f$ lồi và $w_i \\ge 0$, $\\sum w_i = 1$ thì $$f\\left(\\sum w_i x_i\\right) \\le \\sum w_i f(x_i).$$\nVới $f$ lõm thì đổi chiều.\n\n**Ví dụ.** $f(x) = -\\ln x$ lồi, suy ra AM-GM: $\\ln\\frac{a+b+c}{3} \\ge \\frac{\\ln a + \\ln b + \\ln c}{3}$.\n\n## Phương pháp tiếp tuyến\nKhi $\\sum x_i$ cố định, tìm $f(x) \\ge f(a) + f'(a)(x - a)$ trên miền cần xét (với $a$ là điểm đẳng thức) rồi cộng lại.\n\n**Ví dụ.** $a+b+c = 3$, $a,b,c > 0$. Chứng minh $\\sum \\frac{1}{a^2+1} \\ge \\frac32$. Đẳng thức tại $a=b=c=1$, tiếp tuyến của $f(x)=\\frac1{x^2+1}$ tại 1 là $\\frac{2-x}{2}$. Ta có $\\frac{1}{x^2+1} \\ge \\frac{2-x}{2} \\iff x(x-1)^2 \\ge 0$, đúng với $x>0$. Cộng ba bất đẳng thức: $\\sum \\frac1{a^2+1} \\ge \\frac{6 - 3}{2} = \\frac32$.\n\n## Bất đẳng thức Karamata\n> Nếu dãy $(x_i)$ **trội** hơn $(y_i)$ (sắp giảm, tổng tiền tố $\\ge$, tổng bằng nhau) và $f$ lồi thì $\\sum f(x_i) \\ge \\sum f(y_i)$.\n\nVí dụ $(2, 0) \\succ (1, 1)$ nên $f(2) + f(0) \\ge 2f(1)$."
  },
  {
    "id": "m-holder-power-mean",
    "subject": "math",
    "group": "inequality",
    "level": 3,
    "title": {
      "vi": "Hölder, Minkowski và trung bình lũy thừa",
      "en": "Hölder, Minkowski and power means"
    },
    "summary": {
      "vi": "Mở rộng Cauchy-Schwarz: Hölder, Minkowski, bất đẳng thức trung bình lũy thừa và Bernoulli.",
      "en": "Generalizing Cauchy-Schwarz: Hölder, Minkowski, power mean and Bernoulli inequalities."
    },
    "body": "## Bất đẳng thức Hölder\n> Với $p, q > 1$, $\\frac1p + \\frac1q = 1$: $$\\sum a_i b_i \\le \\left(\\sum a_i^p\\right)^{1/p}\\left(\\sum b_i^q\\right)^{1/q}.$$\n$p = q = 2$ chính là Cauchy-Schwarz. Dạng ba dãy thường dùng:\n$$(a_1^3 + a_2^3)(b_1^3+b_2^3)(c_1^3+c_2^3) \\ge (a_1b_1c_1 + a_2b_2c_2)^3.$$\n\n## Bất đẳng thức Minkowski\n> $$\\left(\\sum (a_i+b_i)^p\\right)^{1/p} \\le \\left(\\sum a_i^p\\right)^{1/p} + \\left(\\sum b_i^p\\right)^{1/p}.$$\nVới $p = 2$: bất đẳng thức tam giác cho vectơ, $\\sqrt{a^2+b^2} + \\sqrt{c^2+d^2} \\ge \\sqrt{(a+c)^2+(b+d)^2}$.\n\n## Trung bình lũy thừa\n$M_r = \\left(\\frac{\\sum x_i^r}{n}\\right)^{1/r}$, $M_0$ = trung bình nhân.\n> $M_r$ tăng theo $r$: $\\min \\le M_{-1} \\le M_0 \\le M_1 \\le M_2 \\le \\max$ (điều hòa $\\le$ nhân $\\le$ cộng $\\le$ bậc hai).\n\n## Bất đẳng thức Bernoulli\n> $(1+x)^n \\ge 1 + nx$ với $x \\ge -1$, $n \\ge 1$ nguyên (hoặc thực $\\ge 1$).\n\n## Cauchy-Schwarz dạng Engel (Titu)\n$$\\frac{a_1^2}{b_1} + \\cdots + \\frac{a_n^2}{b_n} \\ge \\frac{(a_1 + \\cdots + a_n)^2}{b_1 + \\cdots + b_n}.$$"
  },
  {
    "id": "m-classic-inequalities-2",
    "subject": "math",
    "group": "inequality",
    "level": 3,
    "title": {
      "vi": "Chebyshev, hoán vị, Schur, Muirhead, SOS",
      "en": "Chebyshev, rearrangement, Schur, Muirhead, SOS"
    },
    "summary": {
      "vi": "Bất đẳng thức sắp xếp lại, Chebyshev, Schur, Muirhead và kỹ thuật tổng bình phương (SOS).",
      "en": "Rearrangement, Chebyshev, Schur, Muirhead and the sum-of-squares technique."
    },
    "body": "## Bất đẳng thức hoán vị (sắp xếp lại)\n> Nếu $a_1 \\le \\dots \\le a_n$, $b_1 \\le \\dots \\le b_n$ thì với mọi hoán vị $\\sigma$:\n> $$\\sum a_i b_{n+1-i} \\le \\sum a_i b_{\\sigma(i)} \\le \\sum a_i b_i.$$\n\"Cùng chiều cho tổng lớn nhất, ngược chiều cho tổng nhỏ nhất.\"\n\n## Chebyshev\n> Hai dãy cùng chiều: $$n\\sum a_i b_i \\ge \\left(\\sum a_i\\right)\\left(\\sum b_i\\right).$$\n\n## Schur\n> Với $a, b, c \\ge 0$, $t > 0$: $$a^t(a-b)(a-c) + b^t(b-a)(b-c) + c^t(c-a)(c-b) \\ge 0.$$\n$t = 1$: $a^3+b^3+c^3 + abc \\cdot 3 \\ge \\sum_{sym} a^2 b$, tương đương $\\sum a^3 + 3abc \\ge \\sum ab(a+b)$.\n\n## Muirhead\nCho hai bộ số mũ $(p) \\succ (q)$ (trội). Khi đó với $x_i > 0$: $\\sum_{sym} x^{p} \\ge \\sum_{sym} x^{q}$.\nVí dụ $(2,0,0) \\succ (1,1,0)$ cho $a^2+b^2+c^2 \\ge ab+bc+ca$.\n\n## SOS (Sum of Squares)\nViết $f(a,b,c) = S_a(b-c)^2 + S_b(c-a)^2 + S_c(a-b)^2$ rồi chứng minh các hệ số \"đủ dương\".\nVí dụ: $a^2 + b^2 + c^2 - ab - bc - ca = \\frac12\\left[(a-b)^2 + (b-c)^2 + (c-a)^2\\right] \\ge 0$.\n\n## Mẹo chọn công cụ\n- Bậc thuần nhất, đối xứng → Muirhead, Schur, SOS.\n- Có phân số → Cauchy-Schwarz dạng Engel.\n- Điều kiện kiểu $a+b+c=3$ → tiếp tuyến, Jensen."
  },
  {
    "id": "m-linear-recurrence",
    "subject": "math",
    "group": "sequence",
    "level": 2,
    "title": {
      "vi": "Dãy truy hồi tuyến tính",
      "en": "Linear recurrences"
    },
    "summary": {
      "vi": "Phương trình đặc trưng, công thức Binet, dãy truy hồi không thuần nhất và ứng dụng.",
      "en": "Characteristic equation, Binet formula, inhomogeneous recurrences and applications."
    },
    "body": "## Truy hồi thuần nhất bậc 2\n$u_{n+2} = a u_{n+1} + b u_n$. Xét **phương trình đặc trưng** $x^2 = ax + b$.\n- Hai nghiệm phân biệt $x_1, x_2$: $u_n = \\alpha x_1^n + \\beta x_2^n$.\n- Nghiệm kép $x_0$: $u_n = (\\alpha + \\beta n) x_0^n$.\n$\\alpha, \\beta$ tìm từ $u_0, u_1$.\n\n**Binet.** Fibonacci $F_n = \\frac{\\varphi^n - \\psi^n}{\\sqrt 5}$ với $\\varphi = \\frac{1+\\sqrt5}{2}$, $\\psi = \\frac{1-\\sqrt5}{2}$.\n\n## Không thuần nhất\n$u_{n+1} = a u_n + f(n)$: nghiệm = nghiệm tổng quát của phần thuần nhất + **một nghiệm riêng**. Đoán nghiệm riêng cùng dạng với $f(n)$ (đa thức, mũ…).\nVí dụ $u_{n+1} = 2u_n + 1$, $u_0 = 0$: nghiệm riêng $-1$, nên $u_n = 2^n - 1$ (bài tháp Hà Nội).\n\n## Tính chất Fibonacci\n- $F_{m+n} = F_m F_{n+1} + F_{m-1} F_n$.\n- $\\gcd(F_m, F_n) = F_{\\gcd(m,n)}$.\n- $F_{n-1}F_{n+1} - F_n^2 = (-1)^n$ (Cassini).\n- $\\sum_{i=1}^n F_i = F_{n+2} - 1$.\n\n## Trong lập trình\nTính $u_n$ với $n$ đến $10^{18}$ bằng lũy thừa ma trận $O(k^3\\log n)$, hoặc dùng Berlekamp–Massey để tìm truy hồi từ các số hạng đầu.",
    "practice": [
      "linear-recurrence",
      "fibonacci-huge"
    ]
  },
  {
    "id": "m-sums-discrete-calculus",
    "subject": "math",
    "group": "sequence",
    "level": 2,
    "title": {
      "vi": "Tính tổng, sai phân và phép tính hữu hạn",
      "en": "Summation and discrete calculus"
    },
    "summary": {
      "vi": "Tổng lồng nhau (telescoping), tổng lũy thừa, sai phân, giai thừa giảm, tổng Abel.",
      "en": "Telescoping sums, power sums, finite differences, falling factorials and Abel summation."
    },
    "body": "## Tổng lồng nhau\nNếu $a_k = b_{k+1} - b_k$ thì $\\sum_{k=1}^n a_k = b_{n+1} - b_1$.\n$$\\sum_{k=1}^{n}\\frac{1}{k(k+1)} = \\sum\\left(\\frac1k - \\frac1{k+1}\\right) = 1 - \\frac1{n+1}.$$\n\n## Tổng lũy thừa\n- $\\sum_{k=1}^n k = \\frac{n(n+1)}{2}$\n- $\\sum k^2 = \\frac{n(n+1)(2n+1)}{6}$\n- $\\sum k^3 = \\left(\\frac{n(n+1)}{2}\\right)^2$\nTổng quát $\\sum k^p$ là đa thức bậc $p+1$ (công thức Faulhaber với số Bernoulli).\n\n## Giai thừa giảm và sai phân\n$x^{\\underline m} = x(x-1)\\cdots(x-m+1)$. Có $\\Delta x^{\\underline m} = m\\,x^{\\underline{m-1}}$, giống đạo hàm, nên\n$$\\sum_{k=0}^{n-1} k^{\\underline m} = \\frac{n^{\\underline{m+1}}}{m+1}.$$\nVí dụ $\\sum_{k=0}^{n-1} k(k-1) = \\frac{n(n-1)(n-2)}{3}$.\n\n## Tổng Abel (tổng từng phần rời rạc)\n> $$\\sum_{k=1}^{n} a_k b_k = A_n b_n - \\sum_{k=1}^{n-1} A_k (b_{k+1} - b_k),\\quad A_k = a_1 + \\dots + a_k.$$\nDùng để chứng minh bất đẳng thức và tiêu chuẩn hội tụ Dirichlet/Abel.\n\n## Tổng điều hòa\n$H_n = \\sum_{k=1}^n \\frac1k \\approx \\ln n + \\gamma$, $\\gamma \\approx 0{,}5772$.",
    "practice": [
      "sum-squares"
    ]
  },
  {
    "id": "m-sequence-limits",
    "subject": "math",
    "group": "sequence",
    "level": 2,
    "title": {
      "vi": "Giới hạn dãy số",
      "en": "Limits of sequences"
    },
    "summary": {
      "vi": "Dãy đơn điệu bị chặn, nguyên lý kẹp, định lý Stolz–Cesàro, dãy cho bởi truy hồi u_{n+1} = f(u_n).",
      "en": "Monotone bounded sequences, squeeze, Stolz–Cesàro, and recursive sequences u_{n+1} = f(u_n)."
    },
    "body": "## Các định lý cơ bản\n> **Weierstrass.** Dãy đơn điệu và bị chặn thì hội tụ.\n\n> **Kẹp.** Nếu $a_n \\le b_n \\le c_n$ và $a_n, c_n \\to L$ thì $b_n \\to L$.\n\n## Giới hạn quan trọng\n- $\\left(1 + \\frac1n\\right)^n \\to e$.\n- $\\sqrt[n]{n} \\to 1$; $\\frac{n^k}{a^n} \\to 0$ với $a > 1$.\n- $\\frac{\\sin x}{x} \\to 1$ khi $x\\to0$.\n\n## Stolz–Cesàro\n> Nếu $b_n$ tăng ngặt tới $+\\infty$ và $\\frac{a_{n+1} - a_n}{b_{n+1} - b_n} \\to L$ thì $\\frac{a_n}{b_n} \\to L$.\nVí dụ: $\\frac{1^k + 2^k + \\dots + n^k}{n^{k+1}} \\to \\frac{1}{k+1}$.\n\n## Dãy $u_{n+1} = f(u_n)$\n1. Tìm **điểm bất động** $L = f(L)$.\n2. Nếu $f$ tăng: dãy đơn điệu (chiều phụ thuộc $u_1$ so với $u_0$); chứng minh bị chặn bằng quy nạp.\n3. Nếu $f$ giảm: xét hai dãy con chẵn, lẻ.\n4. Nếu $|f'(x)| \\le q < 1$ trên miền chứa dãy: **ánh xạ co**, $|u_n - L| \\le q^n|u_0 - L|$.\n\n**Ví dụ.** $u_1 = \\sqrt2$, $u_{n+1} = \\sqrt{2 + u_n}$. Dãy tăng, bị chặn bởi 2, giới hạn $L = \\sqrt{2+L} \\Rightarrow L = 2$."
  },
  {
    "id": "m-ceva-menelaus",
    "subject": "math",
    "group": "geometry",
    "level": 2,
    "title": {
      "vi": "Định lý Ceva và Menelaus",
      "en": "Ceva and Menelaus theorems"
    },
    "summary": {
      "vi": "Điều kiện đồng quy của ba đường thẳng qua đỉnh và điều kiện thẳng hàng của ba điểm trên các cạnh.",
      "en": "Concurrency of cevians and collinearity of points on the sides."
    },
    "body": "## Định lý Ceva\n> Cho $D, E, F$ trên các cạnh $BC, CA, AB$ của tam giác $ABC$. Ba đường $AD, BE, CF$ đồng quy khi và chỉ khi\n> $$\\frac{BD}{DC}\\cdot\\frac{CE}{EA}\\cdot\\frac{AF}{FB} = 1.$$\n\n**Hệ quả.** Ba trung tuyến đồng quy (mỗi tỉ số bằng 1). Ba đường phân giác đồng quy (tỉ số $\\frac{BD}{DC} = \\frac{AB}{AC}$). Ba đường cao đồng quy.\n\n**Ceva dạng sin:** $\\frac{\\sin\\angle BAD}{\\sin\\angle DAC}\\cdot\\frac{\\sin\\angle CBE}{\\sin\\angle EBA}\\cdot\\frac{\\sin\\angle ACF}{\\sin\\angle FCB} = 1$.\n\n## Định lý Menelaus\n> Một đường thẳng cắt các đường $BC, CA, AB$ tại $D, E, F$. Khi đó (dùng độ dài có hướng)\n> $$\\frac{\\overline{BD}}{\\overline{DC}}\\cdot\\frac{\\overline{CE}}{\\overline{EA}}\\cdot\\frac{\\overline{AF}}{\\overline{FB}} = -1.$$\nNgược lại, nếu đẳng thức đúng thì $D, E, F$ thẳng hàng.\n\n## Ví dụ\nTrung tuyến $AM$ của tam giác $ABC$, $G$ là trọng tâm. Áp dụng Menelaus cho tam giác $ABM$ với cát tuyến $C, G, \\dots$ ta được $AG : GM = 2 : 1$.\n\n## Định lý Van Aubel\nNếu $AD, BE, CF$ đồng quy tại $P$ thì $\\frac{AP}{PD} = \\frac{AF}{FB} + \\frac{AE}{EC}$."
  },
  {
    "id": "m-triangle-centers",
    "subject": "math",
    "group": "geometry",
    "level": 2,
    "title": {
      "vi": "Các điểm đặc biệt: đường thẳng Euler, đường tròn 9 điểm",
      "en": "Triangle centers, Euler line, nine-point circle"
    },
    "summary": {
      "vi": "Trọng tâm, trực tâm, tâm ngoại tiếp, tâm nội tiếp, đường thẳng Euler, đường tròn Euler và công thức Euler OI².",
      "en": "Centroid, orthocenter, circumcenter, incenter, Euler line, nine-point circle and OI²."
    },
    "body": "## Bốn điểm cơ bản\n- **Trọng tâm $G$**: giao ba trung tuyến.\n- **Trực tâm $H$**: giao ba đường cao.\n- **Tâm ngoại tiếp $O$**: giao ba trung trực, bán kính $R = \\frac{abc}{4S}$.\n- **Tâm nội tiếp $I$**: giao ba phân giác, bán kính $r = \\frac{S}{p}$ ($p$ là nửa chu vi).\n\n## Đường thẳng Euler\n> $O, G, H$ thẳng hàng và $\\overrightarrow{OH} = 3\\overrightarrow{OG}$, tức $\\overrightarrow{OH} = \\overrightarrow{OA} + \\overrightarrow{OB} + \\overrightarrow{OC}$.\n\n## Đường tròn chín điểm (đường tròn Euler)\n> Trung điểm ba cạnh, chân ba đường cao, trung điểm các đoạn $AH, BH, CH$ cùng nằm trên một đường tròn, tâm $N$ là trung điểm $OH$, bán kính $\\frac R2$.\n\n**Định lý Feuerbach:** đường tròn chín điểm tiếp xúc với đường tròn nội tiếp và ba đường tròn bàng tiếp.\n\n## Công thức Euler\n> $$OI^2 = R^2 - 2Rr,$$ suy ra $R \\ge 2r$ (đẳng thức khi tam giác đều).\n\n## Tính chất hay dùng\n- Điểm đối xứng của $H$ qua mỗi cạnh nằm trên đường tròn ngoại tiếp.\n- $AH = 2\\cdot OM_a$ với $M_a$ là trung điểm $BC$.\n- Phân giác góc $A$ cắt đường tròn ngoại tiếp tại $M$ thì $MB = MC = MI$ (bổ đề \"con gà\")."
  },
  {
    "id": "m-radical-simson",
    "subject": "math",
    "group": "geometry",
    "level": 3,
    "title": {
      "vi": "Trục đẳng phương, đường thẳng Simson, tứ giác nội tiếp",
      "en": "Radical axis, Simson line, cyclic quadrilaterals"
    },
    "summary": {
      "vi": "Phương tích, trục và tâm đẳng phương, tiêu chuẩn tứ giác nội tiếp, đường thẳng Simson và định lý Ptolemy mở rộng.",
      "en": "Power of a point, radical axis and center, cyclic criteria, Simson line, Ptolemy inequality."
    },
    "body": "## Phương tích\nPhương tích của $P$ với đường tròn $(O, R)$: $\\mathcal P(P) = OP^2 - R^2$. Mọi cát tuyến qua $P$ cắt đường tròn tại $A, B$: $\\overline{PA}\\cdot\\overline{PB} = \\mathcal P(P)$.\n\n## Trục đẳng phương\n> Tập các điểm có cùng phương tích với hai đường tròn không đồng tâm là một **đường thẳng** vuông góc với đường nối tâm.\n> Ba đường tròn có tâm không thẳng hàng thì ba trục đẳng phương **đồng quy** tại tâm đẳng phương.\n\nỨng dụng: chứng minh ba đường đồng quy, hai đoạn tiếp tuyến bằng nhau, bốn điểm đồng viên.\n\n## Tiêu chuẩn tứ giác nội tiếp\n$ABCD$ nội tiếp khi một trong các điều sau đúng:\n- $\\angle A + \\angle C = 180^\\circ$.\n- $\\angle ADB = \\angle ACB$ (cùng nhìn cạnh $AB$).\n- $PA\\cdot PC = PB \\cdot PD$ với $P = AC\\cap BD$.\n- **Ptolemy:** $AC\\cdot BD = AB\\cdot CD + AD\\cdot BC$. Với tứ giác bất kỳ có $\\le$ (bất đẳng thức Ptolemy).\n\n## Đường thẳng Simson\n> Chân ba đường vuông góc hạ từ $P$ xuống ba cạnh tam giác $ABC$ thẳng hàng **khi và chỉ khi** $P$ nằm trên đường tròn ngoại tiếp.\nĐường thẳng Simson của $P$ chia đôi đoạn $PH$ ($H$ là trực tâm).\n\n## Định lý Pascal (đường tròn)\nSáu điểm $A, B, C, D, E, F$ trên đường tròn: giao điểm $AB\\cap DE$, $BC\\cap EF$, $CD\\cap FA$ thẳng hàng."
  },
  {
    "id": "m-transformations",
    "subject": "math",
    "group": "geometry",
    "level": 3,
    "title": {
      "vi": "Phép biến hình: vị tự, quay, phép nghịch đảo",
      "en": "Transformations: homothety, rotation, inversion"
    },
    "summary": {
      "vi": "Phép vị tự, vị tự quay, phép nghịch đảo và cách dùng chúng để đơn giản hóa bài hình.",
      "en": "Homothety, spiral similarity, inversion and how they simplify geometry problems."
    },
    "body": "## Phép vị tự\n$V(O, k)$ biến $M$ thành $M'$ với $\\overrightarrow{OM'} = k\\overrightarrow{OM}$. Biến đường thẳng thành đường thẳng song song, đường tròn thành đường tròn.\n- Hai đường tròn bất kỳ có hai tâm vị tự (trong và ngoài).\n- **Định lý Monge:** ba tâm vị tự ngoài của ba đường tròn thẳng hàng.\n- Vị tự tâm $G$ tỉ số $-\\frac12$ biến tam giác $ABC$ thành tam giác trung bình, biến $H$ thành $O$ (giải thích đường thẳng Euler).\n\n## Vị tự quay\nPhép quay góc $\\theta$ kết hợp vị tự tỉ số $k$, tâm $S$. Nếu $AB$ và $CD$ cắt nhau tại $X$ thì tâm vị tự quay biến $A\\to C$, $B\\to D$ là giao điểm thứ hai của đường tròn $(XAC)$ và $(XBD)$ (**điểm Miquel**).\n\n## Phép nghịch đảo\n$I(O, R^2)$: $M \\mapsto M'$ trên tia $OM$ với $OM\\cdot OM' = R^2$.\n> - Đường thẳng **qua** $O$ ↦ chính nó.\n> - Đường thẳng **không qua** $O$ ↦ đường tròn qua $O$ (và ngược lại).\n> - Đường tròn không qua $O$ ↦ đường tròn không qua $O$.\n> - Bảo toàn góc giữa các đường cong.\n> - $A'B' = \\frac{R^2 \\cdot AB}{OA\\cdot OB}$.\n\n**Khi nào dùng:** bài có nhiều đường tròn tiếp xúc hoặc đi qua cùng một điểm. Chọn tâm nghịch đảo tại điểm chung đó để biến đường tròn thành đường thẳng.\n\nVí dụ: chứng minh bất đẳng thức Ptolemy bằng nghịch đảo tâm $A$: $B'C' + C'D' \\ge B'D'$ (bất đẳng thức tam giác) rồi đổi về độ dài gốc."
  },
  {
    "id": "m-projective",
    "subject": "math",
    "group": "geometry",
    "level": 3,
    "title": {
      "vi": "Hình học xạ ảnh: tỉ số kép, cực–đối cực, Pascal, Brianchon",
      "en": "Projective geometry: cross ratio, pole–polar, Pascal, Brianchon"
    },
    "summary": {
      "vi": "Tỉ số kép và hàng điểm điều hòa, cực và đối cực, định lý Pascal, Brianchon, Desargues.",
      "en": "Cross ratio, harmonic division, poles and polars, Pascal, Brianchon, Desargues."
    },
    "body": "## Tỉ số kép\nVới bốn điểm thẳng hàng: $(A, B; C, D) = \\frac{\\overline{CA}}{\\overline{CB}} : \\frac{\\overline{DA}}{\\overline{DB}}$.\n> Tỉ số kép **bảo toàn qua phép chiếu xuyên tâm**. Đây là bất biến quan trọng nhất của hình học xạ ảnh.\n\n$(A, B; C, D) = -1$: hàng điểm **điều hòa**. Ví dụ: chân phân giác trong và ngoài góc $C$ chia điều hòa đoạn $AB$.\n\n## Tứ giác toàn phần\nTrong tứ giác toàn phần, mỗi đường chéo bị hai đường chéo còn lại chia điều hòa.\n\n## Cực và đối cực\nVới đường tròn $(O, R)$ và điểm $P \\ne O$, **đối cực** của $P$ là đường thẳng vuông góc $OP$ tại $P'$ với $OP\\cdot OP' = R^2$.\n> **La Hire:** $P$ thuộc đối cực của $Q$ $\\iff$ $Q$ thuộc đối cực của $P$.\nNếu $P$ nằm ngoài đường tròn, đối cực của $P$ là đường thẳng nối hai tiếp điểm.\n\n## Các định lý thẳng hàng, đồng quy\n- **Pascal:** lục giác nội tiếp conic có ba giao điểm của các cặp cạnh đối thẳng hàng.\n- **Brianchon:** lục giác ngoại tiếp conic có ba đường chéo chính đồng quy (đối ngẫu của Pascal).\n- **Desargues:** hai tam giác thấu xạ từ một điểm $\\iff$ thấu xạ từ một đường thẳng.\n- **Pappus:** $A, B, C$ trên một đường, $A', B', C'$ trên đường khác thì $AB'\\cap A'B$, $BC'\\cap B'C$, $CA'\\cap C'A$ thẳng hàng."
  },
  {
    "id": "m-trigonometry",
    "subject": "math",
    "group": "geometry",
    "level": 1,
    "title": {
      "vi": "Lượng giác: công thức và phương trình",
      "en": "Trigonometry: identities and equations"
    },
    "summary": {
      "vi": "Công thức cộng, nhân đôi, biến đổi tổng thành tích, phương trình lượng giác cơ bản.",
      "en": "Addition, double-angle, sum-to-product identities and basic trigonometric equations."
    },
    "body": "## Giá trị đặc biệt\n| Góc | $0$ | $\\frac\\pi6$ | $\\frac\\pi4$ | $\\frac\\pi3$ | $\\frac\\pi2$ |\n|---|---|---|---|---|---|\n| $\\sin$ | $0$ | $\\frac12$ | $\\frac{\\sqrt2}2$ | $\\frac{\\sqrt3}2$ | $1$ |\n| $\\cos$ | $1$ | $\\frac{\\sqrt3}2$ | $\\frac{\\sqrt2}2$ | $\\frac12$ | $0$ |\n\n## Công thức cộng\n- $\\sin(a\\pm b) = \\sin a\\cos b \\pm \\cos a\\sin b$\n- $\\cos(a\\pm b) = \\cos a\\cos b \\mp \\sin a \\sin b$\n- $\\tan(a+b) = \\frac{\\tan a + \\tan b}{1 - \\tan a\\tan b}$\n\n## Nhân đôi, hạ bậc\n- $\\sin 2a = 2\\sin a\\cos a$, $\\cos 2a = \\cos^2 a - \\sin^2 a = 2\\cos^2 a - 1 = 1 - 2\\sin^2 a$.\n- $\\sin^2 a = \\frac{1 - \\cos 2a}{2}$, $\\cos^2 a = \\frac{1+\\cos 2a}{2}$.\n\n## Tổng thành tích\n- $\\sin a + \\sin b = 2\\sin\\frac{a+b}2\\cos\\frac{a-b}2$\n- $\\cos a + \\cos b = 2\\cos\\frac{a+b}2\\cos\\frac{a-b}2$\n- $\\cos a - \\cos b = -2\\sin\\frac{a+b}2\\sin\\frac{a-b}2$\n\n## Phương trình cơ bản\n- $\\sin x = \\sin\\alpha \\iff x = \\alpha + k2\\pi$ hoặc $x = \\pi - \\alpha + k2\\pi$.\n- $\\cos x = \\cos\\alpha \\iff x = \\pm\\alpha + k2\\pi$.\n- $\\tan x = \\tan\\alpha \\iff x = \\alpha + k\\pi$.\n- $a\\sin x + b\\cos x = c$: chia cho $\\sqrt{a^2+b^2}$, có nghiệm khi $a^2 + b^2 \\ge c^2$.\n\n## Trong tam giác\n$\\tan A + \\tan B + \\tan C = \\tan A\\tan B\\tan C$; $\\cos A + \\cos B + \\cos C = 1 + \\frac rR \\le \\frac32$.",
    "practice": [
      "triangle-type"
    ]
  },
  {
    "id": "m-taylor",
    "subject": "math",
    "group": "analysis",
    "level": 3,
    "title": {
      "vi": "Khai triển Taylor và xấp xỉ",
      "en": "Taylor expansion and approximation"
    },
    "summary": {
      "vi": "Đa thức Taylor, phần dư, khai triển của các hàm sơ cấp và ứng dụng tính giới hạn.",
      "en": "Taylor polynomials, remainder, expansions of elementary functions and limits."
    },
    "body": "## Công thức Taylor\n> $$f(x) = \\sum_{k=0}^{n} \\frac{f^{(k)}(a)}{k!}(x-a)^k + R_n(x),$$\n> với phần dư Lagrange $R_n(x) = \\frac{f^{(n+1)}(\\xi)}{(n+1)!}(x-a)^{n+1}$ ($\\xi$ nằm giữa $a$ và $x$).\n\n## Khai triển Maclaurin ($a = 0$)\n- $e^x = 1 + x + \\frac{x^2}{2!} + \\frac{x^3}{3!} + \\cdots$\n- $\\sin x = x - \\frac{x^3}{3!} + \\frac{x^5}{5!} - \\cdots$\n- $\\cos x = 1 - \\frac{x^2}{2!} + \\frac{x^4}{4!} - \\cdots$\n- $\\ln(1+x) = x - \\frac{x^2}2 + \\frac{x^3}3 - \\cdots$ ($|x| < 1$)\n- $(1+x)^\\alpha = 1 + \\alpha x + \\frac{\\alpha(\\alpha-1)}{2}x^2 + \\cdots$\n- $\\frac{1}{1-x} = 1 + x + x^2 + \\cdots$\n\n> **Công thức Euler:** từ các khai triển trên, $e^{ix} = \\cos x + i\\sin x$.\n\n## Tính giới hạn\n$$\\lim_{x\\to0}\\frac{x - \\sin x}{x^3} = \\lim\\frac{x - (x - x^3/6 + o(x^3))}{x^3} = \\frac16.$$\n\n## Xấp xỉ\n$\\sqrt{1{,}02} \\approx 1 + \\frac{0{,}02}{2} = 1{,}01$; sai số cỡ $\\frac{(0{,}02)^2}{8}$.\n\n## Bất đẳng thức suy ra\n$e^x \\ge 1 + x$, $\\sin x \\le x$ với $x \\ge 0$, $\\ln(1+x) \\le x$."
  },
  {
    "id": "m-series",
    "subject": "math",
    "group": "analysis",
    "level": 3,
    "title": {
      "vi": "Chuỗi số và chuỗi lũy thừa",
      "en": "Series and power series"
    },
    "summary": {
      "vi": "Tiêu chuẩn hội tụ: so sánh, tỉ số, căn, tích phân, Leibniz; bán kính hội tụ của chuỗi lũy thừa.",
      "en": "Convergence tests: comparison, ratio, root, integral, Leibniz; radius of convergence."
    },
    "body": "## Định nghĩa\n$\\sum a_n$ hội tụ nếu dãy tổng riêng $S_N = \\sum_{n\\le N} a_n$ có giới hạn hữu hạn. Điều kiện cần: $a_n \\to 0$.\n\n## Các chuỗi mẫu\n- Chuỗi hình học $\\sum q^n$ hội tụ $\\iff |q| < 1$, tổng $\\frac{1}{1-q}$.\n- Chuỗi $\\sum \\frac{1}{n^p}$ hội tụ $\\iff p > 1$. Chuỗi điều hòa ($p=1$) **phân kỳ**.\n- $\\sum\\frac1{n^2} = \\frac{\\pi^2}{6}$ (bài toán Basel).\n\n## Tiêu chuẩn hội tụ (chuỗi dương)\n- **So sánh:** $0 \\le a_n \\le b_n$ và $\\sum b_n$ hội tụ thì $\\sum a_n$ hội tụ.\n- **D'Alembert:** $\\lim \\frac{a_{n+1}}{a_n} = L < 1$ hội tụ, $L > 1$ phân kỳ.\n- **Cauchy (căn):** $\\lim \\sqrt[n]{a_n} = L < 1$ hội tụ.\n- **Tích phân:** $f$ dương giảm, $\\sum f(n)$ và $\\int_1^\\infty f$ cùng hội tụ hoặc cùng phân kỳ.\n\n## Chuỗi đan dấu\n> **Leibniz:** nếu $a_n$ giảm về 0 thì $\\sum (-1)^n a_n$ hội tụ. Ví dụ $1 - \\frac12 + \\frac13 - \\cdots = \\ln 2$.\n\n## Chuỗi lũy thừa\n$\\sum c_n x^n$ có **bán kính hội tụ** $R = \\frac{1}{\\limsup \\sqrt[n]{|c_n|}}$: hội tụ tuyệt đối khi $|x| < R$, phân kỳ khi $|x| > R$. Trong khoảng hội tụ được đạo hàm và tích phân từng số hạng."
  },
  {
    "id": "m-fourier-ode",
    "subject": "math",
    "group": "analysis",
    "level": 3,
    "title": {
      "vi": "Chuỗi Fourier và phương trình vi phân cơ bản",
      "en": "Fourier series and basic ODEs"
    },
    "summary": {
      "vi": "Khai triển hàm tuần hoàn thành tổng sin, cos; phương trình vi phân tách biến, tuyến tính cấp 1 và cấp 2 hệ số hằng.",
      "en": "Fourier series of periodic functions; separable, first-order linear and constant-coefficient ODEs."
    },
    "body": "## Chuỗi Fourier\nHàm tuần hoàn chu kỳ $2\\pi$ được viết thành\n> $$f(x) \\sim \\frac{a_0}{2} + \\sum_{n\\ge1}\\left(a_n\\cos nx + b_n \\sin nx\\right),$$\n> $$a_n = \\frac1\\pi\\int_{-\\pi}^{\\pi} f(x)\\cos nx\\,dx,\\quad b_n = \\frac1\\pi\\int_{-\\pi}^{\\pi} f(x)\\sin nx\\,dx.$$\n\nVí dụ: $f(x) = x$ trên $(-\\pi, \\pi)$ cho $x = 2\\sum_{n\\ge1}\\frac{(-1)^{n+1}}{n}\\sin nx$. Thay $x = \\frac\\pi2$ được $\\frac\\pi4 = 1 - \\frac13 + \\frac15 - \\cdots$.\n\n**Đẳng thức Parseval:** $\\frac1\\pi\\int f^2 = \\frac{a_0^2}2 + \\sum(a_n^2 + b_n^2)$, từ đó suy ra $\\sum\\frac1{n^2} = \\frac{\\pi^2}6$.\n\nTrong tin học, phép biến đổi Fourier rời rạc (FFT) nhân đa thức trong $O(n\\log n)$.\n\n## Phương trình vi phân\n**Tách biến:** $y' = g(x)h(y) \\Rightarrow \\int\\frac{dy}{h(y)} = \\int g(x)\\,dx$. Ví dụ $y' = ky \\Rightarrow y = Ce^{kx}$ (tăng trưởng, phân rã phóng xạ).\n\n**Tuyến tính cấp 1:** $y' + p(x)y = q(x)$. Nhân thừa số tích phân $\\mu = e^{\\int p}$: $(\\mu y)' = \\mu q$.\n\n**Cấp 2 hệ số hằng:** $y'' + ay' + by = 0$. Phương trình đặc trưng $\\lambda^2 + a\\lambda + b = 0$:\n- hai nghiệm thực $\\lambda_1 \\ne \\lambda_2$: $y = C_1e^{\\lambda_1x} + C_2e^{\\lambda_2x}$;\n- nghiệm kép: $y = (C_1 + C_2x)e^{\\lambda x}$;\n- nghiệm phức $\\alpha \\pm i\\beta$: $y = e^{\\alpha x}(C_1\\cos\\beta x + C_2\\sin\\beta x)$ (dao động điều hòa)."
  },
  {
    "id": "m-induction",
    "subject": "math",
    "group": "proof",
    "level": 1,
    "title": {
      "vi": "Quy nạp toán học",
      "en": "Mathematical induction"
    },
    "summary": {
      "vi": "Quy nạp thường, quy nạp mạnh, quy nạp lùi (Cauchy) và các lỗi hay gặp.",
      "en": "Ordinary, strong and backward (Cauchy) induction and common pitfalls."
    },
    "body": "## Quy nạp thường\n> Để chứng minh $P(n)$ đúng với mọi $n \\ge n_0$:\n> 1. **Cơ sở:** $P(n_0)$ đúng.\n> 2. **Bước quy nạp:** giả sử $P(k)$ đúng, chứng minh $P(k+1)$ đúng.\n\n**Ví dụ.** $1 + 3 + \\dots + (2n-1) = n^2$. Cơ sở $n=1$ đúng. Nếu đúng với $k$ thì tổng đến $2k+1$ bằng $k^2 + 2k + 1 = (k+1)^2$.\n\n## Quy nạp mạnh\nGiả sử $P(n_0), \\dots, P(k)$ đều đúng, chứng minh $P(k+1)$. Ví dụ: mọi số $n \\ge 2$ là tích các số nguyên tố.\n\n## Quy nạp lùi (Cauchy)\nChứng minh $P(2^m)$ đúng với mọi $m$, rồi chứng minh $P(n) \\Rightarrow P(n-1)$. Cauchy dùng cách này chứng minh AM-GM.\n\n## Củng cố giả thiết\nĐôi khi mệnh đề **mạnh hơn** lại dễ chứng minh hơn. Ví dụ: chứng minh $\\sum_{k=1}^n \\frac{1}{k^2} < 2$ khó quy nạp trực tiếp, nhưng $\\sum_{k=1}^n\\frac1{k^2} \\le 2 - \\frac1n$ thì quy nạp được.\n\n## Lỗi hay gặp\n- Quên kiểm tra cơ sở.\n- Bước quy nạp không đúng cho trường hợp nhỏ (lỗi \"mọi con ngựa cùng màu\": bước $1 \\to 2$ sai)."
  },
  {
    "id": "m-proof-methods",
    "subject": "math",
    "group": "proof",
    "level": 2,
    "title": {
      "vi": "Phản chứng, lùi vô hạn, bất biến và cực hạn",
      "en": "Contradiction, descent, invariants and extremal principle"
    },
    "summary": {
      "vi": "Các phương pháp chứng minh hay dùng trong thi học sinh giỏi.",
      "en": "The proof methods most used in olympiad problems."
    },
    "body": "## Phản chứng\nGiả sử điều cần chứng minh sai, suy ra mâu thuẫn.\n**Ví dụ.** $\\sqrt2$ vô tỉ: nếu $\\sqrt2 = \\frac pq$ tối giản thì $p^2 = 2q^2$, suy ra $p$ chẵn, rồi $q$ chẵn, mâu thuẫn.\n**Ví dụ.** Có vô hạn số nguyên tố (Euclid): xét $p_1p_2\\cdots p_k + 1$.\n\n## Lùi vô hạn (Fermat)\nTừ một nghiệm nguyên dương, dựng nghiệm nhỏ hơn; vì không có dãy số nguyên dương giảm vô hạn nên vô nghiệm.\nVí dụ $x^2 + y^2 = 3z^2$ chỉ có nghiệm $0$: xét mod 3 thì $3 \\mid x, y$, chia cho 3 được nghiệm nhỏ hơn.\n\n## Bất biến\nTìm một đại lượng **không đổi** (hoặc chỉ đổi theo một hướng) qua mỗi bước biến đổi.\n- Bảng $8\\times8$ bỏ hai ô góc đối diện không lát được bằng domino: tô màu bàn cờ, mỗi domino phủ 1 trắng 1 đen nhưng số ô hai màu chênh 2.\n- Trò chơi trên bảng: tổng, tính chẵn lẻ, số dư của tổng thường là bất biến.\n\n## Đơn biến (monovariant)\nĐại lượng tăng (hoặc giảm) ngặt sau mỗi bước và bị chặn, nên quá trình phải dừng.\n\n## Nguyên lý cực hạn\nXét phần tử **lớn nhất / nhỏ nhất**: đoạn dài nhất, điểm xa nhất, số nhỏ nhất thỏa tính chất…\nVí dụ: trong hữu hạn điểm không cùng nằm trên một đường thẳng, có đường thẳng đi qua đúng hai điểm (Sylvester–Gallai): xét cặp (điểm, đường) có khoảng cách nhỏ nhất.\n\n## Đếm hai cách\nĐếm một đại lượng theo hai cách rồi cho bằng nhau. Ví dụ $\\sum_k \\binom nk^2 = \\binom{2n}{n}$."
  },
  {
    "id": "m-combinatorial-games",
    "subject": "math",
    "group": "proof",
    "level": 2,
    "title": {
      "vi": "Trò chơi tổ hợp và chiến thuật",
      "en": "Combinatorial games and strategies"
    },
    "summary": {
      "vi": "Vị trí thắng/thua, chiến thuật đối xứng, trò Nim, định lý Sprague–Grundy, đánh cắp chiến thuật.",
      "en": "Winning/losing positions, symmetry strategy, Nim, Sprague–Grundy and strategy stealing."
    },
    "body": "## Vị trí thắng, thua\nTrò chơi hai người, đi luân phiên, ai không đi được thì thua.\n- Vị trí **thua (P)**: mọi nước đi đều dẫn tới vị trí thắng.\n- Vị trí **thắng (N)**: có ít nhất một nước đi tới vị trí thua.\nTính ngược từ trạng thái cuối.\n\n**Ví dụ.** Có $n$ viên sỏi, mỗi lượt bốc 1 đến 3 viên. Người đi trước thua $\\iff 4 \\mid n$.\n\n## Chiến thuật đối xứng\nNgười thứ hai \"bắt chước\" nước đi đối xứng. Ví dụ đặt đồng xu lên bàn tròn: người đầu đặt vào tâm rồi đặt đối xứng qua tâm.\n\n## Trò Nim\nNhiều đống sỏi, mỗi lượt bốc số bất kỳ từ một đống.\n> Người đi trước thua $\\iff a_1 \\oplus a_2 \\oplus \\cdots \\oplus a_k = 0$.\n\n## Sprague–Grundy\nMỗi trạng thái có giá trị $g(s) = \\operatorname{mex}\\{g(t) : s \\to t\\}$. Tổng nhiều trò chơi độc lập có giá trị bằng XOR các giá trị; vị trí thua $\\iff$ giá trị bằng 0.\n\n## Đánh cắp chiến thuật\nChứng minh người đi trước **không thể thua** mà không cần chỉ ra chiến thuật. Ví dụ trò Chomp (bánh sô-cô-la): nếu người thứ hai có chiến thuật thắng, người đầu có thể \"cướp\" nó bằng nước đầu tiên ăn ô góc.",
    "practice": [
      "nim-game",
      "subtraction-game"
    ]
  }
];

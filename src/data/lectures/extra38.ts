import type { Lecture } from './types';

/** v3.8 lectures: more math topics and CS techniques (generated from scripts/lectures, edit freely). */
export const EXTRA38_LECTURES: Lecture[] = [
  {
    "id": "m-sets-logic",
    "subject": "math",
    "group": "algebra",
    "level": 1,
    "title": {
      "vi": "Tập hợp, mệnh đề và suy luận",
      "en": "Sets, propositions and logic"
    },
    "summary": {
      "vi": "Tập hợp và các phép toán, mệnh đề, điều kiện cần và đủ, lượng từ và phủ định.",
      "en": "Sets and set operations, propositions, necessary and sufficient conditions, quantifiers and negation."
    },
    "body": "## Tập hợp\nTập hợp được cho bằng cách liệt kê $A = \\{1, 2, 3\\}$ hoặc nêu tính chất $B = \\{x \\in \\mathbb{R} \\mid x^2 < 4\\}$.\n| Phép toán | Ký hiệu | Định nghĩa |\n|---|---|---|\n| Hợp | $A \\cup B$ | $x \\in A$ hoặc $x \\in B$ |\n| Giao | $A \\cap B$ | $x \\in A$ và $x \\in B$ |\n| Hiệu | $A \\setminus B$ | $x \\in A$ và $x \\notin B$ |\n| Phần bù | $\\overline{A}$ | $x \\notin A$ (trong tập vũ trụ) |\n\n> **Định luật De Morgan**: $\\overline{A \\cup B} = \\overline{A} \\cap \\overline{B}$ và $\\overline{A \\cap B} = \\overline{A} \\cup \\overline{B}$.\n\nTập có $n$ phần tử có $2^n$ tập con. Số phần tử: $|A \\cup B| = |A| + |B| - |A \\cap B|$.\n\n## Mệnh đề\nMệnh đề là câu khẳng định có tính đúng sai xác định. Mệnh đề kéo theo $P \\Rightarrow Q$ chỉ sai khi $P$ đúng và $Q$ sai.\n- $P \\Rightarrow Q$: $P$ là **điều kiện đủ** để có $Q$, $Q$ là **điều kiện cần** để có $P$.\n- Mệnh đề đảo $Q \\Rightarrow P$ không nhất thiết đúng; mệnh đề **phản đảo** $\\neg Q \\Rightarrow \\neg P$ luôn tương đương với $P \\Rightarrow Q$.\n- $P \\Leftrightarrow Q$: điều kiện cần và đủ.\n\n## Lượng từ\n$\\forall x,\\ P(x)$ (mọi) và $\\exists x,\\ P(x)$ (tồn tại). Phủ định: $\\overline{\\forall x, P(x)} = \\exists x, \\overline{P(x)}$ và ngược lại.\nVí dụ: phủ định của \"mọi số nguyên tố đều lẻ\" là \"tồn tại số nguyên tố chẵn\" (đúng, số 2)."
  },
  {
    "id": "m-quadratic",
    "subject": "math",
    "group": "algebra",
    "level": 1,
    "title": {
      "vi": "Hàm số bậc hai và phương trình bậc hai",
      "en": "Quadratic functions and equations"
    },
    "summary": {
      "vi": "Đồ thị parabol, đỉnh, biệt thức, công thức nghiệm, dấu tam thức bậc hai và ứng dụng tìm cực trị.",
      "en": "Parabolas, vertex, discriminant, the quadratic formula, sign of a quadratic and optimisation."
    },
    "body": "## Hàm số $y = ax^2 + bx + c$ ($a \\ne 0$)\nĐồ thị là parabol có **đỉnh** $I\\left(-\\dfrac{b}{2a}, -\\dfrac{\\Delta}{4a}\\right)$ với $\\Delta = b^2 - 4ac$, trục đối xứng $x = -\\dfrac{b}{2a}$. Nếu $a > 0$ parabol quay lên và đỉnh là điểm thấp nhất.\n\n## Phương trình $ax^2 + bx + c = 0$\n> $\\Delta > 0$: hai nghiệm $x_{1,2} = \\dfrac{-b \\pm \\sqrt{\\Delta}}{2a}$; $\\Delta = 0$: nghiệm kép $-\\dfrac{b}{2a}$; $\\Delta < 0$: vô nghiệm thực.\n\nKhi $b = 2b'$ dùng $\\Delta' = b'^2 - ac$, $x = \\dfrac{-b' \\pm \\sqrt{\\Delta'}}{a}$. Hệ thức Viète: $x_1 + x_2 = -\\dfrac{b}{a}$, $x_1 x_2 = \\dfrac{c}{a}$.\n\n## Dấu tam thức bậc hai\nVới $\\Delta < 0$: $f(x)$ cùng dấu $a$ với mọi $x$. Với $\\Delta > 0$: $f(x)$ trái dấu $a$ giữa hai nghiệm, cùng dấu $a$ ngoài khoảng hai nghiệm (\"trong trái, ngoài cùng\").\nVí dụ: $x^2 - 5x + 6 < 0 \\iff 2 < x < 3$.\n\n## Ứng dụng: tìm giá trị lớn nhất, nhỏ nhất\nBài toán hàng rào: có 40 m lưới, rào mảnh vườn hình chữ nhật dựa vào tường (3 cạnh). Diện tích $S = x(40 - 2x)$ là parabol quay xuống, lớn nhất tại $x = 10$, $S_{\\max} = 200\\,\\text{m}^2$.\n\n## Phương trình quy về bậc hai\n- Trùng phương $ax^4 + bx^2 + c = 0$: đặt $t = x^2 \\ge 0$.\n- Chứa ẩn ở mẫu: đặt điều kiện rồi quy đồng.\n- Đối xứng: đặt $t = x + \\tfrac1x$."
  },
  {
    "id": "m-exp-log",
    "subject": "math",
    "group": "analysis",
    "level": 1,
    "title": {
      "vi": "Hàm số mũ và logarit",
      "en": "Exponential and logarithmic functions"
    },
    "summary": {
      "vi": "Lũy thừa với số mũ thực, logarit và các quy tắc, đồ thị, phương trình và bất phương trình mũ, logarit, lãi kép.",
      "en": "Real powers, logarithms and their rules, graphs, exponential and log equations, compound interest."
    },
    "body": "## Lũy thừa\n$a^{m} a^{n} = a^{m+n}$, $(a^m)^n = a^{mn}$, $a^{-n} = \\dfrac{1}{a^n}$, $a^{m/n} = \\sqrt[n]{a^m}$ ($a > 0$).\n\n## Logarit\n> $\\log_a b = c \\iff a^c = b$ (với $0 < a \\ne 1$, $b > 0$).\n\n| Quy tắc | Công thức |\n|---|---|\n| Tích | $\\log_a(xy) = \\log_a x + \\log_a y$ |\n| Thương | $\\log_a \\frac{x}{y} = \\log_a x - \\log_a y$ |\n| Lũy thừa | $\\log_a x^k = k \\log_a x$ |\n| Đổi cơ số | $\\log_a b = \\dfrac{\\log_c b}{\\log_c a}$ |\n\n## Đồ thị và tính đơn điệu\n$y = a^x$ và $y = \\log_a x$ đối xứng nhau qua đường $y = x$. Đồng biến khi $a > 1$, nghịch biến khi $0 < a < 1$. Đây là mấu chốt để giải bất phương trình: khi cơ số nhỏ hơn 1 phải **đổi chiều** bất đẳng thức.\n\n## Phương trình\n- Đưa về cùng cơ số: $2^{x+1} = 8 \\iff x + 1 = 3$.\n- Đặt ẩn phụ: $4^x - 3 \\cdot 2^x + 2 = 0$, đặt $t = 2^x > 0$ được $t^2 - 3t + 2 = 0$.\n- Logarit hóa hai vế: $3^x = 5 \\iff x = \\log_3 5$.\n- Phương trình logarit: luôn đặt điều kiện biểu thức trong log dương.\n\n## Ứng dụng: lãi kép và tăng trưởng\nGửi $A$ đồng, lãi $r$ mỗi kỳ, sau $n$ kỳ được $A(1 + r)^n$. Số kỳ để tiền gấp đôi: $n = \\dfrac{\\ln 2}{\\ln(1 + r)} \\approx \\dfrac{0{,}7}{r}$ (quy tắc 70). Phân rã phóng xạ $N = N_0 e^{-\\lambda t}$ có cùng dạng."
  },
  {
    "id": "m-statistics",
    "subject": "math",
    "group": "combinatorics",
    "level": 1,
    "title": {
      "vi": "Thống kê: trung bình, trung vị, phương sai",
      "en": "Statistics: mean, median, variance"
    },
    "summary": {
      "vi": "Các số đặc trưng đo xu thế trung tâm và độ phân tán của mẫu số liệu, bảng tần số và tứ phân vị.",
      "en": "Measures of centre and spread, frequency tables and quartiles."
    },
    "body": "## Số đặc trưng đo xu thế trung tâm\n- **Số trung bình** $\\bar{x} = \\dfrac{x_1 + \\dots + x_n}{n}$, với bảng tần số $\\bar{x} = \\dfrac{\\sum n_i x_i}{N}$.\n- **Trung vị** $M_e$: sắp xếp tăng dần, lấy giá trị đứng giữa (hoặc trung bình hai giá trị giữa khi $n$ chẵn). Ít bị ảnh hưởng bởi giá trị ngoại lai.\n- **Mốt** $M_o$: giá trị có tần số lớn nhất.\n\n## Đo độ phân tán\n> **Phương sai** $s^2 = \\dfrac{1}{n}\\sum (x_i - \\bar{x})^2 = \\overline{x^2} - \\bar{x}^2$, **độ lệch chuẩn** $s = \\sqrt{s^2}$.\n\n- Khoảng biến thiên $R = x_{\\max} - x_{\\min}$.\n- Tứ phân vị $Q_1, Q_2 = M_e, Q_3$ chia mẫu thành bốn phần; khoảng tứ phân vị $\\Delta_Q = Q_3 - Q_1$.\n- Giá trị ngoại lai: nhỏ hơn $Q_1 - 1{,}5\\Delta_Q$ hoặc lớn hơn $Q_3 + 1{,}5\\Delta_Q$.\n\n## Ví dụ\nĐiểm 5 bạn: $4, 6, 7, 8, 10$. $\\bar{x} = 7$, $M_e = 7$, $s^2 = \\dfrac{9 + 1 + 0 + 1 + 9}{5} = 4$, $s = 2$.\n\n## Tính chất\nCộng mọi số liệu với $c$: trung bình tăng $c$, phương sai không đổi. Nhân với $k$: trung bình nhân $k$, phương sai nhân $k^2$."
  },
  {
    "id": "m-lucas-theorem",
    "subject": "math",
    "group": "number",
    "level": 2,
    "title": {
      "vi": "Định lý Lucas và tổ hợp modulo số nguyên tố",
      "en": "Lucas theorem and binomials modulo a prime"
    },
    "summary": {
      "vi": "Tính C(n, k) mod p qua chữ số cơ số p, hệ quả về tính chẵn lẻ của tam giác Pascal và định lý Kummer.",
      "en": "Computing C(n, k) mod p from base-p digits, parity of Pascal’s triangle and Kummer’s theorem."
    },
    "body": "## Phát biểu\n> **Định lý Lucas**: với $p$ nguyên tố, viết $n = (n_m \\dots n_1 n_0)_p$ và $k = (k_m \\dots k_0)_p$ trong cơ số $p$, thì\n> $$\\binom{n}{k} \\equiv \\prod_{i=0}^{m} \\binom{n_i}{k_i} \\pmod p,$$ với quy ước $\\binom{a}{b} = 0$ khi $b > a$.\n\n## Chứng minh ngắn\nTrong $\\mathbb{F}_p[x]$ có $(1 + x)^p = 1 + x^p$ (mọi $\\binom{p}{i}$ với $0 < i < p$ chia hết cho $p$). Vậy $(1 + x)^n = \\prod_i (1 + x^{p^i})^{n_i}$. Hệ số của $x^k$ ở vế phải chỉ đến từ việc chọn $k_i$ lần $x^{p^i}$ trong nhân tử thứ $i$, cho đúng tích trên.\n\n## Hệ quả\n- $\\binom{n}{k}$ **lẻ** khi và chỉ khi mọi bit của $k$ đều là bit của $n$, tức $k \\,\\&\\, n = k$. Vì vậy tam giác Pascal modulo 2 là tam giác Sierpiński.\n- Số hệ số lẻ trên hàng $n$ là $2^{s(n)}$ với $s(n)$ là số bit 1 của $n$.\n- **Kummer**: số mũ của $p$ trong $\\binom{n}{k}$ bằng số lần nhớ khi cộng $k$ và $n - k$ trong cơ số $p$.\n\n## Ví dụ\n$\\binom{10}{3} \\bmod 3$: $10 = (101)_3$, $3 = (010)_3$, có $\\binom{0}{1} = 0$ nên $\\binom{10}{3} = 120 \\equiv 0 \\pmod 3$. Đúng.\n\n## Trong lập trình\nTính $\\binom{n}{k} \\bmod p$ với $n$ đến $10^{18}$, $p$ nhỏ (đến $10^6$): tiền tính giai thừa đến $p - 1$, rồi đệ quy theo chữ số, độ phức tạp $O(p + \\log_p n)$."
  },
  {
    "id": "m-prime-distribution",
    "subject": "math",
    "group": "number",
    "level": 2,
    "title": {
      "vi": "Phân bố số nguyên tố: Euclid, Bertrand, Dirichlet",
      "en": "Distribution of primes: Euclid, Bertrand, Dirichlet"
    },
    "summary": {
      "vi": "Vô hạn số nguyên tố, định đề Bertrand, định lý Dirichlet về cấp số cộng, định lý số nguyên tố và khoảng cách giữa các số nguyên tố.",
      "en": "Infinitely many primes, Bertrand’s postulate, Dirichlet on arithmetic progressions, the prime number theorem and prime gaps."
    },
    "body": "## Vô hạn số nguyên tố (Euclid)\nGiả sử chỉ có $p_1, \\dots, p_k$. Số $N = p_1 p_2 \\cdots p_k + 1$ không chia hết cho $p_i$ nào, mâu thuẫn. Biến thể: có vô hạn số nguyên tố dạng $4k + 3$ (xét $4p_1 \\cdots p_k - 1$) và dạng $4k + 1$ (dùng $(2p_1\\cdots p_k)^2 + 1$ và thặng dư bậc hai).\n\n## Định đề Bertrand\n> Với mọi $n \\ge 1$ luôn có số nguyên tố $p$ thỏa $n < p \\le 2n$.\n\nChứng minh của Erdős đánh giá $\\binom{2n}{n}$: số này $\\ge \\dfrac{4^n}{2n + 1}$ nhưng nếu không có số nguyên tố trong $(n, 2n]$ thì nó quá nhỏ.\n\n## Định lý Dirichlet\n> Nếu $\\gcd(a, d) = 1$ thì cấp số cộng $a, a + d, a + 2d, \\dots$ chứa vô hạn số nguyên tố.\n\nChứng minh tổng quát cần hàm L Dirichlet; ở mức thi Olympic thường chỉ dùng phát biểu.\n\n## Định lý số nguyên tố\n$\\pi(x) \\sim \\dfrac{x}{\\ln x}$: khoảng cách trung bình giữa hai số nguyên tố gần $x$ là $\\ln x$. Xác suất một số ngẫu nhiên cỡ $10^9$ là nguyên tố khoảng $1/20{,}7$. Trong lập trình, điều này đảm bảo tìm số nguyên tố gần một giá trị cho trước rất nhanh.\n\n## Khoảng trống lớn tùy ý\n$n! + 2, n! + 3, \\dots, n! + n$ là $n - 1$ hợp số liên tiếp. Vậy khoảng cách giữa hai số nguyên tố liên tiếp có thể lớn tùy ý.\n\n## Tổng nghịch đảo\n$\\sum_p \\dfrac1p$ phân kỳ (Euler), chậm như $\\ln \\ln x$; hệ quả: có \"nhiều\" số nguyên tố hơn số chính phương."
  },
  {
    "id": "m-discrete-log-bsgs",
    "subject": "math",
    "group": "number",
    "level": 3,
    "title": {
      "vi": "Logarit rời rạc và thuật toán Baby-step Giant-step",
      "en": "Discrete logarithm and baby-step giant-step"
    },
    "summary": {
      "vi": "Bài toán a^x ≡ b (mod m), thuật toán BSGS O(√m), trường hợp m không nguyên tố và ứng dụng trong mật mã.",
      "en": "Solving a^x ≡ b (mod m), the O(√m) BSGS algorithm, non-prime moduli and cryptography."
    },
    "body": "## Bài toán\nCho $a, b, m$, tìm $x \\ge 0$ nhỏ nhất với $a^x \\equiv b \\pmod m$. Khi $a$ là căn nguyên thủy modulo $p$, $x$ tồn tại với mọi $b \\not\\equiv 0$ và gọi là **chỉ số** (index) của $b$.\n\n## Baby-step Giant-step\n> Đặt $n = \\lceil \\sqrt{m} \\rceil$, viết $x = in - j$ với $1 \\le i \\le n$, $0 \\le j < n$. Khi $\\gcd(a, m) = 1$: $a^{in} \\equiv b\\,a^{j}$.\n\n1. **Baby steps**: lưu $b \\cdot a^j \\bmod m$ cho $j = 0..n-1$ vào bảng băm (giữ $j$ lớn nhất).\n2. **Giant steps**: với $i = 1..n$ tính $(a^n)^i$; nếu có trong bảng thì $x = in - j$.\n\nThời gian và bộ nhớ $O(\\sqrt{m})$. Với $m \\approx 10^{9}$ chỉ cần khoảng $3 \\cdot 10^4$ phép tính mỗi bước.\n\n## Khi gcd(a, m) > 1\nLặp: nếu $g = \\gcd(a, m) > 1$ mà $g \\nmid b$ thì vô nghiệm (trừ khi $b = 1$, $x = 0$); ngược lại chia $a^{x-1} \\cdot \\frac{a}{g} \\equiv \\frac{b}{g} \\pmod{\\frac{m}{g}}$ và tăng biến đếm. Sau tối đa $\\log m$ bước quay về trường hợp nguyên tố cùng nhau.\n\n## Liên hệ\n- Dùng căn nguyên thủy $g$: phương trình $x^k \\equiv b$ quy về $k \\cdot \\text{ind}(x) \\equiv \\text{ind}(b) \\pmod{p - 1}$, một phương trình đồng dư tuyến tính.\n- Độ khó của logarit rời rạc là nền tảng của trao đổi khóa Diffie–Hellman và chữ ký ElGamal. Khi $p - 1$ chỉ có ước nhỏ, thuật toán Pohlig–Hellman giải nhanh, nên trong mật mã chọn $p = 2q + 1$.\n\n## Ví dụ\n$2^x \\equiv 3 \\pmod{11}$: các lũy thừa của 2 modulo 11 là $2, 4, 8, 5, 10, 9, 7, 3$, nên $x = 8$."
  },
  {
    "id": "m-pell",
    "subject": "math",
    "group": "number",
    "level": 3,
    "title": {
      "vi": "Phương trình Pell và liên phân số",
      "en": "Pell equations and continued fractions"
    },
    "summary": {
      "vi": "Liên phân số hữu hạn và vô hạn, giản phân, x² − dy² = 1 và nghiệm cơ sở, công thức sinh mọi nghiệm.",
      "en": "Finite and infinite continued fractions, convergents, x² − dy² = 1, the fundamental solution and all solutions."
    },
    "body": "## Liên phân số\nMọi số thực $\\alpha$ viết được $\\alpha = a_0 + \\cfrac{1}{a_1 + \\cfrac{1}{a_2 + \\cdots}} = [a_0; a_1, a_2, \\dots]$ bằng cách lặp $a_i = \\lfloor \\alpha_i \\rfloor$, $\\alpha_{i+1} = \\dfrac{1}{\\alpha_i - a_i}$. Số hữu tỷ cho liên phân số hữu hạn (chính là thuật toán Euclid).\n\n**Giản phân** $\\dfrac{p_k}{q_k}$: $p_k = a_k p_{k-1} + p_{k-2}$, $q_k = a_k q_{k-1} + q_{k-2}$. Chúng là các xấp xỉ hữu tỷ tốt nhất: $\\left|\\alpha - \\dfrac{p_k}{q_k}\\right| < \\dfrac{1}{q_k^2}$.\nVí dụ $\\pi = [3; 7, 15, 1, 292, \\dots]$ cho $\\dfrac{22}{7}$ và $\\dfrac{355}{113}$.\n\n> **Lagrange**: $\\sqrt{d}$ ($d$ không chính phương) có liên phân số tuần hoàn $[a_0; \\overline{a_1, \\dots, a_{r-1}, 2a_0}]$.\n\n## Phương trình Pell $x^2 - d y^2 = 1$\n> Có vô hạn nghiệm nguyên dương. Nếu $(x_1, y_1)$ là nghiệm nhỏ nhất (**nghiệm cơ sở**) thì mọi nghiệm là $x_n + y_n\\sqrt{d} = (x_1 + y_1\\sqrt{d})^n$.\n\nNghiệm cơ sở là giản phân $\\dfrac{p_{r-1}}{q_{r-1}}$ của $\\sqrt d$ (nếu chu kỳ $r$ chẵn), hoặc $\\dfrac{p_{2r-1}}{q_{2r-1}}$ (nếu $r$ lẻ).\n\nTruy hồi: $x_{n+1} = x_1 x_n + d y_1 y_n$, $y_{n+1} = x_1 y_n + y_1 x_n$, tức dãy thỏa $u_{n+1} = 2x_1 u_n - u_{n-1}$.\n\n## Ví dụ\n$x^2 - 2y^2 = 1$: nghiệm cơ sở $(3, 2)$. Tiếp theo $(17, 12)$, $(99, 70)$, $(577, 408)$. Liên quan: bài toán \"số vừa tam giác vừa chính phương\" quy về $x^2 - 8y^2 = 1$.\n\n## Biến thể\n- $x^2 - dy^2 = -1$ có nghiệm khi và chỉ khi chu kỳ $r$ lẻ.\n- $x^2 - dy^2 = N$: tìm các nghiệm \"cơ sở\" trong miền hữu hạn rồi nhân với nghiệm của Pell."
  },
  {
    "id": "m-sum-of-squares",
    "subject": "math",
    "group": "number",
    "level": 3,
    "title": {
      "vi": "Tổng các bình phương: Fermat, Lagrange, Legendre",
      "en": "Sums of squares: Fermat, Lagrange, Legendre"
    },
    "summary": {
      "vi": "Số nguyên tố là tổng hai bình phương, đặc trưng số là tổng hai bình phương, định lý bốn bình phương và ba bình phương.",
      "en": "Primes that are sums of two squares, which integers are, the four-square and three-square theorems."
    },
    "body": "## Hai bình phương\n> **Fermat**: số nguyên tố lẻ $p$ là tổng hai bình phương khi và chỉ khi $p \\equiv 1 \\pmod 4$.\n\nChiều thuận: bình phương modulo 4 chỉ là 0 hoặc 1 nên $a^2 + b^2 \\not\\equiv 3$. Chiều ngược: $p \\equiv 1 \\pmod 4$ thì $-1$ là thặng dư bậc hai, có $x$ với $p \\mid x^2 + 1$; dùng nguyên lý Dirichlet (định lý Thue) tìm $a \\equiv xb$ với $|a|, |b| < \\sqrt p$, khi đó $p \\mid a^2 + b^2 < 2p$ nên $a^2 + b^2 = p$.\n\n**Đặc trưng tổng quát**: $n$ là tổng hai bình phương khi và chỉ khi mọi ước nguyên tố dạng $4k + 3$ xuất hiện với số mũ chẵn. Nhờ đẳng thức Brahmagupta–Fibonacci\n$$(a^2 + b^2)(c^2 + d^2) = (ac - bd)^2 + (ad + bc)^2.$$\nSố cách biểu diễn: $r_2(n) = 4(d_1(n) - d_3(n))$ với $d_i$ là số ước $\\equiv i \\pmod 4$.\n\n## Bốn bình phương\n> **Lagrange**: mọi số tự nhiên là tổng của bốn bình phương.\n\nDựa vào đẳng thức bốn bình phương Euler (tích hai tổng bốn bình phương là tổng bốn bình phương), chỉ cần chứng minh cho số nguyên tố.\n\n## Ba bình phương\n> **Legendre–Gauss**: $n$ là tổng ba bình phương khi và chỉ khi $n$ không có dạng $4^a(8b + 7)$.\n\nVí dụ $7, 15, 23, 28$ không là tổng ba bình phương.\n\n## Trong thi đấu\n- Đếm điểm nguyên trên đường tròn $x^2 + y^2 = n$ dùng $r_2(n)$.\n- Bài \"số bình phương ít nhất có tổng bằng n\" (LeetCode Perfect Squares) có đáp án tối đa 4 nhờ Lagrange, và bằng 4 đúng khi $n = 4^a(8b + 7)$."
  },
  {
    "id": "m-floor-function",
    "subject": "math",
    "group": "number",
    "level": 2,
    "title": {
      "vi": "Hàm phần nguyên và đẳng thức Hermite",
      "en": "The floor function and Hermite’s identity"
    },
    "summary": {
      "vi": "Tính chất của ⌊x⌋ và {x}, đẳng thức Hermite, định lý Beatty, đếm điểm nguyên dưới đường thẳng và tổng phần nguyên.",
      "en": "Properties of floor and fractional part, Hermite’s identity, Beatty’s theorem, lattice points under a line and floor sums."
    },
    "body": "## Định nghĩa và tính chất\n$\\lfloor x \\rfloor$ là số nguyên lớn nhất không vượt quá $x$, phần lẻ $\\{x\\} = x - \\lfloor x \\rfloor \\in [0, 1)$.\n- $\\lfloor x + n \\rfloor = \\lfloor x \\rfloor + n$ với $n$ nguyên.\n- $\\lfloor x \\rfloor + \\lfloor y \\rfloor \\le \\lfloor x + y \\rfloor \\le \\lfloor x \\rfloor + \\lfloor y \\rfloor + 1$.\n- $\\left\\lfloor \\dfrac{\\lfloor x \\rfloor}{n} \\right\\rfloor = \\left\\lfloor \\dfrac{x}{n} \\right\\rfloor$.\n- Số bội của $d$ trong $[1, n]$ là $\\lfloor n/d \\rfloor$, nền tảng của công thức Legendre.\n\n> **Đẳng thức Hermite**: $\\displaystyle \\sum_{k=0}^{n-1} \\left\\lfloor x + \\frac{k}{n} \\right\\rfloor = \\lfloor nx \\rfloor.$\n\n## Định lý Beatty\n> Nếu $\\alpha, \\beta > 1$ vô tỷ và $\\dfrac1\\alpha + \\dfrac1\\beta = 1$ thì hai dãy $\\lfloor n\\alpha \\rfloor$ và $\\lfloor n\\beta \\rfloor$ phân hoạch tập số nguyên dương.\n\nVí dụ $\\alpha = \\varphi$ (tỉ lệ vàng), $\\beta = \\varphi^2$: đây là các thế thua của trò chơi Wythoff.\n\n## Đếm điểm nguyên\nVới $\\gcd(p, q) = 1$: $\\displaystyle\\sum_{k=1}^{q-1}\\left\\lfloor \\frac{kp}{q} \\right\\rfloor = \\frac{(p-1)(q-1)}{2}$ (đếm điểm nguyên trong tam giác, dùng đối xứng). Đây là bước chính trong chứng minh luật thuận nghịch bậc hai của Eisenstein.\n\n## Các giá trị khác nhau của ⌊n/i⌋\nKhi $i$ chạy từ 1 đến $n$, $\\lfloor n/i \\rfloor$ chỉ có khoảng $2\\sqrt n$ giá trị khác nhau. Nhóm các $i$ cùng giá trị: với $i$ bắt đầu nhóm, nhóm kết thúc ở $j = \\lfloor n / \\lfloor n/i \\rfloor \\rfloor$. Kỹ thuật này tính $\\sum_{i=1}^n \\lfloor n/i \\rfloor$ và nhiều tổng hàm số học trong $O(\\sqrt n)$."
  },
  {
    "id": "m-counting-basics",
    "subject": "math",
    "group": "combinatorics",
    "level": 1,
    "title": {
      "vi": "Quy tắc đếm, chỉnh hợp, tổ hợp",
      "en": "Counting rules, permutations, combinations"
    },
    "summary": {
      "vi": "Quy tắc cộng, quy tắc nhân, hoán vị, chỉnh hợp, tổ hợp, chia kẹo Euler và song ánh.",
      "en": "Sum and product rules, permutations, arrangements, combinations, stars and bars and bijections."
    },
    "body": "## Hai quy tắc cơ bản\n- **Quy tắc cộng**: công việc làm theo một trong hai cách rời nhau, có $m$ và $n$ cách, thì có $m + n$ cách.\n- **Quy tắc nhân**: công việc gồm hai bước liên tiếp, có $m$ và $n$ cách, thì có $m \\cdot n$ cách.\n\n## Hoán vị, chỉnh hợp, tổ hợp\n| Khái niệm | Công thức | Ý nghĩa |\n|---|---|---|\n| Hoán vị | $P_n = n!$ | Sắp xếp $n$ phần tử |\n| Chỉnh hợp | $A_n^k = \\dfrac{n!}{(n-k)!}$ | Chọn $k$ phần tử **có thứ tự** |\n| Tổ hợp | $C_n^k = \\dbinom{n}{k} = \\dfrac{n!}{k!(n-k)!}$ | Chọn $k$ phần tử **không thứ tự** |\n| Hoán vị lặp | $\\dfrac{n!}{n_1! n_2! \\cdots n_k!}$ | Xếp chữ có lặp |\n\nTính chất: $\\binom{n}{k} = \\binom{n}{n-k}$, $\\binom{n}{k} = \\binom{n-1}{k-1} + \\binom{n-1}{k}$ (tam giác Pascal).\n\n## Chia kẹo Euler (stars and bars)\nSố nghiệm nguyên **không âm** của $x_1 + x_2 + \\cdots + x_k = n$ là $\\dbinom{n + k - 1}{k - 1}$.\nSố nghiệm nguyên **dương** là $\\dbinom{n - 1}{k - 1}$.\n\nÝ tưởng: xếp $n$ ngôi sao và $k - 1$ vách ngăn thành một hàng.\n\n## Song ánh\nMuốn đếm tập $A$, tìm một song ánh từ $A$ sang tập $B$ dễ đếm hơn. Ví dụ: số đường đi trên lưới từ $(0,0)$ tới $(m,n)$ chỉ đi phải/lên bằng $\\binom{m+n}{m}$, vì mỗi đường đi ứng với một cách chọn vị trí của $m$ bước \"phải\".\n\n## Hoán vị không điểm cố định (derangement)\n$D_n$ = số hoán vị không có $\\sigma(i) = i$. Ta có $D_n = (n-1)(D_{n-1} + D_{n-2})$, $D_1 = 0, D_2 = 1$ và\n$$D_n = n!\\sum_{i=0}^{n}\\frac{(-1)^i}{i!} \\approx \\frac{n!}{e}.$$"
  },
  {
    "id": "m-burnside",
    "subject": "math",
    "group": "combinatorics",
    "level": 3,
    "title": {
      "vi": "Bổ đề Burnside và định lý Pólya",
      "en": "Burnside lemma and Pólya enumeration"
    },
    "summary": {
      "vi": "Đếm cấu hình khác nhau khi coi các phép quay, phép đối xứng là như nhau.",
      "en": "Counting configurations up to rotations and reflections."
    },
    "body": "## Bài toán\nTô 4 đỉnh của hình vuông bằng 2 màu. Có $2^4 = 16$ cách, nhưng nếu coi hai cách tô là như nhau khi quay được thành nhau thì còn bao nhiêu?\n\n## Bổ đề Burnside\nCho nhóm $G$ tác động lên tập $X$. Số quỹ đạo (số cấu hình khác nhau) bằng\n$$|X / G| = \\frac{1}{|G|}\\sum_{g \\in G} |\\text{Fix}(g)|,$$\ntrong đó $\\text{Fix}(g)$ là số phần tử của $X$ không đổi qua $g$.\n\nVí dụ hình vuông, nhóm 4 phép quay:\n| Phép quay | Số cách tô không đổi |\n|---|---|\n| 0° | $2^4 = 16$ |\n| 90° | $2$ |\n| 180° | $2^2 = 4$ |\n| 270° | $2$ |\nSố cách khác nhau: $(16 + 2 + 4 + 2) / 4 = 6$.\n\n## Định lý Pólya\nNếu phép $g$ phân tích thành $c(g)$ chu trình trên các vị trí, thì $|\\text{Fix}(g)| = k^{c(g)}$ với $k$ màu. Vậy\n$$|X/G| = \\frac{1}{|G|}\\sum_{g \\in G} k^{c(g)}.$$\n\n**Vòng cổ** $n$ hạt, $k$ màu, chỉ xét phép quay: phép quay $i$ bước có $\\gcd(i, n)$ chu trình, nên\n$$N = \\frac{1}{n}\\sum_{i=0}^{n-1} k^{\\gcd(i,n)} = \\frac{1}{n}\\sum_{d \\mid n}\\varphi(d)\\, k^{n/d}.$$\n\nNếu thêm phép lật (nhóm nhị diện, $2n$ phần tử), cộng thêm phần đóng góp của $n$ phép đối xứng rồi chia $2n$."
  },
  {
    "id": "m-generating-functions",
    "subject": "math",
    "group": "combinatorics",
    "level": 3,
    "title": {
      "vi": "Hàm sinh trong tổ hợp",
      "en": "Generating functions in combinatorics"
    },
    "summary": {
      "vi": "Hàm sinh thường, hàm sinh mũ, giải hệ thức truy hồi và bài toán đếm phân hoạch.",
      "en": "Ordinary and exponential generating functions, recurrences and partitions."
    },
    "body": "## Hàm sinh thường\nDãy $(a_n)$ ứng với chuỗi lũy thừa hình thức $A(x) = \\sum_{n \\ge 0} a_n x^n$.\n| Dãy | Hàm sinh |\n|---|---|\n| $1, 1, 1, \\ldots$ | $\\dfrac{1}{1 - x}$ |\n| $\\binom{n}{k}$ theo $k$ | $(1 + x)^n$ |\n| $\\binom{n+k-1}{k-1}$ theo $n$ | $\\dfrac{1}{(1-x)^k}$ |\n| Fibonacci | $\\dfrac{x}{1 - x - x^2}$ |\n\nTích hàm sinh ứng với tích chập: $[x^n] A(x)B(x) = \\sum_{i} a_i b_{n-i}$. Vì vậy hàm sinh rất hợp với bài \"chọn từ nhiều nhóm\".\n\n**Ví dụ.** Đổi $n$ đồng bằng các đồng 1, 2, 5: số cách là hệ số $x^n$ của\n$$\\frac{1}{(1 - x)(1 - x^2)(1 - x^5)}.$$\n\n## Phân hoạch số nguyên\nSố cách viết $n$ thành tổng các số nguyên dương (không kể thứ tự) $p(n)$ có hàm sinh\n$$\\sum p(n) x^n = \\prod_{k \\ge 1}\\frac{1}{1 - x^k}.$$\nĐịnh lý Euler: số phân hoạch thành các phần **lẻ** bằng số phân hoạch thành các phần **phân biệt**, vì $\\prod (1 + x^k) = \\prod \\frac{1}{1 - x^{2k-1}}$.\n\n## Giải hệ thức truy hồi\nVới $a_n = 5a_{n-1} - 6a_{n-2}$, nhân $x^n$ rồi cộng lại được $A(x) = \\frac{P(x)}{1 - 5x + 6x^2} = \\frac{P(x)}{(1-2x)(1-3x)}$. Tách phân thức đơn giản suy ra $a_n = \\alpha 2^n + \\beta 3^n$.\n\n## Hàm sinh mũ\n$\\hat A(x) = \\sum a_n \\frac{x^n}{n!}$, dùng cho đếm **có thứ tự / có nhãn**. Ví dụ số xâu độ dài $n$ từ $\\{a, b, c\\}$ có số chữ $a$ chẵn có hàm sinh mũ $\\cosh(x)\\, e^{2x} = \\frac{e^{3x} + e^{x}}{2}$, nên đáp số là $\\frac{3^n + 1}{2}$."
  },
  {
    "id": "m-trees-counting",
    "subject": "math",
    "group": "combinatorics",
    "level": 3,
    "title": {
      "vi": "Đếm cây: Cayley, Prüfer, Kirchhoff",
      "en": "Counting trees: Cayley, Prüfer, Kirchhoff"
    },
    "summary": {
      "vi": "Công thức Cayley, mã Prüfer, định lý ma trận cây Kirchhoff.",
      "en": "Cayley formula, Prüfer code, Kirchhoff matrix-tree theorem."
    },
    "body": "## Công thức Cayley\nSố cây khung có nhãn trên $n$ đỉnh là $n^{n-2}$.\n\n## Mã Prüfer\nSong ánh giữa cây có nhãn $n$ đỉnh và dãy độ dài $n - 2$ gồm các số trong $\\{1, \\ldots, n\\}$:\n1. Lặp $n - 2$ lần: xoá lá có nhãn nhỏ nhất, ghi lại đỉnh kề của nó.\n2. Dãy thu được là mã Prüfer.\n\nTính chất: đỉnh $v$ xuất hiện đúng $\\deg(v) - 1$ lần trong mã. Hệ quả: số cây có bậc $d_1, \\ldots, d_n$ cho trước là\n$$\\frac{(n-2)!}{(d_1 - 1)! \\cdots (d_n - 1)!}.$$\n\n## Định lý ma trận cây (Kirchhoff)\nCho đồ thị $G$, ma trận Laplace $L = D - A$ ($D$ ma trận bậc, $A$ ma trận kề). Số cây khung của $G$ bằng định thức của $L$ khi xoá một hàng và một cột bất kỳ cùng chỉ số.\n\nVí dụ $K_n$: $L$ có trị riêng $0$ và $n$ (bội $n-1$), nên số cây khung $= \\frac{1}{n} n^{n-1} = n^{n-2}$, khớp Cayley.\n\n## Ứng dụng\n- Số rừng có $k$ cây chứa $k$ đỉnh cho trước làm gốc: $k\\, n^{n-k-1}$.\n- Số cây khung của đồ thị hai phía đầy đủ $K_{m,n}$: $m^{n-1} n^{m-1}$."
  },
  {
    "id": "m-extremal-combinatorics",
    "subject": "math",
    "group": "combinatorics",
    "level": 3,
    "title": {
      "vi": "Tổ hợp cực trị: Dilworth, Erdős–Szekeres, Sperner",
      "en": "Extremal combinatorics: Dilworth, Erdős–Szekeres, Sperner"
    },
    "summary": {
      "vi": "Định lý Dilworth và Mirsky, Erdős–Szekeres, Sperner, Erdős–Ko–Rado.",
      "en": "Dilworth and Mirsky, Erdős–Szekeres, Sperner, Erdős–Ko–Rado."
    },
    "body": "## Tập sắp thứ tự bộ phận\nXích là tập các phần tử so sánh được đôi một, đối xích là tập các phần tử đôi một không so sánh được.\n\n**Định lý Dilworth.** Số xích ít nhất cần để phủ tập bằng kích thước đối xích lớn nhất.\n**Định lý Mirsky (đối ngẫu).** Số đối xích ít nhất để phủ bằng độ dài xích dài nhất.\n\nỨng dụng tin học: số dãy con không giảm ít nhất để phủ một dãy bằng độ dài dãy con giảm dài nhất (bài \"bắn tên lửa\").\n\n## Định lý Erdős–Szekeres\nMọi dãy gồm $rs + 1$ số thực phân biệt đều có dãy con tăng độ dài $r + 1$ hoặc dãy con giảm độ dài $s + 1$.\n\nChứng minh: gán mỗi phần tử cặp $(a_i, b_i)$ là độ dài dãy tăng và dãy giảm dài nhất kết thúc tại nó. Các cặp đôi một khác nhau, nếu $a_i \\le r$ và $b_i \\le s$ thì chỉ có $rs$ cặp, mâu thuẫn theo Dirichlet.\n\n## Định lý Sperner\nHọ các tập con của $\\{1, \\ldots, n\\}$ mà không tập nào chứa tập khác có tối đa $\\dbinom{n}{\\lfloor n/2 \\rfloor}$ tập. Chứng minh bằng bất đẳng thức LYM:\n$$\\sum_{A \\in \\mathcal F}\\frac{1}{\\binom{n}{|A|}} \\le 1.$$\n\n## Định lý Erdős–Ko–Rado\nVới $n \\ge 2k$, họ các tập con $k$ phần tử giao nhau đôi một có tối đa $\\dbinom{n-1}{k-1}$ tập (đạt khi mọi tập cùng chứa một phần tử cố định)."
  },
  {
    "id": "m-polynomial-roots",
    "subject": "math",
    "group": "algebra",
    "level": 2,
    "title": {
      "vi": "Đa thức: nghiệm, khả quy, Eisenstein",
      "en": "Polynomials: roots, irreducibility, Eisenstein"
    },
    "summary": {
      "vi": "Định lý cơ bản của đại số, nghiệm hữu tỉ, tiêu chuẩn Eisenstein, đa thức bất khả quy.",
      "en": "Fundamental theorem of algebra, rational roots, Eisenstein criterion, irreducible polynomials."
    },
    "body": "## Định lý cơ bản của đại số\nMọi đa thức bậc $n \\ge 1$ hệ số phức có đúng $n$ nghiệm phức (kể cả bội). Đa thức hệ số thực có nghiệm phức thì có cả nghiệm liên hợp.\n\n## Định lý Bézout và chia đa thức\n$P(a)$ là số dư khi chia $P(x)$ cho $x - a$. Vậy $a$ là nghiệm khi và chỉ khi $(x - a) \\mid P(x)$.\nVới đa thức hệ số nguyên: $a - b \\mid P(a) - P(b)$ với mọi số nguyên $a, b$.\n\n## Nghiệm hữu tỉ\nNếu $\\frac{p}{q}$ tối giản là nghiệm của $a_n x^n + \\cdots + a_0$ hệ số nguyên thì $p \\mid a_0$ và $q \\mid a_n$.\nVí dụ: $2x^3 - 3x^2 - 3x + 2$ có nghiệm hữu tỉ trong $\\{\\pm 1, \\pm 2, \\pm \\frac12\\}$; thử được $x = 2, -1, \\frac12$.\n\n## Đa thức bất khả quy\nĐa thức hệ số nguyên là bất khả quy trên $\\mathbb Q$ nếu không viết được thành tích hai đa thức bậc nhỏ hơn.\n- **Bổ đề Gauss**: bất khả quy trên $\\mathbb Z$ (và nguyên bản) thì bất khả quy trên $\\mathbb Q$.\n- **Tiêu chuẩn Eisenstein**: nếu có số nguyên tố $p$ chia hết $a_0, \\ldots, a_{n-1}$, không chia hết $a_n$, và $p^2 \\nmid a_0$ thì đa thức bất khả quy.\n- Ví dụ: $x^4 + 10x + 5$ bất khả quy (chọn $p = 5$). Đa thức chia đường tròn $x^{p-1} + \\cdots + x + 1$ bất khả quy: thay $x \\to x + 1$ rồi dùng Eisenstein.\n\n## Rút gọn modulo p\nNếu $P$ bất khả quy modulo $p$ (và $p \\nmid a_n$) thì $P$ bất khả quy trên $\\mathbb Q$."
  },
  {
    "id": "m-chebyshev-roots-unity",
    "subject": "math",
    "group": "algebra",
    "level": 3,
    "title": {
      "vi": "Đa thức Chebyshev và căn của đơn vị",
      "en": "Chebyshev polynomials and roots of unity"
    },
    "summary": {
      "vi": "Đa thức Chebyshev, căn bậc n của đơn vị, bộ lọc căn đơn vị (roots of unity filter).",
      "en": "Chebyshev polynomials, n-th roots of unity, roots of unity filter."
    },
    "body": "## Đa thức Chebyshev\n$T_n(\\cos\\theta) = \\cos(n\\theta)$. Ta có $T_0 = 1$, $T_1 = x$, $T_{n+1} = 2x T_n - T_{n-1}$.\n- $T_2 = 2x^2 - 1$, $T_3 = 4x^3 - 3x$.\n- Hệ số cao nhất của $T_n$ là $2^{n-1}$.\n- **Tính cực trị**: trong các đa thức monic bậc $n$, $\\frac{T_n}{2^{n-1}}$ có $\\max_{[-1,1]}|P|$ nhỏ nhất, bằng $\\frac{1}{2^{n-1}}$.\n\n## Căn bậc n của đơn vị\nCác nghiệm của $z^n = 1$ là $\\omega^k$ với $\\omega = e^{2\\pi i/n}$, $k = 0, \\ldots, n-1$. Chúng là đỉnh của $n$-giác đều nội tiếp đường tròn đơn vị.\n- $1 + \\omega + \\cdots + \\omega^{n-1} = 0$ (khi $n > 1$).\n- $\\prod_{k=1}^{n-1}(x - \\omega^k) = 1 + x + \\cdots + x^{n-1}$, suy ra $\\prod_{k=1}^{n-1}|1 - \\omega^k| = n$.\n\n## Bộ lọc căn đơn vị\nVới $f(x) = \\sum a_k x^k$:\n$$\\sum_{k \\equiv 0 \\pmod n} a_k = \\frac{1}{n}\\sum_{j=0}^{n-1} f(\\omega^j).$$\n\n**Ví dụ.** $\\displaystyle\\sum_{k} \\binom{n}{3k} = \\frac{2^n + (1+\\omega)^n + (1 + \\omega^2)^n}{3} = \\frac{2^n + 2\\cos(n\\pi/3)}{3}$.\n\n## Ứng dụng\n- Tính $\\cos\\frac{\\pi}{7}\\cos\\frac{2\\pi}{7}\\cos\\frac{3\\pi}{7} = \\frac18$.\n- Đếm tập con có tổng chia hết cho $n$."
  },
  {
    "id": "m-karamata-uvw",
    "subject": "math",
    "group": "inequality",
    "level": 3,
    "title": {
      "vi": "Karamata, tiếp tuyến và phương pháp uvw",
      "en": "Karamata, tangent line trick and uvw"
    },
    "summary": {
      "vi": "Bất đẳng thức Karamata (trội), kỹ thuật tiếp tuyến, phương pháp uvw và dồn biến.",
      "en": "Karamata majorization, tangent line trick, uvw method and mixing variables."
    },
    "body": "## Bộ trội (majorization)\nDãy giảm $(a_i)$ **trội** $(b_i)$, viết $a \\succ b$, nếu $a_1 + \\cdots + a_k \\ge b_1 + \\cdots + b_k$ với mọi $k$ và tổng toàn bộ bằng nhau. Ví dụ $(3, 0, 0) \\succ (2, 1, 0) \\succ (1, 1, 1)$.\n\n## Bất đẳng thức Karamata\nNếu $f$ lồi và $a \\succ b$ thì $\\sum f(a_i) \\ge \\sum f(b_i)$. Jensen là trường hợp riêng với $b$ là dãy hằng.\n\n## Kỹ thuật tiếp tuyến\nĐể chứng minh $\\sum f(x_i) \\ge n f(\\bar x)$ khi $\\sum x_i$ cố định nhưng $f$ không lồi trên cả miền: tìm $f(x) \\ge f(m) + f'(m)(x - m)$ trên miền cần xét ($m$ là điểm đẳng thức), rồi cộng lại.\n\n**Ví dụ.** $a + b + c = 3$, $a, b, c > 0$, chứng minh $\\sum \\frac{a}{a^2+1} \\le \\frac32$. Tiếp tuyến tại $a = 1$ cho $\\frac{a}{a^2 + 1} \\le \\frac{a + 1}{4}$, tương đương $(a - 1)^2 (a + 1) \\ge 0$.\n\n## Phương pháp uvw\nVới ba biến không âm, đặt $3u = a + b + c$, $3v^2 = ab + bc + ca$, $w^3 = abc$. Nếu bất đẳng thức là tuyến tính theo $w^3$ khi cố định $u, v$, thì chỉ cần kiểm tra hai trường hợp biên: **hai biến bằng nhau** hoặc **một biến bằng 0**.\n\n## Dồn biến\nChứng minh $f(a, b, c) \\ge f\\left(\\frac{a+b}{2}, \\frac{a+b}{2}, c\\right)$, rồi quy về một biến. Hay dùng cùng điều kiện \"chọn $c = \\min$\"."
  },
  {
    "id": "m-classic-inequalities-3",
    "subject": "math",
    "group": "inequality",
    "level": 2,
    "title": {
      "vi": "Bernoulli, Nesbitt, Engel (Cauchy dạng Engel)",
      "en": "Bernoulli, Nesbitt, Engel form"
    },
    "summary": {
      "vi": "Các bất đẳng thức kinh điển hay dùng: Bernoulli, Nesbitt, Cauchy–Schwarz dạng Engel, Chebyshev, sắp xếp lại.",
      "en": "Common classic inequalities: Bernoulli, Nesbitt, Engel form, Chebyshev, rearrangement."
    },
    "body": "## Bernoulli\nVới $x \\ge -1$ và $r \\ge 1$: $(1 + x)^r \\ge 1 + rx$. Với $0 \\le r \\le 1$ thì đổi chiều.\n\n## Cauchy–Schwarz dạng Engel (Titu)\n$$\\frac{a_1^2}{b_1} + \\frac{a_2^2}{b_2} + \\cdots + \\frac{a_n^2}{b_n} \\ge \\frac{(a_1 + \\cdots + a_n)^2}{b_1 + \\cdots + b_n}, \\quad b_i > 0.$$\n\n## Nesbitt\nVới $a, b, c > 0$: $\\dfrac{a}{b + c} + \\dfrac{b}{c + a} + \\dfrac{c}{a + b} \\ge \\dfrac32$.\n\nChứng minh bằng Engel: $\\sum \\frac{a}{b+c} = \\sum \\frac{a^2}{ab + ac} \\ge \\frac{(a+b+c)^2}{2(ab+bc+ca)} \\ge \\frac32$.\n\n## Bất đẳng thức sắp xếp lại\nVới hai dãy cùng tăng $a_1 \\le \\cdots \\le a_n$, $b_1 \\le \\cdots \\le b_n$ và hoán vị $\\sigma$:\n$$\\sum a_i b_{n+1-i} \\le \\sum a_i b_{\\sigma(i)} \\le \\sum a_i b_i.$$\n\n## Chebyshev\nHai dãy cùng chiều: $n \\sum a_i b_i \\ge \\left(\\sum a_i\\right)\\left(\\sum b_i\\right)$.\n\n## Schur bậc 1\n$a, b, c \\ge 0$: $a(a-b)(a-c) + b(b-a)(b-c) + c(c-a)(c-b) \\ge 0$."
  },
  {
    "id": "m-arith-geo-sequences",
    "subject": "math",
    "group": "sequence",
    "level": 1,
    "title": {
      "vi": "Cấp số cộng, cấp số nhân",
      "en": "Arithmetic and geometric sequences"
    },
    "summary": {
      "vi": "Công thức số hạng tổng quát, tổng n số hạng, cấp số nhân lùi vô hạn, bài toán lãi suất.",
      "en": "General term, partial sums, infinite geometric series, interest problems."
    },
    "body": "## Cấp số cộng\n$u_{n+1} = u_n + d$. Số hạng tổng quát $u_n = u_1 + (n-1)d$.\nTổng $n$ số hạng đầu: $S_n = \\dfrac{n(u_1 + u_n)}{2} = \\dfrac{n\\left(2u_1 + (n-1)d\\right)}{2}$.\nBa số $a, b, c$ lập cấp số cộng khi $a + c = 2b$.\n\n## Cấp số nhân\n$u_{n+1} = q\\, u_n$. Số hạng tổng quát $u_n = u_1 q^{n-1}$.\nTổng: $S_n = u_1 \\dfrac{1 - q^n}{1 - q}$ ($q \\ne 1$). Ba số dương $a, b, c$ lập cấp số nhân khi $b^2 = ac$.\n\n## Cấp số nhân lùi vô hạn\nKhi $|q| < 1$: $S = u_1 + u_1 q + u_1 q^2 + \\cdots = \\dfrac{u_1}{1 - q}$.\nVí dụ: $0{,}333\\ldots = \\frac{3}{10} \\cdot \\frac{1}{1 - 1/10} = \\frac13$.\n\n## Ứng dụng: lãi kép\nGửi $A$ đồng, lãi $r$ mỗi kỳ, sau $n$ kỳ có $A(1 + r)^n$.\nGửi đều đặn $a$ đồng đầu mỗi kỳ: sau $n$ kỳ có $a(1+r)\\dfrac{(1+r)^n - 1}{r}$.\n\n| | Cấp số cộng | Cấp số nhân |\n|---|---|---|\n| Quan hệ | $u_{n+1} - u_n = d$ | $u_{n+1}/u_n = q$ |\n| Số hạng | $u_1 + (n-1)d$ | $u_1 q^{n-1}$ |\n| Tổng | $\\frac{n(u_1 + u_n)}{2}$ | $u_1\\frac{1-q^n}{1-q}$ |"
  },
  {
    "id": "m-fibonacci",
    "subject": "math",
    "group": "sequence",
    "level": 2,
    "title": {
      "vi": "Dãy Fibonacci và tính chất",
      "en": "Fibonacci numbers and identities"
    },
    "summary": {
      "vi": "Công thức Binet, các đẳng thức Cassini, gcd, Zeckendorf, chu kỳ Pisano.",
      "en": "Binet formula, Cassini, gcd identity, Zeckendorf, Pisano period."
    },
    "body": "## Định nghĩa\n$F_0 = 0$, $F_1 = 1$, $F_{n+1} = F_n + F_{n-1}$: $0, 1, 1, 2, 3, 5, 8, 13, 21, \\ldots$\n\n## Công thức Binet\n$$F_n = \\frac{\\varphi^n - \\psi^n}{\\sqrt 5}, \\quad \\varphi = \\frac{1 + \\sqrt 5}{2}, \\ \\psi = \\frac{1 - \\sqrt 5}{2}.$$\nVì $|\\psi| < 1$ nên $F_n$ là số nguyên gần nhất với $\\frac{\\varphi^n}{\\sqrt 5}$.\n\n## Các đẳng thức\n- $F_1 + F_2 + \\cdots + F_n = F_{n+2} - 1$.\n- $F_1^2 + \\cdots + F_n^2 = F_n F_{n+1}$.\n- **Cassini**: $F_{n-1}F_{n+1} - F_n^2 = (-1)^n$.\n- $F_{m+n} = F_m F_{n+1} + F_{m-1}F_n$, suy ra $F_{2n} = F_n(2F_{n+1} - F_n)$ (nhân đôi nhanh, $O(\\log n)$).\n- **gcd**: $\\gcd(F_m, F_n) = F_{\\gcd(m, n)}$.\n\n## Dạng ma trận\n$$\\begin{pmatrix} F_{n+1} & F_n \\\\ F_n & F_{n-1} \\end{pmatrix} = \\begin{pmatrix} 1 & 1 \\\\ 1 & 0 \\end{pmatrix}^n.$$\nLấy định thức hai vế ra ngay Cassini.\n\n## Định lý Zeckendorf\nMỗi số nguyên dương viết duy nhất thành tổng các số Fibonacci **không liên tiếp**. Thuật toán tham lam: lấy số Fibonacci lớn nhất không vượt quá $n$.\n\n## Chu kỳ Pisano\nDãy $F_n \\bmod m$ tuần hoàn, chu kỳ $\\pi(m) \\le 6m$. Ví dụ $\\pi(10) = 60$: chữ số tận cùng lặp lại sau 60 số."
  },
  {
    "id": "m-nonlinear-recurrence",
    "subject": "math",
    "group": "sequence",
    "level": 3,
    "title": {
      "vi": "Dãy truy hồi phi tuyến và dãy số trong thi HSG",
      "en": "Nonlinear recurrences in olympiads"
    },
    "summary": {
      "vi": "Dãy dạng xₙ₊₁ = f(xₙ), điểm bất động, dãy đơn điệu bị chặn, đổi biến lượng giác, dãy nguyên.",
      "en": "Recurrences x_{n+1} = f(x_n), fixed points, monotone bounded sequences, trigonometric substitution, integer sequences."
    },
    "body": "## Dãy dạng $x_{n+1} = f(x_n)$\n1. Tìm điểm bất động $L = f(L)$: nếu dãy hội tụ thì giới hạn là một điểm bất động (khi $f$ liên tục).\n2. Chứng minh hội tụ bằng một trong các cách:\n   - **Đơn điệu và bị chặn** thì hội tụ.\n   - **Co**: $|f(x) - f(y)| \\le q|x - y|$ với $q < 1$ thì $|x_n - L| \\le q^n|x_0 - L|$.\n   - Nếu $f$ giảm: xét hai dãy con chẵn, lẻ (chúng đơn điệu ngược chiều nhau).\n\n**Ví dụ.** $x_1 = 1$, $x_{n+1} = \\sqrt{2 + x_n}$. Dãy tăng, bị chặn bởi 2, hội tụ về nghiệm $L = \\sqrt{2 + L}$, tức $L = 2$.\n\n## Đổi biến lượng giác\n- $x_{n+1} = 2x_n^2 - 1$: đặt $x_n = \\cos\\theta_n$ thì $\\theta_{n+1} = 2\\theta_n$, nên $x_n = \\cos(2^{n-1}\\theta_1)$.\n- $x_{n+1} = \\frac{x_n + a}{1 - a x_n}$: đặt $x_n = \\tan\\theta_n$, $a = \\tan\\alpha$, được $\\theta_{n+1} = \\theta_n + \\alpha$.\n- $x_{n+1} = \\sqrt{\\frac{1 + x_n}{2}}$: đặt $x_n = \\cos\\theta_n$, được $\\theta_{n+1} = \\theta_n/2$.\n\n## Dãy phân tuyến tính\n$x_{n+1} = \\frac{a x_n + b}{c x_n + d}$ ứng với ma trận $\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$; lũy thừa ma trận cho công thức tổng quát.\n\n## Dãy nguyên\nBài \"chứng minh mọi số hạng đều nguyên\" thường làm bằng cách tìm truy hồi tuyến tính ẩn. Ví dụ $a_{n+1} = \\frac{a_n^2 + 2}{a_{n-1}}$, $a_1 = a_2 = 1$: kiểm tra $a_{n+1} + a_{n-1} = k a_n$ với $k$ hằng số ($k = 4$), nên mọi số hạng nguyên.\n\n## Tốc độ tăng\nVới $x_{n+1} = x_n + \\frac{1}{x_n}$: $x_{n+1}^2 = x_n^2 + 2 + \\frac{1}{x_n^2}$, nên $x_n \\sim \\sqrt{2n}$."
  },
  {
    "id": "m-area-method",
    "subject": "math",
    "group": "geometry",
    "level": 2,
    "title": {
      "vi": "Phương pháp diện tích và tỉ số",
      "en": "Area method and ratios"
    },
    "summary": {
      "vi": "Tỉ số diện tích, định lý Routh, đường trung tuyến, tọa độ tỉ cự (barycentric).",
      "en": "Area ratios, Routh theorem, cevians, barycentric coordinates."
    },
    "body": "## Tỉ số diện tích\n- Hai tam giác **chung đường cao** thì tỉ số diện tích bằng tỉ số đáy.\n- Hai tam giác **chung đáy** thì tỉ số diện tích bằng tỉ số đường cao.\n- $S = \\frac12 ab\\sin C$: hai tam giác có chung một góc thì $\\dfrac{S_{AB'C'}}{S_{ABC}} = \\dfrac{AB' \\cdot AC'}{AB \\cdot AC}$.\n\n## Bổ đề con bướm diện tích\nHai đường thẳng $AD$ và $BC$ cắt nhau tại $O$ thì $\\dfrac{AO}{OD} = \\dfrac{S_{ABC}}{S_{DBC}}$.\n\nBổ đề này chứng minh nhanh định lý Ceva: $\\dfrac{BD}{DC}\\cdot\\dfrac{CE}{EA}\\cdot\\dfrac{AF}{FB} = \\dfrac{S_{ABO}}{S_{ACO}}\\cdot\\dfrac{S_{BCO}}{S_{BAO}}\\cdot\\dfrac{S_{CAO}}{S_{CBO}} = 1$.\n\n## Định lý Routh\nTrên các cạnh $BC, CA, AB$ lấy $D, E, F$ với $\\frac{BD}{DC} = x$, $\\frac{CE}{EA} = y$, $\\frac{AF}{FB} = z$. Ba đường $AD, BE, CF$ tạo tam giác ở giữa có diện tích\n$$\\frac{(xyz - 1)^2}{(xy + y + 1)(yz + z + 1)(zx + x + 1)} S_{ABC}.$$\nVới $x = y = z = 2$: tam giác giữa có diện tích $\\frac17 S_{ABC}$.\n\n## Tọa độ tỉ cự\nMỗi điểm $P$ viết $P = \\frac{u A + v B + w C}{u + v + w}$ với $(u : v : w) = (S_{PBC} : S_{PCA} : S_{PAB})$ (có dấu).\n| Điểm | Tọa độ |\n|---|---|\n| Trọng tâm $G$ | $(1 : 1 : 1)$ |\n| Tâm nội tiếp $I$ | $(a : b : c)$ |\n| Trực tâm $H$ | $(\\tan A : \\tan B : \\tan C)$ |\n| Tâm ngoại tiếp $O$ | $(\\sin 2A : \\sin 2B : \\sin 2C)$ |"
  },
  {
    "id": "m-complex-geometry",
    "subject": "math",
    "group": "geometry",
    "level": 3,
    "title": {
      "vi": "Số phức trong hình học",
      "en": "Complex numbers in geometry"
    },
    "summary": {
      "vi": "Biểu diễn điểm bằng số phức, phép quay, điều kiện thẳng hàng, đồng viên, tam giác trên đường tròn đơn vị.",
      "en": "Points as complex numbers, rotations, collinearity, concyclicity, triangles on the unit circle."
    },
    "body": "## Các công thức cơ bản\n| Đối tượng | Công thức |\n|---|---|\n| Trung điểm $AB$ | $\\frac{a + b}{2}$ |\n| Trọng tâm | $\\frac{a + b + c}{3}$ |\n| Quay $B$ quanh $A$ góc $\\theta$ | $a + (b - a)e^{i\\theta}$ |\n| $A, B, C$ thẳng hàng | $\\frac{c - a}{b - a} \\in \\mathbb R$ |\n| $AB \\perp CD$ | $\\frac{b - a}{d - c}$ thuần ảo |\n| Góc $\\angle(AB, AC)$ | $\\arg\\frac{c - a}{b - a}$ |\n\n## Bốn điểm đồng viên\n$A, B, C, D$ cùng nằm trên một đường tròn (hoặc đường thẳng) khi tỉ số kép\n$$\\frac{(c - a)(d - b)}{(c - b)(d - a)} \\in \\mathbb R.$$\n\n## Tam giác nội tiếp đường tròn đơn vị\nĐặt đường tròn ngoại tiếp là đường tròn đơn vị, $|a| = |b| = |c| = 1$, khi đó $\\bar a = 1/a$.\n- Trực tâm: $h = a + b + c$ (đường thẳng Euler hiện ra ngay: $o = 0$, $g = h/3$).\n- Chân đường cao từ $A$: $\\frac12\\left(a + b + c - \\frac{bc}{a}\\right)$.\n- Tâm đường tròn chín điểm: $\\frac{a + b + c}{2}$.\n- Hình chiếu của $p$ lên dây $AB$: $\\frac12\\left(a + b + p - ab\\bar p\\right)$.\n\n## Ví dụ: định lý Napoleon\nDựng ra ngoài ba tam giác đều trên ba cạnh của tam giác $ABC$, gọi tâm của chúng là $p, q, r$. Tam giác $pqr$ đều (cùng hướng) khi và chỉ khi $p + \\omega q + \\omega^2 r = 0$ với $\\omega = e^{2\\pi i/3}$. Viết $p, q, r$ theo $a, b, c$ bằng phép quay $60^\\circ$ rồi thay vào, đẳng thức đúng với mọi $a, b, c$."
  },
  {
    "id": "m-solid-geometry",
    "subject": "math",
    "group": "geometry",
    "level": 2,
    "title": {
      "vi": "Hình học không gian",
      "en": "Solid geometry"
    },
    "summary": {
      "vi": "Quan hệ song song, vuông góc, góc và khoảng cách, thể tích khối đa diện, khối tròn xoay.",
      "en": "Parallel and perpendicular relations, angles and distances, volumes of polyhedra and solids of revolution."
    },
    "body": "## Quan hệ vuông góc\n- Đường thẳng vuông góc mặt phẳng khi nó vuông góc với **hai đường cắt nhau** trong mặt phẳng.\n- **Định lý ba đường vuông góc**: $a$ nằm trong $(P)$, $AH \\perp (P)$. Khi đó $a \\perp AM$ khi và chỉ khi $a \\perp HM$.\n\n## Góc và khoảng cách\n- Góc giữa đường thẳng và mặt phẳng = góc giữa đường thẳng và hình chiếu của nó.\n- Góc giữa hai mặt phẳng = góc giữa hai đường thẳng lần lượt vuông góc giao tuyến tại một điểm.\n- Khoảng cách giữa hai đường chéo nhau = độ dài đoạn vuông góc chung, hoặc dùng $d = \\dfrac{3V}{S}$.\n\n## Thể tích\n| Khối | Thể tích |\n|---|---|\n| Lăng trụ | $V = S_{\\text{đáy}} \\cdot h$ |\n| Chóp | $V = \\frac13 S_{\\text{đáy}} \\cdot h$ |\n| Trụ | $V = \\pi r^2 h$ |\n| Nón | $V = \\frac13\\pi r^2 h$ |\n| Cầu | $V = \\frac43\\pi R^3$, $S = 4\\pi R^2$ |\n\n**Tỉ số thể tích** (tứ diện): lấy $A', B', C'$ trên $SA, SB, SC$ thì $\\dfrac{V_{SA'B'C'}}{V_{SABC}} = \\dfrac{SA'}{SA}\\cdot\\dfrac{SB'}{SB}\\cdot\\dfrac{SC'}{SC}$.\n\n## Tọa độ trong không gian\n- Tích có hướng $\\vec u \\times \\vec v$ vuông góc với cả hai, có độ dài bằng diện tích hình bình hành.\n- Thể tích tứ diện $ABCD = \\frac16\\left|(\\vec{AB} \\times \\vec{AC}) \\cdot \\vec{AD}\\right|$.\n- Khoảng cách từ $M$ tới mặt phẳng $ax + by + cz + d = 0$: $\\dfrac{|ax_M + by_M + cz_M + d|}{\\sqrt{a^2 + b^2 + c^2}}$.\n\n## Công thức Euler cho đa diện lồi\n$V - E + F = 2$ (đỉnh, cạnh, mặt). Chỉ có 5 khối đa diện đều."
  },
  {
    "id": "m-conics",
    "subject": "math",
    "group": "geometry",
    "level": 2,
    "title": {
      "vi": "Đường conic: elip, hypebol, parabol",
      "en": "Conic sections: ellipse, hyperbola, parabola"
    },
    "summary": {
      "vi": "Phương trình chính tắc, tiêu điểm, tâm sai, đường chuẩn, tiếp tuyến và tính chất phản xạ.",
      "en": "Standard equations, foci, eccentricity, directrix, tangents and reflection property."
    },
    "body": "## Ba đường conic\n| | Elip | Hypebol | Parabol |\n|---|---|---|---|\n| Định nghĩa | $MF_1 + MF_2 = 2a$ | $\\lvert MF_1 - MF_2\\rvert = 2a$ | $MF = d(M, \\Delta)$ |\n| Phương trình | $\\frac{x^2}{a^2} + \\frac{y^2}{b^2} = 1$ | $\\frac{x^2}{a^2} - \\frac{y^2}{b^2} = 1$ | $y^2 = 2px$ |\n| Liên hệ | $c^2 = a^2 - b^2$ | $c^2 = a^2 + b^2$ | Tiêu điểm $(\\frac p2, 0)$ |\n| Tâm sai | $e = \\frac{c}{a} < 1$ | $e = \\frac ca > 1$ | $e = 1$ |\n\n## Định nghĩa thống nhất\nConic là tập điểm $M$ có $\\dfrac{MF}{d(M, \\Delta)} = e$ không đổi ($F$ tiêu điểm, $\\Delta$ đường chuẩn). Đường chuẩn của elip, hypebol: $x = \\pm\\frac{a}{e}$.\n\n## Tiếp tuyến\nTiếp tuyến tại $M(x_0, y_0)$:\n- Elip: $\\frac{x_0 x}{a^2} + \\frac{y_0 y}{b^2} = 1$.\n- Hypebol: $\\frac{x_0 x}{a^2} - \\frac{y_0 y}{b^2} = 1$.\n- Parabol: $y_0 y = p(x + x_0)$.\n\nHypebol có hai tiệm cận $y = \\pm\\frac ba x$.\n\n## Tính chất quang học\n- Tia sáng từ một tiêu điểm của elip phản xạ đi qua tiêu điểm còn lại.\n- Tia sáng song song trục của parabol phản xạ đi qua tiêu điểm (chảo ăng-ten, đèn pha).\n\n## Trong vật lý\nQuỹ đạo của vật chuyển động dưới lực hấp dẫn là một conic: elip (hành tinh), parabol hoặc hypebol (sao chổi bay qua một lần). Định luật Kepler I."
  },
  {
    "id": "m-pick-lattice",
    "subject": "math",
    "group": "geometry",
    "level": 2,
    "title": {
      "vi": "Điểm nguyên, định lý Pick và hình học tổ hợp",
      "en": "Lattice points, Pick theorem and combinatorial geometry"
    },
    "summary": {
      "vi": "Định lý Pick, đếm điểm nguyên trên đoạn thẳng, định lý Minkowski, Helly, bao lồi và Happy Ending.",
      "en": "Pick theorem, lattice points on segments, Minkowski, Helly, convex hull and Happy Ending."
    },
    "body": "## Định lý Pick\nĐa giác đơn có đỉnh nguyên, $I$ điểm nguyên bên trong và $B$ điểm nguyên trên biên:\n$$S = I + \\frac{B}{2} - 1.$$\nSố điểm nguyên trên đoạn từ $(x_1, y_1)$ đến $(x_2, y_2)$ (kể cả hai đầu) là $\\gcd(|x_2 - x_1|, |y_2 - y_1|) + 1$.\n\n**Ứng dụng.** Tam giác đỉnh nguyên không chứa điểm nguyên nào khác (trong và trên cạnh) có diện tích $\\frac12$.\n\n## Định lý Minkowski\nTập lồi, đối xứng qua gốc trong mặt phẳng có diện tích lớn hơn 4 thì chứa một điểm nguyên khác gốc.\n\n## Định lý Helly\nHọ hữu hạn các tập lồi trong mặt phẳng, nếu **mọi ba tập** đều có điểm chung thì cả họ có điểm chung. Trong $\\mathbb R^d$ thay \"ba\" bằng \"$d + 1$\".\n\n## Bài toán Happy Ending (Erdős–Szekeres hình học)\nTrong 5 điểm ở vị trí tổng quát (không ba điểm thẳng hàng) luôn có 4 điểm tạo tứ giác lồi. Tổng quát: $2^{n-2} + 1$ điểm được giả thuyết là đủ để có $n$-giác lồi.\n\n## Tô màu và Dirichlet trong hình học\n- Tô các điểm mặt phẳng bằng 2 màu luôn có hai điểm cùng màu cách nhau 1 (xét tam giác đều cạnh 1).\n- Chia hình vuông cạnh 1 thành 4 ô: 5 điểm bất kỳ luôn có hai điểm cách nhau không quá $\\frac{\\sqrt 2}{2}$."
  },
  {
    "id": "m-lhopital-asymptotic",
    "subject": "math",
    "group": "analysis",
    "level": 2,
    "title": {
      "vi": "Quy tắc L'Hôpital và so sánh tiệm cận",
      "en": "L'Hôpital rule and asymptotics"
    },
    "summary": {
      "vi": "Các dạng vô định, quy tắc L'Hôpital, vô cùng bé tương đương, ký hiệu O và o, xếp hạng tốc độ tăng.",
      "en": "Indeterminate forms, L'Hôpital rule, equivalent infinitesimals, big-O notation, growth rates."
    },
    "body": "## Các dạng vô định\n$\\frac00$, $\\frac\\infty\\infty$, $0 \\cdot \\infty$, $\\infty - \\infty$, $1^\\infty$, $0^0$, $\\infty^0$. Ba dạng mũ đưa về dạng tích bằng cách lấy logarit.\n\n## Quy tắc L'Hôpital\nNếu $\\lim f = \\lim g = 0$ (hoặc cùng $\\pm\\infty$) và $\\lim \\frac{f'}{g'}$ tồn tại thì\n$$\\lim \\frac{f(x)}{g(x)} = \\lim \\frac{f'(x)}{g'(x)}.$$\n**Ví dụ.** $\\lim_{x \\to 0}\\frac{x - \\sin x}{x^3} = \\lim \\frac{1 - \\cos x}{3x^2} = \\lim\\frac{\\sin x}{6x} = \\frac16$.\n\n## Vô cùng bé tương đương (khi $x \\to 0$)\n| | |\n|---|---|\n| $\\sin x \\sim x$ | $\\tan x \\sim x$ |\n| $1 - \\cos x \\sim \\frac{x^2}{2}$ | $\\ln(1 + x) \\sim x$ |\n| $e^x - 1 \\sim x$ | $(1 + x)^\\alpha - 1 \\sim \\alpha x$ |\nChỉ được thay tương đương trong **tích và thương**, không thay trong tổng hiệu.\n\n## Giới hạn dạng $1^\\infty$\n$\\lim (1 + u)^{v} = e^{\\lim uv}$ khi $u \\to 0$, $v \\to \\infty$. Ví dụ $\\lim_{n\\to\\infty}\\left(1 + \\frac{2}{n}\\right)^n = e^2$.\n\n## Ký hiệu O lớn và thang tốc độ\n$f = O(g)$ nếu $|f| \\le C|g|$ khi $x$ đủ lớn; $f = o(g)$ nếu $f/g \\to 0$.\nKhi $n \\to \\infty$:\n$$\\log n \\ll n^{\\varepsilon} \\ll n \\ll n\\log n \\ll n^2 \\ll 2^n \\ll n! \\ll n^n.$$\nXấp xỉ Stirling: $n! \\sim \\sqrt{2\\pi n}\\left(\\frac ne\\right)^n$. Tổng điều hoà $H_n = \\ln n + \\gamma + o(1)$."
  },
  {
    "id": "m-multivariable",
    "subject": "math",
    "group": "analysis",
    "level": 3,
    "title": {
      "vi": "Hàm nhiều biến và nhân tử Lagrange",
      "en": "Multivariable calculus and Lagrange multipliers"
    },
    "summary": {
      "vi": "Đạo hàm riêng, gradient, cực trị hàm hai biến, nhân tử Lagrange, tích phân bội.",
      "en": "Partial derivatives, gradient, extrema of two-variable functions, Lagrange multipliers, multiple integrals."
    },
    "body": "## Đạo hàm riêng và gradient\n$f_x = \\frac{\\partial f}{\\partial x}$ là đạo hàm theo $x$ khi giữ $y$ cố định. Gradient $\\nabla f = (f_x, f_y)$ chỉ hướng tăng nhanh nhất, độ lớn là tốc độ tăng đó. Gradient vuông góc với đường mức $f = c$.\n\n## Cực trị hàm hai biến\nĐiểm dừng: $f_x = f_y = 0$. Xét $D = f_{xx}f_{yy} - f_{xy}^2$ tại điểm đó:\n| Điều kiện | Kết luận |\n|---|---|\n| $D > 0$, $f_{xx} > 0$ | Cực tiểu |\n| $D > 0$, $f_{xx} < 0$ | Cực đại |\n| $D < 0$ | Điểm yên ngựa |\n| $D = 0$ | Chưa kết luận |\n\n## Nhân tử Lagrange\nTìm cực trị $f(x, y)$ với ràng buộc $g(x, y) = 0$: tại điểm cực trị\n$$\\nabla f = \\lambda \\nabla g.$$\n**Ví dụ.** Cực đại $xy$ với $x + y = 10$: $(y, x) = \\lambda(1, 1)$ nên $x = y = 5$, $xy = 25$.\n\nTrong thi HSG, Lagrange giúp **đoán điểm đẳng thức** của bất đẳng thức có điều kiện, rồi chứng minh bằng phương pháp sơ cấp.\n\n## Tích phân bội\n$\\iint_D f\\,dA$: tính lặp $\\int\\left(\\int f\\,dy\\right)dx$ (định lý Fubini). Đổi sang toạ độ cực: $dA = r\\,dr\\,d\\theta$.\n**Ví dụ nổi tiếng:** $\\left(\\int_{-\\infty}^{\\infty} e^{-x^2}dx\\right)^2 = \\iint e^{-(x^2+y^2)}dA = \\int_0^{2\\pi}\\!\\!\\int_0^\\infty e^{-r^2} r\\,dr\\,d\\theta = \\pi$, nên $\\int e^{-x^2}dx = \\sqrt\\pi$."
  },
  {
    "id": "m-integral-applications",
    "subject": "math",
    "group": "analysis",
    "level": 2,
    "title": {
      "vi": "Ứng dụng tích phân",
      "en": "Applications of integrals"
    },
    "summary": {
      "vi": "Diện tích, thể tích tròn xoay, độ dài đường cong, giá trị trung bình, tổng Riemann và ứng dụng vật lý.",
      "en": "Areas, volumes of revolution, arc length, mean value, Riemann sums and physics applications."
    },
    "body": "## Diện tích\nDiện tích giữa $y = f(x)$ và $y = g(x)$ trên $[a, b]$: $S = \\int_a^b |f(x) - g(x)|\\,dx$.\n\n## Thể tích\n| Cách | Công thức |\n|---|---|\n| Cắt lát (biết diện tích thiết diện $S(x)$) | $V = \\int_a^b S(x)\\,dx$ |\n| Quay quanh $Ox$ | $V = \\pi\\int_a^b f(x)^2\\,dx$ |\n| Vỏ trụ (quay quanh $Oy$) | $V = 2\\pi\\int_a^b x f(x)\\,dx$ |\nVí dụ: quay nửa đường tròn $y = \\sqrt{R^2 - x^2}$ quanh $Ox$ được $V = \\pi\\int_{-R}^R (R^2 - x^2)dx = \\frac43\\pi R^3$.\n\n## Độ dài đường cong\n$L = \\int_a^b \\sqrt{1 + f'(x)^2}\\,dx$.\n\n## Giá trị trung bình\n$\\bar f = \\frac{1}{b - a}\\int_a^b f(x)\\,dx$. Định lý giá trị trung bình: có $c$ để $f(c) = \\bar f$ (khi $f$ liên tục).\n\n## Tổng Riemann\n$$\\lim_{n \\to \\infty}\\frac1n\\sum_{k=1}^{n} f\\!\\left(\\frac kn\\right) = \\int_0^1 f(x)\\,dx.$$\nVí dụ: $\\lim \\left(\\frac{1}{n+1} + \\cdots + \\frac{1}{2n}\\right) = \\int_0^1\\frac{dx}{1 + x} = \\ln 2$.\n\n## Ứng dụng vật lý\n- Quãng đường: $s = \\int v(t)\\,dt$.\n- Công của lực biến thiên: $A = \\int F(x)\\,dx$, ví dụ lò xo $A = \\frac12 k x^2$.\n- Khối tâm thanh có mật độ $\\rho(x)$: $\\bar x = \\frac{\\int x\\rho\\,dx}{\\int \\rho\\,dx}$."
  },
  {
    "id": "m-expectation",
    "subject": "math",
    "group": "combinatorics",
    "level": 2,
    "title": {
      "vi": "Kỳ vọng và tính tuyến tính của kỳ vọng",
      "en": "Expectation and linearity"
    },
    "summary": {
      "vi": "Biến ngẫu nhiên, kỳ vọng, phương sai, tính tuyến tính, biến chỉ thị, bài thu thập phiếu.",
      "en": "Random variables, expectation, variance, linearity, indicator variables, coupon collector."
    },
    "body": "## Kỳ vọng\n$E[X] = \\sum x\\,P(X = x)$. Ví dụ tung xúc xắc: $E = \\frac{1 + 2 + \\cdots + 6}{6} = 3{,}5$.\n\n## Tính tuyến tính\n$$E[X + Y] = E[X] + E[Y]$$\nđúng **kể cả khi $X, Y$ không độc lập**. Đây là công cụ mạnh nhất của chủ đề.\n\n## Biến chỉ thị\nViết $X = \\sum I_k$ với $I_k \\in \\{0, 1\\}$, thì $E[X] = \\sum P(A_k)$.\n**Ví dụ.** Hoán vị ngẫu nhiên $n$ phần tử có trung bình bao nhiêu điểm cố định? $I_k = [\\sigma(k) = k]$, $P = \\frac1n$, vậy $E = 1$.\n\n**Ví dụ.** Số cặp nghịch thế trung bình của hoán vị ngẫu nhiên: mỗi cặp $(i, j)$ nghịch thế với xác suất $\\frac12$, nên $E = \\frac{n(n-1)}{4}$.\n\n## Phân phối hình học\nThử độc lập, mỗi lần thành công với xác suất $p$: số lần thử trung bình đến khi thành công là $\\frac1p$.\n\n## Bài thu thập phiếu (coupon collector)\nCó $n$ loại phiếu, mỗi lần nhận ngẫu nhiên. Khi đã có $k$ loại, cần trung bình $\\frac{n}{n - k}$ lần để có loại mới. Tổng:\n$$E = n\\left(1 + \\frac12 + \\cdots + \\frac1n\\right) = nH_n \\approx n\\ln n.$$\n\n## Phương sai\n$\\text{Var}(X) = E[X^2] - E[X]^2$. Nếu $X, Y$ độc lập thì $\\text{Var}(X + Y) = \\text{Var}X + \\text{Var}Y$.\nBất đẳng thức Markov: $P(X \\ge a) \\le \\frac{E[X]}{a}$ ($X \\ge 0$). Chebyshev: $P(|X - \\mu| \\ge k\\sigma) \\le \\frac1{k^2}$."
  },
  {
    "id": "m-bayes-conditional",
    "subject": "math",
    "group": "combinatorics",
    "level": 2,
    "title": {
      "vi": "Xác suất có điều kiện và công thức Bayes",
      "en": "Conditional probability and Bayes"
    },
    "summary": {
      "vi": "Xác suất có điều kiện, công thức nhân, xác suất toàn phần, Bayes, nghịch lý Monty Hall.",
      "en": "Conditional probability, multiplication rule, total probability, Bayes, Monty Hall."
    },
    "body": "## Xác suất có điều kiện\n$P(A \\mid B) = \\dfrac{P(A \\cap B)}{P(B)}$. Hai biến cố **độc lập** khi $P(A \\cap B) = P(A)P(B)$.\n\n## Công thức xác suất toàn phần\nNếu $B_1, \\ldots, B_n$ phân hoạch không gian mẫu:\n$$P(A) = \\sum_i P(A \\mid B_i)\\,P(B_i).$$\n\n## Công thức Bayes\n$$P(B_i \\mid A) = \\frac{P(A \\mid B_i)\\,P(B_i)}{\\sum_j P(A \\mid B_j)\\,P(B_j)}.$$\n\n**Ví dụ xét nghiệm.** Bệnh có tỉ lệ 1%. Xét nghiệm đúng 99% với người bệnh, dương tính nhầm 5% với người khoẻ. Một người dương tính, xác suất thật sự mắc bệnh:\n$$\\frac{0{,}99 \\cdot 0{,}01}{0{,}99 \\cdot 0{,}01 + 0{,}05 \\cdot 0{,}99} = \\frac{0{,}0099}{0{,}0594} \\approx 16{,}7\\%.$$\nKết quả bất ngờ thấp vì bệnh hiếm (bỏ qua tỉ lệ nền là sai lầm phổ biến).\n\n## Nghịch lý Monty Hall\nBa cửa, một cửa có xe. Bạn chọn cửa 1, người dẫn chương trình (biết xe ở đâu) mở một cửa dê khác. Đổi cửa thắng với xác suất $\\frac23$, giữ nguyên chỉ $\\frac13$.\n\n## Bài toán ngày sinh\nTrong $n$ người, xác suất có hai người trùng ngày sinh là $1 - \\frac{365 \\cdot 364 \\cdots (365 - n + 1)}{365^n}$. Với $n = 23$ đã vượt 50%."
  },
  {
    "id": "sos-dp",
    "subject": "cs",
    "group": "dp-adv",
    "level": 3,
    "title": {
      "vi": "SOS DP (tổng trên tập con)",
      "en": "SOS DP (sum over subsets)"
    },
    "summary": {
      "vi": "Tính tổng f trên mọi tập con của mỗi mặt nạ trong O(n·2ⁿ) thay vì O(3ⁿ).",
      "en": "Compute subset sums for every mask in O(n·2ⁿ) instead of O(3ⁿ)."
    },
    "body": "## Bài toán\nCho mảng $a$ có $2^n$ phần tử chỉ số là mặt nạ bit. Với mỗi mặt nạ $m$, tính\n$$F(m) = \\sum_{s \\subseteq m} a[s].$$\nDuyệt mọi tập con của mọi mặt nạ tốn $O(3^n)$. SOS DP làm trong $O(n \\cdot 2^n)$.\n\n## Ý tưởng\nXử lý từng bit một. Sau khi xử lý bit $0..i$, $F[m]$ là tổng $a[s]$ với $s$ chỉ khác $m$ ở các bit $\\le i$ và $s \\subseteq m$. Thêm bit $i$: nếu $m$ có bit $i$ thì cộng thêm $F[m \\oplus 2^i]$.\n\n```cpp\nfor (int i = 0; i < n; i++)\n    for (int m = 0; m < (1 << n); m++)\n        if (m >> i & 1) F[m] += F[m ^ (1 << i)];\n```\n\n## Các biến thể\n| Muốn tính | Thay đổi |\n|---|---|\n| Tổng trên tập **cha** (superset) | `if (!(m >> i & 1)) F[m] += F[m | 1 << i];` |\n| Đảo ngược (Möbius) | Thay `+=` bằng `-=` |\n| Max/min trên tập con | Thay `+=` bằng `max`/`min` |\n\n## Ứng dụng\n- Đếm số cặp $(i, j)$ với $a_i \\,\\&\\, a_j = 0$: tính $F$ là số phần tử là tập con của mỗi mặt nạ, rồi với mỗi $a_i$ cộng $F[\\sim a_i]$.\n- Tích chập OR: $(f * g)[m] = \\sum_{s | t = m} f[s] g[t]$. Biến đổi zeta (SOS) cả hai, nhân từng điểm, rồi Möbius ngược.\n- Bài Codeforces 165E \"Compatible Numbers\", 449D \"Jzzhu and Numbers\"."
  },
  {
    "id": "convex-hull-trick",
    "subject": "cs",
    "group": "dp-adv",
    "level": 3,
    "title": {
      "vi": "Convex Hull Trick",
      "en": "Convex Hull Trick"
    },
    "summary": {
      "vi": "Tối ưu DP dạng dp[i] = min(dp[j] + b[j]·a[i]) bằng bao lồi các đường thẳng, O(n) hoặc O(n log n).",
      "en": "Optimize dp[i] = min(dp[j] + b[j]·a[i]) with a hull of lines, O(n) or O(n log n)."
    },
    "body": "## Dạng DP\n$$dp[i] = \\min_{j < i}\\left(dp[j] + b_j \\cdot x_i\\right) + c_i.$$\nMỗi $j$ là một **đường thẳng** $y = b_j x + dp[j]$. Cần tìm giá trị nhỏ nhất của các đường thẳng tại $x = x_i$. Làm thường tốn $O(n^2)$.\n\n## Bao lồi dưới\nChỉ những đường thẳng nằm trên \"đường bao dưới\" mới có thể là min. Khi thêm đường thẳng theo **hệ số góc giảm dần**, dùng deque:\n- Thêm đường mới $l_3$: nếu giao điểm của $l_1, l_3$ nằm bên trái giao điểm $l_1, l_2$ thì $l_2$ thừa, bỏ đi.\n- Nếu truy vấn $x_i$ **tăng dần**: bỏ đầu deque khi đường kế tiếp tốt hơn, tổng $O(n)$.\n- Nếu $x_i$ bất kỳ: chặt nhị phân trên deque, $O(\\log n)$ mỗi truy vấn.\n\n```cpp\nstruct Line { long long k, m; long long eval(long long x) const { return k * x + m; } };\n// l2 thừa nếu giao(l1,l3) <= giao(l1,l2), dùng nhân chéo để tránh số thực\nbool bad(const Line& l1, const Line& l2, const Line& l3) {\n    return (__int128)(l3.m - l1.m) * (l1.k - l2.k) <= (__int128)(l2.m - l1.m) * (l1.k - l3.k);\n}\ndeque<Line> hull;\nvoid add(Line l) {            // hệ số góc giảm dần\n    while (hull.size() >= 2 && bad(hull[hull.size() - 2], hull.back(), l)) hull.pop_back();\n    hull.push_back(l);\n}\nlong long query(long long x) { // x tăng dần\n    while (hull.size() >= 2 && hull[1].eval(x) <= hull[0].eval(x)) hull.pop_front();\n    return hull[0].eval(x);\n}\n```\n\n## Khi không có thứ tự\nNếu hệ số góc thêm vào không đơn điệu, dùng **Li Chao Tree** (xem bài riêng) hoặc set động (LineContainer, $O(\\log n)$).\n\n## Bài kinh điển\n- APIO 2010 \"Commando\", CEOI 2009 \"Harbingers\", Codeforces 319C \"Kalila and Dimna\", USACO \"Acquire\"."
  },
  {
    "id": "parallel-binary-search",
    "subject": "cs",
    "group": "techniques",
    "level": 3,
    "title": {
      "vi": "Chặt nhị phân song song",
      "en": "Parallel binary search"
    },
    "summary": {
      "vi": "Trả lời nhiều truy vấn \"thời điểm sớm nhất thỏa mãn\" cùng lúc, mỗi vòng quét các cập nhật một lần.",
      "en": "Answer many \"earliest time when condition holds\" queries together, sweeping updates once per round."
    },
    "body": "## Bài toán mẫu\nCó $m$ cập nhật theo thời gian và $q$ truy vấn. Truy vấn $i$ hỏi: thời điểm sớm nhất mà điều kiện $C_i$ đúng (điều kiện có tính đơn điệu: đã đúng thì đúng mãi). Chặt nhị phân từng truy vấn riêng mỗi lần phải áp dụng lại $O(m)$ cập nhật, tổng $O(qm\\log m)$.\n\n## Ý tưởng\nChặt nhị phân **tất cả truy vấn cùng lúc**:\n1. Mỗi truy vấn giữ khoảng $[lo_i, hi_i]$.\n2. Mỗi vòng: nhóm các truy vấn theo $mid_i = \\frac{lo_i + hi_i}{2}$.\n3. Quét các cập nhật từ thời điểm 1 tới $m$ **một lần**. Sau khi áp dụng cập nhật $t$, kiểm tra mọi truy vấn có $mid = t$ và thu hẹp khoảng của chúng.\n4. Lặp $O(\\log m)$ vòng.\n\nTổng: $O((m + q)\\log m \\cdot T)$ với $T$ là chi phí một cập nhật/kiểm tra (thường là Fenwick hoặc DSU).\n\n```cpp\nfor (int round = 0; round < LOG; round++) {\n    vector<vector<int>> at(m + 1);\n    for (int i = 0; i < q; i++) if (lo[i] < hi[i]) at[(lo[i] + hi[i]) / 2].push_back(i);\n    reset();                          // xoá cấu trúc dữ liệu\n    for (int t = 1; t <= m; t++) {\n        apply(t);                     // áp dụng cập nhật thứ t\n        for (int i : at[t])\n            if (check(i)) hi[i] = t; else lo[i] = t + 1;\n    }\n}\n```\n\n## Bài kinh điển\n- POI 2011 \"Meteors\" (SPOJ METEORS): mỗi quốc gia cần thu đủ thiên thạch, Fenwick cập nhật đoạn.\n- Truy vấn \"sau cạnh thứ mấy thì $u, v$ liên thông\" (DSU).\n- Phần tử nhỏ thứ $k$ trên đoạn (cách khác ngoài persistent segment tree).\n\n## So sánh với CDQ / chia để trị\nCó thể viết đệ quy dạng chia để trị trên khoảng đáp án: `solve(l, r, queries)` áp dụng cập nhật nửa trái, chia truy vấn thành hai nhóm. Cách này còn gọi là \"整体二分\" (chặt nhị phân tổng thể) trong tài liệu Trung Quốc."
  }
];

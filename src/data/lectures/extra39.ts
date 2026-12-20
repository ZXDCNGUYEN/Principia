import type { Lecture } from './types';

/** v3.9 lectures: olympiad-track math, physics and chemistry (generated from scripts/lectures, edit freely). */
export const EXTRA39_LECTURES: Lecture[] = [
  {
    "id": "m-amgm-sos",
    "subject": "math",
    "group": "inequality",
    "level": 2,
    "title": {
      "vi": "Kỹ thuật AM-GM: điểm rơi, ngược dấu và SOS",
      "en": "AM-GM techniques: equality case, reverse trick and SOS"
    },
    "summary": {
      "vi": "Chọn điểm rơi, AM-GM ngược dấu (Cauchy ngược), thêm bớt, phương pháp tổng bình phương SOS và tiêu chuẩn SOS.",
      "en": "Equality-case balancing, the reverse AM-GM trick, adding terms, sum of squares (SOS) and its criteria."
    },
    "body": "## Chọn điểm rơi\nĐoán trước dấu bằng rồi tách các số hạng sao cho AM-GM xảy ra dấu bằng đúng tại đó.\n\n**Ví dụ.** $a \\ge 2$, tìm min $P = a + \\dfrac1a$. Dấu bằng không thể ở $a = 1$. Tại $a = 2$ thì $\\frac a4 = \\frac1a$, nên tách\n$$P = \\frac a4 + \\frac1a + \\frac{3a}{4} \\ge 2\\sqrt{\\frac a4 \\cdot \\frac1a} + \\frac{3 \\cdot 2}{4} = 1 + \\frac32 = \\frac52.$$\n\n## AM-GM ngược dấu (Cauchy ngược)\nKhi mẫu số khó, viết phân thức thành \"phần chính trừ phần dư\" rồi dùng AM-GM cho mẫu:\n$$\\frac{a}{1 + b^2} = a - \\frac{ab^2}{1 + b^2} \\ge a - \\frac{ab^2}{2b} = a - \\frac{ab}{2}.$$\n**Ví dụ.** $a, b, c > 0$, $a + b + c = 3$: $\\sum \\frac{a}{1+b^2} \\ge 3 - \\frac{ab + bc + ca}{2} \\ge 3 - \\frac32 = \\frac32$.\n\n## Thêm bớt và nhân thêm hệ số\n$\\sqrt{a(b+c)} = \\frac{1}{\\sqrt 2}\\sqrt{2a \\cdot (b + c)} \\le \\frac{2a + b + c}{2\\sqrt 2}$: nhân hệ số để hai thừa số bằng nhau tại điểm rơi $a = b = c$.\n\n## Phương pháp SOS (Sum of Squares)\nĐưa hiệu $VT - VP$ về dạng\n$$S = S_a(b - c)^2 + S_b(c - a)^2 + S_c(a - b)^2.$$\nCác tiêu chuẩn đủ để $S \\ge 0$ (giả sử $a \\ge b \\ge c$):\n| Điều kiện | Kết luận |\n|---|---|\n| $S_a, S_b, S_c \\ge 0$ | Hiển nhiên đúng |\n| $S_b \\ge 0$, $S_b + S_a \\ge 0$, $S_b + S_c \\ge 0$ | $S \\ge 0$ |\n| $S_a \\ge 0$, $S_c \\ge 0$, $a^2 S_b + b^2 S_a \\ge 0$ | $S \\ge 0$ |\n\n**Ví dụ.** $a^2 + b^2 + c^2 - ab - bc - ca = \\frac12\\left[(a-b)^2 + (b-c)^2 + (c-a)^2\\right]$, nên $S_a = S_b = S_c = \\frac12$.\n\nCác đẳng thức hay dùng: $a^3 + b^3 + c^3 - 3abc = (a + b + c)\\cdot\\frac12\\sum(a - b)^2$ và $\\frac ab + \\frac ba - 2 = \\frac{(a - b)^2}{ab}$."
  },
  {
    "id": "m-irrational-equations",
    "subject": "math",
    "group": "algebra",
    "level": 2,
    "title": {
      "vi": "Phương trình vô tỉ",
      "en": "Irrational equations"
    },
    "summary": {
      "vi": "Bình phương hai vế, nhân liên hợp, đặt ẩn phụ, đưa về hệ, đánh giá và dùng tính đơn điệu.",
      "en": "Squaring, conjugates, substitutions, reducing to systems, estimates and monotonicity."
    },
    "body": "## 1. Nâng lũy thừa\n$\\sqrt{f} = g \\iff \\begin{cases} g \\ge 0 \\\\ f = g^2 \\end{cases}$. Luôn đặt điều kiện trước khi bình phương, và thử lại nghiệm.\n\n## 2. Nhân liên hợp\nNhẩm được nghiệm $x_0$ thì tách để xuất hiện nhân tử $(x - x_0)$.\n**Ví dụ.** $\\sqrt{x + 3} + \\sqrt{3x + 1} = 4$. Nhẩm $x = 1$:\n$$(\\sqrt{x+3} - 2) + (\\sqrt{3x+1} - 2) = 0 \\iff (x - 1)\\left(\\frac{1}{\\sqrt{x+3} + 2} + \\frac{3}{\\sqrt{3x+1} + 2}\\right) = 0.$$\nNgoặc thứ hai dương nên $x = 1$ là nghiệm duy nhất.\n\n## 3. Đặt ẩn phụ\n- Một ẩn phụ: $x^2 + x + \\sqrt{x^2 + x + 2} = 4$, đặt $t = \\sqrt{x^2 + x + 2} \\ge 0$ được $t^2 + t - 6 = 0$.\n- Ẩn phụ không hoàn toàn: coi phương trình là bậc hai theo $t$ với $x$ là tham số, tính $\\Delta$ là bình phương đúng.\n- Hai ẩn phụ đưa về hệ: $\\sqrt[3]{2 - x} = 1 - \\sqrt{x - 1}$, đặt $u = \\sqrt[3]{2 - x}$, $v = \\sqrt{x - 1}$ thì $u + v = 1$, $u^3 + v^2 = 1$.\n- Lượng giác hoá: $|x| \\le 1$ thì đặt $x = \\cos t$.\n\n## 4. Đánh giá\nChứng minh $VT \\ge A \\ge VP$, dấu bằng xảy ra đồng thời. Hay dùng AM-GM, Cauchy–Schwarz: $\\sqrt{x - 2} + \\sqrt{4 - x} \\le \\sqrt{2(x - 2 + 4 - x)} = 2$.\n\n## 5. Hàm đơn điệu\nNếu $f$ đồng biến thì $f(u) = f(v) \\iff u = v$. Ví dụ $x^3 + x = (2x+1)\\sqrt{2x+1} + \\sqrt{2x+1}$ là $f(x) = f(\\sqrt{2x+1})$ với $f(t) = t^3 + t$."
  },
  {
    "id": "m-systems-of-equations",
    "subject": "math",
    "group": "algebra",
    "level": 2,
    "title": {
      "vi": "Hệ phương trình",
      "en": "Systems of equations"
    },
    "summary": {
      "vi": "Hệ đối xứng loại 1 và 2, hệ đẳng cấp, phương pháp thế, cộng, hàm đặc trưng, đặt ẩn phụ và đánh giá.",
      "en": "Symmetric systems of types 1 and 2, homogeneous systems, substitution, characteristic functions and estimates."
    },
    "body": "## Hệ đối xứng loại 1\nĐổi vai trò $x, y$ thì mỗi phương trình không đổi. Đặt $S = x + y$, $P = xy$ (điều kiện $S^2 \\ge 4P$), rồi $x, y$ là nghiệm của $t^2 - St + P = 0$.\n**Ví dụ.** $x + y + xy = 5$, $x^2 + y^2 = 5$: $S + P = 5$, $S^2 - 2P = 5$ nên $S^2 + 2S - 15 = 0$, $S = 3$ ($P = 2$) hoặc $S = -5$ ($P = 10$, loại). Nghiệm $(1, 2), (2, 1)$.\n\n## Hệ đối xứng loại 2\nĐổi $x, y$ thì phương trình này thành phương trình kia. **Trừ vế theo vế** được $(x - y) \\cdot A = 0$.\n\n## Hệ đẳng cấp\nCác vế trái cùng bậc (ví dụ bậc 2): $x^2 - 3xy + y^2 = -1$, $3x^2 - xy + 3y^2 = 13$. Xét $y = 0$, rồi đặt $x = ty$ và chia hai phương trình cho nhau để ra phương trình theo $t$.\n\n## Phương pháp hàm đặc trưng\nBiến đổi một phương trình về $f(u) = f(v)$ với $f$ đơn điệu thì $u = v$.\n**Ví dụ.** $x^3 + 3x = y^3 + 3y$ với $f(t) = t^3 + 3t$ đồng biến nên $x = y$.\n\n## Các kỹ thuật khác\n- **Thế**: rút một ẩn từ phương trình bậc nhất.\n- **Cộng, nhân hệ số** để triệt tiêu, hoặc để tạo hằng đẳng thức $(x + y)^3$.\n- **Đặt ẩn phụ**: $u = x + \\frac1y$, $v = \\frac xy$…\n- **Đánh giá**: từ một phương trình suy ra $x \\le 1$, từ phương trình kia suy ra $x \\ge 1$.\n- **Hệ ba ẩn**: dùng Vi-ét cho bậc ba khi biết $x + y + z$, $xy + yz + zx$, $xyz$."
  },
  {
    "id": "m-inequations",
    "subject": "math",
    "group": "algebra",
    "level": 2,
    "title": {
      "vi": "Bất phương trình",
      "en": "Inequations"
    },
    "summary": {
      "vi": "Xét dấu, bất phương trình chứa căn, chứa giá trị tuyệt đối, mũ – logarit và dùng tính đơn điệu.",
      "en": "Sign charts, radical, absolute-value, exponential and logarithmic inequations, monotonicity."
    },
    "body": "## Xét dấu\nĐưa về dạng $\\dfrac{P(x)}{Q(x)} \\ge 0$, tìm nghiệm tử và mẫu, lập bảng xét dấu. Qua nghiệm bội lẻ thì đổi dấu, nghiệm bội chẵn thì không.\n**Không** nhân hai vế với biểu thức chưa biết dấu.\n\n## Bất phương trình chứa căn\n| Dạng | Tương đương |\n|---|---|\n| $\\sqrt f < g$ | $f \\ge 0,\\ g > 0,\\ f < g^2$ |\n| $\\sqrt f > g$ | $\\begin{cases} g < 0 \\\\ f \\ge 0 \\end{cases}$ hoặc $\\begin{cases} g \\ge 0 \\\\ f > g^2 \\end{cases}$ |\n| $\\sqrt f < \\sqrt g$ | $0 \\le f < g$ |\n\n## Giá trị tuyệt đối\n$|f| < g \\iff -g < f < g$. $\\quad |f| > g \\iff f > g$ hoặc $f < -g$. $\\quad |f| < |g| \\iff f^2 < g^2$.\n\n## Mũ và logarit\n- $a^{f} > a^{g} \\iff f > g$ khi $a > 1$; đổi chiều khi $0 < a < 1$.\n- $\\log_a f > \\log_a g \\iff f > g > 0$ khi $a > 1$; $\\iff 0 < f < g$ khi $0 < a < 1$.\n- Nhớ điều kiện xác định của logarit.\n\n## Dùng tính đơn điệu\nNếu $f$ đồng biến thì $f(u) > f(v) \\iff u > v$.\n**Ví dụ.** $\\sqrt{x + 1} + x^3 > 2 + 1$: vế trái đồng biến trên $[-1, \\infty)$ và bằng 3 tại $x = 1$, nên nghiệm là $x > 1$.\n\n## Bất phương trình có tham số\nCô lập tham số $m \\ge g(x)$ với mọi $x \\in D$ $\\iff m \\ge \\max_D g$. Có nghiệm $\\iff m \\ge \\min_D g$."
  },
  {
    "id": "m-lagrange-interpolation",
    "subject": "math",
    "group": "algebra",
    "level": 3,
    "title": {
      "vi": "Nội suy Lagrange và ứng dụng",
      "en": "Lagrange interpolation and applications"
    },
    "summary": {
      "vi": "Công thức nội suy Lagrange, đa thức qua các điểm cho trước, bài toán P(k) = 1/k, tổng lũy thừa và sai phân hữu hạn.",
      "en": "Lagrange formula, polynomials through given points, P(k) = 1/k problems, power sums and finite differences."
    },
    "body": "## Công thức\nĐa thức bậc không quá $n$ đi qua $n + 1$ điểm $(x_0, y_0), \\ldots, (x_n, y_n)$ (các $x_i$ phân biệt) là **duy nhất**:\n$$P(x) = \\sum_{i=0}^{n} y_i \\prod_{j \\ne i}\\frac{x - x_j}{x_i - x_j}.$$\nMỗi đa thức cơ sở $L_i(x) = \\prod_{j \\ne i}\\frac{x - x_j}{x_i - x_j}$ bằng 1 tại $x_i$ và bằng 0 tại các $x_j$ khác.\n\n**Ví dụ.** Qua $(0, 1), (1, 3), (2, 7)$: $P(x) = 1 \\cdot \\frac{(x-1)(x-2)}{2} + 3 \\cdot \\frac{x(x-2)}{-1} + 7\\cdot\\frac{x(x-1)}{2} = x^2 + x + 1$.\n\n## Kỹ thuật \"đa thức phụ\"\n**Bài toán.** $P$ bậc $n$ thỏa $P(k) = \\frac{1}{k}$ với $k = 1, \\ldots, n+1$. Tính $P(0)$.\nXét $Q(x) = xP(x) - 1$ bậc $n + 1$ có nghiệm $1, \\ldots, n+1$, nên $Q(x) = c(x-1)\\cdots(x-n-1)$. Thay $x = 0$: $-1 = c(-1)^{n+1}(n+1)!$, nên $c = \\frac{(-1)^n}{(n+1)!}$. Mà $P(0)$ chính là hệ số của $x$ trong $Q$, tính ra $P(0) = H_{n+1} = 1 + \\frac12 + \\cdots + \\frac{1}{n+1}$.\n\nTương tự, $P(k) = \\frac{k}{k+1}$ với $k = 0..n$ thì xét $(x + 1)P(x) - x$.\n\n## Sai phân hữu hạn\n$\\Delta P(x) = P(x+1) - P(x)$ giảm bậc đi 1. Với $P$ bậc $n$: $\\Delta^{n+1}P \\equiv 0$, tức là\n$$\\sum_{k=0}^{n+1}(-1)^k\\binom{n+1}{k}P(x + k) = 0.$$\nTừ $n + 1$ giá trị liên tiếp suy ra giá trị tiếp theo.\n\n## Tổng lũy thừa\n$S_m(n) = 1^m + 2^m + \\cdots + n^m$ là đa thức bậc $m + 1$ theo $n$. Tính $m + 2$ giá trị nhỏ rồi nội suy, ví dụ $S_2(n) = \\frac{n(n+1)(2n+1)}{6}$. Trong tin học, cách này tính $S_m(n) \\bmod p$ trong $O(m)$.\n\n## Đa thức nhận giá trị nguyên\n$P(\\mathbb Z) \\subseteq \\mathbb Z$ khi và chỉ khi $P(x) = \\sum c_k\\binom{x}{k}$ với $c_k \\in \\mathbb Z$."
  },
  {
    "id": "m-trig-equations",
    "subject": "math",
    "group": "algebra",
    "level": 2,
    "title": {
      "vi": "Phương trình lượng giác",
      "en": "Trigonometric equations"
    },
    "summary": {
      "vi": "Phương trình cơ bản, bậc nhất với sin và cos, đẳng cấp, đối xứng, biến tổng thành tích và lượng giác hoá.",
      "en": "Basic equations, linear in sin and cos, homogeneous, symmetric, sum-to-product and trigonometric substitution."
    },
    "body": "## Phương trình cơ bản\n| Phương trình | Nghiệm |\n|---|---|\n| $\\sin x = \\sin\\alpha$ | $x = \\alpha + k2\\pi$ hoặc $x = \\pi - \\alpha + k2\\pi$ |\n| $\\cos x = \\cos\\alpha$ | $x = \\pm\\alpha + k2\\pi$ |\n| $\\tan x = \\tan\\alpha$ | $x = \\alpha + k\\pi$ |\n\n## Bậc nhất với sin và cos\n$a\\sin x + b\\cos x = c$ có nghiệm $\\iff a^2 + b^2 \\ge c^2$. Chia cho $\\sqrt{a^2 + b^2}$ để đưa về $\\sin(x + \\varphi) = \\frac{c}{\\sqrt{a^2+b^2}}$.\n**Ví dụ.** $\\sin x + \\sqrt3\\cos x = 1 \\iff \\sin\\left(x + \\frac\\pi3\\right) = \\frac12$.\n\n## Phương trình đẳng cấp\n$a\\sin^2 x + b\\sin x\\cos x + c\\cos^2 x = d$: xét $\\cos x = 0$, sau đó chia cho $\\cos^2 x$ được phương trình bậc hai theo $\\tan x$ (nhớ $d = d(\\sin^2 x + \\cos^2 x)$).\n\n## Phương trình đối xứng\nChứa $\\sin x + \\cos x$ và $\\sin x\\cos x$: đặt $t = \\sin x + \\cos x = \\sqrt2\\sin\\left(x + \\frac\\pi4\\right)$, $|t| \\le \\sqrt2$, thì $\\sin x\\cos x = \\frac{t^2 - 1}{2}$.\n\n## Biến đổi về tích\nDùng công thức biến tổng thành tích, hạ bậc, nhân đôi, nhân ba để đưa về $A \\cdot B = 0$.\n**Ví dụ.** $\\sin x + \\sin 2x + \\sin 3x = 0 \\iff \\sin 2x(2\\cos x + 1) = 0$.\n\n## Lượng giác hoá trong đại số\n- $x^2 + y^2 = 1$: đặt $x = \\cos t$, $y = \\sin t$.\n- Biểu thức $\\frac{2x}{1 - x^2}$: đặt $x = \\tan t$.\n- $4x^3 - 3x = m$ với $|x| \\le 1$: đặt $x = \\cos t$ được $\\cos 3t = m$."
  },
  {
    "id": "m-exp-log-equations",
    "subject": "math",
    "group": "algebra",
    "level": 2,
    "title": {
      "vi": "Phương trình và bất phương trình mũ – logarit",
      "en": "Exponential and logarithmic equations"
    },
    "summary": {
      "vi": "Đưa về cùng cơ số, logarit hoá, đặt ẩn phụ, dùng tính đơn điệu và bài có tham số.",
      "en": "Same base, taking logarithms, substitution, monotonicity and parameters."
    },
    "body": "## Đưa về cùng cơ số\n$a^{f(x)} = a^{g(x)} \\iff f(x) = g(x)$ (với $0 < a \\ne 1$). $\\log_a f = \\log_a g \\iff f = g > 0$.\n\n## Logarit hoá\n$2^x = 3^{x - 1}$: lấy $\\ln$ hai vế, $x\\ln 2 = (x - 1)\\ln 3$, nên $x = \\frac{\\ln 3}{\\ln 3 - \\ln 2} = \\log_{3/2}3$.\n\n## Đặt ẩn phụ\n- $4^x - 3 \\cdot 2^x + 2 = 0$: đặt $t = 2^x > 0$, được $t^2 - 3t + 2 = 0$, $t \\in \\{1, 2\\}$, $x \\in \\{0, 1\\}$.\n- Hai cơ số nghịch đảo: $(2 + \\sqrt3)^x + (2 - \\sqrt3)^x = 4$, đặt $t = (2 + \\sqrt3)^x$ thì số hạng sau là $\\frac1t$.\n- Đẳng cấp: $9^x + 6^x = 2 \\cdot 4^x$, chia cho $4^x$ và đặt $t = \\left(\\frac32\\right)^x$.\n- Logarit: $\\log_2^2 x - 3\\log_2 x + 2 = 0$, đặt $t = \\log_2 x$.\n\n## Dùng tính đơn điệu\n$3^x + 4^x = 5^x$: chia cho $5^x$ được $\\left(\\frac35\\right)^x + \\left(\\frac45\\right)^x = 1$. Vế trái nghịch biến, $x = 2$ là nghiệm duy nhất.\n\n## Lưu ý\n- Luôn đặt điều kiện cho logarit: biểu thức trong log dương, cơ số dương khác 1.\n- Công thức đổi cơ số $\\log_a b = \\frac{\\log_c b}{\\log_c a}$; $\\log_a b \\cdot \\log_b a = 1$.\n- $a^{\\log_a b} = b$ và $a^{\\log_c b} = b^{\\log_c a}$."
  },
  {
    "id": "m-incircle-lemmas",
    "subject": "math",
    "group": "geometry",
    "level": 3,
    "title": {
      "vi": "Bổ đề hình học: đường tròn nội tiếp và bàng tiếp",
      "en": "Geometry lemmas: incircle and excircles"
    },
    "summary": {
      "vi": "Bổ đề tâm nội – bàng tiếp (trung điểm cung), hệ thức Euler OI² = R² − 2Rr, độ dài tiếp tuyến, Feuerbach và đường tròn mixtilinear.",
      "en": "Incenter–excenter lemma, Euler OI² = R² − 2Rr, tangent lengths, Feuerbach and mixtilinear circles."
    },
    "body": "## Độ dài tiếp tuyến\nĐường tròn nội tiếp tiếp xúc $BC, CA, AB$ tại $D, E, F$ thì $AE = AF = s - a$, $BD = BF = s - b$, $CD = CE = s - c$ với $s = \\frac{a+b+c}{2}$.\nĐường tròn bàng tiếp góc $A$ tiếp xúc $BC$ tại $D'$ thì $BD' = s - c$, nên $D$ và $D'$ đối xứng qua trung điểm $BC$.\n\n## Bổ đề tâm nội – bàng tiếp (Incenter–Excenter lemma)\nGọi $M$ là giao điểm thứ hai của phân giác $AI$ với đường tròn ngoại tiếp ($M$ là trung điểm cung $BC$ không chứa $A$). Khi đó\n$$MB = MC = MI = MI_A,$$\ntrong đó $I_A$ là tâm bàng tiếp góc $A$. Tức $B, I, C, I_A$ cùng nằm trên đường tròn tâm $M$.\nChứng minh: $\\angle MBI = \\frac{B}{2} + \\frac{A}{2} = \\angle MIB$ (góc ngoài).\n\n## Hệ thức Euler\n$$OI^2 = R^2 - 2Rr, \\qquad \\text{suy ra } R \\ge 2r.$$\nChứng minh: phương tích của $I$ với đường tròn $(O)$ bằng $IA \\cdot IM = \\frac{r}{\\sin(A/2)} \\cdot 2R\\sin\\frac A2 = 2Rr$. Với tâm bàng tiếp: $OI_A^2 = R^2 + 2Rr_A$.\n\n## Các hệ thức hay dùng\n| Đại lượng | Công thức |\n|---|---|\n| $r$ | $\\frac{S}{s} = 4R\\sin\\frac A2\\sin\\frac B2\\sin\\frac C2$ |\n| $r_A$ | $\\frac{S}{s - a}$ |\n| $AI$ | $\\frac{r}{\\sin(A/2)}$ |\n| $r_A + r_B + r_C - r$ | $4R$ |\n\n## Định lý Feuerbach\nĐường tròn chín điểm tiếp xúc trong với đường tròn nội tiếp và tiếp xúc ngoài với ba đường tròn bàng tiếp.\n\n## Đường tròn mixtilinear\nĐường tròn tiếp xúc $AB$, $AC$ và tiếp xúc trong với $(O)$ có hai tiếp điểm trên $AB, AC$ mà trung điểm của chúng là $I$."
  },
  {
    "id": "m-orthocenter-lemmas",
    "subject": "math",
    "group": "geometry",
    "level": 3,
    "title": {
      "vi": "Bổ đề hình học: trực tâm, đối trung, Ptolemy",
      "en": "Geometry lemmas: orthocenter, symmedian, Ptolemy"
    },
    "summary": {
      "vi": "Đối xứng trực tâm, AH = 2OM, hệ thức Sylvester, đường đối trung, định lý Ptolemy, đường tròn Apollonius và tứ giác điều hoà.",
      "en": "Orthocenter reflections, AH = 2OM, Sylvester, symmedians, Ptolemy, Apollonius circle and harmonic quadrilaterals."
    },
    "body": "## Trực tâm\n- Điểm đối xứng của $H$ qua $BC$ và qua trung điểm $BC$ đều nằm trên đường tròn ngoại tiếp.\n- $AH = 2OM$ với $M$ là trung điểm $BC$, và $AH \\parallel OM$.\n- **Sylvester**: $\\vec{OH} = \\vec{OA} + \\vec{OB} + \\vec{OC}$, nên $O, G, H$ thẳng hàng và $OH = 3OG$ (đường thẳng Euler).\n- $AO$ và $AH$ đẳng giác (đối xứng nhau qua phân giác góc $A$).\n- $HA \\cdot HD = HB \\cdot HE = HC \\cdot HF$ (phương tích, $D, E, F$ là chân đường cao).\n\n## Đường đối trung\nĐối xứng trung tuyến qua phân giác cùng góc. Đường đối trung từ $A$:\n- Đi qua giao điểm tiếp tuyến tại $B$ và $C$ của đường tròn ngoại tiếp.\n- Chia $BC$ theo tỉ lệ $\\frac{BK}{KC} = \\frac{AB^2}{AC^2}$.\n- Ba đường đối trung đồng quy tại điểm Lemoine $L$.\n\n## Định lý Ptolemy\nTứ giác $ABCD$ nội tiếp $\\iff AB \\cdot CD + AD \\cdot BC = AC \\cdot BD$. Tổng quát (bất đẳng thức Ptolemy): $AB\\cdot CD + AD\\cdot BC \\ge AC \\cdot BD$ với mọi 4 điểm.\nVí dụ: tam giác đều $ABC$ nội tiếp, $P$ trên cung $BC$ thì $PA = PB + PC$.\n\n## Đường tròn Apollonius\nTập điểm $P$ với $\\frac{PA}{PB} = k \\ne 1$ là một đường tròn, có tâm trên đường thẳng $AB$. Hai chân phân giác trong và ngoài từ $P$ của tam giác $PAB$ là hai đầu một đường kính.\n\n## Tứ giác điều hoà\nTứ giác nội tiếp $ABCD$ điều hoà khi $AB \\cdot CD = AD \\cdot BC$. Khi đó $AC$ là đường đối trung của tam giác $ABD$ và $BCD$, tiếp tuyến tại $B$, $D$ và đường $AC$ đồng quy."
  },
  {
    "id": "p-electrostatics-gauss",
    "subject": "physics",
    "group": "classical",
    "level": 3,
    "title": {
      "vi": "Tĩnh điện chuyên: định lý Gauss, tụ điện, phương pháp ảnh",
      "en": "Electrostatics: Gauss law, capacitors, image charges"
    },
    "summary": {
      "vi": "Định lý Gauss, điện trường của các phân bố đối xứng, điện thế, năng lượng điện trường, tụ điện ghép và phương pháp ảnh điện.",
      "en": "Gauss law, fields of symmetric distributions, potential, field energy, capacitor networks and image charges."
    },
    "body": "## Định lý Gauss\nThông lượng điện trường qua mặt kín bằng điện tích bên trong chia $\\varepsilon_0$:\n$$\\oint \\vec E \\cdot d\\vec A = \\frac{Q_{\\text{trong}}}{\\varepsilon_0}.$$\nChọn mặt Gauss theo tính đối xứng:\n| Phân bố | Điện trường |\n|---|---|\n| Quả cầu tích điện đều, ngoài ($r > R$) | $E = \\frac{kQ}{r^2}$ |\n| Quả cầu đặc tích điện đều, trong | $E = \\frac{kQr}{R^3}$ |\n| Dây dài vô hạn mật độ $\\lambda$ | $E = \\frac{\\lambda}{2\\pi\\varepsilon_0 r}$ |\n| Mặt phẳng vô hạn mật độ $\\sigma$ | $E = \\frac{\\sigma}{2\\varepsilon_0}$ |\n| Bên trong vật dẫn cân bằng | $E = 0$ |\n\n## Điện thế và năng lượng\n$V = \\frac{kq}{r}$; $\\vec E = -\\nabla V$. Năng lượng hệ điện tích $W = \\frac12\\sum q_i V_i$. Mật độ năng lượng điện trường $w = \\frac{\\varepsilon_0 E^2}{2}$.\n\n## Tụ điện\n$C = \\frac{\\varepsilon\\varepsilon_0 S}{d}$ (phẳng), $C = 4\\pi\\varepsilon_0\\frac{R_1R_2}{R_2 - R_1}$ (cầu). Năng lượng $W = \\frac{Q^2}{2C} = \\frac{CU^2}{2}$.\n- Ghép song song: $C = C_1 + C_2$. Ghép nối tiếp: $\\frac1C = \\frac1{C_1} + \\frac1{C_2}$.\n- Bài mạch tụ phức tạp: dùng **bảo toàn điện tích** trên các bản nối với nhau và **định luật Kirchhoff về điện thế**.\n- Nối hai tụ đã tích điện: năng lượng hao hụt $\\Delta W = \\frac{C_1C_2}{2(C_1 + C_2)}(U_1 - U_2)^2$.\n\n## Phương pháp ảnh điện\nĐiện tích $q$ cách mặt phẳng dẫn nối đất khoảng $d$: thay mặt phẳng bằng điện tích ảnh $-q$ đối xứng. Lực hút $F = \\frac{kq^2}{(2d)^2}$.\nVới quả cầu dẫn bán kính $R$ nối đất, điện tích $q$ cách tâm $a$: ảnh $q' = -\\frac{R}{a}q$ đặt cách tâm $\\frac{R^2}{a}$."
  },
  {
    "id": "p-noninertial-frames",
    "subject": "physics",
    "group": "classical",
    "level": 3,
    "title": {
      "vi": "Hệ quy chiếu phi quán tính",
      "en": "Non-inertial reference frames"
    },
    "summary": {
      "vi": "Lực quán tính tịnh tiến, lực ly tâm, lực Coriolis, bài toán nêm di động, thang máy và Trái Đất quay.",
      "en": "Translational inertial force, centrifugal and Coriolis forces, moving wedges, elevators and the rotating Earth."
    },
    "body": "## Hệ quy chiếu chuyển động tịnh tiến có gia tốc\nTrong hệ có gia tốc $\\vec a_0$, mọi vật chịu thêm **lực quán tính** $\\vec F_{qt} = -m\\vec a_0$. Khi đó viết định luật Newton như bình thường.\n- Thang máy đi lên nhanh dần với gia tốc $a$: trọng lượng biểu kiến $P' = m(g + a)$.\n- Con lắc treo trong xe có gia tốc $a$: dây lệch góc $\\tan\\alpha = \\frac{a}{g}$, chu kỳ $T = 2\\pi\\sqrt{\\frac{\\ell}{\\sqrt{g^2 + a^2}}}$.\n\n## Bài toán nêm di động\nVật trượt trên nêm nhẵn khối lượng $M$ đặt trên sàn nhẵn: làm việc trong hệ gắn với nêm (gia tốc $A$), vật chịu thêm $-mA$. Kết hợp bảo toàn động lượng theo phương ngang:\n$$A = \\frac{mg\\sin\\alpha\\cos\\alpha}{M + m\\sin^2\\alpha}.$$\n\n## Hệ quy chiếu quay\nHệ quay đều với vận tốc góc $\\vec\\omega$ có hai lực quán tính:\n| Lực | Biểu thức | Đặc điểm |\n|---|---|---|\n| Ly tâm | $m\\omega^2 r$ hướng ra xa trục | Có cả khi vật đứng yên trong hệ |\n| Coriolis | $-2m\\,\\vec\\omega \\times \\vec v$ | Chỉ khi vật chuyển động trong hệ, không sinh công |\n\n## Trái Đất quay\n- Gia tốc trọng trường hiệu dụng giảm ở xích đạo: $g_{eff} = g - \\omega^2 R$ (khoảng $0{,}034$ m/s²).\n- Coriolis làm lệch vật rơi tự do về phía **Đông**, làm lệch dòng chảy và gió (bão xoáy ngược chiều kim đồng hồ ở Bắc bán cầu).\n- Con lắc Foucault: mặt phẳng dao động quay với tốc độ $\\omega\\sin\\varphi$ ($\\varphi$ là vĩ độ)."
  },
  {
    "id": "p-variable-mass",
    "subject": "physics",
    "group": "classical",
    "level": 3,
    "title": {
      "vi": "Hệ có khối lượng thay đổi và tên lửa",
      "en": "Variable mass systems and rockets"
    },
    "summary": {
      "vi": "Phương trình Meshchersky, công thức Tsiolkovsky, băng chuyền nhận cát, dây xích rơi và va chạm nâng cao.",
      "en": "Meshchersky equation, Tsiolkovsky formula, conveyor belts, falling chains and advanced collisions."
    },
    "body": "## Phương trình Meshchersky\nVật khối lượng $m(t)$ nhận hoặc phóng khối lượng với vận tốc tương đối $\\vec u$:\n$$m\\frac{d\\vec v}{dt} = \\vec F + \\vec u\\frac{dm}{dt}.$$\nSố hạng $\\vec u\\frac{dm}{dt}$ là **lực đẩy phản lực**.\n\n## Tên lửa (Tsiolkovsky)\nKhí phụt ra với tốc độ tương đối $u$, không có ngoại lực:\n$$\\Delta v = u\\ln\\frac{m_0}{m_f}.$$\nTrong trường trọng lực, phóng thẳng đứng: $\\Delta v = u\\ln\\frac{m_0}{m_f} - gt$. Tên lửa nhiều tầng tăng $\\Delta v$ vì bỏ được vỏ tầng rỗng.\n\n## Băng chuyền nhận cát\nCát rơi xuống băng chuyền chạy đều vận tốc $v$ với lưu lượng $\\mu$ (kg/s). Lực cần để giữ băng chạy đều: $F = \\mu v$. Công suất $P = \\mu v^2$, gấp đôi tốc độ tăng động năng $\\frac12\\mu v^2$: một nửa biến thành nhiệt do ma sát trượt.\n\n## Dây xích rơi\n- Xích nằm đống, kéo một đầu lên với vận tốc không đổi $v$: lực $F = \\lambda g y + \\lambda v^2$.\n- Xích treo thả rơi lên bàn: lực lên bàn bằng **3 lần** trọng lượng phần xích đã nằm trên bàn.\n\n## Va chạm\n- Hệ số phục hồi $e = \\frac{v_2' - v_1'}{v_1 - v_2}$: $e = 1$ đàn hồi, $e = 0$ mềm.\n- Động năng mất trong va chạm mềm: $\\Delta K = \\frac{m_1m_2}{2(m_1 + m_2)}(v_1 - v_2)^2$.\n- Va chạm đàn hồi vật nhẹ vào vật nặng đứng yên: vật nhẹ bật ngược với gần như cùng tốc độ."
  },
  {
    "id": "p-coupled-oscillations",
    "subject": "physics",
    "group": "theoretical",
    "level": 3,
    "title": {
      "vi": "Dao động liên kết, tắt dần và cưỡng bức",
      "en": "Coupled, damped and driven oscillations"
    },
    "summary": {
      "vi": "Phương trình dao động tắt dần, cộng hưởng, hệ số phẩm chất Q, dao động liên kết và mode chuẩn, phách.",
      "en": "Damped oscillator, resonance, quality factor, coupled oscillators and normal modes, beats."
    },
    "body": "## Dao động tắt dần\n$\\ddot x + 2\\beta\\dot x + \\omega_0^2 x = 0$.\n| Trường hợp | Nghiệm |\n|---|---|\n| $\\beta < \\omega_0$ (tắt dần yếu) | $x = Ae^{-\\beta t}\\cos(\\omega t + \\varphi)$, $\\omega = \\sqrt{\\omega_0^2 - \\beta^2}$ |\n| $\\beta = \\omega_0$ (tới hạn) | $x = (A + Bt)e^{-\\beta t}$, về cân bằng nhanh nhất |\n| $\\beta > \\omega_0$ (quá tắt) | Tổng hai hàm mũ giảm |\n\n## Dao động cưỡng bức và cộng hưởng\nNgoại lực $F_0\\cos\\Omega t$. Ở trạng thái ổn định $x = A(\\Omega)\\cos(\\Omega t - \\delta)$ với\n$$A(\\Omega) = \\frac{F_0/m}{\\sqrt{(\\omega_0^2 - \\Omega^2)^2 + 4\\beta^2\\Omega^2}}.$$\nBiên độ cực đại khi $\\Omega \\approx \\omega_0$ (cộng hưởng). **Hệ số phẩm chất** $Q = \\frac{\\omega_0}{2\\beta}$: $Q$ càng lớn thì đỉnh cộng hưởng càng nhọn, độ rộng $\\Delta\\Omega \\approx \\frac{\\omega_0}{Q}$.\n\n## Dao động liên kết\nHai con lắc giống nhau (tần số $\\omega_0$) nối bằng lò xo yếu $k'$:\n- Mode cùng pha $x_1 = x_2$: $\\omega_1 = \\omega_0$ (lò xo nối không biến dạng).\n- Mode ngược pha $x_1 = -x_2$: $\\omega_2 = \\sqrt{\\omega_0^2 + \\frac{2k'}{m}}$.\n\nMọi chuyển động là chồng chất hai **mode chuẩn**. Tìm mode chuẩn bằng cách giải $\\det(K - \\omega^2 M) = 0$.\n\n## Phách và trao đổi năng lượng\nKéo con lắc 1 rồi thả: năng lượng chuyển qua lại giữa hai con lắc với chu kỳ $\\frac{2\\pi}{\\omega_2 - \\omega_1}$. Tổng hai dao động gần tần số tạo phách với tần số $|f_1 - f_2|$."
  },
  {
    "id": "p-fluid-dynamics",
    "subject": "physics",
    "group": "classical",
    "level": 2,
    "title": {
      "vi": "Cơ học chất lưu: Bernoulli, nhớt, sức căng mặt ngoài",
      "en": "Fluid dynamics: Bernoulli, viscosity, surface tension"
    },
    "summary": {
      "vi": "Phương trình liên tục, Bernoulli, định lý Torricelli, ống Venturi, lực nhớt Stokes, Poiseuille, sức căng mặt ngoài và mao dẫn.",
      "en": "Continuity, Bernoulli, Torricelli, Venturi, Stokes drag, Poiseuille flow, surface tension and capillarity."
    },
    "body": "## Phương trình liên tục và Bernoulli\nChất lỏng lý tưởng chảy ổn định: $S_1v_1 = S_2v_2$ và dọc một đường dòng\n$$p + \\frac12\\rho v^2 + \\rho g h = \\text{const}.$$\n- **Torricelli**: nước chảy qua lỗ nhỏ ở độ sâu $h$ có $v = \\sqrt{2gh}$.\n- **Ống Venturi**: chỗ hẹp vận tốc lớn, áp suất nhỏ. Từ chênh áp đo được lưu lượng.\n- Lực nâng cánh máy bay, quả bóng xoáy (hiệu ứng Magnus) giải thích bằng chênh áp suất.\n\n## Chất lỏng nhớt\n- Lực nhớt giữa hai lớp: $F = \\eta S\\frac{dv}{dy}$.\n- **Stokes**: quả cầu bán kính $r$ chuyển động chậm, $F = 6\\pi\\eta r v$. Vận tốc rơi giới hạn\n$$v_t = \\frac{2r^2(\\rho - \\rho_0)g}{9\\eta}.$$\n- **Poiseuille**: lưu lượng qua ống dài $L$, bán kính $R$: $Q = \\frac{\\pi R^4\\Delta p}{8\\eta L}$ (tỉ lệ $R^4$!).\n- Số Reynolds $Re = \\frac{\\rho v d}{\\eta}$: nhỏ thì chảy tầng, lớn (khoảng trên 2000 trong ống) thì chảy rối.\n\n## Sức căng mặt ngoài\nLực căng $F = \\sigma\\ell$. Áp suất phụ (Laplace) bên trong giọt bán kính $R$: $\\Delta p = \\frac{2\\sigma}{R}$; bong bóng xà phòng có hai mặt nên $\\Delta p = \\frac{4\\sigma}{R}$.\n\n**Mao dẫn (định luật Jurin)**: chất lỏng dâng lên trong ống mao dẫn bán kính $r$ một đoạn\n$$h = \\frac{2\\sigma\\cos\\theta}{\\rho g r}.$$"
  },
  {
    "id": "p-heat-engines-entropy",
    "subject": "physics",
    "group": "classical",
    "level": 3,
    "title": {
      "vi": "Máy nhiệt, chu trình và entropy",
      "en": "Heat engines, cycles and entropy"
    },
    "summary": {
      "vi": "Các quá trình của khí lý tưởng, chu trình Carnot, Otto, Diesel, hiệu suất, entropy và nguyên lý II.",
      "en": "Ideal gas processes, Carnot, Otto and Diesel cycles, efficiency, entropy and the second law."
    },
    "body": "## Các quá trình của khí lý tưởng\n| Quá trình | Công khí sinh ra $A$ | Nhiệt nhận $Q$ |\n|---|---|---|\n| Đẳng tích | $0$ | $nC_V\\Delta T$ |\n| Đẳng áp | $p\\Delta V$ | $nC_p\\Delta T$ |\n| Đẳng nhiệt | $nRT\\ln\\frac{V_2}{V_1}$ | $Q = A$ |\n| Đoạn nhiệt ($pV^\\gamma = $ const) | $\\frac{p_1V_1 - p_2V_2}{\\gamma - 1}$ | $0$ |\nVới $C_p - C_V = R$, $\\gamma = \\frac{C_p}{C_V}$ ($\\frac53$ khí đơn nguyên tử, $\\frac75$ khí lưỡng nguyên tử).\n\n## Hiệu suất\n$\\eta = \\frac{A}{Q_1} = 1 - \\frac{|Q_2|}{Q_1}$. Máy lạnh có hệ số làm lạnh $\\varepsilon = \\frac{Q_2}{A}$.\n\n## Chu trình Carnot\nHai đẳng nhiệt và hai đoạn nhiệt giữa nguồn nóng $T_1$ và nguồn lạnh $T_2$:\n$$\\eta_{Carnot} = 1 - \\frac{T_2}{T_1},$$\nlà hiệu suất lớn nhất có thể (định lý Carnot).\n\n## Chu trình Otto và Diesel\n- **Otto** (động cơ xăng): hai đoạn nhiệt, hai đẳng tích. $\\eta = 1 - \\frac{1}{r^{\\gamma - 1}}$ với $r = \\frac{V_{max}}{V_{min}}$ là tỉ số nén.\n- **Diesel**: thay một đẳng tích bằng đẳng áp, tỉ số nén cao hơn nên hiệu suất thực tế cao hơn.\n\n## Entropy\n$dS = \\frac{\\delta Q_{tn}}{T}$ (quá trình thuận nghịch). Khí lý tưởng: $\\Delta S = nC_V\\ln\\frac{T_2}{T_1} + nR\\ln\\frac{V_2}{V_1}$.\n**Nguyên lý II**: entropy của hệ cô lập không giảm. Giãn nở tự do vào chân không: $\\Delta S = nR\\ln\\frac{V_2}{V_1} > 0$ dù không trao đổi nhiệt."
  },
  {
    "id": "p-atomic-spectra",
    "subject": "physics",
    "group": "quantum",
    "level": 3,
    "title": {
      "vi": "Mẫu Bohr, quang phổ nguyên tử và laser",
      "en": "Bohr model, atomic spectra and lasers"
    },
    "summary": {
      "vi": "Mẫu nguyên tử Bohr, công thức Rydberg, các dãy quang phổ hidro, định luật Moseley, tia X, phát xạ kích thích và laser.",
      "en": "Bohr model, Rydberg formula, hydrogen series, Moseley law, X-rays, stimulated emission and lasers."
    },
    "body": "## Mẫu Bohr\nElectron chuyển động tròn với mômen động lượng lượng tử hoá $L = n\\hbar$. Với nguyên tử (hoặc ion) có một electron, điện tích hạt nhân $Z$:\n$$r_n = \\frac{n^2}{Z}a_0, \\quad E_n = -\\frac{13{,}6\\,Z^2}{n^2}\\ \\text{eV}, \\quad a_0 \\approx 0{,}053\\ \\text{nm}.$$\n\n## Quang phổ hidro\nKhi chuyển từ mức $n_2$ xuống $n_1$, photon có\n$$\\frac1\\lambda = R_H\\left(\\frac{1}{n_1^2} - \\frac{1}{n_2^2}\\right), \\quad R_H \\approx 1{,}097 \\times 10^7\\ \\text{m}^{-1}.$$\n| Dãy | $n_1$ | Vùng |\n|---|---|---|\n| Lyman | 1 | Tử ngoại |\n| Balmer | 2 | Khả kiến (H$_\\alpha$ đỏ 656 nm) |\n| Paschen | 3 | Hồng ngoại |\nNăng lượng ion hoá hidro là 13,6 eV.\n\n## Tia X và định luật Moseley\nTia X đặc trưng $K_\\alpha$: electron chuyển từ lớp L xuống lớp K, điện tích hiệu dụng $Z - 1$:\n$$\\sqrt f \\propto (Z - 1), \\quad E_{K\\alpha} \\approx 10{,}2(Z - 1)^2\\ \\text{eV}.$$\nBước sóng ngắn nhất của phổ liên tục (Duane–Hunt): $\\lambda_{min} = \\frac{hc}{eU}$.\n\n## Laser\n- Hấp thụ, phát xạ tự phát và **phát xạ kích thích** (photon sinh ra giống hệt photon kích thích: cùng tần số, pha, hướng).\n- Cần **đảo mật độ** (nhiều nguyên tử ở mức trên hơn mức dưới), thường nhờ mức giả bền trong hệ 3 hoặc 4 mức.\n- Buồng cộng hưởng gồm hai gương khuếch đại ánh sáng: laser đơn sắc, kết hợp, định hướng cao."
  },
  {
    "id": "ch-thermochem-hess",
    "subject": "chemistry",
    "group": "physical",
    "level": 2,
    "title": {
      "vi": "Nhiệt hóa học: định luật Hess, năng lượng liên kết, Born–Haber",
      "en": "Thermochemistry: Hess law, bond energies, Born–Haber"
    },
    "summary": {
      "vi": "Enthalpy tạo thành, định luật Hess, tính ΔH từ năng lượng liên kết, chu trình Born–Haber và năng lượng mạng tinh thể.",
      "en": "Enthalpy of formation, Hess law, ΔH from bond energies, Born–Haber cycle and lattice energy."
    },
    "body": "## Enthalpy phản ứng\n$\\Delta H < 0$: tỏa nhiệt; $\\Delta H > 0$: thu nhiệt. Enthalpy tạo thành chuẩn $\\Delta_f H^\\circ$ của đơn chất bền bằng 0.\n$$\\Delta_r H^\\circ = \\sum \\nu\\,\\Delta_f H^\\circ(\\text{sản phẩm}) - \\sum \\nu\\,\\Delta_f H^\\circ(\\text{chất đầu}).$$\n\n## Định luật Hess\nHiệu ứng nhiệt chỉ phụ thuộc trạng thái đầu và cuối, không phụ thuộc đường đi. Có thể cộng, trừ, nhân các phương trình nhiệt hóa học như phương trình đại số.\n**Ví dụ.** Từ $C + O_2 \\to CO_2$ ($-393{,}5$ kJ) và $CO + \\frac12O_2 \\to CO_2$ ($-283{,}0$ kJ) suy ra $C + \\frac12O_2 \\to CO$: $\\Delta H = -393{,}5 + 283{,}0 = -110{,}5$ kJ.\n\n## Từ năng lượng liên kết\n(Cho chất khí) $\\Delta H \\approx \\sum E_{\\text{liên kết bị phá}} - \\sum E_{\\text{liên kết tạo thành}}$.\nVí dụ $H_2 + Cl_2 \\to 2HCl$: $436 + 243 - 2 \\cdot 432 = -185$ kJ.\n\n## Chu trình Born–Haber (NaCl)\n| Bước | $\\Delta H$ (kJ/mol) |\n|---|---|\n| Thăng hoa Na | $+107$ |\n| Ion hoá Na | $+496$ |\n| $\\frac12$ phân li $Cl_2$ | $+122$ |\n| Ái lực electron Cl | $-349$ |\n| Năng lượng mạng $U$ | $?$ |\n| Tổng = $\\Delta_f H$(NaCl) | $-411$ |\nSuy ra $U = -411 - (107 + 496 + 122 - 349) = -787$ kJ/mol.\n\n## Năng lượng mạng\nTỉ lệ với $\\frac{|z_+z_-|}{r_+ + r_-}$ (công thức Kapustinskii): ion điện tích lớn, bán kính nhỏ cho năng lượng mạng lớn, ví dụ MgO lớn hơn NaCl nhiều."
  },
  {
    "id": "ch-ph-buffer",
    "subject": "chemistry",
    "group": "physical",
    "level": 3,
    "title": {
      "vi": "pH chuyên sâu: đa axit, dung dịch đệm, chuẩn độ",
      "en": "Advanced pH: polyprotic acids, buffers, titrations"
    },
    "summary": {
      "vi": "Tính pH axit yếu, bazơ yếu, muối, dung dịch đệm Henderson–Hasselbalch, đa axit và đường cong chuẩn độ.",
      "en": "pH of weak acids, bases and salts, Henderson–Hasselbalch buffers, polyprotic acids and titration curves."
    },
    "body": "## Axit yếu và bazơ yếu\nAxit yếu HA nồng độ $C$, hằng số $K_a$: nếu $C/K_a > 400$ thì gần đúng\n$$[H^+] \\approx \\sqrt{K_a C}.$$\nBazơ yếu: $[OH^-] \\approx \\sqrt{K_b C}$, với $K_aK_b = K_w = 10^{-14}$ (cặp liên hợp, 25 °C).\n**Ví dụ.** $CH_3COOH$ 0,1 M, $K_a = 1{,}8\\times10^{-5}$: $[H^+] = 1{,}34\\times10^{-3}$, pH $\\approx 2{,}87$.\n\n## Dung dịch muối\n- Muối của axit yếu và bazơ mạnh (CH$_3$COONa): môi trường bazơ, $K_b = K_w/K_a$.\n- Muối của bazơ yếu và axit mạnh (NH$_4$Cl): môi trường axit.\n- Muối lưỡng tính (NaHCO$_3$): pH $\\approx \\frac{pK_{a1} + pK_{a2}}{2}$.\n\n## Dung dịch đệm\nHỗn hợp axit yếu và bazơ liên hợp:\n$$\\text{pH} = pK_a + \\log\\frac{[A^-]}{[HA]}.$$\nĐệm tốt nhất khi $[A^-] \\approx [HA]$, khoảng đệm pH $= pK_a \\pm 1$. Máu người là hệ đệm $H_2CO_3/HCO_3^-$ giữ pH khoảng 7,4.\n\n## Đa axit\n$H_3PO_4$ có $pK_{a1} = 2{,}15$, $pK_{a2} = 7{,}20$, $pK_{a3} = 12{,}35$. Khi các $K_a$ cách nhau nhiều ($> 10^4$), tính pH theo nấc đầu như axit đơn chức.\n\n## Chuẩn độ\n| Kiểu | pH tại điểm tương đương | Chỉ thị hợp |\n|---|---|---|\n| Axit mạnh – bazơ mạnh | 7 | Phenolphtalein hoặc metyl da cam |\n| Axit yếu – bazơ mạnh | > 7 | Phenolphtalein |\n| Bazơ yếu – axit mạnh | < 7 | Metyl da cam |\nTại **nửa điểm tương đương** của axit yếu: pH $= pK_a$."
  },
  {
    "id": "ch-crystal-structure",
    "subject": "chemistry",
    "group": "general",
    "level": 3,
    "title": {
      "vi": "Cấu trúc tinh thể và ô mạng",
      "en": "Crystal structures and unit cells"
    },
    "summary": {
      "vi": "Các kiểu mạng lập phương, số nguyên tử trong ô mạng, số phối trí, độ đặc khít, khối lượng riêng và tinh thể ion.",
      "en": "Cubic lattices, atoms per cell, coordination number, packing efficiency, density and ionic crystals."
    },
    "body": "## Ba kiểu mạng lập phương\n| Mạng | Số nguyên tử/ô | Số phối trí | Liên hệ $a$ và $r$ | Độ đặc khít |\n|---|---|---|---|---|\n| Lập phương đơn giản | 1 | 6 | $a = 2r$ | 52% |\n| Lập phương tâm khối (bcc) | 2 | 8 | $a\\sqrt3 = 4r$ | 68% |\n| Lập phương tâm diện (fcc) | 4 | 12 | $a\\sqrt2 = 4r$ | 74% |\nMạng lục phương đặc khít (hcp) cũng đặc khít 74%, số phối trí 12.\n\nĐếm nguyên tử: đỉnh góp $\\frac18$, tâm mặt góp $\\frac12$, giữa cạnh góp $\\frac14$, tâm khối góp 1.\n\n## Khối lượng riêng\n$$\\rho = \\frac{n \\cdot M}{N_A \\cdot a^3}$$\n($n$: số nguyên tử trong ô, $M$: khối lượng mol).\n**Ví dụ.** Cu (fcc), $a = 361$ pm, $M = 63{,}5$: $\\rho = \\frac{4 \\cdot 63{,}5}{6{,}022\\times10^{23}\\cdot(3{,}61\\times10^{-8})^3} \\approx 8{,}96$ g/cm³.\n\n## Lỗ trống\nTrong mạng fcc có 4 lỗ bát diện và 8 lỗ tứ diện mỗi ô. Ion nhỏ chui vào lỗ trống tạo tinh thể ion:\n| Tinh thể | Cấu trúc | Số phối trí |\n|---|---|---|\n| NaCl | Cl⁻ fcc, Na⁺ ở mọi lỗ bát diện | 6 : 6 |\n| CsCl | Lập phương đơn giản lồng nhau | 8 : 8 |\n| ZnS (sphalerit) | S²⁻ fcc, Zn²⁺ ở nửa số lỗ tứ diện | 4 : 4 |\n| CaF₂ (fluorit) | Ca²⁺ fcc, F⁻ ở mọi lỗ tứ diện | 8 : 4 |\n\n## Tỉ số bán kính\n$\\frac{r_+}{r_-}$ quyết định số phối trí: 0,225–0,414 (tứ diện, 4), 0,414–0,732 (bát diện, 6), trên 0,732 (lập phương, 8)."
  },
  {
    "id": "ch-stereochemistry",
    "subject": "chemistry",
    "group": "organic",
    "level": 3,
    "title": {
      "vi": "Hóa lập thể: đồng phân quang học và hình học",
      "en": "Stereochemistry: optical and geometric isomers"
    },
    "summary": {
      "vi": "Đồng phân cis/trans và E/Z, cacbon bất đối, quy tắc Cahn–Ingold–Prelog (R/S), đồng phân đối quang, dia, meso và cấu dạng.",
      "en": "Cis/trans and E/Z isomers, stereocentres, CIP rules (R/S), enantiomers, diastereomers, meso compounds and conformations."
    },
    "body": "## Đồng phân hình học\nXuất hiện ở liên kết đôi C=C (và vòng) khi mỗi C mang hai nhóm khác nhau.\n- **cis/trans**: hai nhóm giống nhau cùng phía hay khác phía.\n- **E/Z**: theo độ ưu tiên CIP; hai nhóm ưu tiên cao cùng phía là **Z**, khác phía là **E**.\n\n## Quy tắc ưu tiên Cahn–Ingold–Prelog\n1. Nguyên tử đính trực tiếp có số hiệu nguyên tử lớn hơn thì ưu tiên hơn: Br > Cl > O > N > C > H.\n2. Nếu bằng nhau, xét tiếp các nguyên tử ở lớp kế tiếp.\n3. Liên kết đôi, ba được tính như lặp lại nguyên tử: $-CH=O$ coi như C gắn (O, O, H).\n\n## Cacbon bất đối và cấu hình R/S\nCacbon gắn 4 nhóm khác nhau là trung tâm bất đối. Đặt nhóm ưu tiên thấp nhất ra sau, nhìn thứ tự 1 → 2 → 3: theo chiều kim đồng hồ là **R**, ngược chiều là **S**.\n\n## Các loại đồng phân lập thể\n| Loại | Đặc điểm |\n|---|---|\n| Đối quang (enantiomer) | Ảnh gương không chồng khít; tính chất vật lý giống nhau trừ chiều quay mặt phẳng ánh sáng phân cực |\n| Dia (diastereomer) | Đồng phân lập thể không phải ảnh gương; tính chất khác nhau |\n| Meso | Có trung tâm bất đối nhưng có mặt phẳng đối xứng nên không quang hoạt |\nHợp chất có $n$ trung tâm bất đối có tối đa $2^n$ đồng phân lập thể (ít hơn nếu có dạng meso, ví dụ axit tactric có 3).\n\nHỗn hợp racemic (50:50 hai đối quang) không quang hoạt.\n\n## Cấu dạng\n- Etan: dạng xen kẽ bền hơn dạng che khuất (khoảng 12 kJ/mol).\n- Xiclohexan: dạng ghế bền nhất; nhóm thế lớn ưu tiên vị trí **equatorial** để tránh tương tác 1,3-diaxial."
  },
  {
    "id": "ch-aromatic",
    "subject": "chemistry",
    "group": "organic",
    "level": 3,
    "title": {
      "vi": "Hợp chất thơm và phản ứng thế electrophin",
      "en": "Aromatic compounds and electrophilic substitution"
    },
    "summary": {
      "vi": "Quy tắc Hückel, cơ chế thế electrophin thơm SEAr, nhóm thế định hướng ortho/para và meta, hoạt hoá và phản hoạt hoá.",
      "en": "Hückel rule, SEAr mechanism, ortho/para and meta directors, activating and deactivating groups."
    },
    "body": "## Tính thơm (quy tắc Hückel)\nHợp chất vòng, phẳng, liên hợp hoàn toàn và có $4n + 2$ electron π thì thơm (bền đặc biệt). Ví dụ benzen (6), naphtalen (10), anion xiclopentađienyl (6), pyriđin, pyrol, furan.\nCó $4n$ electron π thì phản thơm (kém bền), ví dụ xiclobutađien.\n\n## Cơ chế thế electrophin thơm (SEAr)\n1. Tạo tác nhân electrophin $E^+$ (ví dụ $NO_2^+$ từ $HNO_3/H_2SO_4$, $Br^+$ từ $Br_2/FeBr_3$).\n2. $E^+$ tấn công vòng tạo cation arenium (phức σ), bước chậm.\n3. Tách $H^+$ khôi phục hệ thơm.\n| Phản ứng | Tác nhân |\n|---|---|\n| Nitro hoá | $HNO_3$ / $H_2SO_4$ đặc |\n| Halogen hoá | $X_2$ / $FeX_3$ |\n| Sunfo hoá | $H_2SO_4$ đặc (thuận nghịch) |\n| Ankyl hoá Friedel–Crafts | $RCl$ / $AlCl_3$ |\n| Axyl hoá Friedel–Crafts | $RCOCl$ / $AlCl_3$ |\n\n## Định hướng nhóm thế\n| Nhóm | Ảnh hưởng | Định hướng |\n|---|---|---|\n| $-OH$, $-NH_2$, $-OR$, $-R$ | Hoạt hoá (đẩy electron) | ortho, para |\n| $-F, -Cl, -Br, -I$ | Phản hoạt hoá yếu | ortho, para |\n| $-NO_2$, $-COOH$, $-CHO$, $-CN$, $-SO_3H$ | Phản hoạt hoá mạnh | meta |\nVí dụ: phenol phản ứng với nước brom ngay ở nhiệt độ thường tạo 2,4,6-tribromphenol kết tủa trắng; nitrobenzen nitro hoá tiếp cho m-đinitrobenzen.\n\n## Lưu ý tổng hợp\nThứ tự đưa nhóm thế vào quyết định sản phẩm. Muốn m-bromnitrobenzen: nitro hoá trước rồi brom hoá. Muốn p-bromnitrobenzen: brom hoá trước."
  },
  {
    "id": "ch-organic-synthesis",
    "subject": "chemistry",
    "group": "organic",
    "level": 3,
    "title": {
      "vi": "Tổng hợp hữu cơ và phản ứng tên riêng",
      "en": "Organic synthesis and named reactions"
    },
    "summary": {
      "vi": "Phân tích ngược (retrosynthesis), chuyển hoá nhóm chức, tạo liên kết C–C (Grignard, aldol, Diels–Alder, Wittig) và nhóm bảo vệ.",
      "en": "Retrosynthesis, functional group interconversion, C–C bond formation (Grignard, aldol, Diels–Alder, Wittig) and protecting groups."
    },
    "body": "## Phân tích ngược\nĐi từ sản phẩm về chất đầu đơn giản: \"cắt\" liên kết thành các mẩu (synthon) ứng với tác nhân có thật. Ưu tiên cắt ở gần nhóm chức.\n\n## Tạo liên kết C–C\n| Phản ứng | Ý chính | Sản phẩm |\n|---|---|---|\n| Grignard | $RMgX$ cộng vào C=O | Ancol (bậc 1 từ HCHO, bậc 2 từ anđehit, bậc 3 từ xeton) |\n| Aldol | Enolat cộng vào anđehit/xeton | β-hiđroxi cacbonyl, tách nước thành enon |\n| Claisen | Enolat este thế vào este | β-xeto este |\n| Diels–Alder | Đien + đienophin, cộng [4+2] | Vòng 6 cạnh, giữ lập thể |\n| Wittig | Ylit photpho + C=O | Anken ở đúng vị trí C=O |\n| Friedel–Crafts | $RCl$ hoặc $RCOCl$ / $AlCl_3$ | Gắn nhóm vào vòng thơm |\n\n## Chuyển hoá nhóm chức hay dùng\n- Ancol bậc 1 → anđehit (PCC) → axit ($KMnO_4$, $K_2Cr_2O_7$).\n- Xeton → ancol bậc 2 ($NaBH_4$, $LiAlH_4$).\n- Ancol → dẫn xuất halogen ($SOCl_2$, $PBr_3$).\n- Nitrin thuỷ phân thành axit; khử thành amin ($LiAlH_4$).\n- Anken + $HBr$: Markovnikov; có peoxit: anti-Markovnikov. Hiđrobo hoá – oxi hoá: ancol anti-Markovnikov.\n\n## Nhóm bảo vệ\nChe tạm một nhóm chức để nó không phản ứng: anđehit/xeton bảo vệ bằng axetal (etylen glicol, $H^+$), ancol bằng ete silyl (TBDMS), amin bằng Boc. Gỡ bảo vệ sau khi xong bước cần thiết.\n\n## Chọn lọc\nHóa chọn lọc (nhóm chức nào phản ứng), vị trí chọn lọc (ở đâu) và lập thể chọn lọc (cấu hình nào). Ví dụ $NaBH_4$ khử anđehit/xeton nhưng không khử este."
  }
];

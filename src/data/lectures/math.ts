import type { Lecture } from './types';

export const MATH_LECTURES: Lecture[] = [
  {
    id: 'inequalities',
    subject: 'math',
    group: 'inequality',
    level: 2,
    title: { vi: 'Bất đẳng thức kinh điển: AM-GM, Cauchy-Schwarz', en: 'Classical inequalities: AM-GM, Cauchy-Schwarz' },
    summary: {
      vi: 'Phát biểu, chứng minh và cách dùng AM-GM, Cauchy-Schwarz, Bernoulli.',
      en: 'Statements, proofs and uses of AM-GM, Cauchy-Schwarz and Bernoulli.',
    },
    body: `## Bất đẳng thức AM-GM
> **Định lý.** Với $a_1, \\dots, a_n \\ge 0$:
> $$\\frac{a_1 + a_2 + \\dots + a_n}{n} \\ge \\sqrt[n]{a_1 a_2 \\cdots a_n}$$
> Dấu bằng xảy ra khi và chỉ khi $a_1 = a_2 = \\dots = a_n$.

**Chứng minh cho $n = 2$:** $(\\sqrt a - \\sqrt b)^2 \\ge 0 \\iff a + b \\ge 2\\sqrt{ab}$.

**Ví dụ.** Với $x > 0$: $x + \\dfrac{1}{x} \\ge 2$, dấu bằng khi $x = 1$.

## Bất đẳng thức Cauchy-Schwarz
> **Định lý.** Với mọi số thực $a_i, b_i$:
> $$\\left(\\sum a_i b_i\\right)^2 \\le \\left(\\sum a_i^2\\right)\\left(\\sum b_i^2\\right)$$
> Dấu bằng khi hai bộ số tỉ lệ.

**Chứng minh.** Tam thức $f(t) = \\sum (a_i t - b_i)^2 \\ge 0$ với mọi $t$, nên biệt thức $\\Delta \\le 0$, chính là bất đẳng thức cần chứng minh.

**Dạng Engel (Titu):** $\\displaystyle \\sum \\frac{a_i^2}{b_i} \\ge \\frac{(\\sum a_i)^2}{\\sum b_i}$ với $b_i > 0$.

## Bất đẳng thức Bernoulli
> Với $x \\ge -1$ và $n$ nguyên dương: $(1 + x)^n \\ge 1 + nx$.

Chứng minh bằng quy nạp theo $n$.

## Chiến lược
- Đoán điểm rơi (dấu bằng) trước, rồi chọn cách tách số hạng cho AM-GM.
- Chuẩn hoá khi bất đẳng thức thuần nhất, ví dụ giả sử $a + b + c = 1$.`,
  },
  {
    id: 'vieta-polynomials',
    subject: 'math',
    group: 'algebra',
    level: 1,
    title: { vi: 'Đa thức, định lý Viète và Bézout', en: 'Polynomials, Vieta and Bézout' },
    summary: {
      vi: 'Công thức nghiệm bậc hai, định lý Viète, định lý Bézout về phép chia đa thức.',
      en: 'Quadratic formula, Vieta’s formulas and the polynomial remainder theorem.',
    },
    body: `## Phương trình bậc hai
$ax^2 + bx + c = 0$ với $a \\ne 0$ có biệt thức $\\Delta = b^2 - 4ac$.
$$x_{1,2} = \\frac{-b \\pm \\sqrt{\\Delta}}{2a}$$
- $\\Delta > 0$: hai nghiệm thực phân biệt. $\\Delta = 0$: nghiệm kép. $\\Delta < 0$: hai nghiệm phức liên hợp.

## Định lý Viète
> **Định lý.** Nếu $x_1, x_2$ là nghiệm của $ax^2 + bx + c = 0$ thì
> $$x_1 + x_2 = -\\frac{b}{a}, \\qquad x_1 x_2 = \\frac{c}{a}$$

Tổng quát cho bậc $n$: tổng các nghiệm bằng $-\\dfrac{a_{n-1}}{a_n}$, tích các nghiệm bằng $(-1)^n \\dfrac{a_0}{a_n}$.

**Ví dụ.** $x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1x_2$.

## Định lý Bézout
> **Định lý.** Số dư khi chia đa thức $P(x)$ cho $x - a$ bằng $P(a)$. Đặc biệt, $a$ là nghiệm của $P$ khi và chỉ khi $P(x)$ chia hết cho $x - a$.

**Hệ quả.** Đa thức bậc $n$ có không quá $n$ nghiệm. Nghiệm hữu tỉ $\\dfrac{p}{q}$ (tối giản) của đa thức hệ số nguyên phải có $p \\mid a_0$ và $q \\mid a_n$.

## Định lý cơ bản của đại số
> Mọi đa thức bậc $n \\ge 1$ hệ số phức có đúng $n$ nghiệm phức (kể cả bội).`,
  },
  {
    id: 'number-theory',
    subject: 'math',
    group: 'number',
    level: 2,
    title: { vi: 'Đồng dư, Fermat nhỏ, Euler, Bézout', en: 'Congruences, Fermat, Euler, Bézout' },
    summary: {
      vi: 'Phép đồng dư, bổ đề Bézout, định lý Fermat nhỏ, định lý Euler, định lý thặng dư Trung Hoa.',
      en: 'Congruences, Bézout’s lemma, Fermat’s little theorem, Euler’s theorem, CRT.',
    },
    practice: ['count-primes', 'gcd-lcm', 'pow-mod'],
    body: `## Đồng dư
$a \\equiv b \\pmod m$ nghĩa là $m \\mid a - b$. Đồng dư giữ được phép cộng, trừ, nhân và lũy thừa.

## Bổ đề Bézout
> **Bổ đề.** Với $a, b$ không cùng bằng 0, tồn tại số nguyên $x, y$ sao cho $ax + by = \\gcd(a, b)$.

**Hệ quả.** Phương trình $ax + by = c$ có nghiệm nguyên khi và chỉ khi $\\gcd(a, b) \\mid c$. Tìm $x, y$ bằng thuật toán Euclid mở rộng.

## Định lý cơ bản của số học
> Mọi số nguyên $n > 1$ phân tích được duy nhất thành tích các số nguyên tố (không kể thứ tự).

Nếu $n = p_1^{e_1}\\cdots p_k^{e_k}$ thì số ước là $(e_1 + 1)\\cdots(e_k + 1)$.

## Định lý Fermat nhỏ và Euler
> **Fermat.** Nếu $p$ nguyên tố và $p \\nmid a$ thì $a^{p-1} \\equiv 1 \\pmod p$.

> **Euler.** Nếu $\\gcd(a, m) = 1$ thì $a^{\\varphi(m)} \\equiv 1 \\pmod m$, với $\\varphi(m) = m\\prod_{p \\mid m}\\left(1 - \\frac{1}{p}\\right)$.

**Ví dụ.** Tìm chữ số tận cùng của $3^{2026}$: $\\varphi(10) = 4$, $2026 \\equiv 2 \\pmod 4$, nên $3^{2026} \\equiv 3^2 = 9 \\pmod{10}$.

## Định lý thặng dư Trung Hoa
> Nếu $m_1, \\dots, m_k$ đôi một nguyên tố cùng nhau thì hệ $x \\equiv a_i \\pmod{m_i}$ có nghiệm duy nhất theo modulo $m_1 m_2 \\cdots m_k$.

## Định lý Wilson
> $p$ là số nguyên tố khi và chỉ khi $(p-1)! \\equiv -1 \\pmod p$.`,
  },
  {
    id: 'combinatorics',
    subject: 'math',
    group: 'combinatorics',
    level: 1,
    title: { vi: 'Tổ hợp: hoán vị, chỉnh hợp, nhị thức Newton', en: 'Combinatorics: permutations, binomial theorem' },
    summary: {
      vi: 'Quy tắc cộng và nhân, hoán vị, chỉnh hợp, tổ hợp, nhị thức Newton, nguyên lý Dirichlet, bao hàm loại trừ.',
      en: 'Sum and product rules, permutations, combinations, binomial theorem, pigeonhole, inclusion-exclusion.',
    },
    body: `## Các công thức đếm
- Hoán vị: $P_n = n!$
- Chỉnh hợp chập $k$: $A_n^k = \\dfrac{n!}{(n-k)!}$
- Tổ hợp chập $k$: $C_n^k = \\dbinom{n}{k} = \\dfrac{n!}{k!(n-k)!}$

> **Hằng đẳng thức Pascal.** $\\dbinom{n}{k} = \\dbinom{n-1}{k-1} + \\dbinom{n-1}{k}$

## Nhị thức Newton
$$(a + b)^n = \\sum_{k=0}^{n} \\binom{n}{k} a^{n-k} b^k$$
**Hệ quả.** Cho $a = b = 1$: $\\sum_k \\binom{n}{k} = 2^n$.

## Nguyên lý Dirichlet (chuồng bồ câu)
> Nhốt $n + 1$ con thỏ vào $n$ chuồng thì có chuồng chứa ít nhất 2 con. Tổng quát: có chuồng chứa ít nhất $\\left\\lceil \\frac{N}{k} \\right\\rceil$ con.

**Ví dụ.** Trong 13 người có ít nhất 2 người sinh cùng tháng.

## Nguyên lý bao hàm loại trừ
$$|A \\cup B \\cup C| = |A| + |B| + |C| - |A\\cap B| - |B\\cap C| - |C \\cap A| + |A\\cap B\\cap C|$$

## Chia kẹo Euler
Số nghiệm nguyên không âm của $x_1 + \\dots + x_k = n$ là $\\dbinom{n + k - 1}{k - 1}$.`,
  },
  {
    id: 'triangle-theorems',
    subject: 'math',
    group: 'geometry',
    level: 1,
    title: { vi: 'Hệ thức trong tam giác: Pythagoras, sin, cos, Heron', en: 'Triangle theorems: Pythagoras, sines, cosines, Heron' },
    summary: {
      vi: 'Định lý Pythagoras, định lý sin, định lý cos, các công thức diện tích và đường trung tuyến.',
      en: 'Pythagoras, law of sines, law of cosines, area formulas and medians.',
    },
    body: `## Định lý Pythagoras
> Tam giác $ABC$ vuông tại $C$ khi và chỉ khi $a^2 + b^2 = c^2$.

## Định lý cos
> $$c^2 = a^2 + b^2 - 2ab\\cos C$$

Khi $C = 90^\\circ$ ta được lại định lý Pythagoras. Dùng để tính cạnh khi biết hai cạnh và góc xen giữa, hoặc tính góc khi biết ba cạnh.

## Định lý sin
> $$\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C} = 2R$$
> với $R$ là bán kính đường tròn ngoại tiếp.

## Công thức diện tích
- $S = \\dfrac{1}{2} a h_a = \\dfrac{1}{2}ab\\sin C$
- $S = \\dfrac{abc}{4R} = pr$, với $p$ là nửa chu vi và $r$ là bán kính đường tròn nội tiếp.
- **Heron:** $S = \\sqrt{p(p-a)(p-b)(p-c)}$

## Đường trung tuyến
$$m_a^2 = \\frac{2b^2 + 2c^2 - a^2}{4}$$

## Ví dụ
Tam giác có $a = 13, b = 14, c = 15$: $p = 21$, $S = \\sqrt{21 \\cdot 8 \\cdot 7 \\cdot 6} = 84$, $R = \\dfrac{13 \\cdot 14 \\cdot 15}{4 \\cdot 84} = \\dfrac{65}{8}$.`,
  },
  {
    id: 'circle-theorems',
    subject: 'math',
    group: 'geometry',
    level: 2,
    title: { vi: 'Đường tròn: góc nội tiếp, phương tích, Ptolemy', en: 'Circles: inscribed angles, power of a point, Ptolemy' },
    summary: {
      vi: 'Góc nội tiếp, tứ giác nội tiếp, tiếp tuyến, phương tích, định lý Ptolemy, đường thẳng Euler.',
      en: 'Inscribed angles, cyclic quadrilaterals, tangents, power of a point, Ptolemy, Euler line.',
    },
    body: `## Góc nội tiếp
> **Định lý.** Góc nội tiếp bằng nửa góc ở tâm cùng chắn một cung. Các góc nội tiếp cùng chắn một cung thì bằng nhau; góc nội tiếp chắn nửa đường tròn là góc vuông.

## Tứ giác nội tiếp
> Tứ giác lồi $ABCD$ nội tiếp khi và chỉ khi $\\angle A + \\angle C = 180^\\circ$.

## Tiếp tuyến
- Tiếp tuyến vuông góc với bán kính tại tiếp điểm.
- Hai tiếp tuyến kẻ từ một điểm bên ngoài có độ dài bằng nhau.
- Góc tạo bởi tiếp tuyến và dây cung bằng góc nội tiếp chắn cung đó.

## Phương tích của một điểm
> Với điểm $M$ và đường tròn $(O, R)$, mọi cát tuyến qua $M$ cắt đường tròn tại $A, B$ thỏa
> $$\\overline{MA}\\cdot\\overline{MB} = MO^2 - R^2$$
Nếu $MT$ là tiếp tuyến thì $MT^2 = MA \\cdot MB$.

## Định lý Ptolemy
> Tứ giác $ABCD$ nội tiếp thì $AC \\cdot BD = AB \\cdot CD + AD \\cdot BC$.

## Đường thẳng Euler
> Trong mọi tam giác, trực tâm $H$, trọng tâm $G$ và tâm ngoại tiếp $O$ thẳng hàng, và $\\overrightarrow{OH} = 3\\overrightarrow{OG}$.

Hãy thử dựng các định lý này trong **Bảng vẽ hình** và kéo các điểm để kiểm chứng.`,
  },
  {
    id: 'vectors-analytic',
    subject: 'math',
    group: 'geometry',
    level: 1,
    title: { vi: 'Vectơ và hình học giải tích', en: 'Vectors and analytic geometry' },
    summary: {
      vi: 'Tích vô hướng, phương trình đường thẳng, khoảng cách, phương trình đường tròn và conic.',
      en: 'Dot product, line equations, distances, circle and conic equations.',
    },
    body: `## Tích vô hướng
$$\\vec u \\cdot \\vec v = x_1x_2 + y_1y_2 = |\\vec u||\\vec v|\\cos\\theta$$
Hai vectơ vuông góc khi và chỉ khi tích vô hướng bằng 0.

## Đường thẳng
- Phương trình tổng quát: $ax + by + c = 0$, vectơ pháp tuyến $\\vec n = (a, b)$.
- Khoảng cách từ $M(x_0, y_0)$:
$$d = \\frac{|ax_0 + by_0 + c|}{\\sqrt{a^2 + b^2}}$$

## Đường tròn
$(x - a)^2 + (y - b)^2 = R^2$, tâm $I(a, b)$. Đường thẳng tiếp xúc đường tròn khi khoảng cách từ tâm đến nó bằng $R$.

## Ba đường conic
- **Elip:** $\\dfrac{x^2}{a^2} + \\dfrac{y^2}{b^2} = 1$, tổng khoảng cách đến hai tiêu điểm bằng $2a$.
- **Hypebol:** $\\dfrac{x^2}{a^2} - \\dfrac{y^2}{b^2} = 1$, hiệu khoảng cách bằng $2a$.
- **Parabol:** $y^2 = 2px$, khoảng cách đến tiêu điểm bằng khoảng cách đến đường chuẩn.

> **Tâm sai.** $e = c/a$; elip có $e < 1$, parabol $e = 1$, hypebol $e > 1$.`,
  },
  {
    id: 'limits-derivatives',
    subject: 'math',
    group: 'analysis',
    level: 1,
    title: { vi: 'Giới hạn và đạo hàm', en: 'Limits and derivatives' },
    summary: {
      vi: 'Định nghĩa giới hạn, các giới hạn cơ bản, quy tắc đạo hàm, quy tắc L’Hôpital.',
      en: 'Limit definition, fundamental limits, differentiation rules, L’Hôpital’s rule.',
    },
    body: `## Định nghĩa
> $\\lim_{x \\to a} f(x) = L$ nếu với mọi $\\varepsilon > 0$ tồn tại $\\delta > 0$ sao cho $0 < |x - a| < \\delta \\Rightarrow |f(x) - L| < \\varepsilon$.

## Các giới hạn cơ bản
$$\\lim_{x\\to 0}\\frac{\\sin x}{x} = 1, \\qquad \\lim_{x\\to\\infty}\\left(1 + \\frac{1}{x}\\right)^x = e, \\qquad \\lim_{x\\to 0}\\frac{e^x - 1}{x} = 1$$

## Đạo hàm
$$f'(x) = \\lim_{h \\to 0}\\frac{f(x + h) - f(x)}{h}$$
Ý nghĩa hình học: hệ số góc của tiếp tuyến. Ý nghĩa vật lý: vận tốc tức thời.

## Quy tắc tính
- $(uv)' = u'v + uv'$, $\\left(\\dfrac{u}{v}\\right)' = \\dfrac{u'v - uv'}{v^2}$
- Hàm hợp: $(f(g(x)))' = f'(g(x))\\cdot g'(x)$
- $(x^n)' = nx^{n-1}$, $(e^x)' = e^x$, $(\\ln x)' = \\dfrac{1}{x}$, $(\\sin x)' = \\cos x$, $(\\cos x)' = -\\sin x$

## Quy tắc L'Hôpital
> Nếu $\\lim \\dfrac{f}{g}$ có dạng $\\dfrac{0}{0}$ hoặc $\\dfrac{\\infty}{\\infty}$ và $\\lim \\dfrac{f'}{g'}$ tồn tại thì $\\lim \\dfrac{f}{g} = \\lim \\dfrac{f'}{g'}$.

**Ví dụ.** $\\lim_{x\\to 0}\\dfrac{1 - \\cos x}{x^2} = \\lim_{x\\to 0}\\dfrac{\\sin x}{2x} = \\dfrac{1}{2}$.

Thử ngay trong công cụ **Giải tích LaTeX**.`,
  },
  {
    id: 'mean-value',
    subject: 'math',
    group: 'analysis',
    level: 2,
    title: { vi: 'Định lý giá trị trung bình: Rolle, Lagrange', en: 'Mean value theorems: Rolle, Lagrange' },
    summary: {
      vi: 'Định lý Rolle, Lagrange, giá trị trung gian, ứng dụng xét tính đơn điệu và chứng minh bất đẳng thức.',
      en: 'Rolle, Lagrange and intermediate value theorems; monotonicity and inequalities.',
    },
    body: `## Định lý giá trị trung gian
> Nếu $f$ liên tục trên $[a, b]$ và $f(a)\\cdot f(b) < 0$ thì tồn tại $c \\in (a, b)$ với $f(c) = 0$.

Đây là cơ sở của phương pháp chia đôi trong công cụ **Giải số**.

## Định lý Rolle
> Nếu $f$ liên tục trên $[a, b]$, khả vi trên $(a, b)$ và $f(a) = f(b)$ thì tồn tại $c \\in (a, b)$ với $f'(c) = 0$.

## Định lý Lagrange
> Nếu $f$ liên tục trên $[a, b]$ và khả vi trên $(a, b)$ thì tồn tại $c \\in (a, b)$ với
> $$f'(c) = \\frac{f(b) - f(a)}{b - a}$$

**Hệ quả.** Nếu $f' > 0$ trên một khoảng thì $f$ đồng biến trên khoảng đó.

**Ví dụ chứng minh.** Với $0 < a < b$: $\\dfrac{b - a}{b} < \\ln\\dfrac{b}{a} < \\dfrac{b - a}{a}$. Áp dụng Lagrange cho $\\ln x$: $\\ln b - \\ln a = \\dfrac{b - a}{c}$ với $a < c < b$.

## Khai triển Taylor
$$f(x) = \\sum_{k=0}^{n}\\frac{f^{(k)}(a)}{k!}(x - a)^k + R_n(x)$$
Ví dụ: $e^x = 1 + x + \\dfrac{x^2}{2!} + \\dfrac{x^3}{3!} + \\dots$`,
  },
  {
    id: 'integrals',
    subject: 'math',
    group: 'analysis',
    level: 2,
    title: { vi: 'Tích phân: Newton–Leibniz, đổi biến, từng phần', en: 'Integrals: Newton–Leibniz, substitution, by parts' },
    summary: {
      vi: 'Nguyên hàm cơ bản, định lý cơ bản của giải tích, đổi biến, tích phân từng phần, ứng dụng diện tích, thể tích.',
      en: 'Basic antiderivatives, fundamental theorem of calculus, substitution, by parts, areas and volumes.',
    },
    body: `## Định lý cơ bản của giải tích
> Nếu $f$ liên tục trên $[a, b]$ và $F' = f$ thì
> $$\\int_a^b f(x)\\,dx = F(b) - F(a)$$

## Bảng nguyên hàm cơ bản
- $\\int x^n\\,dx = \\dfrac{x^{n+1}}{n+1} + C$ với $n \\ne -1$; $\\int \\dfrac{dx}{x} = \\ln|x| + C$
- $\\int e^x\\,dx = e^x + C$, $\\int \\sin x\\,dx = -\\cos x + C$, $\\int \\cos x\\,dx = \\sin x + C$
- $\\int \\dfrac{dx}{1 + x^2} = \\arctan x + C$

## Đổi biến
$$\\int f(g(x))g'(x)\\,dx = \\int f(u)\\,du, \\quad u = g(x)$$
**Ví dụ.** $\\int 2x e^{x^2}dx = e^{x^2} + C$.

## Tích phân từng phần
$$\\int u\\,dv = uv - \\int v\\,du$$
**Ví dụ.** $\\int x\\cos x\\,dx = x\\sin x + \\cos x + C$ (chọn $u = x$, $dv = \\cos x\\,dx$).

## Ứng dụng
- Diện tích giữa hai đường: $S = \\int_a^b |f(x) - g(x)|\\,dx$
- Thể tích khối tròn xoay quanh $Ox$: $V = \\pi\\int_a^b f(x)^2\\,dx$

Công cụ **Giải tích LaTeX** tìm được nguyên hàm của nhiều dạng trên và kiểm tra lại bằng đạo hàm.`,
  },
];

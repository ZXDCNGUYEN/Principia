from mlib import lec

# ---------------- ĐẠI SỐ ----------------
lec('m-interpolation-newton', 'algebra', 2, 'Nội suy Lagrange và hằng đẳng thức Newton', 'Lagrange interpolation and Newton identities',
 'Dựng đa thức qua các điểm cho trước, sai phân, và liên hệ giữa tổng lũy thừa với hệ số đa thức.',
 'Building a polynomial through points, finite differences, and power sums vs coefficients.', r'''
## Nội suy Lagrange
Qua $n+1$ điểm $(x_i, y_i)$ với $x_i$ phân biệt có **đúng một** đa thức bậc $\le n$:
> $$P(x) = \sum_{i=0}^{n} y_i \prod_{j \ne i} \frac{x - x_j}{x_i - x_j}.$$

**Bài toán kinh điển.** $P$ bậc $n$ thỏa $P(k) = \frac{k}{k+1}$ với $k = 0, \dots, n$. Tính $P(n+1)$.
Xét $Q(x) = (x+1)P(x) - x$, bậc $n+1$, có nghiệm $0, 1, \dots, n$, nên $Q(x) = c\,x(x-1)\cdots(x-n)$. Thay $x = -1$: $c = \frac{(-1)^{n+1}}{(n+1)!}$. Suy ra $P(n+1) = \frac{n + 1 + (-1)^{n+1}}{n+2}$.

## Sai phân
$\Delta P(x) = P(x+1) - P(x)$ làm giảm bậc đi 1. Sai phân cấp $n$ của đa thức bậc $n$ là hằng số $n!\,a_n$:
$$\sum_{k=0}^{n} (-1)^{n-k}\binom{n}{k} P(k) = n!\,a_n.$$

## Hằng đẳng thức Newton
Với các nghiệm $x_1, \dots, x_n$, đặt $p_k = \sum x_i^k$ và $e_k$ là đa thức đối xứng sơ cấp (hệ số Viète). Khi đó
> $$p_k - e_1 p_{k-1} + e_2 p_{k-2} - \cdots + (-1)^{k-1} e_{k-1} p_1 + (-1)^k k\, e_k = 0.$$

**Ví dụ.** $x + y = 3$, $xy = 1$: $p_2 = e_1 p_1 - 2e_2 = 9 - 2 = 7$, $p_3 = e_1 p_2 - e_2 p_1 = 21 - 3 = 18$.
''', [
 ('Qua 4 điểm phân biệt hoành độ có duy nhất đa thức bậc tối đa?', ['2', '3', '4', '5'], 1, '$n+1$ điểm xác định đa thức bậc $\\le n$.'),
 ('$x+y=3, xy=1$ thì $x^2+y^2$ bằng?', ['7', '9', '8', '5'], 0, '$9 - 2 = 7$.'),
 ('Sai phân cấp 3 của $P(x)=2x^3+x$ bằng?', ['6', '12', '2', '0'], 1, '$3!\\cdot 2 = 12$.'),
])

lec('m-functional-equations', 'algebra', 3, 'Phương trình hàm', 'Functional equations',
 'Các kỹ thuật thế biến, tính đơn ánh/toàn ánh, phương trình Cauchy và các bài mẫu.',
 'Substitutions, injectivity/surjectivity, Cauchy equation and model problems.', r'''
## Phương trình Cauchy
> $f(x+y) = f(x) + f(y)$ trên $\mathbb Q$ có nghiệm duy nhất $f(x) = cx$. Trên $\mathbb R$, thêm một điều kiện như **liên tục**, **đơn điệu** hoặc **bị chặn trên một khoảng** thì cũng chỉ có $f(x) = cx$.

Các biến thể: $f(x+y)=f(x)f(y) \Rightarrow f = a^x$; $f(xy) = f(x)+f(y) \Rightarrow f = c\ln x$; $f(xy) = f(x)f(y) \Rightarrow f = x^c$.

## Bộ kỹ thuật cơ bản
1. **Thế giá trị đặc biệt:** $x = y = 0$, $y = -x$, $y = x$, $y = 1$…
2. **Đơn ánh:** chứng minh $f(a) = f(b) \Rightarrow a = b$, rồi "bỏ $f$" hai vế.
3. **Toàn ánh:** tìm $a$ với $f(a) = 0$ hoặc mọi giá trị đều đạt được.
4. **Tìm điểm cố định**, xét tính chẵn lẻ, tuần hoàn.
5. **Đoán nghiệm** (thường là $f(x) = x$, $f(x) = 0$, $f(x) = x^2$, $f(x) = c$) rồi chứng minh duy nhất.

## Ví dụ
Tìm $f:\mathbb R\to\mathbb R$ với $f(x + f(y)) = f(x) + y$.
- Với $x = 0$: $f(f(y)) = f(0) + y$, nên $f$ là song ánh.
- Có $a$ với $f(a) = 0$. Thế $y = a$: $f(x) = f(x) + a$, nên $a = 0$, $f(0) = 0$ và $f(f(y)) = y$.
- Thế $x = f(z)$: $f(f(z) + f(y)) = z + y$, áp $f$: $f(z) + f(y) = f(z+y)$ (Cauchy). Kết hợp $f(f(y))=y$ và chặn… thu được $f(x) = x$ hoặc $f(x) = -x$.

## Lưu ý trình bày
Luôn **thử lại** nghiệm tìm được vào phương trình ban đầu.
''', [
 ('Hàm liên tục thỏa $f(x+y)=f(x)+f(y)$ có dạng?', ['$f(x)=x^2$', '$f(x)=cx$', '$f(x)=c$', '$f(x)=e^x$'], 1, 'Phương trình Cauchy.'),
 ('Từ $f(f(y)) = y + c$ suy ra $f$ là?', ['Chỉ đơn ánh', 'Chỉ toàn ánh', 'Song ánh', 'Hằng'], 2, 'Vế phải nhận mọi giá trị và phân biệt.'),
 ('Hàm liên tục thỏa $f(x+y)=f(x)f(y)$, $f\\not\\equiv0$ có dạng?', ['$a^x$', '$x^a$', '$\\log x$', '$ax$'], 0, 'Biến thể mũ của Cauchy.'),
])

lec('m-complex-numbers', 'algebra', 2, 'Số phức và căn của đơn vị', 'Complex numbers and roots of unity',
 'Dạng lượng giác, công thức Moivre, căn bậc n của đơn vị và ứng dụng vào tổ hợp, hình học.',
 'Polar form, De Moivre, roots of unity and applications to combinatorics and geometry.', r'''
## Dạng đại số và lượng giác
$z = a + bi = r(\cos\varphi + i\sin\varphi) = re^{i\varphi}$, với $r = |z| = \sqrt{a^2 + b^2}$.
> **Moivre:** $\left(r(\cos\varphi + i\sin\varphi)\right)^n = r^n(\cos n\varphi + i \sin n\varphi)$.

Nhân hai số phức: nhân mô-đun, cộng góc. Đây là phép **quay và co giãn** trong mặt phẳng.

## Căn bậc n của đơn vị
Nghiệm của $z^n = 1$ là $\omega^k$ với $\omega = e^{2\pi i/n}$, $k = 0,\dots,n-1$.
> $$\sum_{k=0}^{n-1} \omega^{jk} = \begin{cases} n & n \mid j \\ 0 & n \nmid j\end{cases}$$

## Bộ lọc căn của đơn vị (roots of unity filter)
Tính $\sum_{3 \mid k} \binom{n}{k}$: với $\omega = e^{2\pi i/3}$,
$$\sum_{3\mid k}\binom nk = \frac{(1+1)^n + (1+\omega)^n + (1+\omega^2)^n}{3} = \frac{2^n + 2\cos(n\pi/3)}{3}.$$

## Ứng dụng hình học
- Điểm $A, B, C$ thẳng hàng $\iff \frac{c - a}{b - a} \in \mathbb R$.
- Tam giác $ABC$ đều (thuận chiều) $\iff a + \omega b + \omega^2 c = 0$.
- Quay điểm $z$ quanh $z_0$ góc $\theta$: $z' = z_0 + (z - z_0)e^{i\theta}$.

## Lượng giác
$\cos n\theta$, $\sin n\theta$ khai triển từ $(\cos\theta + i\sin\theta)^n$; ví dụ $\cos 3\theta = 4\cos^3\theta - 3\cos\theta$.
''', [
 ('$(1+i)^8$ bằng?', ['16', '-16', '16i', '8'], 0, '$(\\sqrt2)^8 e^{2\\pi i} = 16$.'),
 ('Tổng các căn bậc 5 của đơn vị bằng?', ['1', '5', '0', '-1'], 2, 'Tổng các nghiệm của $z^5 - 1$ là 0.'),
 ('$\\cos 3\\theta$ bằng?', ['$3\\cos\\theta - 4\\cos^3\\theta$', '$4\\cos^3\\theta - 3\\cos\\theta$', '$2\\cos^2\\theta - 1$', '$\\cos^3\\theta$'], 1, 'Từ Moivre.'),
])

lec('m-linear-algebra', 'algebra', 2, 'Ma trận, định thức, khử Gauss, Cayley–Hamilton', 'Matrices, determinants, Gaussian elimination, Cayley–Hamilton',
 'Phép toán ma trận, định thức, giải hệ bằng khử Gauss, trị riêng và định lý Cayley–Hamilton.',
 'Matrix operations, determinants, Gaussian elimination, eigenvalues and Cayley–Hamilton.', r'''
## Ma trận
Nhân ma trận $A_{m\times n} B_{n \times p}$: $(AB)_{ij} = \sum_k A_{ik}B_{kj}$. Không giao hoán nhưng có kết hợp, nên lũy thừa nhanh $A^n$ trong $O(k^3 \log n)$.

## Định thức
- $\det(AB) = \det A \det B$; $\det A^T = \det A$.
- Đổi hai hàng: đổi dấu. Cộng bội một hàng vào hàng khác: không đổi.
- $A$ khả nghịch $\iff \det A \ne 0$.
- Định thức Vandermonde: $\det[x_i^{j}] = \prod_{i<j}(x_j - x_i)$.

## Khử Gauss
Đưa ma trận bổ sung $[A\mid b]$ về dạng bậc thang bằng các phép biến đổi hàng; độ phức tạp $O(n^3)$. Hạng của ma trận = số hàng khác 0 sau khử.
> **Kronecker–Capelli:** hệ có nghiệm $\iff \operatorname{rank}A = \operatorname{rank}[A\mid b]$.

## Trị riêng và Cayley–Hamilton
$\lambda$ là trị riêng của $A$ nếu $Av = \lambda v$ với $v \ne 0$, tức $\det(A - \lambda I) = 0$.
> **Cayley–Hamilton.** Mọi ma trận vuông là nghiệm của đa thức đặc trưng của chính nó: nếu $p(\lambda) = \det(\lambda I - A)$ thì $p(A) = 0$.

Với ma trận $2\times2$: $A^2 - (\operatorname{tr}A)A + (\det A)I = 0$.

**Ứng dụng:** dãy Fibonacci $\begin{pmatrix}F_{n+1}\\F_n\end{pmatrix} = \begin{pmatrix}1&1\\1&0\end{pmatrix}^n \begin{pmatrix}1\\0\end{pmatrix}$.
''', [
 ('$\\det\\begin{pmatrix}2&3\\\\1&4\\end{pmatrix}$ bằng?', ['5', '11', '8', '-5'], 0, '$8 - 3 = 5$.'),
 ('Khử Gauss cho ma trận $n\\times n$ có độ phức tạp?', ['$O(n^2)$', '$O(n^3)$', '$O(n\\log n)$', '$O(2^n)$'], 1, 'Mỗi bước khử $O(n^2)$, có $n$ bước.'),
 ('Với ma trận $2\\times2$, Cayley–Hamilton cho $A^2 =$ ?', ['$(\\operatorname{tr}A)A - (\\det A)I$', '$(\\det A)A$', '$I$', '$(\\operatorname{tr}A)I$'], 0, '$A^2 - (\\operatorname{tr}A)A + (\\det A)I = 0$.'),
])

# ---------------- BẤT ĐẲNG THỨC ----------------
lec('m-jensen-convexity', 'inequality', 2, 'Hàm lồi và bất đẳng thức Jensen', 'Convexity and Jensen inequality',
 'Hàm lồi, lõm, bất đẳng thức Jensen, Karamata và phương pháp tiếp tuyến.',
 'Convex and concave functions, Jensen, Karamata and the tangent line trick.', r'''
## Hàm lồi
$f$ lồi trên $I$ nếu $f(tx + (1-t)y) \le tf(x) + (1-t)f(y)$. Nếu $f'' \ge 0$ trên $I$ thì $f$ lồi.

## Bất đẳng thức Jensen
> Nếu $f$ lồi và $w_i \ge 0$, $\sum w_i = 1$ thì $$f\left(\sum w_i x_i\right) \le \sum w_i f(x_i).$$
Với $f$ lõm thì đổi chiều.

**Ví dụ.** $f(x) = -\ln x$ lồi, suy ra AM-GM: $\ln\frac{a+b+c}{3} \ge \frac{\ln a + \ln b + \ln c}{3}$.

## Phương pháp tiếp tuyến
Khi $\sum x_i$ cố định, tìm $f(x) \ge f(a) + f'(a)(x - a)$ trên miền cần xét (với $a$ là điểm đẳng thức) rồi cộng lại.

**Ví dụ.** $a+b+c = 3$, $a,b,c > 0$. Chứng minh $\sum \frac{1}{a^2+1} \ge \frac32$. Đẳng thức tại $a=b=c=1$, tiếp tuyến của $f(x)=\frac1{x^2+1}$ tại 1 là $\frac{2-x}{2}$. Ta có $\frac{1}{x^2+1} \ge \frac{2-x}{2} \iff x(x-1)^2 \ge 0$, đúng với $x>0$. Cộng ba bất đẳng thức: $\sum \frac1{a^2+1} \ge \frac{6 - 3}{2} = \frac32$.

## Bất đẳng thức Karamata
> Nếu dãy $(x_i)$ **trội** hơn $(y_i)$ (sắp giảm, tổng tiền tố $\ge$, tổng bằng nhau) và $f$ lồi thì $\sum f(x_i) \ge \sum f(y_i)$.

Ví dụ $(2, 0) \succ (1, 1)$ nên $f(2) + f(0) \ge 2f(1)$.
''', [
 ('Hàm nào lồi trên $(0,\\infty)$?', ['$\\ln x$', '$\\sqrt x$', '$x^2$', '$-x^2$'], 2, '$f\'\' = 2 > 0$.'),
 ('Jensen với $f = -\\ln x$ cho ra bất đẳng thức nào?', ['Cauchy-Schwarz', 'AM-GM', 'Bernoulli', 'Chebyshev'], 1, 'Trung bình cộng $\\ge$ trung bình nhân.'),
 ('Dãy nào trội hơn $(2,2,2)$?', ['$(3,2,1)$', '$(2,2,1)$', '$(1,1,1)$', '$(3,3,3)$'], 0, 'Cùng tổng 6 và tổng tiền tố lớn hơn.'),
])

lec('m-holder-power-mean', 'inequality', 3, 'Hölder, Minkowski và trung bình lũy thừa', 'Hölder, Minkowski and power means',
 'Mở rộng Cauchy-Schwarz: Hölder, Minkowski, bất đẳng thức trung bình lũy thừa và Bernoulli.',
 'Generalizing Cauchy-Schwarz: Hölder, Minkowski, power mean and Bernoulli inequalities.', r'''
## Bất đẳng thức Hölder
> Với $p, q > 1$, $\frac1p + \frac1q = 1$: $$\sum a_i b_i \le \left(\sum a_i^p\right)^{1/p}\left(\sum b_i^q\right)^{1/q}.$$
$p = q = 2$ chính là Cauchy-Schwarz. Dạng ba dãy thường dùng:
$$(a_1^3 + a_2^3)(b_1^3+b_2^3)(c_1^3+c_2^3) \ge (a_1b_1c_1 + a_2b_2c_2)^3.$$

## Bất đẳng thức Minkowski
> $$\left(\sum (a_i+b_i)^p\right)^{1/p} \le \left(\sum a_i^p\right)^{1/p} + \left(\sum b_i^p\right)^{1/p}.$$
Với $p = 2$: bất đẳng thức tam giác cho vectơ, $\sqrt{a^2+b^2} + \sqrt{c^2+d^2} \ge \sqrt{(a+c)^2+(b+d)^2}$.

## Trung bình lũy thừa
$M_r = \left(\frac{\sum x_i^r}{n}\right)^{1/r}$, $M_0$ = trung bình nhân.
> $M_r$ tăng theo $r$: $\min \le M_{-1} \le M_0 \le M_1 \le M_2 \le \max$ (điều hòa $\le$ nhân $\le$ cộng $\le$ bậc hai).

## Bất đẳng thức Bernoulli
> $(1+x)^n \ge 1 + nx$ với $x \ge -1$, $n \ge 1$ nguyên (hoặc thực $\ge 1$).

## Cauchy-Schwarz dạng Engel (Titu)
$$\frac{a_1^2}{b_1} + \cdots + \frac{a_n^2}{b_n} \ge \frac{(a_1 + \cdots + a_n)^2}{b_1 + \cdots + b_n}.$$
''', [
 ('Hölder với $p=q=2$ chính là?', ['AM-GM', 'Cauchy-Schwarz', 'Jensen', 'Schur'], 1, 'Trường hợp riêng.'),
 ('Sắp xếp đúng với số dương: ', ['HM ≤ GM ≤ AM ≤ QM', 'GM ≤ HM ≤ AM ≤ QM', 'AM ≤ GM ≤ HM', 'QM ≤ AM ≤ GM'], 0, 'Trung bình lũy thừa tăng theo $r$.'),
 ('Bernoulli: $(1+x)^n \\ge$ ?', ['$1+x^n$', '$1+nx$', '$nx$', '$1+x$'], 1, 'Với $x\\ge-1$.'),
])

lec('m-classic-inequalities-2', 'inequality', 3, 'Chebyshev, hoán vị, Schur, Muirhead, SOS', 'Chebyshev, rearrangement, Schur, Muirhead, SOS',
 'Bất đẳng thức sắp xếp lại, Chebyshev, Schur, Muirhead và kỹ thuật tổng bình phương (SOS).',
 'Rearrangement, Chebyshev, Schur, Muirhead and the sum-of-squares technique.', r'''
## Bất đẳng thức hoán vị (sắp xếp lại)
> Nếu $a_1 \le \dots \le a_n$, $b_1 \le \dots \le b_n$ thì với mọi hoán vị $\sigma$:
> $$\sum a_i b_{n+1-i} \le \sum a_i b_{\sigma(i)} \le \sum a_i b_i.$$
"Cùng chiều cho tổng lớn nhất, ngược chiều cho tổng nhỏ nhất."

## Chebyshev
> Hai dãy cùng chiều: $$n\sum a_i b_i \ge \left(\sum a_i\right)\left(\sum b_i\right).$$

## Schur
> Với $a, b, c \ge 0$, $t > 0$: $$a^t(a-b)(a-c) + b^t(b-a)(b-c) + c^t(c-a)(c-b) \ge 0.$$
$t = 1$: $a^3+b^3+c^3 + abc \cdot 3 \ge \sum_{sym} a^2 b$, tương đương $\sum a^3 + 3abc \ge \sum ab(a+b)$.

## Muirhead
Cho hai bộ số mũ $(p) \succ (q)$ (trội). Khi đó với $x_i > 0$: $\sum_{sym} x^{p} \ge \sum_{sym} x^{q}$.
Ví dụ $(2,0,0) \succ (1,1,0)$ cho $a^2+b^2+c^2 \ge ab+bc+ca$.

## SOS (Sum of Squares)
Viết $f(a,b,c) = S_a(b-c)^2 + S_b(c-a)^2 + S_c(a-b)^2$ rồi chứng minh các hệ số "đủ dương".
Ví dụ: $a^2 + b^2 + c^2 - ab - bc - ca = \frac12\left[(a-b)^2 + (b-c)^2 + (c-a)^2\right] \ge 0$.

## Mẹo chọn công cụ
- Bậc thuần nhất, đối xứng → Muirhead, Schur, SOS.
- Có phân số → Cauchy-Schwarz dạng Engel.
- Điều kiện kiểu $a+b+c=3$ → tiếp tuyến, Jensen.
''', [
 ('Theo bất đẳng thức hoán vị, tổng $\\sum a_ib_{\\sigma(i)}$ lớn nhất khi?', ['Hai dãy ngược chiều', 'Hai dãy cùng chiều', 'Hoán vị bất kỳ', 'Không xác định'], 1, 'Cùng chiều cho tổng lớn nhất.'),
 ('Muirhead với $(2,0,0) \\succ (1,1,0)$ cho?', ['$a^2+b^2+c^2 \\ge ab+bc+ca$', '$a+b+c \\ge 3\\sqrt[3]{abc}$', '$a^3+b^3 \\ge a^2b+ab^2$', 'Schur'], 0, 'Đúng.'),
 ('Schur bậc $t=1$ tương đương?', ['$\\sum a^3+3abc \\ge \\sum ab(a+b)$', '$\\sum a^2 \\ge \\sum ab$', '$abc \\le 1$', '$\\sum a^3 \\ge 3abc$'], 0, 'Khai triển dạng Schur.'),
])

# ---------------- DÃY SỐ ----------------
lec('m-linear-recurrence', 'sequence', 2, 'Dãy truy hồi tuyến tính', 'Linear recurrences',
 'Phương trình đặc trưng, công thức Binet, dãy truy hồi không thuần nhất và ứng dụng.',
 'Characteristic equation, Binet formula, inhomogeneous recurrences and applications.', r'''
## Truy hồi thuần nhất bậc 2
$u_{n+2} = a u_{n+1} + b u_n$. Xét **phương trình đặc trưng** $x^2 = ax + b$.
- Hai nghiệm phân biệt $x_1, x_2$: $u_n = \alpha x_1^n + \beta x_2^n$.
- Nghiệm kép $x_0$: $u_n = (\alpha + \beta n) x_0^n$.
$\alpha, \beta$ tìm từ $u_0, u_1$.

**Binet.** Fibonacci $F_n = \frac{\varphi^n - \psi^n}{\sqrt 5}$ với $\varphi = \frac{1+\sqrt5}{2}$, $\psi = \frac{1-\sqrt5}{2}$.

## Không thuần nhất
$u_{n+1} = a u_n + f(n)$: nghiệm = nghiệm tổng quát của phần thuần nhất + **một nghiệm riêng**. Đoán nghiệm riêng cùng dạng với $f(n)$ (đa thức, mũ…).
Ví dụ $u_{n+1} = 2u_n + 1$, $u_0 = 0$: nghiệm riêng $-1$, nên $u_n = 2^n - 1$ (bài tháp Hà Nội).

## Tính chất Fibonacci
- $F_{m+n} = F_m F_{n+1} + F_{m-1} F_n$.
- $\gcd(F_m, F_n) = F_{\gcd(m,n)}$.
- $F_{n-1}F_{n+1} - F_n^2 = (-1)^n$ (Cassini).
- $\sum_{i=1}^n F_i = F_{n+2} - 1$.

## Trong lập trình
Tính $u_n$ với $n$ đến $10^{18}$ bằng lũy thừa ma trận $O(k^3\log n)$, hoặc dùng Berlekamp–Massey để tìm truy hồi từ các số hạng đầu.
''', [
 ('$u_{n+2} = 5u_{n+1} - 6u_n$ có nghiệm tổng quát?', ['$\\alpha2^n+\\beta3^n$', '$\\alpha5^n$', '$(\\alpha+\\beta n)3^n$', '$\\alpha 6^n$'], 0, '$x^2-5x+6 = 0$ có nghiệm 2, 3.'),
 ('$\\gcd(F_{12}, F_{18})$ bằng?', ['$F_6 = 8$', '$F_3 = 2$', '$F_{36}$', '1'], 0, '$F_{\\gcd(12,18)} = F_6 = 8$.'),
 ('$u_{n+1} = 2u_n+1$, $u_0=0$ thì $u_{10}$ bằng?', ['1023', '1024', '512', '2047'], 0, '$2^{10}-1$.'),
])

lec('m-sums-discrete-calculus', 'sequence', 2, 'Tính tổng, sai phân và phép tính hữu hạn', 'Summation and discrete calculus',
 'Tổng lồng nhau (telescoping), tổng lũy thừa, sai phân, giai thừa giảm, tổng Abel.',
 'Telescoping sums, power sums, finite differences, falling factorials and Abel summation.', r'''
## Tổng lồng nhau
Nếu $a_k = b_{k+1} - b_k$ thì $\sum_{k=1}^n a_k = b_{n+1} - b_1$.
$$\sum_{k=1}^{n}\frac{1}{k(k+1)} = \sum\left(\frac1k - \frac1{k+1}\right) = 1 - \frac1{n+1}.$$

## Tổng lũy thừa
- $\sum_{k=1}^n k = \frac{n(n+1)}{2}$
- $\sum k^2 = \frac{n(n+1)(2n+1)}{6}$
- $\sum k^3 = \left(\frac{n(n+1)}{2}\right)^2$
Tổng quát $\sum k^p$ là đa thức bậc $p+1$ (công thức Faulhaber với số Bernoulli).

## Giai thừa giảm và sai phân
$x^{\underline m} = x(x-1)\cdots(x-m+1)$. Có $\Delta x^{\underline m} = m\,x^{\underline{m-1}}$, giống đạo hàm, nên
$$\sum_{k=0}^{n-1} k^{\underline m} = \frac{n^{\underline{m+1}}}{m+1}.$$
Ví dụ $\sum_{k=0}^{n-1} k(k-1) = \frac{n(n-1)(n-2)}{3}$.

## Tổng Abel (tổng từng phần rời rạc)
> $$\sum_{k=1}^{n} a_k b_k = A_n b_n - \sum_{k=1}^{n-1} A_k (b_{k+1} - b_k),\quad A_k = a_1 + \dots + a_k.$$
Dùng để chứng minh bất đẳng thức và tiêu chuẩn hội tụ Dirichlet/Abel.

## Tổng điều hòa
$H_n = \sum_{k=1}^n \frac1k \approx \ln n + \gamma$, $\gamma \approx 0{,}5772$.
''', [
 ('$\\sum_{k=1}^{10} k^3$ bằng?', ['3025', '385', '55', '1000'], 0, '$55^2 = 3025$.'),
 ('$\\sum_{k=1}^{99}\\frac1{k(k+1)}$ bằng?', ['$\\frac{99}{100}$', '1', '$\\frac{1}{100}$', '$\\frac{100}{99}$'], 0, '$1 - \\frac1{100}$.'),
 ('$\\Delta x^{\\underline 3}$ bằng?', ['$3x^{\\underline 2}$', '$x^{\\underline 2}$', '$3x^2$', '$x^{\\underline 4}$'], 0, 'Tương tự đạo hàm.'),
])

lec('m-sequence-limits', 'sequence', 2, 'Giới hạn dãy số', 'Limits of sequences',
 'Dãy đơn điệu bị chặn, nguyên lý kẹp, định lý Stolz–Cesàro, dãy cho bởi truy hồi u_{n+1} = f(u_n).',
 'Monotone bounded sequences, squeeze, Stolz–Cesàro, and recursive sequences u_{n+1} = f(u_n).', r'''
## Các định lý cơ bản
> **Weierstrass.** Dãy đơn điệu và bị chặn thì hội tụ.

> **Kẹp.** Nếu $a_n \le b_n \le c_n$ và $a_n, c_n \to L$ thì $b_n \to L$.

## Giới hạn quan trọng
- $\left(1 + \frac1n\right)^n \to e$.
- $\sqrt[n]{n} \to 1$; $\frac{n^k}{a^n} \to 0$ với $a > 1$.
- $\frac{\sin x}{x} \to 1$ khi $x\to0$.

## Stolz–Cesàro
> Nếu $b_n$ tăng ngặt tới $+\infty$ và $\frac{a_{n+1} - a_n}{b_{n+1} - b_n} \to L$ thì $\frac{a_n}{b_n} \to L$.
Ví dụ: $\frac{1^k + 2^k + \dots + n^k}{n^{k+1}} \to \frac{1}{k+1}$.

## Dãy $u_{n+1} = f(u_n)$
1. Tìm **điểm bất động** $L = f(L)$.
2. Nếu $f$ tăng: dãy đơn điệu (chiều phụ thuộc $u_1$ so với $u_0$); chứng minh bị chặn bằng quy nạp.
3. Nếu $f$ giảm: xét hai dãy con chẵn, lẻ.
4. Nếu $|f'(x)| \le q < 1$ trên miền chứa dãy: **ánh xạ co**, $|u_n - L| \le q^n|u_0 - L|$.

**Ví dụ.** $u_1 = \sqrt2$, $u_{n+1} = \sqrt{2 + u_n}$. Dãy tăng, bị chặn bởi 2, giới hạn $L = \sqrt{2+L} \Rightarrow L = 2$.
''', [
 ('$\\lim \\left(1+\\frac1n\\right)^n$ bằng?', ['1', '$e$', '$\\infty$', '2'], 1, 'Định nghĩa số $e$.'),
 ('Dãy $u_{n+1}=\\sqrt{2+u_n}$, $u_1=\\sqrt2$ hội tụ về?', ['$\\sqrt2$', '2', '4', 'Không hội tụ'], 1, '$L^2 = 2 + L$.'),
 ('$\\lim \\frac{1+2+\\dots+n}{n^2}$ bằng?', ['1', '1/2', '0', '2'], 1, 'Stolz–Cesàro hoặc công thức tổng.'),
])

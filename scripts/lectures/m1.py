from mlib import lec

# ---------------- SỐ HỌC ----------------
lec('m-crt', 'number', 2, 'Định lý thặng dư Trung Hoa (CRT)', 'Chinese Remainder Theorem',
 'Giải hệ đồng dư với các modulo nguyên tố cùng nhau, cách dựng nghiệm và trường hợp modulo không nguyên tố cùng nhau.',
 'Solving systems of congruences, constructing the solution, and the non-coprime case.', r'''
## Phát biểu
> **Định lý (CRT).** Nếu $m_1, m_2, \dots, m_k$ đôi một nguyên tố cùng nhau và $M = m_1 m_2 \cdots m_k$, thì hệ
> $$x \equiv a_1 \pmod{m_1},\ \dots,\ x \equiv a_k \pmod{m_k}$$
> có **đúng một** nghiệm modulo $M$.

## Cách dựng nghiệm
Đặt $M_i = M / m_i$ và $y_i = M_i^{-1} \bmod m_i$ (tồn tại vì $\gcd(M_i, m_i) = 1$). Khi đó
$$x = \sum_{i=1}^{k} a_i M_i y_i \pmod M.$$
Mỗi số hạng $a_i M_i y_i$ đồng dư $a_i$ theo $m_i$ và chia hết cho mọi $m_j$ khác.

**Ví dụ.** $x \equiv 2 \pmod 3$, $x \equiv 3 \pmod 5$, $x \equiv 2 \pmod 7$. Có $M = 105$, $M_1 = 35 \equiv 2$, $y_1 = 2$; $M_2 = 21 \equiv 1$, $y_2 = 1$; $M_3 = 15 \equiv 1$, $y_3 = 1$. Vậy $x = 2\cdot35\cdot2 + 3\cdot21 + 2\cdot15 = 233 \equiv 23 \pmod{105}$.

## Modulo không nguyên tố cùng nhau
Hệ $x \equiv a \pmod m$, $x \equiv b \pmod n$ có nghiệm khi và chỉ khi $\gcd(m, n) \mid a - b$. Khi đó nghiệm duy nhất modulo $\operatorname{lcm}(m, n)$. Gộp từng cặp bằng Euclid mở rộng.

## Ứng dụng
- Tính $N \bmod M$ khi $M$ là tích nhiều số nguyên tố nhỏ (ví dụ tính $\binom{n}{k} \bmod 2022$).
- Chứng minh tồn tại: "có $k$ số liên tiếp, mỗi số chia hết cho một bình phương khác 1".
- Trong lập trình: nhân số lớn bằng nhiều modulo rồi ghép lại.
''', [
 ('Hệ $x\\equiv1 \\pmod 4$, $x\\equiv 2\\pmod 6$ có nghiệm không?', ['Có, duy nhất mod 24', 'Có, duy nhất mod 12', 'Không có nghiệm', 'Có vô số nghiệm mod 12'], 2, '$\\gcd(4,6)=2$ không chia hết $1-2=-1$.'),
 ('Nghiệm nhỏ nhất dương của $x\\equiv 2 \\pmod 3$, $x\\equiv 3\\pmod 5$ là?', ['8', '13', '23', '5'], 0, '$8 = 2\\cdot3+2 = 5+3$.'),
 ('CRT cho nghiệm duy nhất modulo số nào?', ['$\\max m_i$', '$\\sum m_i$', '$\\prod m_i$ (khi đôi một nguyên tố cùng nhau)', '$\\gcd$ các $m_i$'], 2, 'Nghiệm duy nhất modulo $M = \\prod m_i$.'),
])

lec('m-lte-legendre', 'number', 3, 'Công thức Legendre, định lý Kummer và bổ đề LTE', 'Legendre, Kummer and Lifting The Exponent',
 'Đếm số mũ của số nguyên tố p trong n!, trong hệ số nhị thức, và trong a^n − b^n.',
 'p-adic valuation of n!, of binomial coefficients, and of a^n − b^n.', r'''
## Ký hiệu
$v_p(n)$ là số mũ lớn nhất của số nguyên tố $p$ chia hết $n$. Ví dụ $v_2(48) = 4$.

## Công thức Legendre
> $$v_p(n!) = \sum_{i \ge 1} \left\lfloor \frac{n}{p^i} \right\rfloor = \frac{n - s_p(n)}{p - 1},$$
> với $s_p(n)$ là tổng chữ số của $n$ trong hệ cơ số $p$.

**Ví dụ.** Số chữ số 0 tận cùng của $100!$ là $v_5(100!) = 20 + 4 = 24$.

## Định lý Kummer
> $v_p\binom{m+n}{m}$ bằng **số lần nhớ** khi cộng $m$ và $n$ trong hệ cơ số $p$.

Hệ quả: $\binom{n}{k}$ lẻ khi và chỉ khi các bit của $k$ là tập con các bit của $n$ (`(k & n) == k`).

## Bổ đề nâng số mũ (LTE)
Cho $p$ nguyên tố lẻ, $p \mid a - b$, $p \nmid a$, $p \nmid b$. Khi đó
> $$v_p(a^n - b^n) = v_p(a - b) + v_p(n).$$
> Nếu thêm $n$ lẻ thì $v_p(a^n + b^n) = v_p(a + b) + v_p(n)$.

Với $p = 2$, $a, b$ lẻ và $n$ chẵn:
$$v_2(a^n - b^n) = v_2(a - b) + v_2(a + b) + v_2(n) - 1.$$

**Ví dụ.** $v_3(4^{81} - 1) = v_3(3) + v_3(81) = 1 + 4 = 5$.

## Bài tập
- Tìm $n$ để $2^n \mid 3^{n} - 1$… (dùng LTE với $p=2$, đáp số $n \in \{1, 2, 4\}$).
- Chứng minh $\binom{2n}{n}$ chia hết cho mọi số nguyên tố $p$ thuộc $(n, 2n]$.
''', [
 ('$v_2(10!)$ bằng?', ['5', '7', '8', '10'], 2, '$5+2+1 = 8$.'),
 ('Theo Kummer, $\\binom{n}{k}$ lẻ khi nào?', ['$n$ lẻ', '$k$ chẵn', 'Bit của $k$ là tập con bit của $n$', '$n - k$ lẻ'], 2, 'Không có lần nhớ khi cộng $k$ và $n-k$ trong cơ số 2.'),
 ('$v_5(6^{25} - 1)$ bằng?', ['1', '2', '3', '25'], 2, '$v_5(6-1)+v_5(25) = 1+2 = 3$.'),
])

lec('m-order-primitive-root', 'number', 3, 'Cấp của phần tử, căn nguyên thủy, logarit rời rạc', 'Order, primitive roots, discrete logarithm',
 'Cấp của a modulo n, khi nào tồn tại căn nguyên thủy, cách tìm và ứng dụng để giải phương trình mũ đồng dư.',
 'Multiplicative order, existence and search of primitive roots, and discrete logs.', r'''
## Cấp của phần tử
Với $\gcd(a, n) = 1$, **cấp** $\operatorname{ord}_n(a)$ là số nguyên dương $d$ nhỏ nhất sao cho $a^d \equiv 1 \pmod n$.
> **Tính chất.** $a^k \equiv 1 \pmod n \iff \operatorname{ord}_n(a) \mid k$. Đặc biệt $\operatorname{ord}_n(a) \mid \varphi(n)$.

**Ví dụ.** $\operatorname{ord}_7(2) = 3$ vì $2^3 = 8 \equiv 1$.

## Căn nguyên thủy
$g$ là căn nguyên thủy modulo $n$ nếu $\operatorname{ord}_n(g) = \varphi(n)$. Khi đó $g^0, g^1, \dots, g^{\varphi(n)-1}$ chạy qua mọi số nguyên tố cùng nhau với $n$.
> **Định lý.** Căn nguyên thủy modulo $n$ tồn tại khi và chỉ khi $n \in \{1, 2, 4, p^k, 2p^k\}$ với $p$ nguyên tố lẻ.

**Cách tìm.** Phân tích $\varphi(n) = \prod q_i^{e_i}$. Số $g$ là căn nguyên thủy khi $g^{\varphi(n)/q_i} \not\equiv 1$ với mọi $i$. Thử $g = 2, 3, \dots$ là đủ nhanh.

## Logarit rời rạc
Tìm $x$ với $g^x \equiv b \pmod p$. Thuật toán **baby-step giant-step** chạy $O(\sqrt p)$:
```cpp
// trả về x nhỏ nhất với a^x = b (mod m), gcd(a, m) = 1; -1 nếu không có
long long bsgs(long long a, long long b, long long m) {
    long long n = sqrtl(m) + 1, an = 1;
    for (int i = 0; i < n; i++) an = an * a % m;
    unordered_map<long long, long long> vals;
    for (long long q = 0, cur = b; q <= n; q++, cur = cur * a % m) vals[cur] = q;
    for (long long p = 1, cur = 1; p <= n; p++) {
        cur = cur * an % m;
        if (vals.count(cur)) return n * p - vals[cur];
    }
    return -1;
}
```

## Ứng dụng
- Phương trình $x^k \equiv a \pmod p$ chuyển thành phương trình tuyến tính trên số mũ.
- Chứng minh: nếu $p$ nguyên tố lẻ, $p \mid a^2 + 1$ thì $p \equiv 1 \pmod 4$ (vì $\operatorname{ord}_p(a) = 4$ chia hết $p-1$).
''', [
 ('$\\operatorname{ord}_{11}(2)$ bằng?', ['5', '10', '2', '11'], 1, '$2^5 = 32 \\equiv -1$, nên cấp là 10: 2 là căn nguyên thủy mod 11.'),
 ('Modulo nào KHÔNG có căn nguyên thủy?', ['$9$', '$18$', '$8$', '$13$'], 2, '$8 = 2^3$ không thuộc dạng $1,2,4,p^k,2p^k$.'),
 ('Baby-step giant-step có độ phức tạp?', ['$O(p)$', '$O(\\sqrt p)$', '$O(\\log p)$', '$O(p\\log p)$'], 1, 'Chia số mũ thành hai phần cỡ $\\sqrt p$.'),
])

lec('m-quadratic-residues', 'number', 3, 'Thặng dư bậc hai, ký hiệu Legendre, luật thuận nghịch', 'Quadratic residues and reciprocity',
 'Khi nào x² ≡ a (mod p) có nghiệm: tiêu chuẩn Euler, ký hiệu Legendre và luật thuận nghịch bậc hai.',
 'When x² ≡ a (mod p) is solvable: Euler criterion, Legendre symbol, quadratic reciprocity.', r'''
## Định nghĩa
Với $p$ nguyên tố lẻ, $a$ là **thặng dư bậc hai** modulo $p$ nếu $x^2 \equiv a$ có nghiệm. Có đúng $\frac{p-1}{2}$ thặng dư khác 0.

**Ký hiệu Legendre:** $\left(\frac{a}{p}\right) = 1$ nếu $a$ là thặng dư khác 0, $-1$ nếu không phải, $0$ nếu $p \mid a$.

## Tiêu chuẩn Euler
> $$\left(\frac{a}{p}\right) \equiv a^{\frac{p-1}{2}} \pmod p.$$
Hệ quả: ký hiệu Legendre có tính nhân, $\left(\frac{ab}{p}\right) = \left(\frac{a}{p}\right)\left(\frac{b}{p}\right)$.

## Các giá trị đặc biệt
- $\left(\frac{-1}{p}\right) = 1 \iff p \equiv 1 \pmod 4$.
- $\left(\frac{2}{p}\right) = 1 \iff p \equiv \pm 1 \pmod 8$.

## Luật thuận nghịch bậc hai (Gauss)
> Với $p \ne q$ nguyên tố lẻ: $$\left(\frac{p}{q}\right)\left(\frac{q}{p}\right) = (-1)^{\frac{p-1}{2}\cdot\frac{q-1}{2}}.$$

**Ví dụ.** $\left(\frac{3}{11}\right)$: vì $3 \equiv 11 \equiv 3 \pmod 4$ nên $\left(\frac{3}{11}\right) = -\left(\frac{11}{3}\right) = -\left(\frac{2}{3}\right) = 1$. Thật vậy $5^2 = 25 \equiv 3$.

## Ứng dụng
- Định lý Fermat về tổng hai bình phương: $p = a^2 + b^2 \iff p = 2$ hoặc $p \equiv 1 \pmod 4$.
- Lập trình: thuật toán Tonelli–Shanks / Cipolla tìm căn bậc hai modulo $p$.
''', [
 ('$-1$ là thặng dư bậc hai modulo 13 không?', ['Có, vì $13\\equiv1 \\pmod 4$', 'Không', 'Chỉ khi 13 chia hết 2', 'Không xác định'], 0, '$5^2 = 25 \\equiv -1 \\pmod{13}$.'),
 ('Modulo $p$ lẻ có bao nhiêu thặng dư bậc hai khác 0?', ['$p-1$', '$(p-1)/2$', '$(p+1)/2$', '$\\sqrt p$'], 1, '$x$ và $-x$ cho cùng bình phương.'),
 ('Tiêu chuẩn Euler: $\\left(\\frac{a}{p}\\right) \\equiv$ ?', ['$a^{p-1}$', '$a^{(p-1)/2}$', '$a^{(p+1)/4}$', '$a^2$'], 1, 'Tiêu chuẩn Euler.'),
])

lec('m-arithmetic-functions', 'number', 2, 'Hàm số học: τ, σ, φ, μ và phép nghịch đảo Möbius', 'Arithmetic functions and Möbius inversion',
 'Số ước, tổng ước, phi Euler, hàm Möbius, tính nhân tính và tích Dirichlet.',
 'Divisor count, divisor sum, Euler phi, Möbius, multiplicativity and Dirichlet convolution.', r'''
## Các hàm cơ bản
Với $n = p_1^{a_1} \cdots p_k^{a_k}$:
- Số ước: $\tau(n) = (a_1+1)(a_2+1)\cdots(a_k+1)$.
- Tổng ước: $\sigma(n) = \prod \dfrac{p_i^{a_i+1} - 1}{p_i - 1}$.
- Phi Euler: $\varphi(n) = n \prod \left(1 - \dfrac{1}{p_i}\right)$.
- Möbius: $\mu(n) = (-1)^k$ nếu $n$ không có ước chính phương, ngược lại $\mu(n) = 0$.

Tất cả đều là **hàm nhân tính**: $f(mn) = f(m)f(n)$ khi $\gcd(m,n)=1$.

## Các đẳng thức quan trọng
> $$\sum_{d \mid n} \varphi(d) = n, \qquad \sum_{d \mid n} \mu(d) = [n = 1].$$

## Nghịch đảo Möbius
> Nếu $g(n) = \sum_{d\mid n} f(d)$ thì $f(n) = \sum_{d \mid n} \mu(d)\, g(n/d)$.

**Ví dụ.** Đếm cặp $(a,b)$, $1\le a,b\le N$ với $\gcd(a,b)=1$:
$$\sum_{a,b} [\gcd(a,b)=1] = \sum_{a,b}\sum_{d \mid \gcd(a,b)} \mu(d) = \sum_{d=1}^{N} \mu(d) \left\lfloor \frac{N}{d}\right\rfloor^2.$$

## Tích Dirichlet
$(f * g)(n) = \sum_{d \mid n} f(d) g(n/d)$. Ta có $\varphi * 1 = \mathrm{id}$, $\mu * 1 = \varepsilon$, $\tau = 1 * 1$, $\sigma = \mathrm{id} * 1$.

## Số hoàn hảo
$n$ hoàn hảo nếu $\sigma(n) = 2n$. Định lý Euclid–Euler: mọi số hoàn hảo chẵn có dạng $2^{p-1}(2^p - 1)$ với $2^p - 1$ nguyên tố.
''', [
 ('$\\tau(360)$ bằng?', ['12', '18', '24', '36'], 2, '$360 = 2^3\\cdot3^2\\cdot5$, $\\tau = 4\\cdot3\\cdot2 = 24$.'),
 ('$\\varphi(100)$ bằng?', ['40', '50', '60', '80'], 0, '$100\\cdot\\frac12\\cdot\\frac45 = 40$.'),
 ('$\\mu(30)$ bằng?', ['0', '1', '-1', '3'], 2, '$30 = 2\\cdot3\\cdot5$ có 3 thừa số nguyên tố phân biệt.'),
])

lec('m-diophantine', 'number', 2, 'Phương trình nghiệm nguyên', 'Diophantine equations',
 'Phương trình bậc nhất ax + by = c, bộ ba Pythagoras, phương trình Pell, phương pháp modulo và lùi vô hạn.',
 'Linear equations, Pythagorean triples, Pell equations, modular and descent methods.', r'''
## Phương trình bậc nhất
> $ax + by = c$ có nghiệm nguyên $\iff \gcd(a,b) \mid c$. Nếu $(x_0, y_0)$ là một nghiệm, mọi nghiệm là
> $$x = x_0 + \frac{b}{d}t,\quad y = y_0 - \frac{a}{d}t,\quad t \in \mathbb Z.$$

## Bộ ba Pythagoras
Mọi nghiệm nguyên dương nguyên thủy của $x^2 + y^2 = z^2$ là
$$x = m^2 - n^2,\ y = 2mn,\ z = m^2 + n^2,$$
với $m > n > 0$, $\gcd(m,n)=1$, $m - n$ lẻ.

## Phương trình Pell
$x^2 - Dy^2 = 1$ ($D$ không chính phương) có vô số nghiệm. Nếu $(x_1, y_1)$ là nghiệm nhỏ nhất thì mọi nghiệm sinh từ
$$x_k + y_k\sqrt D = (x_1 + y_1 \sqrt D)^k.$$
**Ví dụ.** $x^2 - 2y^2 = 1$: nghiệm nhỏ nhất $(3, 2)$, tiếp theo $(17, 12)$, $(99, 70)$.

## Các phương pháp thường dùng
- **Xét modulo:** $x^2 + y^2 = 4k + 3$ vô nghiệm vì bình phương mod 4 chỉ là 0 hoặc 1.
- **Đánh giá / kẹp:** chứng minh $n^2 < x^2 < (n+1)^2$.
- **Phân tích nhân tử:** $xy - 2x - 3y = 0 \iff (x-3)(y-2) = 6$.
- **Lùi vô hạn (Fermat):** $x^4 + y^4 = z^2$ vô nghiệm nguyên dương.
- **Vieta jumping:** dùng nghiệm thứ hai của phương trình bậc hai để đi xuống nghiệm nhỏ hơn (bài IMO 1988).
''', [
 ('$6x + 10y = 7$ có nghiệm nguyên không?', ['Có', 'Không', 'Có duy nhất', 'Chỉ có nghiệm âm'], 1, '$\\gcd(6,10) = 2 \\nmid 7$.'),
 ('Bộ $(m,n) = (2,1)$ cho bộ ba Pythagoras nào?', ['(3,4,5)', '(5,12,13)', '(6,8,10)', '(8,15,17)'], 0, '$m^2-n^2=3$, $2mn=4$, $m^2+n^2=5$.'),
 ('Nghiệm tiếp theo sau $(3,2)$ của $x^2-2y^2=1$?', ['(7,5)', '(17,12)', '(9,6)', '(5,3)'], 1, '$(3+2\\sqrt2)^2 = 17+12\\sqrt2$.'),
])

# ---------------- TỔ HỢP ----------------
lec('m-pigeonhole', 'combinatorics', 1, 'Nguyên lý Dirichlet (chuồng bồ câu)', 'Pigeonhole principle',
 'Nhốt n+1 con vào n chuồng, dạng tổng quát và các bài toán kinh điển.',
 'n+1 pigeons in n holes, the general form and classic problems.', r'''
## Phát biểu
> Nếu xếp $n+1$ vật vào $n$ hộp thì có hộp chứa ít nhất 2 vật.
> **Tổng quát:** xếp $N$ vật vào $k$ hộp thì có hộp chứa ít nhất $\left\lceil N/k \right\rceil$ vật.

## Ví dụ kinh điển
- Trong 13 người có 2 người sinh cùng tháng.
- Trong $n+1$ số nguyên bất kỳ có hai số có hiệu chia hết cho $n$ (xét số dư).
- Trong $n$ số nguyên có một **đoạn liên tiếp** có tổng chia hết cho $n$: xét $n$ tổng tiền tố $S_1, \dots, S_n$ và $S_0 = 0$; có $n+1$ tổng mà chỉ $n$ số dư.
- Chọn $n+1$ số từ $\{1, \dots, 2n\}$ thì có hai số mà số này chia hết số kia (mỗi số viết $2^k \cdot m$ với $m$ lẻ, chỉ có $n$ giá trị $m$).
- Trong 5 điểm trong hình vuông cạnh 2, có hai điểm cách nhau không quá $\sqrt 2$.

## Định lý Erdős–Szekeres
> Mọi dãy $n^2 + 1$ số thực phân biệt có dãy con tăng hoặc giảm độ dài $n+1$.

## Mẹo
Khó nhất là chọn **"chuồng"**: số dư, phần nguyên, ô lưới, màu, tổng tiền tố…
''', [
 ('Phải chọn ít nhất bao nhiêu số nguyên để chắc chắn có 2 số có hiệu chia hết cho 7?', ['7', '8', '14', '6'], 1, '8 số, 7 số dư.'),
 ('100 viên bi vào 9 hộp, có hộp chứa ít nhất?', ['11', '12', '10', '9'], 1, '$\\lceil 100/9 \\rceil = 12$.'),
 ('Ý tưởng chứng minh "có đoạn liên tiếp tổng chia hết n" dùng gì làm chuồng?', ['Giá trị phần tử', 'Số dư của tổng tiền tố', 'Vị trí chẵn lẻ', 'Phần tử lớn nhất'], 1, 'Hai tổng tiền tố cùng số dư cho một đoạn có tổng chia hết $n$.'),
])

lec('m-inclusion-exclusion', 'combinatorics', 2, 'Nguyên lý bù trừ', 'Inclusion–exclusion principle',
 'Đếm hợp các tập, số hoán vị không điểm cố định (derangement), số toàn ánh.',
 'Counting unions, derangements and surjections.', r'''
## Công thức
> $$\left|\bigcup_{i=1}^n A_i\right| = \sum_i |A_i| - \sum_{i<j}|A_i\cap A_j| + \sum_{i<j<k}|A_i\cap A_j\cap A_k| - \cdots + (-1)^{n+1}|A_1\cap\cdots\cap A_n|.$$

## Ví dụ 1: đếm số không chia hết
Số các số từ 1 đến 1000 không chia hết cho 2, 3, 5:
$$1000 - (500 + 333 + 200) + (166 + 100 + 66) - 33 = 266.$$

## Ví dụ 2: hoán vị không điểm cố định
$D_n$ = số hoán vị của $n$ phần tử mà không có $i$ nào ở đúng vị trí $i$:
$$D_n = n!\sum_{k=0}^{n} \frac{(-1)^k}{k!}, \qquad D_n = (n-1)(D_{n-1} + D_{n-2}).$$
$D_1 = 0, D_2 = 1, D_3 = 2, D_4 = 9, D_5 = 44$. Tỉ lệ $D_n / n! \to 1/e$.

## Ví dụ 3: số toàn ánh
Số toàn ánh từ tập $n$ phần tử lên tập $k$ phần tử:
$$\sum_{j=0}^{k} (-1)^j \binom{k}{j} (k-j)^n = k!\, S(n,k).$$

## Dạng hàm phi Euler
$\varphi(n) = n\prod_{p\mid n}(1 - 1/p)$ cũng chính là bù trừ trên các ước nguyên tố.

## Trong lập trình
Duyệt mọi tập con bằng bitmask, dấu là $(-1)^{|S|}$; với $k \le 20$ thừa số vẫn chạy nhanh.
''', [
 ('$D_4$ (số hoán vị 4 phần tử không điểm cố định) bằng?', ['6', '8', '9', '11'], 2, '$24(1-1+\\frac12-\\frac16+\\frac1{24}) = 9$.'),
 ('Số từ 1 đến 30 chia hết cho 2 hoặc 3?', ['20', '25', '15', '18'], 0, '$15+10-5 = 20$.'),
 ('Số toàn ánh từ tập 3 phần tử lên tập 2 phần tử?', ['8', '6', '4', '2'], 1, '$2^3 - 2 = 6$.'),
])

lec('m-catalan-stirling', 'combinatorics', 2, 'Số Catalan, Stirling, Bell và phân hoạch', 'Catalan, Stirling, Bell numbers and partitions',
 'Các dãy số đếm kinh điển: công thức, hệ thức truy hồi và bài toán tương ứng.',
 'Classic counting sequences with formulas, recurrences and interpretations.', r'''
## Số Catalan
> $$C_n = \frac{1}{n+1}\binom{2n}{n},\qquad C_{n+1} = \sum_{i=0}^{n} C_i C_{n-i}.$$
$1, 1, 2, 5, 14, 42, 132, \dots$ Đếm: dãy ngoặc đúng độ dài $2n$, cây nhị phân $n$ nút, cách chia đa giác $n+2$ cạnh thành tam giác, đường đi lưới không vượt đường chéo.

Chứng minh bằng **nguyên lý phản xạ**: số đường xấu từ $(0,0)$ đến $(n,n)$ bằng $\binom{2n}{n+1}$.

## Số Stirling loại 2
$S(n,k)$ = số cách chia $n$ phần tử thành $k$ nhóm khác rỗng (không phân biệt nhóm).
$$S(n,k) = k\,S(n-1,k) + S(n-1,k-1).$$

## Số Stirling loại 1
$c(n,k)$ = số hoán vị $n$ phần tử có đúng $k$ chu trình. $c(n,k) = (n-1)c(n-1,k) + c(n-1,k-1)$.

## Số Bell
$B_n = \sum_k S(n,k)$: số cách chia tập $n$ phần tử. $B_{n+1} = \sum_{k} \binom{n}{k} B_k$. Dãy: $1, 1, 2, 5, 15, 52, 203$.

## Phân hoạch số nguyên
$p(n)$ = số cách viết $n$ thành tổng các số nguyên dương không kể thứ tự: $p(5) = 7$.
- Hàm sinh: $\sum p(n)x^n = \prod_{k\ge1} \frac{1}{1-x^k}$.
- Số phân hoạch thành các phần **phân biệt** bằng số phân hoạch thành các phần **lẻ** (Euler).

## Chia kẹo Euler
Số nghiệm nguyên không âm của $x_1 + \dots + x_k = n$ là $\binom{n+k-1}{k-1}$.
''', [
 ('$C_4$ bằng?', ['5', '14', '42', '10'], 1, '$\\frac15\\binom84 = 14$.'),
 ('$S(4,2)$ bằng?', ['6', '7', '8', '3'], 1, '$2^4/2 - 1 = 7$.'),
 ('Số nghiệm không âm của $x+y+z = 5$?', ['21', '15', '10', '36'], 0, '$\\binom{7}{2} = 21$.'),
])

lec('m-probability', 'combinatorics', 1, 'Xác suất và kỳ vọng', 'Probability and expectation',
 'Xác suất cổ điển, xác suất có điều kiện, công thức Bayes, kỳ vọng và tính tuyến tính của kỳ vọng.',
 'Classical probability, conditional probability, Bayes, expectation and its linearity.', r'''
## Xác suất cổ điển
$P(A) = \dfrac{|A|}{|\Omega|}$ khi các kết quả đồng khả năng.
- $P(\overline A) = 1 - P(A)$.
- $P(A \cup B) = P(A) + P(B) - P(A \cap B)$.

## Xác suất có điều kiện
$$P(A \mid B) = \frac{P(A\cap B)}{P(B)}.$$
$A, B$ **độc lập** khi $P(A\cap B) = P(A)P(B)$.

**Công thức xác suất toàn phần và Bayes**:
$$P(A) = \sum_i P(A\mid B_i)P(B_i),\qquad P(B_j \mid A) = \frac{P(A \mid B_j)P(B_j)}{P(A)}.$$

## Kỳ vọng
$E[X] = \sum x\,P(X = x)$.
> **Tuyến tính:** $E[X + Y] = E[X] + E[Y]$, **kể cả khi** $X, Y$ không độc lập.

**Ví dụ.** Kỳ vọng số điểm cố định của một hoán vị ngẫu nhiên: đặt $X_i = 1$ nếu $i$ ở đúng chỗ, $E[X_i] = 1/n$, nên $E = n \cdot 1/n = 1$.

**Bài toán sưu tập thẻ:** cần trung bình $n\left(1 + \frac12 + \dots + \frac1n\right)$ lần mua để có đủ $n$ loại thẻ.

## Phương sai
$\operatorname{Var}(X) = E[X^2] - E[X]^2$. Phân phối nhị thức $B(n,p)$: $E = np$, $\operatorname{Var} = np(1-p)$.
''', [
 ('Gieo 2 xúc xắc, xác suất tổng bằng 7?', ['1/6', '1/12', '7/36', '1/36'], 0, '6 trường hợp trên 36.'),
 ('Kỳ vọng số điểm cố định của hoán vị ngẫu nhiên 10 phần tử?', ['0', '1', '10', '1/10'], 1, 'Tính tuyến tính: $10\\cdot\\frac1{10} = 1$.'),
 ('Tính tuyến tính của kỳ vọng có cần các biến độc lập không?', ['Có', 'Không', 'Chỉ với 2 biến', 'Chỉ với biến rời rạc'], 1, 'Luôn đúng, không cần độc lập.'),
])

lec('m-graph-theory', 'combinatorics', 2, 'Lý thuyết đồ thị trong toán: Euler, Hall, Ramsey, Turán', 'Graph theory: Euler, Hall, Ramsey, Turán',
 'Bổ đề bắt tay, chu trình Euler, công thức Euler cho đồ thị phẳng, định lý Hall, König, Ramsey, Turán, Kirchhoff, Cayley.',
 'Handshake lemma, Euler tours, planar formula, Hall, König, Ramsey, Turán, Kirchhoff, Cayley.', r'''
## Bổ đề bắt tay
$\sum_v \deg(v) = 2|E|$, nên số đỉnh bậc lẻ luôn chẵn.

## Chu trình Euler
> Đồ thị liên thông có chu trình Euler $\iff$ mọi đỉnh bậc chẵn. Có đường đi Euler $\iff$ có 0 hoặc 2 đỉnh bậc lẻ.

## Đồ thị phẳng
> **Công thức Euler:** $V - E + F = 2$ với đồ thị phẳng liên thông. Suy ra $E \le 3V - 6$, nên $K_5$ và $K_{3,3}$ không phẳng.

## Ghép cặp
> **Định lý Hall.** Đồ thị hai phía $(X, Y)$ có ghép cặp phủ $X$ $\iff$ $|N(S)| \ge |S|$ với mọi $S \subseteq X$.
> **Định lý König.** Trong đồ thị hai phía, kích thước ghép cặp lớn nhất bằng kích thước phủ đỉnh nhỏ nhất.

## Ramsey
$R(3,3) = 6$: trong 6 người luôn có 3 người đôi một quen nhau hoặc 3 người đôi một lạ nhau, còn 5 người thì không chắc.

## Turán
> Đồ thị $n$ đỉnh không chứa tam giác có tối đa $\lfloor n^2/4 \rfloor$ cạnh (Mantel). Tổng quát, không chứa $K_{r+1}$ thì tối đa $\left(1 - \frac1r\right)\frac{n^2}{2}$ cạnh.

## Đếm cây khung
- **Cayley:** có $n^{n-2}$ cây có nhãn trên $n$ đỉnh (chứng minh bằng mã **Prüfer**).
- **Kirchhoff:** số cây khung = định thức của ma trận Laplace bỏ đi một hàng và một cột.
''', [
 ('Có bao nhiêu cây có nhãn trên 5 đỉnh?', ['25', '125', '60', '120'], 1, '$5^{3} = 125$.'),
 ('$R(3,3)$ bằng?', ['5', '6', '9', '3'], 1, 'Kinh điển.'),
 ('Đồ thị 10 đỉnh không có tam giác có tối đa bao nhiêu cạnh?', ['20', '25', '30', '45'], 1, '$\\lfloor 100/4 \\rfloor = 25$.'),
])

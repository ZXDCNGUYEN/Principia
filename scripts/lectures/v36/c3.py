from lib import lec

lec('cs', 'polynomial-advanced', 'math-cp', 3, 'Đa thức nâng cao: Bostan–Mori, đánh giá đa điểm, lặp Newton', 'Advanced polynomials: Bostan–Mori, multipoint evaluation, Newton iteration',
 'Tìm hệ số thứ N của phân thức hữu tỉ trong O(k log k log N), đánh giá đa thức tại nhiều điểm và nâng nghiệm bằng lặp Newton (Hensel).',
 'Find the N-th coefficient of a rational series in O(k log k log N), evaluate at many points and lift roots with Newton (Hensel) iteration.', r'''
## Bostan–Mori: hệ số thứ N của P(x)/Q(x)
Dãy truy hồi tuyến tính bậc $k$ có hàm sinh $P(x)/Q(x)$ với $\deg Q = k$. Muốn tìm $[x^N] \dfrac{P(x)}{Q(x)}$ với $N$ tới $10^{18}$.

> Nhân cả tử và mẫu với $Q(-x)$: mẫu mới $Q(x)Q(-x)$ chỉ còn các lũy thừa chẵn, tức là $V(x^2)$. Tách tử $U(x) = P(x)Q(-x)$ thành phần chẵn và lẻ, rồi chỉ giữ phần có cùng tính chẵn lẻ với $N$:
$$[x^N]\frac{P(x)}{Q(x)} = [x^{\lfloor N/2 \rfloor}]\frac{U_{N \bmod 2}(x)}{V(x)}.$$

Mỗi bước giảm $N$ một nửa và tốn một phép nhân đa thức bậc $k$ (NTT), tổng $O(k \log k \log N)$. Nhanh và đơn giản hơn Kitamasa.

```cpp
// P, Q: hệ số theo modulo 998244353, Q[0] != 0. Trả về [x^N] P/Q.
long long bostanMori(vector<long long> P, vector<long long> Q, long long N) {
    while (N > 0) {
        vector<long long> Qm = Q;
        for (size_t i = 1; i < Qm.size(); i += 2) Qm[i] = (MOD - Qm[i]) % MOD;
        auto U = multiply(P, Qm), V = multiply(Q, Qm);
        P.clear(); Q.clear();
        for (size_t i = N & 1; i < U.size(); i += 2) P.push_back(U[i]);
        for (size_t i = 0; i < V.size(); i += 2) Q.push_back(V[i]);
        N >>= 1;
    }
    return P[0] * inverse(Q[0]) % MOD;
}
```

## Đánh giá đa điểm
Tính $f(x_1), \dots, f(x_m)$ với $\deg f = n$. Dựng **cây tích**: lá là $(x - x_i)$, nút trong là tích hai con. Đi từ gốc xuống, tại mỗi nút lấy $f \bmod$ (đa thức của nút). Ở lá, phần dư chính là $f(x_i)$. Độ phức tạp $O(n \log^2 n)$. Phép ngược lại là **nội suy nhanh**.

## Lặp Newton cho chuỗi lũy thừa
Muốn tìm chuỗi $G$ với $F(G) = 0$ (ví dụ nghịch đảo, căn bậc hai, logarit, mũ). Nếu đã có $G_k$ đúng tới $x^k$ thì
$$G_{2k} = G_k - \frac{F(G_k)}{F'(G_k)} \pmod{x^{2k}}.$$
- Nghịch đảo $1/A$: $G \leftarrow G(2 - AG)$.
- Căn bậc hai: $G \leftarrow \tfrac12 (G + A/G)$.
Mỗi bước gấp đôi số hệ số đúng, tổng chi phí chỉ gấp hằng số lần một phép nhân: $O(n \log n)$.

## Bổ đề Hensel
Phiên bản số học của lặp Newton: nếu $f(a) \equiv 0 \pmod{p^k}$ và $f'(a) \not\equiv 0 \pmod p$, thì
$$a' = a - f(a) \cdot f'(a)^{-1} \pmod{p^{2k}}$$
là nghiệm theo modulo $p^{2k}$. Ứng dụng: tìm căn bậc hai, nghịch đảo modulo $2^{64}$ (như trong Montgomery), giải phương trình theo modulo lũy thừa nguyên tố.
''', [
 ('Bostan–Mori nhân tử và mẫu với gì?', ['Q(x)', 'Q(−x)', 'P(−x)', 'x'], 1, 'Q(x)Q(−x) chỉ có lũy thừa chẵn.'),
 ('Độ phức tạp Bostan–Mori với truy hồi bậc k là?', ['O(k² log N)', 'O(k log k log N)', 'O(N)', 'O(k³ log N)'], 1, 'Mỗi bước một phép nhân NTT.'),
 ('Đánh giá đa điểm dùng cấu trúc nào?', ['Cây tích các (x − x_i)', 'Bảng thưa', 'Trie', 'Heap'], 0, 'Lấy dư dần từ gốc xuống lá.'),
 ('Mỗi bước lặp Newton cho chuỗi lũy thừa làm gì với số hệ số đúng?', ['Tăng thêm 1', 'Gấp đôi', 'Gấp ba', 'Không đổi'], 1, 'Hội tụ bậc hai.'),
 ('Bổ đề Hensel cần điều kiện gì?', ['f(a) = 0 trên số thực', "f'(a) không chia hết cho p", 'p = 2', 'f bậc 1'], 1, "Cần f'(a) khả nghịch modulo p."),
])

# ---------------- Math ----------------
lec('math', 'm-wilson-carmichael', 'number', 2, 'Định lý Wilson, hàm Carmichael và số giả nguyên tố', 'Wilson’s theorem, the Carmichael function and pseudoprimes',
 '(p − 1)! ≡ −1 (mod p), số mũ nhỏ nhất λ(n) làm mọi a^λ ≡ 1, và vì sao kiểm tra Fermat có thể bị đánh lừa.',
 '(p − 1)! ≡ −1 (mod p), the least exponent λ(n) with a^λ ≡ 1, and why the Fermat test can be fooled.', r'''
## Định lý Wilson
> $p$ là số nguyên tố khi và chỉ khi $(p-1)! \equiv -1 \pmod p$.

**Chứng minh (chiều thuận).** Trong $\{1, 2, \dots, p-1\}$ mỗi phần tử có nghịch đảo duy nhất. Chỉ $1$ và $p - 1$ là nghịch đảo của chính nó (vì $x^2 \equiv 1 \Rightarrow x \equiv \pm 1$). Ghép các cặp còn lại, tích mỗi cặp bằng 1, nên $(p-1)! \equiv 1 \cdot (p-1) \equiv -1$.

**Chiều ngược.** Nếu $n = ab$ với $1 < a < n$ thì $a \mid (n-1)!$ nên $(n-1)! \not\equiv -1 \pmod a$.

Hệ quả: với $p$ nguyên tố lẻ, $\left(\left(\tfrac{p-1}{2}\right)!\right)^2 \equiv (-1)^{\frac{p+1}{2}} \pmod p$. Khi $p \equiv 1 \pmod 4$, $\left(\tfrac{p-1}{2}\right)!$ là một căn bậc hai của $-1$.

## Hàm Carmichael $\lambda(n)$
$\lambda(n)$ là số mũ **nhỏ nhất** sao cho $a^{\lambda(n)} \equiv 1 \pmod n$ với mọi $a$ nguyên tố cùng nhau với $n$.
- $\lambda(p^k) = \varphi(p^k)$ với $p$ lẻ; $\lambda(2) = 1$, $\lambda(4) = 2$, $\lambda(2^k) = 2^{k-2}$ khi $k \ge 3$.
- $\lambda(\text{lcm}) $: $\lambda(n) = \text{lcm}(\lambda(p_1^{k_1}), \lambda(p_2^{k_2}), \dots)$.
- Luôn có $\lambda(n) \mid \varphi(n)$. Ví dụ $\lambda(15) = \text{lcm}(2, 4) = 4$ trong khi $\varphi(15) = 8$.

## Số giả nguyên tố và số Carmichael
Kiểm tra Fermat: nếu $a^{n-1} \not\equiv 1 \pmod n$ thì $n$ là hợp số. Nhưng có hợp số vượt qua kiểm tra với mọi $a$: **số Carmichael**.

> **Tiêu chuẩn Korselt.** $n$ là số Carmichael khi và chỉ khi $n$ là hợp số, không có ước chính phương, và $p - 1 \mid n - 1$ với mọi ước nguyên tố $p$ của $n$ (tương đương $\lambda(n) \mid n - 1$).

Số Carmichael nhỏ nhất: $561 = 3 \cdot 11 \cdot 17$ ($2, 10, 16$ đều chia hết $560$). Vì vậy trong lập trình người ta dùng Miller–Rabin.

## Bài tập
1. Tìm số dư của $(p-1)!$ khi chia cho $p$ với $p = 101$.
2. Chứng minh $n > 4$ hợp số thì $(n-1)! \equiv 0 \pmod n$.
3. Tính $\lambda(1000)$.
''', [
 ('(12)! chia cho 13 dư bao nhiêu?', ['0', '1', '12', '6'], 2, 'Wilson: (p−1)! ≡ −1 ≡ 12.'),
 ('λ(15) bằng?', ['2', '4', '8', '15'], 1, 'lcm(λ(3), λ(5)) = lcm(2, 4) = 4.'),
 ('Số Carmichael nhỏ nhất là?', ['341', '561', '1105', '91'], 1, '561 = 3·11·17.'),
 ('Tiêu chuẩn Korselt yêu cầu n không có ước chính phương và?', ['p + 1 | n + 1', 'p − 1 | n − 1 với mọi ước nguyên tố p', 'n lẻ', 'n chia hết cho 3'], 1, 'Tương đương λ(n) | n − 1.'),
 ('λ(2⁵) bằng?', ['4', '8', '16', '32'], 1, 'λ(2^k) = 2^{k−2} với k ≥ 3.'),
])

lec('math', 'm-binomial-identities', 'combinatorics', 2, 'Đẳng thức tổ hợp: Vandermonde, cây gậy khúc côn cầu, đếm hai cách', 'Binomial identities: Vandermonde, hockey stick, double counting',
 'Các đẳng thức nhị thức hay gặp và kỹ thuật chứng minh bằng đếm hai cách thay cho biến đổi đại số.',
 'Frequently used binomial identities and proofs by double counting instead of algebra.', r'''
## Đẳng thức cơ bản
- Đối xứng: $\binom{n}{k} = \binom{n}{n-k}$.
- Pascal: $\binom{n}{k} = \binom{n-1}{k-1} + \binom{n-1}{k}$.
- Tổng một hàng: $\sum_k \binom{n}{k} = 2^n$; tổng đan dấu bằng $0$ (với $n \ge 1$).
- Rút gọn: $k\binom{n}{k} = n\binom{n-1}{k-1}$, suy ra $\sum_k k\binom{n}{k} = n 2^{n-1}$.

## Đẳng thức "cây gậy khúc côn cầu" (hockey stick)
> $\displaystyle\sum_{i=r}^{n} \binom{i}{r} = \binom{n+1}{r+1}.$

**Đếm hai cách.** Chọn $r + 1$ số từ $\{1, \dots, n+1\}$. Phân loại theo số lớn nhất $i + 1$: còn lại chọn $r$ số từ $i$ số nhỏ hơn, có $\binom{i}{r}$ cách. Trên tam giác Pascal, các số hạng nằm trên một đường chéo, còn tổng nằm lệch xuống, giống hình cây gậy.

## Đẳng thức Vandermonde
> $\displaystyle\sum_{k} \binom{m}{k}\binom{n}{r-k} = \binom{m+n}{r}.$

**Đếm hai cách.** Chọn $r$ người từ $m$ nam và $n$ nữ; phân loại theo số nam $k$ được chọn. Trường hợp đặc biệt $m = n = r$: $\sum_k \binom{n}{k}^2 = \binom{2n}{n}$.

## Kỹ thuật đếm hai cách
Để chứng minh $A = B$, tìm một tập hợp và đếm số phần tử theo hai cách khác nhau, một cách ra $A$, một cách ra $B$.
Ví dụ: $\sum_k k\binom{n}{k}^2 = n\binom{2n-1}{n-1}$. Chọn ủy ban $n$ người từ $n$ nam, $n$ nữ, rồi chọn chủ tịch là một nam trong ủy ban.

## Hàm sinh
$(1+x)^m (1+x)^n = (1+x)^{m+n}$: so sánh hệ số $x^r$ hai vế cho ngay Vandermonde. Hàm sinh là cách "cơ học" khi không nghĩ ra cách đếm.

## Bài tập
1. Tính $\sum_{k=0}^{n} \binom{n}{k}\binom{n}{k+1}$.
2. Chứng minh $\sum_{k} \binom{n}{2k} = 2^{n-1}$.
3. Tính $\binom{3}{3} + \binom{4}{3} + \dots + \binom{10}{3}$.
''', [
 ('C(3,3) + C(4,3) + ... + C(10,3) bằng?', ['C(10,4)', 'C(11,4)', 'C(11,3)', '2¹⁰'], 1, 'Hockey stick: tổng C(i, 3) với i ≤ 10 là C(11, 4) = 330.'),
 ('Σ_k C(n,k)² bằng?', ['2ⁿ', 'C(2n, n)', 'n·2^{n−1}', '4ⁿ'], 1, 'Vandermonde với m = n = r.'),
 ('Σ_k k·C(n,k) bằng?', ['n·2ⁿ', 'n·2^{n−1}', '2ⁿ', 'n²'], 1, 'k C(n,k) = n C(n−1,k−1).'),
 ('Đẳng thức Vandermonde có thể chứng minh nhanh bằng hàm sinh nào?', ['e^x', '(1+x)^m (1+x)^n', '1/(1−x)', 'x/(1−x)²'], 1, 'So sánh hệ số x^r.'),
 ('Σ_k C(n, 2k) (tổng các hệ số chỉ số chẵn), n ≥ 1, bằng?', ['2ⁿ', '2^{n−1}', 'n', 'C(n, n/2)'], 1, 'Cộng (1+1)ⁿ và (1−1)ⁿ rồi chia 2.'),
])

lec('math', 'm-geometry-lengths', 'geometry', 2, 'Định lý Thales, Stewart và công thức Brahmagupta', 'Thales, Stewart and Brahmagupta',
 'Tỉ lệ đoạn thẳng với đường song song, độ dài đường nối đỉnh với cạnh đối diện, và diện tích tứ giác nội tiếp.',
 'Ratios from parallel lines, the length of a cevian, and the area of a cyclic quadrilateral.', r'''
## Định lý Thales
> Một đường thẳng song song với cạnh $BC$ của tam giác $ABC$, cắt $AB$ tại $M$ và $AC$ tại $N$, thì $\dfrac{AM}{AB} = \dfrac{AN}{AC} = \dfrac{MN}{BC}$.

Chiều đảo cũng đúng: nếu $\dfrac{AM}{MB} = \dfrac{AN}{NC}$ thì $MN \parallel BC$. Một phiên bản khác của "định lý Thales" (góc nội tiếp chắn nửa đường tròn bằng $90^\circ$) thường dùng để chứng minh vuông góc.

**Hệ quả — tính chất đường phân giác.** Phân giác trong từ $A$ cắt $BC$ tại $D$ thì $\dfrac{DB}{DC} = \dfrac{AB}{AC}$.

## Định lý Stewart
Cho tam giác với $a = BC$, $b = CA$, $c = AB$, điểm $D$ trên $BC$ với $BD = m$, $DC = n$ ($m + n = a$), $AD = d$:
$$b^2 m + c^2 n = a(d^2 + mn).$$
Ghi nhớ: "man + dad = bmb + cnc".

Hệ quả:
- **Đường trung tuyến**: $m = n = a/2$ cho $m_a^2 = \dfrac{2b^2 + 2c^2 - a^2}{4}$.
- **Đường phân giác**: kết hợp với tính chất phân giác cho $\ell_a^2 = bc\left(1 - \dfrac{a^2}{(b+c)^2}\right)$.

## Công thức Brahmagupta
> Tứ giác **nội tiếp** có các cạnh $a, b, c, d$ và nửa chu vi $s$ có diện tích
$$S = \sqrt{(s-a)(s-b)(s-c)(s-d)}.$$

Cho $d = 0$ ta được **công thức Heron** của tam giác. Với tứ giác bất kỳ (công thức Bretschneider) phải trừ thêm $abcd\cos^2\frac{\alpha + \gamma}{2}$, nên tứ giác nội tiếp có diện tích **lớn nhất** khi cố định bốn cạnh.

## Ví dụ
Tam giác $5, 6, 7$: trung tuyến tới cạnh $7$ có $m^2 = \dfrac{2\cdot 25 + 2\cdot 36 - 49}{4} = \dfrac{73}{4}$.

## Bài tập
1. Tứ giác nội tiếp cạnh $3, 4, 5, 6$: tính diện tích.
2. Chứng minh công thức đường trung tuyến bằng vectơ.
''', [
 ('Trong tam giác ABC, MN ∥ BC với AM/AB = 1/3, BC = 12. MN bằng?', ['3', '4', '6', '8'], 1, 'Thales: MN = BC/3.'),
 ('Phân giác trong từ A chia BC theo tỉ lệ?', ['AB : AC', 'AC : AB', '1 : 1', 'BC : AB'], 0, 'DB/DC = AB/AC.'),
 ('Trung tuyến tới cạnh a có bình phương bằng?', ['(b² + c² − a²)/2', '(2b² + 2c² − a²)/4', '(a² + b² + c²)/3', 'bc'], 1, 'Hệ quả của định lý Stewart.'),
 ('Công thức Brahmagupta áp dụng cho?', ['Mọi tứ giác', 'Tứ giác nội tiếp', 'Hình thang', 'Tứ giác lồi bất kỳ'], 1, 'Cần tứ giác nội tiếp.'),
 ('Brahmagupta với d = 0 trở thành công thức nào?', ['Pitago', 'Heron', 'Ptolemy', 'Euler'], 1, 'Diện tích tam giác theo ba cạnh.'),
])

lec('math', 'm-miquel-butterfly', 'geometry', 3, 'Định lý Miquel và định lý con bướm', 'Miquel’s theorem and the butterfly theorem',
 'Ba đường tròn đồng quy tại điểm Miquel, và định lý con bướm về trung điểm của dây cung.',
 'Three circles concurrent at the Miquel point, and the butterfly theorem about the midpoint of a chord.', r'''
## Định lý Miquel
> Cho tam giác $ABC$ và các điểm $D \in BC$, $E \in CA$, $F \in AB$. Ba đường tròn $(AEF)$, $(BFD)$, $(CDE)$ đi qua một điểm chung $M$ (**điểm Miquel**).

**Chứng minh.** Gọi $M$ là giao điểm thứ hai của $(AEF)$ và $(BFD)$. Dùng góc nội tiếp (góc định hướng modulo $180^\circ$):
$\angle(MD, MF) = \angle(BD, BF)$ và $\angle(MF, ME) = \angle(AF, AE)$. Cộng lại: $\angle(MD, ME) = \angle(BC, BA) + \angle(AB, AC) = \angle(CB, CA)$. Vậy $M, D, C, E$ cùng nằm trên một đường tròn.

## Tứ giác toàn phần và điểm Miquel
Bốn đường thẳng ở vị trí tổng quát tạo 4 tam giác. **Bốn đường tròn ngoại tiếp** các tam giác đó đi qua một điểm chung, cũng gọi là điểm Miquel. Điểm này là tâm của phép vị tự quay biến cạnh này thành cạnh kia, rất hay dùng trong bài thi.

## Định lý con bướm
> Gọi $M$ là trung điểm dây cung $PQ$ của một đường tròn. Qua $M$ kẻ hai dây $AB$ và $CD$. $AD$ và $BC$ cắt $PQ$ lần lượt tại $X$, $Y$. Khi đó $M$ cũng là trung điểm của $XY$.

**Ý tưởng chứng minh.** Đặt $MX = x$, $MY = y$, $MP = MQ = a$. Biểu diễn tỉ số $\dfrac{XP \cdot XQ}{MX^2}$ qua tỉ số diện tích của các tam giác $AMX$, $DMX$ (dùng định lý sin), làm tương tự với $Y$ và các tam giác $BMY$, $CMY$. Nhờ phương tích $MA \cdot MB = MC \cdot MD = a^2$, hai tỉ số bằng nhau:
$$\frac{a^2 - x^2}{x^2} = \frac{a^2 - y^2}{y^2},$$
suy ra $x = y$. Một cách khác gọn hơn dùng hình học xạ ảnh (phép đối hợp trên đường thẳng $PQ$).

## Áp dụng
- Chứng minh bốn điểm cùng thuộc một đường tròn: tìm điểm Miquel.
- Bài có trung điểm dây cung và hai dây đi qua nó: nghĩ tới định lý con bướm.

## Bài tập
1. Chứng minh rằng nếu $D, E, F$ thẳng hàng thì điểm Miquel nằm trên đường tròn ngoại tiếp $ABC$.
2. Phát biểu định lý con bướm cho trường hợp $M$ không phải trung điểm (dạng tỉ số).
''', [
 ('Định lý Miquel khẳng định ba đường tròn (AEF), (BFD), (CDE)?', ['Tiếp xúc nhau', 'Đi qua một điểm chung', 'Có cùng bán kính', 'Đồng tâm'], 1, 'Điểm Miquel.'),
 ('Công cụ chính để chứng minh định lý Miquel là?', ['Định lý Pitago', 'Góc nội tiếp (góc định hướng)', 'Tọa độ', 'Định lý Ceva'], 1, 'Cộng góc để chỉ ra tứ giác nội tiếp.'),
 ('Với tứ giác toàn phần (4 đường thẳng), bao nhiêu đường tròn ngoại tiếp đi qua điểm Miquel?', ['2', '3', '4', '6'], 2, 'Bốn tam giác, bốn đường tròn.'),
 ('Định lý con bướm kết luận điều gì?', ['X, Y trùng nhau', 'M là trung điểm của XY', 'XY = PQ', 'AD ∥ BC'], 1, 'MX = MY.'),
 ('Điểm Miquel của tứ giác toàn phần là tâm của phép biến hình nào?', ['Tịnh tiến', 'Vị tự quay', 'Đối xứng trục', 'Nghịch đảo'], 1, 'Spiral similarity.'),
])

lec('math', 'm-markov-chains', 'combinatorics', 3, 'Xích Markov và bước đi ngẫu nhiên', 'Markov chains and random walks',
 'Ma trận chuyển trạng thái, phân phối dừng, xác suất hấp thụ và bài toán người đánh bạc phá sản.',
 'Transition matrices, stationary distributions, absorption probabilities and the gambler’s ruin.', r'''
## Định nghĩa
**Xích Markov** là dãy trạng thái $X_0, X_1, \dots$ mà trạng thái tiếp theo chỉ phụ thuộc trạng thái hiện tại:
$P(X_{t+1} = j \mid X_t = i, \text{quá khứ}) = p_{ij}$. Ma trận $P = (p_{ij})$ có mỗi hàng tổng bằng 1.

Phân phối sau $t$ bước: $\pi_t = \pi_0 P^t$. Tính $P^t$ bằng lũy thừa nhị phân ma trận.

## Phân phối dừng
$\pi$ là phân phối dừng nếu $\pi P = \pi$. Với xích hữu hạn, liên thông và không tuần hoàn, $\pi_t \to \pi$ bất kể $\pi_0$.

> Bước đi ngẫu nhiên trên đồ thị vô hướng liên thông (đi sang đỉnh kề ngẫu nhiên) có phân phối dừng $\pi_v = \dfrac{\deg v}{2|E|}$.

## Bài toán người đánh bạc phá sản
Có $k$ đồng, mỗi ván thắng 1 đồng với xác suất $p$, thua 1 đồng với xác suất $q = 1 - p$. Dừng khi còn 0 hoặc đạt $N$. Gọi $a_k$ là xác suất đạt $N$:
$$a_k = p\,a_{k+1} + q\,a_{k-1},\quad a_0 = 0,\ a_N = 1.$$
- $p = q = \tfrac12$: $a_k = k / N$.
- $p \ne q$: $a_k = \dfrac{1 - (q/p)^k}{1 - (q/p)^N}$.

Số ván kỳ vọng khi $p = \tfrac12$: $E_k = k(N - k)$.

## Xích hấp thụ
Chia trạng thái thành tạm thời $T$ và hấp thụ $A$. Viết $P = \begin{pmatrix} Q & R \\ 0 & I \end{pmatrix}$.
- Ma trận cơ bản $F = (I - Q)^{-1}$: $F_{ij}$ là số lần kỳ vọng ghé $j$ khi xuất phát từ $i$.
- Xác suất bị hấp thụ: $B = FR$. Số bước kỳ vọng: $F \mathbf{1}$.

## Ví dụ: tung đồng xu đến khi gặp HH
Trạng thái: chưa có gì (0), vừa ra H (1), xong (HH). $E_0 = 1 + \tfrac12 E_1 + \tfrac12 E_0$, $E_1 = 1 + \tfrac12 \cdot 0 + \tfrac12 E_0$. Giải ra $E_0 = 6$. Tương tự, HT chỉ cần trung bình 4 lần.

## Bài tập
1. Bước đi ngẫu nhiên trên chu trình $n$ đỉnh: phân phối dừng là gì?
2. Kỳ vọng số lần tung để gặp chuỗi HTH.
''', [
 ('Mỗi hàng của ma trận chuyển trạng thái có tổng bằng?', ['0', '1', 'Số trạng thái', 'Không xác định'], 1, 'Tổng xác suất đi tới mọi trạng thái.'),
 ('Phân phối dừng của bước đi ngẫu nhiên trên đồ thị vô hướng tỉ lệ với?', ['Số đỉnh', 'Bậc của đỉnh', 'Khoảng cách tới gốc', 'Chỉ số đỉnh'], 1, 'π_v = deg v / 2|E|.'),
 ('Người đánh bạc công bằng (p = 1/2) có k đồng, mục tiêu N. Xác suất đạt N là?', ['1/2', 'k/N', '(N−k)/N', '1/k'], 1, 'Nghiệm tuyến tính của truy hồi.'),
 ('Kỳ vọng số lần tung đồng xu đến khi gặp HH là?', ['4', '6', '8', '3'], 1, 'Giải hệ E₀ = 6.'),
 ('Ma trận cơ bản của xích hấp thụ là?', ['Q²', '(I − Q)⁻¹', 'R·Q', 'I + Q'], 1, 'F = I + Q + Q² + ... = (I − Q)⁻¹.'),
])

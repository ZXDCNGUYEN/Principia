from mlib import lec

# ---------------- HÌNH HỌC ----------------
lec('m-ceva-menelaus', 'geometry', 2, 'Định lý Ceva và Menelaus', 'Ceva and Menelaus theorems',
 'Điều kiện đồng quy của ba đường thẳng qua đỉnh và điều kiện thẳng hàng của ba điểm trên các cạnh.',
 'Concurrency of cevians and collinearity of points on the sides.', r'''
## Định lý Ceva
> Cho $D, E, F$ trên các cạnh $BC, CA, AB$ của tam giác $ABC$. Ba đường $AD, BE, CF$ đồng quy khi và chỉ khi
> $$\frac{BD}{DC}\cdot\frac{CE}{EA}\cdot\frac{AF}{FB} = 1.$$

**Hệ quả.** Ba trung tuyến đồng quy (mỗi tỉ số bằng 1). Ba đường phân giác đồng quy (tỉ số $\frac{BD}{DC} = \frac{AB}{AC}$). Ba đường cao đồng quy.

**Ceva dạng sin:** $\frac{\sin\angle BAD}{\sin\angle DAC}\cdot\frac{\sin\angle CBE}{\sin\angle EBA}\cdot\frac{\sin\angle ACF}{\sin\angle FCB} = 1$.

## Định lý Menelaus
> Một đường thẳng cắt các đường $BC, CA, AB$ tại $D, E, F$. Khi đó (dùng độ dài có hướng)
> $$\frac{\overline{BD}}{\overline{DC}}\cdot\frac{\overline{CE}}{\overline{EA}}\cdot\frac{\overline{AF}}{\overline{FB}} = -1.$$
Ngược lại, nếu đẳng thức đúng thì $D, E, F$ thẳng hàng.

## Ví dụ
Trung tuyến $AM$ của tam giác $ABC$, $G$ là trọng tâm. Áp dụng Menelaus cho tam giác $ABM$ với cát tuyến $C, G, \dots$ ta được $AG : GM = 2 : 1$.

## Định lý Van Aubel
Nếu $AD, BE, CF$ đồng quy tại $P$ thì $\frac{AP}{PD} = \frac{AF}{FB} + \frac{AE}{EC}$.
''', [
 ('Ceva dùng để chứng minh điều gì?', ['Ba điểm thẳng hàng', 'Ba đường đồng quy', 'Bốn điểm đồng viên', 'Hai đường song song'], 1, 'Menelaus mới dùng cho thẳng hàng.'),
 ('Với ba trung tuyến, mỗi tỉ số trong Ceva bằng?', ['1', '2', '1/2', '0'], 0, 'Trung điểm chia đôi cạnh.'),
 ('Trọng tâm chia trung tuyến theo tỉ số (từ đỉnh)?', ['1:1', '2:1', '3:1', '1:2'], 1, 'Kinh điển.'),
])

lec('m-triangle-centers', 'geometry', 2, 'Các điểm đặc biệt: đường thẳng Euler, đường tròn 9 điểm', 'Triangle centers, Euler line, nine-point circle',
 'Trọng tâm, trực tâm, tâm ngoại tiếp, tâm nội tiếp, đường thẳng Euler, đường tròn Euler và công thức Euler OI².',
 'Centroid, orthocenter, circumcenter, incenter, Euler line, nine-point circle and OI².', r'''
## Bốn điểm cơ bản
- **Trọng tâm $G$**: giao ba trung tuyến.
- **Trực tâm $H$**: giao ba đường cao.
- **Tâm ngoại tiếp $O$**: giao ba trung trực, bán kính $R = \frac{abc}{4S}$.
- **Tâm nội tiếp $I$**: giao ba phân giác, bán kính $r = \frac{S}{p}$ ($p$ là nửa chu vi).

## Đường thẳng Euler
> $O, G, H$ thẳng hàng và $\overrightarrow{OH} = 3\overrightarrow{OG}$, tức $\overrightarrow{OH} = \overrightarrow{OA} + \overrightarrow{OB} + \overrightarrow{OC}$.

## Đường tròn chín điểm (đường tròn Euler)
> Trung điểm ba cạnh, chân ba đường cao, trung điểm các đoạn $AH, BH, CH$ cùng nằm trên một đường tròn, tâm $N$ là trung điểm $OH$, bán kính $\frac R2$.

**Định lý Feuerbach:** đường tròn chín điểm tiếp xúc với đường tròn nội tiếp và ba đường tròn bàng tiếp.

## Công thức Euler
> $$OI^2 = R^2 - 2Rr,$$ suy ra $R \ge 2r$ (đẳng thức khi tam giác đều).

## Tính chất hay dùng
- Điểm đối xứng của $H$ qua mỗi cạnh nằm trên đường tròn ngoại tiếp.
- $AH = 2\cdot OM_a$ với $M_a$ là trung điểm $BC$.
- Phân giác góc $A$ cắt đường tròn ngoại tiếp tại $M$ thì $MB = MC = MI$ (bổ đề "con gà").
''', [
 ('Tâm đường tròn 9 điểm là?', ['Trọng tâm', 'Trung điểm OH', 'Tâm nội tiếp', 'Trực tâm'], 1, '$N$ là trung điểm $OH$.'),
 ('Bán kính đường tròn 9 điểm bằng?', ['$R$', '$R/2$', '$2r$', '$r$'], 1, 'Bằng nửa bán kính ngoại tiếp.'),
 ('Công thức Euler cho $OI^2$?', ['$R^2-2Rr$', '$R^2+2Rr$', '$R^2-r^2$', '$2Rr$'], 0, 'Suy ra $R \\ge 2r$.'),
])

lec('m-radical-simson', 'geometry', 3, 'Trục đẳng phương, đường thẳng Simson, tứ giác nội tiếp', 'Radical axis, Simson line, cyclic quadrilaterals',
 'Phương tích, trục và tâm đẳng phương, tiêu chuẩn tứ giác nội tiếp, đường thẳng Simson và định lý Ptolemy mở rộng.',
 'Power of a point, radical axis and center, cyclic criteria, Simson line, Ptolemy inequality.', r'''
## Phương tích
Phương tích của $P$ với đường tròn $(O, R)$: $\mathcal P(P) = OP^2 - R^2$. Mọi cát tuyến qua $P$ cắt đường tròn tại $A, B$: $\overline{PA}\cdot\overline{PB} = \mathcal P(P)$.

## Trục đẳng phương
> Tập các điểm có cùng phương tích với hai đường tròn không đồng tâm là một **đường thẳng** vuông góc với đường nối tâm.
> Ba đường tròn có tâm không thẳng hàng thì ba trục đẳng phương **đồng quy** tại tâm đẳng phương.

Ứng dụng: chứng minh ba đường đồng quy, hai đoạn tiếp tuyến bằng nhau, bốn điểm đồng viên.

## Tiêu chuẩn tứ giác nội tiếp
$ABCD$ nội tiếp khi một trong các điều sau đúng:
- $\angle A + \angle C = 180^\circ$.
- $\angle ADB = \angle ACB$ (cùng nhìn cạnh $AB$).
- $PA\cdot PC = PB \cdot PD$ với $P = AC\cap BD$.
- **Ptolemy:** $AC\cdot BD = AB\cdot CD + AD\cdot BC$. Với tứ giác bất kỳ có $\le$ (bất đẳng thức Ptolemy).

## Đường thẳng Simson
> Chân ba đường vuông góc hạ từ $P$ xuống ba cạnh tam giác $ABC$ thẳng hàng **khi và chỉ khi** $P$ nằm trên đường tròn ngoại tiếp.
Đường thẳng Simson của $P$ chia đôi đoạn $PH$ ($H$ là trực tâm).

## Định lý Pascal (đường tròn)
Sáu điểm $A, B, C, D, E, F$ trên đường tròn: giao điểm $AB\cap DE$, $BC\cap EF$, $CD\cap FA$ thẳng hàng.
''', [
 ('Trục đẳng phương của hai đường tròn vuông góc với?', ['Tiếp tuyến chung', 'Đường nối tâm', 'Đường kính bất kỳ', 'Không có quy luật'], 1, 'Luôn vuông góc với $O_1O_2$.'),
 ('Chân ba đường vuông góc từ $P$ xuống ba cạnh thẳng hàng khi?', ['$P$ là trực tâm', '$P$ thuộc đường tròn ngoại tiếp', '$P$ là trọng tâm', 'Luôn luôn'], 1, 'Định lý Simson.'),
 ('Ptolemy: tứ giác nội tiếp $ABCD$ có $AC\\cdot BD$ = ?', ['$AB\\cdot CD+AD\\cdot BC$', '$AB\\cdot BC+CD\\cdot DA$', '$AB^2+CD^2$', '$AB\\cdot CD$'], 0, 'Định lý Ptolemy.'),
])

lec('m-transformations', 'geometry', 3, 'Phép biến hình: vị tự, quay, phép nghịch đảo', 'Transformations: homothety, rotation, inversion',
 'Phép vị tự, vị tự quay, phép nghịch đảo và cách dùng chúng để đơn giản hóa bài hình.',
 'Homothety, spiral similarity, inversion and how they simplify geometry problems.', r'''
## Phép vị tự
$V(O, k)$ biến $M$ thành $M'$ với $\overrightarrow{OM'} = k\overrightarrow{OM}$. Biến đường thẳng thành đường thẳng song song, đường tròn thành đường tròn.
- Hai đường tròn bất kỳ có hai tâm vị tự (trong và ngoài).
- **Định lý Monge:** ba tâm vị tự ngoài của ba đường tròn thẳng hàng.
- Vị tự tâm $G$ tỉ số $-\frac12$ biến tam giác $ABC$ thành tam giác trung bình, biến $H$ thành $O$ (giải thích đường thẳng Euler).

## Vị tự quay
Phép quay góc $\theta$ kết hợp vị tự tỉ số $k$, tâm $S$. Nếu $AB$ và $CD$ cắt nhau tại $X$ thì tâm vị tự quay biến $A\to C$, $B\to D$ là giao điểm thứ hai của đường tròn $(XAC)$ và $(XBD)$ (**điểm Miquel**).

## Phép nghịch đảo
$I(O, R^2)$: $M \mapsto M'$ trên tia $OM$ với $OM\cdot OM' = R^2$.
> - Đường thẳng **qua** $O$ ↦ chính nó.
> - Đường thẳng **không qua** $O$ ↦ đường tròn qua $O$ (và ngược lại).
> - Đường tròn không qua $O$ ↦ đường tròn không qua $O$.
> - Bảo toàn góc giữa các đường cong.
> - $A'B' = \frac{R^2 \cdot AB}{OA\cdot OB}$.

**Khi nào dùng:** bài có nhiều đường tròn tiếp xúc hoặc đi qua cùng một điểm. Chọn tâm nghịch đảo tại điểm chung đó để biến đường tròn thành đường thẳng.

Ví dụ: chứng minh bất đẳng thức Ptolemy bằng nghịch đảo tâm $A$: $B'C' + C'D' \ge B'D'$ (bất đẳng thức tam giác) rồi đổi về độ dài gốc.
''', [
 ('Phép nghịch đảo tâm $O$ biến đường thẳng không qua $O$ thành?', ['Đường thẳng', 'Đường tròn qua $O$', 'Đường tròn không qua $O$', 'Một điểm'], 1, 'Tính chất cơ bản.'),
 ('Vị tự tâm $G$ tỉ số $-1/2$ biến trực tâm $H$ thành?', ['$G$', '$O$', '$I$', '$N$'], 1, 'Biến tam giác thành tam giác trung bình, nên trực tâm thành trực tâm tam giác trung bình, tức $O$.'),
 ('Phép nghịch đảo bảo toàn?', ['Độ dài', 'Diện tích', 'Góc', 'Tính thẳng hàng'], 2, 'Là phép biến hình bảo giác.'),
])

lec('m-projective', 'geometry', 3, 'Hình học xạ ảnh: tỉ số kép, cực–đối cực, Pascal, Brianchon', 'Projective geometry: cross ratio, pole–polar, Pascal, Brianchon',
 'Tỉ số kép và hàng điểm điều hòa, cực và đối cực, định lý Pascal, Brianchon, Desargues.',
 'Cross ratio, harmonic division, poles and polars, Pascal, Brianchon, Desargues.', r'''
## Tỉ số kép
Với bốn điểm thẳng hàng: $(A, B; C, D) = \frac{\overline{CA}}{\overline{CB}} : \frac{\overline{DA}}{\overline{DB}}$.
> Tỉ số kép **bảo toàn qua phép chiếu xuyên tâm**. Đây là bất biến quan trọng nhất của hình học xạ ảnh.

$(A, B; C, D) = -1$: hàng điểm **điều hòa**. Ví dụ: chân phân giác trong và ngoài góc $C$ chia điều hòa đoạn $AB$.

## Tứ giác toàn phần
Trong tứ giác toàn phần, mỗi đường chéo bị hai đường chéo còn lại chia điều hòa.

## Cực và đối cực
Với đường tròn $(O, R)$ và điểm $P \ne O$, **đối cực** của $P$ là đường thẳng vuông góc $OP$ tại $P'$ với $OP\cdot OP' = R^2$.
> **La Hire:** $P$ thuộc đối cực của $Q$ $\iff$ $Q$ thuộc đối cực của $P$.
Nếu $P$ nằm ngoài đường tròn, đối cực của $P$ là đường thẳng nối hai tiếp điểm.

## Các định lý thẳng hàng, đồng quy
- **Pascal:** lục giác nội tiếp conic có ba giao điểm của các cặp cạnh đối thẳng hàng.
- **Brianchon:** lục giác ngoại tiếp conic có ba đường chéo chính đồng quy (đối ngẫu của Pascal).
- **Desargues:** hai tam giác thấu xạ từ một điểm $\iff$ thấu xạ từ một đường thẳng.
- **Pappus:** $A, B, C$ trên một đường, $A', B', C'$ trên đường khác thì $AB'\cap A'B$, $BC'\cap B'C$, $CA'\cap C'A$ thẳng hàng.
''', [
 ('Hàng điểm điều hòa có tỉ số kép bằng?', ['1', '-1', '0', '2'], 1, 'Định nghĩa.'),
 ('Đại lượng bất biến qua phép chiếu xuyên tâm?', ['Độ dài', 'Tỉ số đơn', 'Tỉ số kép', 'Góc'], 2, 'Bất biến cơ bản của hình học xạ ảnh.'),
 ('Định lý đối ngẫu của Pascal là?', ['Desargues', 'Brianchon', 'Pappus', 'Menelaus'], 1, 'Brianchon cho lục giác ngoại tiếp.'),
])

lec('m-trigonometry', 'geometry', 1, 'Lượng giác: công thức và phương trình', 'Trigonometry: identities and equations',
 'Công thức cộng, nhân đôi, biến đổi tổng thành tích, phương trình lượng giác cơ bản.',
 'Addition, double-angle, sum-to-product identities and basic trigonometric equations.', r'''
## Giá trị đặc biệt
| Góc | $0$ | $\frac\pi6$ | $\frac\pi4$ | $\frac\pi3$ | $\frac\pi2$ |
|---|---|---|---|---|---|
| $\sin$ | $0$ | $\frac12$ | $\frac{\sqrt2}2$ | $\frac{\sqrt3}2$ | $1$ |
| $\cos$ | $1$ | $\frac{\sqrt3}2$ | $\frac{\sqrt2}2$ | $\frac12$ | $0$ |

## Công thức cộng
- $\sin(a\pm b) = \sin a\cos b \pm \cos a\sin b$
- $\cos(a\pm b) = \cos a\cos b \mp \sin a \sin b$
- $\tan(a+b) = \frac{\tan a + \tan b}{1 - \tan a\tan b}$

## Nhân đôi, hạ bậc
- $\sin 2a = 2\sin a\cos a$, $\cos 2a = \cos^2 a - \sin^2 a = 2\cos^2 a - 1 = 1 - 2\sin^2 a$.
- $\sin^2 a = \frac{1 - \cos 2a}{2}$, $\cos^2 a = \frac{1+\cos 2a}{2}$.

## Tổng thành tích
- $\sin a + \sin b = 2\sin\frac{a+b}2\cos\frac{a-b}2$
- $\cos a + \cos b = 2\cos\frac{a+b}2\cos\frac{a-b}2$
- $\cos a - \cos b = -2\sin\frac{a+b}2\sin\frac{a-b}2$

## Phương trình cơ bản
- $\sin x = \sin\alpha \iff x = \alpha + k2\pi$ hoặc $x = \pi - \alpha + k2\pi$.
- $\cos x = \cos\alpha \iff x = \pm\alpha + k2\pi$.
- $\tan x = \tan\alpha \iff x = \alpha + k\pi$.
- $a\sin x + b\cos x = c$: chia cho $\sqrt{a^2+b^2}$, có nghiệm khi $a^2 + b^2 \ge c^2$.

## Trong tam giác
$\tan A + \tan B + \tan C = \tan A\tan B\tan C$; $\cos A + \cos B + \cos C = 1 + \frac rR \le \frac32$.
''', [
 ('$\\cos 2a$ bằng?', ['$2\\sin a\\cos a$', '$1-2\\sin^2a$', '$2\\cos a$', '$\\sin^2a-\\cos^2a$'], 1, 'Một trong ba dạng.'),
 ('$\\sin x + \\cos x = 2$ có nghiệm không?', ['Có', 'Không', 'Có vô số', 'Chỉ $x=\\pi/4$'], 1, '$1^2+1^2 = 2 < 4$.'),
 ('$\\sin\\frac\\pi3$ bằng?', ['$\\frac12$', '$\\frac{\\sqrt2}2$', '$\\frac{\\sqrt3}2$', '1'], 2, 'Giá trị đặc biệt.'),
])

# ---------------- GIẢI TÍCH ----------------
lec('m-taylor', 'analysis', 3, 'Khai triển Taylor và xấp xỉ', 'Taylor expansion and approximation',
 'Đa thức Taylor, phần dư, khai triển của các hàm sơ cấp và ứng dụng tính giới hạn.',
 'Taylor polynomials, remainder, expansions of elementary functions and limits.', r'''
## Công thức Taylor
> $$f(x) = \sum_{k=0}^{n} \frac{f^{(k)}(a)}{k!}(x-a)^k + R_n(x),$$
> với phần dư Lagrange $R_n(x) = \frac{f^{(n+1)}(\xi)}{(n+1)!}(x-a)^{n+1}$ ($\xi$ nằm giữa $a$ và $x$).

## Khai triển Maclaurin ($a = 0$)
- $e^x = 1 + x + \frac{x^2}{2!} + \frac{x^3}{3!} + \cdots$
- $\sin x = x - \frac{x^3}{3!} + \frac{x^5}{5!} - \cdots$
- $\cos x = 1 - \frac{x^2}{2!} + \frac{x^4}{4!} - \cdots$
- $\ln(1+x) = x - \frac{x^2}2 + \frac{x^3}3 - \cdots$ ($|x| < 1$)
- $(1+x)^\alpha = 1 + \alpha x + \frac{\alpha(\alpha-1)}{2}x^2 + \cdots$
- $\frac{1}{1-x} = 1 + x + x^2 + \cdots$

> **Công thức Euler:** từ các khai triển trên, $e^{ix} = \cos x + i\sin x$.

## Tính giới hạn
$$\lim_{x\to0}\frac{x - \sin x}{x^3} = \lim\frac{x - (x - x^3/6 + o(x^3))}{x^3} = \frac16.$$

## Xấp xỉ
$\sqrt{1{,}02} \approx 1 + \frac{0{,}02}{2} = 1{,}01$; sai số cỡ $\frac{(0{,}02)^2}{8}$.

## Bất đẳng thức suy ra
$e^x \ge 1 + x$, $\sin x \le x$ với $x \ge 0$, $\ln(1+x) \le x$.
''', [
 ('Hệ số của $x^3$ trong khai triển $\\sin x$?', ['$1/6$', '$-1/6$', '$1/3$', '0'], 1, '$-\\frac{x^3}{3!}$.'),
 ('$\\lim_{x\\to0}\\frac{e^x-1-x}{x^2}$ bằng?', ['0', '1', '1/2', '$\\infty$'], 2, '$e^x = 1 + x + x^2/2 + \\dots$'),
 ('Từ Taylor suy ra $e^{ix}$ bằng?', ['$\\cos x + i\\sin x$', '$\\sin x + i\\cos x$', '$e^x i$', '$1+ix$'], 0, 'Công thức Euler.'),
])

lec('m-series', 'analysis', 3, 'Chuỗi số và chuỗi lũy thừa', 'Series and power series',
 'Tiêu chuẩn hội tụ: so sánh, tỉ số, căn, tích phân, Leibniz; bán kính hội tụ của chuỗi lũy thừa.',
 'Convergence tests: comparison, ratio, root, integral, Leibniz; radius of convergence.', r'''
## Định nghĩa
$\sum a_n$ hội tụ nếu dãy tổng riêng $S_N = \sum_{n\le N} a_n$ có giới hạn hữu hạn. Điều kiện cần: $a_n \to 0$.

## Các chuỗi mẫu
- Chuỗi hình học $\sum q^n$ hội tụ $\iff |q| < 1$, tổng $\frac{1}{1-q}$.
- Chuỗi $\sum \frac{1}{n^p}$ hội tụ $\iff p > 1$. Chuỗi điều hòa ($p=1$) **phân kỳ**.
- $\sum\frac1{n^2} = \frac{\pi^2}{6}$ (bài toán Basel).

## Tiêu chuẩn hội tụ (chuỗi dương)
- **So sánh:** $0 \le a_n \le b_n$ và $\sum b_n$ hội tụ thì $\sum a_n$ hội tụ.
- **D'Alembert:** $\lim \frac{a_{n+1}}{a_n} = L < 1$ hội tụ, $L > 1$ phân kỳ.
- **Cauchy (căn):** $\lim \sqrt[n]{a_n} = L < 1$ hội tụ.
- **Tích phân:** $f$ dương giảm, $\sum f(n)$ và $\int_1^\infty f$ cùng hội tụ hoặc cùng phân kỳ.

## Chuỗi đan dấu
> **Leibniz:** nếu $a_n$ giảm về 0 thì $\sum (-1)^n a_n$ hội tụ. Ví dụ $1 - \frac12 + \frac13 - \cdots = \ln 2$.

## Chuỗi lũy thừa
$\sum c_n x^n$ có **bán kính hội tụ** $R = \frac{1}{\limsup \sqrt[n]{|c_n|}}$: hội tụ tuyệt đối khi $|x| < R$, phân kỳ khi $|x| > R$. Trong khoảng hội tụ được đạo hàm và tích phân từng số hạng.
''', [
 ('Chuỗi $\\sum \\frac1n$?', ['Hội tụ về 1', 'Hội tụ về $\\ln 2$', 'Phân kỳ', 'Hội tụ về $e$'], 2, 'Chuỗi điều hòa phân kỳ.'),
 ('$\\sum_{n\\ge1}\\frac1{n^2}$ bằng?', ['1', '2', '$\\frac{\\pi^2}6$', '$e$'], 2, 'Bài toán Basel (Euler).'),
 ('Bán kính hội tụ của $\\sum \\frac{x^n}{2^n}$?', ['1', '2', '1/2', '$\\infty$'], 1, '$\\sqrt[n]{1/2^n} = 1/2$.'),
])

lec('m-fourier-ode', 'analysis', 3, 'Chuỗi Fourier và phương trình vi phân cơ bản', 'Fourier series and basic ODEs',
 'Khai triển hàm tuần hoàn thành tổng sin, cos; phương trình vi phân tách biến, tuyến tính cấp 1 và cấp 2 hệ số hằng.',
 'Fourier series of periodic functions; separable, first-order linear and constant-coefficient ODEs.', r'''
## Chuỗi Fourier
Hàm tuần hoàn chu kỳ $2\pi$ được viết thành
> $$f(x) \sim \frac{a_0}{2} + \sum_{n\ge1}\left(a_n\cos nx + b_n \sin nx\right),$$
> $$a_n = \frac1\pi\int_{-\pi}^{\pi} f(x)\cos nx\,dx,\quad b_n = \frac1\pi\int_{-\pi}^{\pi} f(x)\sin nx\,dx.$$

Ví dụ: $f(x) = x$ trên $(-\pi, \pi)$ cho $x = 2\sum_{n\ge1}\frac{(-1)^{n+1}}{n}\sin nx$. Thay $x = \frac\pi2$ được $\frac\pi4 = 1 - \frac13 + \frac15 - \cdots$.

**Đẳng thức Parseval:** $\frac1\pi\int f^2 = \frac{a_0^2}2 + \sum(a_n^2 + b_n^2)$, từ đó suy ra $\sum\frac1{n^2} = \frac{\pi^2}6$.

Trong tin học, phép biến đổi Fourier rời rạc (FFT) nhân đa thức trong $O(n\log n)$.

## Phương trình vi phân
**Tách biến:** $y' = g(x)h(y) \Rightarrow \int\frac{dy}{h(y)} = \int g(x)\,dx$. Ví dụ $y' = ky \Rightarrow y = Ce^{kx}$ (tăng trưởng, phân rã phóng xạ).

**Tuyến tính cấp 1:** $y' + p(x)y = q(x)$. Nhân thừa số tích phân $\mu = e^{\int p}$: $(\mu y)' = \mu q$.

**Cấp 2 hệ số hằng:** $y'' + ay' + by = 0$. Phương trình đặc trưng $\lambda^2 + a\lambda + b = 0$:
- hai nghiệm thực $\lambda_1 \ne \lambda_2$: $y = C_1e^{\lambda_1x} + C_2e^{\lambda_2x}$;
- nghiệm kép: $y = (C_1 + C_2x)e^{\lambda x}$;
- nghiệm phức $\alpha \pm i\beta$: $y = e^{\alpha x}(C_1\cos\beta x + C_2\sin\beta x)$ (dao động điều hòa).
''', [
 ('Nghiệm của $y\' = 3y$ là?', ['$Ce^{3x}$', '$3x + C$', '$Cx^3$', '$e^{x/3}$'], 0, 'Tách biến.'),
 ('$y\'\' + y = 0$ có nghiệm tổng quát?', ['$C_1e^x+C_2e^{-x}$', '$C_1\\cos x + C_2\\sin x$', '$(C_1+C_2x)e^x$', '$Cx$'], 1, 'Nghiệm đặc trưng $\\pm i$.'),
 ('Từ chuỗi Fourier của $x$, thay $x=\\pi/2$ ta được tổng nào?', ['$\\sum 1/n^2$', '$1-\\frac13+\\frac15-\\cdots = \\frac\\pi4$', '$\\ln 2$', '$e$'], 1, 'Chuỗi Leibniz.'),
])

# ---------------- CHỨNG MINH ----------------
lec('m-induction', 'proof', 1, 'Quy nạp toán học', 'Mathematical induction',
 'Quy nạp thường, quy nạp mạnh, quy nạp lùi (Cauchy) và các lỗi hay gặp.',
 'Ordinary, strong and backward (Cauchy) induction and common pitfalls.', r'''
## Quy nạp thường
> Để chứng minh $P(n)$ đúng với mọi $n \ge n_0$:
> 1. **Cơ sở:** $P(n_0)$ đúng.
> 2. **Bước quy nạp:** giả sử $P(k)$ đúng, chứng minh $P(k+1)$ đúng.

**Ví dụ.** $1 + 3 + \dots + (2n-1) = n^2$. Cơ sở $n=1$ đúng. Nếu đúng với $k$ thì tổng đến $2k+1$ bằng $k^2 + 2k + 1 = (k+1)^2$.

## Quy nạp mạnh
Giả sử $P(n_0), \dots, P(k)$ đều đúng, chứng minh $P(k+1)$. Ví dụ: mọi số $n \ge 2$ là tích các số nguyên tố.

## Quy nạp lùi (Cauchy)
Chứng minh $P(2^m)$ đúng với mọi $m$, rồi chứng minh $P(n) \Rightarrow P(n-1)$. Cauchy dùng cách này chứng minh AM-GM.

## Củng cố giả thiết
Đôi khi mệnh đề **mạnh hơn** lại dễ chứng minh hơn. Ví dụ: chứng minh $\sum_{k=1}^n \frac{1}{k^2} < 2$ khó quy nạp trực tiếp, nhưng $\sum_{k=1}^n\frac1{k^2} \le 2 - \frac1n$ thì quy nạp được.

## Lỗi hay gặp
- Quên kiểm tra cơ sở.
- Bước quy nạp không đúng cho trường hợp nhỏ (lỗi "mọi con ngựa cùng màu": bước $1 \to 2$ sai).
''', [
 ('Quy nạp gồm hai bước nào?', ['Cơ sở và bước quy nạp', 'Giả sử và phản chứng', 'Đếm và so sánh', 'Đoán và thử'], 0, 'Định nghĩa.'),
 ('Để chứng minh $\\sum 1/k^2 < 2$ bằng quy nạp nên chứng minh?', ['$\\le 2 - 1/n$', '$< 1$', '$\\le 2 + 1/n$', '$= \\pi^2/6$'], 0, 'Củng cố giả thiết.'),
 ('Lỗi "mọi con ngựa cùng màu" nằm ở?', ['Cơ sở', 'Bước từ 1 sang 2', 'Bước từ 2 sang 3', 'Không có lỗi'], 1, 'Hai tập con không giao nhau khi $n=2$.'),
])

lec('m-proof-methods', 'proof', 2, 'Phản chứng, lùi vô hạn, bất biến và cực hạn', 'Contradiction, descent, invariants and extremal principle',
 'Các phương pháp chứng minh hay dùng trong thi học sinh giỏi.',
 'The proof methods most used in olympiad problems.', r'''
## Phản chứng
Giả sử điều cần chứng minh sai, suy ra mâu thuẫn.
**Ví dụ.** $\sqrt2$ vô tỉ: nếu $\sqrt2 = \frac pq$ tối giản thì $p^2 = 2q^2$, suy ra $p$ chẵn, rồi $q$ chẵn, mâu thuẫn.
**Ví dụ.** Có vô hạn số nguyên tố (Euclid): xét $p_1p_2\cdots p_k + 1$.

## Lùi vô hạn (Fermat)
Từ một nghiệm nguyên dương, dựng nghiệm nhỏ hơn; vì không có dãy số nguyên dương giảm vô hạn nên vô nghiệm.
Ví dụ $x^2 + y^2 = 3z^2$ chỉ có nghiệm $0$: xét mod 3 thì $3 \mid x, y$, chia cho 3 được nghiệm nhỏ hơn.

## Bất biến
Tìm một đại lượng **không đổi** (hoặc chỉ đổi theo một hướng) qua mỗi bước biến đổi.
- Bảng $8\times8$ bỏ hai ô góc đối diện không lát được bằng domino: tô màu bàn cờ, mỗi domino phủ 1 trắng 1 đen nhưng số ô hai màu chênh 2.
- Trò chơi trên bảng: tổng, tính chẵn lẻ, số dư của tổng thường là bất biến.

## Đơn biến (monovariant)
Đại lượng tăng (hoặc giảm) ngặt sau mỗi bước và bị chặn, nên quá trình phải dừng.

## Nguyên lý cực hạn
Xét phần tử **lớn nhất / nhỏ nhất**: đoạn dài nhất, điểm xa nhất, số nhỏ nhất thỏa tính chất…
Ví dụ: trong hữu hạn điểm không cùng nằm trên một đường thẳng, có đường thẳng đi qua đúng hai điểm (Sylvester–Gallai): xét cặp (điểm, đường) có khoảng cách nhỏ nhất.

## Đếm hai cách
Đếm một đại lượng theo hai cách rồi cho bằng nhau. Ví dụ $\sum_k \binom nk^2 = \binom{2n}{n}$.
''', [
 ('Bàn cờ $8\\times8$ bỏ hai góc đối diện có lát được bằng 31 domino không?', ['Được', 'Không', 'Chỉ khi xoay', 'Tuỳ cách đặt'], 1, 'Hai góc đối diện cùng màu.'),
 ('Chứng minh $\\sqrt2$ vô tỉ thường dùng phương pháp nào?', ['Quy nạp', 'Phản chứng', 'Bất biến', 'Dirichlet'], 1, 'Giả sử hữu tỉ rồi suy ra mâu thuẫn.'),
 ('$\\sum_k\\binom nk^2$ bằng?', ['$2^n$', '$\\binom{2n}{n}$', '$n^2$', '$4^n$'], 1, 'Đếm hai cách (Vandermonde).'),
])

lec('m-combinatorial-games', 'proof', 2, 'Trò chơi tổ hợp và chiến thuật', 'Combinatorial games and strategies',
 'Vị trí thắng/thua, chiến thuật đối xứng, trò Nim, định lý Sprague–Grundy, đánh cắp chiến thuật.',
 'Winning/losing positions, symmetry strategy, Nim, Sprague–Grundy and strategy stealing.', r'''
## Vị trí thắng, thua
Trò chơi hai người, đi luân phiên, ai không đi được thì thua.
- Vị trí **thua (P)**: mọi nước đi đều dẫn tới vị trí thắng.
- Vị trí **thắng (N)**: có ít nhất một nước đi tới vị trí thua.
Tính ngược từ trạng thái cuối.

**Ví dụ.** Có $n$ viên sỏi, mỗi lượt bốc 1 đến 3 viên. Người đi trước thua $\iff 4 \mid n$.

## Chiến thuật đối xứng
Người thứ hai "bắt chước" nước đi đối xứng. Ví dụ đặt đồng xu lên bàn tròn: người đầu đặt vào tâm rồi đặt đối xứng qua tâm.

## Trò Nim
Nhiều đống sỏi, mỗi lượt bốc số bất kỳ từ một đống.
> Người đi trước thua $\iff a_1 \oplus a_2 \oplus \cdots \oplus a_k = 0$.

## Sprague–Grundy
Mỗi trạng thái có giá trị $g(s) = \operatorname{mex}\{g(t) : s \to t\}$. Tổng nhiều trò chơi độc lập có giá trị bằng XOR các giá trị; vị trí thua $\iff$ giá trị bằng 0.

## Đánh cắp chiến thuật
Chứng minh người đi trước **không thể thua** mà không cần chỉ ra chiến thuật. Ví dụ trò Chomp (bánh sô-cô-la): nếu người thứ hai có chiến thuật thắng, người đầu có thể "cướp" nó bằng nước đầu tiên ăn ô góc.
''', [
 ('Bốc 1–3 viên, có 20 viên, người đi trước?', ['Thắng', 'Thua', 'Hòa', 'Không xác định'], 1, '$4 \\mid 20$.'),
 ('Nim với các đống 3, 5, 6: người đi trước?', ['Thắng', 'Thua', 'Hòa', 'Tuỳ'], 1, '$3\\oplus5\\oplus6 = 0$.'),
 ('$\\operatorname{mex}\\{0, 1, 3\\}$ bằng?', ['0', '2', '4', '3'], 1, 'Số tự nhiên nhỏ nhất không có trong tập.'),
])

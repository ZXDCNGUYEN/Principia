"""Real olympiad problems (IMO, USAMO, IPhO, IChO) for the "Đề thi thật" tab: rewritten in Vietnamese with reference answers.
Output: server/exercise-bank-3.json. Proofs are graded by AI against `answer`/`solution`; items with `numeric` are graded instantly."""
import json, os
OUT = os.path.join(os.path.dirname(__file__), '..', 'server', 'exercise-bank-3.json')
items = []
def add(subject, paper, ptitle, exam, topic, level, title, statement, answer, solution, numeric=None, tol=0):
    head = exam.split(' · ')[0]                      # "IMO 1988"
    comp, year = head.split()[0], head.split()[1]
    e = dict(id=f'x3-{len(items)+1:03d}', subject=subject, track='chuyen', topic=topic, level=level, title=title, statement=statement,
             answer=answer, solution=solution, source='bank', paper=f'{comp.lower()}-{year}', paperTitle=head, examId=comp.lower(), exam=exam)
    if numeric is not None: e['numeric'] = numeric; e['tol'] = tol
    items.append(e)

# ---------------- TOÁN ----------------
P = ('imo-nt', 'IMO · Số học (tuyển chọn)')
add('math', *P, 'IMO 1959 · Bài 1', 'Số học', 2, 'Phân số tối giản', 'Chứng minh rằng phân số $\\dfrac{21n+4}{14n+3}$ tối giản với mọi số tự nhiên $n$.',
    'Vì $3(14n+3) - 2(21n+4) = 1$ nên ước chung lớn nhất của tử và mẫu bằng 1.', 'Gọi $d = \\gcd(21n+4, 14n+3)$. Khi đó $d \\mid 3(14n+3) - 2(21n+4) = 1$, nên $d = 1$.')
add('math', *P, 'IMO 1962 · Bài 1', 'Số học', 2, 'Chuyển chữ số 6 lên đầu', 'Tìm số tự nhiên $n$ nhỏ nhất có chữ số tận cùng là $6$ sao cho khi xoá chữ số $6$ ở cuối và viết nó lên đầu thì được số mới gấp $4$ lần $n$.',
    '$n = 153846$.', 'Viết $n = 10x + 6$ với $x$ có $k$ chữ số. Điều kiện: $6\\cdot 10^k + x = 4(10x+6)$, tức $39x = 6\\cdot 10^k - 24$, hay $13x = 2(10^k - 4)$. Cần $10^k \\equiv 4 \\pmod{13}$; $k$ nhỏ nhất là $5$, cho $x = 15384$, $n = 153846$ (kiểm tra: $4 \\cdot 153846 = 615384$).', [153846])
add('math', *P, 'IMO 1960 · Bài 1', 'Số học', 2, 'Số có ba chữ số', 'Tìm mọi số có ba chữ số $N$ sao cho $N$ chia hết cho $11$ và $\\dfrac{N}{11}$ bằng tổng bình phương các chữ số của $N$.',
    '$N = 550$ và $N = 803$.', 'Viết $N = 100a + 10b + c$. Vì $11 \\mid N$ nên $b = a + c$ hoặc $b = a + c - 11$. Thay vào $N = 11(a^2+b^2+c^2)$ và xét chẵn lẻ, chỉ còn $(a,b,c) = (5,5,0)$ và $(8,0,3)$. Kiểm tra: $550/11 = 50 = 25+25+0$, $803/11 = 73 = 64+0+9$.', [550, 803])
add('math', *P, 'IMO 1990 · Bài 3', 'Số học', 3, 'n² chia hết 2ⁿ + 1', 'Tìm mọi số nguyên $n > 1$ sao cho $\\dfrac{2^n + 1}{n^2}$ là số nguyên.',
    'Chỉ có $n = 3$.', '$n$ lẻ. Gọi $p$ là ước nguyên tố nhỏ nhất của $n$; cấp của $2$ theo mod $p$ chia $2n$ và $p-1$, nên chia $\\gcd(2n, p-1) = 2$, suy ra $p \\mid 3$, $p = 3$. Dùng bổ đề nâng số mũ (LTE): $v_3(2^n+1) = 1 + v_3(n)$, mà cần $\\ge 2v_3(n)$, nên $v_3(n) = 1$. Viết $n = 3m$, $\\gcd(m,3)=1$; nếu $m > 1$, lấy $q$ là ước nguyên tố nhỏ nhất của $m$, cấp của $2$ mod $q$ chia $\\gcd(6n, q-1)$ là ước của $6$, suy ra $q \\mid 2^6 - 1 = 63$, nên $q = 7$; nhưng $2^n + 1 \\equiv 2, 3, 5 \\pmod 7$, mâu thuẫn. Vậy $n = 3$.', [3])
add('math', *P, 'IMO 2005 · Bài 4', 'Số học', 3, 'Nguyên tố cùng nhau với cả dãy', 'Cho dãy $a_n = 2^n + 3^n + 6^n - 1$ ($n \\ge 1$). Tìm mọi số nguyên dương nguyên tố cùng nhau với mọi số hạng của dãy.',
    'Chỉ có số $1$.', 'Ta chứng minh mọi số nguyên tố $p$ đều chia một số hạng nào đó. $a_2 = 48$ chia hết cho $2$ và $3$. Với $p \\ge 5$, xét $n = p - 2$: theo định lý Fermat, $6a_{p-2} = 3\\cdot 2^{p-1} + 2\\cdot 3^{p-1} + 6^{p-1} - 6 \\equiv 3 + 2 + 1 - 6 = 0 \\pmod p$, nên $p \\mid a_{p-2}$. Vậy số nguyên dương nào $> 1$ cũng có ước nguyên tố chia một số hạng.', [1])
add('math', *P, 'IMO 1988 · Bài 6', 'Số học', 3, 'Bước nhảy Viète', 'Cho $a, b$ là các số nguyên dương sao cho $ab + 1$ chia hết $a^2 + b^2$. Chứng minh rằng $\\dfrac{a^2 + b^2}{ab + 1}$ là bình phương của một số nguyên.',
    'Chứng minh bằng bước nhảy Viète (Vieta jumping).', 'Giả sử $k = \\frac{a^2+b^2}{ab+1}$ không chính phương; chọn cặp $(a,b)$ với $a \\ge b > 0$ và $a + b$ nhỏ nhất. $a$ là nghiệm của $x^2 - kbx + b^2 - k = 0$; nghiệm còn lại $a\' = kb - a = \\frac{b^2 - k}{a}$ là số nguyên. Nếu $a\' < 0$ thì $a\'^2 - kba\' + b^2 - k > 0$, vô lý; nếu $a\' = 0$ thì $k = b^2$ chính phương, trái giả thiết. Vậy $a\' > 0$ và $a\' = \\frac{b^2-k}{a} < \\frac{b^2}{a} \\le b \\le a$, nên cặp $(b, a\')$ có tổng nhỏ hơn, mâu thuẫn.')
add('math', *P, 'IMO 2006 · Bài 4', 'Số học', 3, 'Phương trình mũ nghiệm nguyên', 'Tìm mọi cặp số nguyên $(x, y)$ thoả mãn $1 + 2^x + 2^{2x+1} = y^2$.',
    '$(x, y) = (0, 2), (0, -2), (4, 23), (4, -23)$.', 'Với $x < 0$ không có nghiệm nguyên. $x = 0$ cho $y = \\pm 2$. Với $x \\ge 1$, $2^x(1 + 2^{x+1}) = (y-1)(y+1)$; giả sử $y > 0$, một trong $y \\pm 1$ chia hết cho $2^{x-1}$ nhưng không chia hết cho $4$ … Đặt $y = 2^{x-1}m + \\varepsilon$ ($m$ lẻ, $\\varepsilon = \\pm 1$), được $2^{x-2}(m^2 - 8) = 1 - \\varepsilon m$. Với $\\varepsilon = 1$ vô nghiệm; với $\\varepsilon = -1$: $2^{x-2}(m^2-8) = 1 + m$, cho $m = 3$, $x = 4$, $y = 23$.')
add('math', *P, 'IMO 1994 · Bài 4', 'Số học', 3, '(n³+1)/(mn−1) nguyên', 'Tìm mọi cặp số nguyên dương $(m, n)$ sao cho $\\dfrac{n^3 + 1}{mn - 1}$ là số nguyên.',
    '$(1,2), (1,3), (2,1), (3,1), (2,2), (2,5), (5,2), (3,5), (5,3)$.', 'Vì $mn - 1 \\mid m^3(n^3+1) = (m^3n^3 - 1) + m^3 + 1$ nên $mn - 1 \\mid m^3 + 1$: bài toán đối xứng. Giả sử $n \\ge m$. Nếu $m = 1$: $n - 1 \\mid 2$ cho $n = 2, 3$. Nếu $m = n$: $n^2 - 1 \\mid n^3 + 1$ cho $n = 2$. Nếu $n > m \\ge 2$: đặt $\\frac{n^3+1}{mn-1} = k$, xét theo mod $n$ được $k \\equiv -1$, viết $k = an - 1$, rồi chặn được $a < m$ … dẫn đến $(2,5), (3,5)$. Ghép thêm các cặp đối xứng.')
add('math', *P, 'IMO 1981 · Bài 3', 'Số học', 3, 'Cặp Fibonacci', 'Các số nguyên $m, n \\in \\{1, 2, \\dots, 1981\\}$ thoả mãn $(n^2 - mn - m^2)^2 = 1$. Tìm giá trị lớn nhất của $m^2 + n^2$.',
    '$3524578$, đạt tại $m = 987$, $n = 1597$.', 'Nếu $(m, n)$ là nghiệm với $n > m$ thì $(n - m, m)$ cũng là nghiệm; đi lùi tới $(1, 1)$, nên mọi nghiệm là hai số Fibonacci liên tiếp. Các số Fibonacci $\\le 1981$ lớn nhất là $987, 1597$, nên đáp án $987^2 + 1597^2 = 3524578$.', [3524578])

P = ('imo-alg', 'IMO · Đại số, bất đẳng thức, phương trình hàm')
add('math', *P, 'IMO 1964 · Bài 2', 'Bất đẳng thức', 2, 'Bất đẳng thức cho ba cạnh tam giác', 'Cho $a, b, c$ là độ dài ba cạnh của một tam giác. Chứng minh $a^2(b+c-a) + b^2(c+a-b) + c^2(a+b-c) \\le 3abc$.',
    'Chứng minh (tương đương bất đẳng thức Schur bậc 1).', 'Bất đẳng thức tương đương $\\sum a(a-b)(a-c) \\ge 0$, chính là bất đẳng thức Schur với $t = 1$: giả sử $a \\ge b \\ge c$, thì $a(a-b)(a-c) + b(b-a)(b-c) = (a-b)[a(a-c) - b(b-c)] \\ge 0$ và $c(c-a)(c-b) \\ge 0$.')
add('math', *P, 'IMO 1995 · Bài 2', 'Bất đẳng thức', 3, 'abc = 1', 'Cho $a, b, c > 0$ và $abc = 1$. Chứng minh $\\dfrac{1}{a^3(b+c)} + \\dfrac{1}{b^3(c+a)} + \\dfrac{1}{c^3(a+b)} \\ge \\dfrac{3}{2}$.',
    'Chứng minh bằng đổi biến $x = 1/a, \\dots$ rồi Cauchy–Schwarz và AM-GM.', 'Đặt $x = 1/a$, $y = 1/b$, $z = 1/c$ thì $xyz = 1$ và $\\frac{1}{a^3(b+c)} = \\frac{x^2}{y+z}$. Theo Cauchy–Schwarz (Engel): $\\sum \\frac{x^2}{y+z} \\ge \\frac{(x+y+z)^2}{2(x+y+z)} = \\frac{x+y+z}{2} \\ge \\frac{3\\sqrt[3]{xyz}}{2} = \\frac{3}{2}$.')
add('math', *P, 'IMO 2001 · Bài 2', 'Bất đẳng thức', 3, 'Căn thức', 'Cho $a, b, c > 0$. Chứng minh $\\dfrac{a}{\\sqrt{a^2 + 8bc}} + \\dfrac{b}{\\sqrt{b^2 + 8ca}} + \\dfrac{c}{\\sqrt{c^2 + 8ab}} \\ge 1$.',
    'Chứng minh mỗi hạng tử $\\ge \\dfrac{a^{4/3}}{a^{4/3} + b^{4/3} + c^{4/3}}$.', 'Cần $(a^{4/3}+b^{4/3}+c^{4/3})^2 \\ge a^{2/3}(a^2 + 8bc)$, tức $(b^{4/3}+c^{4/3})(2a^{4/3} + b^{4/3} + c^{4/3}) \\ge 8a^{2/3}bc$. Theo AM-GM: $b^{4/3} + c^{4/3} \\ge 2b^{2/3}c^{2/3}$ và $2a^{4/3} + b^{4/3} + c^{4/3} \\ge 4a^{2/3}b^{1/3}c^{1/3}$; nhân lại được điều cần. Cộng ba bất đẳng thức.')
add('math', *P, 'USAMO 1978 · Bài 1', 'Bất đẳng thức', 2, 'Giá trị lớn nhất của e', 'Các số thực $a, b, c, d, e$ thoả mãn $a + b + c + d + e = 8$ và $a^2 + b^2 + c^2 + d^2 + e^2 = 16$. Tìm giá trị lớn nhất của $e$.',
    '$e_{max} = \\dfrac{16}{5}$, khi $a = b = c = d = \\dfrac{6}{5}$.', 'Theo Cauchy–Schwarz: $(8 - e)^2 = (a+b+c+d)^2 \\le 4(a^2+b^2+c^2+d^2) = 4(16 - e^2)$, tức $5e^2 - 16e \\le 0$, nên $0 \\le e \\le 16/5$. Dấu bằng khi $a = b = c = d = 6/5$.', [3.2], 0.001)
add('math', *P, 'IMO 1983 · Bài 1', 'Phương trình hàm', 3, 'f(x f(y)) = y f(x)', 'Tìm mọi hàm $f: \\mathbb{R}^+ \\to \\mathbb{R}^+$ thoả mãn $f(xf(y)) = yf(x)$ với mọi $x, y > 0$ và $f(x) \\to 0$ khi $x \\to \\infty$.',
    '$f(x) = \\dfrac{1}{x}$.', '$f$ là đơn ánh (nếu $f(y_1) = f(y_2)$ thì $y_1 f(1) = y_2 f(1)$) và toàn ánh lên $\\mathbb{R}^+$. Cho $x = y = 1$: $f(f(1)) = f(1)$, nên $f(1) = 1$. Cho $x = 1$: $f(f(y)) = y$. Nếu $a$ là điểm bất động thì $f(a^2) = a^2$, quy nạp $f(a^{2^k}) = a^{2^k}$; vì $f \\to 0$ ở vô cùng nên $a \\le 1$; với $y = f(x)$ thì $f(xf(x)) = xf(x)$, nên $xf(x)$ là điểm bất động; điểm bất động $a$ cũng cho $1/a$ là điểm bất động, nên $a = 1$. Vậy $xf(x) = 1$.')
add('math', *P, 'IMO 2019 · Bài 1', 'Phương trình hàm', 3, 'Hàm trên số nguyên', 'Tìm mọi hàm $f: \\mathbb{Z} \\to \\mathbb{Z}$ sao cho với mọi số nguyên $a, b$: $f(2a) + 2f(b) = f(f(a + b))$.',
    '$f(n) = 0$ với mọi $n$, hoặc $f(n) = 2n + c$ với hằng số nguyên $c$ tuỳ ý.', 'Cho $a = 0$: $f(0) + 2f(b) = f(f(b))$. Thay vào và so sánh $(a, b)$ với $(0, a+b)$: $f(2a) + 2f(b) = f(0) + 2f(a+b)$. Cho $a = 1$, $b = n$: $f(n+1) - f(n) = \\frac{f(2) - f(0)}{2}$ là hằng, nên $f(n) = mn + c$. Thay lại: $2ma + 2mb + 3c = m^2(a+b) + mc + c$, cho $m = 0, c = 0$ hoặc $m = 2$, $c$ tuỳ ý.')
add('math', *P, 'IMO 2008 · Bài 4', 'Phương trình hàm', 3, 'Tỷ số bình phương', 'Tìm mọi hàm $f: (0, \\infty) \\to (0, \\infty)$ sao cho $\\dfrac{f(w)^2 + f(x)^2}{f(y^2) + f(z^2)} = \\dfrac{w^2 + x^2}{y^2 + z^2}$ với mọi $w, x, y, z > 0$ thoả mãn $wx = yz$.',
    '$f(x) = x$ hoặc $f(x) = \\dfrac{1}{x}$.', 'Cho $w = x = y = z = 1$: $f(1) = 1$. Cho $w = x = t$, $y = t^2$, $z = 1$... ta được $f(t)^2 \\cdot 2/(f(t^2)+1) = 2t^2/(t^4+1)$; cho $w = t$, $x = 1$, $y = z = \\sqrt{t}$: $f(t)^2 + 1 = (t^2+1)f(t)$, nên với mỗi $t$, $f(t) = t$ hoặc $f(t) = 1/t$. Giả sử có $a, b \\ne 1$ với $f(a) = a$, $f(b) = 1/b$; thay $w = a$, $x = b$, $y = z = \\sqrt{ab}$ dẫn tới $ab = 1$ hoặc mâu thuẫn, nên chỉ có hai hàm trên.')

P = ('imo-geo-comb', 'IMO · Hình học và tổ hợp')
add('math', *P, 'IMO 1961 · Bài 2', 'Hình học', 2, 'Bất đẳng thức Weitzenböck', 'Cho tam giác có ba cạnh $a, b, c$ và diện tích $S$. Chứng minh $a^2 + b^2 + c^2 \\ge 4\\sqrt{3}\\,S$. Khi nào xảy ra dấu bằng?',
    'Đúng; dấu bằng khi và chỉ khi tam giác đều.', 'Theo công thức Heron, $16S^2 = 2(a^2b^2 + b^2c^2 + c^2a^2) - (a^4 + b^4 + c^4)$. Cần $(a^2+b^2+c^2)^2 \\ge 48S^2$, tương đương $4(a^4+b^4+c^4) \\ge 4(a^2b^2+b^2c^2+c^2a^2)$, tức $(a^2-b^2)^2 + (b^2-c^2)^2 + (c^2-a^2)^2 \\ge 0$. Dấu bằng khi $a = b = c$.')
add('math', *P, 'IMO 2008 · Bài 1', 'Hình học', 3, 'Sáu điểm cùng nằm trên một đường tròn', 'Tam giác nhọn $ABC$ có trực tâm $H$. Đường tròn tâm là trung điểm của $BC$, đi qua $H$, cắt đường thẳng $BC$ tại $A_1, A_2$. Tương tự định nghĩa $B_1, B_2$ (với tâm là trung điểm $CA$) và $C_1, C_2$ (tâm là trung điểm $AB$). Chứng minh sáu điểm $A_1, A_2, B_1, B_2, C_1, C_2$ cùng nằm trên một đường tròn.',
    'Cả sáu điểm cách đều tâm $O$ đường tròn ngoại tiếp $ABC$.', 'Gọi $M_a, M_b$ là trung điểm $BC, CA$. Trục đẳng phương của hai đường tròn tâm $M_a$, $M_b$ (cùng qua $H$) vuông góc với $M_aM_b \\parallel AB$ và đi qua $H$, nên là đường cao từ $C$; do đó $C$ có cùng phương tích với hai đường tròn: $CA_1 \\cdot CA_2 = CB_1 \\cdot CB_2$, suy ra $A_1, A_2, B_1, B_2$ đồng viên. Tâm của đường tròn này nằm trên trung trực của $A_1A_2$ (trùng trung trực $BC$) và của $B_1B_2$ (trùng trung trực $CA$), nên là $O$. Tương tự với các cặp khác, mọi điểm cách $O$ cùng một khoảng, vậy sáu điểm đồng viên.')
add('math', *P, 'IMO 1987 · Bài 1', 'Tổ hợp', 2, 'Hoán vị có điểm bất động', 'Gọi $p_n(k)$ là số hoán vị của tập $\\{1, 2, \\dots, n\\}$ có đúng $k$ điểm bất động. Chứng minh $\\displaystyle\\sum_{k=0}^{n} k\\, p_n(k) = n!$.',
    'Đếm hai cách số cặp (hoán vị, điểm bất động của nó).', 'Vế trái đếm số cặp $(\\sigma, i)$ với $\\sigma(i) = i$. Đếm theo $i$: với mỗi $i$ có $(n-1)!$ hoán vị cố định $i$, tổng cộng $n \\cdot (n-1)! = n!$.')
add('math', *P, 'IMO 2011 · Bài 1', 'Tổ hợp', 3, 'Tập bốn số', 'Với tập $A = \\{a_1, a_2, a_3, a_4\\}$ gồm bốn số nguyên dương phân biệt, gọi $s_A = a_1 + a_2 + a_3 + a_4$ và $n_A$ là số cặp $(i, j)$, $1 \\le i < j \\le 4$, sao cho $a_i + a_j$ chia hết $s_A$. Tìm mọi tập $A$ để $n_A$ lớn nhất.',
    '$n_A$ lớn nhất bằng $4$, đạt khi $A = \\{d, 5d, 7d, 11d\\}$ hoặc $A = \\{d, 11d, 19d, 29d\\}$ ($d$ nguyên dương).', 'Giả sử $a_1 < a_2 < a_3 < a_4$. Các cặp $(a_2, a_4)$, $(a_3, a_4)$ có tổng lớn hơn $s_A/2$ nên không chia hết $s_A$, do đó $n_A \\le 4$. Để $n_A = 4$ cần $a_1 + a_4 = a_2 + a_3 = s_A/2$ và $a_1 + a_2 \\mid s_A$, $a_1 + a_3 \\mid s_A$. Giải hệ cho hai họ trên.')
add('math', *P, 'IMO 1964 · Bài 1', 'Số học', 1, 'Chia hết cho 7', '(a) Tìm mọi số nguyên dương $n$ sao cho $2^n - 1$ chia hết cho $7$. (b) Chứng minh rằng $2^n + 1$ không chia hết cho $7$ với mọi số nguyên dương $n$.',
    '(a) $n$ chia hết cho $3$. (b) $2^n \\bmod 7 \\in \\{1, 2, 4\\}$ nên $2^n + 1 \\not\\equiv 0$.', 'Lũy thừa của $2$ theo mod $7$ lặp lại chu kỳ $2, 4, 1$. Do đó $2^n \\equiv 1$ khi $3 \\mid n$, và $2^n + 1 \\in \\{3, 5, 2\\} \\pmod 7$, không bao giờ bằng $0$.')

# ---------------- VẬT LÝ ----------------
P = ('ipho-67-70', 'IPhO 1967–1970 (tuyển chọn)')
add('physics', *P, 'IPhO 1967 · Bài 1', 'Cơ học', 2, 'Viên đạn xuyên qua quả cầu', 'Một quả cầu khối lượng $M = 0{,}2$ kg đặt trên đỉnh một cột thẳng đứng cao $h = 5$ m. Một viên đạn khối lượng $m = 0{,}01$ kg bay ngang với vận tốc $v_0 = 500$ m/s xuyên qua tâm quả cầu. Quả cầu rơi xuống đất cách chân cột $s = 20$ m. Hỏi viên đạn rơi xuống đất cách chân cột bao xa? Bỏ qua sức cản không khí, lấy $g = 10$ m/s².',
    '$d = 100$ m.', 'Thời gian rơi $t = \\sqrt{2h/g} = 1$ s, nên vận tốc quả cầu sau va chạm $V = s/t = 20$ m/s. Bảo toàn động lượng theo phương ngang: $mv_0 = MV + mv$, suy ra $v = 500 - 20 \\cdot 20 = 100$ m/s. Viên đạn cũng rơi trong $1$ s nên đi được $d = 100$ m. (Phần năng lượng biến thành nhiệt: $1160$ J trên $1250$ J, khoảng $92{,}8\\%$.)', [100], 0.02)
add('physics', *P, 'IPhO 1967 · Bài 3', 'Nhiệt học', 3, 'Hai quả cầu chì nhận cùng nhiệt lượng', 'Hai quả cầu chì giống hệt nhau, cùng nhiệt độ ban đầu. Quả $A$ treo bằng sợi dây, quả $B$ đặt trên mặt bàn nằm ngang. Cung cấp cho mỗi quả cùng một nhiệt lượng $Q$ (không mất nhiệt). Nhiệt độ cuối của hai quả có bằng nhau không? Giải thích.',
    'Không bằng nhau: quả treo nóng hơn một chút (chênh lệch cỡ $10^{-5}$ K với quả cầu bán kính 10 cm).', 'Khi nóng lên, quả cầu nở ra. Quả đặt trên bàn có khối tâm nâng lên, nên một phần nhiệt lượng chuyển thành thế năng trọng trường, nhiệt độ tăng ít hơn. Quả treo có khối tâm hạ xuống, thế năng giảm và góp thêm vào nội năng. Hiệu ứng có thật nhưng rất nhỏ ($\\Delta t \\approx 1{,}5 \\cdot 10^{-5}$ K với dữ liệu thông thường).')
add('physics', *P, 'IPhO 1967 · Bài 4', 'Nhiệt học', 2, 'Áp suất trong bình kín có hơi nước', 'Một bình kín thể tích $V_0 = 10$ lít chứa không khí khô ở $0\\,°C$ và áp suất $1$ atm. Cho vào bình $3$ g nước rồi đun nóng tới $100\\,°C$. Tính áp suất trong bình (theo atm). Biết khối lượng riêng của hơi nước bão hoà ở $100\\,°C$ là $0{,}597$ g/l; coi không khí và hơi nước là khí lý tưởng.',
    '$p \\approx 1{,}88$ atm.', 'Nếu toàn bộ nước bay hơi, khối lượng riêng hơi là $0{,}3$ g/l $< 0{,}597$ g/l, nên nước bay hơi hết và hơi chưa bão hoà. Không khí: $p_1 = 1 \\cdot 373/273 \\approx 1{,}366$ atm. Hơi nước: $p_2 = \\frac{m}{M}\\frac{RT}{V} = \\frac{3}{18} \\cdot \\frac{0{,}082 \\cdot 373}{10} \\approx 0{,}51$ atm. Định luật Dalton: $p \\approx 1{,}88$ atm.', [1.88], 0.02)
add('physics', *P, 'IPhO 1968 · Bài 2', 'Nhiệt học', 2, 'Trộn toluen', 'Có hai cốc toluen: cốc thứ nhất $300\\ \\text{cm}^3$ ở $0\\,°C$, cốc thứ hai $110\\ \\text{cm}^3$ ở $100\\,°C$. Đổ chung hai cốc, không mất nhiệt. Hệ số nở khối của toluen là $\\beta = 0{,}001\\ °C^{-1}$. Tính thể tích hỗn hợp sau khi cân bằng nhiệt (cm³).',
    '$410\\ \\text{cm}^3$: tổng thể tích không đổi.', 'Viết $V_i = V_{0i}(1 + \\beta t_i)$, khối lượng tỷ lệ với $V_{0i}$. Nhiệt độ cân bằng $t = \\frac{V_{01}t_1 + V_{02}t_2}{V_{01} + V_{02}}$. Thể tích cuối $(V_{01} + V_{02})(1 + \\beta t) = V_{01}(1 + \\beta t_1) + V_{02}(1 + \\beta t_2) = V_1 + V_2 = 410\\ \\text{cm}^3$.', [410], 0.005)
add('physics', *P, 'IPhO 1969 · Bài 2', 'Nhiệt học', 2, 'Nước đá trong nhiệt lượng kế', 'Nhiệt lượng kế bằng đồng khối lượng $1{,}00$ kg chứa $1{,}00$ kg nước, cùng ở $10\\,°C$. Thả vào $2{,}00$ kg nước đá ở $-20\\,°C$. Nhiệt dung riêng: đồng $0{,}1$, nước $1$, nước đá $0{,}492$ kcal/(kg·°C); nhiệt nóng chảy của nước đá $78{,}7$ kcal/kg. Tìm nhiệt độ cuối, khối lượng nước và khối lượng nước đá khi cân bằng (theo thứ tự: nhiệt độ °C, nước kg, nước đá kg).',
    '$0\\,°C$; nước $0{,}89$ kg; nước đá $2{,}11$ kg.', 'Làm nóng nước đá tới $0\\,°C$ cần $2 \\cdot 0{,}492 \\cdot 20 = 19{,}68$ kcal. Đồng và nước nguội tới $0\\,°C$ toả $1 + 10 = 11$ kcal, thiếu $8{,}68$ kcal, nên có $8{,}68/78{,}7 \\approx 0{,}11$ kg nước đông đặc. Hệ ở $0\\,°C$ với $0{,}89$ kg nước và $2{,}11$ kg nước đá.', [0, 0.89, 2.11], 0.02)
add('physics', *P, 'IPhO 1969 · Bài 3', 'Điện học', 3, 'Quả cầu tích điện trên trục vòng dây', 'Một quả cầu nhỏ khối lượng $m = 1{,}0$ g, điện tích $q$, treo bằng sợi dây cách điện không khối lượng vào điểm cao nhất của một vòng tròn cứng thẳng đứng bán kính $R = 5$ cm. Vòng mang điện tích $Q$ cùng dấu, phân bố đều. $Q = q = 9{,}0 \\cdot 10^{-8}$ C, $\\varepsilon_0 = 8{,}9 \\cdot 10^{-12}$ F/m, $g = 9{,}8$ m/s². Tìm chiều dài dây (cm) để vị trí cân bằng của quả cầu nằm trên trục đối xứng của vòng (trục vuông góc với mặt phẳng vòng, qua tâm).',
    '$l \\approx 7{,}2$ cm.', 'Trên trục, điện trường của vòng hướng dọc trục: $E = \\frac{Qx}{4\\pi\\varepsilon_0 l^3}$ với $l$ là khoảng cách từ quả cầu tới các điểm của vòng (chính là chiều dài dây). Cân bằng lực: $\\frac{x}{R} = \\frac{qE}{mg}$, suy ra $l^3 = \\frac{qQR}{4\\pi\\varepsilon_0 mg}$, $l \\approx 7{,}2$ cm.', [7.2], 0.02)
add('physics', *P, 'IPhO 1969 · Bài 4', 'Quang học', 2, 'Giao thoa ở lớp không khí mỏng', 'Một tấm kính đặt phía trên một khối lập phương bằng thuỷ tinh cạnh $2$ cm, giữa chúng có một lớp không khí mỏng. Chiếu ánh sáng vuông góc có bước sóng từ $400$ nm đến $1150$ nm; ánh sáng phản xạ ở hai mặt của lớp không khí. Trong khoảng này chỉ có hai bước sóng cho cực đại giao thoa, một là $400$ nm. (a) Tìm bước sóng còn lại (nm). (b) Phải nung nóng khối lập phương thêm bao nhiêu độ để nó chạm tấm kính? Hệ số nở dài $8{,}0 \\cdot 10^{-6}\\ °C^{-1}$, đáy khối lập phương cố định.',
    '(a) $\\lambda \\approx 666{,}7$ nm; (b) $\\Delta T \\approx 3{,}1\\,°C$.', 'Có thêm nửa bước sóng do phản xạ trên mặt kính, cực đại khi $2d = (2k+1)\\lambda/2$. Với $\\lambda = 400$ nm ứng $k = 2$, $d = 500$ nm; bước sóng còn lại trong khoảng ứng $k = 1$: $\\lambda = 4d/3 \\approx 666{,}7$ nm. Để đóng khe: $\\alpha h \\Delta T = d$, $\\Delta T = \\frac{5 \\cdot 10^{-7}}{8 \\cdot 10^{-6} \\cdot 0{,}02} \\approx 3{,}1\\,°C$.', [666.7, 3.1], 0.02)
add('physics', *P, 'IPhO 1970 · Bài 2', 'Vật lý nguyên tử', 2, 'Khối lượng nguyên tử hiđrô từ tinh thể NaCl', 'Ô mạng lập phương của tinh thể NaCl có cạnh $5{,}6 \\cdot 10^{-10}$ m và chứa $4$ nguyên tử Na, $4$ nguyên tử Cl. Nguyên tử khối Na là $23$, Cl là $35{,}5$; khối lượng riêng tinh thể $2{,}22 \\cdot 10^3$ kg/m³. Tính khối lượng nguyên tử hiđrô (theo đơn vị $10^{-27}$ kg).',
    '$m_H \\approx 1{,}67 \\cdot 10^{-27}$ kg.', 'Khối lượng một ô: $\\rho a^3 \\approx 3{,}90 \\cdot 10^{-25}$ kg $= 4(23 + 35{,}5)\\,m_H$, nên $m_H \\approx 1{,}67 \\cdot 10^{-27}$ kg.', [1.67], 0.02)
add('physics', *P, 'IPhO 1970 · Bài 3', 'Điện học', 2, 'Quả cầu nối đất bên trong mặt cầu', 'Một mặt cầu kim loại mỏng bán kính $R = 0{,}20$ m chứa bên trong một quả cầu kim loại đồng tâm bán kính $r = 0{,}10$ m; quả cầu trong được nối đất bằng một dây dài qua một lỗ nhỏ trên mặt cầu. Đặt điện tích $Q = 1{,}0 \\cdot 10^{-8}$ C lên mặt cầu ngoài. Tính điện thế của mặt cầu ngoài (V) và điện dung của hệ (pF). Lấy $\\frac{1}{4\\pi\\varepsilon_0} = 9 \\cdot 10^9$.',
    '$V \\approx 225$ V; $C \\approx 44$ pF.', 'Quả cầu trong nối đất nên điện thế bằng 0: $\\frac{q}{r} + \\frac{Q}{R} = 0$, $q = -Qr/R$. Điện thế mặt ngoài $V = \\frac{Q + q}{4\\pi\\varepsilon_0 R} = \\frac{Q(R-r)}{4\\pi\\varepsilon_0 R^2} = 225$ V. Điện dung $C = Q/V = \\frac{4\\pi\\varepsilon_0 R^2}{R - r} \\approx 4{,}4 \\cdot 10^{-11}$ F.', [225, 44], 0.03)

# ---------------- HÓA HỌC ----------------
P = ('icho-68-75', 'IChO 1968–1975 (tuyển chọn)')
add('chemistry', *P, 'IChO 1968 · Bài 1', 'Phản ứng khí', 1, 'Hỗn hợp H₂ và Cl₂', 'Hỗn hợp $\\mathrm{H_2}$ và $\\mathrm{Cl_2}$ trong bình kín được chiếu sáng. Sau phản ứng, lượng clo giảm $20\\%$ và hỗn hợp có thành phần theo thể tích: $60\\%\\ \\mathrm{Cl_2}$, $10\\%\\ \\mathrm{H_2}$, $30\\%\\ \\mathrm{HCl}$. Tính thành phần phần trăm thể tích của hỗn hợp ban đầu (theo thứ tự $\\mathrm{Cl_2}$, $\\mathrm{H_2}$).',
    '$75\\%\\ \\mathrm{Cl_2}$, $25\\%\\ \\mathrm{H_2}$.', '$\\mathrm{H_2 + Cl_2 \\to 2HCl}$ không đổi số mol khí. $30$ phần HCl tạo từ $15$ phần $\\mathrm{H_2}$ và $15$ phần $\\mathrm{Cl_2}$. Ban đầu: $\\mathrm{Cl_2} = 60 + 15 = 75\\%$, $\\mathrm{H_2} = 10 + 15 = 25\\%$ (kiểm tra: clo giảm $15/75 = 20\\%$).', [75, 25], 0.01)
add('chemistry', *P, 'IChO 1968 · Bài 4', 'Hoá hữu cơ', 1, 'Xác định axit hữu cơ', 'Trung hoà $0{,}19$ g một axit hữu cơ cần $31{,}7\\ \\text{cm}^3$ dung dịch NaOH $0{,}1$ N. Hơi của axit nặng gấp $30$ lần khí hiđrô (cùng điều kiện). Xác định axit và khối lượng mol của nó.',
    'Axit axetic $\\mathrm{CH_3COOH}$, $M = 60$ g/mol (đơn chức).', '$n(\\mathrm{NaOH}) = 3{,}17 \\cdot 10^{-3}$ mol. Tỉ khối hơi cho $M = 2 \\cdot 30 = 60$ g/mol. Số mol axit $= 0{,}19/60 = 3{,}17 \\cdot 10^{-3}$ mol, bằng số mol NaOH, nên axit đơn chức: $\\mathrm{CH_3COOH}$.')
add('chemistry', *P, 'IChO 1969 · Bài 1', 'Điện hoá', 2, 'Điện phân dung dịch K₂SO₄', 'Hoà tan $20$ g $\\mathrm{K_2SO_4}$ vào $150\\ \\text{cm}^3$ nước rồi điện phân. Sau điện phân, nồng độ $\\mathrm{K_2SO_4}$ là $15\\%$ khối lượng. Tính thể tích $\\mathrm{H_2}$ và $\\mathrm{O_2}$ (lít) thu được ở $20\\,°C$, $101\\,325$ Pa.',
    '$V(\\mathrm{H_2}) \\approx 49$ lít, $V(\\mathrm{O_2}) \\approx 24{,}5$ lít.', 'Chỉ nước bị điện phân. Khối lượng nước còn lại: $20/0{,}15 - 20 = 113{,}3$ g, vậy $36{,}7$ g nước ($2{,}04$ mol) bị phân huỷ, tạo $2{,}04$ mol $\\mathrm{H_2}$ và $1{,}02$ mol $\\mathrm{O_2}$. $V = nRT/p$ với $T = 293$ K cho $\\approx 49$ l và $24{,}5$ l.', [49, 24.5], 0.02)
add('chemistry', *P, 'IChO 1970 · Bài 1', 'Hoá hữu cơ', 2, 'Khí cháy tạo CO₂ và H₂O', 'Đốt cháy $23$ g một chất khí có khối lượng riêng $2{,}05$ g/l (đktc) thu được $44$ g $\\mathrm{CO_2}$ và $27$ g $\\mathrm{H_2O}$. Xác định công thức cấu tạo của chất khí.',
    'Đimetyl ete $\\mathrm{CH_3{-}O{-}CH_3}$.', '$M = 2{,}05 \\cdot 22{,}4 \\approx 46$ g/mol, $n = 0{,}5$ mol. $n_C = 1$ mol, $n_H = 3$ mol, $m_O = 23 - 12 - 3 = 8$ g ($0{,}5$ mol). Công thức $\\mathrm{C_2H_6O}$. Etanol là chất lỏng ở điều kiện thường, nên chất khí là đimetyl ete.')
add('chemistry', *P, 'IChO 1970 · Bài 4', 'Kim loại kiềm', 2, 'Hợp kim rubiđi', 'Cho $4{,}6$ g hợp kim của rubiđi với một kim loại kiềm khác tác dụng với nước, thu được $2{,}241$ lít $\\mathrm{H_2}$ (đktc). Xác định kim loại thứ hai và phần trăm khối lượng rubiđi trong hợp kim.',
    'Kim loại thứ hai là liti; hợp kim chứa khoảng $76\\%$ Rb (và $24\\%$ Li).', '$n(\\mathrm{H_2}) = 0{,}1$ mol nên tổng số mol kim loại là $0{,}2$, khối lượng mol trung bình $23$ g/mol. Vì Rb ($85{,}5$) lớn hơn $23$ nên kim loại kia nhỏ hơn $23$: chỉ có Li ($7$). Giải $85{,}5x + 7(0{,}2 - x) = 4{,}6$: $x \\approx 0{,}0408$ mol Rb, tức $3{,}49$ g, khoảng $76\\%$.', [76], 0.02)
add('chemistry', *P, 'IChO 1970 · Bài 6', 'Hoá vô cơ', 2, 'Hai oxit của một kim loại', 'Một kim loại tạo hai oxit: oxit thứ nhất chứa $22{,}55\\%$ oxi, oxit thứ hai chứa $50{,}48\\%$ oxi (theo khối lượng). Tìm nguyên tử khối của kim loại và công thức hai oxit.',
    'Nguyên tử khối $\\approx 54{,}95$: mangan; hai oxit là $\\mathrm{MnO}$ và $\\mathrm{Mn_2O_7}$.', 'Với oxit $\\mathrm{M_2O_x}$: $\\frac{8x}{A} = \\frac{w}{1-w}$. Oxit 1: $A/x = 27{,}47$; oxit 2: $A/y = 7{,}85$; tỉ số $x : y = 2 : 7$. Lấy $x = 2$ (MO), $A = 54{,}95$ (Mn), oxit kia $\\mathrm{Mn_2O_7}$.', [54.95], 0.005)
add('chemistry', *P, 'IChO 1972 · Bài 5', 'Hoá hữu cơ', 2, 'Hiđrocacbon chỉ cho một dẫn xuất brom', 'Brom hoá một hiđrocacbon chỉ thu được một dẫn xuất monobrom duy nhất, có tỉ khối hơi so với không khí là $5{,}207$. Xác định công thức cấu tạo của hiđrocacbon.',
    '$\\mathrm{C_5H_{12}}$: 2,2-đimetylpropan (neopentan).', '$M(\\mathrm{RBr}) = 29 \\cdot 5{,}207 \\approx 151$, nên $M(\\mathrm{RH}) = 151 - 80 + 1 = 72$: $\\mathrm{C_5H_{12}}$. Chỉ một dẫn xuất monobrom khi mọi H tương đương: $\\mathrm{C(CH_3)_4}$.')
add('chemistry', *P, 'IChO 1974 · Bài 3', 'Axit – bazơ', 1, 'pH dung dịch axit axetic', 'Tính nồng độ $[\\mathrm{H_3O^+}]$ (mol/l) trong dung dịch $\\mathrm{CH_3COOH}$ $0{,}2$ M, biết $K_a = 1{,}8 \\cdot 10^{-5}$. Ghi kết quả theo đơn vị $10^{-3}$ mol/l.',
    '$[\\mathrm{H_3O^+}] \\approx 1{,}9 \\cdot 10^{-3}$ mol/l.', 'Axit yếu, phân li ít: $[\\mathrm{H_3O^+}] \\approx \\sqrt{K_a c} = \\sqrt{1{,}8 \\cdot 10^{-5} \\cdot 0{,}2} \\approx 1{,}9 \\cdot 10^{-3}$ mol/l.', [1.9], 0.03)
add('chemistry', *P, 'IChO 1975 · Bài 4', 'Axit – bazơ', 3, 'Pha loãng axit fomic', 'Dung dịch axit fomic $3\\%$ (khối lượng riêng $1{,}0049$ g/cm³) có pH $= 1{,}97$. Phải pha loãng dung dịch bao nhiêu lần để độ điện li tăng gấp $10$ lần?',
    'Khoảng $118$ lần (đáp án gốc $117{,}6$).', '$c = \\frac{1004{,}9 \\cdot 0{,}03}{46} \\approx 0{,}655$ M, $[\\mathrm{H^+}] = 10^{-1{,}97} = 1{,}07 \\cdot 10^{-2}$, $\\alpha = 0{,}0164$, $K_a = \\frac{c\\alpha^2}{1-\\alpha} \\approx 1{,}78 \\cdot 10^{-4}$. Với $\\alpha\' = 0{,}164$: $c\' = \\frac{K_a(1-\\alpha\')}{\\alpha\'^2} \\approx 5{,}57 \\cdot 10^{-3}$ M. Tỉ lệ pha loãng $c/c\' \\approx 118$.', [117.6], 0.02)
add('chemistry', *P, 'IChO 1975 · Bài 6', 'Cân bằng hoá học', 2, 'Cân bằng H₂ + I₂ ⇌ 2HI', 'Phản ứng $\\mathrm{H_2 + I_2 \\rightleftharpoons 2HI}$ có $K = 70{,}0$ ở $600\\,°C$. (a) Trộn $\\mathrm{H_2}$ và $\\mathrm{I_2}$ theo tỉ lệ mol $1:1$: bao nhiêu phần trăm iot chuyển thành HI? (b) Trộn theo tỉ lệ $\\mathrm{H_2 : I_2} = 2 : 1$ thì sao? (c) Cần trộn bao nhiêu mol $\\mathrm{H_2}$ với $1$ mol $\\mathrm{I_2}$ để $99\\%$ iot phản ứng? Ghi ba kết quả theo thứ tự (a) %, (b) %, (c) mol.',
    '(a) $80{,}7\\%$; (b) $95{,}1\\%$; (c) $6{,}59$ mol.', '(a) $\\frac{4\\alpha^2}{(1-\\alpha)^2} = 70$, $\\alpha = \\frac{\\sqrt{70}}{2 + \\sqrt{70}} = 0{,}807$. (b) $\\frac{4x^2}{(2-x)(1-x)} = 70$, tức $66x^2 - 210x + 140 = 0$, $x = 0{,}951$. (c) $\\frac{1{,}98^2}{0{,}01(n - 0{,}99)} = 70$, $n = 6{,}59$ mol.', [80.7, 95.1, 6.59], 0.01)

# ---------------- IMO 2026 ----------------
P = ('imo-2026', 'IMO 2026')
add('math', *P, 'IMO 2026 · Bài 1', 'Số học', 2, 'Khổng Tử và 2026 số trên bảng', r'''Trên bảng có $2026$ số nguyên lớn hơn $1$, không nhất thiết khác nhau. Mỗi bước, Khổng Tử chọn hai số $m > 1$ và $n > 1$ ở hai vị trí khác nhau trên bảng rồi thay chúng bằng hai số
$$\gcd(m, n) \quad \text{và} \quad \frac{\operatorname{lcm}(m, n)}{\gcd(m, n)}.$$
Ông tiếp tục cho đến khi không thực hiện được bước nào nữa.

(a) Chứng minh rằng dù Khổng Tử chọn thế nào, sau hữu hạn bước trên bảng còn đúng một số $M$ lớn hơn $1$.

(b) Chứng minh rằng giá trị của $M$ không phụ thuộc vào cách chọn của Khổng Tử.

(Ở đây $\gcd(x, y)$ là ước chung lớn nhất và $\operatorname{lcm}(x, y)$ là bội chung nhỏ nhất của hai số nguyên dương $x, y$.)''',
    r'''Với mỗi số nguyên tố $p$, gọi $g_p$ là ước chung lớn nhất của các số mũ của $p$ trong $2026$ số ban đầu. Khi đó quá trình luôn dừng và $M = \prod_p p^{g_p}$.''',
    r'''**Quá trình dừng.** Xét tích $S$ của các số trên bảng và số lượng $k$ các số lớn hơn $1$. Vì $mn = \gcd(m,n)\operatorname{lcm}(m,n)$ nên tích hai số mới bằng $\dfrac{mn}{\gcd(m,n)}$.

- Nếu $\gcd(m,n) > 1$ thì $S$ giảm thật sự.
- Nếu $\gcd(m,n) = 1$ thì hai số mới là $1$ và $mn$: $S$ giữ nguyên, $k$ giảm đi $1$.

$S$ là số nguyên dương nên chỉ giảm hữu hạn lần, và giữa hai lần giảm $S$ thì $k$ chỉ giảm hữu hạn lần. Vậy quá trình dừng, và khi đó có nhiều nhất một số lớn hơn $1$.

**Luôn còn ít nhất một số lớn hơn 1.** Nếu hai số mới đều bằng $1$ thì $\gcd(m,n) = \operatorname{lcm}(m,n) = 1$, suy ra $m = n = 1$, vô lý. Vậy khi dừng có đúng một số $M > 1$. Đó là câu (a).

**Đại lượng bất biến.** Cố định số nguyên tố $p$, gọi $a, b$ là số mũ của $p$ trong $m, n$. Sau một bước, hai số mũ này thành $\min(a,b)$ và $\max(a,b) - \min(a,b)$. Vì $\gcd(\min(a,b), \max(a,b) - \min(a,b)) = \gcd(a,b)$ (quy ước $\gcd(a,0) = a$) nên ước chung lớn nhất $g_p$ của tất cả số mũ của $p$ trên bảng không đổi.

Khi kết thúc, các số khác $M$ đều bằng $1$ nên có số mũ $0$. Do đó số mũ của $p$ trong $M$ đúng bằng $g_p$. Vậy $M = \prod_p p^{g_p}$ chỉ phụ thuộc các số ban đầu. Đó là câu (b).''')
add('math', *P, 'IMO 2026 · Bài 2', 'Hình học', 3, 'Tâm đường tròn AKL cách đều hai trung điểm', r'''Cho tam giác $ABC$, gọi $M$ và $N$ lần lượt là trung điểm của các cạnh $AB$ và $AC$. Các điểm $K$ và $L$ lần lượt nằm hẳn bên trong các tam giác $BMC$ và $BNC$, sao cho $K$ nằm hẳn bên trong tam giác $ABL$ và $L$ nằm hẳn bên trong tam giác $AKC$. Giả sử
$$\angle KBA = \angle ACL, \quad \angle LBK = \angle LNC \quad \text{và} \quad \angle LCK = \angle BMK.$$
Gọi $O$ là tâm đường tròn ngoại tiếp tam giác $AKL$. Chứng minh rằng $OM = ON$.''',
    r'''Gọi $X = BK \cap AC$, $Y = CL \cap AB$. Khi đó $M, Y, X, N$ cùng nằm trên một đường tròn, và $BC$ là trục đẳng phương của đường tròn đó với đường tròn $(AKL)$. Vì $MN \parallel BC$ nên $M$ và $N$ có cùng phương tích đối với $(AKL)$, tức là $OM = ON$.''',
    r'''Gọi $X = BK \cap AC$ và $Y = CL \cap AB$. Ký hiệu $\mathcal{P}(T, \omega)$ là phương tích của điểm $T$ đối với đường tròn $\omega$.

**Bước 1. Ba đường tròn.** Vì $\angle YBX = \angle KBA = \angle ACL = \angle YCX$ nên $B, Y, X, C$ đồng viên, suy ra $AY \cdot AB = AX \cdot AC$. Chia hai vế cho $2$ được $AY \cdot AM = AX \cdot AN$, nên $M, Y, X, N$ cùng thuộc một đường tròn $\omega$.

Vì $K$ nằm trong tam giác $ABL$ và $L$ nằm trong tam giác $BNC$ nên hai góc $\angle LBK$ và $\angle LNC$ cùng hướng. Từ $\angle LBK = \angle LNC$ suy ra $B, N, L, X$ cùng thuộc một đường tròn $\omega_1$. Tương tự, từ $\angle LCK = \angle BMK$ suy ra $C, M, K, Y$ cùng thuộc một đường tròn $\omega_2$. (Nếu $X \equiv N$ hoặc $Y \equiv M$ thì hiểu là đường tròn tiếp xúc với cạnh tương ứng tại điểm đó.)

**Bước 2. Hàm bậc nhất.** Đặt $f(T) = \mathcal{P}(T, (AKL)) - \mathcal{P}(T, \omega)$. Hiệu hai phương tích là hàm bậc nhất theo tọa độ của $T$. Ta có
$$f(A) = -\mathcal{P}(A, \omega) = -e, \quad e = \overline{AM} \cdot \overline{AY} = \overline{AN} \cdot \overline{AX}.$$

Hàm $\lambda(T) = \mathcal{P}(T, \omega_1) - \mathcal{P}(T, \omega)$ cũng bậc nhất và bằng $0$ trên đường thẳng $AC$, vì cả hai đường tròn cùng đi qua $N$ và $X$. Hơn nữa $\lambda(B) = -\overline{BM} \cdot \overline{BY}$. Viết tọa độ tỉ cự $L = uA + vB + wC$ với $u + v + w = 1$ thì $\lambda(L) = -v\,\overline{BM} \cdot \overline{BY}$. Vì $L$ thuộc cả $(AKL)$ và $\omega_1$ nên $f(L) = -\mathcal{P}(L, \omega) = \lambda(L)$. Do đó
$$-ue + v f(B) + w f(C) = -v\,\overline{BM} \cdot \overline{BY}. \quad (1)$$

**Bước 3. Rút gọn.** $L$ nằm trên $CY$ nên $u : v = BY : AY$. Mặt khác $AM = BM$, vậy $ue = u \cdot AM \cdot AY = v \cdot BY \cdot BM$. Thay vào $(1)$ được
$$v f(B) + w f(C) = 0. \quad (2)$$
Làm tương tự với $K = u'A + v'B + w'C$, dùng $\omega_2$, $K \in BX$ và $AN = CN$, ta được
$$v' f(B) + w' f(C) = 0. \quad (3)$$

Vì $A, K, L$ không thẳng hàng nên $v : w \ne v' : w'$. Từ $(2)$ và $(3)$ suy ra $f(B) = f(C) = 0$.

**Bước 4. Kết luận.** Hàm bậc nhất $f$ bằng $0$ trên $BC$ nên nhận giá trị không đổi trên mỗi đường thẳng song song với $BC$. Vì $MN \parallel BC$ nên $f(M) = f(N)$. Mà $M, N \in \omega$ nên $\mathcal{P}(M, (AKL)) = \mathcal{P}(N, (AKL))$, tức là $OM^2 - OA^2 = ON^2 - OA^2$. Vậy $OM = ON$.''')
add('math', *P, 'IMO 2026 · Bài 3', 'Tổ hợp', 3, 'Lưu Bang và Hạng Vũ chia gậy', r'''Cho số nguyên dương $n$. Lưu Bang và Hạng Vũ có một cây gậy dài $1$ và muốn chia nhau cây gậy đó. Đầu tiên Lưu Bang đánh dấu nhiều nhất $n$ điểm trên gậy, sau đó Hạng Vũ đánh dấu nhiều nhất $n$ điểm trên gậy. Các điểm được đánh dấu đôi một khác nhau. Tiếp theo, cây gậy được cắt tại tất cả các điểm đã đánh dấu, tạo thành một số khúc. Sau đó hai người luân phiên lấy, mỗi lượt lấy một khúc tùy ý chưa ai lấy, Lưu Bang lấy trước.

Mỗi người đều muốn tổng độ dài các khúc của mình lớn nhất có thể. Với mỗi $n$, hãy tìm giá trị $c$ lớn nhất sao cho Lưu Bang luôn bảo đảm lấy được tổng độ dài ít nhất là $c$, bất kể Hạng Vũ chơi thế nào.''',
    r'''$c = \dfrac{2^n}{2^{n+1} - 1}$.''',
    r'''Đặt $\delta = \dfrac{1}{2^{n+1} - 1}$. Đáp số cần chứng minh là $c = \dfrac{1 + \delta}{2}$.

**Giai đoạn lấy khúc.** Xếp các khúc theo độ dài $p_1 \ge p_2 \ge p_3 \ge \dots$ và đặt $D = p_1 - p_2 + p_3 - p_4 + \dots$. Nếu Lưu Bang luôn lấy khúc dài nhất còn lại thì ở lượt thứ $i$ của mình, anh lấy được khúc dài ít nhất $p_{2i-1}$, nên tổng ít nhất là $p_1 + p_3 + \dots = \frac{1 + D}{2}$. Tương tự, nếu Hạng Vũ luôn lấy khúc dài nhất còn lại thì Hạng Vũ được ít nhất $p_2 + p_4 + \dots$, nên Lưu Bang được nhiều nhất $\frac{1 + D}{2}$. Vậy kết quả đúng bằng $\frac{1+D}{2}$, và chỉ cần xét $D$.

**Phần của Lưu Bang.** Ta chứng minh Lưu Bang bảo đảm được $D \ge \delta$. Lưu Bang chia gậy thành $n + 1$ khúc dài $\delta, 2\delta, 4\delta, \dots, 2^n\delta$. Sau khi Hạng Vũ đánh dấu, có nhiều nhất $2n + 1$ khúc nhỏ. Ghép cặp $(p_1, p_2), (p_3, p_4), \dots$; có nhiều nhất $n$ cặp, và có thể thừa một khúc nhỏ nhất.

Lập đồ thị có $n + 1$ đỉnh là các khúc ban đầu; mỗi cặp $(p_{2i-1}, p_{2i})$ là một cạnh nối hai khúc ban đầu chứa hai khúc nhỏ đó (có thể là khuyên). Số cạnh ít hơn số đỉnh nên có một thành phần liên thông là cây. Tô các đỉnh của cây bằng hai màu sao cho hai đầu mỗi cạnh khác màu, rồi gán dấu $+$ cho một màu và $-$ cho màu kia. Tổng có dấu của các khúc ban đầu trong cây là tổng có dấu của các hiệu $p_{2i-1} - p_{2i}$, có thể cộng hoặc trừ thêm khúc thừa. Trị tuyệt đối của tổng này không vượt quá $D$.

Mặt khác, tổng có dấu của một số lũy thừa khác nhau của $2$ là số nguyên khác $0$ (lũy thừa lớn nhất lớn hơn tổng các lũy thừa còn lại). Vậy tổng nói trên có trị tuyệt đối ít nhất $\delta$, suy ra $D \ge \delta$.

**Phần của Hạng Vũ.** Ta chứng minh Hạng Vũ bảo đảm được $D \le \delta$. Nhận xét: bỏ đi hai khúc bằng nhau thì $D$ không đổi.

Giả sử Lưu Bang tạo ra $k$ khúc. Nếu $k \le n$, Hạng Vũ cắt đôi mọi khúc, khi đó $D = 0$. Nếu $k = n + 1$, xét $2^{n+1}$ tổng con của $n + 1$ độ dài; chúng đều thuộc $[0, 1]$ nên có hai tổng con chênh nhau không quá $\delta$. Bỏ các khúc chung, ta được hai tập khúc rời nhau $A, B$, không cùng rỗng, có tổng $a \ge b$ và $a - b \le \delta$.

- Mỗi khúc không thuộc $A \cup B$ được cắt đôi, hết $n + 1 - |A| - |B|$ điểm.
- Nếu $B \ne \varnothing$: tưởng tượng xếp các khúc của $A$ liền nhau thành một đoạn, các khúc của $B$ thành một đoạn, hai đoạn có chung đầu trái. Cắt $A$ tại các điểm nối của $B$ và tại điểm cuối của $B$, cắt $B$ tại các điểm nối của $A$. Cần nhiều nhất $(|B| - 1) + 1 + (|A| - 1) = |A| + |B| - 1$ điểm. Các khúc nhỏ của $A$ và $B$ bằng nhau từng cặp, chỉ thừa phần của $A$ có tổng $a - b \le \delta$.
- Nếu $B = \varnothing$: không cắt $A$, các khúc của $A$ có tổng $a \le \delta$.

Tổng số điểm đã dùng không quá $n$. Sau khi bỏ các cặp bằng nhau, các khúc còn lại có tổng không quá $\delta$ nên $D \le \delta$.

Vậy $c = \dfrac{1 + \delta}{2} = \dfrac{2^n}{2^{n+1} - 1}$.''')
add('math', *P, 'IMO 2026 · Bài 4', 'Tổ hợp', 2, 'Thiền Vu và Mộc Lan cắt tam giác', r'''Thiền Vu và Mộc Lan chơi một trò chơi với góc $\theta$ cho trước, $0^\circ < \theta < 180^\circ$, mà cả hai đều biết. Đầu tiên, Thiền Vu làm một tam giác giấy $T$ có kích thước tùy ý. Sau đó hai người lặp lại các bước sau:

- Nếu $T$ có ít nhất một góc đúng bằng $\theta$ thì trò chơi dừng và Mộc Lan thắng.
- Nếu không, Mộc Lan chọn một điểm $P$ trên biên của $T$, khác ba đỉnh, rồi cắt thẳng từ $P$ đến đỉnh đối diện, chia $T$ thành hai tam giác.
- Thiền Vu bỏ đi một trong hai tam giác. Tam giác còn lại trở thành $T$ mới.

Với những giá trị thực nào của $\theta$ thì Mộc Lan có thể bảo đảm thắng sau hữu hạn bước, bất kể Thiền Vu chơi thế nào?''',
    r'''$\theta = \dfrac{180^\circ}{n}$ với $n$ là số nguyên, $n \ge 2$.''',
    r'''Gọi một góc là *tốt* nếu số đo của nó là bội nguyên dương của $\theta$.

**Phần 1.** Nếu $\theta = 180^\circ / n$ với $n \ge 2$ thì Mộc Lan thắng.

Trường hợp $T$ có góc tốt. Giả sử góc đó bằng $k\theta$. Nếu $k = 1$ thì Mộc Lan đã thắng. Nếu $k \ge 2$, Mộc Lan cắt từ đỉnh đó, chia góc thành $\theta$ và $(k-1)\theta$. Dù Thiền Vu bỏ phần nào, tam giác còn lại có góc $\theta$ hoặc góc $(k-1)\theta$. Sau nhiều nhất $k - 1$ bước như vậy, Mộc Lan thắng.

Trường hợp $T$ không có góc tốt. Gọi $\alpha$ là góc lớn nhất, tại đỉnh $A$, hai góc kia là $\beta, \gamma$. Khi $P$ chạy trên cạnh $BC$, góc $\angle APB$ nhận mọi giá trị trong khoảng $(\gamma, \gamma + \alpha)$. Ta chứng minh khoảng này chứa một bội $j\theta$ với $1 \le j \le n - 1$:

- $n \ge 3$: ta có $\alpha \ge 60^\circ \ge \theta$ và $\alpha \ne \theta$ nên $\alpha > \theta$. Khoảng mở có độ dài lớn hơn $\theta$ nên chứa một bội của $\theta$.
- $n = 2$: $\theta = 90^\circ$. Hai góc nhỏ hơn $\beta, \gamma$ đều nhỏ hơn $90^\circ$ nên $\gamma < 90^\circ < 180^\circ - \beta = \gamma + \alpha$.

Mộc Lan chọn $P$ để $\angle APB = j\theta$; khi đó $\angle APC = (n - j)\theta$. Cả hai tam giác đều có góc tốt, trở về trường hợp trước.

**Phần 2.** Nếu $\theta$ không có dạng trên thì Thiền Vu không bao giờ thua. Khi đó $180^\circ$ không phải là bội của $\theta$. Thiền Vu chọn tam giác ban đầu không có góc tốt. Ta chứng minh Thiền Vu luôn giữ được tính chất này.

Giả sử $T = ABC$ không có góc tốt và Mộc Lan cắt từ $A$ đến $P \in BC$. Đặt $\alpha_1 = \angle BAP$, $\alpha_2 = \angle PAC$, $\varphi = \angle APB$. Hai tam giác có các góc $(\beta, \alpha_1, \varphi)$ và $(\gamma, \alpha_2, 180^\circ - \varphi)$. Giả sử cả hai đều có góc tốt. Vì $\beta, \gamma$ không tốt nên chỉ có bốn khả năng:

- $\alpha_1, \alpha_2$ cùng tốt: suy ra $\alpha = \alpha_1 + \alpha_2$ tốt, vô lý.
- $\varphi$ và $180^\circ - \varphi$ cùng tốt: suy ra $180^\circ$ là bội của $\theta$, vô lý.
- $\alpha_1$ và $180^\circ - \varphi$ cùng tốt: vì $180^\circ - \varphi = \beta + \alpha_1$ nên $\beta$ là hiệu dương của hai bội của $\theta$, suy ra $\beta$ tốt, vô lý.
- $\varphi$ và $\alpha_2$ cùng tốt: vì $\varphi = \gamma + \alpha_2$ nên $\gamma$ tốt, vô lý.

Vậy luôn có một tam giác không có góc tốt để Thiền Vu giữ lại. Tam giác đó không có góc bằng $\theta$, nên trò chơi không bao giờ dừng.''')
add('math', *P, 'IMO 2026 · Bài 5', 'Đại số', 3, 'Phương trình hàm kẹp giữa hai trung bình', r'''Ký hiệu $\mathbb{R}_{>0}$ là tập hợp các số thực dương. Tìm tất cả các hàm số $f : \mathbb{R}_{>0} \to \mathbb{R}_{>0}$ thỏa mãn
$$\sqrt{\frac{x^2 + f(y)^2}{2}} \ \ge\ \frac{f(x) + y}{2} \ \ge\ \sqrt{x f(y)}$$
với mọi $x, y \in \mathbb{R}_{>0}$.''',
    r'''$f(x) = x + c$ với $c \ge 0$ là hằng số.''',
    r'''**Thử lại.** Với $f(x) = x + c$, $c \ge 0$, ta có $f(x) + y = x + f(y)$. Hai bất đẳng thức trở thành bất đẳng thức giữa trung bình toàn phương, trung bình cộng và trung bình nhân của $x$ và $f(y)$, nên đúng.

**Bước 1.** Thay $x = f(y)$: hai vế ngoài cùng đều bằng $f(y)$, nên $f(f(y)) + y = 2f(y)$. Đặt $d(y) = f(y) - y$. Khi đó $d(f(y)) = d(y)$, suy ra $f^{k}(y) = y + k\,d(y)$ với mọi $k \ge 0$ ($f^k$ là $f$ lặp $k$ lần). Vì các số này luôn dương nên $d(y) \ge 0$. Ngoài ra, $d\big(y + k\,d(y)\big) = d(y)$.

**Bước 2.** Mọi giá trị dương của $d$ bằng nhau. Đặt $z = f(y)$, $S = x + z$, $D = x - z$. Vì $f(x) + y = S + d(x) - d(y)$ và $2(x^2 + z^2) = S^2 + D^2$ nên bất đẳng thức bên trái tương đương
$$\big(S + d(x) - d(y)\big)^2 \le S^2 + D^2. \quad (*)$$
Giả sử có $x_0, y_0$ với $a = d(x_0) > b = d(y_0) > 0$. Áp dụng $(*)$ cho $x = x_0 + ka$ và $y = y_0 + mb$; khi đó $d(x) = a$, $d(y) = b$. Với mỗi $k$ đủ lớn, chọn $m$ để $|D| \le b$. Từ $(*)$ suy ra $2S(a - b) < D^2 \le b^2$, vô lý khi $k \to \infty$ vì $S \to \infty$.

Vậy tồn tại $c > 0$ sao cho $d(x) \in \{0, c\}$ với mọi $x$ (nếu $d$ luôn bằng $0$ thì $f(x) = x$, xong).

**Bước 3.** Điểm có $d = 0$ luôn nhỏ hơn điểm có $d = c$. Giả sử $d(y) = 0$, $d(x_0) = c$ và $y \ge x_0$. Chọn $k$ để $x = x_0 + kc$ thỏa mãn $|x - y| \le c$. Khi đó $z = y$ và $(*)$ cho $(S + c)^2 \le S^2 + c^2$, tức là $2Sc \le 0$, vô lý.

**Bước 4. Không thể có cả hai loại điểm.** Giả sử có cả hai loại. Theo bước 3, tồn tại $t > 0$ là cận trên đúng của các điểm có $d = 0$ và cũng là cận dưới đúng của các điểm có $d = c$. Lấy $x$ có $d(x) = 0$ và $y$ có $d(y) = c$. Bất đẳng thức bên phải cho
$$\frac{x + y}{2} \ge \sqrt{x(y + c)}.$$
Cho $x \to t$ và $y \to t$ được $t \ge \sqrt{t(t + c)}$, vô lý vì $c > 0$.

Vậy $d$ là hằng số, tức là $f(x) = x + c$ với $c \ge 0$.''')
add('math', *P, 'IMO 2026 · Bài 6', 'Số học', 3, 'Dãy tham lam không nguyên tố cùng nhau', r'''Cho dãy vô hạn $a_1, a_2, a_3, \dots$ gồm các số nguyên lớn hơn $1$. Giả sử với mọi số nguyên dương $n$, số $a_{n+1}$ là số nguyên dương nhỏ nhất lớn hơn $a_n$ sao cho $\gcd(a_{n+1}, a_i) > 1$ với mọi $i = 1, 2, \dots, n$. Chứng minh rằng tồn tại các số nguyên dương $T$ và $L$ sao cho
$$a_{n+T} = a_n + L$$
với mọi số nguyên dương $n$.''',
    r'''Một số $m \ge a_1$ thuộc dãy khi và chỉ khi $\gcd(m, a_i) > 1$ với mọi $i$. Chứng minh điều kiện này chỉ phụ thuộc vào hữu hạn số nguyên tố (các số nguyên tố không quá $a_1^2$). Lấy $L$ là tích các số nguyên tố đó và $T$ là số số hạng của dãy trong $[a_1, a_1 + L)$.''',
    r'''Gọi $S(m)$ là tập các ước nguyên tố của $m$, và $\mathcal{F} = \{S(a_i) : i \ge 1\}$.

**Bước 1. Mô tả dãy.** Ta chứng minh: số $m \ge a_1$ thuộc dãy khi và chỉ khi $\gcd(m, a_i) > 1$ với mọi $i$.

Chiều thuận suy từ định nghĩa, xét cả $i < n$, $i = n$ và $i > n$. Chiều ngược: nếu $m > a_1$ thỏa mãn điều kiện nhưng không thuộc dãy, chọn $n$ sao cho $a_n < m < a_{n+1}$; khi đó $m$ nhỏ hơn $a_{n+1}$ mà vẫn thỏa mãn yêu cầu chọn, vô lý.

Nói cách khác, $m \ge a_1$ thuộc dãy khi và chỉ khi $S(m)$ có phần tử chung với mọi tập của $\mathcal{F}$. Đặc biệt, hai tập bất kỳ của $\mathcal{F}$ có phần tử chung, và việc $m \ge a_1$ có thuộc dãy hay không chỉ phụ thuộc $S(m)$.

**Bước 2. Các tập cực tiểu.** Gọi $\mathcal{M}$ là họ các tập cực tiểu (theo quan hệ bao hàm) của $\mathcal{F}$. Mỗi tập của $\mathcal{F}$ hữu hạn nên chứa một tập của $\mathcal{M}$. Vậy $m \ge a_1$ thuộc dãy khi và chỉ khi $S(m)$ có phần tử chung với mọi tập của $\mathcal{M}$.

**Bước 3.** Mọi số nguyên tố xuất hiện trong $\mathcal{M}$ đều không vượt quá $a_1^2$. Giả sử ngược lại, có số nguyên tố $q > a_1^2$ thuộc một tập $A \in \mathcal{M}$. Đặt $B = A \setminus \{q\}$ và $r$ là tích các phần tử của $B$.

Vì $q > a_1$ nên $q \nmid a_1$. Mà $A$ có phần tử chung với $S(a_1)$, nên $B$ chứa một số nguyên tố $p \mid a_1$, $p \le a_1$. Gọi $N$ là số nhỏ nhất có dạng $r p^e$ ($e \ge 0$) mà $N \ge a_1$. Nếu $r \ge a_1$ thì $N = r$; nếu không thì $N < a_1 p \le a_1^2$.

Ta có $S(N) = B$. Vì $A$ cực tiểu nên $B \notin \mathcal{F}$, do đó $N$ không thuộc dãy. Theo cách chọn dãy, có $a_i < N$ với $\gcd(a_i, N) = 1$, tức là $S(a_i) \cap B = \varnothing$. Nhưng $S(a_i) \cap A \ne \varnothing$ nên $q \mid a_i$. Suy ra $N > a_i \ge q > a_1^2$, vậy $N = r$.

Lấy $C \in \mathcal{M}$ với $C \subseteq S(a_i)$. Vì $C \cap A \ne \varnothing$ và $C \cap B = \varnothing$ nên $q \in C$. Gọi $s$ là tích các phần tử của $C \setminus \{q\}$. Khi đó $qs \le a_i < r$, nên $s < r$.

Vậy từ mỗi tập $A \in \mathcal{M}$ chứa $q$ với tích $r$, ta tìm được tập $C \in \mathcal{M}$ chứa $q$ với tích $s < r$. Lặp lại mãi được một dãy số nguyên dương giảm vô hạn, vô lý.

**Bước 4. Kết luận.** Gọi $L$ là tích các số nguyên tố không vượt quá $a_1^2$. Theo bước 3, mọi số nguyên tố thuộc các tập của $\mathcal{M}$ đều là ước của $L$. Do đó với mọi $m \ge a_1$, hai số $m$ và $m + L$ có cùng ước nguyên tố trong các tập của $\mathcal{M}$. Theo bước 2, $m$ thuộc dãy khi và chỉ khi $m + L$ thuộc dãy.

Gọi $T$ là số số hạng của dãy trong nửa khoảng $[a_1, a_1 + L)$; $T \ge 1$ vì có $a_1$. Phép cộng $L$ là song ánh giữ thứ tự từ các số hạng của dãy vào các số hạng không nhỏ hơn $a_1 + L$. Vì có đúng $T$ số hạng nhỏ hơn $a_1 + L$ nên số hạng thứ $n$ được chuyển thành số hạng thứ $n + T$, tức là $a_{n+T} = a_n + L$ với mọi $n \ge 1$.''')

items.sort(key=lambda e: (e['subject'], e['examId'], e['paper']))
json.dump(items, open(OUT, 'w'), ensure_ascii=False, indent=0)
print(sorted({e['paperTitle'] for e in items}))
from collections import Counter
print(len(items), Counter(e['subject'] for e in items))

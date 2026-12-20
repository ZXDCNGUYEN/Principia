# Practice bank for math, physics and chemistry: parametrised problems with numeric
# answers, so they can be graded instantly without AI. Each template makes several
# versions with different numbers. Run from the project root:
#   python3 scripts/gen-exercise-bank-2.py   -> server/exercise-bank-2.json
import json, math, random
from fractions import Fraction
random.seed(2026)
R = random.randint
U = random.uniform
ITEMS = []
SEEN = set()
PER = 13

def fm(x, d=2):
    """Vietnamese decimal: 2.5 -> 2{,}5 (for use inside $...$)."""
    if isinstance(x, Fraction): x = float(x)
    if isinstance(x, int) or (isinstance(x, float) and abs(x - round(x)) < 1e-9 and abs(x) < 1e15): return str(int(round(x)))
    s = f"{x:.{d}f}".rstrip('0').rstrip('.')
    return s.replace('.', '{,}')
def ft(x, d=2): return fm(x, d).replace('{,}', ',')

def tpl(subject, track, grade, topic, level, key, n=PER):
    def deco(fn):
        made = 0; tries = 0
        while made < n and tries < n * 20:
            tries += 1
            r = fn()
            if r is None: continue
            title, st, nums, ans, sol = r[:5]; exact = r[5] if len(r) > 5 else False
            if st in SEEN: continue
            SEEN.add(st); made += 1
            ITEMS.append(dict(id=f"x2-{key}-{made}", subject=subject, track=track, **({'grade': grade} if grade else {}), topic=topic, level=level, title=title,
                              statement=st + ('' if exact else ' (Làm tròn đến 2 chữ số thập phân nếu cần.)'),
                              answer=ans, solution=sol, numeric=[float(x) for x in nums], tol=0 if exact else 0.01))
        return fn
    return deco

# ================================================================== MATH (phổ thông)
@tpl('math', 'pt', 6, 'Ước chung và bội chung', 1, 'm6-gcdlcm')
def _():
    g = R(2, 12); a, b = g * R(2, 15), g * R(2, 15)
    if a == b: return None
    G = math.gcd(a, b); L = a * b // G
    return (f'ƯCLN và BCNN của {a} và {b}', f'Tìm ƯCLN và BCNN của ${a}$ và ${b}$. Ghi hai số theo thứ tự ƯCLN; BCNN.', [G, L], f'ƯCLN $= {G}$; BCNN $= {L}$.',
            f'Dùng thuật toán Euclid: $\\gcd({a}, {b}) = {G}$.\nBCNN $= \\dfrac{{{a} \\cdot {b}}}{{{G}}} = {L}$.', True)

@tpl('math', 'pt', 6, 'Phần trăm', 1, 'm6-percent')
def _():
    p = R(5, 95); x = R(2, 80) * 10
    return (f'{p}% của {x}', f'Tính ${p}\\%$ của ${x}$.', [p * x / 100], f'${fm(p * x / 100)}$', f'${p}\\% \\cdot {x} = \\dfrac{{{p} \\cdot {x}}}{{100}} = {fm(p * x / 100)}$.')

@tpl('math', 'pt', 7, 'Tỉ lệ thức, chia theo tỉ lệ', 1, 'm7-ratio')
def _():
    a, b, c = R(1, 9), R(1, 9), R(1, 9); k = R(2, 30); S = (a + b + c) * k
    return ('Chia một số theo tỉ lệ', f'Chia số ${S}$ thành ba phần tỉ lệ với ${a} : {b} : {c}$. Tìm ba phần đó (theo thứ tự).', [a * k, b * k, c * k],
            f'${a * k}$; ${b * k}$; ${c * k}$.', f'Mỗi phần ứng với $k = \\dfrac{{{S}}}{{{a}+{b}+{c}}} = {k}$.\nBa phần: ${a} \\cdot {k} = {a * k}$, ${b} \\cdot {k} = {b * k}$, ${c} \\cdot {k} = {c * k}$.', True)

@tpl('math', 'pt', 7, 'Số trung bình cộng', 1, 'm7-mean')
def _():
    xs = [R(1, 10) for _ in range(R(5, 8))]; m = sum(xs) / len(xs)
    return ('Điểm trung bình', f'Điểm kiểm tra của một nhóm học sinh là: ${", ".join(map(str, xs))}$. Tính điểm trung bình.', [m], f'${fm(m)}$',
            f'Trung bình $= \\dfrac{{{"+".join(map(str, xs))}}}{{{len(xs)}}} = \\dfrac{{{sum(xs)}}}{{{len(xs)}}} \\approx {fm(m)}$.')

@tpl('math', 'pt', 8, 'Phương trình bậc nhất', 1, 'm8-linear')
def _():
    a, c = R(-9, 9), R(-9, 9)
    if a == c or 0 in (a,): return None
    b, d = R(-20, 20), R(-20, 20); x = Fraction(d - b, a - c)
    return ('Giải phương trình bậc nhất', f'Giải phương trình ${a}x {"+" if b >= 0 else "-"} {abs(b)} = {c}x {"+" if d >= 0 else "-"} {abs(d)}$.', [x],
            f'$x = {x}$' if x.denominator == 1 else f'$x = \\dfrac{{{x.numerator}}}{{{x.denominator}}} \\approx {fm(float(x))}$',
            f'Chuyển vế: $({a} - ({c}))x = {d} - ({b})$, tức ${a - c}x = {d - b}$.\nVậy $x = \\dfrac{{{d - b}}}{{{a - c}}}' + (f' = {x}$.' if x.denominator == 1 else f' = \\dfrac{{{x.numerator}}}{{{x.denominator}}}$.'))

@tpl('math', 'pt', 8, 'Hằng đẳng thức', 1, 'm8-identity')
def _():
    a, b = R(11, 99), R(1, 9)
    return ('Tính nhanh bằng hằng đẳng thức', f'Tính nhanh: ${a + b}^2 - {a - b}^2$.', [(a + b) ** 2 - (a - b) ** 2], f'${(a + b) ** 2 - (a - b) ** 2}$',
            f'$(A + B)^2 - (A - B)^2 = 4AB$ với $A = {a}$, $B = {b}$: $4 \\cdot {a} \\cdot {b} = {4 * a * b}$.', True)

@tpl('math', 'pt', 9, 'Phương trình bậc hai', 2, 'm9-quadratic')
def _():
    x1, x2 = R(-12, 12), R(-12, 12); a = random.choice([1, 1, 2, 3]); b = -a * (x1 + x2); c = a * x1 * x2
    def term(k, s): return '' if k == 0 else (f" {'+' if k > 0 else '-'} {abs(k) if abs(k) != 1 or not s else ''}{s}")
    eq = f"{a if a != 1 else ''}x^2{term(b, 'x')}{term(c, '')} = 0"
    D = b * b - 4 * a * c
    return ('Giải phương trình bậc hai', f'Giải phương trình ${eq}$. Ghi các nghiệm (nếu nghiệm kép thì ghi một lần).', sorted({x1, x2}), f'$x \\in \\{{{", ".join(map(str, sorted({x1, x2})))}\\}}$',
            f'$\\Delta = b^2 - 4ac = {b}^2 - 4 \\cdot {a} \\cdot {c} = {D}$.\n$x_{{1,2}} = \\dfrac{{-b \\pm \\sqrt\\Delta}}{{2a}} = \\dfrac{{{-b} \\pm {math.isqrt(D)}}}{{{2 * a}}}$, nên $x = {x1}$ hoặc $x = {x2}$.', True)

@tpl('math', 'pt', 9, 'Hệ thức Viète', 2, 'm9-vieta')
def _():
    S, P = R(-10, 10), R(-20, 20)
    if S * S - 4 * P < 0: return None
    return ('Biểu thức đối xứng hai nghiệm', f'Phương trình $x^2 {"-" if S >= 0 else "+"} {abs(S)}x {"+" if P >= 0 else "-"} {abs(P)} = 0$ có hai nghiệm $x_1, x_2$. Tính $x_1^2 + x_2^2$.', [S * S - 2 * P],
            f'${S * S - 2 * P}$', f'Theo Viète: $x_1 + x_2 = {S}$, $x_1 x_2 = {P}$.\n$x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1x_2 = {S * S} - {2 * P} = {S * S - 2 * P}$.', True)

@tpl('math', 'pt', 9, 'Hệ phương trình bậc nhất hai ẩn', 1, 'm9-system')
def _():
    x, y = R(-9, 9), R(-9, 9); a, b, c, d = R(1, 7), R(-7, 7), R(1, 7), R(-7, 7)
    if a * d - b * c == 0 or b == 0 or d == 0: return None
    e, f = a * x + b * y, c * x + d * y
    def sg(k): return f"{'+' if k >= 0 else '-'} {abs(k)}"
    return ('Giải hệ phương trình', f'Giải hệ $\\begin{{cases}} {a}x {sg(b)}y = {e} \\\\ {c}x {sg(d)}y = {f} \\end{{cases}}$. Ghi $x$; $y$.', [x, y], f'$x = {x}$; $y = {y}$.',
            f'Định thức $D = {a} \\cdot {d} - ({b}) \\cdot {c} = {a * d - b * c}$.\n$D_x = {e * d - b * f}$, $D_y = {a * f - e * c}$.\n$x = D_x / D = {x}$, $y = D_y / D = {y}$.', True)

@tpl('math', 'pt', 9, 'Hệ thức lượng trong tam giác vuông', 1, 'm9-right')
def _():
    a, b = R(3, 30), R(3, 30); c = math.hypot(a, b); h = a * b / c
    return ('Cạnh huyền và đường cao', f'Tam giác vuông có hai cạnh góc vuông ${a}$ cm và ${b}$ cm. Tính cạnh huyền và đường cao ứng với cạnh huyền (cm).', [c, h], f'Cạnh huyền $\\approx {fm(c)}$; đường cao $\\approx {fm(h)}$.',
            f'Pythagoras: $c = \\sqrt{{{a}^2 + {b}^2}} = \\sqrt{{{a * a + b * b}}} \\approx {fm(c)}$.\nĐường cao: $h = \\dfrac{{ab}}{{c}} \\approx {fm(h)}$.')

@tpl('math', 'pt', 10, 'Hàm số bậc hai', 1, 'm10-vertex')
def _():
    a = random.choice([-3, -2, -1, 1, 2, 3]); b, c = R(-12, 12), R(-20, 20); x0 = Fraction(-b, 2 * a); y0 = a * x0 * x0 + b * x0 + c
    return ('Đỉnh parabol', f'Tìm tọa độ đỉnh của parabol $y = {a}x^2 {"+" if b >= 0 else "-"} {abs(b)}x {"+" if c >= 0 else "-"} {abs(c)}$. Ghi hoành độ; tung độ.', [x0, y0],
            f'$I({fm(float(x0))};\\ {fm(float(y0))})$', f'$x_I = -\\dfrac{{b}}{{2a}} = {fm(float(x0))}$.\n$y_I = f(x_I) = {fm(float(y0))}$.')

@tpl('math', 'pt', 10, 'Tọa độ trong mặt phẳng', 1, 'm10-dist')
def _():
    x1, y1, x2, y2 = (R(-10, 10) for _ in range(4)); d = math.hypot(x2 - x1, y2 - y1)
    if d == 0: return None
    return ('Khoảng cách hai điểm', f'Tính độ dài đoạn $AB$ với $A({x1}; {y1})$, $B({x2}; {y2})$.', [d], f'$AB \\approx {fm(d)}$',
            f'$AB = \\sqrt{{({x2} - ({x1}))^2 + ({y2} - ({y1}))^2}} = \\sqrt{{{(x2 - x1) ** 2 + (y2 - y1) ** 2}}} \\approx {fm(d)}$.')

@tpl('math', 'pt', 10, 'Tích vô hướng', 2, 'm10-angle')
def _():
    a, b = (R(-6, 6), R(-6, 6)), (R(-6, 6), R(-6, 6))
    if a == (0, 0) or b == (0, 0): return None
    dot = a[0] * b[0] + a[1] * b[1]; ang = math.degrees(math.acos(max(-1, min(1, dot / math.hypot(*a) / math.hypot(*b)))))
    return ('Góc giữa hai vectơ', f'Cho $\\vec u = ({a[0]}; {a[1]})$, $\\vec v = ({b[0]}; {b[1]})$. Tính tích vô hướng và góc giữa hai vectơ (độ).', [dot, ang],
            f'$\\vec u \\cdot \\vec v = {dot}$; góc $\\approx {fm(ang)}^\\circ$.', f'$\\vec u \\cdot \\vec v = {a[0]} \\cdot {b[0]} + {a[1]} \\cdot {b[1]} = {dot}$.\n$\\cos\\varphi = \\dfrac{{\\vec u \\cdot \\vec v}}{{|\\vec u||\\vec v|}}$, suy ra $\\varphi \\approx {fm(ang)}^\\circ$.')

@tpl('math', 'pt', 10, 'Hệ thức lượng trong tam giác', 2, 'm10-cosine')
def _():
    b, c = R(3, 20), R(3, 20); A = random.choice([30, 45, 60, 90, 120, 135, 150]); a = math.sqrt(b * b + c * c - 2 * b * c * math.cos(math.radians(A))); S = .5 * b * c * math.sin(math.radians(A))
    return ('Định lí côsin', f'Tam giác $ABC$ có $b = {b}$, $c = {c}$, $\\hat A = {A}^\\circ$. Tính cạnh $a$ và diện tích tam giác.', [a, S], f'$a \\approx {fm(a)}$; $S \\approx {fm(S)}$.',
            f'$a^2 = b^2 + c^2 - 2bc\\cos A$ nên $a \\approx {fm(a)}$.\n$S = \\tfrac12 bc \\sin A \\approx {fm(S)}$.')

@tpl('math', 'pt', 10, 'Bất phương trình bậc hai', 2, 'm10-ineq')
def _():
    x1, x2 = sorted((R(-15, 15), R(-15, 15)))
    if x1 == x2: return None
    b, c = -(x1 + x2), x1 * x2
    return ('Đếm nghiệm nguyên của bất phương trình', f'Có bao nhiêu số nguyên $x$ thỏa $x^2 {"+" if b >= 0 else "-"} {abs(b)}x {"+" if c >= 0 else "-"} {abs(c)} \\le 0$?', [x2 - x1 + 1], f'${x2 - x1 + 1}$',
            f'Tam thức có hai nghiệm $x = {x1}$ và $x = {x2}$, hệ số $a = 1 > 0$ nên tập nghiệm là $[{x1}; {x2}]$.\nSố nghiệm nguyên: ${x2} - ({x1}) + 1 = {x2 - x1 + 1}$.', True)

@tpl('math', 'pt', 10, 'Tổ hợp, chỉnh hợp', 1, 'm10-comb')
def _():
    n = R(6, 20); k = R(2, min(6, n - 1)); kind = random.choice(['C', 'A'])
    if kind == 'C': return ('Chọn một nhóm', f'Có bao nhiêu cách chọn ${k}$ học sinh từ ${n}$ học sinh?', [math.comb(n, k)], f'$C_{{{n}}}^{{{k}}} = {math.comb(n, k)}$', f'Chọn không thứ tự: $C_{{{n}}}^{{{k}}} = \\dfrac{{{n}!}}{{{k}!\\,{n - k}!}} = {math.comb(n, k)}$.', True)
    return ('Xếp thứ tự', f'Có bao nhiêu cách chọn ${k}$ học sinh từ ${n}$ học sinh và xếp họ vào ${k}$ vị trí khác nhau?', [math.perm(n, k)], f'$A_{{{n}}}^{{{k}}} = {math.perm(n, k)}$', f'Chọn có thứ tự: $A_{{{n}}}^{{{k}}} = \\dfrac{{{n}!}}{{{n - k}!}} = {math.perm(n, k)}$.', True)

@tpl('math', 'pt', 10, 'Xác suất cổ điển', 2, 'm10-prob')
def _():
    r, b = R(2, 10), R(2, 10); k = 2; good = math.comb(r, 2); tot = math.comb(r + b, 2); p = good / tot
    return ('Rút hai viên bi cùng màu đỏ', f'Hộp có ${r}$ bi đỏ và ${b}$ bi xanh. Rút ngẫu nhiên $2$ viên. Tính xác suất cả hai viên đều đỏ.', [p], f'$P = \\dfrac{{{good}}}{{{tot}}} \\approx {fm(p, 4)}$',
            f'$|\\Omega| = C_{{{r + b}}}^2 = {tot}$, $|A| = C_{{{r}}}^2 = {good}$.\n$P(A) = \\dfrac{{{good}}}{{{tot}}} \\approx {fm(p, 4)}$.')

@tpl('math', 'pt', 11, 'Cấp số cộng', 1, 'm11-arith')
def _():
    u1, d, n = R(-20, 20), R(-6, 9), R(8, 60); un = u1 + (n - 1) * d; S = n * (u1 + un) // 2 if n * (u1 + un) % 2 == 0 else n * (u1 + un) / 2
    return ('Số hạng và tổng của cấp số cộng', f'Cấp số cộng có $u_1 = {u1}$, công sai $d = {d}$. Tính $u_{{{n}}}$ và tổng ${n}$ số hạng đầu.', [un, S], f'$u_{{{n}}} = {un}$; $S_{{{n}}} = {fm(S)}$.',
            f'$u_n = u_1 + (n-1)d = {u1} + {n - 1} \\cdot {d} = {un}$.\n$S_n = \\dfrac{{n(u_1 + u_n)}}{{2}} = {fm(S)}$.', True)

@tpl('math', 'pt', 11, 'Cấp số nhân', 1, 'm11-geom')
def _():
    u1, q, n = R(1, 9), random.choice([-3, -2, 2, 3]), R(4, 12); un = u1 * q ** (n - 1); S = u1 * (q ** n - 1) // (q - 1)
    return ('Cấp số nhân', f'Cấp số nhân có $u_1 = {u1}$, công bội $q = {q}$. Tính $u_{{{n}}}$ và $S_{{{n}}}$.', [un, S], f'$u_{{{n}}} = {un}$; $S_{{{n}}} = {S}$.',
            f'$u_n = u_1 q^{{n-1}} = {un}$.\n$S_n = u_1\\dfrac{{q^n - 1}}{{q - 1}} = {S}$.', True)

@tpl('math', 'pt', 11, 'Giới hạn', 1, 'm11-limit')
def _():
    a, b, c, d = R(1, 9), R(-9, 9), R(1, 9), R(-9, 9); s = random.choice([1, -1])
    return ('Giới hạn của dãy phân thức', f'Tính $\\lim\\limits_{{n \\to \\infty}} \\dfrac{{{a * s}n^2 {"+" if b >= 0 else "-"} {abs(b)}n + 1}}{{{c}n^2 {"+" if d >= 0 else "-"} {abs(d)}}}$.', [a * s / c],
            f'${fm(a * s / c, 4)}$', f'Chia tử và mẫu cho $n^2$: giới hạn bằng tỉ số hệ số bậc cao nhất $\\dfrac{{{a * s}}}{{{c}}} \\approx {fm(a * s / c, 4)}$.')

@tpl('math', 'pt', 11, 'Phương trình mũ, lôgarit', 2, 'm11-explog')
def _():
    a = random.choice([2, 3, 5]); k = R(2, 9); x = k; v = a ** k; c = R(1, 5)
    return ('Phương trình mũ', f'Giải phương trình ${a}^{{x - {c}}} = {v}$.', [x + c], f'$x = {x + c}$', f'${v} = {a}^{{{k}}}$ nên $x - {c} = {k}$, suy ra $x = {x + c}$.', True)

@tpl('math', 'pt', 11, 'Đạo hàm', 1, 'm11-deriv')
def _():
    a, b, c, d = R(-5, 5), R(-9, 9), R(-9, 9), R(-9, 9); x0 = R(-4, 4)
    v = 3 * a * x0 * x0 + 2 * b * x0 + c
    return ('Giá trị đạo hàm tại một điểm', f'Cho $f(x) = {a}x^3 {"+" if b >= 0 else "-"} {abs(b)}x^2 {"+" if c >= 0 else "-"} {abs(c)}x {"+" if d >= 0 else "-"} {abs(d)}$. Tính $f\'({x0})$.', [v], f"$f'({x0}) = {v}$",
            f"$f'(x) = {3 * a}x^2 + {2 * b}x + {c}$.\n$f'({x0}) = {3 * a} \\cdot {x0 * x0} + {2 * b} \\cdot ({x0}) + {c} = {v}$.", True)

@tpl('math', 'pt', 12, 'Tích phân', 2, 'm12-integral')
def _():
    a, b, c = R(-6, 6), R(-6, 6), R(-6, 6); lo, hi = sorted(random.sample(range(-3, 5), 2))
    F = lambda x: Fraction(a, 3) * x ** 3 + Fraction(b, 2) * x ** 2 + c * x; v = F(hi) - F(lo)
    return ('Tích phân của đa thức', f'Tính $\\displaystyle\\int_{{{lo}}}^{{{hi}}} ({a}x^2 {"+" if b >= 0 else "-"} {abs(b)}x {"+" if c >= 0 else "-"} {abs(c)})\\,dx$.', [v], f'${fm(float(v), 4)}$',
            f'Nguyên hàm $F(x) = \\dfrac{{{a}}}{{3}}x^3 + \\dfrac{{{b}}}{{2}}x^2 + {c}x$.\n$I = F({hi}) - F({lo}) \\approx {fm(float(v), 4)}$.')

@tpl('math', 'pt', 12, 'Giá trị lớn nhất, nhỏ nhất', 2, 'm12-maxmin')
def _():
    p, q = sorted(random.sample(range(-4, 5), 2)); a = random.choice([1, 2]); lo, hi = p - R(0, 2), q + R(0, 2)
    f = lambda x: a * (x ** 3 / 3 - (p + q) * x ** 2 / 2 + p * q * x)
    cand = [lo, hi] + [x for x in (p, q) if lo <= x <= hi]; vals = [f(x) for x in cand]
    return ('GTLN, GTNN trên đoạn', f'Tìm giá trị lớn nhất và nhỏ nhất của $f(x) = {a}\\left(\\dfrac{{x^3}}{{3}} - \\dfrac{{{p + q}}}{{2}}x^2 + {p * q}x\\right)$ trên $[{lo}; {hi}]$. Ghi GTLN; GTNN.', [max(vals), min(vals)],
            f'$\\max = {fm(max(vals))}$; $\\min = {fm(min(vals))}$.', f"$f'(x) = {a}(x - ({p}))(x - ({q}))$, nghiệm $x = {p}$, $x = {q}$.\nSo sánh $f$ tại hai đầu mút và các điểm tới hạn trong đoạn: max $\\approx {fm(max(vals))}$, min $\\approx {fm(min(vals))}$.")

@tpl('math', 'pt', 12, 'Khối tròn xoay', 1, 'm12-solids')
def _():
    r, h = R(1, 12), R(1, 20); kind = random.choice(['nón', 'trụ', 'cầu'])
    if kind == 'nón': V = math.pi * r * r * h / 3; f = f'V = \\tfrac13\\pi r^2 h'; st = f'Tính thể tích khối nón có bán kính đáy ${r}$ cm, chiều cao ${h}$ cm (cm³).'
    elif kind == 'trụ': V = math.pi * r * r * h; f = 'V = \\pi r^2 h'; st = f'Tính thể tích khối trụ có bán kính đáy ${r}$ cm, chiều cao ${h}$ cm (cm³).'
    else: V = 4 / 3 * math.pi * r ** 3; f = 'V = \\tfrac43\\pi r^3'; st = f'Tính thể tích khối cầu bán kính ${r}$ cm (cm³).'
    return (f'Thể tích khối {kind}', st, [V], f'$V \\approx {fm(V)}$ cm³', f'${f} \\approx {fm(V)}$.')

@tpl('math', 'pt', 12, 'Số phức', 1, 'm12-complex')
def _():
    a, b, c, d = (R(-9, 9) for _ in range(4)); z = complex(a, b) * complex(c, d)
    return ('Tích hai số phức và môđun', f'Cho $z_1 = {a} {"+" if b >= 0 else "-"} {abs(b)}i$, $z_2 = {c} {"+" if d >= 0 else "-"} {abs(d)}i$. Tính phần thực, phần ảo của $z_1 z_2$ và $|z_1 z_2|$.', [z.real, z.imag, abs(z)],
            f'$z_1z_2 = {fm(z.real)} {"+" if z.imag >= 0 else "-"} {fm(abs(z.imag))}i$; $|z_1z_2| \\approx {fm(abs(z))}$.', f'$(a + bi)(c + di) = (ac - bd) + (ad + bc)i$.\nMôđun $= \\sqrt{{\\text{{thực}}^2 + \\text{{ảo}}^2}} \\approx {fm(abs(z))}$.')

# ================================================================== MATH (chuyên)
def ndiv(n): return sum(1 for d in range(1, n + 1) if n % d == 0)
@tpl('math', 'chuyen', 0, 'Số học: ước số', 2, 'mc-divisors')
def _():
    n = random.choice([2, 3, 5, 7]) ** R(1, 4) * random.choice([1, 3, 5, 7, 11]) ** R(1, 3) * random.choice([1, 2, 13])
    if n > 10**6: return None
    s = sum(d for d in range(1, n + 1) if n % d == 0)
    return ('Số ước và tổng ước', f'Số ${n}$ có bao nhiêu ước dương và tổng các ước dương bằng bao nhiêu? Ghi số ước; tổng.', [ndiv(n), s], f'${ndiv(n)}$ ước; tổng ${s}$.',
            'Phân tích ra thừa số nguyên tố $n = \\prod p_i^{e_i}$.\nSố ước $= \\prod (e_i + 1)$, tổng ước $= \\prod \\dfrac{p_i^{e_i+1} - 1}{p_i - 1}$.', True)

@tpl('math', 'chuyen', 0, 'Số học: đồng dư', 2, 'mc-powmod')
def _():
    a, b, m = R(2, 99), R(50, 10**6), random.choice([7, 9, 11, 13, 100, 1000])
    return ('Số dư của lũy thừa lớn', f'Tìm số dư khi chia ${a}^{{{b}}}$ cho ${m}$.', [pow(a, b, m)], f'${pow(a, b, m)}$',
            f'Dùng định lí Euler/Fermat để giảm số mũ theo $\\varphi({m})$, hoặc tìm chu kỳ của ${a}^k \\bmod {m}$.\nKết quả: ${a}^{{{b}}} \\equiv {pow(a, b, m)} \\pmod{{{m}}}$.', True)

@tpl('math', 'chuyen', 0, 'Số học: định lí Trung Hoa', 3, 'mc-crt')
def _():
    m1, m2, m3 = random.sample([3, 4, 5, 7, 11, 13], 3)
    if math.gcd(m1, m2) * math.gcd(m1, m3) * math.gcd(m2, m3) != 1: return None
    x = R(0, m1 * m2 * m3 - 1)
    return ('Hệ đồng dư', f'Tìm số tự nhiên nhỏ nhất $x$ thỏa $x \\equiv {x % m1} \\pmod{{{m1}}}$, $x \\equiv {x % m2} \\pmod{{{m2}}}$, $x \\equiv {x % m3} \\pmod{{{m3}}}$.', [x], f'$x = {x}$',
            f'Các môđun đôi một nguyên tố cùng nhau, nghiệm duy nhất modulo ${m1 * m2 * m3}$ theo định lí Trung Hoa.\nGhép lần lượt từng phương trình: $x = {x}$.', True)

@tpl('math', 'chuyen', 0, 'Tổ hợp: chia kẹo Euler', 2, 'mc-stars')
def _():
    n, k = R(6, 30), R(2, 5); pos = random.random() < .5
    v = math.comb(n - 1, k - 1) if pos else math.comb(n + k - 1, k - 1)
    return ('Đếm nghiệm nguyên', f'Phương trình $x_1 + \\cdots + x_{{{k}}} = {n}$ có bao nhiêu nghiệm nguyên {"dương" if pos else "không âm"}?', [v], f'${v}$',
            (f'Nghiệm dương: $C_{{n-1}}^{{k-1}} = C_{{{n - 1}}}^{{{k - 1}}} = {v}$.' if pos else f'Nghiệm không âm: $C_{{n+k-1}}^{{k-1}} = C_{{{n + k - 1}}}^{{{k - 1}}} = {v}$.'), True)

def derange(n):
    d = [1, 0]
    for i in range(2, n + 1): d.append((i - 1) * (d[-1] + d[-2]))
    return d[n]
@tpl('math', 'chuyen', 0, 'Tổ hợp: hoán vị không điểm bất động', 3, 'mc-derange', n=8)
def _():
    n = R(3, 12); return ('Hoán vị lệch', f'Có ${n}$ lá thư và ${n}$ phong bì ghi địa chỉ tương ứng. Có bao nhiêu cách bỏ thư sao cho không lá nào vào đúng phong bì?', [derange(n)], f'$D_{{{n}}} = {derange(n)}$',
                      f'$D_n = (n-1)(D_{{n-1}} + D_{{n-2}})$ với $D_1 = 0$, $D_2 = 1$, hoặc $D_n = n!\\sum_{{k=0}}^{{n}} \\dfrac{{(-1)^k}}{{k!}}$.\n$D_{{{n}}} = {derange(n)}$.', True)

@tpl('math', 'chuyen', 0, 'Bất đẳng thức AM-GM', 2, 'mc-amgm')
def _():
    k = R(2, 60); a = R(1, 9); b = R(1, 9)
    v = 2 * math.sqrt(a * b * k)
    return ('Giá trị nhỏ nhất bằng AM-GM', f'Với $x > 0$, tìm giá trị nhỏ nhất của $P = {a}x + \\dfrac{{{b * k}}}{{x}}$.', [v], f'$\\min P = 2\\sqrt{{{a * b * k}}} \\approx {fm(v)}$',
            f'AM-GM: ${a}x + \\dfrac{{{b * k}}}{{x}} \\ge 2\\sqrt{{{a} \\cdot {b * k}}} = 2\\sqrt{{{a * b * k}}}$.\nDấu bằng khi ${a}x = \\dfrac{{{b * k}}}{{x}}$, tức $x = \\sqrt{{{b * k}/{a}}}$.')

@tpl('math', 'chuyen', 0, 'Bất đẳng thức Cauchy-Schwarz', 3, 'mc-cs')
def _():
    a, b, c = R(1, 9), R(1, 9), R(1, 9); S = R(1, 20)
    v = math.sqrt(a * a + b * b + c * c) * S
    return ('Giá trị lớn nhất bằng Cauchy-Schwarz', f'Cho $x^2 + y^2 + z^2 = {S * S}$. Tìm giá trị lớn nhất của ${a}x + {b}y + {c}z$.', [v], f'$\\max = {S}\\sqrt{{{a * a + b * b + c * c}}} \\approx {fm(v)}$',
            f'Cauchy-Schwarz: $({a}x + {b}y + {c}z)^2 \\le ({a}^2 + {b}^2 + {c}^2)(x^2 + y^2 + z^2) = {a * a + b * b + c * c} \\cdot {S * S}$.\nDấu bằng khi $(x, y, z)$ tỉ lệ với $({a}, {b}, {c})$.')

@tpl('math', 'chuyen', 0, 'Nội suy Lagrange', 3, 'mc-lagrange')
def _():
    d = R(2, 3); coef = [R(-5, 5) for _ in range(d + 1)]; P = lambda x: sum(c * x ** i for i, c in enumerate(coef))
    xs = random.sample(range(-3, 5), d + 1); x0 = R(6, 12)
    pts = ', '.join(f'P({x}) = {P(x)}' for x in xs)
    return ('Tìm giá trị đa thức qua các điểm', f'Đa thức $P$ bậc không quá ${d}$ thỏa ${pts}$. Tính $P({x0})$.', [P(x0)], f'$P({x0}) = {P(x0)}$',
            f'Công thức nội suy Lagrange: $P(x) = \\sum_i P(x_i)\\prod_{{j \\ne i}} \\dfrac{{x - x_j}}{{x_i - x_j}}$.\nThay $x = {x0}$ được $P({x0}) = {P(x0)}$.', True)

@tpl('math', 'chuyen', 0, 'Dãy số truy hồi', 2, 'mc-recur')
def _():
    a, b = R(1, 4), R(-3, 3); u = [R(0, 5), R(0, 5)]; n = R(8, 15)
    while len(u) <= n: u.append(a * u[-1] + b * u[-2])
    return ('Số hạng của dãy truy hồi', f'Dãy $(u_n)$: $u_0 = {u[0]}$, $u_1 = {u[1]}$, $u_{{n+2}} = {a}u_{{n+1}} {"+" if b >= 0 else "-"} {abs(b)}u_n$. Tính $u_{{{n}}}$.', [u[n]], f'$u_{{{n}}} = {u[n]}$',
            f'Tính lần lượt: {", ".join(f"$u_{{{i}}} = {u[i]}$" for i in range(2, n + 1))}.', True)

@tpl('math', 'chuyen', 0, 'Hình học: các đường tròn của tam giác', 3, 'mc-radii')
def _():
    a, b, c = R(3, 20), R(3, 20), R(3, 20)
    if a + b <= c or a + c <= b or b + c <= a: return None
    p = (a + b + c) / 2; S = math.sqrt(p * (p - a) * (p - b) * (p - c)); r = S / p; Rr = a * b * c / (4 * S)
    return ('Bán kính nội tiếp, ngoại tiếp', f'Tam giác có ba cạnh ${a}, {b}, {c}$. Tính diện tích, bán kính đường tròn nội tiếp $r$ và ngoại tiếp $R$.', [S, r, Rr],
            f'$S \\approx {fm(S)}$; $r \\approx {fm(r)}$; $R \\approx {fm(Rr)}$.', f'Heron: $p = {fm(p)}$, $S = \\sqrt{{p(p-a)(p-b)(p-c)}} \\approx {fm(S)}$.\n$r = S/p \\approx {fm(r)}$, $R = \\dfrac{{abc}}{{4S}} \\approx {fm(Rr)}$.\nKiểm tra Euler: $OI^2 = R^2 - 2Rr \\ge 0$.')

@tpl('math', 'chuyen', 0, 'Phương trình nghiệm nguyên', 3, 'mc-pythag')
def _():
    n = random.choice([5, 25, 65, 85, 125, 145, 169, 185, 205, 221, 325, 425, 50, 100, 130, 170])
    c = sum(1 for x in range(-n, n + 1) for y in (math.isqrt(max(0, n * n - x * x)),) if y * y == n * n - x * x for _ in ((0,) if y == 0 else (0, 1)))
    return ('Điểm nguyên trên đường tròn', f'Có bao nhiêu cặp số nguyên $(x, y)$ thỏa $x^2 + y^2 = {n * n}$?', [c], f'${c}$',
            f'Số nghiệm của $x^2 + y^2 = N$ bằng $4(d_1(N) - d_3(N))$, với $d_i$ là số ước dư $i$ khi chia cho 4.\nVới $N = {n * n}$ được ${c}$ nghiệm.', True)

@tpl('math', 'chuyen', 0, 'Phần nguyên', 3, 'mc-floor')
def _():
    n = R(20, 400); v = sum(n // i for i in range(1, n + 1))
    return ('Tổng phần nguyên', f'Tính $\\displaystyle\\sum_{{i=1}}^{{{n}}} \\left\\lfloor \\dfrac{{{n}}}{{i}} \\right\\rfloor$.', [v], f'${v}$',
            f'Tổng này bằng tổng số ước của các số $1, 2, \\ldots, {n}$ (mỗi $i$ là ước của $\\lfloor {n}/i \\rfloor$ số).\nGom các $i$ có cùng thương để tính nhanh: kết quả ${v}$.', True)

@tpl('math', 'chuyen', 0, 'Phương trình hàm, đa thức', 3, 'mc-vieta3')
def _():
    r = [R(-5, 6) for _ in range(3)]; e1 = sum(r); e2 = r[0] * r[1] + r[0] * r[2] + r[1] * r[2]; e3 = r[0] * r[1] * r[2]
    v = sum(x ** 3 for x in r)
    return ('Tổng lập phương các nghiệm', f'Phương trình $x^3 {"-" if e1 >= 0 else "+"} {abs(e1)}x^2 {"+" if e2 >= 0 else "-"} {abs(e2)}x {"-" if e3 >= 0 else "+"} {abs(e3)} = 0$ có ba nghiệm $a, b, c$. Tính $a^3 + b^3 + c^3$.', [v], f'${v}$',
            f'Viète: $a+b+c = {e1}$, $ab+bc+ca = {e2}$, $abc = {e3}$.\n$a^3 + b^3 + c^3 = (a+b+c)^3 - 3(a+b+c)(ab+bc+ca) + 3abc = {v}$.', True)

# ================================================================== PHYSICS (phổ thông)
G = 10
@tpl('physics', 'pt', 8, 'Chuyển động đều', 1, 'p8-speed')
def _():
    s1, v1, s2, v2 = R(5, 60), R(20, 60), R(5, 60), R(20, 60); t = s1 / v1 + s2 / v2; vtb = (s1 + s2) / t
    return ('Vận tốc trung bình', f'Một xe đi ${s1}$ km với vận tốc ${v1}$ km/h, rồi đi tiếp ${s2}$ km với vận tốc ${v2}$ km/h. Tính vận tốc trung bình trên cả quãng đường (km/h).', [vtb], f'$v_{{tb}} \\approx {fm(vtb)}$ km/h',
            f'$t = \\dfrac{{{s1}}}{{{v1}}} + \\dfrac{{{s2}}}{{{v2}}} \\approx {fm(t, 3)}$ h.\n$v_{{tb}} = \\dfrac{{s_1 + s_2}}{{t}} \\approx {fm(vtb)}$ km/h (không phải trung bình cộng hai vận tốc).')

@tpl('physics', 'pt', 8, 'Áp suất', 1, 'p8-pressure')
def _():
    h = R(1, 50); d = random.choice([10000, 10300, 8000]); p = d * h
    return ('Áp suất chất lỏng', f'Tính áp suất của chất lỏng có trọng lượng riêng ${d}$ N/m³ tại độ sâu ${h}$ m (Pa).', [p], f'$p = {p}$ Pa', f'$p = d \\cdot h = {d} \\cdot {h} = {p}$ Pa.', True)

@tpl('physics', 'pt', 8, 'Lực đẩy Archimedes', 1, 'p8-archimedes')
def _():
    V = R(10, 900); d = random.choice([10000, 8000, 7000]); F = d * V / 10**6
    return ('Lực đẩy Archimedes', f'Một vật có thể tích ${V}$ cm³ chìm hoàn toàn trong chất lỏng có trọng lượng riêng ${d}$ N/m³. Tính lực đẩy Archimedes (N).', [F], f'$F_A = {fm(F, 3)}$ N',
            f'$V = {V}$ cm³ $= {fm(V / 10**6, 6)}$ m³.\n$F_A = d \\cdot V = {fm(F, 3)}$ N.')

@tpl('physics', 'pt', 8, 'Công và công suất', 1, 'p8-power')
def _():
    m, h, t = R(10, 500), R(2, 30), R(5, 120); A = m * G * h; P = A / t
    return ('Công suất của máy nâng', f'Máy nâng vật ${m}$ kg lên cao ${h}$ m trong ${t}$ s. Lấy $g = 10$ m/s². Tính công (J) và công suất (W).', [A, P], f'$A = {A}$ J; $P \\approx {fm(P)}$ W.',
            f'$A = mgh = {m} \\cdot 10 \\cdot {h} = {A}$ J.\n$P = A/t \\approx {fm(P)}$ W.')

@tpl('physics', 'pt', 8, 'Nhiệt lượng', 1, 'p8-heat')
def _():
    m = R(1, 10) / 2; t1, t2 = R(10, 40), R(50, 100); c = random.choice([4200, 880, 380, 460]); Q = m * c * (t2 - t1)
    return ('Nhiệt lượng cần cung cấp', f'Tính nhiệt lượng cần để đun ${ft(m)}$ kg chất có nhiệt dung riêng ${c}$ J/(kg·K) từ ${t1}$°C lên ${t2}$°C (kJ).', [Q / 1000], f'$Q = {fm(Q / 1000)}$ kJ',
            f'$Q = mc\\Delta t = {fm(m)} \\cdot {c} \\cdot {t2 - t1} = {fm(Q)}$ J $= {fm(Q / 1000)}$ kJ.')

@tpl('physics', 'pt', 9, 'Định luật Ohm, đoạn mạch', 1, 'p9-ohm')
def _():
    R1, R2, R3, U_ = R(2, 30), R(2, 30), R(2, 30), R(6, 48)
    Rp = R2 * R3 / (R2 + R3); Rt = R1 + Rp; I = U_ / Rt
    return ('Điện trở tương đương và cường độ dòng điện', f'Mạch gồm $R_1 = {R1}\\,\\Omega$ nối tiếp với đoạn ($R_2 = {R2}\\,\\Omega$ song song $R_3 = {R3}\\,\\Omega$), đặt vào hiệu điện thế ${U_}$ V. Tính điện trở tương đương ($\\Omega$) và cường độ dòng qua $R_1$ (A).', [Rt, I],
            f'$R_{{td}} \\approx {fm(Rt)}\\,\\Omega$; $I \\approx {fm(I)}$ A.', f'$R_{{23}} = \\dfrac{{R_2 R_3}}{{R_2 + R_3}} \\approx {fm(Rp)}\\,\\Omega$.\n$R_{{td}} = R_1 + R_{{23}} \\approx {fm(Rt)}\\,\\Omega$, $I = U/R_{{td}} \\approx {fm(I)}$ A.')

@tpl('physics', 'pt', 9, 'Điện năng', 1, 'p9-energy')
def _():
    P, h, d, price = R(1, 30) * 50, R(1, 12), R(20, 31), random.choice([1800, 2000, 2500, 3000])
    kwh = P * h * d / 1000
    return ('Tiền điện', f'Một thiết bị công suất ${P}$ W dùng ${h}$ giờ mỗi ngày trong ${d}$ ngày. Giá điện ${price}$ đồng/kWh. Tính điện năng tiêu thụ (kWh) và tiền điện (đồng).', [kwh, kwh * price],
            f'${fm(kwh)}$ kWh; ${fm(kwh * price, 0)}$ đồng.', f'$A = P \\cdot t = {P} \\cdot {h} \\cdot {d}$ Wh $= {fm(kwh)}$ kWh.\nTiền $= {fm(kwh)} \\cdot {price} = {fm(kwh * price, 0)}$ đồng.')

@tpl('physics', 'pt', 9, 'Thấu kính hội tụ', 2, 'p9-lens')
def _():
    f, d = R(5, 30), R(5, 80)
    if d == f: return None
    dp = d * f / (d - f); k = -dp / d
    return ('Vị trí ảnh qua thấu kính', f'Vật đặt trước thấu kính hội tụ tiêu cự ${f}$ cm, cách thấu kính ${d}$ cm. Tính khoảng cách ảnh $d\'$ (cm, âm nếu ảnh ảo) và số phóng đại $k$.', [dp, k],
            f"$d' \\approx {fm(dp)}$ cm; $k \\approx {fm(k)}$.", f"$\\dfrac1f = \\dfrac1d + \\dfrac1{{d'}}$ nên $d' = \\dfrac{{df}}{{d - f}} \\approx {fm(dp)}$ cm.\n$k = -\\dfrac{{d'}}{{d}} \\approx {fm(k)}$ ({'ảnh thật, ngược chiều' if dp > 0 else 'ảnh ảo, cùng chiều'}).")

@tpl('physics', 'pt', 10, 'Chuyển động thẳng biến đổi đều', 1, 'p10-accel')
def _():
    v0, a, t = R(0, 20), random.choice([-2, -1, 1, 2, 3, 0.5, 1.5]), R(2, 15)
    if v0 + a * t < 0: return None
    s = v0 * t + a * t * t / 2; v = v0 + a * t
    return ('Quãng đường và vận tốc', f'Một xe có vận tốc đầu ${v0}$ m/s, gia tốc ${ft(a)}$ m/s². Tính quãng đường đi được sau ${t}$ s (m) và vận tốc lúc đó (m/s).', [s, v], f'$s = {fm(s)}$ m; $v = {fm(v)}$ m/s.',
            f'$s = v_0 t + \\tfrac12 a t^2 = {fm(s)}$ m.\n$v = v_0 + at = {fm(v)}$ m/s.')

@tpl('physics', 'pt', 10, 'Rơi tự do', 1, 'p10-fall')
def _():
    h = R(5, 200); t = math.sqrt(2 * h / G); v = G * t
    return ('Rơi tự do', f'Thả rơi tự do một vật từ độ cao ${h}$ m, $g = 10$ m/s². Tính thời gian rơi (s) và vận tốc chạm đất (m/s).', [t, v], f'$t \\approx {fm(t)}$ s; $v \\approx {fm(v)}$ m/s.',
            f'$h = \\tfrac12 g t^2 \\Rightarrow t = \\sqrt{{2h/g}} \\approx {fm(t)}$ s.\n$v = gt \\approx {fm(v)}$ m/s.')

@tpl('physics', 'pt', 10, 'Ném xiên', 2, 'p10-projectile')
def _():
    v0, ang = R(5, 40), random.choice([15, 30, 37, 45, 53, 60, 75]); a = math.radians(ang)
    L = v0 * v0 * math.sin(2 * a) / G; H = (v0 * math.sin(a)) ** 2 / (2 * G)
    return ('Tầm xa và độ cao cực đại', f'Ném một vật từ mặt đất với vận tốc ${v0}$ m/s hợp với phương ngang góc ${ang}^\\circ$, $g = 10$ m/s², bỏ qua sức cản. Tính tầm xa (m) và độ cao cực đại (m).', [L, H],
            f'$L \\approx {fm(L)}$ m; $H \\approx {fm(H)}$ m.', f'$L = \\dfrac{{v_0^2 \\sin 2\\alpha}}{{g}} \\approx {fm(L)}$ m.\n$H = \\dfrac{{(v_0 \\sin\\alpha)^2}}{{2g}} \\approx {fm(H)}$ m.')

@tpl('physics', 'pt', 10, 'Định luật II Newton, mặt phẳng nghiêng', 2, 'p10-incline')
def _():
    ang, mu = random.choice([20, 25, 30, 35, 40, 45]), R(5, 40) / 100; a = G * (math.sin(math.radians(ang)) - mu * math.cos(math.radians(ang)))
    if a <= 0: return None
    return ('Gia tốc trên mặt phẳng nghiêng', f'Vật trượt xuống mặt phẳng nghiêng góc ${ang}^\\circ$, hệ số ma sát trượt ${ft(mu)}$, $g = 10$ m/s². Tính gia tốc (m/s²).', [a], f'$a \\approx {fm(a)}$ m/s²',
            f'Chiếu lên phương chuyển động: $ma = mg\\sin\\alpha - \\mu mg\\cos\\alpha$.\n$a = g(\\sin\\alpha - \\mu\\cos\\alpha) \\approx {fm(a)}$ m/s².')

@tpl('physics', 'pt', 10, 'Động lượng, va chạm', 2, 'p10-collision')
def _():
    m1, v1, m2, v2 = R(1, 10), R(1, 20), R(1, 10), R(-10, 10); v = (m1 * v1 + m2 * v2) / (m1 + m2); dE = .5 * m1 * v1 * v1 + .5 * m2 * v2 * v2 - .5 * (m1 + m2) * v * v
    return ('Va chạm mềm', f'Vật ${m1}$ kg chuyển động với vận tốc ${v1}$ m/s va chạm mềm với vật ${m2}$ kg có vận tốc ${v2}$ m/s (cùng phương; dấu âm là ngược chiều). Tính vận tốc sau va chạm (m/s) và nhiệt lượng tỏa ra (J).', [v, dE],
            f'$v \\approx {fm(v)}$ m/s; $Q \\approx {fm(dE)}$ J.', f'Bảo toàn động lượng: $v = \\dfrac{{m_1v_1 + m_2v_2}}{{m_1 + m_2}} \\approx {fm(v)}$ m/s.\nĐộng năng mất đi thành nhiệt: $Q = W_{{đ,trước}} - W_{{đ,sau}} \\approx {fm(dE)}$ J.')

@tpl('physics', 'pt', 10, 'Cơ năng', 1, 'p10-energy')
def _():
    h, v0 = R(2, 80), R(0, 20); v = math.sqrt(v0 * v0 + 2 * G * h)
    return ('Bảo toàn cơ năng', f'Từ độ cao ${h}$ m, ném một vật với vận tốc ${v0}$ m/s (hướng bất kỳ), $g = 10$ m/s², bỏ qua sức cản. Tính vận tốc khi chạm đất (m/s).', [v], f'$v \\approx {fm(v)}$ m/s',
            f'$\\tfrac12 m v_0^2 + mgh = \\tfrac12 m v^2$ nên $v = \\sqrt{{v_0^2 + 2gh}} \\approx {fm(v)}$ m/s (không phụ thuộc hướng ném).')

@tpl('physics', 'pt', 10, 'Chuyển động tròn đều', 1, 'p10-circular')
def _():
    m, r, n = R(1, 20) / 10, R(10, 200) / 100, R(1, 5); w = 2 * math.pi * n; F = m * w * w * r
    return ('Lực hướng tâm', f'Vật ${ft(m)}$ kg chuyển động tròn đều bán kính ${ft(r)}$ m với ${n}$ vòng/giây. Tính tốc độ góc (rad/s) và lực hướng tâm (N).', [w, F], f'$\\omega \\approx {fm(w)}$ rad/s; $F \\approx {fm(F)}$ N.',
            f'$\\omega = 2\\pi f \\approx {fm(w)}$ rad/s.\n$F = m\\omega^2 r \\approx {fm(F)}$ N.')

@tpl('physics', 'pt', 11, 'Dao động điều hòa', 1, 'p11-shm')
def _():
    if random.random() < .5:
        m, k = R(1, 20) / 10, R(10, 200); T = 2 * math.pi * math.sqrt(m / k)
        return ('Chu kì con lắc lò xo', f'Con lắc lò xo có $m = {ft(m)}$ kg, $k = {k}$ N/m. Tính chu kì (s) và tần số (Hz).', [T, 1 / T], f'$T \\approx {fm(T, 3)}$ s; $f \\approx {fm(1 / T, 3)}$ Hz.',
                f'$T = 2\\pi\\sqrt{{m/k}} \\approx {fm(T, 3)}$ s, $f = 1/T \\approx {fm(1 / T, 3)}$ Hz.')
    l = R(20, 200) / 100; g = 9.8; T = 2 * math.pi * math.sqrt(l / g)
    return ('Chu kì con lắc đơn', f'Con lắc đơn dài ${ft(l)}$ m tại nơi có $g = 9{{,}}8$ m/s². Tính chu kì (s) và tần số (Hz).', [T, 1 / T], f'$T \\approx {fm(T, 3)}$ s; $f \\approx {fm(1 / T, 3)}$ Hz.',
            f'$T = 2\\pi\\sqrt{{\\ell/g}} \\approx {fm(T, 3)}$ s.')

@tpl('physics', 'pt', 11, 'Sóng cơ', 1, 'p11-wave')
def _():
    f, v = R(5, 100), R(1, 400); lam = v / f
    return ('Bước sóng', f'Sóng truyền với tốc độ ${v}$ m/s, tần số ${f}$ Hz. Tính bước sóng (m) và khoảng cách giữa hai điểm gần nhất dao động ngược pha (m).', [lam, lam / 2], f'$\\lambda \\approx {fm(lam, 3)}$ m; $\\lambda/2 \\approx {fm(lam / 2, 3)}$ m.',
            f'$\\lambda = v/f \\approx {fm(lam, 3)}$ m. Hai điểm ngược pha gần nhất cách nhau $\\lambda/2$.')

@tpl('physics', 'pt', 11, 'Giao thoa ánh sáng', 2, 'p11-young')
def _():
    lam, a, D = R(400, 760), R(5, 30) / 10, R(10, 30) / 10; i = lam * 1e-6 * D / (a * 1e-3) * 1e3 / 1e3 * 1e3 / 1e3
    i = lam * 1e-9 * D / (a * 1e-3) * 1e3
    return ('Khoảng vân giao thoa', f'Thí nghiệm Young: $\\lambda = {lam}$ nm, $a = {ft(a)}$ mm, $D = {ft(D)}$ m. Tính khoảng vân $i$ (mm) và vị trí vân sáng bậc 3 (mm).', [i, 3 * i], f'$i \\approx {fm(i, 3)}$ mm; $x_3 \\approx {fm(3 * i, 3)}$ mm.',
            f'$i = \\dfrac{{\\lambda D}}{{a}} = \\dfrac{{{lam} \\cdot 10^{{-9}} \\cdot {fm(D)}}}{{{fm(a)} \\cdot 10^{{-3}}}}$ m $\\approx {fm(i, 3)}$ mm.\nVân sáng bậc 3: $x = 3i$.')

@tpl('physics', 'pt', 11, 'Định luật Coulomb', 1, 'p11-coulomb')
def _():
    q1, q2, r = R(1, 20), R(1, 20), R(1, 50); F = 9e9 * q1 * 1e-6 * q2 * 1e-6 / (r / 100) ** 2
    return ('Lực tương tác tĩnh điện', f'Hai điện tích ${q1}\\,\\mu$C và ${q2}\\,\\mu$C đặt cách nhau ${r}$ cm trong chân không. Tính độ lớn lực tương tác (N), $k = 9 \\cdot 10^9$.', [F], f'$F \\approx {fm(F, 3)}$ N',
            f'$F = k\\dfrac{{|q_1q_2|}}{{r^2}} = 9 \\cdot 10^9 \\cdot \\dfrac{{{q1} \\cdot 10^{{-6}} \\cdot {q2} \\cdot 10^{{-6}}}}{{({fm(r / 100)})^2}} \\approx {fm(F, 3)}$ N.')

@tpl('physics', 'pt', 11, 'Tụ điện', 1, 'p11-capacitor')
def _():
    C, U_ = R(1, 100), R(5, 300); Q = C * U_; W = .5 * C * 1e-6 * U_ * U_ * 1000
    return ('Điện tích và năng lượng tụ', f'Tụ điện ${C}\\,\\mu$F mắc vào hiệu điện thế ${U_}$ V. Tính điện tích ($\\mu$C) và năng lượng (mJ).', [Q, W], f'$Q = {Q}\\,\\mu$C; $W \\approx {fm(W)}$ mJ.',
            f'$Q = CU = {Q}\\,\\mu$C.\n$W = \\tfrac12 CU^2 \\approx {fm(W)}$ mJ.')

@tpl('physics', 'pt', 12, 'Mạch RLC', 2, 'p12-rlc')
def _():
    Rr, ZL, ZC, U_ = R(10, 100), R(10, 200), R(10, 200), R(50, 220); Z = math.hypot(Rr, ZL - ZC); I = U_ / Z; cosphi = Rr / Z; P = I * I * Rr
    return ('Tổng trở và công suất', f'Đoạn mạch RLC nối tiếp có $R = {Rr}\\,\\Omega$, $Z_L = {ZL}\\,\\Omega$, $Z_C = {ZC}\\,\\Omega$, điện áp hiệu dụng ${U_}$ V. Tính tổng trở ($\\Omega$), cường độ hiệu dụng (A), hệ số công suất và công suất (W).', [Z, I, cosphi, P],
            f'$Z \\approx {fm(Z)}$; $I \\approx {fm(I)}$; $\\cos\\varphi \\approx {fm(cosphi, 3)}$; $P \\approx {fm(P)}$ W.', f'$Z = \\sqrt{{R^2 + (Z_L - Z_C)^2}} \\approx {fm(Z)}\\,\\Omega$, $I = U/Z \\approx {fm(I)}$ A.\n$\\cos\\varphi = R/Z \\approx {fm(cosphi, 3)}$, $P = I^2R \\approx {fm(P)}$ W.')

@tpl('physics', 'pt', 12, 'Hiện tượng quang điện', 2, 'p12-photo')
def _():
    lam, A = R(150, 500), random.choice([1.9, 2.3, 2.5, 3.6, 4.1, 4.5]); E = 1240 / lam; K = E - A
    if K <= 0: return None
    return ('Động năng ban đầu cực đại', f'Chiếu ánh sáng bước sóng ${lam}$ nm vào kim loại có công thoát ${ft(A)}$ eV. Tính năng lượng phôtôn (eV) và động năng ban đầu cực đại của êlectron (eV). Dùng $hc = 1240$ eV·nm.', [E, K],
            f'$\\varepsilon \\approx {fm(E, 3)}$ eV; $W_{{đ}} \\approx {fm(K, 3)}$ eV.', f'$\\varepsilon = \\dfrac{{hc}}{{\\lambda}} = \\dfrac{{1240}}{{{lam}}} \\approx {fm(E, 3)}$ eV.\nEinstein: $W_{{đ\\max}} = \\varepsilon - A \\approx {fm(K, 3)}$ eV.')

@tpl('physics', 'pt', 12, 'Phóng xạ', 2, 'p12-decay')
def _():
    T, t, m0 = R(1, 30), R(1, 120), R(1, 50) * 10; m = m0 * 2 ** (-t / T)
    return ('Khối lượng còn lại sau phóng xạ', f'Chất phóng xạ có chu kì bán rã ${T}$ ngày, khối lượng ban đầu ${m0}$ g. Tính khối lượng còn lại sau ${t}$ ngày (g).', [m], f'$m \\approx {fm(m, 3)}$ g',
            f'$m = m_0 \\cdot 2^{{-t/T}} = {m0} \\cdot 2^{{-{t}/{T}}} \\approx {fm(m, 3)}$ g.')

@tpl('physics', 'pt', 12, 'Mẫu nguyên tử Bohr', 2, 'p12-bohr')
def _():
    n1 = R(1, 3); n2 = R(n1 + 1, 6); E = 13.6 * (1 / n1 ** 2 - 1 / n2 ** 2); lam = 1240 / E
    return ('Bước sóng phôtôn phát ra', f'Êlectron trong nguyên tử hiđrô chuyển từ quỹ đạo $n = {n2}$ về $n = {n1}$. Với $E_n = -13{{,}}6/n^2$ eV và $hc = 1240$ eV·nm, tính năng lượng phôtôn (eV) và bước sóng (nm).', [E, lam],
            f'$\\varepsilon \\approx {fm(E, 3)}$ eV; $\\lambda \\approx {fm(lam, 1)}$ nm.', f'$\\varepsilon = E_{{{n2}}} - E_{{{n1}}} = 13{{,}}6\\left(\\dfrac1{{{n1}^2}} - \\dfrac1{{{n2}^2}}\\right) \\approx {fm(E, 3)}$ eV.\n$\\lambda = hc/\\varepsilon \\approx {fm(lam, 1)}$ nm.')

@tpl('physics', 'pt', 12, 'Khí lí tưởng', 1, 'p12-gas')
def _():
    p1, V1, T1 = R(1, 5), R(1, 20), R(250, 400); p2, T2 = R(1, 5), R(250, 500); V2 = p1 * V1 * T2 / (T1 * p2)
    return ('Phương trình trạng thái', f'Một lượng khí có $p_1 = {p1}$ atm, $V_1 = {V1}$ L, $T_1 = {T1}$ K. Chuyển sang trạng thái $p_2 = {p2}$ atm, $T_2 = {T2}$ K. Tính $V_2$ (L).', [V2], f'$V_2 \\approx {fm(V2)}$ L',
            f'$\\dfrac{{p_1V_1}}{{T_1}} = \\dfrac{{p_2V_2}}{{T_2}} \\Rightarrow V_2 = \\dfrac{{p_1V_1T_2}}{{T_1p_2}} \\approx {fm(V2)}$ L.')

# ================================================================== PHYSICS (chuyên)
@tpl('physics', 'chuyen', 0, 'Cơ học vật rắn: lăn không trượt', 3, 'pc-rolling')
def _():
    ang = random.choice([15, 20, 30, 37, 45]); kind, k = random.choice([('trụ đặc', 0.5), ('vành tròn', 1.0), ('quả cầu đặc', 0.4), ('vỏ cầu mỏng', 2 / 3)])
    a = G * math.sin(math.radians(ang)) / (1 + k)
    return ('Gia tốc vật lăn', f'Một {kind} lăn không trượt xuống mặt phẳng nghiêng góc ${ang}^\\circ$, $g = 10$ m/s². Tính gia tốc khối tâm (m/s²).', [a], f'$a \\approx {fm(a)}$ m/s²',
            f'Với $I = k\\,mR^2$ ($k = {fm(k, 3)}$): $a = \\dfrac{{g\\sin\\alpha}}{{1 + k}} \\approx {fm(a)}$ m/s².')

@tpl('physics', 'chuyen', 0, 'Vệ tinh, định luật Kepler', 3, 'pc-orbit')
def _():
    h = R(200, 36000); Re = 6400; GM = 3.986e14; r = (Re + h) * 1000; v = math.sqrt(GM / r) / 1000; T = 2 * math.pi * r / (v * 1000) / 3600
    return ('Vệ tinh quỹ đạo tròn', f'Vệ tinh bay tròn ở độ cao ${h}$ km. Lấy bán kính Trái Đất $6400$ km, $GM = 3{{,}}986 \\cdot 10^{{14}}$ m³/s². Tính tốc độ (km/s) và chu kì (giờ).', [v, T],
            f'$v \\approx {fm(v, 3)}$ km/s; $T \\approx {fm(T, 3)}$ h.', f'$\\dfrac{{GMm}}{{r^2}} = \\dfrac{{mv^2}}{{r}} \\Rightarrow v = \\sqrt{{GM/r}} \\approx {fm(v, 3)}$ km/s.\n$T = 2\\pi r / v \\approx {fm(T, 3)}$ h.')

@tpl('physics', 'chuyen', 0, 'Nhiệt động lực học', 2, 'pc-carnot')
def _():
    T1, T2, Q1 = R(400, 1000), R(250, 399), R(1, 50) * 100; eta = 1 - T2 / T1
    return ('Hiệu suất Carnot', f'Động cơ nhiệt lí tưởng hoạt động giữa nguồn nóng ${T1}$ K và nguồn lạnh ${T2}$ K, nhận ${Q1}$ J từ nguồn nóng mỗi chu trình. Tính hiệu suất (%) và công sinh ra mỗi chu trình (J).', [eta * 100, eta * Q1],
            f'$\\eta \\approx {fm(eta * 100)}\\%$; $A \\approx {fm(eta * Q1)}$ J.', f'$\\eta = 1 - \\dfrac{{T_2}}{{T_1}} \\approx {fm(eta * 100)}\\%$, $A = \\eta Q_1$.')

@tpl('physics', 'chuyen', 0, 'Mạch RC, LC', 3, 'pc-rc')
def _():
    if random.random() < .5:
        Rr, C, t = R(1, 100), R(1, 100), R(1, 50) / 10; tau = Rr * 1e3 * C * 1e-6; frac = 1 - math.exp(-t / tau)
        return ('Nạp tụ qua điện trở', f'Tụ ${C}\\,\\mu$F nạp qua điện trở ${Rr}$ kΩ. Tính hằng số thời gian (s) và phần trăm điện tích tối đa đạt được sau ${ft(t)}$ s.', [tau, frac * 100],
                f'$\\tau = {fm(tau, 3)}$ s; ${fm(frac * 100)}\\%$.', f'$\\tau = RC = {fm(tau, 3)}$ s, $q/q_0 = 1 - e^{{-t/\\tau}} \\approx {fm(frac * 100)}\\%$.')
    L, C = R(1, 100), R(1, 100); f = 1 / (2 * math.pi * math.sqrt(L * 1e-3 * C * 1e-6))
    return ('Tần số mạch dao động LC', f'Mạch LC có $L = {L}$ mH, $C = {C}\\,\\mu$F. Tính tần số dao động riêng (Hz).', [f], f'$f \\approx {fm(f, 1)}$ Hz', f'$f = \\dfrac{{1}}{{2\\pi\\sqrt{{LC}}}} \\approx {fm(f, 1)}$ Hz.')

@tpl('physics', 'chuyen', 0, 'Thuyết tương đối hẹp', 3, 'pc-relativity')
def _():
    b = R(10, 99) / 100; t0 = R(1, 100); g = 1 / math.sqrt(1 - b * b)
    return ('Sự giãn thời gian', f'Một đồng hồ chuyển động với tốc độ ${ft(b)}c$. Trong hệ của đồng hồ trôi qua ${t0}$ s. Người quan sát đứng yên đo được bao nhiêu giây? Tính cả hệ số Lorentz.', [g * t0, g],
            f'$t \\approx {fm(g * t0, 3)}$ s; $\\gamma \\approx {fm(g, 3)}$.', f'$\\gamma = \\dfrac{{1}}{{\\sqrt{{1 - v^2/c^2}}}} \\approx {fm(g, 3)}$, $t = \\gamma t_0$.')

@tpl('physics', 'chuyen', 0, 'Hiệu ứng Doppler', 2, 'pc-doppler')
def _():
    f0, vs, v = R(200, 1000), R(5, 80), 340; f1 = f0 * v / (v - vs); f2 = f0 * v / (v + vs)
    return ('Tần số nghe được', f'Nguồn âm tần số ${f0}$ Hz chuyển động với tốc độ ${vs}$ m/s. Tốc độ âm $340$ m/s. Tính tần số người đứng yên nghe được khi nguồn lại gần và khi ra xa (Hz).', [f1, f2],
            f'Lại gần $\\approx {fm(f1, 1)}$ Hz; ra xa $\\approx {fm(f2, 1)}$ Hz.', f'$f = f_0\\dfrac{{v}}{{v \\mp v_s}}$.')

@tpl('physics', 'chuyen', 0, 'Định luật Gauss', 3, 'pc-gauss')
def _():
    Rr, Q, r = R(5, 30), R(1, 20), R(1, 60); k = 9e9; q = Q * 1e-9; Rm, rm = Rr / 100, r / 100
    E = k * q * rm / Rm ** 3 if r < Rr else k * q / rm ** 2
    return ('Điện trường của quả cầu tích điện đều', f'Quả cầu bán kính ${Rr}$ cm tích điện ${Q}$ nC phân bố đều theo thể tích. Tính cường độ điện trường tại điểm cách tâm ${r}$ cm (V/m), $k = 9 \\cdot 10^9$.', [E],
            f'$E \\approx {fm(E, 1)}$ V/m', ('Bên trong: mặt Gauss chỉ bao điện tích $Q(r/R)^3$ nên $E = kQr/R^3$.' if r < Rr else 'Bên ngoài: như điện tích điểm, $E = kQ/r^2$.') + f'\n$E \\approx {fm(E, 1)}$ V/m.')

# ================================================================== CHEMISTRY (phổ thông)
AM = {'H': 1, 'C': 12, 'N': 14, 'O': 16, 'Na': 23, 'Mg': 24, 'Al': 27, 'S': 32, 'Cl': 35.5, 'K': 39, 'Ca': 40, 'Fe': 56, 'Cu': 64, 'Zn': 65, 'Ag': 108, 'Ba': 137}
CMP = {'H2O': 18, 'CO2': 44, 'NaCl': 58.5, 'H2SO4': 98, 'HCl': 36.5, 'NaOH': 40, 'CaCO3': 100, 'Fe2O3': 160, 'CuSO4': 160, 'KMnO4': 158, 'Al2O3': 102, 'NH3': 17, 'C6H12O6': 180, 'C2H5OH': 46, 'CH4': 16, 'MgO': 40, 'ZnO': 81, 'KCl': 74.5, 'AgNO3': 170, 'BaCl2': 208}
def sub(f):
    import re
    return re.sub(r'(\d+)', r'_{\1}', f)

@tpl('chemistry', 'pt', 8, 'Mol và khối lượng mol', 1, 'c8-mol')
def _():
    f, M = random.choice(list(CMP.items())); m = R(1, 100) * M / 10
    return ('Số mol', f'Tính số mol của ${fm(m)}$ g $\\mathrm{{{sub(f)}}}$.', [m / M], f'$n = {fm(m / M, 3)}$ mol', f'$M_{{\\mathrm{{{sub(f)}}}}} = {fm(M)}$ g/mol.\n$n = m/M = {fm(m)}/{fm(M)} = {fm(m / M, 3)}$ mol.')

@tpl('chemistry', 'pt', 8, 'Thể tích khí', 1, 'c8-gas')
def _():
    f, M = random.choice([('CO2', 44), ('O2', 32), ('H2', 2), ('N2', 28), ('CH4', 16), ('SO2', 64), ('NH3', 17)]); m = R(1, 100) * M / 20
    return ('Thể tích khí ở đktc', f'Tính thể tích (L) của ${fm(m)}$ g khí $\\mathrm{{{sub(f)}}}$ ở điều kiện tiêu chuẩn ($0^\\circ$C, 1 atm; 1 mol khí chiếm $22{{,}}4$ L).', [m / M * 22.4], f'$V = {fm(m / M * 22.4)}$ L',
            f'$n = {fm(m)}/{M} = {fm(m / M, 3)}$ mol, $V = 22{{,}}4n = {fm(m / M * 22.4)}$ L.')

@tpl('chemistry', 'pt', 8, 'Thành phần phần trăm nguyên tố', 1, 'c8-percent')
def _():
    f, parts = random.choice([('Fe2O3', {'Fe': 2, 'O': 3}), ('CuSO4', {'Cu': 1, 'S': 1, 'O': 4}), ('CaCO3', {'Ca': 1, 'C': 1, 'O': 3}), ('Al2O3', {'Al': 2, 'O': 3}), ('NH3', {'N': 1, 'H': 3}), ('H2SO4', {'H': 2, 'S': 1, 'O': 4}), ('C6H12O6', {'C': 6, 'H': 12, 'O': 6}), ('NaCl', {'Na': 1, 'Cl': 1}), ('KMnO4', {'K': 1, 'Mn': 1, 'O': 4})])
    if 'Mn' in parts: AM['Mn'] = 55
    M = sum(AM[e] * k for e, k in parts.items()); el = random.choice(list(parts)); p = AM[el] * parts[el] / M * 100
    return (f'Phần trăm khối lượng của {el}', f'Tính phần trăm khối lượng của nguyên tố {el} trong $\\mathrm{{{sub(f)}}}$.', [p], f'${fm(p)}\\%$', f'$M = {fm(M)}$ g/mol.\n$\\%{el} = \\dfrac{{{parts[el]} \\cdot {fm(AM[el])}}}{{{fm(M)}}} \\cdot 100\\% \\approx {fm(p)}\\%$.')

@tpl('chemistry', 'pt', 8, 'Nồng độ dung dịch', 1, 'c8-conc')
def _():
    f, M = random.choice([('NaCl', 58.5), ('NaOH', 40), ('CuSO4', 160), ('KCl', 74.5), ('HCl', 36.5)]); m = R(1, 60); V = R(1, 10) * 100; mdd = R(int(m) + 50, 500)
    CM = m / M / (V / 1000); Cp = m / mdd * 100
    return ('Nồng độ mol và nồng độ phần trăm', f'Hoà tan ${m}$ g $\\mathrm{{{sub(f)}}}$ thành ${V}$ mL dung dịch có khối lượng ${mdd}$ g. Tính nồng độ mol (M) và nồng độ phần trăm (%).', [CM, Cp],
            f'$C_M \\approx {fm(CM, 3)}$ M; $C\\% \\approx {fm(Cp)}\\%$.', f'$n = {m}/{fm(M)} \\approx {fm(m / M, 4)}$ mol, $C_M = n/V \\approx {fm(CM, 3)}$ M.\n$C\\% = \\dfrac{{m_{{ct}}}}{{m_{{dd}}}} \\cdot 100\\% \\approx {fm(Cp)}\\%$.')

@tpl('chemistry', 'pt', 8, 'Pha loãng dung dịch', 1, 'c8-dilute')
def _():
    C1, V1 = R(1, 20) / 2, R(10, 200); C2 = R(1, int(C1 * 10) - 1) / 10 if C1 > .2 else None
    if not C2 or C2 >= C1: return None
    V2 = C1 * V1 / C2
    return ('Pha loãng', f'Cần thêm bao nhiêu mL nước vào ${V1}$ mL dung dịch ${ft(C1)}$ M để được dung dịch ${ft(C2)}$ M?', [V2 - V1], f'${fm(V2 - V1)}$ mL', f'$C_1V_1 = C_2V_2 \\Rightarrow V_2 = {fm(V2)}$ mL.\nNước thêm: $V_2 - V_1 = {fm(V2 - V1)}$ mL.')

@tpl('chemistry', 'pt', 9, 'Tính theo phương trình hoá học', 2, 'c9-stoich')
def _():
    metal, M, n_h2, eq = random.choice([('Zn', 65, 1, 'Zn + 2HCl \\to ZnCl_2 + H_2'), ('Fe', 56, 1, 'Fe + 2HCl \\to FeCl_2 + H_2'), ('Mg', 24, 1, 'Mg + 2HCl \\to MgCl_2 + H_2'), ('Al', 27, 1.5, '2Al + 6HCl \\to 2AlCl_3 + 3H_2')])
    m = R(1, 60) * M / 20; n = m / M; V = n * n_h2 * 22.4
    return (f'Khí H₂ sinh ra từ {metal}', f'Cho ${fm(m)}$ g {metal} tác dụng hết với dung dịch HCl dư. Tính thể tích khí $\\mathrm{{H_2}}$ ở đktc (L).', [V], f'$V \\approx {fm(V)}$ L',
            f'$\\mathrm{{{eq}}}$.\n$n_{{{metal}}} = {fm(m)}/{M} = {fm(n, 4)}$ mol, $n_{{H_2}} = {fm(n_h2)} \\cdot n_{{{metal}}} = {fm(n * n_h2, 4)}$ mol.\n$V = 22{{,}}4 \\cdot n_{{H_2}} \\approx {fm(V)}$ L.')

@tpl('chemistry', 'pt', 9, 'Chất hết, chất dư', 2, 'c9-limiting')
def _():
    a, b = R(1, 40) / 10, R(1, 40) / 10
    nNaOH, nHCl = a, b; nNaCl = min(a, b); m = nNaCl * 58.5
    return ('Phản ứng trung hoà', f'Trộn dung dịch chứa ${ft(a)}$ mol NaOH với dung dịch chứa ${ft(b)}$ mol HCl. Tính khối lượng NaCl tạo thành (g) và số mol chất còn dư.', [m, abs(a - b)],
            f'$m_{{NaCl}} = {fm(m)}$ g; dư ${fm(abs(a - b))}$ mol {"NaOH" if a > b else "HCl" if b > a else "(không chất nào)"}.', f'$\\mathrm{{NaOH + HCl \\to NaCl + H_2O}}$ (tỉ lệ 1 : 1).\nChất hết quyết định lượng sản phẩm: $n_{{NaCl}} = \\min({ft(a)}; {ft(b)}) = {fm(nNaCl)}$ mol, $m = 58{{,}}5n = {fm(m)}$ g.')

@tpl('chemistry', 'pt', 9, 'Hiệu suất phản ứng', 2, 'c9-yield')
def _():
    m = R(10, 200); H = R(50, 95); mCaO = m / 100 * 56 * H / 100
    return ('Nung đá vôi', f'Nung ${m}$ g $\\mathrm{{CaCO_3}}$, hiệu suất ${H}\\%$. Tính khối lượng CaO thu được (g).', [mCaO], f'${fm(mCaO)}$ g',
            f'$\\mathrm{{CaCO_3 \\to CaO + CO_2}}$. Lý thuyết: $n = {m}/100$ mol, $m_{{CaO}} = 56n = {fm(m * .56)}$ g.\nThực tế: ${fm(m * .56)} \\cdot {H}\\% = {fm(mCaO)}$ g.')

@tpl('chemistry', 'pt', 10, 'Cấu tạo nguyên tử', 1, 'c10-atom')
def _():
    el, Z, A = random.choice([('Na', 11, 23), ('Mg', 12, 24), ('Al', 13, 27), ('Cl', 17, 35), ('K', 19, 39), ('Ca', 20, 40), ('Fe', 26, 56), ('Cu', 29, 64), ('Zn', 30, 65), ('S', 16, 32), ('P', 15, 31)])
    return (f'Hạt trong nguyên tử {el}', f'Nguyên tử ${{}}^{{{A}}}_{{{Z}}}\\mathrm{{{el}}}$ có bao nhiêu proton, neutron và electron? Ghi theo thứ tự p; n; e. Tính tổng số hạt.', [Z, A - Z, Z, 2 * Z + A - Z],
            f'$p = {Z}$; $n = {A - Z}$; $e = {Z}$; tổng ${2 * Z + A - Z}$.', f'$p = e = Z = {Z}$, $n = A - Z = {A - Z}$, tổng $= 2Z + N = {2 * Z + A - Z}$.', True)

@tpl('chemistry', 'pt', 10, 'Đồng vị', 2, 'c10-isotope')
def _():
    el, a1, a2 = random.choice([('Cl', 35, 37), ('Cu', 63, 65), ('B', 10, 11), ('Br', 79, 81), ('Li', 6, 7)]); p = R(10, 90); Abar = (a1 * p + a2 * (100 - p)) / 100
    return ('Nguyên tử khối trung bình', f'{el} có hai đồng vị ${{}}^{{{a1}}}\\mathrm{{{el}}}$ (chiếm ${p}\\%$) và ${{}}^{{{a2}}}\\mathrm{{{el}}}$. Tính nguyên tử khối trung bình.', [Abar], f'$\\bar A = {fm(Abar)}$',
            f'$\\bar A = \\dfrac{{{a1} \\cdot {p} + {a2} \\cdot {100 - p}}}{{100}} = {fm(Abar)}$.')

@tpl('chemistry', 'pt', 10, 'Năng lượng liên kết, ΔH', 2, 'c10-bond')
def _():
    eH, eCl, eHCl = R(420, 450), R(230, 250), R(420, 440); dH = eH + eCl - 2 * eHCl
    return ('Biến thiên enthalpy từ năng lượng liên kết', f'Cho năng lượng liên kết: H–H ${eH}$, Cl–Cl ${eCl}$, H–Cl ${eHCl}$ (kJ/mol). Tính $\\Delta_r H$ của $\\mathrm{{H_2 + Cl_2 \\to 2HCl}}$ (kJ).', [dH], f'$\\Delta_r H = {dH}$ kJ',
            f'$\\Delta_r H = \\sum E_{{\\text{{đứt}}}} - \\sum E_{{\\text{{tạo}}}} = ({eH} + {eCl}) - 2 \\cdot {eHCl} = {dH}$ kJ.', True)

@tpl('chemistry', 'pt', 10, 'Tốc độ phản ứng', 1, 'c10-rate')
def _():
    c1, c2, t = R(10, 100) / 100, R(1, 9) / 100, R(10, 300)
    if c2 >= c1: return None
    v = (c1 - c2) / t
    return ('Tốc độ trung bình', f'Nồng độ chất A giảm từ ${ft(c1)}$ M xuống ${ft(c2)}$ M trong ${t}$ s. Tính tốc độ trung bình theo A (M/s, nhân $10^4$ rồi ghi).', [v * 1e4], f'$\\bar v \\approx {fm(v * 1e4, 3)} \\cdot 10^{{-4}}$ M/s',
            f'$\\bar v = -\\dfrac{{\\Delta C}}{{\\Delta t}} = \\dfrac{{{ft(c1)} - {ft(c2)}}}{{{t}}} \\approx {fm(v * 1e4, 3)} \\cdot 10^{{-4}}$ M/s.')

@tpl('chemistry', 'pt', 11, 'Cân bằng hoá học', 2, 'c11-kc')
def _():
    a, b, x = R(5, 30) / 10, R(5, 30) / 10, None
    x = min(a, b) * R(10, 90) / 100; Kc = (2 * x) ** 2 / ((a - x) * (b - x))
    return ('Hằng số cân bằng', f'Cho $\\mathrm{{H_2(g) + I_2(g) \\rightleftharpoons 2HI(g)}}$ trong bình 1 L, ban đầu ${ft(a)}$ mol $\\mathrm{{H_2}}$ và ${ft(b)}$ mol $\\mathrm{{I_2}}$. Khi cân bằng có ${fm(x, 3).replace("{,}", ",")}$ mol $\\mathrm{{H_2}}$ đã phản ứng. Tính $K_C$.', [Kc], f'$K_C \\approx {fm(Kc, 3)}$',
            f'Cân bằng: $[H_2] = {fm(a - x, 3)}$, $[I_2] = {fm(b - x, 3)}$, $[HI] = {fm(2 * x, 3)}$.\n$K_C = \\dfrac{{[HI]^2}}{{[H_2][I_2]}} \\approx {fm(Kc, 3)}$.')

@tpl('chemistry', 'pt', 11, 'pH của dung dịch', 1, 'c11-ph')
def _():
    k = R(1, 9); e = R(1, 4); c = k * 10 ** -e; acid = random.random() < .5
    pH = -math.log10(c) if acid else 14 + math.log10(c)
    return ('pH axit/bazơ mạnh', f'Tính pH của dung dịch {"HCl" if acid else "NaOH"} ${ft(c, 5)}$ M ở $25^\\circ$C.', [pH], f'$\\mathrm{{pH}} \\approx {fm(pH)}$',
            (f'$[H^+] = {ft(c, 5)}$ M, $\\mathrm{{pH}} = -\\lg[H^+] \\approx {fm(pH)}$.' if acid else f'$[OH^-] = {ft(c, 5)}$ M, $\\mathrm{{pOH}} = -\\lg[OH^-]$, $\\mathrm{{pH}} = 14 - \\mathrm{{pOH}} \\approx {fm(pH)}$.'))

@tpl('chemistry', 'pt', 11, 'pH axit yếu', 2, 'c11-weak')
def _():
    Ka = random.choice([1.8e-5, 6.3e-5, 1.3e-5, 7.2e-4, 4.5e-4]); C = R(1, 20) / 100; x = (-Ka + math.sqrt(Ka * Ka + 4 * Ka * C)) / 2; pH = -math.log10(x)
    return ('pH của axit yếu', f'Tính pH của dung dịch axit yếu HA ${ft(C)}$ M có $K_a = {fm(Ka * 1e5, 2)} \\cdot 10^{{-5}}$.', [pH], f'$\\mathrm{{pH}} \\approx {fm(pH)}$',
            f'$\\mathrm{{HA \\rightleftharpoons H^+ + A^-}}$, $\\dfrac{{x^2}}{{C - x}} = K_a$.\nGiải được $x = [H^+] \\approx {fm(x * 1e3, 3)} \\cdot 10^{{-3}}$, $\\mathrm{{pH}} \\approx {fm(pH)}$.')

@tpl('chemistry', 'pt', 11, 'Lập công thức hợp chất hữu cơ', 2, 'c11-formula')
def _():
    x, y = R(1, 6), None; y = random.choice([2 * x + 2, 2 * x, 2 * x - 2]);
    if y <= 0: return None
    n = R(1, 10) / 100; mCO2 = n * x * 44; mH2O = n * y / 2 * 18
    return ('Công thức phân tử hiđrocacbon', f'Đốt cháy hoàn toàn ${fm(n, 2).replace("{,}", ",")}$ mol một hiđrocacbon $\\mathrm{{C_xH_y}}$ thu được ${fm(mCO2)}$ g $\\mathrm{{CO_2}}$ và ${fm(mH2O)}$ g $\\mathrm{{H_2O}}$. Tìm $x$; $y$.', [x, y],
            f'$\\mathrm{{C_{{{x}}}H_{{{y}}}}}$: $x = {x}$; $y = {y}$.', f'$n_{{CO_2}} = {fm(mCO2)}/44 = {fm(n * x, 3)}$, $n_{{H_2O}} = {fm(mH2O)}/18 = {fm(n * y / 2, 3)}$.\n$x = n_{{CO_2}}/n = {x}$, $y = 2n_{{H_2O}}/n = {y}$.', True)

@tpl('chemistry', 'pt', 12, 'Este, xà phòng hoá', 2, 'c12-ester')
def _():
    name, M, Mmuoi, Mancol = random.choice([('etyl axetat CH₃COOC₂H₅', 88, 82, 46), ('metyl axetat CH₃COOCH₃', 74, 82, 32), ('metyl fomat HCOOCH₃', 60, 68, 32), ('etyl fomat HCOOC₂H₅', 74, 68, 46)])
    m = R(1, 50) * M / 10; n = m / M
    return ('Khối lượng muối', f'Xà phòng hoá hoàn toàn ${fm(m)}$ g {name} bằng NaOH vừa đủ. Tính khối lượng muối thu được (g).', [n * Mmuoi], f'${fm(n * Mmuoi)}$ g',
            f'$n_{{este}} = {fm(m)}/{M} = {fm(n, 3)}$ mol = $n_{{muối}}$.\n$m_{{muối}} = {Mmuoi} \\cdot {fm(n, 3)} = {fm(n * Mmuoi)}$ g.')

@tpl('chemistry', 'pt', 12, 'Điện phân', 2, 'c12-faraday')
def _():
    el, A, n = random.choice([('Cu', 64, 2), ('Ag', 108, 1), ('Zn', 65, 2), ('Ni', 59, 2)]); I, t = R(1, 10), R(5, 120) * 60; m = A * I * t / (n * 96500)
    return ('Định luật Faraday', f'Điện phân dung dịch muối của {el} với dòng ${I}$ A trong ${t // 60}$ phút. Tính khối lượng {el} bám vào catot (g), $F = 96500$.', [m], f'$m \\approx {fm(m, 3)}$ g',
            f'$m = \\dfrac{{AIt}}{{nF}} = \\dfrac{{{A} \\cdot {I} \\cdot {t}}}{{{n} \\cdot 96500}} \\approx {fm(m, 3)}$ g.')

@tpl('chemistry', 'pt', 12, 'Polime', 1, 'c12-polymer')
def _():
    name, m0 = random.choice([('PE', 28), ('PVC', 62.5), ('PS', 104), ('PP', 42)]); n = R(100, 9000); M = n * m0
    return ('Hệ số polime hoá', f'Một mẫu {name} có phân tử khối trung bình ${fm(M)}$. Tính hệ số polime hoá.', [n], f'$n = {n}$', f'$n = \\dfrac{{M}}{{M_{{\\text{{mắt xích}}}}}} = \\dfrac{{{fm(M)}}}{{{fm(m0)}}} = {n}$.', True)

# ================================================================== CHEMISTRY (chuyên)
@tpl('chemistry', 'chuyen', 0, 'Định luật Hess', 3, 'cc-hess')
def _():
    fuel, f, cC, hH = random.choice([('C2H4', 'C_2H_4', 2, 2), ('CH4', 'CH_4', 1, 2), ('C2H6', 'C_2H_6', 2, 3), ('C3H8', 'C_3H_8', 3, 4), ('C2H2', 'C_2H_2', 2, 1)])
    hCO2, hH2O, hF = -R(380, 400), -R(280, 290), R(-110, 230)
    dH = cC * hCO2 + hH * hH2O - hF
    return ('Nhiệt đốt cháy từ nhiệt tạo thành', f'Cho $\\Delta_f H^0$ (kJ/mol): $\\mathrm{{CO_2(g)}}$ ${hCO2}$, $\\mathrm{{H_2O(l)}}$ ${hH2O}$, $\\mathrm{{{f}(g)}}$ ${hF}$. Tính $\\Delta_c H^0$ của $\\mathrm{{{f}}}$ (kJ/mol), sản phẩm là $\\mathrm{{CO_2(g)}}$ và $\\mathrm{{H_2O(l)}}$.', [dH], f'$\\Delta_c H^0 = {dH}$ kJ/mol',
            f'Định luật Hess: $\\Delta_c H^0 = \\sum \\Delta_f H^0(\\text{{sản phẩm}}) - \\sum \\Delta_f H^0(\\text{{chất đầu}})$ (đơn chất $\\mathrm{{O_2}}$ bằng 0).\n$= {cC}({hCO2}) + {hH}({hH2O}) - ({hF}) = {dH}$ kJ/mol.', True)

@tpl('chemistry', 'chuyen', 0, 'Dung dịch đệm', 3, 'cc-buffer')
def _():
    pKa = random.choice([4.76, 3.75, 9.25, 7.2, 4.2]); ca, cb = R(1, 20) / 10, R(1, 20) / 10; pH = pKa + math.log10(cb / ca)
    return ('pH dung dịch đệm', f'Dung dịch chứa axit yếu ${ft(ca)}$ M và muối của nó ${ft(cb)}$ M, $\\mathrm{{p}}K_a = {ft(pKa)}$. Tính pH.', [pH], f'$\\mathrm{{pH}} \\approx {fm(pH)}$',
            f'Henderson–Hasselbalch: $\\mathrm{{pH}} = \\mathrm{{p}}K_a + \\lg\\dfrac{{C_b}}{{C_a}} \\approx {fm(pH)}$.')

@tpl('chemistry', 'chuyen', 0, 'Tích số tan', 3, 'cc-ksp')
def _():
    name, a, b, Ksp = random.choice([('AgCl', 1, 1, 1.8e-10), ('BaSO4', 1, 1, 1.1e-10), ('CaF2', 1, 2, 3.9e-11), ('Ag2CrO4', 2, 1, 1.1e-12), ('PbI2', 1, 2, 7.1e-9), ('Mg(OH)2', 1, 2, 5.6e-12)])
    s = (Ksp / (a ** a * b ** b)) ** (1 / (a + b))
    return (f'Độ tan của {name}', f'Tính độ tan (mol/L, ghi giá trị nhân $10^6$) của {name} trong nước, biết $K_{{sp}} = {fm(Ksp / 10 ** math.floor(math.log10(Ksp)), 2)} \\cdot 10^{{{math.floor(math.log10(Ksp))}}}$.', [s * 1e6], f'$s \\approx {fm(s * 1e6, 3)} \\cdot 10^{{-6}}$ M',
            f'$K_{{sp}} = ({a}s)^{{{a}}}({b}s)^{{{b}}}$ nên $s = \\sqrt[{a + b}]{{K_{{sp}}/({a}^{{{a}}}{b}^{{{b}}})}} \\approx {fm(s * 1e6, 3)} \\cdot 10^{{-6}}$ M.')

@tpl('chemistry', 'chuyen', 0, 'Phương trình Nernst', 3, 'cc-nernst')
def _():
    E0 = random.choice([0.34, -0.76, 0.80, -0.44]); n = 2 if E0 != 0.80 else 1; c = random.choice([0.001, 0.01, 0.1, 0.5, 2]); E = E0 + 0.0592 / n * math.log10(c)
    return ('Thế điện cực', f'Tính thế điện cực của cặp $\\mathrm{{M^{{{n}+}}/M}}$ có $E^0 = {ft(E0)}$ V khi $[\\mathrm{{M^{{{n}+}}}}] = {ft(c, 3)}$ M ở $25^\\circ$C.', [E], f'$E \\approx {fm(E, 4)}$ V',
            f'$E = E^0 + \\dfrac{{0{{,}}0592}}{{{n}}}\\lg[\\mathrm{{M^{{{n}+}}}}] \\approx {fm(E, 4)}$ V.')

@tpl('chemistry', 'chuyen', 0, 'Động học: phản ứng bậc một', 3, 'cc-firstorder')
def _():
    k = R(1, 50) / 1000; t = R(10, 500); c0 = R(1, 20) / 10; c = c0 * math.exp(-k * t); th = math.log(2) / k
    return ('Phản ứng bậc một', f'Phản ứng bậc một có $k = {ft(k, 3)}$ s⁻¹, nồng độ đầu ${ft(c0)}$ M. Tính chu kì bán phản ứng (s) và nồng độ sau ${t}$ s (M).', [th, c], f'$t_{{1/2}} \\approx {fm(th)}$ s; $C \\approx {fm(c, 4)}$ M.',
            f'$t_{{1/2}} = \\ln2/k \\approx {fm(th)}$ s, $C = C_0 e^{{-kt}} \\approx {fm(c, 4)}$ M.')

@tpl('chemistry', 'chuyen', 0, 'Phương trình Arrhenius', 3, 'cc-arrhenius')
def _():
    Ea = R(30, 120); T1, T2 = R(280, 330), R(331, 400); ratio = math.exp(Ea * 1000 / 8.314 * (1 / T1 - 1 / T2))
    return ('Tốc độ tăng bao nhiêu lần', f'Phản ứng có $E_a = {Ea}$ kJ/mol. Khi tăng nhiệt độ từ ${T1}$ K lên ${T2}$ K, hằng số tốc độ tăng bao nhiêu lần? ($R = 8{{,}}314$)', [ratio], f'$\\approx {fm(ratio)}$ lần',
            f'$\\ln\\dfrac{{k_2}}{{k_1}} = \\dfrac{{E_a}}{{R}}\\left(\\dfrac1{{T_1}} - \\dfrac1{{T_2}}\\right)$, suy ra $k_2/k_1 \\approx {fm(ratio)}$.')

@tpl('chemistry', 'chuyen', 0, 'Tinh thể', 3, 'cc-crystal')
def _():
    name, M, Z, a = random.choice([('Cu (lập phương tâm mặt)', 63.55, 4, 361), ('Fe (lập phương tâm khối)', 55.85, 2, 287), ('Al (lập phương tâm mặt)', 26.98, 4, 405), ('Na (lập phương tâm khối)', 22.99, 2, 429), ('Ag (lập phương tâm mặt)', 107.87, 4, 409)])
    rho = Z * M / (6.022e23 * (a * 1e-10) ** 3)
    return ('Khối lượng riêng tinh thể', f'{name} có cạnh ô mạng $a = {a}$ pm. Tính khối lượng riêng (g/cm³), $N_A = 6{{,}}022 \\cdot 10^{{23}}$, $M = {ft(M)}$ g/mol.', [rho], f'$\\rho \\approx {fm(rho, 3)}$ g/cm³',
            f'Số nguyên tử mỗi ô: $Z = {Z}$.\n$\\rho = \\dfrac{{ZM}}{{N_A a^3}}$ với $a = {a} \\cdot 10^{{-10}}$ cm, được $\\rho \\approx {fm(rho, 3)}$ g/cm³.')

# interleave templates so the list mixes problem types: order by grade, then version number
ITEMS.sort(key=lambda i: (i.get('grade', 99), int(i['id'].rsplit('-', 1)[1])))
out = 'server/exercise-bank-2.json'
json.dump(ITEMS, open(out, 'w'), ensure_ascii=False, indent=0)
from collections import Counter
print(len(ITEMS), Counter((i['subject'], i['track']) for i in ITEMS))

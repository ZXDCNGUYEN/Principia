from lib import lec

def P(id, group, level, vi, en, svi, sen, body, quiz):
    lec('physics', id, group, level, vi, en, svi, sen, body, quiz)

P('p-measurement', 'classical', 1, 'Đo lường, đơn vị và sai số', 'Measurement, units and uncertainty',
 'Hệ SI, đổi đơn vị, chữ số có nghĩa, sai số tuyệt đối và tương đối, phân tích thứ nguyên.',
 'SI units, unit conversion, significant figures, absolute and relative error, dimensional analysis.', r'''
## Hệ đơn vị SI
Bảy đơn vị cơ bản: mét (m), kilôgam (kg), giây (s), ampe (A), kelvin (K), mol, candela (cd). Mọi đơn vị khác là đơn vị dẫn xuất, ví dụ niutơn $1\,\text{N} = 1\,\text{kg·m/s}^2$, jun $1\,\text{J} = 1\,\text{N·m}$.

| Tiền tố | Ký hiệu | Hệ số |
| kilô | k | $10^3$ |
| mêga | M | $10^6$ |
| mili | m | $10^{-3}$ |
| micrô | μ | $10^{-6}$ |
| nanô | n | $10^{-9}$ |

> **Đổi đơn vị**: nhân với "hệ số bằng 1". Ví dụ $72\,\text{km/h} = 72 \cdot \dfrac{1000\,\text{m}}{3600\,\text{s}} = 20\,\text{m/s}$. Mẹo: chia km/h cho 3,6.

## Sai số
- **Sai số tuyệt đối** $\Delta A$: độ lệch có thể có so với giá trị thật. Kết quả viết $A = \bar A \pm \Delta A$.
- **Sai số tương đối** $\delta = \dfrac{\Delta A}{\bar A}$, thường ghi theo phần trăm.
- Đo nhiều lần: lấy trung bình, $\Delta A$ là trung bình độ lệch cộng sai số dụng cụ (nửa độ chia nhỏ nhất).
- Quy tắc lan truyền: tổng/hiệu thì **cộng sai số tuyệt đối**; tích/thương thì **cộng sai số tương đối**. Ví dụ $v = s/t$ thì $\delta_v = \delta_s + \delta_t$.

## Chữ số có nghĩa
Kết quả phép nhân, chia giữ số chữ số có nghĩa bằng của số liệu **ít** chữ số có nghĩa nhất. $2{,}5 \times 3{,}14 = 7{,}9$ (2 chữ số).

## Phân tích thứ nguyên
Hai vế của một công thức đúng phải cùng thứ nguyên. Dùng để kiểm tra hoặc đoán công thức. Ví dụ chu kỳ con lắc chỉ có thể phụ thuộc $L$ [m] và $g$ [m/s²]: $T \propto \sqrt{L/g}$ là tổ hợp duy nhất có thứ nguyên giây.
''', [
 ('72 km/h bằng bao nhiêu m/s?', ['7,2', '20', '25', '36'], 1, '72 : 3,6 = 20.'),
 ('Đo s và t để tính v = s/t. Sai số tương đối của v bằng?', ['δs − δt', 'δs + δt', 'δs · δt', 'max(δs, δt)'], 1, 'Thương thì cộng sai số tương đối.'),
 ('Đơn vị nào KHÔNG phải đơn vị cơ bản của hệ SI?', ['mét', 'giây', 'niutơn', 'kelvin'], 2, 'Niutơn là đơn vị dẫn xuất kg·m/s².'),
 ('Bằng phân tích thứ nguyên, chu kỳ con lắc đơn tỉ lệ với?', ['L·g', '√(L/g)', 'g/L', 'L²'], 1, 'Tổ hợp duy nhất có thứ nguyên thời gian.'),
 ('1 μs bằng?', ['10⁻³ s', '10⁻⁶ s', '10⁻⁹ s', '10⁶ s'], 1, 'micrô = 10⁻⁶.'),
])

P('p-kinematics', 'classical', 1, 'Động học: chuyển động thẳng và ném', 'Kinematics: linear motion and projectiles',
 'Vận tốc, gia tốc, chuyển động thẳng biến đổi đều, rơi tự do và ném xiên; đọc đồ thị v–t.',
 'Velocity, acceleration, uniformly accelerated motion, free fall and projectiles; reading v–t graphs.', r'''
## Các đại lượng
- **Độ dịch chuyển** $\Delta x$ (có hướng) khác **quãng đường** $s$ (luôn dương).
- **Vận tốc trung bình** $v_{tb} = \Delta x / \Delta t$; vận tốc tức thời là đạo hàm $v = dx/dt$.
- **Gia tốc** $a = dv/dt$.

## Chuyển động thẳng biến đổi đều ($a$ không đổi)
$$v = v_0 + at, \qquad x = x_0 + v_0 t + \tfrac12 a t^2, \qquad v^2 - v_0^2 = 2a\,\Delta x.$$

> Trên đồ thị $v$–$t$: **độ dốc** là gia tốc, **diện tích** dưới đồ thị là độ dịch chuyển. Trên đồ thị $x$–$t$: độ dốc là vận tốc.

## Rơi tự do
Bỏ qua sức cản không khí, mọi vật rơi với cùng gia tốc $g \approx 9{,}8\,\text{m/s}^2$. Thả từ độ cao $h$: thời gian rơi $t = \sqrt{2h/g}$, vận tốc chạm đất $v = \sqrt{2gh}$.

## Ném xiên
Tách thành hai chuyển động độc lập:
- Phương ngang: $x = v_0\cos\alpha \cdot t$ (thẳng đều).
- Phương đứng: $y = v_0 \sin\alpha \cdot t - \tfrac12 g t^2$.

Từ đó: tầm xa $L = \dfrac{v_0^2 \sin 2\alpha}{g}$ (lớn nhất khi $\alpha = 45^\circ$), độ cao cực đại $H = \dfrac{v_0^2 \sin^2\alpha}{2g}$, quỹ đạo là một **parabol**.

## Ví dụ
Ô tô đang chạy $20\,\text{m/s}$ thì phanh với gia tốc $-5\,\text{m/s}^2$. Quãng đường dừng: $0 - 20^2 = 2(-5)\,\Delta x \Rightarrow \Delta x = 40\,\text{m}$.

## Mẹo giải bài
- Chọn trục và gốc tọa độ, ghi dấu của $v_0$, $a$ cẩn thận.
- Hai vật gặp nhau: cho $x_1(t) = x_2(t)$.
''', [
 ('Diện tích dưới đồ thị v–t biểu diễn?', ['Gia tốc', 'Độ dịch chuyển', 'Vận tốc', 'Lực'], 1, 'Tích phân v theo t.'),
 ('Xe 20 m/s phanh với a = −5 m/s². Quãng đường dừng là?', ['20 m', '40 m', '80 m', '100 m'], 1, 'v² − v₀² = 2aΔx.'),
 ('Ném xiên với v₀ cố định, tầm xa lớn nhất khi góc ném bằng?', ['30°', '45°', '60°', '90°'], 1, 'sin 2α lớn nhất khi α = 45°.'),
 ('Thả rơi tự do từ 20 m (g = 10 m/s²), thời gian rơi là?', ['1 s', '2 s', '4 s', '√2 s'], 1, 't = √(2h/g) = 2 s.'),
 ('Quỹ đạo của vật ném xiên (bỏ qua sức cản) là?', ['Đường thẳng', 'Đường tròn', 'Parabol', 'Elip'], 2, 'y là hàm bậc hai của x.'),
])

P('p-pressure-fluids', 'classical', 1, 'Áp suất, chất lỏng và lực đẩy Archimedes', 'Pressure, fluids and Archimedes’ principle',
 'Áp suất chất rắn và chất lỏng, bình thông nhau, máy nén thủy lực, lực đẩy Archimedes và sự nổi.',
 'Pressure in solids and liquids, communicating vessels, hydraulic presses, buoyancy and floating.', r'''
## Áp suất
$$p = \frac{F}{S}\quad (\text{Pa} = \text{N/m}^2).$$
Cùng một lực, diện tích bị ép càng nhỏ thì áp suất càng lớn (dao sắc cắt dễ, xe tăng có bánh xích rộng để không lún).

## Áp suất chất lỏng
Ở độ sâu $h$ trong chất lỏng khối lượng riêng $\rho$:
$$p = p_0 + \rho g h.$$
> Áp suất chỉ phụ thuộc **độ sâu**, không phụ thuộc hình dạng bình. Vì vậy mực chất lỏng trong **bình thông nhau** (cùng chất lỏng) luôn ngang nhau.

## Nguyên lý Pascal và máy nén thủy lực
Áp suất tác dụng lên chất lỏng được truyền nguyên vẹn đi mọi hướng. Máy nén thủy lực: $\dfrac{F}{f} = \dfrac{S}{s}$. Lực được khuếch đại theo tỉ lệ diện tích, nhưng quãng đường di chuyển giảm theo cùng tỉ lệ (bảo toàn công).

## Lực đẩy Archimedes
Vật nhúng trong chất lỏng chịu lực đẩy hướng lên bằng trọng lượng phần chất lỏng bị chiếm chỗ:
$$F_A = \rho_{\text{lỏng}}\, g\, V_{\text{chìm}}.$$

## Điều kiện nổi
- $\rho_{\text{vật}} < \rho_{\text{lỏng}}$: vật nổi, phần chìm $\dfrac{V_{\text{chìm}}}{V} = \dfrac{\rho_{\text{vật}}}{\rho_{\text{lỏng}}}$.
- $\rho_{\text{vật}} = \rho_{\text{lỏng}}$: lơ lửng. $\rho_{\text{vật}} > \rho_{\text{lỏng}}$: chìm.

Ví dụ: băng ($\rho = 900\,\text{kg/m}^3$) trong nước biển ($1030\,\text{kg/m}^3$) chìm khoảng $87\%$ thể tích. Đó là "phần nổi của tảng băng".

## Áp suất khí quyển
Khoảng $1{,}013 \cdot 10^5\,\text{Pa}$, tương đương cột thủy ngân cao $760\,\text{mm}$ (thí nghiệm Torricelli) hay cột nước khoảng $10{,}3\,\text{m}$.
''', [
 ('Áp suất tại độ sâu 10 m trong nước (ρ = 1000, g = 10), không tính khí quyển, là?', ['10³ Pa', '10⁴ Pa', '10⁵ Pa', '10⁶ Pa'], 2, 'ρgh = 1000·10·10 = 10⁵ Pa.'),
 ('Máy nén thủy lực có S/s = 50. Lực 20 N ở piston nhỏ tạo lực ở piston lớn là?', ['20 N', '100 N', '1000 N', '2,5 N'], 2, 'F = f·S/s.'),
 ('Lực đẩy Archimedes phụ thuộc vào?', ['Khối lượng vật', 'Thể tích phần chìm và khối lượng riêng chất lỏng', 'Độ sâu của vật', 'Hình dạng bình'], 1, 'F_A = ρ g V_chìm.'),
 ('Gỗ có ρ = 600 kg/m³ nổi trên nước. Phần chìm chiếm?', ['40%', '60%', '100%', '0%'], 1, 'Tỉ số khối lượng riêng.'),
 ('Áp suất chất lỏng tại một điểm KHÔNG phụ thuộc vào?', ['Độ sâu', 'Khối lượng riêng chất lỏng', 'Hình dạng bình chứa', 'Gia tốc trọng trường'], 2, 'p = p₀ + ρgh.'),
])

P('p-heat-transfer', 'classical', 1, 'Nhiệt lượng và truyền nhiệt', 'Heat and heat transfer',
 'Nhiệt dung riêng, phương trình cân bằng nhiệt, nhiệt nóng chảy, hóa hơi và ba cách truyền nhiệt.',
 'Specific heat, heat balance, latent heats of melting and vaporisation, and the three modes of heat transfer.', r'''
## Nhiệt lượng
Để tăng nhiệt độ vật khối lượng $m$ thêm $\Delta t$:
$$Q = m c \Delta t,$$
với $c$ là **nhiệt dung riêng** (J/(kg·K)). Nước có $c = 4200$, rất lớn, nên biển điều hòa khí hậu.

## Phương trình cân bằng nhiệt
Khi các vật trao đổi nhiệt (bỏ qua hao phí): $Q_{\text{tỏa}} = Q_{\text{thu}}$. Hai vật đạt cùng nhiệt độ cuối $t$:
$$m_1 c_1 (t_1 - t) = m_2 c_2 (t - t_2).$$

## Chuyển thể
- Nóng chảy: $Q = \lambda m$ (nước đá $\lambda = 3{,}4 \cdot 10^5$ J/kg).
- Hóa hơi: $Q = L m$ (nước $L = 2{,}3 \cdot 10^6$ J/kg).

> Trong lúc chuyển thể, nhiệt độ **không đổi** dù vẫn nhận nhiệt. Khi giải bài trộn nước đá với nước, kiểm tra xem đá có tan hết không trước khi viết phương trình.

## Ba cách truyền nhiệt
| Cách | Cơ chế | Ví dụ |
| Dẫn nhiệt | Truyền qua va chạm phân tử, chủ yếu trong chất rắn | Thìa kim loại nóng lên |
| Đối lưu | Dòng chất lỏng/khí mang nhiệt đi | Đun nước, gió biển |
| Bức xạ | Sóng điện từ, truyền được qua chân không | Mặt Trời sưởi ấm Trái Đất |

Định luật Fourier cho dẫn nhiệt: công suất $P = kS\dfrac{\Delta T}{d}$. Bức xạ vật đen: $P = \sigma S T^4$ (Stefan–Boltzmann).

## Ví dụ
Thả $0{,}2\,\text{kg}$ đồng ($c = 380$) ở $100^\circ$C vào $0{,}5\,\text{kg}$ nước ở $20^\circ$C:
$0{,}2 \cdot 380 (100 - t) = 0{,}5 \cdot 4200 (t - 20) \Rightarrow t \approx 22{,}8^\circ$C.
''', [
 ('Nhiệt lượng cần để đun 2 kg nước tăng 10°C (c = 4200) là?', ['8400 J', '42 000 J', '84 000 J', '840 J'], 2, 'Q = mcΔt.'),
 ('Trong lúc nước đá đang tan ở 0°C, nhiệt độ hỗn hợp?', ['Tăng dần', 'Không đổi', 'Giảm', 'Dao động'], 1, 'Nhiệt dùng cho chuyển thể.'),
 ('Cách truyền nhiệt nào xảy ra được trong chân không?', ['Dẫn nhiệt', 'Đối lưu', 'Bức xạ', 'Không cách nào'], 2, 'Bức xạ là sóng điện từ.'),
 ('Phương trình cân bằng nhiệt dựa trên?', ['Bảo toàn khối lượng', 'Q tỏa = Q thu (bảo toàn năng lượng)', 'Định luật Ohm', 'Định luật Newton'], 1, 'Năng lượng không mất đi khi bỏ qua hao phí.'),
 ('Công suất bức xạ vật đen tỉ lệ với nhiệt độ tuyệt đối mũ?', ['1', '2', '3', '4'], 3, 'Định luật Stefan–Boltzmann.'),
])

P('p-electric-circuits', 'classical', 1, 'Mạch điện một chiều', 'DC circuits',
 'Cường độ dòng điện, hiệu điện thế, định luật Ohm, mạch nối tiếp và song song, công suất, định luật Kirchhoff.',
 'Current, voltage, Ohm’s law, series and parallel circuits, power and Kirchhoff’s laws.', r'''
## Đại lượng cơ bản
- **Cường độ dòng điện** $I = q/t$ (A).
- **Hiệu điện thế** $U$ (V): công làm dịch chuyển điện tích giữa hai điểm.
- **Điện trở** $R = \rho \dfrac{\ell}{S}$ (Ω), phụ thuộc vật liệu, chiều dài và tiết diện dây.

> **Định luật Ohm.** $I = \dfrac{U}{R}$.

## Ghép điện trở
| | Nối tiếp | Song song |
| Dòng điện | Bằng nhau | $I = I_1 + I_2 + \dots$ |
| Hiệu điện thế | $U = U_1 + U_2 + \dots$ | Bằng nhau |
| Điện trở tương đương | $R = R_1 + R_2 + \dots$ | $\dfrac1R = \dfrac1{R_1} + \dfrac1{R_2} + \dots$ |

Hai điện trở song song: $R = \dfrac{R_1 R_2}{R_1 + R_2}$, luôn nhỏ hơn điện trở nhỏ nhất.

## Công và công suất
$$P = UI = I^2 R = \frac{U^2}{R}, \qquad A = Pt.$$
Định luật Joule–Lenz: nhiệt tỏa ra $Q = I^2 R t$. Hóa đơn tiền điện tính theo kWh: $1\,\text{kWh} = 3{,}6 \cdot 10^6\,\text{J}$.

## Nguồn điện và định luật Ohm toàn mạch
Nguồn có suất điện động $\mathcal{E}$ và điện trở trong $r$: $I = \dfrac{\mathcal{E}}{R + r}$. Hiệu điện thế hai cực $U = \mathcal{E} - Ir$.

## Định luật Kirchhoff
1. **Nút**: tổng dòng vào bằng tổng dòng ra (bảo toàn điện tích).
2. **Vòng**: tổng đại số các hiệu điện thế trên một vòng kín bằng 0 (bảo toàn năng lượng).

Dùng cho mạch phức tạp không tách được thành nối tiếp/song song: đặt ẩn dòng mỗi nhánh, lập hệ phương trình tuyến tính.
''', [
 ('Hai điện trở 6 Ω và 3 Ω mắc song song có điện trở tương đương?', ['9 Ω', '2 Ω', '4,5 Ω', '18 Ω'], 1, '6·3/(6+3) = 2.'),
 ('Bóng đèn 220 V – 100 W có điện trở khi sáng bình thường là?', ['22 Ω', '484 Ω', '2,2 Ω', '1000 Ω'], 1, 'R = U²/P.'),
 ('Trong mạch nối tiếp, đại lượng nào bằng nhau ở mọi điện trở?', ['Hiệu điện thế', 'Cường độ dòng điện', 'Công suất', 'Nhiệt lượng'], 1, 'Chỉ có một đường cho dòng điện.'),
 ('Định luật Kirchhoff về nút xuất phát từ?', ['Bảo toàn năng lượng', 'Bảo toàn điện tích', 'Định luật Ohm', 'Định luật Coulomb'], 1, 'Điện tích không tích tụ ở nút.'),
 ('Nguồn ℰ = 12 V, r = 1 Ω nối với R = 5 Ω. Dòng điện là?', ['2 A', '2,4 A', '12 A', '1 A'], 0, 'I = ℰ/(R + r).'),
])

P('p-circular-gravity', 'classical', 2, 'Chuyển động tròn và hấp dẫn', 'Circular motion and gravitation',
 'Gia tốc hướng tâm, lực hướng tâm, định luật vạn vật hấp dẫn, vệ tinh, tốc độ vũ trụ và định luật Kepler.',
 'Centripetal acceleration and force, universal gravitation, satellites, escape velocity and Kepler’s laws.', r'''
## Chuyển động tròn đều
Tốc độ góc $\omega = \dfrac{2\pi}{T}$, tốc độ dài $v = \omega r$. Dù tốc độ không đổi, hướng vận tốc luôn thay đổi nên có **gia tốc hướng tâm**:
$$a_{ht} = \frac{v^2}{r} = \omega^2 r.$$
Hợp lực hướng vào tâm $F_{ht} = m v^2 / r$ chính là lực giữ vật trên quỹ đạo (lực căng dây, ma sát, trọng lực...). "Lực ly tâm" chỉ xuất hiện trong hệ quy chiếu quay.

## Định luật vạn vật hấp dẫn
$$F = G\frac{m_1 m_2}{r^2}, \qquad G = 6{,}67 \cdot 10^{-11}\,\text{N·m}^2/\text{kg}^2.$$
Gia tốc trọng trường ở độ cao $h$: $g = \dfrac{GM}{(R + h)^2}$.

## Vệ tinh
Lực hấp dẫn đóng vai trò lực hướng tâm: $\dfrac{GMm}{r^2} = \dfrac{mv^2}{r}$, suy ra
$$v = \sqrt{\frac{GM}{r}}, \qquad T = 2\pi\sqrt{\frac{r^3}{GM}}.$$
- **Tốc độ vũ trụ cấp 1** (bay sát mặt đất): $v_1 = \sqrt{gR} \approx 7{,}9\,\text{km/s}$.
- **Tốc độ vũ trụ cấp 2** (thoát khỏi Trái Đất): $v_2 = \sqrt{2gR} \approx 11{,}2\,\text{km/s}$, từ bảo toàn năng lượng với thế năng $-GMm/r$.
- **Vệ tinh địa tĩnh**: $T = 24\,\text{h}$, ở độ cao khoảng $36\,000\,\text{km}$.

## Định luật Kepler
1. Quỹ đạo hành tinh là elip, Mặt Trời ở một tiêu điểm.
2. Đường nối hành tinh với Mặt Trời quét những diện tích bằng nhau trong những khoảng thời gian bằng nhau (bảo toàn mômen động lượng).
3. $\dfrac{T^2}{a^3}$ như nhau với mọi hành tinh: $\dfrac{T^2}{a^3} = \dfrac{4\pi^2}{GM}$.
''', [
 ('Gia tốc hướng tâm của vật chuyển động tròn đều là?', ['v/r', 'v²/r', 'vr', 'v²r'], 1, 'a = v²/r = ω² r.'),
 ('Khoảng cách giữa hai vật tăng gấp đôi thì lực hấp dẫn?', ['Giảm 2 lần', 'Giảm 4 lần', 'Tăng 2 lần', 'Không đổi'], 1, 'Tỉ lệ nghịch với r².'),
 ('Tốc độ vũ trụ cấp 1 của Trái Đất khoảng?', ['3 km/s', '7,9 km/s', '11,2 km/s', '30 km/s'], 1, 'v₁ = √(gR).'),
 ('Định luật Kepler II là hệ quả của bảo toàn?', ['Năng lượng', 'Động lượng', 'Mômen động lượng', 'Khối lượng'], 2, 'Lực hấp dẫn là lực xuyên tâm.'),
 ('Nếu bán kính quỹ đạo tăng 4 lần thì chu kỳ vệ tinh tăng?', ['2 lần', '4 lần', '8 lần', '16 lần'], 2, 'T ∝ r^{3/2} = 4^{1,5} = 8.'),
])

P('p-rigid-body', 'classical', 2, 'Vật rắn: mômen lực, cân bằng và chuyển động quay', 'Rigid bodies: torque, equilibrium and rotation',
 'Mômen lực, điều kiện cân bằng, đòn bẩy, mômen quán tính, phương trình động lực học quay và bảo toàn mômen động lượng.',
 'Torque, equilibrium conditions, levers, moment of inertia, rotational dynamics and conservation of angular momentum.', r'''
## Mômen lực
$$M = F \cdot d,$$
với $d$ là **cánh tay đòn**: khoảng cách từ trục quay tới giá của lực. Lực có giá đi qua trục không làm vật quay.

## Điều kiện cân bằng của vật rắn
1. Tổng các lực bằng 0: $\sum \vec F = \vec 0$.
2. Tổng mômen đối với một trục bất kỳ bằng 0: $\sum M = 0$.

> **Quy tắc đòn bẩy**: $F_1 d_1 = F_2 d_2$. Đòn bẩy cho lợi về lực thì thiệt về đường đi.

Mẹo: chọn trục đi qua điểm có nhiều lực chưa biết để chúng có mômen bằng 0.

## Trọng tâm
Điểm đặt của trọng lực. Vật cân bằng bền khi trọng tâm thấp nhất có thể; vật đứng trên mặt chân đế không bị lật khi đường thẳng đứng qua trọng tâm còn đi qua mặt chân đế.

## Chuyển động quay quanh trục cố định
Tương tự chuyển động thẳng:
| Thẳng | Quay |
| Khối lượng $m$ | Mômen quán tính $I = \sum m_i r_i^2$ |
| $F = ma$ | $M = I\gamma$ |
| Động lượng $p = mv$ | Mômen động lượng $L = I\omega$ |
| Động năng $\tfrac12 mv^2$ | $\tfrac12 I\omega^2$ |

Một số mômen quán tính: thanh dài $L$ quay quanh trung điểm $\tfrac1{12}mL^2$; đĩa tròn $\tfrac12 mR^2$; vành tròn $mR^2$; quả cầu đặc $\tfrac25 mR^2$. **Định lý trục song song**: $I = I_G + md^2$.

## Bảo toàn mômen động lượng
Không có mômen ngoại lực thì $I\omega$ không đổi. Vận động viên trượt băng thu tay lại (giảm $I$) thì quay nhanh hơn.

## Lăn không trượt
$v = \omega R$. Vật lăn xuống dốc cao $h$: $mgh = \tfrac12 mv^2 + \tfrac12 I\omega^2$. Vật có $I$ nhỏ (quả cầu đặc) xuống nhanh hơn vật có $I$ lớn (vành tròn).
''', [
 ('Mômen lực bằng?', ['F + d', 'F · d với d là cánh tay đòn', 'F/d', 'F · r với r là khoảng cách tới điểm đặt'], 1, 'd là khoảng cách từ trục tới giá của lực.'),
 ('Mômen quán tính của đĩa tròn đặc quanh trục qua tâm là?', ['mR²', '½ mR²', '⅖ mR²', '¹⁄₁₂ mR²'], 1, 'I = ½ mR².'),
 ('Vận động viên trượt băng thu tay lại thì?', ['Quay chậm hơn', 'Quay nhanh hơn', 'Dừng lại', 'Không đổi'], 1, 'Bảo toàn L = Iω, I giảm thì ω tăng.'),
 ('Thả cùng độ cao, vật nào lăn xuống dốc nhanh nhất?', ['Vành tròn', 'Đĩa đặc', 'Quả cầu đặc', 'Bằng nhau'], 2, 'Quả cầu đặc có I/mR² nhỏ nhất.'),
 ('Định lý trục song song: I = ?', ['I_G − md²', 'I_G + md²', 'I_G · d', 'md²'], 1, 'Cộng thêm md².'),
])

P('p-gas-kinetic', 'classical', 2, 'Thuyết động học phân tử và khí lý tưởng', 'Kinetic theory and the ideal gas',
 'Các định luật Boyle, Charles, Gay-Lussac, phương trình Clapeyron–Mendeleev và ý nghĩa vi mô của nhiệt độ, áp suất.',
 'Boyle, Charles and Gay-Lussac laws, the ideal gas equation and the microscopic meaning of temperature and pressure.', r'''
## Mô hình khí lý tưởng
Phân tử coi như chất điểm, chuyển động hỗn loạn không ngừng, chỉ tương tác khi va chạm (đàn hồi). Khí thực gần đúng lý tưởng ở áp suất thấp, nhiệt độ cao.

## Các đẳng quá trình
| Quá trình | Giữ không đổi | Định luật |
| Đẳng nhiệt | $T$ | $pV = \text{const}$ (Boyle–Mariotte) |
| Đẳng áp | $p$ | $V/T = \text{const}$ (Gay-Lussac / Charles) |
| Đẳng tích | $V$ | $p/T = \text{const}$ (Charles) |

> Nhiệt độ trong các công thức khí luôn là **nhiệt độ tuyệt đối** $T = t(^\circ\text{C}) + 273$.

## Phương trình trạng thái
$$pV = nRT, \qquad R = 8{,}31\,\text{J/(mol·K)}.$$
Với lượng khí cố định: $\dfrac{p_1 V_1}{T_1} = \dfrac{p_2 V_2}{T_2}$. Ở điều kiện tiêu chuẩn ($0^\circ$C, 1 atm) một mol khí chiếm $22{,}4$ lít.

## Ý nghĩa vi mô
- **Áp suất** sinh ra do phân tử va chạm thành bình: $p = \tfrac13 \rho \overline{v^2}$.
- **Nhiệt độ** đo động năng trung bình: $\overline{E_k} = \tfrac32 k_B T$, với $k_B = R/N_A = 1{,}38 \cdot 10^{-23}$ J/K.
- Tốc độ căn quân phương $v_{rms} = \sqrt{\dfrac{3RT}{M}}$. Ở nhiệt độ phòng, phân tử $N_2$ chạy khoảng $500\,\text{m/s}$.

## Ví dụ
Lốp xe có áp suất $2\,\text{atm}$ ở $27^\circ$C. Phơi nắng tới $57^\circ$C (thể tích coi như không đổi): $p_2 = 2 \cdot \dfrac{330}{300} = 2{,}2\,\text{atm}$.
''', [
 ('Trong quá trình đẳng nhiệt, nếu thể tích giảm một nửa thì áp suất?', ['Giảm một nửa', 'Tăng gấp đôi', 'Không đổi', 'Tăng 4 lần'], 1, 'pV = const.'),
 ('27°C ứng với nhiệt độ tuyệt đối?', ['27 K', '246 K', '300 K', '373 K'], 2, 'T = t + 273.'),
 ('Động năng trung bình của phân tử khí tỉ lệ với?', ['Áp suất', 'Thể tích', 'Nhiệt độ tuyệt đối', 'Khối lượng mol'], 2, 'E = 3/2 k_B T.'),
 ('Một mol khí lý tưởng ở điều kiện tiêu chuẩn chiếm?', ['1 lít', '22,4 lít', '24 lít', '8,31 lít'], 1, 'V = RT/p.'),
 ('Lốp 2 atm ở 27°C, đun nóng đẳng tích lên 57°C, áp suất mới?', ['2,2 atm', '4,2 atm', '2 atm', '1,8 atm'], 0, 'p ∝ T: 2·330/300.'),
])

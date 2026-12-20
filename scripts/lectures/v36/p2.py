from lib import lec

def P(id, group, level, vi, en, svi, sen, body, quiz):
    lec('physics', id, group, level, vi, en, svi, sen, body, quiz)

P('p-magnetism-induction', 'classical', 2, 'Từ trường và cảm ứng điện từ', 'Magnetic fields and electromagnetic induction',
 'Lực Lorentz, lực từ lên dây dẫn, từ thông, định luật Faraday, định luật Lenz và tự cảm.',
 'Lorentz force, force on a current-carrying wire, magnetic flux, Faraday’s and Lenz’s laws and self-inductance.', r'''
## Từ trường và lực từ
- Lực lên điện tích chuyển động (**lực Lorentz**): $F = |q| v B \sin\alpha$, vuông góc với cả $\vec v$ và $\vec B$. Lực này không sinh công nên điện tích chuyển động tròn với bán kính $r = \dfrac{mv}{|q|B}$.
- Lực lên đoạn dây dẫn: $F = BI\ell\sin\alpha$. Chiều xác định bằng **quy tắc bàn tay trái**.
- Từ trường của dây thẳng dài: $B = 2 \cdot 10^{-7}\dfrac{I}{r}$; trong ống dây: $B = 4\pi \cdot 10^{-7}\, n I$ ($n$ là số vòng trên một mét).

## Từ thông
$$\Phi = BS\cos\alpha\quad(\text{Wb}),$$
với $\alpha$ là góc giữa $\vec B$ và pháp tuyến của mặt.

## Định luật Faraday
> Khi từ thông qua mạch kín biến thiên, trong mạch xuất hiện suất điện động cảm ứng $e = -\dfrac{\Delta\Phi}{\Delta t}$ (với $N$ vòng dây thì nhân thêm $N$).

## Định luật Lenz
Dòng điện cảm ứng có chiều sao cho từ trường của nó **chống lại** sự biến thiên từ thông sinh ra nó (dấu trừ trong công thức Faraday). Đây là hệ quả của bảo toàn năng lượng.

## Thanh dẫn chuyển động trong từ trường
Thanh dài $\ell$ trượt với vận tốc $v$ vuông góc với $\vec B$: $e = B\ell v$. Nếu nối thành mạch kín điện trở $R$ thì có dòng $I = B\ell v / R$ và lực hãm $F = B^2\ell^2 v/R$.

## Tự cảm
Dòng trong cuộn dây thay đổi tạo suất điện động tự cảm $e = -L\dfrac{\Delta I}{\Delta t}$. Năng lượng từ trường $W = \tfrac12 L I^2$.

## Ứng dụng
Máy phát điện (quay khung dây trong từ trường), máy biến áp, bếp từ (dòng Foucault), phanh điện từ.
''', [
 ('Lực Lorentz có sinh công lên hạt mang điện không?', ['Có, luôn dương', 'Không, vì vuông góc với vận tốc', 'Có, luôn âm', 'Tùy dấu điện tích'], 1, 'Nên tốc độ hạt không đổi.'),
 ('Định luật Lenz là hệ quả của?', ['Bảo toàn điện tích', 'Bảo toàn năng lượng', 'Định luật Ohm', 'Định luật Coulomb'], 1, 'Nếu dòng cảm ứng cùng chiều biến thiên sẽ tạo năng lượng từ hư không.'),
 ('Suất điện động cảm ứng của thanh dài ℓ chuyển động v vuông góc B là?', ['Bℓ/v', 'Bℓv', 'B/ℓv', 'ℓv/B'], 1, 'e = Bℓv.'),
 ('Từ thông qua khung diện tích S đặt song song với đường sức từ là?', ['BS', '0', 'BS/2', 'Vô cùng'], 1, 'cos 90° = 0.'),
 ('Bán kính quỹ đạo của hạt mang điện trong từ trường đều là?', ['qB/mv', 'mv/(|q|B)', 'mvqB', 'm/(qvB)'], 1, 'Lực Lorentz là lực hướng tâm.'),
])

P('p-ac-circuits', 'classical', 2, 'Dòng điện xoay chiều', 'Alternating current',
 'Giá trị hiệu dụng, mạch RLC nối tiếp, cảm kháng, dung kháng, cộng hưởng, hệ số công suất và máy biến áp.',
 'RMS values, series RLC circuits, reactance, resonance, power factor and transformers.', r'''
## Dòng điện xoay chiều
$u = U_0\cos(\omega t + \varphi_u)$, $i = I_0\cos(\omega t + \varphi_i)$. Giá trị **hiệu dụng** $U = U_0/\sqrt2$, $I = I_0/\sqrt2$: là giá trị của dòng một chiều tỏa cùng nhiệt lượng. Ổ điện gia đình $220\,\text{V}$ hiệu dụng, $50\,\text{Hz}$.

## Các phần tử
| Phần tử | Trở kháng | Pha của $u$ so với $i$ |
| Điện trở $R$ | $R$ | Cùng pha |
| Cuộn cảm $L$ | $Z_L = \omega L$ | Sớm $\pi/2$ |
| Tụ điện $C$ | $Z_C = \dfrac{1}{\omega C}$ | Trễ $\pi/2$ |

## Mạch RLC nối tiếp
$$Z = \sqrt{R^2 + (Z_L - Z_C)^2}, \quad I = \frac{U}{Z}, \quad \tan\varphi = \frac{Z_L - Z_C}{R}.$$
Có thể dùng **giản đồ vectơ quay** hoặc **số phức**: $\bar Z = R + j(Z_L - Z_C)$.

## Cộng hưởng
Khi $Z_L = Z_C$, tức $\omega_0 = \dfrac{1}{\sqrt{LC}}$: tổng trở nhỏ nhất ($Z = R$), dòng điện lớn nhất, $u$ cùng pha với $i$. Ứng dụng trong mạch chọn sóng radio.

## Công suất
$$P = UI\cos\varphi = I^2 R.$$
$\cos\varphi$ là **hệ số công suất**; nhà máy yêu cầu $\cos\varphi$ lớn để giảm dòng điện và hao phí trên dây.

## Máy biến áp và truyền tải điện
Máy biến áp lý tưởng: $\dfrac{U_1}{U_2} = \dfrac{N_1}{N_2} = \dfrac{I_2}{I_1}$.
Công suất hao phí trên dây: $\Delta P = \dfrac{P^2 R}{U^2\cos^2\varphi}$. Tăng điện áp truyền tải lên $k$ lần thì hao phí giảm $k^2$ lần, vì vậy đường dây cao thế $500\,\text{kV}$.
''', [
 ('Điện áp hiệu dụng 220 V có giá trị cực đại khoảng?', ['220 V', '311 V', '440 V', '156 V'], 1, 'U₀ = U√2.'),
 ('Trong mạch chỉ có cuộn cảm, điện áp so với dòng điện?', ['Cùng pha', 'Sớm pha π/2', 'Trễ pha π/2', 'Ngược pha'], 1, 'u_L sớm pha π/2.'),
 ('Cộng hưởng trong mạch RLC xảy ra khi?', ['R = 0', 'Z_L = Z_C', 'Z_L = R', 'ω = 0'], 1, 'ω₀ = 1/√(LC).'),
 ('Tăng điện áp truyền tải 10 lần thì hao phí trên dây giảm?', ['10 lần', '100 lần', '√10 lần', '1000 lần'], 1, 'ΔP ∝ 1/U².'),
 ('Máy biến áp có N₁ = 1000, N₂ = 50, U₁ = 220 V. U₂ bằng?', ['11 V', '22 V', '4400 V', '110 V'], 0, 'U₂ = U₁·N₂/N₁.'),
])

P('p-geometric-optics', 'classical', 2, 'Quang hình: phản xạ, khúc xạ và thấu kính', 'Geometric optics: reflection, refraction and lenses',
 'Định luật phản xạ, khúc xạ (Snell), phản xạ toàn phần, gương, thấu kính mỏng và mắt.',
 'Laws of reflection and refraction (Snell), total internal reflection, mirrors, thin lenses and the eye.', r'''
## Phản xạ ánh sáng
Góc phản xạ bằng góc tới. Gương phẳng cho ảnh ảo, bằng vật, đối xứng với vật qua gương.

## Khúc xạ: định luật Snell
$$n_1 \sin i = n_2 \sin r,$$
với chiết suất $n = c/v$ ($n_{\text{nước}} \approx 1{,}33$, $n_{\text{thủy tinh}} \approx 1{,}5$). Ánh sáng đi vào môi trường chiết quang hơn thì lệch **gần** pháp tuyến.

## Phản xạ toàn phần
Khi ánh sáng đi từ môi trường chiết quang hơn ($n_1 > n_2$) và góc tới $i \ge i_{gh}$ với $\sin i_{gh} = \dfrac{n_2}{n_1}$, toàn bộ ánh sáng bị phản xạ. Ứng dụng: **cáp quang**, lăng kính phản xạ, sự lấp lánh của kim cương ($n = 2{,}42$).

## Thấu kính mỏng
$$\frac1f = \frac1d + \frac1{d'}, \qquad k = -\frac{d'}{d}.$$
- Thấu kính hội tụ $f > 0$, phân kỳ $f < 0$. Độ tụ $D = 1/f$ (điốp, $f$ đo bằng mét).
- $d' > 0$: ảnh thật (ngược chiều); $d' < 0$: ảnh ảo (cùng chiều).

Với thấu kính hội tụ:
| Vị trí vật | Ảnh |
| $d > 2f$ | Thật, ngược, nhỏ hơn vật |
| $d = 2f$ | Thật, ngược, bằng vật |
| $f < d < 2f$ | Thật, ngược, lớn hơn vật |
| $d < f$ | Ảo, cùng chiều, lớn hơn vật (kính lúp) |

## Vẽ ảnh bằng tia đặc biệt
1. Tia song song trục chính → khúc xạ qua tiêu điểm ảnh $F'$.
2. Tia qua quang tâm → truyền thẳng.
3. Tia qua tiêu điểm vật $F$ → khúc xạ song song trục chính.

## Mắt và tật của mắt
- **Cận thị**: nhìn xa không rõ, đeo kính phân kỳ có $f = -OC_V$.
- **Viễn thị**: nhìn gần không rõ, đeo kính hội tụ.
''', [
 ('Ánh sáng từ không khí vào nước, tia khúc xạ?', ['Lệch xa pháp tuyến', 'Lệch gần pháp tuyến', 'Không lệch', 'Bị phản xạ toàn phần'], 1, 'Nước chiết quang hơn không khí.'),
 ('Điều kiện phản xạ toàn phần là?', ['n₁ < n₂ và i lớn', 'n₁ > n₂ và i ≥ i_gh', 'i = 0', 'n₁ = n₂'], 1, 'Đi từ môi trường chiết quang hơn.'),
 ('Vật đặt cách thấu kính hội tụ f = 10 cm một khoảng 30 cm. Ảnh cách thấu kính?', ['15 cm', '20 cm', '30 cm', '7,5 cm'], 0, '1/10 = 1/30 + 1/d′ ⇒ d′ = 15.'),
 ('Kính lúp là thấu kính hội tụ với vật đặt ở đâu?', ['d > 2f', 'd = 2f', 'f < d < 2f', 'd < f'], 3, 'Cho ảnh ảo, lớn hơn vật.'),
 ('Người cận thị cần đeo kính gì?', ['Hội tụ', 'Phân kỳ', 'Kính phẳng', 'Lăng kính'], 1, 'Đưa ảnh của vật ở xa về điểm cực viễn.'),
])

P('p-wave-optics', 'classical', 2, 'Quang sóng: giao thoa, nhiễu xạ, tán sắc', 'Wave optics: interference, diffraction and dispersion',
 'Ánh sáng là sóng: thí nghiệm Young, khoảng vân, cách tử nhiễu xạ, tán sắc và quang phổ, phân cực.',
 'Light as a wave: Young’s experiment, fringe spacing, diffraction gratings, dispersion and spectra, polarisation.', r'''
## Tán sắc ánh sáng
Chiết suất của thủy tinh phụ thuộc bước sóng: tím lệch nhiều nhất, đỏ lệch ít nhất. Ánh sáng trắng qua lăng kính tách thành dải màu liên tục (Newton). Cầu vồng là tán sắc trong giọt nước.

## Giao thoa Young
Hai khe cách nhau $a$, màn cách khe $D$, bước sóng $\lambda$.
- Vị trí vân sáng: $x_k = k\dfrac{\lambda D}{a}$; vân tối: $x = \left(k + \tfrac12\right)\dfrac{\lambda D}{a}$.
- **Khoảng vân** $i = \dfrac{\lambda D}{a}$.

> Điều kiện giao thoa: hai nguồn **kết hợp** (cùng tần số, độ lệch pha không đổi). Hiệu đường đi $d_2 - d_1 = k\lambda$ cho vân sáng.

Ví dụ: $\lambda = 0{,}6\,\mu\text{m}$, $a = 1\,\text{mm}$, $D = 2\,\text{m}$: $i = 1{,}2\,\text{mm}$.

## Nhiễu xạ và cách tử
Ánh sáng đi qua khe hẹp bị lệch khỏi đường truyền thẳng. **Cách tử** có chu kỳ $d$ cho các cực đại tại $d\sin\theta = k\lambda$, tách rất rõ các bước sóng gần nhau, dùng trong máy quang phổ. Mặt đĩa CD có màu cầu vồng vì hoạt động như cách tử.

## Các loại quang phổ
| Loại | Nguồn | Đặc điểm |
| Liên tục | Vật rắn, lỏng, khí áp suất cao bị nung nóng | Phụ thuộc nhiệt độ, không phụ thuộc chất |
| Vạch phát xạ | Khí áp suất thấp bị kích thích | Đặc trưng cho nguyên tố |
| Vạch hấp thụ | Ánh sáng trắng đi qua khí lạnh hơn | Vạch tối đúng vị trí vạch phát xạ |

## Thang sóng điện từ
Sóng vô tuyến, vi sóng, hồng ngoại, ánh sáng nhìn thấy ($0{,}38$–$0{,}76\,\mu\text{m}$), tử ngoại, tia X, tia gamma. Tất cả có cùng bản chất, khác bước sóng.

## Phân cực
Ánh sáng là sóng ngang: kính lọc phân cực chỉ cho dao động theo một phương đi qua. Định luật Malus: $I = I_0\cos^2\theta$.
''', [
 ('Khoảng vân trong thí nghiệm Young là?', ['λa/D', 'λD/a', 'aD/λ', 'λ/(aD)'], 1, 'i = λD/a.'),
 ('λ = 0,6 μm, a = 1 mm, D = 2 m. Khoảng vân bằng?', ['0,6 mm', '1,2 mm', '2,4 mm', '0,3 mm'], 1, '0,6·10⁻⁶·2/10⁻³ = 1,2·10⁻³ m.'),
 ('Ánh sáng nào bị lăng kính làm lệch nhiều nhất?', ['Đỏ', 'Vàng', 'Lục', 'Tím'], 3, 'Chiết suất với tím lớn nhất.'),
 ('Quang phổ vạch phát xạ phụ thuộc vào?', ['Nhiệt độ', 'Thành phần nguyên tố', 'Kích thước nguồn', 'Áp suất cao'], 1, 'Mỗi nguyên tố có hệ vạch riêng.'),
 ('Hiện tượng phân cực chứng tỏ ánh sáng là?', ['Sóng dọc', 'Sóng ngang', 'Dòng hạt', 'Sóng âm'], 1, 'Chỉ sóng ngang mới phân cực được.'),
])

P('p-nuclear', 'quantum', 2, 'Vật lý hạt nhân và phóng xạ', 'Nuclear physics and radioactivity',
 'Cấu tạo hạt nhân, năng lượng liên kết, các loại phóng xạ, định luật phân rã, phân hạch và nhiệt hạch.',
 'Nuclear structure, binding energy, types of radiation, decay law, fission and fusion.', r'''
## Cấu tạo hạt nhân
Hạt nhân $^A_Z X$ có $Z$ proton và $N = A - Z$ neutron. **Đồng vị**: cùng $Z$, khác $A$. Lực hạt nhân rất mạnh nhưng chỉ tác dụng ở khoảng cách cỡ $10^{-15}\,\text{m}$.

## Năng lượng liên kết
Khối lượng hạt nhân nhỏ hơn tổng khối lượng các nuclôn: **độ hụt khối** $\Delta m = Zm_p + Nm_n - m_X$.
$$W_{lk} = \Delta m\, c^2, \qquad 1\,\text{u} \cdot c^2 = 931{,}5\,\text{MeV}.$$
Năng lượng liên kết **riêng** $W_{lk}/A$ càng lớn thì hạt nhân càng bền; lớn nhất ở vùng sắt ($^{56}$Fe, khoảng $8{,}8$ MeV/nuclôn).

## Phóng xạ
| Loại | Bản chất | Biến đổi |
| $\alpha$ | Hạt nhân $^4_2$He | $A - 4$, $Z - 2$ |
| $\beta^-$ | Electron | $Z + 1$ (neutron → proton) |
| $\beta^+$ | Positron | $Z - 1$ |
| $\gamma$ | Photon năng lượng cao | Không đổi $A, Z$ |

Phản ứng hạt nhân bảo toàn **số khối** và **điện tích** (không bảo toàn khối lượng).

## Định luật phân rã
$$N(t) = N_0 e^{-\lambda t} = N_0 \cdot 2^{-t/T}, \qquad T = \frac{\ln 2}{\lambda}.$$
Độ phóng xạ $H = \lambda N$ (Bq). Sau $n$ chu kỳ bán rã còn lại $N_0/2^n$. Ứng dụng: định tuổi bằng $^{14}$C ($T \approx 5730$ năm).

## Phân hạch và nhiệt hạch
- **Phân hạch**: hạt nhân nặng ($^{235}$U) hấp thụ neutron, vỡ thành hai hạt nhân trung bình và vài neutron, tỏa khoảng $200$ MeV. Phản ứng dây chuyền điều khiển trong lò phản ứng.
- **Nhiệt hạch**: hai hạt nhân nhẹ hợp thành hạt nhân nặng hơn, ví dụ $^2$H + $^3$H → $^4$He + n, tỏa $17{,}6$ MeV. Nguồn năng lượng của Mặt Trời, cần nhiệt độ hàng chục triệu độ.

Cả hai đều tỏa năng lượng vì sản phẩm có năng lượng liên kết riêng lớn hơn (tiến gần đỉnh sắt).
''', [
 ('Hạt nhân ²³⁸₉₂U phóng xạ α tạo ra hạt nhân có?', ['A = 238, Z = 90', 'A = 234, Z = 90', 'A = 234, Z = 92', 'A = 236, Z = 91'], 1, 'Mất 4 nuclôn, 2 proton.'),
 ('Sau 3 chu kỳ bán rã, lượng chất phóng xạ còn lại?', ['1/3', '1/6', '1/8', '1/9'], 2, '2⁻³ = 1/8.'),
 ('Hạt nhân bền nhất có năng lượng liên kết riêng lớn nhất ở vùng?', ['Hiđrô', 'Heli', 'Sắt', 'Urani'], 2, 'Đỉnh đường cong ở ⁵⁶Fe.'),
 ('Phóng xạ β⁻ làm số Z?', ['Giảm 1', 'Tăng 1', 'Giảm 2', 'Không đổi'], 1, 'Neutron biến thành proton.'),
 ('Năng lượng của Mặt Trời chủ yếu đến từ?', ['Phân hạch', 'Nhiệt hạch', 'Phóng xạ α', 'Phản ứng hóa học'], 1, 'Tổng hợp hiđrô thành heli.'),
])

P('p-statistical', 'theoretical', 3, 'Vật lý thống kê nhập môn', 'Introduction to statistical physics',
 'Vi trạng thái và vĩ trạng thái, entropy Boltzmann, phân bố Boltzmann, định lý phân bố đều năng lượng.',
 'Microstates and macrostates, Boltzmann entropy, the Boltzmann distribution and equipartition.', r'''
## Vi trạng thái và vĩ trạng thái
Một **vĩ trạng thái** (áp suất, nhiệt độ...) ứng với rất nhiều **vi trạng thái** (vị trí, vận tốc của từng hạt). Ví dụ tung 100 đồng xu: vĩ trạng thái "50 ngửa" có $\binom{100}{50} \approx 10^{29}$ vi trạng thái, còn "100 ngửa" chỉ có 1.

> **Giả thuyết cơ bản**: hệ cô lập ở cân bằng có xác suất như nhau ở mọi vi trạng thái khả dĩ. Vĩ trạng thái có nhiều vi trạng thái nhất là cái ta quan sát thấy.

## Entropy Boltzmann
$$S = k_B \ln \Omega,$$
với $\Omega$ là số vi trạng thái. Nguyên lý II nhiệt động lực học (entropy của hệ cô lập không giảm) chỉ là phát biểu rằng hệ đi tới vĩ trạng thái **có xác suất cao hơn rất nhiều**.

Nhiệt độ định nghĩa qua entropy: $\dfrac{1}{T} = \dfrac{\partial S}{\partial E}$.

## Phân bố Boltzmann
Hệ nhỏ trao đổi năng lượng với bể nhiệt ở nhiệt độ $T$: xác suất ở trạng thái năng lượng $E_i$ là
$$p_i = \frac{e^{-E_i/k_B T}}{Z}, \qquad Z = \sum_i e^{-E_i/k_B T}.$$
$Z$ là **hàm tổng thống kê**; mọi đại lượng nhiệt động tính được từ nó, ví dụ năng lượng trung bình $\langle E \rangle = -\dfrac{\partial \ln Z}{\partial \beta}$ với $\beta = 1/k_BT$.

Ví dụ: khí quyển đẳng nhiệt có mật độ giảm theo độ cao $n(h) = n_0 e^{-mgh/k_BT}$ (công thức khí áp).

## Định lý phân bố đều năng lượng
Ở nhiệt độ đủ cao, mỗi bậc tự do bậc hai (như $\tfrac12 mv_x^2$ hay $\tfrac12 kx^2$) có năng lượng trung bình $\tfrac12 k_B T$.
- Khí đơn nguyên tử: 3 bậc tự do, $U = \tfrac32 nRT$, $C_V = \tfrac32 R$.
- Khí lưỡng nguyên tử: thêm 2 bậc quay, $C_V = \tfrac52 R$.
- Chất rắn: 6 bậc (động năng + thế năng), $C = 3R$ (định luật Dulong–Petit).

Ở nhiệt độ thấp các bậc tự do bị "đóng băng" do lượng tử hóa, dẫn tới vật lý lượng tử thống kê (Bose–Einstein, Fermi–Dirac).
''', [
 ('Công thức entropy Boltzmann là?', ['S = k_B Ω', 'S = k_B ln Ω', 'S = Ω/k_B', 'S = ln k_B'], 1, 'S = k_B ln Ω.'),
 ('Trong phân bố Boltzmann, xác suất trạng thái năng lượng E tỉ lệ với?', ['E', 'e^{−E/k_BT}', 'e^{E/k_BT}', '1/E'], 1, 'Trạng thái năng lượng cao ít xảy ra hơn.'),
 ('Theo định lý phân bố đều, mỗi bậc tự do bậc hai có năng lượng trung bình?', ['k_B T', '½ k_B T', '3/2 k_B T', '2 k_B T'], 1, '½ k_B T mỗi bậc.'),
 ('Nhiệt dung mol đẳng tích của khí đơn nguyên tử là?', ['½R', '3/2 R', '5/2 R', '3R'], 1, '3 bậc tự do tịnh tiến.'),
 ('Nguyên lý II nhiệt động lực học theo cách nhìn thống kê nói rằng?', ['Năng lượng bảo toàn', 'Hệ cô lập đi tới vĩ trạng thái có nhiều vi trạng thái hơn', 'Nhiệt độ luôn tăng', 'Entropy luôn bằng 0'], 1, 'Entropy không giảm.'),
])

P('p-olympiad-methods', 'theoretical', 3, 'Phương pháp giải bài Olympic Vật lý', 'Problem-solving methods for Physics Olympiads',
 'Phân tích thứ nguyên, xấp xỉ, đối xứng, các định luật bảo toàn, dao động nhỏ, hệ quy chiếu và kỹ năng thực nghiệm IPhO.',
 'Dimensional analysis, approximation, symmetry, conservation laws, small oscillations, reference frames and IPhO experimental skills.', r'''
## 1. Đọc kỹ và vẽ hình
Liệt kê đại lượng đã biết, cần tìm; vẽ hình với hệ trục rõ ràng. Nhiều lời giải sai do chọn sai chiều dương.

## 2. Phân tích thứ nguyên
Kiểm tra mọi kết quả trung gian. Đoán dạng đáp án trước khi tính: ví dụ tần số dao động của giọt nước dưới sức căng mặt ngoài $\sigma$ chỉ có thể là $\omega \sim \sqrt{\sigma/(\rho R^3)}$.

## 3. Định luật bảo toàn trước, phương trình chuyển động sau
Năng lượng, động lượng, mômen động lượng cho kết quả nhanh mà không cần biết chi tiết lực. Va chạm: bảo toàn động lượng; nếu đàn hồi thêm bảo toàn động năng; dùng **hệ quy chiếu khối tâm** cho gọn.

## 4. Dao động nhỏ
Với thế năng $U(x)$ có cực tiểu tại $x_0$: $\omega = \sqrt{\dfrac{U''(x_0)}{m}}$. Với hệ nhiều bậc tự do, viết động năng và thế năng dạng toàn phương rồi tìm **mode chuẩn**.

## 5. Xấp xỉ
$(1 + x)^n \approx 1 + nx$, $\sin x \approx x$, $\cos x \approx 1 - x^2/2$, $e^x \approx 1 + x$ khi $|x| \ll 1$. Nhận ra đại lượng nhỏ trong đề (chẳng hạn $h \ll R$) để rút gọn.

## 6. Đối xứng và trường hợp giới hạn
Dùng đối xứng để rút gọn (định luật Gauss, mạch điện đối xứng có các điểm cùng điện thế). Kiểm tra đáp án ở trường hợp giới hạn: khối lượng bằng 0, góc bằng 0, $R \to \infty$.

## 7. Hệ quy chiếu phi quán tính
Thêm lực quán tính $-m\vec a_0$, lực ly tâm $m\omega^2 r$ và lực Coriolis $-2m\vec\omega \times \vec v$ khi làm việc trong hệ quay.

## 8. Kỹ năng thực nghiệm (IPhO chiếm 40% điểm)
- Lập bảng số liệu có đơn vị và sai số.
- **Tuyến tính hóa**: biến đổi để đồ thị là đường thẳng (ví dụ vẽ $T^2$ theo $L$ cho con lắc), lấy hệ số góc bằng bình phương tối thiểu.
- Ước lượng sai số của hệ số góc, nêu nguồn sai số hệ thống.

## Tài liệu luyện thi
Đề IPhO, APhO các năm; "200 Puzzling Physics Problems"; "Physics Olympiad – Basic to Advanced Exercises"; bộ đề HSG Quốc gia Việt Nam.
''', [
 ('Tần số dao động nhỏ quanh cực tiểu thế năng là?', ["√(U'(x₀)/m)", "√(U''(x₀)/m)", "U''(x₀)/m", "√(m/U''(x₀))"], 1, 'Khai triển Taylor bậc hai.'),
 ('(1 + x)ⁿ ≈ ? khi |x| ≪ 1', ['1 + x', '1 + nx', 'n + x', '1 + xⁿ'], 1, 'Xấp xỉ bậc nhất.'),
 ('Để đo g bằng con lắc đơn, nên vẽ đồ thị nào để được đường thẳng?', ['T theo L', 'T² theo L', 'T theo L²', '1/T theo L'], 1, 'T² = (4π²/g) L.'),
 ('Trong hệ quy chiếu quay, lực nào phụ thuộc vận tốc của vật?', ['Lực ly tâm', 'Lực Coriolis', 'Trọng lực', 'Lực đàn hồi'], 1, '−2m ω × v.'),
 ('Phần thực nghiệm chiếm khoảng bao nhiêu điểm IPhO?', ['10%', '25%', '40%', '60%'], 2, 'Lý thuyết 30 điểm, thực nghiệm 20 điểm trên tổng 50.'),
])

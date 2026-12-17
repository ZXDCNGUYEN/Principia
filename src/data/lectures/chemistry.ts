import type { Lecture } from './types';

export const CHEMISTRY_LECTURES: Lecture[] = [
  {
    id: 'chem-atomic-structure',
    subject: 'chemistry',
    group: 'general',
    level: 1,
    title: { vi: 'Cấu tạo nguyên tử và bảng tuần hoàn', en: 'Atomic structure and the periodic table' },
    summary: {
      vi: 'Số lượng tử, cấu hình electron, quy tắc Klechkovski, Pauli, Hund và xu hướng biến đổi tính chất trong bảng tuần hoàn.',
      en: 'Quantum numbers, electron configurations, Aufbau, Pauli and Hund rules, and periodic trends.',
    },
    body: `## Bốn số lượng tử
- $n$ (chính): lớp, $n = 1, 2, 3, \\dots$
- $l$ (phụ): phân lớp, $0 \\le l \\le n-1$ ứng với s, p, d, f.
- $m_l$ (từ): $-l \\le m_l \\le l$, số orbital trong phân lớp là $2l+1$.
- $m_s$ (spin): $\\pm \\tfrac12$.

## Ba quy tắc điền electron
> **Nguyên lý vững bền (Klechkovski).** Electron điền vào orbital có $n + l$ nhỏ hơn trước; bằng nhau thì $n$ nhỏ hơn trước: 1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p 6s 4f 5d 6p…

> **Nguyên lý Pauli.** Mỗi orbital chứa tối đa 2 electron có spin ngược nhau.

> **Quy tắc Hund.** Trong một phân lớp, electron phân bố sao cho số electron độc thân là lớn nhất.

Ngoại lệ quan trọng: Cr là $[Ar]3d^5 4s^1$ và Cu là $[Ar]3d^{10} 4s^1$, vì phân lớp d bán bão hòa hoặc bão hòa bền hơn.

## Xu hướng trong bảng tuần hoàn
- Bán kính nguyên tử: giảm từ trái sang phải trong chu kì, tăng từ trên xuống trong nhóm.
- Năng lượng ion hóa $I_1$ và độ âm điện: tăng từ trái sang phải, giảm từ trên xuống.
- Bất thường: $I_1(\\text{N}) > I_1(\\text{O})$ vì N có phân lớp 2p bán bão hòa.

## Điện tích hạt nhân hiệu dụng (quy tắc Slater)
$Z_{\\text{eff}} = Z - \\sigma$. Với electron ns/np: electron cùng nhóm góp 0,35 (1s góp 0,30), lớp $n-1$ góp 0,85, các lớp sâu hơn góp 1,00.

Ví dụ với Na ($1s^2 2s^2 2p^6 3s^1$): $\\sigma = 8 \\cdot 0{,}85 + 2 \\cdot 1 = 8{,}8$, nên $Z_{\\text{eff}} = 2{,}2$.

## Nguồn đọc thêm
- Hóa học Đại cương (Nguyễn Đức Chung), chương 1–2.
- LibreTexts Chemistry, mục *Atomic Structure*.`,
  },
  {
    id: 'chem-bonding-vsepr',
    subject: 'chemistry',
    group: 'general',
    level: 2,
    title: { vi: 'Liên kết hóa học và mô hình VSEPR', en: 'Chemical bonding and VSEPR' },
    summary: {
      vi: 'Liên kết ion, cộng hóa trị, công thức Lewis, điện tích hình thức, VSEPR, lai hóa và phân cực phân tử.',
      en: 'Ionic and covalent bonds, Lewis structures, formal charge, VSEPR, hybridisation and polarity.',
    },
    body: `## Công thức Lewis và điện tích hình thức
> **Điện tích hình thức** của một nguyên tử: $FC = V - N - \\dfrac{B}{2}$, với $V$ là số electron hóa trị, $N$ số electron không liên kết, $B$ số electron liên kết.

Cấu trúc Lewis hợp lý nhất có tổng $|FC|$ nhỏ nhất, và điện tích âm nằm trên nguyên tử âm điện hơn.

## Mô hình VSEPR
Đặt phân tử dạng $\\mathrm{AX_mE_n}$, với $m$ nguyên tử liên kết và $n$ cặp electron tự do quanh A.

| $m + n$ | Lai hóa | Ví dụ | Hình học |
|---|---|---|---|
| 2 | sp | $\\mathrm{CO_2}$ ($\\mathrm{AX_2}$) | thẳng, 180° |
| 3 | sp² | $\\mathrm{BF_3}$ ($\\mathrm{AX_3}$), $\\mathrm{SO_2}$ ($\\mathrm{AX_2E}$) | tam giác phẳng, gấp khúc |
| 4 | sp³ | $\\mathrm{CH_4}$, $\\mathrm{NH_3}$, $\\mathrm{H_2O}$ | tứ diện, chóp tam giác, gấp khúc |
| 5 | sp³d | $\\mathrm{PCl_5}$, $\\mathrm{SF_4}$, $\\mathrm{ClF_3}$, $\\mathrm{XeF_2}$ | lưỡng chóp tam giác, bập bênh, chữ T, thẳng |
| 6 | sp³d² | $\\mathrm{SF_6}$, $\\mathrm{BrF_5}$, $\\mathrm{XeF_4}$ | bát diện, chóp vuông, vuông phẳng |

Cặp electron tự do đẩy mạnh hơn cặp liên kết, nên góc HNH trong $\\mathrm{NH_3}$ là 107° và góc HOH trong $\\mathrm{H_2O}$ là 104,5°, nhỏ hơn 109,5°.

## Phân cực
Phân tử phân cực khi tổng vectơ mô men lưỡng cực khác 0: $\\mathrm{H_2O}$ và $\\mathrm{NH_3}$ phân cực; $\\mathrm{CO_2}$, $\\mathrm{BF_3}$, $\\mathrm{CCl_4}$ không phân cực.

## Thuyết MO cho phân tử hai nguyên tử chu kì 2
Bậc liên kết $= \\dfrac{N_{\\text{liên kết}} - N_{\\text{phản liên kết}}}{2}$. Ví dụ $\\mathrm{O_2}$ có bậc 2 và 2 electron độc thân trên $\\pi^*$, nên thuận từ.`,
  },
  {
    id: 'chem-thermodynamics',
    subject: 'chemistry',
    group: 'physical',
    level: 2,
    title: { vi: 'Nhiệt động hóa học', en: 'Chemical thermodynamics' },
    summary: {
      vi: 'Enthalpy, định luật Hess, entropy, năng lượng tự do Gibbs và mối liên hệ với hằng số cân bằng.',
      en: 'Enthalpy, Hess’s law, entropy, Gibbs free energy and its link to the equilibrium constant.',
    },
    body: `## Enthalpy và định luật Hess
> **Định luật Hess.** Biến thiên enthalpy của phản ứng chỉ phụ thuộc trạng thái đầu và cuối, không phụ thuộc đường đi.

- Từ enthalpy tạo thành: $\\Delta_r H^\\circ = \\sum \\nu \\Delta_f H^\\circ(\\text{sản phẩm}) - \\sum \\nu \\Delta_f H^\\circ(\\text{chất đầu})$.
- Từ năng lượng liên kết: $\\Delta_r H \\approx \\sum E(\\text{liên kết bị phá}) - \\sum E(\\text{liên kết tạo thành})$.

## Entropy và năng lượng tự do Gibbs
$$\\Delta G = \\Delta H - T\\Delta S$$
- $\\Delta G < 0$: phản ứng tự diễn biến ở điều kiện đang xét.
- Nhiệt độ đảo chiều: $T = \\dfrac{\\Delta H}{\\Delta S}$ (khi $\\Delta H$ và $\\Delta S$ cùng dấu).

## Liên hệ với cân bằng
$$\\Delta G^\\circ = -RT\\ln K, \\qquad \\Delta G = \\Delta G^\\circ + RT\\ln Q$$

Phương trình van ’t Hoff: $\\ln\\dfrac{K_2}{K_1} = -\\dfrac{\\Delta H^\\circ}{R}\\left(\\dfrac{1}{T_2} - \\dfrac{1}{T_1}\\right)$.

## Ví dụ
Với $\\Delta H^\\circ = -92$ kJ/mol và $\\Delta S^\\circ = -199$ J/(mol·K) (tổng hợp $\\mathrm{NH_3}$), ở 298 K: $\\Delta G^\\circ = -92 + 298 \\cdot 0{,}199 \\approx -32{,}7$ kJ/mol, nên $K \\approx e^{32700/(8{,}314 \\cdot 298)} \\approx 5{,}4 \\cdot 10^5$.`,
  },
  {
    id: 'chem-kinetics',
    subject: 'chemistry',
    group: 'physical',
    level: 2,
    title: { vi: 'Động học phản ứng', en: 'Reaction kinetics' },
    summary: {
      vi: 'Định luật tốc độ, bậc phản ứng, chu kì bán hủy, phương trình Arrhenius và cơ chế phản ứng.',
      en: 'Rate laws, reaction order, half-life, the Arrhenius equation and reaction mechanisms.',
    },
    body: `## Định luật tốc độ
Với $aA + bB \\to$ sản phẩm: $v = k[A]^x[B]^y$, bậc riêng $x, y$ xác định bằng **thực nghiệm**, không lấy từ hệ số phương trình.

## Phương trình động học tích phân
| Bậc | Dạng tích phân | Chu kì bán hủy |
|---|---|---|
| 0 | $[A] = [A]_0 - kt$ | $t_{1/2} = \\dfrac{[A]_0}{2k}$ |
| 1 | $\\ln[A] = \\ln[A]_0 - kt$ | $t_{1/2} = \\dfrac{\\ln 2}{k}$ |
| 2 | $\\dfrac{1}{[A]} = \\dfrac{1}{[A]_0} + kt$ | $t_{1/2} = \\dfrac{1}{k[A]_0}$ |

Phân rã phóng xạ là bậc 1: chu kì bán hủy không phụ thuộc lượng chất ban đầu.

## Phương trình Arrhenius
$$k = A e^{-E_a/RT}, \\qquad \\ln\\frac{k_2}{k_1} = \\frac{E_a}{R}\\left(\\frac{1}{T_1} - \\frac{1}{T_2}\\right)$$

Quy tắc Van’t Hoff gần đúng: tăng 10 °C thì tốc độ tăng 2–4 lần.

## Cơ chế phản ứng
> **Gần đúng nồng độ dừng.** Với chất trung gian hoạt động I, coi $\\dfrac{d[I]}{dt} \\approx 0$ để rút ra định luật tốc độ.

> **Giai đoạn chậm quyết định tốc độ.** Tốc độ chung bằng tốc độ của giai đoạn chậm nhất; các cân bằng nhanh trước đó cho phép biểu diễn nồng độ trung gian qua chất đầu.

Xúc tác làm giảm $E_a$ nhưng không làm thay đổi $\\Delta G$ hay hằng số cân bằng.`,
  },
  {
    id: 'chem-equilibrium-acid-base',
    subject: 'chemistry',
    group: 'physical',
    level: 2,
    title: { vi: 'Cân bằng, acid–base và pH', en: 'Equilibrium, acids, bases and pH' },
    summary: {
      vi: 'Hằng số cân bằng, nguyên lý Le Chatelier, thuyết Brønsted, tính pH acid yếu, dung dịch đệm và chuẩn độ.',
      en: 'Equilibrium constants, Le Chatelier, Brønsted theory, weak-acid pH, buffers and titrations.',
    },
    body: `## Hằng số cân bằng
Với $aA + bB \\rightleftharpoons cC + dD$: $K_c = \\dfrac{[C]^c[D]^d}{[A]^a[B]^b}$, và $K_p = K_c(RT)^{\\Delta n}$.

> **Nguyên lý Le Chatelier.** Khi một yếu tố bên ngoài thay đổi, cân bằng chuyển dịch theo chiều làm giảm tác động đó.

## Acid–base theo Brønsted
- Acid cho proton, base nhận proton; cặp liên hợp có $K_a \\cdot K_b = K_w = 10^{-14}$ ở 25 °C.
- $\\text{pH} = -\\lg[H^+]$, $\\text{pH} + \\text{pOH} = 14$.

## Tính pH
- Acid mạnh nồng độ $C$: $\\text{pH} = -\\lg C$ (khi $C \\gg 10^{-7}$).
- Acid yếu: $[H^+] \\approx \\sqrt{K_a C}$ khi $\\alpha$ nhỏ, tức $\\text{pH} = \\tfrac12(\\text{p}K_a - \\lg C)$.
- Muối của acid yếu và base mạnh: tính như base yếu với $K_b = K_w / K_a$.

## Dung dịch đệm
> **Phương trình Henderson–Hasselbalch.** $\\text{pH} = \\text{p}K_a + \\lg\\dfrac{[A^-]}{[HA]}$.

Đệm hiệu quả nhất trong khoảng $\\text{p}K_a \\pm 1$.

## Chuẩn độ
- Tại nửa điểm tương đương khi chuẩn độ acid yếu: $\\text{pH} = \\text{p}K_a$.
- Tại điểm tương đương: dung dịch chỉ còn muối, pH > 7 với acid yếu – base mạnh.

## Độ tan và tích số tan
Với $\\mathrm{M_xA_y}$: $K_{sp} = [M]^x[A]^y$. Hiệu ứng ion chung làm giảm độ tan.`,
  },
  {
    id: 'chem-electrochemistry',
    subject: 'chemistry',
    group: 'physical',
    level: 3,
    title: { vi: 'Điện hóa học', en: 'Electrochemistry' },
    summary: {
      vi: 'Thế điện cực, pin điện hóa, phương trình Nernst, liên hệ ΔG–E và định luật Faraday cho điện phân.',
      en: 'Electrode potentials, galvanic cells, the Nernst equation, the ΔG–E link and Faraday’s laws.',
    },
    body: `## Pin điện hóa
- Anode: xảy ra quá trình oxi hóa; cathode: xảy ra quá trình khử.
- Sức điện động chuẩn: $E^\\circ_{\\text{pin}} = E^\\circ_{\\text{cathode}} - E^\\circ_{\\text{anode}}$.

$$\\Delta G^\\circ = -nFE^\\circ, \\qquad E^\\circ = \\frac{RT}{nF}\\ln K$$

## Phương trình Nernst
$$E = E^\\circ - \\frac{RT}{nF}\\ln Q = E^\\circ - \\frac{0{,}0592}{n}\\lg Q \\quad (25\\,^\\circ\\text{C})$$

Ví dụ: pin Daniell $Zn|Zn^{2+}||Cu^{2+}|Cu$ có $E^\\circ = 0{,}34 - (-0{,}76) = 1{,}10$ V.

## Tổ hợp thế điện cực
Thế chuẩn **không** cộng trực tiếp. Phải cộng $\\Delta G$: $n_3E_3 = n_1E_1 + n_2E_2$.

Ví dụ: $Fe^{3+}/Fe^{2+}$ ($0{,}77$ V, $n=1$) và $Fe^{2+}/Fe$ ($-0{,}44$ V, $n=2$) cho $E^\\circ(Fe^{3+}/Fe) = \\dfrac{0{,}77 - 0{,}88}{3} \\approx -0{,}037$ V.

## Điện phân
> **Định luật Faraday.** $m = \\dfrac{A\\,I\\,t}{nF}$, với $F = 96485$ C/mol.

Thứ tự điện phân ở cathode: ion có thế khử lớn hơn bị khử trước (Ag⁺, Cu²⁺ trước H₂O); ở anode: ion halogenua (trừ F⁻) bị oxi hóa trước H₂O.`,
  },
  {
    id: 'chem-organic-mechanisms',
    subject: 'chemistry',
    group: 'organic',
    level: 3,
    title: { vi: 'Cơ chế phản ứng hữu cơ', en: 'Organic reaction mechanisms' },
    summary: {
      vi: 'Hiệu ứng electron, carbocation, SN1/SN2, E1/E2, cộng electrophin vào anken, thế electrophin vòng thơm.',
      en: 'Electronic effects, carbocations, SN1/SN2, E1/E2, electrophilic addition and aromatic substitution.',
    },
    body: `## Hiệu ứng electron
- Hiệu ứng cảm ứng $-I$ (halogen, $-NO_2$) và $+I$ (nhóm alkyl).
- Hiệu ứng liên hợp $+M$ ($-OH$, $-NH_2$) và $-M$ ($-NO_2$, $-CHO$, $-COOH$).
- Độ bền carbocation: bậc 3 > bậc 2 > bậc 1 > methyl; carbocation allyl và benzyl được bền hóa bởi liên hợp.

## Thế nucleophin
| | SN1 | SN2 |
|---|---|---|
| Định luật tốc độ | $v = k[RX]$ | $v = k[RX][Nu^-]$ |
| Cơ chế | qua carbocation, 2 giai đoạn | một giai đoạn, trạng thái chuyển tiếp |
| Lập thể | racemic hóa | nghịch đảo cấu hình (Walden) |
| Ưu tiên | dẫn xuất bậc 3, dung môi phân cực protic | dẫn xuất bậc 1, dung môi phân cực aprotic |

## Tách loại
- E2: base mạnh, H và nhóm rời phải **anti-periplanar**.
- E1: qua carbocation, cạnh tranh với SN1.
> **Quy tắc Zaitsev.** Sản phẩm chính là anken nhiều nhóm thế hơn (trừ khi dùng base cồng kềnh như t-BuOK, cho sản phẩm Hofmann).

## Cộng electrophin vào anken
> **Quy tắc Markovnikov.** H cộng vào C có nhiều H hơn, vì tạo carbocation bền hơn. Có peroxide thì HBr cộng ngược Markovnikov (cơ chế gốc).

## Thế electrophin vòng thơm
- Nhóm hoạt hóa ($-OH$, $-NH_2$, $-CH_3$) định hướng ortho/para.
- Nhóm phản hoạt hóa ($-NO_2$, $-COOH$, $-CN$) định hướng meta.
- Halogen phản hoạt hóa nhưng định hướng ortho/para.`,
  },
];

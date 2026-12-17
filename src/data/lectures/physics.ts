import type { Lecture } from './types';

export const PHYSICS_LECTURES: Lecture[] = [
  {
    id: 'newton-mechanics',
    subject: 'physics',
    group: 'classical',
    level: 1,
    title: { vi: 'Cơ học Newton: ba định luật', en: 'Newtonian mechanics: the three laws' },
    summary: {
      vi: 'Ba định luật Newton, các lực thường gặp, cách vẽ giản đồ lực và giải bài mặt phẳng nghiêng.',
      en: 'Newton’s three laws, common forces, free-body diagrams and inclined planes.',
    },
    body: `## Ba định luật Newton
> **Định luật I (quán tính).** Nếu hợp lực bằng 0, vật đứng yên tiếp tục đứng yên, vật chuyển động tiếp tục chuyển động thẳng đều.

> **Định luật II.** $\\vec F_{hl} = m\\vec a$, hay tổng quát $\\vec F = \\dfrac{d\\vec p}{dt}$.

> **Định luật III.** Khi A tác dụng lên B một lực, B tác dụng lên A một lực cùng độ lớn, ngược chiều.

## Các lực thường gặp
- Trọng lực $P = mg$, với $g \\approx 9{,}8\\ \\text{m/s}^2$.
- Lực ma sát trượt $F_{ms} = \\mu N$.
- Lực đàn hồi lò xo $F = -k\\Delta x$ (định luật Hooke).
- Lực hướng tâm $F_{ht} = \\dfrac{mv^2}{r} = m\\omega^2 r$.

## Quy trình giải bài
1. Chọn vật, vẽ **mọi lực** tác dụng lên vật.
2. Chọn hệ trục, thường có một trục theo hướng chuyển động.
3. Chiếu $\\sum \\vec F = m\\vec a$ lên từng trục.

## Ví dụ: mặt phẳng nghiêng
Vật trượt xuống mặt phẳng nghiêng góc $\\alpha$, hệ số ma sát $\\mu$:
$$a = g(\\sin\\alpha - \\mu\\cos\\alpha)$$
Vật chỉ trượt khi $\\tan\\alpha > \\mu$.`,
  },
  {
    id: 'energy-momentum',
    subject: 'physics',
    group: 'classical',
    level: 1,
    title: { vi: 'Năng lượng, động lượng và các định luật bảo toàn', en: 'Energy, momentum and conservation laws' },
    summary: {
      vi: 'Công, động năng, thế năng, bảo toàn cơ năng, động lượng, va chạm đàn hồi và mềm.',
      en: 'Work, kinetic and potential energy, conservation of energy and momentum, collisions.',
    },
    body: `## Công và năng lượng
- Công: $A = Fs\\cos\\alpha$. Công suất $P = \\dfrac{A}{t} = Fv$.
- Động năng $W_\\text{đ} = \\dfrac{1}{2}mv^2$, thế năng trọng trường $W_t = mgh$, thế năng đàn hồi $\\dfrac{1}{2}kx^2$.

> **Định lý động năng.** Tổng công của các lực tác dụng lên vật bằng độ biến thiên động năng: $A = \\Delta W_\\text{đ}$.

> **Bảo toàn cơ năng.** Khi chỉ có lực thế (trọng lực, lực đàn hồi) sinh công: $W_\\text{đ} + W_t = \\text{hằng số}$.

**Ví dụ.** Thả rơi từ độ cao $h$: $v = \\sqrt{2gh}$.

## Động lượng
$\\vec p = m\\vec v$. Xung lượng của lực: $\\vec F\\Delta t = \\Delta\\vec p$.

> **Bảo toàn động lượng.** Hệ kín (tổng ngoại lực bằng 0) thì tổng động lượng không đổi.

## Va chạm
- **Mềm** (dính vào nhau): $v' = \\dfrac{m_1v_1 + m_2v_2}{m_1 + m_2}$, động năng giảm.
- **Đàn hồi**: bảo toàn cả động lượng và động năng. Hai vật cùng khối lượng va chạm đàn hồi xuyên tâm thì **trao đổi vận tốc**.`,
  },
  {
    id: 'oscillations-waves',
    subject: 'physics',
    group: 'classical',
    level: 2,
    title: { vi: 'Dao động và sóng', en: 'Oscillations and waves' },
    summary: {
      vi: 'Dao động điều hoà, con lắc lò xo, con lắc đơn, phương trình sóng, giao thoa và sóng dừng.',
      en: 'Simple harmonic motion, springs and pendulums, wave equation, interference and standing waves.',
    },
    body: `## Dao động điều hoà
$$x = A\\cos(\\omega t + \\varphi), \\qquad \\ddot x + \\omega^2 x = 0$$
- Vận tốc $v = -A\\omega\\sin(\\omega t + \\varphi)$, gia tốc $a = -\\omega^2 x$.
- Hệ thức độc lập: $A^2 = x^2 + \\dfrac{v^2}{\\omega^2}$.

## Con lắc
- Lò xo: $\\omega = \\sqrt{\\dfrac{k}{m}}$, $T = 2\\pi\\sqrt{\\dfrac{m}{k}}$.
- Con lắc đơn (góc nhỏ): $T = 2\\pi\\sqrt{\\dfrac{\\ell}{g}}$, không phụ thuộc khối lượng.
- Cơ năng: $W = \\dfrac{1}{2}kA^2 = \\dfrac{1}{2}m\\omega^2A^2$.

## Sóng cơ
$$u(x, t) = A\\cos\\left(\\omega t - \\frac{2\\pi x}{\\lambda}\\right), \\qquad v = \\lambda f$$
> **Phương trình sóng.** $\\dfrac{\\partial^2 u}{\\partial t^2} = v^2\\dfrac{\\partial^2 u}{\\partial x^2}$

## Giao thoa và sóng dừng
- Hai nguồn cùng pha: cực đại khi $d_2 - d_1 = k\\lambda$, cực tiểu khi $d_2 - d_1 = \\left(k + \\tfrac{1}{2}\\right)\\lambda$.
- Sóng dừng trên dây hai đầu cố định: $\\ell = k\\dfrac{\\lambda}{2}$.`,
  },
  {
    id: 'electromagnetism',
    subject: 'physics',
    group: 'classical',
    level: 2,
    title: { vi: 'Điện từ học: Coulomb đến Maxwell', en: 'Electromagnetism: from Coulomb to Maxwell' },
    summary: {
      vi: 'Định luật Coulomb, điện trường, định luật Ohm, lực Lorentz, cảm ứng điện từ, phương trình Maxwell.',
      en: 'Coulomb’s law, electric fields, Ohm’s law, Lorentz force, induction and Maxwell’s equations.',
    },
    body: `## Tĩnh điện
> **Định luật Coulomb.** $F = k\\dfrac{|q_1q_2|}{r^2}$, với $k = 9\\cdot 10^9\\ \\text{N·m}^2/\\text{C}^2$.

Điện trường $\\vec E = \\dfrac{\\vec F}{q}$; điện thế $V$ thoả $\\vec E = -\\nabla V$.

## Dòng điện
- Định luật Ohm: $U = IR$. Công suất $P = UI = I^2R$.
- Mắc nối tiếp: $R = R_1 + R_2$. Song song: $\\dfrac{1}{R} = \\dfrac{1}{R_1} + \\dfrac{1}{R_2}$.

## Từ trường
> **Lực Lorentz.** $\\vec F = q(\\vec E + \\vec v \\times \\vec B)$

Hạt mang điện bay vuông góc từ trường đều chuyển động tròn với bán kính $r = \\dfrac{mv}{|q|B}$.

## Cảm ứng điện từ
> **Định luật Faraday.** $e = -\\dfrac{d\\Phi}{dt}$, dấu trừ thể hiện định luật Lenz: dòng cảm ứng chống lại nguyên nhân sinh ra nó.

## Bốn phương trình Maxwell
$$\\nabla\\cdot\\vec E = \\frac{\\rho}{\\varepsilon_0}, \\qquad \\nabla\\cdot\\vec B = 0$$
$$\\nabla\\times\\vec E = -\\frac{\\partial\\vec B}{\\partial t}, \\qquad \\nabla\\times\\vec B = \\mu_0\\vec J + \\mu_0\\varepsilon_0\\frac{\\partial \\vec E}{\\partial t}$$
Từ đó suy ra sóng điện từ truyền với tốc độ $c = \\dfrac{1}{\\sqrt{\\mu_0\\varepsilon_0}} \\approx 3\\cdot10^8\\ \\text{m/s}$: ánh sáng là sóng điện từ.`,
  },
  {
    id: 'thermodynamics',
    subject: 'physics',
    group: 'classical',
    level: 2,
    title: { vi: 'Nhiệt động lực học', en: 'Thermodynamics' },
    summary: {
      vi: 'Phương trình trạng thái khí lý tưởng, nguyên lý I và II, entropy, hiệu suất Carnot.',
      en: 'Ideal gas law, first and second laws, entropy, Carnot efficiency.',
    },
    body: `## Khí lý tưởng
$$pV = nRT, \\qquad R = 8{,}31\\ \\text{J/(mol·K)}$$
Động năng trung bình của phân tử: $\\overline{W_\\text{đ}} = \\dfrac{3}{2}k_BT$.

## Nguyên lý I
> $\\Delta U = Q + A$: độ biến thiên nội năng bằng nhiệt lượng nhận vào cộng công nhận vào.

Quá trình đẳng nhiệt: $\\Delta U = 0$. Đẳng tích: $A = 0$. Đoạn nhiệt: $Q = 0$.

## Nguyên lý II
> Nhiệt không thể tự truyền từ vật lạnh sang vật nóng hơn. Không có động cơ nhiệt nào biến toàn bộ nhiệt thành công.

## Entropy
$dS = \\dfrac{\\delta Q}{T}$ cho quá trình thuận nghịch. Với hệ cô lập, $\\Delta S \\ge 0$. Theo Boltzmann, $S = k_B\\ln\\Omega$, với $\\Omega$ là số vi trạng thái.

## Hiệu suất Carnot
$$\\eta_{max} = 1 - \\frac{T_2}{T_1}$$
Ví dụ: nguồn nóng $600\\ \\text{K}$, nguồn lạnh $300\\ \\text{K}$ thì hiệu suất tối đa là $50\\%$.`,
  },
  {
    id: 'lagrangian',
    subject: 'physics',
    group: 'theoretical',
    level: 3,
    title: { vi: 'Cơ học Lagrange và Hamilton', en: 'Lagrangian and Hamiltonian mechanics' },
    summary: {
      vi: 'Nguyên lý tác dụng tối thiểu, phương trình Euler–Lagrange, Hamiltonian, định lý Noether.',
      en: 'Principle of least action, Euler–Lagrange equations, Hamiltonians, Noether’s theorem.',
    },
    body: `## Nguyên lý tác dụng tối thiểu
Thay vì lực, ta mô tả hệ bằng **Lagrangian** $L = T - V$ (động năng trừ thế năng). Tác dụng
$$S = \\int_{t_1}^{t_2} L(q, \\dot q, t)\\,dt$$
> **Nguyên lý Hamilton.** Quỹ đạo thực của hệ làm cho $S$ dừng: $\\delta S = 0$.

## Phương trình Euler–Lagrange
$$\\frac{d}{dt}\\frac{\\partial L}{\\partial \\dot q} - \\frac{\\partial L}{\\partial q} = 0$$
**Ví dụ: con lắc đơn.** $q = \\theta$, $L = \\dfrac{1}{2}m\\ell^2\\dot\\theta^2 + mg\\ell\\cos\\theta$, suy ra $\\ddot\\theta + \\dfrac{g}{\\ell}\\sin\\theta = 0$, không cần phân tích lực căng dây.

## Cơ học Hamilton
Xung lượng suy rộng $p = \\dfrac{\\partial L}{\\partial \\dot q}$, Hamiltonian $H = p\\dot q - L$ (thường bằng tổng năng lượng $T + V$).
$$\\dot q = \\frac{\\partial H}{\\partial p}, \\qquad \\dot p = -\\frac{\\partial H}{\\partial q}$$
Đây là ngôn ngữ mà cơ học lượng tử kế thừa.

## Định lý Noether
> Mỗi đối xứng liên tục của hệ tương ứng một đại lượng bảo toàn.
- Đối xứng theo thời gian → bảo toàn năng lượng.
- Đối xứng tịnh tiến → bảo toàn động lượng.
- Đối xứng quay → bảo toàn mômen động lượng.`,
  },
  {
    id: 'relativity',
    subject: 'physics',
    group: 'theoretical',
    level: 3,
    title: { vi: 'Thuyết tương đối hẹp và rộng', en: 'Special and general relativity' },
    summary: {
      vi: 'Hai tiên đề Einstein, phép biến đổi Lorentz, giãn thời gian, co độ dài, E = mc², nguyên lý tương đương.',
      en: 'Einstein’s postulates, Lorentz transformation, time dilation, length contraction, E = mc², equivalence principle.',
    },
    body: `## Hai tiên đề của thuyết tương đối hẹp
> 1. Các định luật vật lý như nhau trong mọi hệ quy chiếu quán tính.
> 2. Tốc độ ánh sáng trong chân không bằng $c$ trong mọi hệ quán tính.

## Phép biến đổi Lorentz
Với $\\gamma = \\dfrac{1}{\\sqrt{1 - v^2/c^2}}$:
$$x' = \\gamma(x - vt), \\qquad t' = \\gamma\\left(t - \\frac{vx}{c^2}\\right)$$

## Hệ quả
- **Giãn thời gian:** $\\Delta t = \\gamma\\,\\Delta t_0$. Đồng hồ chuyển động chạy chậm.
- **Co độ dài:** $\\ell = \\dfrac{\\ell_0}{\\gamma}$ theo phương chuyển động.
- **Năng lượng:** $E = \\gamma mc^2$, khi đứng yên $E_0 = mc^2$; và $E^2 = (pc)^2 + (mc^2)^2$.

**Ví dụ.** Hạt muon sống $2{,}2\\ \\mu\\text{s}$ khi đứng yên; bay với $v = 0{,}995c$ thì $\\gamma \\approx 10$, sống khoảng $22\\ \\mu\\text{s}$ trong hệ Trái Đất, đủ để tới mặt đất.

## Thuyết tương đối rộng
> **Nguyên lý tương đương.** Trong một vùng nhỏ, không thể phân biệt trường hấp dẫn với hệ quy chiếu có gia tốc.

Hấp dẫn là **độ cong của không-thời gian**, mô tả bởi phương trình Einstein
$$G_{\\mu\\nu} + \\Lambda g_{\\mu\\nu} = \\frac{8\\pi G}{c^4}T_{\\mu\\nu}$$
Dự đoán: ánh sáng bị bẻ cong gần Mặt Trời, thời gian chạy chậm gần vật nặng (GPS phải hiệu chỉnh), sóng hấp dẫn, lỗ đen.`,
  },
  {
    id: 'quantum-foundations',
    subject: 'physics',
    group: 'quantum',
    level: 2,
    title: { vi: 'Khởi nguồn lượng tử: photon, de Broglie, bất định', en: 'Quantum origins: photons, de Broglie, uncertainty' },
    summary: {
      vi: 'Lượng tử năng lượng Planck, hiệu ứng quang điện, lưỡng tính sóng hạt, nguyên lý bất định Heisenberg.',
      en: 'Planck’s quanta, the photoelectric effect, wave-particle duality, Heisenberg uncertainty.',
    },
    body: `## Lượng tử năng lượng
> **Planck (1900).** Năng lượng bức xạ tần số $f$ chỉ trao đổi theo từng phần $E = hf$, với $h = 6{,}626\\cdot10^{-34}\\ \\text{J·s}$.

## Hiệu ứng quang điện
Einstein (1905): ánh sáng gồm các **photon** năng lượng $hf$.
$$hf = A + \\frac{1}{2}mv_{max}^2$$
Chỉ có electron bật ra khi $f \\ge f_0 = \\dfrac{A}{h}$, dù ánh sáng mạnh đến đâu. Đây là bằng chứng ánh sáng có tính hạt.

## Lưỡng tính sóng hạt
> **de Broglie.** Mọi hạt có động lượng $p$ đều gắn với sóng bước sóng $\\lambda = \\dfrac{h}{p}$.

Thí nghiệm hai khe với electron cho vân giao thoa, kể cả khi bắn từng electron một.

## Nguyên lý bất định Heisenberg
$$\\Delta x\\,\\Delta p \\ge \\frac{\\hbar}{2}, \\qquad \\hbar = \\frac{h}{2\\pi}$$
Không thể đồng thời biết chính xác vị trí và động lượng. Đây là tính chất của tự nhiên, không phải do dụng cụ đo kém.

## Mẫu nguyên tử Bohr
Năng lượng electron trong nguyên tử hiđrô bị lượng tử hoá: $E_n = -\\dfrac{13{,}6\\ \\text{eV}}{n^2}$. Chuyển từ mức $m$ xuống $n$ phát ra photon $hf = E_m - E_n$, giải thích các vạch quang phổ.`,
  },
  {
    id: 'schrodinger',
    subject: 'physics',
    group: 'quantum',
    level: 3,
    title: { vi: 'Phương trình Schrödinger và hàm sóng', en: 'The Schrödinger equation and wavefunctions' },
    summary: {
      vi: 'Hàm sóng, xác suất Born, phương trình Schrödinger, hạt trong hộp, hiệu ứng đường hầm, chồng chập và rối lượng tử.',
      en: 'Wavefunctions, Born rule, Schrödinger equation, particle in a box, tunnelling, superposition and entanglement.',
    },
    body: `## Hàm sóng và quy tắc Born
Trạng thái của hạt mô tả bởi hàm sóng phức $\\psi(x, t)$.
> **Quy tắc Born.** Xác suất tìm thấy hạt trong $[x, x + dx]$ là $|\\psi(x,t)|^2dx$, với $\\int |\\psi|^2 dx = 1$.

## Phương trình Schrödinger
$$i\\hbar\\frac{\\partial\\psi}{\\partial t} = -\\frac{\\hbar^2}{2m}\\frac{\\partial^2\\psi}{\\partial x^2} + V(x)\\psi$$
Với trạng thái dừng $\\psi = \\varphi(x)e^{-iEt/\\hbar}$: $\\hat H\\varphi = E\\varphi$, một bài toán trị riêng.

## Hạt trong hộp thế vô hạn
Hộp độ rộng $L$, $\\varphi(0) = \\varphi(L) = 0$:
$$\\varphi_n(x) = \\sqrt{\\frac{2}{L}}\\sin\\frac{n\\pi x}{L}, \\qquad E_n = \\frac{n^2\\pi^2\\hbar^2}{2mL^2}$$
Năng lượng **rời rạc** và mức thấp nhất khác 0, phù hợp nguyên lý bất định.

## Hiệu ứng đường hầm
Hạt có năng lượng nhỏ hơn rào thế vẫn có xác suất xuyên qua, giảm theo hàm mũ với bề dày rào. Ứng dụng: phân rã alpha, kính hiển vi quét xuyên hầm, linh kiện bán dẫn.

## Chồng chập, đo lường và rối lượng tử
- Một qubit có thể ở trạng thái $\\alpha|0\\rangle + \\beta|1\\rangle$, với $|\\alpha|^2 + |\\beta|^2 = 1$.
- Phép đo cho kết quả $0$ với xác suất $|\\alpha|^2$ và làm trạng thái "sụp đổ".
- Trạng thái rối $\\dfrac{|00\\rangle + |11\\rangle}{\\sqrt 2}$: đo một hạt biết ngay kết quả của hạt kia. Đây là nền tảng của máy tính và mật mã lượng tử.`,
  },
];

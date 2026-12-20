from lib import lec

def H(id, group, level, vi, en, svi, sen, body, quiz):
    lec('chemistry', id, group, level, vi, en, svi, sen, body, quiz)

H('ch-matter-mole', 'general', 1, 'Chất, nguyên tử, phân tử và mol', 'Matter, atoms, molecules and the mole',
 'Chất tinh khiết và hỗn hợp, nguyên tố, nguyên tử khối, phân tử khối, khái niệm mol và các công thức chuyển đổi.',
 'Pure substances and mixtures, elements, atomic and molecular mass, the mole and conversion formulas.', r'''
## Chất và hỗn hợp
- **Chất tinh khiết**: có tính chất xác định (nhiệt độ sôi, nóng chảy cố định). Gồm **đơn chất** (một nguyên tố: O₂, Fe) và **hợp chất** (nhiều nguyên tố: H₂O, NaCl).
- **Hỗn hợp**: trộn nhiều chất, tách được bằng phương pháp vật lý (lọc, chưng cất, chiết, kết tinh).

## Nguyên tử và phân tử
Nguyên tử gồm hạt nhân (proton mang điện dương, neutron không mang điện) và lớp vỏ electron mang điện âm. Nguyên tử trung hòa điện: số proton = số electron.
**Nguyên tử khối** đo bằng đơn vị cacbon (u), $1\,\text{u} = \tfrac1{12}$ khối lượng nguyên tử $^{12}$C. Phân tử khối bằng tổng nguyên tử khối: $M_{H_2O} = 2 \cdot 1 + 16 = 18$.

## Mol
> **1 mol** là lượng chất chứa $N_A = 6{,}022 \cdot 10^{23}$ hạt (nguyên tử, phân tử, ion). Khối lượng mol $M$ (g/mol) có giá trị bằng phân tử khối.

| Đại lượng | Công thức |
| Số mol từ khối lượng | $n = \dfrac{m}{M}$ |
| Số hạt | $N = n \cdot N_A$ |
| Thể tích khí (đktc: 0°C, 1 atm) | $V = 22{,}4\, n$ (lít) |
| Thể tích khí (25°C, 1 bar) | $V = 24{,}79\, n$ (lít) |
| Tỉ khối khí A so với B | $d_{A/B} = \dfrac{M_A}{M_B}$ |

## Ví dụ
$8\,\text{g}$ khí O₂: $n = 8/32 = 0{,}25$ mol, chứa $0{,}25 \cdot 6{,}022 \cdot 10^{23} \approx 1{,}5 \cdot 10^{23}$ phân tử, chiếm $5{,}6$ lít ở đktc.

## Công thức hóa học và phần trăm khối lượng
Trong hợp chất $A_xB_y$: $\%A = \dfrac{x M_A}{M_{A_xB_y}} \cdot 100\%$. Ngược lại, từ phần trăm khối lượng tìm công thức đơn giản nhất bằng tỉ lệ $\dfrac{\%A}{M_A} : \dfrac{\%B}{M_B}$.
''', [
 ('Số mol của 9 g nước là?', ['0,5 mol', '1 mol', '2 mol', '9 mol'], 0, 'n = 9/18.'),
 ('Số Avogadro xấp xỉ?', ['6,022·10²³', '6,022·10²²', '3·10⁸', '1,6·10⁻¹⁹'], 0, 'N_A = 6,022·10²³ mol⁻¹.'),
 ('0,5 mol khí CO₂ ở đktc chiếm thể tích?', ['5,6 lít', '11,2 lít', '22,4 lít', '44 lít'], 1, 'V = 22,4·0,5.'),
 ('Phần trăm khối lượng O trong H₂O xấp xỉ?', ['11%', '50%', '89%', '67%'], 2, '16/18 ≈ 88,9%.'),
 ('Tỉ khối của khí SO₂ (M = 64) so với O₂ là?', ['1', '2', '0,5', '4'], 1, '64/32.'),
])

H('ch-equations', 'general', 1, 'Phản ứng hóa học và cân bằng phương trình', 'Chemical reactions and balancing equations',
 'Dấu hiệu phản ứng, định luật bảo toàn khối lượng, cách cân bằng phương trình và các loại phản ứng cơ bản.',
 'Signs of a reaction, conservation of mass, balancing equations and the basic reaction types.', r'''
## Phản ứng hóa học
Quá trình biến đổi chất này thành chất khác. Dấu hiệu: tạo kết tủa, khí thoát ra, đổi màu, tỏa nhiệt hoặc phát sáng. Bản chất là **liên kết giữa các nguyên tử thay đổi**, còn số nguyên tử mỗi nguyên tố giữ nguyên.

> **Định luật bảo toàn khối lượng (Lavoisier)**: tổng khối lượng các chất tham gia bằng tổng khối lượng các chất sản phẩm.

## Cân bằng phương trình
Chọn hệ số nguyên nhỏ nhất sao cho số nguyên tử mỗi nguyên tố ở hai vế bằng nhau. Không được sửa chỉ số trong công thức.

**Phương pháp chẵn lẻ / bội chung**: $\text{Al} + \text{O}_2 \to \text{Al}_2\text{O}_3$. Oxi: $2$ bên trái, $3$ bên phải, bội chung $6$: $3\text{O}_2$ và $2\text{Al}_2\text{O}_3$, rồi Al: $4$.
$$4\text{Al} + 3\text{O}_2 \to 2\text{Al}_2\text{O}_3.$$

**Phương pháp đại số**: đặt ẩn cho mọi hệ số, lập một phương trình cho mỗi nguyên tố rồi giải. Đây chính là cách hình minh họa "cân bằng phương trình" trong bài này hoạt động.

**Đốt cháy hợp chất hữu cơ** $C_xH_y$: cân bằng C trước, H sau, O cuối cùng. $\text{C}_3\text{H}_8 + 5\text{O}_2 \to 3\text{CO}_2 + 4\text{H}_2\text{O}$.

## Các loại phản ứng
| Loại | Dạng | Ví dụ |
| Hóa hợp | A + B → AB | $\text{CaO} + \text{H}_2\text{O} \to \text{Ca(OH)}_2$ |
| Phân hủy | AB → A + B | $\text{CaCO}_3 \xrightarrow{t^\circ} \text{CaO} + \text{CO}_2$ |
| Thế | A + BC → AC + B | $\text{Fe} + \text{CuSO}_4 \to \text{FeSO}_4 + \text{Cu}$ |
| Trao đổi | AB + CD → AD + CB | $\text{NaCl} + \text{AgNO}_3 \to \text{AgCl}\downarrow + \text{NaNO}_3$ |
| Oxi hóa – khử | Có thay đổi số oxi hóa | Xem bài Oxi hóa – khử |

Phản ứng trao đổi trong dung dịch chỉ xảy ra khi tạo **kết tủa, chất khí hoặc chất điện li yếu** (như nước).
''', [
 ('Định luật bảo toàn khối lượng do ai phát biểu?', ['Dalton', 'Lavoisier', 'Mendeleev', 'Avogadro'], 1, 'Lavoisier và Lomonosov.'),
 ('Hệ số của O₂ trong phương trình đốt cháy C₃H₈ là?', ['3', '4', '5', '7'], 2, 'C₃H₈ + 5O₂ → 3CO₂ + 4H₂O.'),
 ('Khi cân bằng phương trình, điều nào KHÔNG được làm?', ['Thay đổi hệ số', 'Thay đổi chỉ số trong công thức', 'Nhân cả phương trình với 2', 'Đặt ẩn cho hệ số'], 1, 'Đổi chỉ số là đổi chất.'),
 ('CaCO₃ → CaO + CO₂ thuộc loại phản ứng nào?', ['Hóa hợp', 'Phân hủy', 'Thế', 'Trao đổi'], 1, 'Một chất tạo nhiều chất.'),
 ('Phản ứng trao đổi trong dung dịch xảy ra khi tạo ra?', ['Chất tan tốt', 'Kết tủa, khí hoặc chất điện li yếu', 'Kim loại', 'Muối bất kỳ'], 1, 'Điều kiện phản ứng trao đổi ion.'),
])

H('ch-stoichiometry', 'general', 1, 'Tính theo phương trình hóa học', 'Stoichiometry',
 'Tính lượng chất theo phương trình, chất hết và chất dư, hiệu suất phản ứng, bảo toàn nguyên tố và bảo toàn khối lượng.',
 'Quantities from equations, limiting and excess reagents, yield, and conservation of atoms and mass.', r'''
## Các bước
1. Viết và cân bằng phương trình.
2. Đổi dữ kiện ra **số mol**.
3. Dùng **tỉ lệ hệ số** để tìm số mol chất cần tính.
4. Đổi số mol ra đại lượng đề hỏi (khối lượng, thể tích).

**Ví dụ.** Đốt $5{,}4$ g Al trong O₂ dư: $n_{Al} = 0{,}2$ mol. Theo $4\text{Al} + 3\text{O}_2 \to 2\text{Al}_2\text{O}_3$: $n_{Al_2O_3} = 0{,}1$ mol, khối lượng $10{,}2$ g.

## Chất hết, chất dư
Với $aA + bB \to \dots$, so sánh $\dfrac{n_A}{a}$ và $\dfrac{n_B}{b}$: chất có tỉ số **nhỏ hơn** hết trước (chất giới hạn), mọi tính toán sản phẩm theo chất này.

> Ví dụ: $0{,}3$ mol H₂ và $0{,}2$ mol O₂: $2\text{H}_2 + \text{O}_2 \to 2\text{H}_2\text{O}$. $\tfrac{0{,}3}{2} = 0{,}15 < \tfrac{0{,}2}{1}$ nên H₂ hết, tạo $0{,}3$ mol nước, dư $0{,}05$ mol O₂.

## Hiệu suất
$$H = \frac{\text{lượng thực tế}}{\text{lượng lý thuyết}} \cdot 100\%.$$
Tính theo chất tham gia: lượng cần dùng thực tế = lý thuyết $/ H$. Phản ứng nhiều giai đoạn: $H = H_1 \cdot H_2 \cdots$.

## Các định luật bảo toàn giúp giải nhanh
- **Bảo toàn khối lượng**: $m_{\text{trước}} = m_{\text{sau}}$.
- **Bảo toàn nguyên tố**: số mol mỗi nguyên tố không đổi. Đốt hợp chất hữu cơ: $n_C = n_{CO_2}$, $n_H = 2n_{H_2O}$.
- **Bảo toàn electron** (phản ứng oxi hóa – khử): tổng e nhường = tổng e nhận.
- **Bảo toàn điện tích** trong dung dịch: tổng điện tích dương = tổng điện tích âm.

## Hỗn hợp hai chất
Đặt ẩn số mol mỗi chất, lập hệ hai phương trình (khối lượng và một dữ kiện phản ứng).
''', [
 ('Đốt 5,4 g Al (M = 27) cần bao nhiêu mol O₂?', ['0,1', '0,15', '0,2', '0,3'], 1, '4Al + 3O₂: n_O₂ = 0,2·3/4.'),
 ('0,3 mol H₂ phản ứng với 0,2 mol O₂. Chất nào dư?', ['H₂', 'O₂', 'Cả hai hết', 'Không xác định'], 1, 'H₂ là chất giới hạn.'),
 ('Lý thuyết thu 10 g, thực tế 8 g. Hiệu suất?', ['8%', '80%', '125%', '20%'], 1, '8/10.'),
 ('Phản ứng hai giai đoạn với hiệu suất 80% và 50%, hiệu suất chung?', ['65%', '40%', '130%', '30%'], 1, '0,8·0,5.'),
 ('Đốt hợp chất hữu cơ thu 0,3 mol H₂O. Số mol nguyên tử H là?', ['0,15', '0,3', '0,6', '0,9'], 2, 'n_H = 2 n_H₂O.'),
])

H('ch-solutions', 'physical', 1, 'Dung dịch và nồng độ', 'Solutions and concentration',
 'Độ tan, nồng độ phần trăm, nồng độ mol, pha loãng, pha trộn bằng sơ đồ đường chéo và chuẩn độ.',
 'Solubility, percent and molar concentration, dilution, mixing by the cross method and titration.', r'''
## Dung dịch
Hỗn hợp đồng nhất của **chất tan** và **dung môi**. **Độ tan** $S$ là số gam chất tan trong $100$ g nước để tạo dung dịch bão hòa ở một nhiệt độ. Độ tan chất rắn thường tăng theo nhiệt độ, chất khí thì giảm.

## Nồng độ
| Loại | Công thức |
| Nồng độ phần trăm | $C\% = \dfrac{m_{ct}}{m_{dd}} \cdot 100\%$ |
| Nồng độ mol | $C_M = \dfrac{n}{V}$ (mol/L, V tính bằng lít) |
| Liên hệ | $C_M = \dfrac{10 \cdot D \cdot C\%}{M}$ ($D$: khối lượng riêng g/mL) |

## Pha loãng
Số mol chất tan không đổi: $C_1V_1 = C_2V_2$. Ví dụ pha $100$ mL HCl $2$M thành $0{,}5$M cần thể tích cuối $400$ mL, tức thêm $300$ mL nước.

> **An toàn**: khi pha loãng axit sunfuric đặc, rót **từ từ axit vào nước**, không làm ngược lại.

## Pha trộn: sơ đồ đường chéo
Trộn dung dịch nồng độ $C_1$ với $C_2$ để được $C$ ($C_1 < C < C_2$):
$$\frac{m_1}{m_2} = \frac{C_2 - C}{C - C_1}.$$
Dùng được cho cả $C\%$ (tỉ lệ khối lượng) và $C_M$ (tỉ lệ thể tích, coi thể tích cộng được). Nước có $C = 0$.

## Chuẩn độ
Xác định nồng độ chưa biết bằng dung dịch chuẩn. Tại **điểm tương đương** số mol phản ứng vừa đủ theo hệ số. Ví dụ chuẩn độ HCl bằng NaOH: $C_{HCl}V_{HCl} = C_{NaOH}V_{NaOH}$. Nhận biết bằng chất chỉ thị (phenolphtalein chuyển hồng khi pH > 8,2) hoặc máy đo pH.
''', [
 ('Hòa tan 20 g NaCl vào 80 g nước. Nồng độ phần trăm là?', ['20%', '25%', '80%', '16%'], 0, '20/(20+80).'),
 ('0,5 mol NaOH trong 250 mL dung dịch có C_M bằng?', ['0,5 M', '1 M', '2 M', '0,125 M'], 2, '0,5/0,25.'),
 ('Pha 100 mL HCl 2 M thành 0,5 M cần thêm bao nhiêu mL nước?', ['100', '200', '300', '400'], 2, 'V₂ = 400 mL, thêm 300 mL.'),
 ('Khi pha loãng H₂SO₄ đặc phải làm thế nào?', ['Rót nước vào axit', 'Rót từ từ axit vào nước', 'Đun nóng trước', 'Cho nhanh cùng lúc'], 1, 'Tránh sôi bắn do tỏa nhiệt mạnh.'),
 ('Độ tan của chất khí trong nước khi tăng nhiệt độ thường?', ['Tăng', 'Giảm', 'Không đổi', 'Bằng 0'], 1, 'Nước ngọt có ga để ấm nhanh hết ga.'),
])

H('ch-periodic-trends', 'general', 1, 'Bảng tuần hoàn và quy luật biến đổi', 'The periodic table and periodic trends',
 'Cấu trúc bảng tuần hoàn, vị trí nguyên tố từ cấu hình electron, xu hướng bán kính, độ âm điện, năng lượng ion hóa và tính kim loại.',
 'Structure of the periodic table, locating elements from electron configurations, and trends in radius, electronegativity, ionisation energy and metallic character.', r'''
## Cấu trúc
Các nguyên tố xếp theo **điện tích hạt nhân tăng dần**. Hàng ngang là **chu kỳ** (cùng số lớp electron), cột dọc là **nhóm** (cùng số electron hóa trị, tính chất tương tự).
- Nhóm A (s, p): IA kim loại kiềm, IIA kiềm thổ, VIIA halogen, VIIIA khí hiếm.
- Nhóm B (d, f): kim loại chuyển tiếp.

## Xác định vị trí từ cấu hình
- Số lớp electron = số thứ tự chu kỳ.
- Nguyên tố s, p: số electron lớp ngoài cùng = số thứ tự nhóm A.
- Ví dụ $Z = 17$: $1s^2 2s^2 2p^6 3s^2 3p^5$ → chu kỳ 3, nhóm VIIA (clo).

## Quy luật biến đổi
| Đại lượng | Trong một chu kỳ (trái → phải) | Trong một nhóm (trên → dưới) |
| Bán kính nguyên tử | Giảm | Tăng |
| Độ âm điện | Tăng | Giảm |
| Năng lượng ion hóa | Tăng (có ngoại lệ) | Giảm |
| Tính kim loại | Giảm | Tăng |
| Tính phi kim | Tăng | Giảm |

> **Giải thích**: trong một chu kỳ, điện tích hạt nhân tăng mà số lớp không đổi nên electron bị hút mạnh hơn. Xuống một nhóm, thêm lớp electron nên electron ngoài cùng xa hạt nhân hơn.

## Ngoại lệ về năng lượng ion hóa
- $I_1(\text{B}) < I_1(\text{Be})$: electron 2p của B dễ tách hơn electron 2s.
- $I_1(\text{O}) < I_1(\text{N})$: N có phân lớp 2p bán bão hòa bền vững.

## Tính axit, bazơ của oxit và hiđroxit
Trong chu kỳ 3: $\text{NaOH}$ bazơ mạnh, $\text{Mg(OH)}_2$ bazơ yếu, $\text{Al(OH)}_3$ lưỡng tính, $\text{H}_2\text{SiO}_3$ axit yếu, $\text{H}_3\text{PO}_4$ axit trung bình, $\text{H}_2\text{SO}_4$ và $\text{HClO}_4$ axit mạnh.
''', [
 ('Nguyên tố có Z = 12 ở vị trí nào?', ['Chu kỳ 2, nhóm IIA', 'Chu kỳ 3, nhóm IIA', 'Chu kỳ 3, nhóm IIB', 'Chu kỳ 2, nhóm VIIIA'], 1, '1s²2s²2p⁶3s²: 3 lớp, 2 e ngoài cùng.'),
 ('Trong một chu kỳ, từ trái sang phải bán kính nguyên tử?', ['Tăng', 'Giảm', 'Không đổi', 'Tăng rồi giảm'], 1, 'Điện tích hạt nhân tăng, số lớp không đổi.'),
 ('Nguyên tố có độ âm điện lớn nhất là?', ['O', 'Cl', 'F', 'N'], 2, 'Flo: 3,98.'),
 ('Vì sao I₁ của N lớn hơn của O?', ['N có nhiều proton hơn', 'Phân lớp 2p của N bán bão hòa bền', 'O là khí', 'N ở nhóm thấp hơn'], 1, '2p³ bán bão hòa.'),
 ('Hiđroxit nào lưỡng tính?', ['NaOH', 'Mg(OH)₂', 'Al(OH)₃', 'Ca(OH)₂'], 2, 'Al(OH)₃ tan trong cả axit và kiềm.'),
])

H('ch-redox', 'general', 2, 'Phản ứng oxi hóa – khử', 'Redox reactions',
 'Số oxi hóa, chất khử và chất oxi hóa, cân bằng bằng phương pháp thăng bằng electron và ứng dụng bảo toàn electron.',
 'Oxidation numbers, reducing and oxidising agents, balancing by the electron method and electron conservation.', r'''
## Số oxi hóa
Quy tắc:
1. Đơn chất có số oxi hóa $0$.
2. Trong hợp chất: H là $+1$ (trừ hiđrua kim loại), O là $-2$ (trừ peroxit $-1$, OF₂), kim loại kiềm $+1$, kiềm thổ $+2$.
3. Tổng số oxi hóa trong phân tử bằng $0$, trong ion bằng điện tích ion.

Ví dụ: trong $\text{KMnO}_4$: $+1 + x + 4(-2) = 0 \Rightarrow x = +7$.

## Khái niệm
> **Chất khử** nhường electron (số oxi hóa tăng, bị oxi hóa). **Chất oxi hóa** nhận electron (số oxi hóa giảm, bị khử). Mẹo nhớ: "khử cho, o nhận".

## Cân bằng bằng phương pháp thăng bằng electron
1. Xác định nguyên tố thay đổi số oxi hóa.
2. Viết quá trình oxi hóa và quá trình khử.
3. Nhân hệ số để **tổng e nhường = tổng e nhận**.
4. Đặt hệ số vào phương trình, cân bằng các nguyên tố còn lại (thường H, O cuối cùng).

**Ví dụ**: $\text{Cu} + \text{HNO}_3 \to \text{Cu(NO}_3)_2 + \text{NO} + \text{H}_2\text{O}$.
- $\text{Cu}^0 \to \text{Cu}^{+2} + 2e$ (nhân 3)
- $\text{N}^{+5} + 3e \to \text{N}^{+2}$ (nhân 2)

$$3\text{Cu} + 8\text{HNO}_3 \to 3\text{Cu(NO}_3)_2 + 2\text{NO} + 4\text{H}_2\text{O}.$$

## Bảo toàn electron
Trong bài toán nhiều chất, không cần viết phương trình: $\sum n_{e\,\text{nhường}} = \sum n_{e\,\text{nhận}}$. Ví dụ $0{,}1$ mol Fe tan hết trong HNO₃ loãng tạo Fe³⁺ và NO: nhường $0{,}3$ mol e, nên $n_{NO} = 0{,}1$ mol.

## Ứng dụng
Pin và ắc quy, luyện kim (khử oxit kim loại bằng C, CO, H₂), sự ăn mòn kim loại, quang hợp và hô hấp.
''', [
 ('Số oxi hóa của Mn trong KMnO₄ là?', ['+2', '+4', '+6', '+7'], 3, '+1 + x − 8 = 0.'),
 ('Chất khử là chất?', ['Nhận electron', 'Nhường electron', 'Không đổi số oxi hóa', 'Luôn là phi kim'], 1, 'Số oxi hóa tăng.'),
 ('Hệ số của HNO₃ khi cân bằng Cu + HNO₃ (loãng) → Cu(NO₃)₂ + NO + H₂O là?', ['4', '6', '8', '10'], 2, '3Cu + 8HNO₃.'),
 ('0,1 mol Fe tan hết trong HNO₃ tạo Fe³⁺ và NO. Số mol NO là?', ['0,05', '0,1', '0,15', '0,3'], 1, '0,3 mol e nhường, mỗi NO nhận 3e.'),
 ('Số oxi hóa của O trong H₂O₂ là?', ['−2', '−1', '0', '+1'], 1, 'Peroxit.'),
])

H('ch-metals', 'general', 2, 'Kim loại và dãy điện hóa', 'Metals and the electrochemical series',
 'Tính chất vật lý và hóa học chung của kim loại, dãy hoạt động hóa học, điều chế kim loại và ăn mòn.',
 'General physical and chemical properties of metals, the activity series, metal production and corrosion.', r'''
## Tính chất vật lý chung
Dẻo, dẫn điện, dẫn nhiệt, ánh kim. Nguyên nhân là **liên kết kim loại**: các electron tự do di chuyển trong mạng tinh thể ion dương. Dẫn điện tốt nhất: Ag > Cu > Au > Al > Fe.

## Tính chất hóa học: tính khử
Kim loại dễ nhường electron: $\text{M} \to \text{M}^{n+} + ne$.
- Tác dụng với phi kim: $2\text{Na} + \text{Cl}_2 \to 2\text{NaCl}$.
- Tác dụng với axit (HCl, H₂SO₄ loãng): kim loại **đứng trước H** giải phóng H₂.
- Với HNO₃ và H₂SO₄ đặc nóng: hầu hết kim loại (trừ Au, Pt) phản ứng nhưng **không** giải phóng H₂ mà tạo NO, NO₂, SO₂... Al, Fe, Cr bị **thụ động hóa** trong HNO₃ và H₂SO₄ đặc nguội.
- Tác dụng với dung dịch muối: kim loại mạnh hơn đẩy kim loại yếu hơn ra (trừ kim loại kiềm, kiềm thổ phản ứng với nước trước).

## Dãy điện hóa
$$\text{K, Na, Mg, Al, Zn, Fe, Ni, Sn, Pb, (H), Cu, Hg, Ag, Pt, Au}$$
> Quy tắc $\alpha$: chất oxi hóa mạnh hơn tác dụng với chất khử mạnh hơn, tạo chất oxi hóa và chất khử yếu hơn. Ví dụ $\text{Fe} + \text{Cu}^{2+} \to \text{Fe}^{2+} + \text{Cu}$, nhưng $\text{Cu} + 2\text{Fe}^{3+} \to \text{Cu}^{2+} + 2\text{Fe}^{2+}$ vì cặp Fe³⁺/Fe²⁺ đứng sau Cu²⁺/Cu.

## Điều chế kim loại
Khử ion kim loại $\text{M}^{n+} + ne \to \text{M}$:
| Phương pháp | Áp dụng |
| Điện phân nóng chảy | K đến Al (kim loại rất mạnh) |
| Nhiệt luyện (khử oxit bằng C, CO, H₂, Al) | Kim loại trung bình: Zn, Fe, Pb, Cu |
| Thủy luyện (kim loại mạnh đẩy kim loại yếu) | Cu, Ag, Au |
| Điện phân dung dịch | Kim loại sau Al |

## Ăn mòn kim loại
- **Hóa học**: kim loại phản ứng trực tiếp với chất oxi hóa (khí Cl₂, O₂ ở nhiệt độ cao).
- **Điện hóa**: hai kim loại (hoặc kim loại và C) tiếp xúc nhau trong dung dịch điện li tạo pin; kim loại mạnh hơn (cực âm) bị ăn mòn. Đây là nguyên nhân thép gỉ trong không khí ẩm.
- Chống ăn mòn: sơn, mạ; **bảo vệ điện hóa** bằng cách gắn kẽm vào vỏ tàu biển.
''', [
 ('Kim loại dẫn điện tốt nhất là?', ['Cu', 'Al', 'Ag', 'Au'], 2, 'Ag > Cu > Au > Al.'),
 ('Kim loại nào KHÔNG tác dụng với HCl giải phóng H₂?', ['Zn', 'Fe', 'Cu', 'Mg'], 2, 'Cu đứng sau H.'),
 ('Phương pháp điều chế Al trong công nghiệp là?', ['Nhiệt luyện', 'Thủy luyện', 'Điện phân nóng chảy Al₂O₃', 'Điện phân dung dịch AlCl₃'], 2, 'Al là kim loại mạnh.'),
 ('Gắn kẽm vào vỏ tàu biển bằng thép để?', ['Trang trí', 'Kẽm bị ăn mòn thay cho thép', 'Tăng tốc độ tàu', 'Giảm khối lượng'], 1, 'Bảo vệ điện hóa.'),
 ('Phản ứng Cu + 2Fe³⁺ → Cu²⁺ + 2Fe²⁺ có xảy ra không?', ['Có', 'Không', 'Chỉ khi đun nóng', 'Chỉ trong HNO₃'], 0, 'Fe³⁺ là chất oxi hóa mạnh hơn Cu²⁺.'),
])

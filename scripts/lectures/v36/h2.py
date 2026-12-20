from lib import lec

def H(id, group, level, vi, en, svi, sen, body, quiz):
    lec('chemistry', id, group, level, vi, en, svi, sen, body, quiz)

H('ch-nonmetals', 'general', 2, 'Phi kim: halogen, oxi – lưu huỳnh, nitơ – photpho, cacbon – silic', 'Nonmetals: halogens, O–S, N–P, C–Si',
 'Tính chất và hợp chất quan trọng của các nhóm phi kim, axit tương ứng và ứng dụng trong đời sống.',
 'Properties and key compounds of the nonmetal groups, their acids and everyday uses.', r'''
## Tính chất chung
Phi kim có xu hướng **nhận electron** (tính oxi hóa), độ âm điện lớn. Nhiều phi kim vừa có tính oxi hóa vừa có tính khử (S, N, C).

## Halogen (nhóm VIIA): F, Cl, Br, I
- Tính oxi hóa giảm dần $\text{F}_2 > \text{Cl}_2 > \text{Br}_2 > \text{I}_2$. Halogen mạnh đẩy halogen yếu khỏi muối: $\text{Cl}_2 + 2\text{NaBr} \to 2\text{NaCl} + \text{Br}_2$.
- Điều chế Cl₂ trong phòng thí nghiệm: $\text{MnO}_2 + 4\text{HCl đặc} \to \text{MnCl}_2 + \text{Cl}_2 + 2\text{H}_2\text{O}$.
- Nhận biết ion halogenua bằng AgNO₃: AgCl trắng, AgBr vàng nhạt, AgI vàng. AgF tan.
- Nước Javel (NaClO), clorua vôi dùng tẩy trắng, sát trùng.

## Oxi – lưu huỳnh (nhóm VIA)
- O₃ (ozon) oxi hóa mạnh hơn O₂, tầng ozon hấp thụ tia tử ngoại.
- S: tính oxi hóa ($\text{Fe} + \text{S} \to \text{FeS}$) và tính khử ($\text{S} + \text{O}_2 \to \text{SO}_2$).
- SO₂ gây mưa axit. H₂S có mùi trứng thối, rất độc.
- **H₂SO₄ đặc**: tính oxi hóa mạnh, háo nước (làm than hóa đường). Sản xuất theo phương pháp tiếp xúc: S → SO₂ → SO₃ → H₂SO₄ (xúc tác V₂O₅).

## Nitơ – photpho (nhóm VA)
- N₂ rất bền (liên kết ba), chỉ phản ứng ở nhiệt độ cao.
- NH₃: tổng hợp Haber $\text{N}_2 + 3\text{H}_2 \rightleftharpoons 2\text{NH}_3$ (Fe, 450°C, 200 atm). Dung dịch NH₃ có tính bazơ yếu.
- **HNO₃**: axit mạnh, oxi hóa mạnh với hầu hết kim loại, sản phẩm khử NO₂, NO, N₂O, N₂, NH₄NO₃ tùy nồng độ và kim loại.
- Phân bón: đạm (N), lân (P₂O₅), kali (K₂O).

## Cacbon – silic (nhóm IVA)
- Các dạng thù hình của cacbon: kim cương, than chì, fuleren, graphen.
- CO độc (liên kết với hemoglobin), là chất khử trong luyện kim. CO₂ gây hiệu ứng nhà kính.
- Si là chất bán dẫn quan trọng; SiO₂ là thành phần chính của cát, thủy tinh.
''', [
 ('Halogen có tính oxi hóa mạnh nhất là?', ['Cl₂', 'Br₂', 'F₂', 'I₂'], 2, 'Độ âm điện lớn nhất.'),
 ('Kết tủa AgBr có màu gì?', ['Trắng', 'Vàng nhạt', 'Đen', 'Xanh'], 1, 'AgCl trắng, AgBr vàng nhạt, AgI vàng.'),
 ('Xúc tác trong sản xuất H₂SO₄ theo phương pháp tiếp xúc là?', ['Fe', 'Pt', 'V₂O₅', 'Ni'], 2, 'Oxi hóa SO₂ thành SO₃.'),
 ('Vì sao N₂ rất kém hoạt động ở nhiệt độ thường?', ['Phân tử nặng', 'Có liên kết ba bền vững', 'Là khí hiếm', 'Không có electron hóa trị'], 1, 'Năng lượng liên kết N≡N rất lớn.'),
 ('Khí nào chủ yếu gây mưa axit?', ['CO₂', 'SO₂ và NOₓ', 'O₂', 'N₂'], 1, 'Tạo H₂SO₄, HNO₃ trong khí quyển.'),
])

H('ch-solubility', 'physical', 2, 'Cân bằng hòa tan và tích số tan', 'Solubility equilibria and K_sp',
 'Tích số tan Ksp, tính độ tan mol, điều kiện kết tủa, hiệu ứng ion chung và kết tủa phân đoạn.',
 'Solubility product K_sp, molar solubility, precipitation conditions, the common-ion effect and fractional precipitation.', r'''
## Tích số tan
Muối ít tan $\text{A}_m\text{B}_n$ trong nước bão hòa có cân bằng
$$\text{A}_m\text{B}_n(r) \rightleftharpoons m\text{A}^{n+} + n\text{B}^{m-}, \qquad K_{sp} = [\text{A}^{n+}]^m[\text{B}^{m-}]^n.$$
$K_{sp}$ chỉ phụ thuộc nhiệt độ.

## Độ tan mol
Gọi $s$ là số mol muối tan trong 1 lít: $[\text{A}] = ms$, $[\text{B}] = ns$, nên $K_{sp} = m^m n^n s^{m+n}$.
- AgCl: $K_{sp} = s^2 = 1{,}8 \cdot 10^{-10} \Rightarrow s \approx 1{,}3 \cdot 10^{-5}$ M.
- $\text{Ag}_2\text{CrO}_4$: $K_{sp} = 4s^3$.

> Không so sánh độ tan chỉ bằng $K_{sp}$ khi hai muối có công thức khác dạng: $\text{Ag}_2\text{CrO}_4$ có $K_{sp} = 1{,}1 \cdot 10^{-12}$ nhỏ hơn AgCl nhưng lại **tan nhiều hơn** ($s \approx 6{,}5 \cdot 10^{-5}$ M).

## Điều kiện kết tủa
Tính tích ion $Q$ với nồng độ hiện tại:
- $Q > K_{sp}$: có kết tủa.
- $Q = K_{sp}$: dung dịch bão hòa.
- $Q < K_{sp}$: chưa kết tủa.

## Hiệu ứng ion chung
Thêm ion đã có trong cân bằng làm **giảm độ tan** (cân bằng chuyển sang trái, nguyên lý Le Chatelier). AgCl trong NaCl $0{,}1$ M: $s = K_{sp}/0{,}1 = 1{,}8 \cdot 10^{-9}$ M, nhỏ hơn khoảng 7000 lần so với trong nước.

## Kết tủa phân đoạn
Thêm từ từ Ag⁺ vào dung dịch chứa Cl⁻ và I⁻: AgI ($K_{sp} \approx 8{,}5 \cdot 10^{-17}$) kết tủa trước. Ứng dụng tách ion và phương pháp chuẩn độ Mohr (dùng CrO₄²⁻ làm chỉ thị).

## Ảnh hưởng của pH
Muối của axit yếu (CaCO₃, các sunfua, hiđroxit) tan nhiều hơn trong môi trường axit vì anion bị proton hóa. Đó là lý do mưa axit ăn mòn đá vôi.
''', [
 ('Biểu thức Ksp của PbI₂ là?', ['[Pb²⁺][I⁻]', '[Pb²⁺][I⁻]²', '[Pb²⁺]²[I⁻]', '2[Pb²⁺][I⁻]'], 1, 'Một Pb²⁺ và hai I⁻.'),
 ('AgCl có Ksp = 1,6·10⁻¹⁰. Độ tan mol trong nước là?', ['1,6·10⁻¹⁰ M', '4·10⁻⁵ M', '1,26·10⁻⁵ M', '8·10⁻⁶ M'], 2, 's = √Ksp.'),
 ('Kết tủa xuất hiện khi?', ['Q < Ksp', 'Q = 0', 'Q > Ksp', 'Ksp > 1'], 2, 'Dung dịch quá bão hòa.'),
 ('Độ tan của AgCl trong dung dịch NaCl so với trong nước?', ['Lớn hơn', 'Nhỏ hơn', 'Bằng nhau', 'Bằng 0'], 1, 'Hiệu ứng ion chung.'),
 ('Biểu thức Ksp theo độ tan s của muối dạng AB₂ là?', ['s²', '2s²', '4s³', 's³'], 2, '[A] = s, [B] = 2s.'),
])

H('ch-organic-basics', 'organic', 1, 'Đại cương hóa hữu cơ và hiđrocacbon', 'Organic chemistry basics and hydrocarbons',
 'Đặc điểm hợp chất hữu cơ, đồng đẳng, đồng phân, danh pháp IUPAC, ankan, anken, ankin và aren.',
 'Features of organic compounds, homologous series, isomers, IUPAC naming, alkanes, alkenes, alkynes and arenes.', r'''
## Hợp chất hữu cơ
Hợp chất của cacbon (trừ CO, CO₂, muối cacbonat, xianua...). Đặc điểm: liên kết chủ yếu là **cộng hóa trị**, dễ cháy, phản ứng chậm và thường tạo nhiều sản phẩm.

Cacbon có hóa trị IV, liên kết với nhau tạo **mạch** thẳng, nhánh hoặc vòng.

## Đồng đẳng và đồng phân
- **Đồng đẳng**: cùng loại, hơn kém nhau một hay nhiều nhóm CH₂, tính chất hóa học tương tự.
- **Đồng phân**: cùng công thức phân tử, khác cấu tạo. Ví dụ C₄H₁₀ có butan và isobutan (2-metylpropan). Đồng phân hình học (cis/trans) gặp ở anken.

## Danh pháp IUPAC
Chọn **mạch chính** dài nhất (chứa liên kết bội, nhóm chức), đánh số sao cho nhóm chức hoặc nhánh có số nhỏ nhất, rồi ghép: vị trí nhánh – tên nhánh + tên mạch chính + đuôi.
Ví dụ: $\text{CH}_3\text{–CH(CH}_3\text{)–CH}_2\text{–CH}_3$ là **2-metylbutan**.

## Các loại hiđrocacbon
| Loại | Công thức chung | Liên kết | Phản ứng đặc trưng |
| Ankan | $\text{C}_n\text{H}_{2n+2}$ | Chỉ liên kết đơn | Thế (với Cl₂, ánh sáng), cháy |
| Anken | $\text{C}_n\text{H}_{2n}$ | Một liên kết đôi | Cộng (H₂, Br₂, HX), trùng hợp |
| Ankin | $\text{C}_n\text{H}_{2n-2}$ | Một liên kết ba | Cộng; ank-1-in tạo kết tủa với AgNO₃/NH₃ |
| Aren (benzen) | $\text{C}_n\text{H}_{2n-6}$ | Vòng thơm | Thế (dễ), cộng (khó) |

> **Nhận biết anken, ankin**: làm mất màu dung dịch brom. Ankan không làm mất màu.

## Quy tắc Markovnikov
Khi cộng HX vào anken bất đối xứng, H cộng vào cacbon có **nhiều H hơn**, X cộng vào cacbon có ít H hơn. $\text{CH}_2\text{=CH–CH}_3 + \text{HBr} \to \text{CH}_3\text{–CHBr–CH}_3$ (sản phẩm chính).

## Nguồn hiđrocacbon
Dầu mỏ (chưng cất phân đoạn, cracking), khí thiên nhiên (chủ yếu CH₄), than đá.
''', [
 ('Công thức chung của ankan là?', ['CₙH₂ₙ', 'CₙH₂ₙ₊₂', 'CₙH₂ₙ₋₂', 'CₙH₂ₙ₋₆'], 1, 'Chỉ liên kết đơn.'),
 ('Butan có bao nhiêu đồng phân cấu tạo (C₄H₁₀)?', ['1', '2', '3', '4'], 1, 'Butan và 2-metylpropan.'),
 ('Chất nào KHÔNG làm mất màu dung dịch brom?', ['Etilen', 'Axetilen', 'Metan', 'Propen'], 2, 'Ankan không có liên kết bội.'),
 ('Cộng HBr vào propen, sản phẩm chính là?', ['1-brompropan', '2-brompropan', '1,2-đibrompropan', 'Propan'], 1, 'Quy tắc Markovnikov.'),
 ('Phản ứng đặc trưng của ankan là?', ['Cộng', 'Thế', 'Trùng hợp', 'Tráng bạc'], 1, 'Thế với halogen khi chiếu sáng.'),
])

H('ch-functional-groups', 'organic', 2, 'Nhóm chức: ancol, anđehit, axit cacboxylic, este, amin', 'Functional groups: alcohols, aldehydes, acids, esters, amines',
 'Tính chất đặc trưng và phản ứng nhận biết của các nhóm chức hữu cơ quan trọng.',
 'Characteristic properties and identification reactions of the key organic functional groups.', r'''
## Nhóm chức quyết định tính chất
Nhóm chức là nhóm nguyên tử gây ra phản ứng đặc trưng của hợp chất.

| Loại | Nhóm chức | Ví dụ |
| Ancol | –OH (gắn C no) | C₂H₅OH (etanol) |
| Phenol | –OH gắn vòng benzen | C₆H₅OH |
| Anđehit | –CHO | HCHO, CH₃CHO |
| Xeton | >C=O | CH₃COCH₃ (axeton) |
| Axit cacboxylic | –COOH | CH₃COOH (axit axetic) |
| Este | –COO– | CH₃COOC₂H₅ |
| Amin | –NH₂ | CH₃NH₂, C₆H₅NH₂ (anilin) |

## Ancol
- Tác dụng với Na giải phóng H₂.
- Oxi hóa: ancol bậc 1 → anđehit → axit; ancol bậc 2 → xeton; ancol bậc 3 khó bị oxi hóa.
- Tách nước (H₂SO₄ đặc, 170°C) tạo anken.
- Ancol đa chức có ≥ 2 nhóm OH kề nhau (glixerol) hòa tan Cu(OH)₂ tạo dung dịch xanh lam.
- Nhiệt độ sôi cao hơn hiđrocacbon tương ứng nhờ **liên kết hiđro**.

## Anđehit
Vừa có tính khử vừa có tính oxi hóa. **Phản ứng tráng bạc** với AgNO₃/NH₃ tạo Ag: dùng để nhận biết –CHO (HCHO cho 4Ag mỗi phân tử).

## Axit cacboxylic
Tính axit yếu nhưng mạnh hơn H₂CO₃: tác dụng với CaCO₃ giải phóng CO₂. Phản ứng **este hóa** (thuận nghịch, xúc tác H₂SO₄ đặc):
$$\text{RCOOH} + \text{R'OH} \rightleftharpoons \text{RCOOR'} + \text{H}_2\text{O}.$$

## Este và chất béo
Este có mùi thơm (isoamyl axetat mùi chuối). **Thủy phân** trong kiềm (xà phòng hóa) là phản ứng một chiều. Chất béo là este của glixerol với axit béo; xà phòng hóa chất béo tạo xà phòng và glixerol.

## Amin
Có tính bazơ do cặp electron tự do trên N. Tính bazơ: $\text{CH}_3\text{NH}_2 > \text{NH}_3 > \text{C}_6\text{H}_5\text{NH}_2$. Anilin tạo kết tủa trắng với nước brom.
''', [
 ('Phản ứng tráng bạc dùng để nhận biết nhóm chức nào?', ['–OH', '–CHO', '–COOH', '–NH₂'], 1, 'Anđehit khử Ag⁺ thành Ag.'),
 ('Oxi hóa ancol bậc 2 thu được?', ['Anđehit', 'Xeton', 'Axit', 'Este'], 1, 'Ancol bậc 2 → xeton.'),
 ('Phản ứng este hóa có đặc điểm gì?', ['Một chiều', 'Thuận nghịch', 'Không cần xúc tác', 'Tỏa khí'], 1, 'Cần H₂SO₄ đặc, đạt cân bằng.'),
 ('Chất nào có tính bazơ mạnh nhất?', ['NH₃', 'CH₃NH₂', 'C₆H₅NH₂', 'H₂O'], 1, 'Nhóm CH₃ đẩy electron.'),
 ('Ancol có nhiệt độ sôi cao hơn hiđrocacbon cùng phân tử khối vì?', ['Nặng hơn', 'Có liên kết hiđro giữa các phân tử', 'Có liên kết ion', 'Là chất rắn'], 1, 'Liên kết hiđro O–H···O.'),
])

H('ch-polymers-biomolecules', 'organic', 2, 'Polime, cacbohiđrat, protein', 'Polymers, carbohydrates and proteins',
 'Phản ứng trùng hợp và trùng ngưng, các vật liệu polime, glucozơ, tinh bột, xenlulozơ, amino axit và protein.',
 'Addition and condensation polymerisation, polymer materials, glucose, starch, cellulose, amino acids and proteins.', r'''
## Polime
Phân tử rất lớn gồm nhiều mắt xích lặp lại. **Hệ số polime hóa** $n$ = phân tử khối polime / phân tử khối mắt xích.

| Phản ứng | Điều kiện monome | Ví dụ |
| Trùng hợp | Có liên kết bội hoặc vòng kém bền | $n\,\text{CH}_2\text{=CH}_2 \to (\text{–CH}_2\text{–CH}_2\text{–})_n$ (PE) |
| Trùng ngưng | Có ít nhất 2 nhóm chức phản ứng được, tách ra phân tử nhỏ (H₂O) | Nilon-6,6 từ hexametylenđiamin và axit ađipic |

Vật liệu: chất dẻo (PE, PVC, PS, PMMA), tơ (nilon, tơ tằm, tơ visco), cao su (buna, isopren), keo dán.

## Cacbohiđrat
| Chất | Loại | Đặc điểm |
| Glucozơ C₆H₁₂O₆ | Monosaccarit | Có nhóm –CHO và 5 nhóm –OH: tráng bạc, hòa tan Cu(OH)₂ |
| Fructozơ C₆H₁₂O₆ | Monosaccarit | Đồng phân của glucozơ, ngọt nhất |
| Saccarozơ C₁₂H₂₂O₁₁ | Đisaccarit | Đường mía, không tráng bạc; thủy phân ra glucozơ + fructozơ |
| Tinh bột (C₆H₁₀O₅)ₙ | Polisaccarit | Amilozơ và amilopectin; gặp iot cho màu xanh tím |
| Xenlulozơ (C₆H₁₀O₅)ₙ | Polisaccarit | Mạch thẳng, tạo sợi; thành tế bào thực vật |

Quang hợp: $6\text{CO}_2 + 6\text{H}_2\text{O} \xrightarrow{\text{ánh sáng, diệp lục}} \text{C}_6\text{H}_{12}\text{O}_6 + 6\text{O}_2$.

## Amino axit và protein
- **Amino axit** có cả nhóm –NH₂ và –COOH, nên **lưỡng tính**, tồn tại dạng ion lưỡng cực.
- Các amino axit nối với nhau bằng **liên kết peptit** –CO–NH– tạo peptit và protein.
- Protein bị **đông tụ** khi đun nóng hoặc gặp axit, bazơ, muối kim loại nặng (luộc trứng, nấu canh cua).
- **Phản ứng màu biure**: protein + Cu(OH)₂ cho màu tím.

## Enzim
Là protein xúc tác sinh học, rất chọn lọc và hoạt động tốt ở nhiệt độ, pH thích hợp (khoảng 37°C trong cơ thể).
''', [
 ('Polietilen (PE) được điều chế bằng phản ứng?', ['Trùng ngưng', 'Trùng hợp', 'Este hóa', 'Thủy phân'], 1, 'Từ etilen có liên kết đôi.'),
 ('Tinh bột gặp iot cho màu gì?', ['Đỏ', 'Xanh tím', 'Vàng', 'Không màu'], 1, 'Phản ứng nhận biết tinh bột.'),
 ('Chất nào KHÔNG tham gia phản ứng tráng bạc?', ['Glucozơ', 'Saccarozơ', 'HCHO', 'Fructozơ (trong môi trường kiềm)'], 1, 'Saccarozơ không có nhóm –CHO tự do.'),
 ('Liên kết peptit có dạng?', ['–COO–', '–CO–NH–', '–O–', '–NH–NH–'], 1, 'Nối nhóm COOH và NH₂.'),
 ('Phản ứng màu biure của protein cho màu?', ['Xanh lam', 'Tím', 'Vàng', 'Đỏ gạch'], 1, 'Với Cu(OH)₂.'),
])

H('ch-coordination', 'general', 3, 'Phức chất và hóa học kim loại chuyển tiếp', 'Coordination compounds and transition-metal chemistry',
 'Phối tử, số phối trí, danh pháp phức chất, hình học, thuyết trường tinh thể và màu sắc của phức.',
 'Ligands, coordination numbers, naming complexes, geometry, crystal field theory and the colour of complexes.', r'''
## Phức chất
Gồm **ion trung tâm** (thường là kim loại chuyển tiếp) liên kết với các **phối tử** bằng liên kết cho – nhận: phối tử cho cặp electron, ion trung tâm nhận vào orbital trống. Ví dụ $[\text{Cu(NH}_3)_4]^{2+}$ màu xanh thẫm, $[\text{Fe(CN)}_6]^{3-}$.

- **Phối tử một càng**: H₂O, NH₃, Cl⁻, CN⁻. **Nhiều càng**: etilenđiamin (2 càng), EDTA (6 càng) tạo phức vòng rất bền (hiệu ứng chelat).
- **Số phối trí**: số liên kết từ phối tử tới ion trung tâm, thường 2, 4 hoặc 6.

## Hình học
| Số phối trí | Hình học | Ví dụ |
| 2 | Thẳng | $[\text{Ag(NH}_3)_2]^+$ |
| 4 | Tứ diện | $[\text{ZnCl}_4]^{2-}$ |
| 4 | Vuông phẳng | $[\text{PtCl}_4]^{2-}$, $[\text{Ni(CN)}_4]^{2-}$ |
| 6 | Bát diện | $[\text{Fe(H}_2\text{O)}_6]^{2+}$ |

Phức vuông phẳng và bát diện có đồng phân hình học (cis/trans). Cisplatin $\text{cis-[Pt(NH}_3)_2\text{Cl}_2]$ là thuốc chống ung thư, dạng trans không có tác dụng.

## Thuyết trường tinh thể
Phối tử làm tách 5 orbital $d$. Trong phức bát diện: 3 orbital $t_{2g}$ thấp hơn, 2 orbital $e_g$ cao hơn, cách nhau năng lượng $\Delta_o$.
- **Dãy hóa phổ**: $\text{I}^- < \text{Br}^- < \text{Cl}^- < \text{F}^- < \text{H}_2\text{O} < \text{NH}_3 < \text{en} < \text{CN}^- < \text{CO}$ (trường yếu → mạnh).
- Trường mạnh ($\Delta_o$ lớn) cho phức **spin thấp**, trường yếu cho **spin cao**. Số electron độc thân quyết định tính thuận từ.

## Màu sắc
Electron hấp thụ photon để nhảy từ $t_{2g}$ lên $e_g$ ($E = \Delta_o$). Ta thấy **màu bù** của màu bị hấp thụ. $[\text{Ti(H}_2\text{O)}_6]^{3+}$ hấp thụ ánh sáng lục – vàng nên có màu tím. Ion $d^0$ và $d^{10}$ (Zn²⁺, Sc³⁺) thường không màu.

## Ứng dụng
Hemoglobin (phức của Fe²⁺), vitamin B₁₂ (Co), chuẩn độ complexon bằng EDTA để xác định độ cứng của nước, xúc tác công nghiệp.
''', [
 ('Trong phức [Cu(NH₃)₄]²⁺, số phối trí của Cu là?', ['2', '4', '6', '8'], 1, 'Bốn phân tử NH₃.'),
 ('Phức có số phối trí 6 thường có hình học?', ['Tứ diện', 'Vuông phẳng', 'Bát diện', 'Thẳng'], 2, 'Sáu phối tử ở các đỉnh bát diện.'),
 ('Phối tử nào gây trường tinh thể mạnh nhất?', ['I⁻', 'H₂O', 'NH₃', 'CN⁻'], 3, 'Theo dãy hóa phổ.'),
 ('Màu của phức chất là?', ['Màu bị hấp thụ', 'Màu bù của màu bị hấp thụ', 'Luôn màu xanh', 'Màu của phối tử'], 1, 'Mắt thấy phần ánh sáng còn lại.'),
 ('EDTA là phối tử bao nhiêu càng?', ['1', '2', '4', '6'], 3, 'Hai N và bốn O.'),
])

H('ch-spectroscopy', 'physical', 3, 'Phổ học: IR, UV–Vis, NMR và khối phổ', 'Spectroscopy: IR, UV–Vis, NMR and mass spectrometry',
 'Cách các phương pháp phổ giúp xác định cấu trúc phân tử: nhóm chức, hệ liên hợp, môi trường hiđro và phân tử khối.',
 'How spectroscopic methods reveal molecular structure: functional groups, conjugation, hydrogen environments and molecular mass.', r'''
## Nguyên lý chung
Phân tử hấp thụ bức xạ điện từ khi năng lượng photon $E = h\nu$ khớp với chênh lệch giữa hai mức năng lượng. Mỗi vùng phổ "thăm dò" một loại chuyển mức khác nhau.

| Phương pháp | Bức xạ | Chuyển mức | Cho biết |
| UV–Vis | Tử ngoại, khả kiến | Electron | Hệ liên hợp, nồng độ |
| IR | Hồng ngoại | Dao động liên kết | Nhóm chức |
| NMR | Sóng vô tuyến (trong từ trường) | Spin hạt nhân | Môi trường của H, C |
| MS | Không dùng bức xạ | Ion hóa, phân mảnh | Phân tử khối, mảnh cấu trúc |

## Phổ hồng ngoại (IR)
Mỗi loại liên kết dao động ở số sóng đặc trưng:
- O–H rộng ở $3200$–$3600\,\text{cm}^{-1}$ (ancol), rất rộng $2500$–$3300$ (axit).
- N–H khoảng $3300$–$3500$.
- C=O mạnh, sắc ở $1650$–$1750$.
- C≡N, C≡C khoảng $2100$–$2260$.

## Phổ UV–Vis và định luật Lambert–Beer
$$A = \varepsilon\, \ell\, c.$$
Độ hấp thụ tỉ lệ với nồng độ, dùng để định lượng. Hệ liên hợp càng dài, bước sóng hấp thụ càng lớn; β-caroten (11 liên kết đôi liên hợp) hấp thụ ánh sáng xanh nên có màu cam.

## Cộng hưởng từ hạt nhân ¹H-NMR
- **Độ chuyển dịch hóa học** $\delta$ (ppm): H gần nguyên tử âm điện bị "phản chắn", $\delta$ lớn. Ví dụ: ankan $0{,}9$–$1{,}5$; H cạnh C=O khoảng $2$; H trên C–O $3{,}3$–$4$; H thơm $7$–$8$; anđehit $9$–$10$; axit $10$–$12$.
- **Diện tích pic** tỉ lệ với số H tương đương.
- **Tách pic** theo quy tắc $n + 1$: H có $n$ H lân cận cho $n + 1$ vạch. Etanol: CH₃ là vạch ba, CH₂ là vạch bốn.

## Khối phổ (MS)
Phân tử bị ion hóa thành ion phân tử $M^+$, cho **phân tử khối**. Các mảnh vỡ cho manh mối cấu trúc. Đồng vị Cl ($^{35}$Cl : $^{37}$Cl ≈ 3 : 1) tạo cặp pic $M$, $M + 2$ đặc trưng.

## Kết hợp
Bài xác định cấu trúc thường cho công thức phân tử, tính độ bất bão hòa $k = \dfrac{2C + 2 + N - H - X}{2}$, rồi dùng IR tìm nhóm chức và NMR ghép khung cacbon.
''', [
 ('Pic mạnh ở khoảng 1700 cm⁻¹ trong phổ IR thường là của liên kết?', ['O–H', 'C=O', 'C–H', 'C≡N'], 1, 'Nhóm cacbonyl.'),
 ('Định luật Lambert–Beer: A = ?', ['ε ℓ / c', 'ε ℓ c', 'ℓ c / ε', 'ε + ℓ + c'], 1, 'Độ hấp thụ tỉ lệ nồng độ.'),
 ('Trong ¹H-NMR, H có 2 H lân cận tương đương cho tín hiệu?', ['Vạch đơn', 'Vạch đôi', 'Vạch ba', 'Vạch bốn'], 2, 'Quy tắc n + 1.'),
 ('Khối phổ chủ yếu cho biết?', ['Màu sắc', 'Phân tử khối và các mảnh', 'Nhiệt độ sôi', 'Độ tan'], 1, 'Ion phân tử M⁺.'),
 ('Độ bất bão hòa của C₆H₆ là?', ['0', '2', '4', '6'], 2, '(2·6 + 2 − 6)/2 = 4.'),
])

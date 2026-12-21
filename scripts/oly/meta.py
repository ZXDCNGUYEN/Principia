# Olympiad archive metadata: (key, contestId, source, difficulty, tags, lecture, limits, title_vi, title_en, statement_vi, input_vi, output_vi, editorial_vi, statement_en)
P = []
def p(key, src, diff, tags, lecture, limits, tvi, ten, st, inp, out, ed, sten):
    P.append(dict(key=key, src=src, diff=diff, tags=tags, lecture=lecture, limits=limits, tvi=tvi, ten=ten, st=st, inp=inp, out=out, ed=ed, sten=sten))

p('triangle','IOI 1994 · The Triangle','easy',['dp'],'dp','n ≤ 450',
 'Tam giác số','The triangle',
 'Cho một tam giác số gồm $n$ hàng, hàng thứ $i$ có $i$ số. Đi từ đỉnh xuống đáy, mỗi bước đi xuống ô ngay dưới hoặc ô dưới-bên phải. Tìm tổng lớn nhất của các số trên đường đi.',
 'Dòng 1: $n$. Hàng thứ $i$ trong $n$ dòng tiếp theo gồm $i$ số nguyên trong $[0, 99]$.','Tổng lớn nhất.',
 'Quy hoạch động từ đáy lên: $f[i][j] = a[i][j] + \\max(f[i+1][j], f[i+1][j+1])$.',
 'Find the maximum path sum from the apex to the base of a number triangle, moving down or down-right.')
p('game','IOI 1996 · A Game','medium',['dp','game'],'game-theory','n ≤ 3000',
 'Trò chơi lấy số hai đầu','A game',
 'Có dãy $n$ số nguyên dương. Hai người chơi lần lượt, người 1 đi trước. Mỗi lượt, người chơi lấy một số ở **đầu trái hoặc đầu phải** của dãy và cộng vào điểm của mình. Cả hai đều chơi tối ưu (mỗi người muốn tổng điểm của mình lớn nhất). In điểm cuối cùng của hai người.',
 'Dòng 1: $n$. Dòng 2: $n$ số trong $[0, 200]$.','Hai số: điểm của người 1 và người 2.',
 'Gọi $d[i][j]$ là hiệu (điểm người đang đi − điểm đối thủ) tối đa trên đoạn $[i,j]$: $d[i][j] = \\max(a_i - d[i+1][j],\\ a_j - d[i][j-1])$. Điểm người 1 là $(S + d[1][n])/2$.',
 'Two players alternately take a number from either end of the sequence; both play optimally. Print both final scores.')
p('palindrome','IOI 2000 · Palindrome','medium',['dp','string'],'dp','3 ≤ n ≤ 5000',
 'Chèn ít ký tự nhất để thành xâu đối xứng','Palindrome',
 'Cho xâu $S$ độ dài $n$ (chữ hoa, chữ thường, chữ số; phân biệt hoa thường). Hỏi cần chèn ít nhất bao nhiêu ký tự (ở vị trí bất kỳ) để $S$ trở thành xâu đối xứng (palindrome)?',
 'Dòng 1: $n$. Dòng 2: xâu $S$.','Số ký tự ít nhất cần chèn.',
 'Đáp án là $n$ trừ độ dài xâu con đối xứng dài nhất, tức $n - \\mathrm{LCS}(S, \\overline{S})$. Dùng mảng lăn hai hàng để tiết kiệm bộ nhớ.',
 'Minimum number of characters to insert so that the string becomes a palindrome.')
p('mobiles','IOI 2001 · Mobile Phones','medium',['fenwick','2d'],'fenwick','S ≤ 1024, ≤ 8000 lệnh',
 'Trạm điện thoại di động','Mobile phones',
 'Một vùng được chia thành lưới $S \\times S$ ô, ô $(X, Y)$ với $0 \\le X, Y < S$, ban đầu mỗi ô có 0 điện thoại đang hoạt động. Xử lý lần lượt các lệnh:\n\n- `0 S`: khởi tạo lưới $S \\times S$ toàn số 0 (luôn là lệnh đầu tiên).\n- `1 X Y A`: số điện thoại ở ô $(X, Y)$ tăng thêm $A$ ($A$ có thể âm, số trong ô không bao giờ âm).\n- `2 L B R T`: hỏi tổng số điện thoại trong các ô có $L \\le X \\le R$, $B \\le Y \\le T$.\n- `3`: kết thúc.',
 'Mỗi dòng một lệnh như mô tả.','Với mỗi lệnh `2`, in một dòng là tổng tương ứng.',
 'Cây Fenwick 2 chiều: cập nhật điểm và hỏi tổng hình chữ nhật bằng công thức bao hàm–loại trừ, mỗi thao tác $O(\\log^2 S)$.',
 'Point updates and rectangle-sum queries on an S×S grid (2D Fenwick tree).')
p('batch','IOI 2002 · Batch Scheduling','hard',['dp','convex-hull-trick'],'convex-hull-trick','n ≤ 10000',
 'Xếp lô công việc','Batch scheduling',
 'Có $n$ công việc phải làm **đúng theo thứ tự** $1, 2, \\dots, n$ trên một máy. Công việc $i$ mất thời gian $T_i$ và có hệ số chi phí $F_i$. Các công việc được chia thành các lô gồm những việc liên tiếp. Mỗi lô bắt đầu bằng thời gian khởi động máy $S$, sau đó làm lần lượt các việc trong lô; **mọi việc trong lô đều coi là xong cùng lúc với việc cuối của lô**. Nếu việc $i$ xong ở thời điểm $C_i$ thì tốn $C_i \\cdot F_i$. Máy bắt đầu ở thời điểm 0. Tìm tổng chi phí nhỏ nhất.',
 'Dòng 1: $n$. Dòng 2: $S$ ($0 \\le S \\le 50$). $n$ dòng tiếp: $T_i\\ F_i$ ($1 \\le T_i, F_i \\le 100$).','Tổng chi phí nhỏ nhất.',
 'Mẹo đảo chiều: khi bắt đầu một lô tại việc $i$, khoảng thời gian $S + \\sum T$ của lô đó làm trễ **mọi** việc từ $i$ đến $n$. Vì vậy $f[i] = \\min_{j > i} f[j] + (S + T_i + \\dots + T_{j-1}) \\cdot (F_i + \\dots + F_n)$, $f[n+1] = 0$. $O(n^2)$ đủ qua; có thể tăng tốc bằng bao lồi (convex hull trick).',
 'Jobs in fixed order are split into consecutive batches, each preceded by setup time S; all jobs of a batch finish together. Minimise the sum of finish time × cost factor.')
P[-1]['inp'] = 'Dòng 1: $n$. Dòng 2: $S$ ($0 \\le S \\le 50$). $n$ dòng tiếp: $T_i\\ F_i$ ($1 \\le T_i, F_i \\le 100$).'
p('miners','IOI 2007 · Miners','medium',['dp'],'dp','n ≤ 60000',
 'Thợ mỏ','Miners',
 'Có hai mỏ than và một dãy $n$ chuyến thực phẩm theo thứ tự, mỗi chuyến thuộc một trong ba loại: thịt (`M`), cá (`F`), bánh mì (`B`). Mỗi chuyến phải được gửi tới **một** trong hai mỏ. Khi một mỏ nhận một chuyến, sản lượng than nó làm ra lúc đó bằng **số loại thực phẩm khác nhau** trong tối đa 3 chuyến gần nhất mà mỏ đó nhận (tính cả chuyến vừa nhận), nên là 1, 2 hoặc 3. Hãy phân chuyến để tổng sản lượng lớn nhất.',
 'Dòng 1: $n$. Dòng 2: xâu $n$ ký tự gồm `M`, `F`, `B`.','Tổng sản lượng lớn nhất.',
 'Trạng thái là 2 chuyến gần nhất của mỗi mỏ (mỗi chuyến có 4 khả năng: chưa có, M, F, B), tổng cộng $4^4 = 256$ trạng thái. Với mỗi chuyến, thử gửi cho mỏ 1 hoặc mỏ 2. Dùng mảng lăn.',
 'Send each food shipment to one of two mines; a mine produces as many coal units as there are distinct food types among its last 3 shipments. Maximise total.')
p('islands','IOI 2008 · Islands','hard',['graph','functional-graph','dp'],'trees','n ≤ 25000, L ≤ 10^6',
 'Quần đảo','Islands',
 'Có $n$ hòn đảo, mỗi đảo $i$ xây đúng **một** cây cầu hai chiều nối với một đảo $j \\ne i$, dài $L_i$ (giữa hai đảo có thể có hai cây cầu). Bạn muốn đi tham quan sao cho tổng chiều dài cầu đã đi là lớn nhất. Bạn bắt đầu ở một đảo tùy chọn. Mỗi bước, bạn có thể đi qua một cây cầu tới đảo **chưa thăm**, hoặc đi phà tới một đảo chưa thăm khi giữa hai đảo không có đường đi nào bằng cầu (kể cả qua các đảo đã thăm). Phà không tính vào tổng. Mỗi đảo thăm tối đa một lần. Tìm tổng chiều dài cầu lớn nhất.',
 'Dòng 1: $n$. Dòng $i$ trong $n$ dòng tiếp: $j\\ L_i$, nghĩa là đảo $i$ xây cầu tới đảo $j$.','Tổng chiều dài lớn nhất.',
 'Mỗi thành phần liên thông có đúng một chu trình (đồ thị hàm). Phà chỉ cho phép nhảy giữa các thành phần, nên đáp án là tổng, qua mọi thành phần, của đường đi đơn dài nhất trong thành phần. Bóc lá theo bán bậc vào để tính độ sâu $d$ của cây treo ở mỗi đỉnh chu trình (và đường kính bên trong cây), rồi trên chu trình lấy $\\max d_i + d_j + \\max(\\text{cung}, C - \\text{cung})$ bằng tiền tố.',
 'Each island builds one bridge; the answer is the sum, over components (each has one cycle), of the longest simple path.')
p('raisins','IOI 2009 · Raisins','medium',['dp'],'open-close-interval-dp','n, m ≤ 50',
 'Cắt sô-cô-la nho khô','Raisins',
 'Một thanh sô-cô-la hình chữ nhật $n \\times m$ ô, ô $(i, j)$ có $a_{ij}$ hạt nho khô. Cần cắt thành $n \\cdot m$ ô đơn. Mỗi lần, chọn một miếng hình chữ nhật đang có và cắt nó thành hai miếng theo một đường thẳng dọc hoặc ngang dọc theo ranh giới ô. Mỗi lần cắt phải trả số tiền bằng **tổng số nho trên miếng bị cắt**. Tìm tổng tiền nhỏ nhất.',
 'Dòng 1: $n\\ m$. $n$ dòng tiếp, mỗi dòng $m$ số $a_{ij}$ ($1 \\le a_{ij} \\le 1000$).','Tổng tiền nhỏ nhất.',
 'Quy hoạch động trên hình chữ nhật con $(x_1, y_1, x_2, y_2)$: chi phí = tổng nho của nó + $\\min$ qua mọi đường cắt của tổng chi phí hai nửa. Tính tổng bằng mảng cộng dồn 2 chiều. Khoảng $n^2 m^2 (n+m)/4$ phép tính.',
 'Cut an n×m chocolate into unit pieces; each cut costs the number of raisins on the piece being cut. Minimise total cost.')
p('poi','IOI 2009 · POI','easy',['implementation','sorting'],'sorting','n, t ≤ 2000',
 'Hệ thống chấm điểm POI','POI',
 'Một kỳ thi có $n$ thí sinh (đánh số $1..n$) và $t$ bài. Điểm của mỗi bài bằng **số thí sinh không giải được bài đó**. Điểm của một thí sinh là tổng điểm các bài họ giải được. Xếp hạng theo: điểm cao hơn đứng trước; nếu bằng điểm thì ai giải **nhiều bài hơn** đứng trước; nếu vẫn bằng thì **số báo danh nhỏ hơn** đứng trước. Cho số báo danh $p$ của Philip, in điểm và thứ hạng của Philip.',
 'Dòng 1: $n\\ t\\ p$. $n$ dòng tiếp, dòng thứ $i$ gồm $t$ số 0/1: số thứ $j$ bằng 1 nếu thí sinh $i$ giải được bài $j$.','Hai số: điểm và thứ hạng của Philip.',
 'Đếm số người giải mỗi bài, tính điểm từng người, rồi đếm số người đứng trước Philip theo đúng thứ tự so sánh.',
 'Task value = number of contestants who did not solve it. Print Philip\'s score and rank (ties: more tasks, then smaller ID).')
p('quality','IOI 2010 · Quality of Living','hard',['binary-search','prefix-sum'],'binary-search-answer','R, C ≤ 200',
 'Chất lượng sống','Quality of living',
 'Thành phố là lưới $R \\times C$ khu phố, mỗi khu có một hạng chất lượng khác nhau từ $1$ đến $R \\cdot C$ (số nhỏ là tốt hơn). Cho hai số **lẻ** $H \\le R$, $W \\le C$. Với mỗi hình chữ nhật con $H \\times W$, chất lượng của nó là **trung vị** của $H \\cdot W$ số trong đó. Tìm chất lượng tốt nhất (trung vị nhỏ nhất) trong mọi hình chữ nhật con $H \\times W$.',
 'Dòng 1: $R\\ C\\ H\\ W$. $R$ dòng tiếp, mỗi dòng $C$ số.','Trung vị nhỏ nhất.',
 'Chặt nhị phân đáp án $x$: đánh dấu ô $\\le x$ là 1, ô khác là 0; có hình chữ nhật trung vị $\\le x$ khi tổng (tính bằng cộng dồn 2 chiều) $\\ge (HW+1)/2$. Độ phức tạp $O(RC \\log(RC))$.',
 'Find the minimum median over all H×W sub-rectangles (H, W odd). Binary search + 2D prefix sums.')
p('ricehub','IOI 2011 · Rice Hub','medium',['two-pointers','prefix-sum'],'two-pointers','R ≤ 20000',
 'Kho lúa','Rice hub',
 'Có $R$ cánh đồng lúa nằm trên một con đường thẳng ở các tọa độ nguyên $X_1 \\le X_2 \\le \\dots \\le X_R$ trong $[1, L]$ (có thể trùng nhau), mỗi đồng thu được 1 xe lúa. Bạn đặt **một** kho lúa ở một tọa độ nguyên tùy chọn. Chở lúa từ đồng ở $X$ về kho ở $H$ tốn $|X - H|$. Với ngân sách $B$, hỏi có thể chở về kho nhiều nhất bao nhiêu xe lúa?',
 'Dòng 1: $R\\ L\\ B$. $R$ dòng tiếp: $X_1, \\dots, X_R$ đã sắp xếp.','Số xe lúa lớn nhất.',
 'Tập đồng được chọn nên là một đoạn liên tiếp, kho đặt ở trung vị của đoạn. Dùng hai con trỏ và mảng cộng dồn để tính chi phí của đoạn trong $O(1)$.',
 'Choose one hub position; maximise the number of fields whose total distance to the hub is ≤ B (two pointers, median).')
p('race','IOI 2011 · Race','hard',['tree','centroid'],'centroid','N ≤ 15000, K ≤ 10^6',
 'Đường đua','Race',
 'Cho một cây $N$ đỉnh (đánh số $0..N-1$), mỗi cạnh có độ dài nguyên dương. Tìm một đường đi đơn có **tổng độ dài đúng bằng $K$** và có **ít cạnh nhất**. In số cạnh đó, hoặc $-1$ nếu không có.',
 'Dòng 1: $N\\ K$. $N-1$ dòng tiếp: $u\\ v\\ w$ (cạnh nối $u$ và $v$ dài $w$).','Số cạnh ít nhất, hoặc $-1$.',
 'Chia để trị trọng tâm (centroid decomposition). Tại mỗi trọng tâm, duyệt lần lượt từng cây con, giữ mảng $best[d]$ = số cạnh ít nhất của một nhánh có độ dài $d \\le K$ từ trọng tâm; ghép nhánh hiện tại với các nhánh trước rồi mới cập nhật. Nhớ xoá mảng bằng danh sách các ô đã chạm.',
 'Find a path of total length exactly K with the fewest edges (centroid decomposition).')
p('dreaming','IOI 2013 · Dreaming','hard',['tree','diameter'],'trees','N ≤ 15000',
 'Giấc mơ','Dreaming',
 'Có $N$ cái ao (đánh số $0..N-1$) và $M$ con đường hai chiều, mỗi đường có thời gian đi; giữa hai ao bất kỳ có **nhiều nhất một** cách đi (đồ thị là một rừng). Cần thêm đường mới, mỗi đường mới tốn thời gian $L$, để mọi cặp ao đều đi được tới nhau (và vẫn chỉ có một cách đi). Hãy làm sao để **thời gian đi lớn nhất giữa hai ao** là nhỏ nhất, và in giá trị đó.',
 'Dòng 1: $N\\ M\\ L$. $M$ dòng tiếp: $A\\ B\\ T$.','Thời gian đi lớn nhất nhỏ nhất có thể.',
 'Với mỗi cây, tính đường kính và **bán kính** $r$ (giá trị nhỏ nhất, qua mọi đỉnh, của khoảng cách xa nhất từ đỉnh đó). Nối mọi cây vào tâm của cây có bán kính lớn nhất. Sắp $r_1 \\ge r_2 \\ge r_3$: đáp án là $\\max(\\text{đường kính lớn nhất},\\ r_1 + L + r_2,\\ r_2 + 2L + r_3)$.',
 'Connect a forest with new edges of length L to minimise the diameter: max(max diameter, r1+L+r2, r2+2L+r3).')
p('wall','IOI 2014 · Wall','hard',['segment-tree','lazy'],'segment-tree-beats','n, k ≤ 15000',
 'Xây tường','Wall',
 'Một bức tường gồm $n$ cột (đánh số $0..n-1$), ban đầu mọi cột cao 0. Có $k$ thao tác theo thứ tự:\n\n- `1 l r h` (**xây**): mọi cột trong $[l, r]$ thấp hơn $h$ được nâng lên đúng $h$.\n- `2 l r h` (**phá**): mọi cột trong $[l, r]$ cao hơn $h$ được hạ xuống đúng $h$.\n\nIn chiều cao cuối cùng của từng cột.',
 'Dòng 1: $n\\ k$. $k$ dòng tiếp: `op l r h` ($0 \\le h \\le 10^5$).','$n$ dòng, dòng thứ $i$ là chiều cao cột $i$.',
 'Mỗi thao tác là phép "kẹp" vào một đoạn $[lo, hi]$, và hợp của hai phép kẹp vẫn là một phép kẹp. Cây phân đoạn lưu nhãn lười $(lo, hi)$ ở mỗi nút, đẩy xuống khi cần; cuối cùng đọc giá trị ở các lá.',
 'Range chmax / chmin operations, then print the final array (lazy clamp segment tree).')
p('shoes','IOI 2019 · Arranging Shoes','medium',['greedy','fenwick'],'fenwick','n ≤ 30000',
 'Xếp giày','Arranging shoes',
 'Có $2n$ chiếc giày xếp thành hàng, chiếc thứ $i$ có giá trị $S_i \\ne 0$: $|S_i|$ là cỡ giày, $S_i < 0$ là giày trái, $S_i > 0$ là giày phải. Với mỗi cỡ, số giày trái bằng số giày phải. Mỗi bước được đổi chỗ **hai chiếc kề nhau**. Hãy xếp lại sao cho hàng chia thành $n$ đôi liên tiếp (vị trí $2i, 2i+1$), mỗi đôi gồm giày trái rồi giày phải **cùng cỡ**. Tìm số bước ít nhất.',
 'Dòng 1: $n$. Dòng 2: $2n$ số $S_i$.','Số bước ít nhất.',
 'Tham lam: duyệt từ trái, với chiếc chưa ghép ở vị trí $i$, ghép với chiếc ngược bên gần nhất cùng cỡ ở vị trí $j > i$. Chi phí là số chiếc chưa ghép nằm giữa $i$ và $j$, cộng 1 nếu chiếc ở $i$ là giày phải. Đếm bằng cây Fenwick.',
 'Minimum adjacent swaps so that shoes form consecutive (left, right) pairs of equal size.')
p('backup','APIO 2007 · Backup','hard',['greedy','heap'],'greedy','n ≤ 20000',
 'Sao lưu dữ liệu','Backup',
 'Có $n$ văn phòng nằm trên một con phố ở các tọa độ khác nhau $x_1 < x_2 < \\dots < x_n$. Cần chọn đúng $k$ cặp văn phòng để nối cáp sao lưu, **mỗi văn phòng thuộc tối đa một cặp**. Cáp nối hai văn phòng dài bằng khoảng cách giữa chúng. Tìm tổng độ dài cáp nhỏ nhất.',
 'Dòng 1: $n\\ k$ ($2k \\le n$). $n$ dòng tiếp: $x_1, \\dots, x_n$ tăng dần.','Tổng độ dài nhỏ nhất.',
 'Chỉ nên nối hai văn phòng kề nhau, nên bài thành: chọn $k$ khoảng cách $d_i = x_{i+1} - x_i$ không kề nhau có tổng nhỏ nhất. Tham lam có "hối hận": lấy $d_i$ nhỏ nhất, thay nó bằng $d_{i-1} + d_{i+1} - d_i$ và xoá hai hàng xóm (danh sách liên kết + heap). Lấy lại phần tử mới nghĩa là đổi ý chọn hai hàng xóm thay cho $d_i$.',
 'Choose k pairs of offices (each used at most once) minimising total cable length (greedy with regret on a heap).')
p('commando','APIO 2010 · Commando','hard',['dp','convex-hull-trick'],'convex-hull-trick','n ≤ 70000',
 'Biệt kích','Commando',
 'Có $n$ người lính đứng theo thứ tự, người $i$ có sức chiến đấu $x_i$. Cần chia họ thành các nhóm gồm những người **liên tiếp**. Một nhóm có tổng sức $X$ thì có hiệu quả $aX^2 + bX + c$ (với $a < 0$). Tìm tổng hiệu quả lớn nhất.',
 'Dòng 1: $n$. Dòng 2: $a\\ b\\ c$ ($-5 \\le a \\le -1$, $|b|, |c| \\le 10^7$). Dòng 3: $x_1, \\dots, x_n$ ($1 \\le x_i \\le 100$).','Tổng hiệu quả lớn nhất.',
 '$f[i] = \\max_j f[j] + a(P_i - P_j)^2 + b(P_i - P_j) + c$, với $P$ là tổng tiền tố. Mỗi $j$ cho một đường thẳng hệ số góc $-2aP_j$ (tăng dần), truy vấn tại $x = P_i$ (tăng dần), nên dùng bao lồi với hàng đợi hai đầu, $O(n)$. Lưu ý tràn số khi so sánh giao điểm.',
 'Split soldiers into consecutive groups maximising Σ aX²+bX+c (a<0): convex hull trick with a deque.')
p('palindromes','APIO 2014 · Palindromes','hard',['string','palindromic-tree'],'palindromic-tree','|s| ≤ 60000',
 'Xâu đối xứng','Palindromes',
 'Cho xâu $s$ gồm chữ cái thường. Với mỗi xâu con đối xứng $t$ của $s$, gọi **giá trị** của $t$ là độ dài của $t$ nhân với số lần $t$ xuất hiện trong $s$ (tính cả các lần chồng lên nhau). Tìm giá trị lớn nhất.',
 'Một dòng: xâu $s$.','Giá trị lớn nhất.',
 'Cây palindrome (eertree): mỗi đỉnh là một xâu con đối xứng khác nhau; đếm số lần một đỉnh là hậu tố đối xứng dài nhất, rồi cộng dồn theo liên kết hậu tố từ đỉnh mới đến đỉnh cũ. Đáp án là $\\max(\\text{len} \\times \\text{cnt})$.',
 'Maximise length × occurrence count over palindromic substrings (palindromic tree).')
p('oil','APIO 2009 · Oil','hard',['prefix-sum','dp'],'prefix-sum','R, C ≤ 200',
 'Khai thác dầu','Oil',
 'Một vùng đất là lưới $R \\times C$, ô $(i, j)$ có trữ lượng dầu $a_{ij}$. Cần chọn **ba** hình vuông $K \\times K$ (theo lưới ô) **không chồng lên nhau** để khai thác sao cho tổng trữ lượng trong ba hình vuông lớn nhất. Dữ liệu đảm bảo luôn chọn được ba hình vuông như vậy.',
 'Dòng 1: $R\\ C\\ K$. $R$ dòng tiếp, mỗi dòng $C$ số trong $[0, 1000]$.','Tổng lớn nhất.',
 'Ba hình vuông rời nhau luôn tách được bằng hai đường cắt, cho 6 kiểu bố trí: ba dải ngang, ba dải dọc, hoặc một đường cắt ngang/dọc rồi cắt tiếp một nửa. Tính trước 4 bảng "hình vuông tốt nhất trong góc trên-trái, trên-phải, dưới-trái, dưới-phải" và giá trị tốt nhất theo từng hàng/cột, rồi thử mọi đường cắt.',
 'Pick three non-overlapping K×K squares with maximum total (six split configurations, corner DP tables).')
p('stove','JOI 2018 Final · Stove','easy',['greedy','sorting'],'greedy','N ≤ 15000',
 'Lò sưởi','Stove',
 'Có $N$ vị khách đến phòng JOI, khách thứ $i$ đến lúc $T_i$ và rời đi lúc $T_i + 1$ (các $T_i$ tăng dần, không trùng nhau, nên không có hai khách cùng lúc). Khi có khách thì lò sưởi phải bật. Mỗi lần bật lò cần một que diêm, và chỉ có $K$ que. Lò có thể tắt bất cứ lúc nào. Tìm tổng thời gian lò bật nhỏ nhất.',
 'Dòng 1: $N\\ K$. $N$ dòng tiếp: $T_1, \\dots, T_N$.','Tổng thời gian lò bật nhỏ nhất.',
 'Bật một lần từ $T_1$ đến $T_N + 1$, rồi dùng $K - 1$ que còn lại để "tắt" ở $K - 1$ khoảng trống lớn nhất $T_{i+1} - T_i - 1$.',
 'Cover all guests with at most K heating intervals of minimum total length: subtract the K−1 largest gaps.')
p('bitaro','JOI 2019 Final · Bitaro the Brave','easy',['prefix-sum','counting'],'prefix-sum','H, W ≤ 400',
 'Dũng sĩ Bitaro','Bitaro the brave',
 'Một lưới $H \\times W$, mỗi ô chứa một trong ba ký tự `J` (ngọc), `O` (quả cầu), `I` (thỏi). Đếm số bộ bốn $(i, j, k, l)$ với $i < k$, $j < l$ sao cho ô $(i, j)$ là `J`, ô $(i, l)$ là `O` và ô $(k, j)$ là `I`.',
 'Dòng 1: $H\\ W$. $H$ dòng tiếp, mỗi dòng một xâu dài $W$.','Số bộ bốn (có thể vượt $2^{32}$).',
 'Với mỗi ô `J`, số cách = (số `O` bên phải trong cùng hàng) × (số `I` bên dưới trong cùng cột). Duyệt từ dưới lên, từ phải sang, đếm dồn.',
 'Count (J, O to its right in the same row, I below in the same column) triples.')
p('jjooii','JOI 2020 Final · JJOOII','medium',['two-pointers','binary-search'],'two-pointers','N ≤ 100000',
 'JJOOII','JJOOII',
 'Xâu **JOI cấp $K$** là xâu gồm $K$ chữ `J`, rồi $K$ chữ `O`, rồi $K$ chữ `I`. Cho xâu $S$ độ dài $N$ chỉ gồm `J`, `O`, `I`. Có ba thao tác: (1) xoá ký tự đầu, (2) xoá ký tự cuối, (3) xoá một ký tự bất kỳ. Muốn biến $S$ thành xâu JOI cấp $K$ với **ít thao tác (3) nhất** (thao tác (1), (2) dùng thoải mái). In số đó, hoặc $-1$ nếu không thể.',
 'Dòng 1: $N\\ K$. Dòng 2: xâu $S$.','Số thao tác (3) ít nhất, hoặc $-1$.',
 'Chọn đoạn $[l, r]$ của $S$; số thao tác (3) là $(r - l + 1) - 3K$. Với mỗi chữ `J` làm điểm đầu, lấy $K$ chữ `J` liên tiếp, rồi $K$ chữ `O` đầu tiên sau đó, rồi $K$ chữ `I`, dùng mảng vị trí và tìm kiếm nhị phân (hoặc hai con trỏ).',
 'Minimum middle deletions to obtain J^K O^K I^K as a subsequence-window.')
p('exhibition','JOI 2019 Final · Exhibition','medium',['greedy','sorting'],'greedy','N, M ≤ 10000',
 'Triển lãm tranh','Exhibition',
 'Có $N$ bức tranh, bức $i$ có kích thước $S_i$ và giá trị $V_i$, và $M$ khung tranh, khung $j$ có kích thước $C_j$. Bức tranh $i$ cho được vào khung $j$ khi $S_i \\le C_j$; mỗi khung chứa tối đa một tranh. Các tranh được chọn được treo thành một hàng, sao cho đi từ trái sang phải **kích thước khung không giảm** và **giá trị tranh không giảm**. Hỏi treo được nhiều nhất bao nhiêu bức?',
 'Dòng 1: $N\\ M$. $N$ dòng tiếp: $S_i\\ V_i$. $M$ dòng tiếp: $C_j$.','Số tranh lớn nhất.',
 'Nếu treo $t$ bức thì dùng $t$ khung lớn nhất là tốt nhất. Sắp tranh theo giá trị giảm dần (bằng nhau thì kích thước giảm dần), khung giảm dần; tham lam: duyệt tranh, nếu vừa khung lớn nhất còn lại thì dùng.',
 'Maximise pictures hung with frame sizes and picture values both non-decreasing (greedy from the largest).')
p('haybales','USACO 2016 Dec Silver · Counting Haybales','easy',['binary-search','sorting'],'binary-search','N, Q ≤ 15000',
 'Đếm kiện cỏ','Counting haybales',
 'Có $N$ kiện cỏ ở các vị trí nguyên khác nhau trên một đường thẳng. Trả lời $Q$ câu hỏi: có bao nhiêu kiện cỏ nằm trong đoạn $[A, B]$?',
 'Dòng 1: $N\\ Q$. Dòng 2: $N$ vị trí (trong $[0, 10^9]$). $Q$ dòng tiếp: $A\\ B$.','$Q$ dòng, mỗi dòng một đáp án.',
 'Sắp xếp vị trí; đáp án là `upper_bound(B) - lower_bound(A)`.',
 'Count points in [A, B] for each query (sort + binary search).')
p('cowdance','USACO 2017 Jan Silver · Cow Dance Show','medium',['binary-search','heap'],'binary-search-answer','N ≤ 10000',
 'Buổi diễn khiêu vũ của bò','Cow dance show',
 'Có $N$ con bò diễn theo đúng thứ tự $1..N$, con $i$ diễn trong $d_i$ đơn vị thời gian. Sân khấu chứa tối đa $K$ con cùng lúc. Lúc đầu $K$ con đầu tiên lên sân khấu; mỗi khi một con diễn xong và rời đi, con kế tiếp lập tức lên thay. Buổi diễn kết thúc khi con cuối cùng diễn xong, và phải kết thúc không muộn hơn $T_{max}$. Tìm $K$ nhỏ nhất.',
 'Dòng 1: $N\\ T_{max}$. $N$ dòng tiếp: $d_i$.','$K$ nhỏ nhất.',
 'Chặt nhị phân $K$; mô phỏng bằng heap nhỏ nhất chứa thời điểm kết thúc của các con trên sân khấu.',
 'Binary search the stage size K, simulate with a min-heap.')
p('lemonade','USACO 2018 Open Silver · Lemonade Line','easy',['greedy','sorting'],'greedy','N ≤ 50000',
 'Hàng mua nước chanh','Lemonade line',
 'Có $N$ con bò, con $i$ sẽ xếp hàng mua nước chanh nếu lúc nó đến **có không quá $w_i$ con** đang xếp hàng; nếu không, nó bỏ đi. Bạn được chọn thứ tự các con bò đến. Hỏi hàng có thể có **ít nhất** bao nhiêu con?',
 'Dòng 1: $N$. Dòng 2: $w_1, \\dots, w_N$.','Số bò ít nhất trong hàng.',
 'Cho các con kiên nhẫn ($w$ lớn) đến trước: sắp $w$ giảm dần, con thứ $c$ (đếm từ 0) vào hàng nếu $w \\ge c$; dừng ngay khi gặp con không vào.',
 'Order cows to minimise the final line length (sort w descending).')
p('grass','USACO 2019 Jan Silver · Grass Planting','easy',['tree','greedy'],'trees','N ≤ 40000',
 'Trồng cỏ','Grass planting',
 'Có $N$ cánh đồng nối bởi $N - 1$ con đường tạo thành một cây. Mỗi đồng trồng một loại cỏ. Hai đồng **kề nhau**, hoặc cùng kề với một đồng thứ ba, phải trồng hai loại khác nhau. Tìm số loại cỏ ít nhất.',
 'Dòng 1: $N$. $N - 1$ dòng tiếp: $a\\ b$.','Số loại cỏ ít nhất.',
 'Một đỉnh và mọi hàng xóm của nó phải khác loại đôi một, nên cần ít nhất (bậc lớn nhất + 1) loại; tô tham lam theo BFS cho thấy chừng đó là đủ.',
 'A vertex and all its neighbours need distinct colours: answer = max degree + 1.')
p('closing','USACO 2016 Open Silver · Closing the Farm','medium',['dsu','offline'],'dsu','N, M ≤ 30000',
 'Đóng cửa trang trại','Closing the farm',
 'Trang trại có $N$ chuồng và $M$ con đường hai chiều. Chuồng lần lượt bị đóng theo một thứ tự cho trước; khi chuồng bị đóng, các đường nối với nó cũng không dùng được. Hãy cho biết trang trại có **liên thông** hay không (mọi chuồng còn mở đi được tới nhau) ở thời điểm ban đầu và ngay sau mỗi lần đóng, trừ lần cuối.',
 'Dòng 1: $N\\ M$. $M$ dòng tiếp: $a\\ b$. $N$ dòng tiếp: thứ tự đóng chuồng.','$N$ dòng `YES`/`NO`: dòng 1 là lúc ban đầu, dòng $i+1$ là sau khi đóng chuồng thứ $i$.',
 'Làm ngược: mở chuồng theo thứ tự ngược lại và hợp nhất bằng DSU, đếm số thành phần liên thông.',
 'Process closings in reverse as openings with DSU; report connectivity at each stage.')

CONTESTS = [
 ('arch-ioi-classic', 'IOI cổ điển (1994–2002)', 'Classic IOI (1994–2002)', 240, ['triangle','game','palindrome','mobiles','batch']),
 ('arch-ioi-2007-2009', 'IOI 2007–2009', 'IOI 2007–2009', 300, ['miners','poi','raisins','islands']),
 ('arch-ioi-2010-2019', 'IOI 2010–2019', 'IOI 2010–2019', 300, ['ricehub','shoes','quality','dreaming','race','wall']),
 ('arch-apio', 'APIO tuyển chọn', 'APIO selection', 300, ['backup','oil','commando','palindromes']),
 ('arch-joi-final', 'JOI Final (Nhật Bản)', 'JOI Final (Japan)', 180, ['stove','bitaro','exhibition','jjooii']),
 ('arch-usaco-silver', 'USACO Silver', 'USACO Silver', 240, ['haybales','lemonade','grass','cowdance','closing']),
]

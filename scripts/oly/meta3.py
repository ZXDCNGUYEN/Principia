# Batch 3 metadata: USACO Silver 2020-2022, JOI Final 2019-2024, APIO 2012-2015, IOI 2005-2009. Same fields as meta.py.
from meta2 import P, p, EXAM_OF

p('loan', 'USACO 2020 Jan Silver · Loan Repayment', 'hard', ['binary-search', 'math'], 'binary-search-answer', '1 ≤ N, K, M ≤ 10¹²', 'Trả nợ sữa', 'Loan repayment',
  'Anh nông dân nợ $N$ lít sữa và phải trả trong $K$ ngày, mỗi ngày trả ít nhất $M$ lít. Anh chọn một số nguyên dương $X$ rồi mỗi ngày làm như sau: nếu đã trả $G$ lít thì tính $Y = \\lfloor (N-G)/X \\rfloor$; nếu $Y < M$ thì đặt $Y = M$; hôm đó trả $Y$ lít.\n\nTìm $X$ **lớn nhất** để sau $K$ ngày anh trả được ít nhất $N$ lít.',
  'Một dòng gồm ba số $N, K, M$, bảo đảm $K \\cdot M < N$.', 'Số nguyên dương $X$ lớn nhất.',
  '$X$ càng lớn thì trả càng chậm, nên tìm kiếm nhị phân theo $X$. Khi kiểm tra một $X$, không mô phỏng từng ngày mà gộp các ngày liên tiếp có cùng $Y$: tính ngay số ngày $Y$ còn giữ nguyên. Mỗi giá trị $Y$ xuất hiện một lần và số giá trị khác nhau là $O(\\sqrt N)$. Khi $Y \\le M$ thì các ngày còn lại đều trả $M$.',
  'Each day Farmer John pays max(M, floor((N-G)/X)) where G is the amount already paid. Find the largest X for which at least N is paid within K days.')
p('wormsort', 'USACO 2020 Jan Silver · Wormhole Sort', 'medium', ['dsu', 'mst'], 'dsu', 'N ≤ 15 000, M ≤ 20 000', 'Sắp xếp qua hố giun', 'Wormhole sort',
  'Có $N$ con bò đứng ở $N$ vị trí, con bò $i$ đang ở vị trí $p_i$. Có $M$ hố giun, hố thứ $i$ nối hai chiều vị trí $a_i$ và $b_i$, độ rộng $w_i$. Hai con bò ở hai đầu một hố có thể đổi chỗ cho nhau.\n\nCần đổi chỗ để con bò $i$ về đúng vị trí $i$ với mọi $i$. Hãy làm cho độ rộng của hố **hẹp nhất** phải dùng là lớn nhất có thể. Dữ liệu bảo đảm luôn sắp xếp được.',
  'Dòng 1: $N, M$. Dòng 2: hoán vị $p_1, \\dots, p_N$. $M$ dòng tiếp theo: $a_i, b_i, w_i$ ($1 \\le w_i \\le 10^9$).', 'Độ rộng lớn nhất tìm được. Nếu không cần dùng hố nào, in $-1$.',
  'Trong một thành phần liên thông, các con bò có thể đổi chỗ tùy ý. Vậy cần $i$ và $p_i$ cùng thành phần với mọi $i$. Thêm các hố theo độ rộng giảm dần bằng DSU, dừng khi điều kiện đúng. Hố cuối cùng được thêm là đáp án.',
  'Cows may swap through wormholes. Maximise the width of the narrowest wormhole needed to sort them, or print -1 if already sorted.')
p('berries', 'USACO 2020 Jan Silver · Berry Picking', 'medium', ['greedy', 'enumeration'], 'greedy', 'N, K, Bᵢ ≤ 1000', 'Hái quả mọng', 'Berry picking',
  'Có $N$ cây, cây $i$ có $B_i$ quả. Bessie có $K$ giỏ ($K$ chẵn). Mỗi giỏ chỉ chứa quả của một cây, có thể để trống; một cây có thể chia cho nhiều giỏ. Sau khi hái, Bessie phải đưa cho em $K/2$ giỏ **nhiều quả nhất** và giữ lại $K/2$ giỏ còn lại. Tìm số quả nhiều nhất Bessie giữ được.',
  'Dòng 1: $N, K$. Dòng 2: $B_1, \\dots, B_N$.', 'Số quả nhiều nhất Bessie giữ được.',
  'Thử $b$ là số quả ít nhất trong các giỏ đưa cho em. Có thể coi mọi giỏ của em đúng $b$ quả, và giỏ của Bessie có không quá $b$ quả. Số giỏ đầy $b$ là $\\sum \\lfloor B_i/b \\rfloor$. Bỏ đi $K/2$ giỏ cho em, phần còn lại của Bessie lấy giỏ đầy trước, thiếu thì lấy các số dư $B_i \\bmod b$ lớn nhất.',
  'Fill K baskets, each from a single tree; the K/2 fullest are given away. Maximise the berries kept.')
p('swapity', 'USACO 2020 Feb Silver · Swapity Swapity Swap', 'medium', ['permutation', 'simulation'], 'graph', 'N ≤ 15 000, M ≤ 100, K ≤ 10⁹', 'Đảo đoạn K lần', 'Swapity swapity swap',
  '$N$ con bò đứng thành hàng, ban đầu con thứ $i$ mang nhãn $i$. Một lượt gồm $M$ bước: bước thứ $i$ đảo ngược thứ tự các con bò đang đứng từ vị trí $L_i$ đến $R_i$. Lượt này được lặp lại đúng $K$ lần. In nhãn của các con bò từ trái sang phải sau cùng.',
  'Dòng 1: $N, M, K$. $M$ dòng tiếp theo: $L_i, R_i$ ($1 \\le L_i < R_i \\le N$).', '$N$ dòng, dòng thứ $i$ là nhãn của con bò ở vị trí $i$.',
  'Một lượt là một hoán vị $f$: vị trí $i$ nhận con bò từ vị trí $f(i)$. Lặp $K$ lần là đi $K$ bước trên $f$. Tách $f$ thành các chu trình; trong chu trình độ dài $c$ chỉ cần đi $K \\bmod c$ bước.',
  'A round of M segment reversals is repeated K times. Print the final order.')
p('trisum', 'USACO 2020 Feb Silver · Triangles', 'medium', ['prefix-sum', 'sorting', 'math'], 'prefix-sum', 'N ≤ 15 000, |X|, |Y| ≤ 10⁴', 'Tổng diện tích tam giác vuông', 'Triangles',
  'Cho $N$ điểm phân biệt trên mặt phẳng. Xét mọi tam giác có ba đỉnh là các điểm đã cho, có một cạnh song song với trục $Ox$ và một cạnh song song với trục $Oy$. Tính **hai lần tổng diện tích** của các tam giác đó, lấy dư cho $10^9 + 7$.',
  'Dòng 1: $N$ ($N \\ge 3$). $N$ dòng tiếp theo: $X_i, Y_i$.', 'Hai lần tổng diện tích, modulo $10^9+7$.',
  'Cố định đỉnh góc vuông $P$. Hai lần tổng diện tích các tam giác có góc vuông tại $P$ bằng (tổng khoảng cách tới các điểm cùng hoành độ) × (tổng khoảng cách tới các điểm cùng tung độ). Sắp xếp từng nhóm rồi dùng tổng dồn để tính các tổng khoảng cách trong $O(N \\log N)$.',
  'Sum of twice the area over all right triangles with axis-parallel legs, modulo 1e9+7.')
p('clocktree', 'USACO 2020 Feb Silver · Clock Tree', 'medium', ['tree', 'bipartite', 'math'], 'trees', '2 ≤ N ≤ 2500', 'Cây đồng hồ', 'Clock tree',
  'Chuồng bò là một cây gồm $N$ phòng, mỗi phòng có một đồng hồ chỉ một số từ 1 đến 12. Bessie bắt đầu ở một phòng rồi đi theo các hành lang. Mỗi lần **bước vào** một phòng, đồng hồ ở đó tăng một đơn vị (sau 12 là 1). Đồng hồ ở phòng xuất phát không tăng lúc bắt đầu, chỉ tăng khi quay lại. Hỏi có bao nhiêu phòng xuất phát để Bessie có thể đưa mọi đồng hồ về số 12?',
  'Dòng 1: $N$. Dòng 2: $N$ số chỉ của các đồng hồ. $N-1$ dòng tiếp theo: hai phòng $a, b$ được nối.', 'Số phòng xuất phát thỏa mãn.',
  'Tô cây hai màu, mỗi bước đi đổi màu. Gọi $S_0, S_1$ là tổng số chỉ của hai màu. Nếu xuất phát ở màu 0 thì số lần vào màu 1 bằng hoặc hơn đúng 1 so với số lần vào màu 0. Bessie cũng luôn dồn được sai lệch về một phòng cuối. Vì vậy: $S_0 \\equiv S_1 \\pmod{12}$ thì mọi phòng đều được; $S_0 \\equiv S_1 + 1$ thì các phòng màu 0 được; $S_1 \\equiv S_0 + 1$ thì các phòng màu 1 được; còn lại là 0.',
  'Entering a room advances its clock. Count the starting rooms from which every clock can be set to 12.')
p('dance', 'USACO 2021 Jan Silver · Dance Mooves', 'medium', ['permutation', 'simulation'], 'graph', 'N ≤ 15 000, K ≤ 20 000', 'Điệu nhảy đổi chỗ', 'Dance mooves',
  '$N$ con bò đứng thành hàng, con bò $i$ ở vị trí $i$. Có $K$ cặp vị trí $(a_i, b_i)$. Ở phút $i$, hai con bò đang đứng ở vị trí $a_i$ và $b_i$ đổi chỗ. Hết $K$ phút thì lặp lại dãy đổi chỗ này từ đầu, mãi mãi. Với mỗi con bò, đếm số vị trí khác nhau mà nó từng đứng.',
  'Dòng 1: $N, K$. $K$ dòng tiếp theo: $a_i, b_i$ ($1 \\le a_i < b_i \\le N$).', '$N$ dòng, dòng thứ $i$ là số vị trí khác nhau của con bò $i$.',
  'Mô phỏng một vòng $K$ phút, ghi lại tập vị trí $S_i$ mà con bò xuất phát ở $i$ đi qua (tổng kích thước không quá $N + 2K$). Sau một vòng, con bò ở $i$ sang vị trí $f(i)$. Các con bò trong cùng chu trình của $f$ có cùng đáp án: số phần tử của hợp các $S$ trong chu trình.',
  'A cyclic sequence of K position swaps repeats forever. For each cow, count the distinct positions she visits.')
p('notime', 'USACO 2021 Jan Silver · No Time to Paint', 'medium', ['stack', 'prefix-sum'], 'prefix-sum', 'N ≤ 25 000, Q ≤ 15 000', 'Không kịp sơn', 'No time to paint',
  'Hàng rào gồm $N$ đoạn, đoạn $i$ cần sơn màu $s_i$ (chữ cái `A` nhạt nhất đến `Z` đậm nhất). Mỗi nhát sơn phủ một màu lên các đoạn liên tiếp, và không được sơn màu nhạt lên màu đậm hơn.\n\nCó $Q$ câu hỏi $(a, b)$: nếu **bỏ trống** các đoạn từ $a$ đến $b$, cần ít nhất bao nhiêu nhát để sơn đúng màu mọi đoạn còn lại?',
  'Dòng 1: $N, Q$. Dòng 2: xâu $s$ độ dài $N$. $Q$ dòng tiếp theo: $a, b$ ($1 \\le a \\le b \\le N$).', '$Q$ dòng, mỗi dòng một đáp án.',
  'Hai phần bên trái và bên phải độc lập. Tính $pre_i$ là số nhát cho tiền tố dài $i$: giữ ngăn xếp các màu tăng dần, gặp $s_i$ thì bỏ các màu đậm hơn, nếu đỉnh không phải $s_i$ thì cần thêm một nhát. Làm tương tự cho hậu tố. Đáp án là $pre_{a-1} + suf_{b+1}$.',
  'Darker colours may cover lighter ones only. For each range left unpainted, find the minimum strokes for the rest.')
p('spacedout', 'USACO 2021 Jan Silver · Spaced Out', 'medium', ['greedy', 'observation'], 'greedy', '2 ≤ N ≤ 200', 'Chụp ảnh giãn cách', 'Spaced out',
  'Trên lưới $N \\times N$, đặt các con bò sao cho **mọi** ô vuông $2 \\times 2$ chứa đúng 2 con bò (mỗi ô tối đa một con). Đặt bò ở ô $(i, j)$ được $a_{ij}$ điểm. Tìm tổng điểm lớn nhất.',
  'Dòng 1: $N$. $N$ dòng tiếp theo: mỗi dòng $N$ số $a_{ij}$ trong $[0, 1000]$.', 'Tổng điểm lớn nhất.',
  'Một cách đặt hợp lệ thì hoặc mọi hàng đều xen kẽ có – không, hoặc mọi cột đều xen kẽ. Nếu các hàng xen kẽ, mỗi hàng độc lập chọn tổng các cột chẵn hoặc lẻ, lấy số lớn hơn. Làm tương tự với cột rồi lấy kết quả tốt hơn.',
  'Every 2x2 block must contain exactly two cows. Maximise the total beauty.')
p('comfy', 'USACO 2021 Feb Silver · Comfortable Cows', 'medium', ['simulation', 'bfs'], 'graph', 'N ≤ 15 000, 0 ≤ x, y ≤ 1000', 'Bò thoải mái', 'Comfortable cows',
  'Trên lưới vô hạn, một con bò là "thoải mái" nếu nó kề cạnh với **đúng ba** con bò khác. $N$ con bò lần lượt được thả vào các ô phân biệt. Với mỗi $i$, giả sử chỉ có $i$ con bò đầu tiên, hỏi cần thêm ít nhất bao nhiêu con bò để không còn con nào thoải mái (kể cả những con thêm vào)? Bò thêm vào có thể ở tọa độ âm.',
  'Dòng 1: $N$. $N$ dòng tiếp theo: $x_i, y_i$.', '$N$ dòng, dòng thứ $i$ là đáp án cho $i$ con bò đầu tiên.',
  'Con bò có đúng ba hàng xóm chỉ hết thoải mái khi thêm con thứ tư, nên các con phải thêm là bắt buộc. Giữ nguyên các con đã thêm qua các bước: khi thả con bò mới vào ô đã được thêm trước đó thì giảm đáp án 1; nếu không thì đặt vào, kiểm tra nó và 4 ô kề, thêm bò dây chuyền bằng hàng đợi.',
  'A cow with exactly three neighbours is comfortable. For each prefix, find how many cows must be added so that none is.')
p('yearcow', 'USACO 2021 Feb Silver · Year of the Cow', 'medium', ['greedy', 'sorting'], 'greedy', 'N ≤ 15 000, năm ≤ 10⁹', 'Năm con bò', 'Year of the cow',
  'Cứ 12 năm có một năm Sửu, và vào ngày đầu năm Sửu, cổng thời gian mở ra cho phép nhảy tới ngày đầu của một năm Sửu bất kỳ. Bessie đang ở ngày đầu của một năm Sửu và muốn thăm $N$ tổ tiên, người thứ $i$ sống cách đây $x_i$ năm. Bessie chỉ thăm được khi đang sống qua năm đó, và được nhảy nhiều nhất $K$ lần. Tính số năm ít nhất để thăm hết rồi quay về hiện tại.',
  'Dòng 1: $N, K$ ($1 \\le K \\le N$). $N$ dòng tiếp theo: các số $x_i$ phân biệt trong $[1, 10^9]$.', 'Số năm ít nhất.',
  'Chia thời gian thành các khối 12 năm, tổ tiên $x$ thuộc khối $\\lceil x/12 \\rceil$. Bessie nhảy một lần về đầu khối xa nhất rồi đi dần về hiện tại, tốn $12 \\cdot max$ năm. Mỗi lần nhảy còn lại bỏ qua được một khoảng trống giữa hai khối cần thăm. Sắp xếp các khoảng trống giảm dần và bỏ qua $K-1$ khoảng lớn nhất.',
  'Portals link the starts of Ox years, 12 years apart. Visit all ancestors with at most K jumps in the fewest years.')
p('green', 'USACO 2021 Feb Silver · Just Green Enough', 'medium', ['stack', 'counting'], 'dp', 'N ≤ 250', 'Đủ xanh', 'Just green enough',
  'Cho bảng $N \\times N$, mỗi ô có độ xanh từ 1 đến 200. Đếm số bảng con hình chữ nhật có giá trị nhỏ nhất **đúng bằng 100**.',
  'Dòng 1: $N$. $N$ dòng tiếp theo: mỗi dòng $N$ số.', 'Số bảng con thỏa mãn.',
  'Đáp án bằng (số bảng con có min $\\ge 100$) trừ (số bảng con có min $\\ge 101$). Mỗi phần là bài đếm hình chữ nhật toàn số 1: với mỗi hàng, giữ chiều cao cột $h_j$ rồi dùng ngăn xếp đơn điệu để cộng số hình chữ nhật kết thúc tại $(i, j)$. Độ phức tạp $O(N^2)$.',
  'Count the sub-rectangles whose minimum is exactly 100.')
p('soulmates', 'USACO 2022 Jan Silver · Searching for Soulmates', 'hard', ['greedy', 'bitmask', 'math'], 'greedy', 'N ≤ 10, giá trị ≤ 10¹⁸', 'Tìm bạn tri kỷ', 'Searching for soulmates',
  'Mỗi thao tác biến số $x$ thành $2x$, hoặc $x/2$ (nếu $x$ chẵn), hoặc $x + 1$. Cho $N$ cặp $(a, b)$. Với mỗi cặp, tìm số thao tác ít nhất để biến $a$ thành $b$.',
  'Dòng 1: $N$. $N$ dòng tiếp theo: $a, b$ ($1 \\le a, b \\le 10^{18}$).', '$N$ dòng, mỗi dòng một đáp án.',
  'Cách tối ưu là chia đôi trước rồi mới nhân đôi. Thử số lần chia đôi $a$ (nếu lẻ thì cộng 1 trước). Với mỗi giá trị $a\'$, thử tiền tố nhị phân $b\' = \\lfloor b / 2^j \\rfloor$ có $b\' \\ge a\'$: tốn $b\' - a\'$ phép cộng, $j$ phép nhân đôi và thêm số bit 1 trong $j$ bit cuối của $b$. Tổng cộng khoảng $60^2$ trường hợp.',
  'Operations: double, halve an even number, add one. Find the fewest operations turning a into b.')
p('frisbee', 'USACO 2022 Jan Silver · Cow Frisbee', 'easy', ['stack'], 'stl', 'N ≤ 30 000', 'Ném đĩa', 'Cow frisbee',
  '$N$ con bò có chiều cao là một hoán vị $h_1, \\dots, h_N$ của $1..N$, đứng thành hàng. Hai con ở vị trí $i < j$ ném đĩa được cho nhau khi mọi con đứng giữa đều thấp hơn $\\min(h_i, h_j)$. Khoảng cách của cặp là $j - i + 1$. Tính tổng khoảng cách của mọi cặp ném được.',
  'Dòng 1: $N$. Dòng 2: $h_1, \\dots, h_N$.', 'Tổng khoảng cách.',
  'Duyệt từ trái sang phải với ngăn xếp giảm dần. Con bò mới ném được với mọi con thấp hơn nó bị lấy ra khỏi ngăn xếp, và với con đầu tiên cao hơn nó.',
  'Two cows can play if everyone between them is shorter than both. Sum the distances j-i+1 over all such pairs.')
p('veg3', 'JOI 2019 Final · Growing Vegetables is Fun 3', 'hard', ['dp'], 'dp', 'N ≤ 400', 'Vườn rau vui vẻ 3', 'Growing vegetables is fun 3',
  'Có $N$ chậu cây xếp thành hàng, mỗi cây có lá đỏ `R`, xanh `G` hoặc vàng `Y`. Mỗi thao tác đổi chỗ hai cây ở hai chậu **kề nhau**. Tìm số thao tác ít nhất để không có hai cây cùng màu đứng cạnh nhau.',
  'Dòng 1: $N$. Dòng 2: xâu $S$ độ dài $N$.', 'Số thao tác ít nhất, hoặc $-1$ nếu không thể.',
  'Các cây cùng màu giữ nguyên thứ tự tương đối. Gọi $f[r][g][y][c]$ là số thao tác ít nhất khi đã xếp $r$ cây đỏ, $g$ cây xanh, $y$ cây vàng và cây cuối có màu $c$. Khi đặt cây tiếp theo ở vị trí gốc $p$, chi phí là số cây chưa xếp đứng trước $p$, tính bằng tổng dồn. Số trạng thái nhiều nhất khoảng $3 \\cdot 134^3$.',
  'Swap adjacent plants so that no two neighbours share a colour. Print the minimum swaps, or -1.')
p('stamps3', 'JOI 2020 Final · Collecting Stamps 3', 'hard', ['dp', 'interval-dp'], 'open-close-interval-dp', 'N ≤ 200, L ≤ 10⁹', 'Thu thập tem 3', 'Collecting stamps 3',
  'Một hồ nước chu vi $L$ mét. Con tem thứ $i$ ở cách điểm xuất phát $X_i$ mét theo chiều kim đồng hồ và chỉ lấy được nếu bạn tới đó trong vòng $T_i$ giây kể từ lúc bắt đầu. Bạn đi 1 mét mỗi giây, đi theo chiều nào và đổi chiều lúc nào cũng được. Tìm số tem nhiều nhất lấy được.',
  'Dòng 1: $N, L$. Dòng 2: $X_1 < X_2 < \\dots < X_N$ ($1 \\le X_i < L$). Dòng 3: $T_1, \\dots, T_N$ ($0 \\le T_i \\le 10^9$).', 'Số tem nhiều nhất.',
  'Các tem đã đi qua luôn là một đoạn liên tiếp quanh điểm xuất phát. Gọi $f[l][r][c][s]$ là thời gian ít nhất khi đã qua $l$ tem ngược chiều, $r$ tem xuôi chiều, lấy được $c$ tem, đang đứng ở đầu $s$. Mỗi trạng thái mở rộng sang trái hoặc phải. Độ phức tạp $O(N^3)$, dùng mảng lăn theo $l$.',
  'Walk around a circular lake; stamp i is available until time T_i. Maximise the number collected.')
p('snowball', 'JOI 2021 Final · Snowball', 'medium', ['binary-search', 'prefix-sum'], 'binary-search', 'N, Q ≤ 15 000', 'Quả cầu tuyết', 'Snowball',
  'Trên trục số phủ đầy tuyết có $N$ quả cầu tuyết ở các tọa độ $X_1 < X_2 < \\dots < X_N$. Trong $Q$ ngày, ngày thứ $j$ gió đẩy **mọi** quả cầu đi $W_j$ (âm là sang trái). Khi một quả cầu lăn qua một đoạn đơn vị còn tuyết, nó nặng thêm 1 và đoạn đó hết tuyết. Tính khối lượng của mỗi quả cầu sau $Q$ ngày, ban đầu đều bằng 0.',
  'Dòng 1: $N, Q$. Dòng 2: các $X_i$ ($|X_i| \\le 10^{12}$). $Q$ dòng tiếp theo: $W_j$ ($|W_j| \\le 10^{12}$).', '$N$ dòng, dòng thứ $i$ là khối lượng quả cầu $i$.',
  'Gọi $R_j, L_j$ là quãng xa nhất đã đi sang phải và sang trái sau $j$ ngày. Xét khoảng tuyết dài $d$ giữa hai quả cầu kề nhau: nếu $R_Q + L_Q \\le d$ thì mỗi bên ăn hết phần của mình. Ngược lại, tìm nhị phân ngày đầu tiên $R_j + L_j > d$; hướng gió ngày đó cho biết quả nào ăn nốt phần còn lại.',
  'All snowballs move together with the wind and collect the snow they roll over. Find the final weights.')
p('castella', 'JOI 2022 Final · Intercastellar', 'easy', ['prefix-sum', 'binary-search'], 'binary-search', 'N, Q ≤ 15 000', 'Cắt bánh castella', 'Intercastellar',
  'Một chiếc bánh dài được cắt sẵn thành $N$ miếng, miếng thứ $i$ từ trái sang dài $A_i$. Lặp lại: chọn miếng có độ dài chẵn ở **bên phải nhất** và cắt đôi nó tại chỗ, cho tới khi không còn miếng nào có độ dài chẵn. Trả lời $Q$ câu hỏi: sau khi xong, miếng thứ $X_j$ từ trái sang dài bao nhiêu?',
  'Dòng 1: $N$. $N$ dòng tiếp theo: $A_i$ ($\\le 10^9$). Dòng tiếp: $Q$. $Q$ dòng cuối: $X_j$ không giảm, $X_j \\le 10^{15}$ và không vượt quá số miếng.', '$Q$ dòng, mỗi dòng một độ dài.',
  'Miếng $A_i = 2^k \\cdot m$ ($m$ lẻ) trở thành $2^k$ miếng dài $m$ nằm liền nhau, thứ tự cắt không quan trọng. Tính tổng dồn số miếng rồi tìm nhị phân (hoặc dùng hai con trỏ vì $X_j$ không giảm).',
  'Even pieces are halved until all are odd. Report the length of the X-th piece for each query.')
p('selfstudy', 'JOI 2022 Final · Self Study', 'medium', ['binary-search', 'greedy'], 'binary-search-answer', 'N ≤ 15 000, M ≤ 10⁹', 'Tự học', 'Self study',
  'Học kỳ có $M$ tuần, mỗi tuần có $N$ tiết, tiết thứ $i$ là môn $i$. Ở mỗi tiết môn $i$, Bitaro hoặc **đi học** (môn $i$ tăng $A_i$ điểm hiểu bài), hoặc **nghỉ để tự học** một môn $j$ tùy chọn (môn $j$ tăng $B_j$). Ban đầu mọi môn đều 0 điểm. Tìm giá trị lớn nhất có thể của điểm môn **thấp nhất**.',
  'Dòng 1: $N, M$. Dòng 2: $A_1, \\dots, A_N$. Dòng 3: $B_1, \\dots, B_N$ (các số trong $[1, 10^9]$).', 'Điểm thấp nhất lớn nhất có thể.',
  'Tìm nhị phân đáp án $x$. Trong tiết môn $i$, học môn $i$ được $\\max(A_i, B_i)$, đặt là $A_i$. Môn $i$ cần $c = \\lceil x / A_i \\rceil$ tiết. Nếu $c \\le M$ thì thừa $M - c$ tiết cho môn khác; ngược lại cần thêm $\\lceil (x - M A_i)/B_i \\rceil$ tiết. $x$ đạt được khi tổng thừa ≥ tổng thiếu. Chú ý tràn số.',
  'In each class slot attend it or self-study any course. Maximise the minimum comprehension level.')
p('stones2', 'JOI 2023 Final · Stone Arranging 2', 'easy', ['greedy', 'stl'], 'stl', 'N ≤ 20 000', 'Xếp sỏi 2', 'Stone arranging 2',
  'Đặt lần lượt $N$ viên sỏi thành hàng từ trái sang phải, viên $i$ có màu $A_i$. Khi đặt viên $i$, nếu trong các viên trước đó có viên **hiện đang** cùng màu $A_i$, gọi $j$ là viên gần nhất như vậy, thì mọi viên từ $j+1$ đến $i-1$ được sơn thành màu $A_i$. In màu của các viên sau khi đặt xong.',
  'Dòng 1: $N$. $N$ dòng tiếp theo: $A_i$ ($\\le 10^9$).', '$N$ dòng, dòng thứ $i$ là màu cuối cùng của viên $i$.',
  'Viên đầu tiên không bao giờ bị sơn lại, nên tới lần xuất hiện cuối cùng của màu $A_1$, mọi viên từ 1 tới đó đều có màu $A_1$. Phần phía sau độc lập với phần này. Vậy chỉ cần nhảy: từ $i$ tới lần xuất hiện cuối của $A_i$, tô màu $A_i$, rồi tiếp tục ở viên kế tiếp.',
  'Placing a stone repaints everything back to the nearest stone of the same colour. Print the final colours.')
p('roomtemp', 'JOI 2024 Final · Room Temperature', 'easy', ['sorting', 'math'], 'sorting', 'N ≤ 30 000, T ≤ 10⁹', 'Nhiệt độ phòng', 'Room temperature',
  'Có $N$ người, người $i$ thấy dễ chịu ở nhiệt độ $A_i$ khi không mặc áo khoác. Mỗi áo khoác mặc thêm làm nhiệt độ dễ chịu giảm $T$ độ, và mỗi người có thể mặc bao nhiêu áo cũng được. Khi phòng ở $x$ độ, mỗi người chọn số áo để độ lệch $|x - (A_i - kT)|$ nhỏ nhất. Chọn số nguyên $x$ để độ lệch **lớn nhất** trong mọi người là nhỏ nhất, và in giá trị đó.',
  'Dòng 1: $N, T$ ($N \\ge 2$). Dòng 2: $A_1, \\dots, A_N$ ($\\le 10^9$).', 'Độ lệch lớn nhất nhỏ nhất có thể.',
  'Có thể chọn $x$ thấp tùy ý, nên chỉ $A_i \\bmod T$ là quan trọng: đặt các số dư lên đường tròn chu vi $T$. Cung ngắn nhất chứa mọi điểm dài $T - g$, với $g$ là khoảng trống lớn nhất giữa hai điểm kề nhau. Đặt $x$ ở giữa cung, đáp án là $\\lceil (T-g)/2 \\rceil$.',
  'Each jacket lowers the ideal temperature by T. Choose an integer room temperature minimising the maximum discomfort.')
p('splitseq', 'APIO 2014 · Split the Sequence', 'hard', ['dp', 'convex-hull-trick'], 'convex-hull-trick', 'n ≤ 20 000, k ≤ 200', 'Chia dãy số', 'Split the sequence',
  'Cho dãy $n$ số nguyên không âm. Bạn thực hiện đúng $k$ lần cắt: mỗi lần chọn một khối có ít nhất hai phần tử, cắt nó thành hai khối liên tiếp không rỗng, và được số điểm bằng **tích tổng** của hai khối mới. Tìm tổng điểm lớn nhất. (Đề gốc còn yêu cầu in vị trí các lần cắt; ở đây chỉ cần in điểm.)',
  'Dòng 1: $n, k$ ($k + 1 \\le n$). Dòng 2: $n$ số trong $[0, 10^4]$.', 'Tổng điểm lớn nhất.',
  'Tổng điểm không phụ thuộc thứ tự cắt, mà bằng tổng tích đôi một của các khối cuối cùng. Với tổng dồn $s$: $f_t[i] = \\max_j f_{t-1}[j] + s_j (s_i - s_j)$. Mỗi $j$ là một đường thẳng hệ số góc $s_j$, truy vấn tại $s_i$ tăng dần, nên dùng bao lồi với hàng đợi. Chú ý các $s_j$ bằng nhau. Độ phức tạp $O(nk)$.',
  'Split the sequence k times, each time scoring the product of the two new block sums. Print the maximum score.')
p('dispatch', 'APIO 2012 · Dispatching', 'hard', ['tree', 'heap', 'small-to-large'], 'trees', 'N ≤ 15 000, M ≤ 10⁹', 'Điều phái ninja', 'Dispatching',
  'Một bang ninja có cấu trúc cây: ninja 1 là thủ lĩnh, ninja $i$ khác có cấp trên $B_i < i$. Bạn chọn một ninja làm **quản lý** và cử đi một nhóm ninja thuộc cây con của người quản lý (có thể gồm cả quản lý hoặc không), sao cho tổng lương các ninja được cử không quá $M$. Mức hài lòng bằng (số ninja được cử) × (năng lực lãnh đạo của quản lý). Tìm mức hài lòng lớn nhất.',
  'Dòng 1: $N, M$. Dòng thứ $i$ trong $N$ dòng tiếp theo: $B_i, C_i, L_i$ là cấp trên (0 với thủ lĩnh), lương ($1 \\le C_i \\le M$) và năng lực lãnh đạo ($1 \\le L_i \\le 10^9$).', 'Mức hài lòng lớn nhất.',
  'Với mỗi quản lý, nên chọn các ninja lương thấp nhất trong cây con. Mỗi đỉnh giữ một max-heap các ninja đang chọn; gộp heap của con vào cha theo kiểu nhỏ vào lớn, khi tổng lương vượt $M$ thì bỏ người lương cao nhất. Người đã bị bỏ sẽ không bao giờ được chọn lại ở tổ tiên. Độ phức tạp $O(N \\log^2 N)$.',
  'Pick a manager and a group from the subtree within the salary budget. Maximise group size times leadership.')
p('sculptures', 'APIO 2015 · Bali Sculptures', 'hard', ['dp', 'greedy', 'bitmask'], 'dp', 'N ≤ 100; hoặc N ≤ 2000 và A = 1', 'Tượng ở Bali', 'Bali sculptures',
  'Có $N$ bức tượng dọc con đường, bức thứ $i$ có tuổi $Y_i$. Chia chúng thành $X$ nhóm liên tiếp, $A \\le X \\le B$. Tính tổng tuổi mỗi nhóm rồi lấy **OR theo bit** của các tổng đó. Tìm giá trị nhỏ nhất có thể.',
  'Dòng 1: $N, A, B$ ($1 \\le A \\le B \\le N$). Dòng 2: $Y_1, \\dots, Y_N$ ($0 \\le Y_i \\le 10^9$). Nếu $N > 100$ thì $A = 1$.', 'Giá trị OR nhỏ nhất.',
  'Tham lam từ bit cao xuống thấp: thử giữ bit đó bằng 0, kiểm tra có cách chia mà mọi tổng nhóm chỉ dùng các bit được phép không. Với $N \\le 100$: $d[i][k]$ là chia được $i$ tượng đầu thành $k$ nhóm hay không. Với $A = 1$: chỉ cần $d[i]$ là số nhóm ít nhất, rồi so với $B$. Độ phức tạp $O(N^3 \\log)$ hoặc $O(N^2 \\log)$.',
  'Split into between A and B consecutive groups to minimise the bitwise OR of the group sums.')
p('rivers', 'IOI 2005 · Rivers', 'hard', ['tree', 'dp'], 'trees', 'n ≤ 100, k ≤ 50', 'Những dòng sông', 'Rivers',
  'Các con sông tạo thành một cây có gốc là làng 0, nơi có sẵn một xưởng cưa. Làng $i$ mỗi năm đốn $W_i$ tấn gỗ; làng ngay phía hạ lưu là $V_i$, cách $D_i$ km. Gỗ trôi về hạ lưu và được xử lý ở xưởng cưa đầu tiên gặp phải (kể cả ngay tại làng đó). Mỗi tấn gỗ trôi một km tốn 1 xu. Được xây thêm $k$ xưởng cưa ở các làng khác làng 0. Tìm tổng chi phí nhỏ nhất.',
  'Dòng 1: $n, k$ ($1 \\le k \\le n$). Dòng thứ $i$ trong $n$ dòng tiếp theo: $W_i, V_i, D_i$.', 'Chi phí nhỏ nhất (vừa 32 bit có dấu).',
  'Quy hoạch động trên cây: $f[v][a][j]$ là chi phí nhỏ nhất của cây con $v$ khi xưởng gần nhất phía hạ lưu là tổ tiên $a$ và xây $j$ xưởng trong cây con. Ở $v$ hoặc xây xưởng (các con dùng $a = v$), hoặc không (trả $W_v \\cdot dist(v, a)$). Gộp các con bằng cái túi theo $j$.',
  'Place k extra sawmills on a river tree to minimise the cost of floating wood to the first mill downstream.')
p('sails', 'IOI 2007 · Sails', 'hard', ['greedy', 'fenwick'], 'fenwick', 'N ≤ 15 000, H ≤ 10⁵', 'Cánh buồm', 'Sails',
  'Con tàu có $N$ cột buồm. Cột thứ $i$ cao $H_i$ đốt và phải treo đúng $K_i$ cánh buồm, mỗi cánh chiếm một đốt, mỗi đốt tối đa một cánh. Độ kém hiệu quả của một cánh buồm là số cánh buồm ở **cùng độ cao** trên các cột phía sau nó. Tìm tổng độ kém hiệu quả nhỏ nhất.',
  'Dòng 1: $N$. $N$ dòng tiếp theo: $H_i, K_i$ ($1 \\le K_i \\le H_i$), từ mũi tàu đến đuôi tàu.', 'Tổng nhỏ nhất.',
  'Độ cao có $c$ cánh buồm đóng góp $c(c-1)/2$, nên thứ tự các cột không quan trọng. Xét các cột theo chiều cao tăng dần, mỗi cột đặt buồm vào $K_i$ độ cao đang có ít buồm nhất. Giữ dãy đếm không tăng: cần cộng 1 cho $K_i$ phần tử cuối; nếu ranh giới rơi vào giữa một nhóm bằng nhau thì cộng vào đầu nhóm đó để dãy vẫn không tăng. Dùng Fenwick cộng đoạn và tìm nhị phân.',
  'Each mast holds K sails on H slots. Minimise the number of pairs of sails at equal height.')
p('mecho', 'IOI 2009 · Mecho', 'medium', ['bfs', 'binary-search'], 'binary-search-answer', 'N ≤ 250, S ≤ 1000', 'Gấu Mecho', 'Mecho',
  'Gấu Mecho đang ăn mật thì đàn ong phát hiện. Khu rừng là lưới $N \\times N$: `T` là cây, `G` là cỏ, `H` là tổ ong, `M` là chỗ Mecho (cũng là cỏ), `D` là nhà của Mecho. Mỗi phút xảy ra lần lượt:\n\n1. Mecho hoặc tiếp tục ăn cả phút, hoặc rời đi và từ đó mỗi phút đi tối đa $S$ bước sang các ô cỏ kề cạnh (hoặc vào nhà).\n2. Ong lan từ mọi ô đang có ong sang các ô cỏ kề cạnh. Ong không vào được ô cây và nhà của Mecho.\n\nMecho không được vào ô có ong, và bị bắt nếu ong lan tới ô nó đang đứng. Tìm số phút nhiều nhất Mecho có thể ăn tiếp mà vẫn về nhà an toàn.',
  'Dòng 1: $N, S$. $N$ dòng tiếp theo: bản đồ.', 'Số phút nhiều nhất, hoặc $-1$ nếu không thể về nhà.',
  'BFS nhiều nguồn từ các tổ ong để biết phút ong tới mỗi ô. Tìm nhị phân số phút chờ $w$: BFS từ `M`, ô cách $t$ bước đi được nếu $w + \\lfloor t / S \\rfloor$ nhỏ hơn phút ong tới. $w$ khả thi khi tới được `D`. Độ phức tạp $O(N^2 \\log N)$.',
  'Bees spread one cell per minute and Mecho moves S steps per minute. Find the longest he can keep eating and still get home.')

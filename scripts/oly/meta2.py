# Batch 2 metadata (USACO Silver, IOI 1998–2015, JOI Final, VOI). Same fields as meta.py.
from meta import P, p, EXAM_OF

EXAM_OF['VOI'] = 'voi'

p('sgame', 'VOI 2008 · Trò chơi với dãy số', 'easy', ['two-pointers', 'sorting'], 'two-pointers', 'n ≤ 30 000, |giá trị| ≤ 10⁹',
  'Trò chơi với dãy số', 'Game with sequences',
  'Có hai dãy số nguyên $b_1, \\dots, b_n$ và $c_1, \\dots, c_n$. Bạn chọn một số $b_i$ của dãy thứ nhất và một số $c_j$ của dãy thứ hai, điểm nhận được là $|b_i + c_j|$. Hãy tìm điểm **nhỏ nhất** có thể.',
  'Dòng 1: $n$. Dòng 2: $n$ số $b_i$. Dòng 3: $n$ số $c_j$.', 'Giá trị nhỏ nhất của $|b_i + c_j|$.',
  'Sắp xếp hai dãy. Với mỗi $b_i$ tăng dần, số $c_j$ làm $b_i + c_j$ gần 0 nhất dịch dần về trái, nên dùng hai con trỏ (hoặc tìm kiếm nhị phân $-b_i$ trong dãy $c$). Độ phức tạp $O(n \\log n)$.',
  'Pick one number from each sequence to minimise |b_i + c_j|.')

p('seq198', 'VOI 2016 · SEQ198', 'hard', ['dp', 'bitmask'], 'dp-bitmask', 'n ≤ 2000, |aᵢ| ≤ 10⁹',
  'Dãy số 198', 'SEQ198',
  'Cho dãy $n$ số nguyên $a_1, \\dots, a_n$ (có thể trùng nhau). Hãy xoá đi **ít phần tử nhất** để trong các phần tử còn lại, không có hai phần tử nào có hiệu (lấy trị tuyệt đối) bằng $1$, $8$ hoặc $9$.',
  'Dòng 1: $n$. Dòng 2: $n$ số nguyên.', 'Số phần tử ít nhất cần xoá.',
  'Các phần tử bằng nhau thì giữ cả hoặc xoá cả, nên chỉ cần xét các giá trị khác nhau kèm số lần xuất hiện. Duyệt giá trị tăng dần, lưu trạng thái là bitmask 9 bit cho biết các giá trị $v, v-1, \\dots, v-8$ có được giữ hay không. Được giữ $v$ khi $v-1$, $v-8$, $v-9$ đều không được giữ. Có $2^9$ trạng thái, độ phức tạp $O(n \\cdot 512)$.',
  'Delete as few elements as possible so that no two remaining elements differ by 1, 8 or 9.')

p('polygon', 'IOI 1998 · Polygon', 'hard', ['dp', 'interval-dp'], 'dp', '3 ≤ n ≤ 50',
  'Trò chơi đa giác', 'Polygon',
  'Một đa giác có $n$ đỉnh, mỗi đỉnh ghi một số nguyên, mỗi cạnh ghi một phép toán: `t` (cộng) hoặc `x` (nhân). Các cạnh đánh số $1..n$, cạnh $i$ nối đỉnh $i-1$ và đỉnh $i$ (cạnh 1 nối đỉnh $n$ với đỉnh 1).\n\nNước đi đầu tiên: xoá một cạnh bất kỳ. Sau đó lặp lại: chọn một cạnh $E$ nối hai đỉnh $V_1, V_2$, thay hai đỉnh này bằng một đỉnh mới có giá trị là kết quả của phép toán trên $E$ áp dụng cho $V_1, V_2$. Trò chơi kết thúc khi chỉ còn một đỉnh, điểm là giá trị của đỉnh đó.\n\nHãy tìm điểm cao nhất có thể, và **mọi** cạnh có thể xoá ở nước đầu để đạt điểm đó. Mọi giá trị trung gian đều vừa số nguyên 64 bit.',
  'Dòng 1: $n$. Dòng 2: $2n$ mục xen kẽ: phép toán của cạnh 1, giá trị đỉnh 1, phép toán của cạnh 2, giá trị đỉnh 2, …',
  'Dòng 1: điểm cao nhất. Dòng 2: các số hiệu cạnh (tăng dần) mà xoá ở nước đầu có thể đạt điểm đó.',
  'Thử xoá từng cạnh, phần còn lại là một dãy. Quy hoạch động trên đoạn, lưu **cả giá trị lớn nhất và nhỏ nhất** của mỗi đoạn, vì phép nhân hai số âm nhỏ nhất có thể cho kết quả lớn nhất. Độ phức tạp $O(n^4)$, đủ nhanh với $n \\le 50$ (có thể giảm còn $O(n^3)$ bằng cách nhân đôi vòng).',
  'Remove one edge of a polygon whose edges are + or ×, then merge vertices; maximise the final value and list every first edge that achieves it.')

p('flowers', 'IOI 1999 · Little Shop of Flowers', 'medium', ['dp'], 'dp', 'F ≤ V ≤ 100',
  'Cửa hàng hoa nhỏ', 'Little shop of flowers',
  'Có $F$ bó hoa (đánh số $1..F$) và $V$ lọ hoa xếp thành hàng ($1..V$), $F \\le V$. Phải cắm mỗi bó vào một lọ khác nhau, và **giữ đúng thứ tự**: nếu $i < j$ thì bó $i$ nằm ở lọ bên trái bó $j$. Cắm bó $i$ vào lọ $j$ được $A_{ij}$ điểm thẩm mỹ (có thể âm). Lọ trống được 0 điểm. Tìm tổng điểm lớn nhất.',
  'Dòng 1: $F$ $V$. $F$ dòng tiếp theo, mỗi dòng $V$ số $A_{ij}$ trong $[-50, 50]$.', 'Tổng điểm thẩm mỹ lớn nhất.',
  '$f[i][j]$ = điểm tốt nhất khi đã cắm $i$ bó đầu vào $j$ lọ đầu: $f[i][j] = \\max(f[i][j-1],\\ f[i-1][j-1] + A_{ij})$. Độ phức tạp $O(FV)$.',
  'Place F ordered bouquets into V ordered vases to maximise the total aesthetic value.')

p('postoffice', 'IOI 2000 · Post Office', 'hard', ['dp'], 'dp-optimization', 'V ≤ 300, P ≤ 30',
  'Bưu điện', 'Post office',
  'Có $V$ ngôi làng nằm trên một con đường thẳng, toạ độ nguyên khác nhau, cho theo thứ tự tăng dần. Cần xây $P$ bưu điện tại $P$ làng. Tìm cách đặt sao cho **tổng khoảng cách** từ mỗi làng tới bưu điện gần nó nhất là nhỏ nhất.',
  'Dòng 1: $V$ $P$. Dòng 2: $V$ toạ độ tăng dần, mỗi số trong $[1, 10000]$.', 'Tổng khoảng cách nhỏ nhất.',
  'Mỗi bưu điện phục vụ một đoạn liên tiếp các làng, và đặt ở trung vị của đoạn là tốt nhất. Gọi $w(i,j)$ là chi phí một bưu điện cho làng $i..j$, tính được $w(i,j) = w(i,j-1) + x_j - x_{\\lfloor (i+j)/2 \\rfloor}$. Sau đó $f[p][j] = \\min_k f[p-1][k] + w(k+1, j)$. Độ phức tạp $O(PV^2)$; có thể tối ưu bằng Knuth.',
  'Build P post offices in V villages on a line to minimise the total distance from each village to its nearest office.')

p('trail', 'IOI 2003 · Trail Maintenance', 'medium', ['graph', 'mst'], 'mst', 'N ≤ 200, W ≤ 6000',
  'Bảo trì đường mòn', 'Trail maintenance',
  'Có $N$ cánh đồng, ban đầu không có đường mòn nào. Mỗi tuần, đàn bò khám phá thêm một đường mòn hai chiều nối hai cánh đồng với độ dài cho trước. Cuối mỗi tuần, người nông dân muốn chọn một tập đường mòn đã biết để mọi cánh đồng đều đi tới được nhau và **tổng độ dài nhỏ nhất**. In tổng đó sau mỗi tuần, hoặc $-1$ nếu chưa thể nối hết các cánh đồng.',
  'Dòng 1: $N$ $W$. $W$ dòng tiếp theo, dòng thứ $i$ gồm $u$ $v$ $\\ell$: đường mòn khám phá ở tuần $i$ ($1 \\le \\ell \\le 10000$, có thể $u = v$ hoặc trùng cạnh).',
  '$W$ dòng, dòng thứ $i$ là tổng độ dài nhỏ nhất sau tuần $i$ hoặc $-1$.',
  'Một cạnh không nằm trong cây khung nhỏ nhất hiện tại sẽ không bao giờ cần dùng nữa. Vì vậy chỉ giữ tối đa $N-1$ cạnh của cây khung; mỗi tuần thêm cạnh mới rồi chạy Kruskal trên $\\le N$ cạnh. Độ phức tạp $O(W \\cdot N \\log N)$.',
  'After each new edge, print the weight of the minimum spanning tree of the graph so far, or -1.')

p('phidias', 'IOI 2004 · Phidias', 'medium', ['dp'], 'dp', 'W, H ≤ 300, N ≤ 200',
  'Cắt tấm đá', 'Phidias',
  'Nhà điêu khắc có một tấm đá hình chữ nhật $W \\times H$ và cần $N$ loại tấm nhỏ kích thước $w_i \\times h_i$ (mỗi loại cần bao nhiêu tấm cũng được, kể cả 0). Mỗi lần cắt, ông chọn một tấm và cắt thẳng **hết chiều ngang hoặc hết chiều dọc** thành hai tấm có cạnh nguyên. Không được xoay tấm. Phần đá không thuộc tấm nhỏ cần dùng nào là phần thừa. Tìm diện tích phần thừa nhỏ nhất.',
  'Dòng 1: $W$ $H$. Dòng 2: $N$. $N$ dòng tiếp theo: $w_i$ $h_i$.', 'Diện tích thừa nhỏ nhất.',
  '$f[w][h]$ = phần thừa nhỏ nhất của tấm $w \\times h$: bằng 0 nếu là một tấm cần dùng, ngược lại là $\\min$ của $w \\cdot h$ (bỏ cả tấm), mọi cách cắt dọc $f[c][h] + f[w-c][h]$ và mọi cách cắt ngang. Độ phức tạp $O(WH(W+H))$.',
  'Cut a W×H marble slab with guillotine cuts into wanted plates; minimise the wasted area.')

p('mayan', 'IOI 2006 · Deciphering the Mayan Writing', 'easy', ['string', 'sliding-window'], 'two-pointers', 'g ≤ 3000, |S| ≤ 300 000',
  'Giải mã chữ Maya', 'Deciphering the Mayan writing',
  'Một từ $W$ gồm $g$ ký tự được viết trong văn bản $S$ nhưng các ký tự có thể bị **đảo thứ tự tuỳ ý**. Hãy đếm số vị trí trong $S$ mà đoạn con dài $g$ bắt đầu ở đó là một hoán vị của $W$. Ký tự là chữ cái Latin, phân biệt hoa thường.',
  'Dòng 1: $g$ và $|S|$. Dòng 2: $W$. Dòng 3: $S$.', 'Số vị trí thoả mãn.',
  'Cửa sổ trượt độ dài $g$: duy trì số lần xuất hiện của 52 ký tự trong cửa sổ và số ký tự đang lệch so với $W$. Mỗi bước dịch cửa sổ chỉ cập nhật hai ký tự. Độ phức tạp $O(|S| + g)$.',
  'Count the substrings of S that are permutations of W.')

p('garage', 'IOI 2009 · Garage', 'easy', ['simulation', 'queue'], 'stl', 'N ≤ 100, M ≤ 2000',
  'Bãi đỗ xe', 'Garage',
  'Bãi xe có $N$ chỗ đánh số $1..N$, chỗ $s$ có đơn giá $R_s$. Có $M$ xe, xe $k$ nặng $W_k$. Mỗi khi một xe đến, nó đỗ vào **chỗ trống có số nhỏ nhất**; nếu hết chỗ, xe xếp hàng chờ ở cổng (đến trước vào trước). Khi một xe rời đi, xe đầu hàng chờ (nếu có) vào ngay chỗ trống có số nhỏ nhất. Mỗi xe trả tiền đúng một lần, bằng $R_s \\cdot W_k$ với $s$ là chỗ nó đỗ. Tính tổng tiền thu được.',
  'Dòng 1: $N$ $M$. $N$ dòng: $R_s$. $M$ dòng: $W_k$. $2M$ dòng: sự kiện, số dương $k$ là xe $k$ đến, số âm $-k$ là xe $k$ rời đi (xe rời đi luôn đang đỗ trong bãi).',
  'Tổng tiền.', 'Mô phỏng trực tiếp với một hàng đợi; mỗi lần đỗ duyệt tìm chỗ trống nhỏ nhất trong $O(N)$.',
  'Simulate a parking garage with a FIFO waiting queue and compute the total revenue.')

p('boxes', 'IOI 2015 · Boxes with Souvenirs', 'hard', ['greedy', 'dp'], 'greedy', 'N ≤ 60 000, L ≤ 10⁹',
  'Hộp quà lưu niệm', 'Boxes with souvenirs',
  'Một đường tròn dài $L$, các vị trí $0, 1, \\dots, L-1$. Kho quà ở vị trí $0$. Có $N$ đội ở các vị trí $p_1 \\le \\dots \\le p_N$, mỗi đội cần một hộp quà. Bạn mang được tối đa $K$ hộp mỗi chuyến, đi một đơn vị mất một giây theo chiều nào cũng được. Bắt đầu và kết thúc ở kho. Tìm thời gian ít nhất để giao hết quà.',
  'Dòng 1: $N$ $K$ $L$. Dòng 2: $N$ vị trí $p_i$ (đã sắp xếp, $0 \\le p_i < L$).', 'Thời gian ít nhất.',
  'Mỗi chuyến phục vụ một đoạn liên tiếp các đội. Chuyến chỉ đi một phía tốn $2p$ hoặc $2(L-p)$; đi hết vòng tốn $L$, và tối ưu có không quá một chuyến đi hết vòng. Gọi $left[i] = left[i-K] + 2p_i$ (giao $i$ đội đầu bằng các chuyến bên trái), $right$ tương tự. Đáp án là $\\min$ của $left[i] + right[i+1]$ và $left[i] + L + right[i+K+1]$.',
  'Deliver souvenirs on a circle with capacity K per trip; minimise the total time.')

p('veg4', 'JOI 2021 Final · Growing Vegetables is Fun 4', 'medium', ['greedy', 'prefix-sum'], 'difference-array', 'N ≤ 60 000, Aᵢ ≤ 10⁹',
  'Trồng rau thật vui 4', 'Growing vegetables is fun 4',
  'Có $N$ cây rau, cây $i$ cao $A_i$. Mỗi lần tưới, bạn chọn một đoạn liên tiếp $[l, r]$ và mọi cây trong đoạn cao thêm 1. Cần tưới ít lần nhất để dãy chiều cao có dạng **núi**: tồn tại $k$ sao cho $A_1 < A_2 < \\dots < A_k$ và $A_k > A_{k+1} > \\dots > A_N$.',
  'Dòng 1: $N$. Dòng 2: $A_1, \\dots, A_N$.', 'Số lần tưới ít nhất.',
  'Với mảng hiệu, mỗi lần tưới tăng một phần tử hiệu ở bên trái đỉnh và giảm một phần tử ở bên phải. Gọi $L_k = \\sum_{i \\le k} \\max(0, A_{i-1} - A_i + 1)$ là tổng lượng cần nâng ở sườn trái và $R_k$ tương tự ở sườn phải. Với đỉnh $k$, đáp án là $\\max(L_k, R_k)$ vì hai sườn có thể ghép chung các lần tưới. Lấy $\\min$ theo $k$.',
  'Minimum range +1 operations to make the array strictly increasing then strictly decreasing.')

p('neckties', 'JOI 2020 Final · Just Long Neckties', 'medium', ['greedy', 'sorting', 'prefix-sum'], 'sorting', 'N ≤ 50 000',
  'Cà vạt thật dài', 'Just long neckties',
  'Có $N+1$ chiếc cà vạt dài $A_1, \\dots, A_{N+1}$ và $N$ người, cà vạt của người $j$ dài $B_j$. Với mỗi $k$, bỏ cà vạt thứ $k$ đi rồi chia $N$ chiếc còn lại cho $N$ người, mỗi người một chiếc. Độ khó chịu của một người nhận cà vạt dài $a$ là $\\max(a - B_j, 0)$, độ khó chịu chung là giá trị lớn nhất trong mọi người. Với mỗi $k = 1..N+1$, in độ khó chịu chung nhỏ nhất.',
  'Dòng 1: $N$. Dòng 2: $A_1..A_{N+1}$. Dòng 3: $B_1..B_N$.', '$N+1$ số trên một dòng.',
  'Sắp xếp $A$ và $B$; ghép theo thứ tự đã sắp là tối ưu. Khi bỏ phần tử thứ $i$ của $A$ đã sắp, các cặp trước $i$ ghép $A_j$ với $B_j$, các cặp sau ghép $A_{j+1}$ với $B_j$. Tính max tiền tố và max hậu tố của hai kiểu ghép, mỗi câu trả lời $O(1)$.',
  'For each removed tie, the minimum possible maximum of max(a - b, 0) over an optimal assignment.')

p('moocast', 'USACO 2016 Dec Silver · Moocast', 'easy', ['graph', 'bfs'], 'graph', 'N ≤ 200',
  'Bộ đàm của đàn bò', 'Moocast',
  'Có $N$ con bò, con $i$ đứng ở $(x_i, y_i)$ và có bộ đàm công suất $p_i$: nó gửi tin trực tiếp được tới con bò cách nó không quá $p_i$ (khoảng cách Euclid). Tin có thể chuyển tiếp qua nhiều con. Lưu ý quan hệ này **một chiều**. Nếu chọn đúng một con phát tin đầu tiên, tối đa bao nhiêu con bò (tính cả nó) nhận được tin?',
  'Dòng 1: $N$. $N$ dòng tiếp: $x_i$ $y_i$ $p_i$ ($0 \\le x, y \\le 25000$, $1 \\le p \\le 25000$).', 'Số con bò tối đa nhận được tin.',
  'Dựng đồ thị có hướng $i \\to j$ khi $(x_i - x_j)^2 + (y_i - y_j)^2 \\le p_i^2$ (so bình phương để tránh số thực). Từ mỗi đỉnh chạy DFS đếm số đỉnh đến được. $O(N^3)$ là đủ.',
  'Directed reachability: the most cows reachable from one broadcasting cow.')

p('breedcount', 'USACO 2015 Dec Silver · Breed Counting', 'easy', ['prefix-sum'], 'prefix-sum', 'N, Q ≤ 30 000',
  'Đếm giống bò', 'Breed counting',
  '$N$ con bò xếp hàng, mỗi con thuộc một trong ba giống $1, 2, 3$. Trả lời $Q$ câu hỏi: trong đoạn từ con thứ $a$ đến con thứ $b$ có bao nhiêu con mỗi giống?',
  'Dòng 1: $N$ $Q$. $N$ dòng: giống của từng con. $Q$ dòng: $a$ $b$.', 'Mỗi câu hỏi in một dòng ba số.',
  'Ba mảng cộng dồn, mỗi câu hỏi trả lời bằng hiệu hai tiền tố trong $O(1)$.',
  'Answer range-count queries for three breeds with prefix sums.')

p('sevens', 'USACO 2016 Jan Silver · Subsequences Summing to Sevens', 'easy', ['prefix-sum', 'number-theory'], 'prefix-sum', 'N ≤ 30 000',
  'Đoạn con có tổng chia hết cho 7', 'Subsequences summing to sevens',
  'Cho dãy $N$ số nguyên không âm. Tìm độ dài lớn nhất của một đoạn liên tiếp có tổng **chia hết cho 7**. In $0$ nếu không có.',
  'Dòng 1: $N$. $N$ dòng tiếp theo, mỗi dòng một số trong $[0, 10^6]$.', 'Độ dài lớn nhất.',
  'Đoạn $(i, j]$ có tổng chia hết cho 7 khi hai tổng tiền tố $S_i, S_j$ cùng số dư. Với mỗi số dư, ghi vị trí xuất hiện đầu tiên; đáp án là khoảng cách lớn nhất tới vị trí đầu tiên cùng số dư.',
  'Longest contiguous subarray whose sum is divisible by 7.')

p('angry', 'USACO 2016 Jan Silver · Angry Cows', 'medium', ['binary-search', 'greedy'], 'binary-search-answer', 'N ≤ 50 000',
  'Những chú bò giận dữ', 'Angry cows',
  'Có $N$ kiện cỏ trên trục số ở các toạ độ nguyên $x_i$. Bạn có $K$ con bò, mỗi con được bắn tới một toạ độ nguyên bất kỳ và nổ tung mọi kiện cỏ trong đoạn $[x - R, x + R]$. Tất cả dùng cùng bán kính nổ nguyên $R$. Tìm $R$ nhỏ nhất để nổ hết mọi kiện cỏ.',
  'Dòng 1: $N$ $K$. Dòng 2: $N$ toạ độ trong $[0, 10^9]$.', '$R$ nhỏ nhất.',
  'Chặt nhị phân $R$. Với $R$ cố định, tham lam: đặt con bò sao cho đoạn nổ bắt đầu đúng ở kiện cỏ trái nhất chưa nổ, phủ tới $x + 2R$, rồi lặp lại. Kiểm tra số bò cần $\\le K$.',
  'Binary search the blast radius; greedily cover sorted haybales with K intervals of length 2R.')

p('helpcross', 'USACO 2017 Feb Silver · Why Did the Cow Cross the Road', 'medium', ['greedy', 'priority-queue'], 'greedy', 'C, N ≤ 20 000',
  'Gà giúp bò qua đường', 'Why did the cow cross the road',
  'Có $C$ con gà, con $j$ rảnh đúng thời điểm $T_j$. Có $N$ con bò, con $i$ cần qua đường trong khoảng thời gian $[A_i, B_i]$. Một con gà giúp được một con bò nếu $A_i \\le T_j \\le B_i$, và mỗi con gà chỉ giúp tối đa một con bò, mỗi con bò cần tối đa một con gà. Tối đa bao nhiêu cặp gà–bò?',
  'Dòng 1: $C$ $N$. $C$ dòng: $T_j$. $N$ dòng: $A_i$ $B_i$.', 'Số cặp tối đa.',
  'Duyệt gà theo $T$ tăng dần; đưa các con bò có $A_i \\le T$ vào hàng đợi ưu tiên theo $B_i$, bỏ các con đã hết hạn ($B_i < T$), rồi ghép gà với con bò có $B_i$ nhỏ nhất. Lập luận đổi chỗ cho thấy tham lam này tối ưu.',
  'Greedy maximum matching between points and intervals using a priority queue.')

p('lifeguards', 'USACO 2018 Jan Silver · Lifeguards', 'medium', ['sweep-line', 'sorting'], 'sweep-line', 'N ≤ 30 000',
  'Nhân viên cứu hộ', 'Lifeguards',
  'Bể bơi mở cửa nhiều giờ. Có $N$ nhân viên cứu hộ, người $i$ trực trong khoảng $[s_i, t_i)$. Vì ngân sách, phải sa thải **đúng một** người. Tìm thời gian lớn nhất mà bể vẫn có ít nhất một người trực.',
  'Dòng 1: $N$. $N$ dòng: $s_i$ $t_i$ ($0 \\le s_i < t_i \\le 10^9$).', 'Tổng thời gian được trực lớn nhất.',
  'Quét các mốc thời gian theo thứ tự. Tính tổng thời gian có người trực, và với mỗi người là khoảng thời gian **chỉ một mình người đó** trực. Sa thải người có thời gian trực một mình ít nhất.',
  'Fire exactly one lifeguard to maximise the covered time; subtract the smallest "alone" time.')

p('rental', 'USACO 2018 Jan Silver · Rental Service', 'medium', ['greedy', 'sorting', 'prefix-sum'], 'greedy', 'N, M, R ≤ 30 000',
  'Dịch vụ cho thuê bò', 'Rental service',
  'Farmer John có $N$ con bò, con $i$ cho $c_i$ lít sữa mỗi ngày. Có $M$ cửa hàng, cửa hàng $j$ mua tối đa $q_j$ lít với giá $p_j$ mỗi lít. Có $R$ nông dân hàng xóm, người $k$ muốn thuê **một** con bò với giá $r_k$ mỗi ngày. Mỗi con bò hoặc được vắt sữa, hoặc cho thuê. Tìm số tiền lớn nhất mỗi ngày.',
  'Dòng 1: $N$ $M$ $R$. $N$ dòng: $c_i$. $M$ dòng: $q_j$ $p_j$. $R$ dòng: $r_k$.', 'Số tiền lớn nhất.',
  'Cho thuê thì nên cho thuê những con ít sữa nhất cho những người trả giá cao nhất. Sắp xếp bò giảm dần, tính doanh thu sữa khi vắt $i$ con đầu (bán tham lam cho cửa hàng giá cao trước) và tiền thuê khi cho thuê $j$ con cuối. Đáp án là $\\max_k$ của tổng hai phần.',
  'Split cows between milking (sell to the best-paying shops) and renting (to the best-paying neighbours).')

p('outofsorts', 'USACO 2018 Open Silver · Out of Sorts', 'medium', ['sorting'], 'sorting', 'N ≤ 30 000',
  'Lộn xộn', 'Out of sorts',
  'Bessie sắp xếp dãy $A$ gồm $N$ số bằng sắp xếp nổi bọt và kêu "moo" mỗi vòng:\n\n```\nsorted = false\nwhile (not sorted):\n   sorted = true\n   moo\n   for i = 0 to N-2:\n      if A[i+1] < A[i]:\n         swap A[i], A[i+1]\n         sorted = false\n```\n\nHỏi Bessie kêu "moo" bao nhiêu lần?',
  'Dòng 1: $N$. $N$ dòng tiếp: các phần tử của $A$ (có thể trùng nhau).', 'Số lần "moo".',
  'Mỗi vòng, một phần tử đứng sai chỗ dịch sang trái **đúng một** vị trí (còn sang phải thì đi xa tùy ý). Sắp xếp ổn định để biết vị trí đích của mỗi phần tử; đáp án là $1 + \\max(\\text{vị trí ban đầu} - \\text{vị trí đích})$.',
  'Count the passes of bubble sort: 1 + the largest leftward distance any element must travel.')

p('convention', 'USACO 2018 Dec Silver · Convention', 'medium', ['binary-search', 'greedy'], 'binary-search-answer', 'N ≤ 30 000',
  'Hội nghị bò', 'Convention',
  '$N$ con bò tới bến xe ở các thời điểm $t_i$. Có $M$ xe buýt, mỗi xe chở tối đa $C$ con ($M \\cdot C \\ge N$). Một xe có thể xuất phát lúc con bò cuối cùng lên xe tới. Thời gian chờ của một con là thời điểm xe xuất phát trừ thời điểm nó tới. Hãy xếp bò lên xe để **thời gian chờ lớn nhất** là nhỏ nhất.',
  'Dòng 1: $N$ $M$ $C$. Dòng 2: $N$ số $t_i$.', 'Thời gian chờ lớn nhất nhỏ nhất.',
  'Sau khi sắp xếp, mỗi xe chở một đoạn liên tiếp. Chặt nhị phân đáp án $W$: tham lam cho mỗi xe nhận bò tới khi đủ $C$ con hoặc con tiếp theo tới muộn hơn con đầu xe quá $W$; kiểm tra số xe dùng $\\le M$.',
  'Binary search the maximum waiting time; greedily fill buses in arrival order.')

p('icyperim', 'USACO 2019 Jan Silver · Icy Perimeter', 'easy', ['graph', 'flood-fill'], 'graph', 'N ≤ 500',
  'Chu vi kem', 'Icy perimeter',
  'Bản đồ $N \\times N$ gồm ký tự `#` (kem) và `.` (trống). Các ô `#` kề cạnh nhau tạo thành một **khối**. Diện tích một khối là số ô; chu vi là số cạnh ô của khối tiếp giáp với ô trống hoặc mép bản đồ. Tìm khối có diện tích lớn nhất; nếu nhiều khối cùng diện tích, chọn khối có chu vi nhỏ nhất. In diện tích và chu vi của nó.',
  'Dòng 1: $N$. $N$ dòng tiếp: bản đồ.', 'Diện tích và chu vi.',
  'Loang (BFS/DFS) từng khối. Mỗi ô của khối góp vào chu vi số hàng xóm (trong 4 hướng) không phải `#` hoặc nằm ngoài bản đồ.',
  'Flood fill: largest blob, ties broken by the smallest perimeter.')

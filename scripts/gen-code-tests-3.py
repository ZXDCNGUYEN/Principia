# Third batch: ~50 problems along the roadmap. Run from the project root.
# Writes src/data/codeProblems3.ts (statements + editorials), appends hidden tests to
# codeProblemTests.json and public samples (first test) to codeProblemSamples.json.
import json, random, math, sys, heapq
from collections import deque, Counter, defaultdict
sys.setrecursionlimit(1 << 20)
random.seed(20261218)
TP='src/data/codeProblemTests.json'; SP='src/data/codeProblemSamples.json'
tests=json.load(open(TP)); samples=json.load(open(SP))
PROBS=[]
def T(i,o): return {'stdin':i,'expectedOutput':o}
def P(id, diff, tags, lecture, limits, tvi, ten, svi, sen, ivi, ien, ovi, oen, evi, een, cases):
    PROBS.append(dict(id=id,difficulty=diff,tags=tags,lecture=lecture,limits=limits,title={'vi':tvi,'en':ten},
        statement={'vi':svi,'en':sen},input={'vi':ivi,'en':ien},output={'vi':ovi,'en':oen},editorial={'vi':evi,'en':een},_tests=cases))
R=random.randint
arr=lambda a:' '.join(map(str,a))

# ---------------------------------------------------------------- easy
def f(a): return T(f"{len(a)}\n{arr(a)}\n", f"{max(a)} {min(a)}\n")
P('max-min','easy',['io','array'],'complexity','n ≤ 10^5, |a_i| ≤ 10^9','Lớn nhất và nhỏ nhất','Maximum and minimum',
 'Cho dãy $n$ số nguyên. In ra số lớn nhất và số nhỏ nhất.','Given $n$ integers, print the maximum and the minimum.',
 'Dòng 1: $n$. Dòng 2: $n$ số nguyên.','Line 1: $n$. Line 2: $n$ integers.','Hai số: lớn nhất rồi nhỏ nhất.','Two numbers: max then min.',
 'Duyệt một lần, giữ hai biến `mx`, `mn`. Khởi tạo bằng phần tử đầu tiên (không phải 0) để đúng cả khi mọi số đều âm. $O(n)$.',
 'One pass keeping `mx` and `mn`, initialised with the first element. $O(n)$.',
 [f([3,1,4,1,5,9,2,6]),f([-5]),f([-3,-7,-1]),f([R(-10**9,10**9) for _ in range(50000)]),f([7]*1000)])

def f(s): return T(s+"\n", ("YES" if s==s[::-1] else "NO")+"\n")
P('palindrome','easy',['string'],'stl','|s| ≤ 10^6','Xâu đối xứng','Palindrome',
 'Cho xâu $s$ gồm chữ cái thường. Kiểm tra $s$ có đọc xuôi và ngược giống nhau không.','Check whether the lowercase string $s$ reads the same backwards.',
 'Một dòng chứa $s$.','One line with $s$.','`YES` hoặc `NO`.','`YES` or `NO`.',
 'So sánh $s_i$ với $s_{n-1-i}$ cho $i < n/2$, hoặc so sánh $s$ với `reverse(s)`. $O(n)$.','Compare $s_i$ with $s_{n-1-i}$. $O(n)$.',
 [f('abba'),f('abc'),f('a'),f('racecar'),f('ab'*60000),f('x'*60000+'y'+'x'*60000)])

def f(s): return T(s+"\n", f"{sum(map(int,s))}\n")
P('digit-sum','easy',['string','math'],'stl','số có tới $10^6$ chữ số','Tổng chữ số','Digit sum',
 'Cho số nguyên dương $N$ rất lớn (tối đa $10^6$ chữ số). Tính tổng các chữ số của $N$.','Given a huge positive integer $N$ (up to $10^6$ digits), print the sum of its digits.',
 'Một dòng chứa $N$.','One line with $N$.','Tổng các chữ số.','The digit sum.',
 'Không đọc được vào `long long`, hãy đọc thành **xâu** và cộng `c - \'0\'` của từng ký tự. $O(|N|)$.','Read it as a string and add `c - \'0\'`. $O(|N|)$.',
 [f('12345'),f('9'),f('1000000000000000000000'),f(''.join(str(R(0,9)) for _ in range(150000))+'7')])

MOD=10**9+7
def fib(n):
    a,b=0,1
    for _ in range(n): a,b=b,(a+b)%MOD
    return a
FIBS=[0,1]
for _ in range(10**6): FIBS.append((FIBS[-1]+FIBS[-2])%MOD)
def f(n): return T(f"{n}\n", f"{FIBS[n]}\n")
P('fibonacci-mod','easy',['dp','math'],'dp','n ≤ 10^6','Số Fibonacci','Fibonacci numbers',
 'Dãy Fibonacci: $F_0 = 0$, $F_1 = 1$, $F_n = F_{n-1} + F_{n-2}$. Tính $F_n \\bmod (10^9+7)$.','Compute $F_n \\bmod (10^9+7)$ where $F_0=0, F_1=1$.',
 'Một số $n$.','One integer $n$.','$F_n \\bmod 10^9+7$.','$F_n \\bmod 10^9+7$.',
 'Lặp $n$ lần với hai biến, lấy mod sau mỗi phép cộng để không tràn số. Đệ quy thường sẽ $O(2^n)$, quá chậm. $O(n)$.','Iterate with two variables, taking the modulo each step. $O(n)$.',
 [f(10),f(0),f(1),f(2),f(1000),f(999999),f(10**6)])

def divs(n):
    c=0;i=1
    while i*i<=n:
        if n%i==0: c+=1 if i*i==n else 2
        i+=1
    return c
def f(n): return T(f"{n}\n", f"{divs(n)}\n")
P('count-divisors','easy',['math'],'number-theory-cp','n ≤ 10^{12}','Đếm ước','Count divisors',
 'Đếm số ước nguyên dương của $n$.','Count the positive divisors of $n$.','Một số $n$.','One integer $n$.','Số ước của $n$.','The number of divisors.',
 'Ước đi theo cặp $(d, n/d)$ với $d \\le \\sqrt n$. Duyệt $d$ từ 1 đến $\\sqrt n$, cộng 2 cho mỗi cặp, cộng 1 nếu $d^2 = n$. $O(\\sqrt n)$ = $10^6$ bước.',
 'Divisors pair up as $(d, n/d)$ with $d \\le \\sqrt n$. $O(\\sqrt n)$.',
 [f(12),f(1),f(13),f(36),f(735134400),f(999999999989),f(963761198400)])

def f(a):
    s=sorted(set(a),reverse=True); return T(f"{len(a)}\n{arr(a)}\n", f"{s[1] if len(s)>1 else -1}\n")
P('second-largest','easy',['array','sorting'],'sorting','n ≤ 10^5','Số lớn thứ nhì','Second largest',
 'In ra giá trị **lớn thứ hai** trong dãy (các giá trị bằng nhau tính là một). Nếu không có, in $-1$.','Print the second largest **distinct** value, or $-1$.',
 'Dòng 1: $n$. Dòng 2: $n$ số nguyên dương.','Line 1: $n$. Line 2: $n$ positive integers.','Một số.','One number.',
 'Giữ hai biến `first > second`; khi gặp $x$: nếu $x >$ `first` thì dời `first` xuống `second`, nếu `first` $> x >$ `second` thì cập nhật `second`. Bẫy: các số bằng nhau. $O(n)$.',
 'Track `first > second`; equal values are a trap. $O(n)$.',
 [f([3,1,4,1,5,9]),f([5,5,5]),f([1,2]),f([R(1,10**9) for _ in range(50000)]),f([10**9]*49999+[1])])

def f(a):
    c=Counter(a);m=max(c.values());v=min(x for x in c if c[x]==m);return T(f"{len(a)}\n{arr(a)}\n", f"{v} {m}\n")
P('most-frequent','easy',['stl','map'],'stl','n ≤ 2·10^5, a_i ≤ 10^9','Giá trị xuất hiện nhiều nhất','Most frequent value',
 'Tìm giá trị xuất hiện nhiều lần nhất. Nếu nhiều giá trị cùng số lần, chọn giá trị nhỏ nhất.','Find the most frequent value (smallest on ties).',
 'Dòng 1: $n$. Dòng 2: $n$ số.','Line 1: $n$. Line 2: $n$ numbers.','Giá trị và số lần xuất hiện.','The value and its count.',
 'Đếm bằng `map<int,int>` (hoặc sắp xếp rồi đếm các đoạn bằng nhau). Duyệt `map` theo thứ tự tăng nên lấy được giá trị nhỏ nhất khi hoà. $O(n \\log n)$.',
 'Count with `map` or sort and count runs. $O(n \\log n)$.',
 [f([1,3,2,3,1,3]),f([7]),f([2,1,2,1]),f([R(1,1000) for _ in range(60000)]),f([R(1,10**9) for _ in range(60000)])])

def f(n): return T(f"{n}\n", bin(n)[2:]+"\n")
P('to-binary','easy',['math','bits'],'bitmask-bitset','0 ≤ n ≤ 10^{18}','Đổi sang nhị phân','To binary',
 'In biểu diễn nhị phân của $n$ (không có số 0 thừa ở đầu; $n = 0$ in `0`).','Print $n$ in binary without leading zeros.',
 'Một số $n$.','One integer $n$.','Một xâu nhị phân.','A binary string.',
 'Chia liên tiếp cho 2, ghi lại số dư rồi đảo ngược; hoặc duyệt bit từ 59 về 0. Nhớ trường hợp $n = 0$. $O(\\log n)$.','Repeated division by 2, then reverse. Mind $n = 0$.',
 [f(10),f(0),f(1),f(255),f(10**18),f(2**59)])

def f(s,k): return T(f"{k}\n{s}\n", ''.join(chr((ord(c)-97+k)%26+97) if c.islower() else c for c in s)+"\n")
P('caesar','easy',['string'],'stl','|s| ≤ 10^5, 0 ≤ k ≤ 10^9','Mật mã Caesar','Caesar cipher',
 'Dịch mỗi chữ cái thường trong $s$ đi $k$ vị trí theo vòng (z → a). Ký tự khác giữ nguyên.','Shift each lowercase letter by $k$ cyclically; keep other characters.',
 'Dòng 1: $k$. Dòng 2: xâu $s$ (có thể có dấu cách).','Line 1: $k$. Line 2: $s$ (may contain spaces).','Xâu sau khi mã hoá.','The encoded string.',
 'Ký tự mới là `(c - \'a\' + k) % 26 + \'a\'`. Lấy $k \\bmod 26$ trước để tránh tràn. Đọc cả dòng bằng `getline`. $O(|s|)$.','`(c - \'a\' + k) % 26 + \'a\'`; read the whole line.',
 [f('hello world',3),f('xyz',1),f('abc 123!',26),f(''.join(random.choice('abcdefghijklmnopqrstuvwxyz ') for _ in range(50000)),10**9)])

def f(a,b):
    lp=lambda y:y//4-y//100+y//400
    return T(f"{a} {b}\n", f"{lp(b)-lp(a-1)}\n")
P('leap-years','easy',['math'],'complexity','1 ≤ a ≤ b ≤ 10^{18}','Đếm năm nhuận','Count leap years',
 'Năm nhuận là năm chia hết cho 4 nhưng không chia hết cho 100, hoặc chia hết cho 400. Đếm số năm nhuận trong $[a, b]$.','Count leap years in $[a,b]$ (Gregorian rule).',
 'Hai số $a$, $b$.','Two integers $a$, $b$.','Số năm nhuận.','The count.',
 'Gọi $L(y) = \\lfloor y/4 \\rfloor - \\lfloor y/100 \\rfloor + \\lfloor y/400 \\rfloor$ là số năm nhuận trong $[1, y]$ (bao hàm–loại trừ). Đáp án $L(b) - L(a-1)$. $O(1)$; duyệt từng năm sẽ quá chậm.',
 'Inclusion–exclusion: $L(b) - L(a-1)$. $O(1)$.',
 [f(2000,2024),f(1900,1900),f(1,1),f(1,10**18),f(123456789,987654321987654321)])

def f(s):
    d=m=0
    for c in s:
        d+=1 if c=='(' else -1; m=max(m,d)
    return T(s+"\n", f"{m}\n")
def rb(n):
    s=[];d=0
    for i in range(n):
        if d==0 or (R(0,1) and d<n-i): s.append('(');d+=1
        else: s.append(')');d-=1
    s+=[')']*d; return ''.join(s)
P('bracket-depth','easy',['stack','string'],'stl','|s| ≤ 10^6','Độ sâu ngoặc','Bracket depth',
 'Cho dãy ngoặc **đúng** $s$. Tìm độ sâu lồng nhau lớn nhất.','Given a balanced bracket string, find the maximum nesting depth.',
 'Một dòng chứa $s$.','One line with $s$.','Một số.','One number.',
 'Giữ biến `d`: gặp `(` tăng, gặp `)` giảm; đáp án là giá trị lớn nhất của `d`. Không cần stack thật. $O(n)$.','Running depth counter; answer is its maximum.',
 [f('(()(()))'),f('()'),f('((((()))))'),f(rb(150000)),f('()'*60000)])

# ---------------------------------------------------------------- medium
def f(a,k):
    c=Counter({0:1});s=0;r=0
    for x in a:
        s+=x;r+=c[s-k];c[s]+=1
    return T(f"{len(a)} {k}\n{arr(a)}\n", f"{r}\n")
P('subarray-sum-k','medium',['prefix-sum','hashing'],'prefix-sum','n ≤ 2·10^5, |a_i| ≤ 10^4','Đếm đoạn con có tổng bằng k','Subarrays with sum k',
 'Đếm số đoạn con liên tiếp có tổng đúng bằng $k$ (phần tử có thể âm).','Count contiguous subarrays whose sum is exactly $k$ (values may be negative).',
 'Dòng 1: $n$, $k$. Dòng 2: $n$ số.','Line 1: $n$, $k$. Line 2: $n$ numbers.','Số đoạn con.','The count.',
 'Gọi $S_i$ là tổng tiền tố. Đoạn $(j, i]$ có tổng $k \\iff S_j = S_i - k$. Duyệt $i$, cộng số lần $S_i - k$ đã xuất hiện (dùng `unordered_map`/`map`), rồi tăng đếm của $S_i$. Nhớ khởi tạo đếm $S_0 = 0$ là 1. $O(n)$. Hai con trỏ **không** dùng được vì có số âm.',
 'Prefix sums + hash map counting $S_i - k$. Two pointers fail with negatives.',
 [f([1,1,1],2),f([1,-1,0],0),f([3],3),f([R(-3,3) for _ in range(60000)],0),f([R(-10**4,10**4) for _ in range(60000)],12345)])

def f(s):
    last={};l=0;b=0
    for i,c in enumerate(s):
        if c in last and last[c]>=l: l=last[c]+1
        last[c]=i;b=max(b,i-l+1)
    return T(s+"\n", f"{b}\n")
P('longest-unique','medium',['two-pointers','string'],'two-pointers','|s| ≤ 10^6','Xâu con dài nhất không lặp ký tự','Longest substring without repeats',
 'Tìm độ dài xâu con liên tiếp dài nhất của $s$ mà mọi ký tự đều khác nhau.','Find the longest substring with all distinct characters.',
 'Một dòng chứa $s$ (chữ cái thường).','One line with $s$.','Độ dài lớn nhất.','The maximum length.',
 'Cửa sổ trượt $[l, i]$: lưu vị trí xuất hiện gần nhất của mỗi ký tự; khi $s_i$ đã xuất hiện trong cửa sổ, nhảy $l$ tới sau vị trí đó. Mỗi chỉ số chỉ tiến, nên $O(n)$.',
 'Sliding window with last-seen positions. $O(n)$.',
 [f('abcabcbb'),f('bbbbb'),f('pwwkew'),f('a'),f(''.join(random.choice('abcdefghijklmnopqrstuvwxyz') for _ in range(150000))),f('abcdefghijklmnopqrstuvwxyz'*1000)])

def f(a,S):
    l=0;s=0;b=10**9
    for i,x in enumerate(a):
        s+=x
        while s>=S: b=min(b,i-l+1);s-=a[l];l+=1
    return T(f"{len(a)} {S}\n{arr(a)}\n", f"{b if b<10**9 else -1}\n")
P('min-window-sum','medium',['two-pointers'],'two-pointers','n ≤ 2·10^5, 1 ≤ a_i ≤ 10^4','Đoạn ngắn nhất có tổng ≥ S','Shortest subarray with sum ≥ S',
 'Các số đều **dương**. Tìm độ dài nhỏ nhất của đoạn con liên tiếp có tổng $\\ge S$, hoặc $-1$.','All values are **positive**. Find the shortest subarray with sum $\\ge S$, or $-1$.',
 'Dòng 1: $n$, $S$. Dòng 2: $n$ số.','Line 1: $n$, $S$. Line 2: $n$ numbers.','Một số.','One number.',
 'Vì số dương nên khi mở rộng phải thì tổng tăng, khi thu hẹp trái thì tổng giảm: hai con trỏ. Mỗi lần tổng $\\ge S$ thì ghi nhận độ dài rồi dịch trái. $O(n)$.',
 'Positive values ⇒ two pointers. $O(n)$.',
 [f([2,3,1,2,4,3],7),f([1,1,1],10),f([5],5),f([R(1,10**4) for _ in range(60000)],10**7),f([R(1,10) for _ in range(60000)],1000)])

def f(iv):
    s=sorted(iv);m=[]
    for a,b in s:
        if m and a<=m[-1][1]: m[-1][1]=max(m[-1][1],b)
        else: m.append([a,b])
    return T(f"{len(iv)}\n"+''.join(f"{a} {b}\n" for a,b in iv), f"{len(m)} {sum(b-a for a,b in m)}\n")
def ri(n,M):
    o=[]
    for _ in range(n):
        a=R(0,M);o.append((a,a+R(0,M//50+1)))
    return o
P('merge-intervals','medium',['sorting','greedy'],'sorting','n ≤ 2·10^5, 0 ≤ l ≤ r ≤ 10^9','Gộp đoạn','Merge intervals',
 'Cho $n$ đoạn $[l_i, r_i]$. Gộp các đoạn giao nhau hoặc chạm nhau. In số đoạn sau khi gộp và tổng độ dài $\\sum (r - l)$.','Merge overlapping or touching intervals. Print the number of merged intervals and their total length.',
 'Dòng 1: $n$. $n$ dòng: $l_i$, $r_i$.','Line 1: $n$. Then $n$ lines $l_i, r_i$.','Hai số.','Two numbers.',
 'Sắp xếp theo $l$. Duyệt: nếu $l \\le$ đầu mút phải của đoạn đang gộp thì kéo dài, ngược lại mở đoạn mới. $O(n \\log n)$.',
 'Sort by left end, extend or start a new block. $O(n \\log n)$.',
 [f([(1,3),(2,6),(8,10),(15,18)]),f([(1,4),(4,5)]),f([(5,5)]),f(ri(60000,10**9)),f(ri(60000,10**6))])

def inv(a):
    n=len(a);
    import bisect
    srt=sorted(set(a));idx={v:i+1 for i,v in enumerate(srt)};m=len(srt);bit=[0]*(m+1);r=0
    for i,x in enumerate(a):
        k=idx[x];s=0;j=k
        while j>0: s+=bit[j];j-=j&-j
        r+=i-s
        j=k
        while j<=m: bit[j]+=1;j+=j&-j
    return r
def f(a): return T(f"{len(a)}\n{arr(a)}\n", f"{inv(a)}\n")
P('inversions','medium',['fenwick','merge-sort'],'fenwick','n ≤ 2·10^5','Đếm nghịch thế','Count inversions',
 'Đếm số cặp $i < j$ mà $a_i > a_j$.','Count pairs $i<j$ with $a_i > a_j$.','Dòng 1: $n$. Dòng 2: $n$ số.','Line 1: $n$. Line 2: $n$ numbers.','Số nghịch thế (có thể tới $2 \\cdot 10^{10}$).','The count (may exceed 32 bits).',
 'Cách 1: sắp xếp trộn, khi lấy phần tử từ nửa phải thì cộng số phần tử còn lại ở nửa trái. Cách 2: nén giá trị + Fenwick, duyệt trái sang phải, cộng số phần tử **lớn hơn** đã thấy. $O(n \\log n)$, dùng `long long`.',
 'Merge sort or Fenwick tree over compressed values. $O(n \\log n)$, use 64-bit.',
 [f([2,4,1,3,5]),f([1,2,3]),f([3,2,1]),f([5,5,5]),f(random.sample(range(1,10**9),60000)),f(list(range(60000,0,-1)))])

def f(n): return T(f"{n}\n", f"{math.isqrt(n)}\n")
P('isqrt','medium',['binary-search'],'binary-search','0 ≤ n ≤ 10^{18}','Căn bậc hai nguyên','Integer square root',
 'In $\\lfloor \\sqrt n \\rfloor$.','Print $\\lfloor \\sqrt n \\rfloor$.','Một số $n$.','One integer $n$.','Một số.','One number.',
 '`sqrt` của `double` sai với số lớn (mất chính xác). Chặt nhị phân $x$ lớn nhất có $x^2 \\le n$, cẩn thận tràn số: so sánh $x \\le n / x$. $O(\\log n)$.',
 'Binary search the largest $x$ with $x^2 \\le n$; avoid overflow and floating error.',
 [f(10),f(0),f(1),f(10**18),f(10**18-1),f(999999999999999999),f(4611686014132420609)])

def f(pos,k):
    p=sorted(pos)
    def ok(d):
        c=1;last=p[0]
        for x in p[1:]:
            if x-last>=d: c+=1;last=x
        return c>=k
    lo,hi=0,p[-1]-p[0]
    while lo<hi:
        m=(lo+hi+1)//2
        if ok(m): lo=m
        else: hi=m-1
    return T(f"{len(pos)} {k}\n{arr(pos)}\n", f"{lo}\n")
P('aggressive-cows','medium',['binary-search','greedy'],'binary-search-answer','2 ≤ k ≤ n ≤ 10^5, x_i ≤ 10^9','Chuồng bò','Aggressive cows',
 'Có $n$ chuồng ở toạ độ $x_i$. Đặt $k$ con bò vào $k$ chuồng khác nhau sao cho khoảng cách nhỏ nhất giữa hai con bò là **lớn nhất**. In khoảng cách đó.','Place $k$ cows in $n$ stalls to maximise the minimum distance.',
 'Dòng 1: $n$, $k$. Dòng 2: $n$ toạ độ.','Line 1: $n$, $k$. Line 2: positions.','Khoảng cách lớn nhất có thể.','The maximum minimum distance.',
 'Chặt nhị phân đáp án $d$: kiểm tra tham lam "đặt con đầu ở chuồng trái nhất, mỗi con sau ở chuồng đầu tiên cách con trước $\\ge d$" có đủ $k$ con không. Hàm kiểm tra đơn điệu theo $d$. $O(n \\log X)$.',
 'Binary search on the answer with a greedy check. $O(n \\log X)$.',
 [f([1,2,8,4,9],3),f([1,1000000000],2),f([5,5,5,5],2),f(random.sample(range(10**9),50000),50),f(random.sample(range(150000),50000),49999)])

def f(items,W):
    d=[0]*(W+1)
    for w,v in items:
        for c in range(W,w-1,-1):
            if d[c-w]+v>d[c]: d[c]=d[c-w]+v
    return T(f"{len(items)} {W}\n"+''.join(f"{w} {v}\n" for w,v in items), f"{d[W]}\n")
P('knapsack-01','medium',['dp'],'dp','n ≤ 100, W ≤ 10^5','Cái túi 0/1','0/1 knapsack',
 'Có $n$ đồ vật, vật $i$ nặng $w_i$ và giá trị $v_i$. Chọn một số vật (mỗi vật tối đa một lần) có tổng khối lượng $\\le W$ để tổng giá trị lớn nhất.','Classic 0/1 knapsack.',
 'Dòng 1: $n$, $W$. $n$ dòng: $w_i$, $v_i$.','Line 1: $n$, $W$. Then $w_i, v_i$.','Tổng giá trị lớn nhất.','The maximum value.',
 '$dp[c]$ = giá trị lớn nhất với sức chứa $c$. Với mỗi vật, duyệt $c$ **giảm dần** từ $W$ về $w_i$: $dp[c] = \\max(dp[c], dp[c - w_i] + v_i)$. Duyệt giảm để mỗi vật chỉ dùng một lần. $O(nW)$.',
 '1D DP iterating capacity downwards. $O(nW)$.',
 [f([(1,1),(3,4),(4,5),(5,7)],7),f([(10,5)],5),f([(R(1,1000),R(1,10**9)) for _ in range(100)],50000),f([(R(1,50),R(1,100)) for _ in range(100)],1000)])

def ed(a,b):
    p=list(range(len(b)+1))
    for i,ca in enumerate(a,1):
        c=[i]
        for j,cb in enumerate(b,1):
            c.append(min(p[j]+1,c[j-1]+1,p[j-1]+(ca!=cb)))
        p=c
    return p[-1]
def f(a,b): return T(f"{a}\n{b}\n", f"{ed(a,b)}\n")
rs=lambda n,al='abc':''.join(random.choice(al) for _ in range(n))
P('edit-distance','medium',['dp','string'],'dp','|a|, |b| ≤ 2000','Khoảng cách chỉnh sửa','Edit distance',
 'Số thao tác ít nhất (chèn, xoá, thay một ký tự) để biến $a$ thành $b$.','Minimum insertions, deletions and substitutions to turn $a$ into $b$.',
 'Hai dòng: $a$ và $b$.','Two lines: $a$ and $b$.','Một số.','One number.',
 '$dp[i][j]$ cho tiền tố $a[1..i]$, $b[1..j]$: $\\min(dp[i-1][j]+1, dp[i][j-1]+1, dp[i-1][j-1] + [a_i \\ne b_j])$. Chỉ cần giữ hai hàng. $O(|a||b|)$.',
 'Classic DP on prefixes, two rows of memory.',
 [f('kitten','sitting'),f('a','a'),f('abc','xyz'),f(rs(2000),rs(2000)),f(rs(1500,'ab'),rs(2000,'ab'))])

def f(g):
    n=len(g);m=len(g[0]);d=[[0]*m for _ in range(n)]
    for i in range(n):
        for j in range(m):
            if g[i][j]=='#': continue
            if i==0 and j==0: d[i][j]=1;continue
            d[i][j]=((d[i-1][j] if i else 0)+(d[i][j-1] if j else 0))%MOD
    return T(f"{n} {m}\n"+''.join(r+"\n" for r in g), f"{d[n-1][m-1]}\n")
def rg(n,m,p):
    g=[''.join('#' if random.random()<p else '.' for _ in range(m)) for _ in range(n)]
    g[0]='.'+g[0][1:];g[-1]=g[-1][:-1]+'.';return g
P('grid-paths','medium',['dp'],'dp','n, m ≤ 1000','Đếm đường đi trên lưới','Grid paths',
 'Lưới $n \\times m$, `#` là ô cấm. Đếm số đường đi từ góc trên trái tới góc dưới phải, mỗi bước sang phải hoặc xuống dưới, modulo $10^9+7$.','Count right/down paths avoiding `#`, modulo $10^9+7$.',
 'Dòng 1: $n$, $m$. $n$ dòng tiếp theo là lưới.','Line 1: $n$, $m$. Then the grid.','Số đường đi mod $10^9+7$.','The count modulo $10^9+7$.',
 '$dp[i][j] = dp[i-1][j] + dp[i][j-1]$ nếu ô trống, bằng 0 nếu ô cấm. $O(nm)$.','$dp[i][j] = dp[i-1][j] + dp[i][j-1]$ on free cells.',
 [f(['...','.#.','...']),f(['.']),f(['.#','#.']),f(rg(1000,1000,0.05)),f(rg(1000,1000,0.0)),f(rg(500,800,0.2))])

def topo(n,ed):
    g=[[] for _ in range(n+1)];indeg=[0]*(n+1)
    for u,v in ed: g[u].append(v);indeg[v]+=1
    h=[i for i in range(1,n+1) if indeg[i]==0];heapq.heapify(h);o=[]
    while h:
        u=heapq.heappop(h);o.append(u)
        for v in g[u]:
            indeg[v]-=1
            if indeg[v]==0: heapq.heappush(h,v)
    return arr(o) if len(o)==n else '-1'
def f(n,ed): return T(f"{n} {len(ed)}\n"+''.join(f"{u} {v}\n" for u,v in ed), topo(n,ed)+"\n")
def dag(n,m):
    p=list(range(1,n+1));random.shuffle(p);e=set()
    while len(e)<m:
        a,b=sorted(random.sample(range(n),2));e.add((p[a],p[b]))
    return list(e)
P('topo-sort','medium',['graph'],'graph','n ≤ 10^5, m ≤ 2·10^5','Sắp xếp tô-pô','Topological sort',
 'Có $n$ công việc và $m$ ràng buộc "$u$ phải làm trước $v$". In một thứ tự làm việc hợp lệ, **nhỏ nhất theo thứ tự từ điển**; nếu không có (có chu trình) in $-1$.','Print the lexicographically smallest topological order, or $-1$ if there is a cycle.',
 'Dòng 1: $n$, $m$. $m$ dòng: $u$, $v$.','Line 1: $n$, $m$. Then $m$ edges $u\\ v$.','Thứ tự hoặc $-1$.','The order or $-1$.',
 'Thuật toán Kahn với **hàng đợi ưu tiên** (min-heap) thay cho hàng đợi thường: luôn lấy đỉnh bậc vào 0 có số nhỏ nhất. Nếu lấy ra ít hơn $n$ đỉnh thì có chu trình. $O((n+m) \\log n)$.',
 'Kahn\'s algorithm with a min-heap. $O((n+m)\\log n)$.',
 [f(4,[(1,2),(1,3),(3,2),(2,4)]),f(3,[(1,2),(2,3),(3,1)]),f(3,[]),f(50000,dag(50000,60000)),f(1000,dag(1000,5000)+[(1,1)]) if False else f(1000,dag(1000,5000))])

def bip(n,ed):
    g=[[] for _ in range(n+1)]
    for u,v in ed: g[u].append(v);g[v].append(u)
    c=[-1]*(n+1)
    for s in range(1,n+1):
        if c[s]!=-1: continue
        c[s]=0;q=deque([s])
        while q:
            u=q.popleft()
            for v in g[u]:
                if c[v]==-1: c[v]=c[u]^1;q.append(v)
                elif c[v]==c[u]: return 'NO'
    return 'YES'
def f(n,ed): return T(f"{n} {len(ed)}\n"+''.join(f"{u} {v}\n" for u,v in ed), bip(n,ed)+"\n")
def bg(n,m,odd=False):
    side=[R(0,1) for _ in range(n+1)];e=set()
    while len(e)<m:
        u,v=R(1,n),R(1,n)
        if u!=v and side[u]!=side[v]: e.add((u,v))
    e=list(e)
    if odd:
        u=next(i for i in range(1,n+1) if side[i]==0);v=next(i for i in range(u+1,n+1) if side[i]==0);e.append((u,v))
    return e
P('bipartite','medium',['graph','bfs'],'graph','n ≤ 10^5, m ≤ 2·10^5','Đồ thị hai phía','Bipartite check',
 'Kiểm tra có thể tô mỗi đỉnh một trong hai màu sao cho mọi cạnh nối hai đỉnh khác màu không.','Can the vertices be 2-coloured so that every edge joins different colours?',
 'Dòng 1: $n$, $m$. $m$ dòng: cạnh vô hướng $u$, $v$.','Line 1: $n$, $m$. Then $m$ undirected edges.','`YES` hoặc `NO`.','`YES` or `NO`.',
 'BFS/DFS từng thành phần liên thông, tô màu xen kẽ; gặp cạnh nối hai đỉnh cùng màu thì `NO`. Tương đương: đồ thị không có chu trình lẻ. $O(n + m)$.',
 '2-colour each component with BFS. $O(n+m)$.',
 [f(4,[(1,2),(2,3),(3,4),(4,1)]),f(3,[(1,2),(2,3),(3,1)]),f(5,[]),f(50000,bg(50000,60000)),f(50000,bg(50000,59999,True))])

def mst(n,ed):
    p=list(range(n+1))
    def fd(x):
        while p[x]!=x: p[x]=p[p[x]];x=p[x]
        return x
    t=0;c=0
    for w,u,v in sorted((w,u,v) for u,v,w in ed):
        a,b=fd(u),fd(v)
        if a!=b: p[a]=b;t+=w;c+=1
    return t if c==n-1 else -1
def f(n,ed): return T(f"{n} {len(ed)}\n"+''.join(f"{u} {v} {w}\n" for u,v,w in ed), f"{mst(n,ed)}\n")
def rgw(n,m,conn=True):
    e=[]
    if conn:
        for i in range(2,n+1): e.append((R(1,i-1),i,R(1,10**9)))
    while len(e)<m: e.append((R(1,n),R(1,n),R(1,10**9)))
    return e
P('mst','medium',['graph','dsu'],'mst','n ≤ 10^5, m ≤ 2·10^5, w ≤ 10^9','Cây khung nhỏ nhất','Minimum spanning tree',
 'Tính tổng trọng số cây khung nhỏ nhất của đồ thị vô hướng; nếu không liên thông in $-1$.','Total weight of a minimum spanning tree, or $-1$ if disconnected.',
 'Dòng 1: $n$, $m$. $m$ dòng: $u$, $v$, $w$.','Line 1: $n$, $m$. Then $u\\ v\\ w$.','Một số.','One number.',
 'Kruskal: sắp cạnh theo trọng số tăng, dùng DSU để thêm cạnh nối hai thành phần khác nhau. Đếm số cạnh đã thêm để phát hiện không liên thông. $O(m \\log m)$, tổng dùng `long long`.',
 'Kruskal with DSU. $O(m\\log m)$, 64-bit sum.',
 [f(4,[(1,2,1),(2,3,2),(3,4,3),(1,4,10),(1,3,2)]),f(3,[(1,2,5)]),f(1,[]),f(50000,rgw(50000,60000)),f(50000,rgw(50000,50000))])

def dsu_q(n,qs):
    p=list(range(n+1))
    def fd(x):
        while p[x]!=x: p[x]=p[p[x]];x=p[x]
        return x
    o=[]
    for t,u,v in qs:
        if t==1: p[fd(u)]=fd(v)
        else: o.append('YES' if fd(u)==fd(v) else 'NO')
    return '\n'.join(o)+'\n'
def f(n,qs): return T(f"{n} {len(qs)}\n"+''.join(f"{t} {u} {v}\n" for t,u,v in qs), dsu_q(n,qs))
def rq(n,q): return [(R(1,2),R(1,n),R(1,n)) for _ in range(q)]
P('dsu-queries','medium',['dsu'],'dsu','n, q ≤ 2·10^5','Hợp và hỏi tập','Union–find queries',
 'Ban đầu mỗi phần tử là một tập. Truy vấn `1 u v`: gộp tập chứa $u$ và tập chứa $v$. Truy vấn `2 u v`: hỏi $u$, $v$ có cùng tập không.','`1 u v` merges sets; `2 u v` asks whether $u$ and $v$ are in the same set.',
 'Dòng 1: $n$, $q$. $q$ dòng truy vấn.','Line 1: $n$, $q$. Then queries.','Với mỗi truy vấn loại 2, in `YES`/`NO`.','`YES`/`NO` for each type-2 query.',
 'Cấu trúc DSU với **nén đường đi** (và gộp theo kích thước). Mỗi thao tác gần như $O(1)$.','DSU with path compression and union by size.',
 [f(4,[(2,1,2),(1,1,2),(2,1,2),(1,3,4),(2,2,4),(1,2,3),(2,1,4)]),f(60000,rq(60000,60000)),f(10,rq(10,1000))])

def fen(n,a,qs):
    a=a[:];o=[];bit=[0]*(n+1)
    def add(i,v):
        while i<=n: bit[i]+=v;i+=i&-i
    def sm(i):
        s=0
        while i>0: s+=bit[i];i-=i&-i
        return s
    for i,x in enumerate(a,1): add(i,x)
    for t,x,y in qs:
        if t==1: add(x,y-a[x-1]);a[x-1]=y
        else: o.append(str(sm(y)-sm(x-1)))
    return '\n'.join(o)+'\n'
def f(a,qs): return T(f"{len(a)} {len(qs)}\n{arr(a)}\n"+''.join(f"{t} {x} {y}\n" for t,x,y in qs), fen(len(a),a,qs))
def fq(n,q):
    o=[]
    for _ in range(q):
        if R(0,1): o.append((1,R(1,n),R(-10**9,10**9)))
        else:
            l=R(1,n);o.append((2,l,R(l,n)))
    return o
P('point-update-range-sum','medium',['fenwick','segment-tree'],'fenwick','n, q ≤ 2·10^5','Cập nhật điểm, tổng đoạn','Point update, range sum',
 'Truy vấn `1 i x`: gán $a_i = x$. Truy vấn `2 l r`: in $a_l + \\dots + a_r$.','`1 i x`: set $a_i = x$. `2 l r`: print the range sum.',
 'Dòng 1: $n$, $q$. Dòng 2: dãy $a$. $q$ dòng truy vấn.','Line 1: $n$, $q$. Line 2: $a$. Then queries.','Kết quả mỗi truy vấn loại 2.','One line per type-2 query.',
 'Mảng cộng dồn không cập nhật nhanh được. Dùng **Fenwick tree** (hoặc segment tree): gán $a_i = x$ tương đương cộng $x - a_i$ tại $i$. Mỗi truy vấn $O(\\log n)$.',
 'Fenwick tree; assignment = add the difference. $O(\\log n)$ per query.',
 [f([1,2,3,4,5],[(2,1,5),(1,3,10),(2,2,4),(2,3,3)]),f([R(-10**9,10**9) for _ in range(60000)],fq(60000,60000))])

def segmin(a,qs):
    import math
    n=len(a);sz=1
    while sz<n: sz*=2
    t=[10**19]*(2*sz)
    for i,x in enumerate(a): t[sz+i]=x
    for i in range(sz-1,0,-1): t[i]=min(t[2*i],t[2*i+1])
    o=[]
    for ty,x,y in qs:
        if ty==1:
            i=sz+x-1;t[i]=y;i//=2
            while i: t[i]=min(t[2*i],t[2*i+1]);i//=2
        else:
            l=sz+x-1;r=sz+y;m=10**19
            while l<r:
                if l&1: m=min(m,t[l]);l+=1
                if r&1: r-=1;m=min(m,t[r])
                l//=2;r//=2
            o.append(str(m))
    return '\n'.join(o)+'\n'
def f(a,qs): return T(f"{len(a)} {len(qs)}\n{arr(a)}\n"+''.join(f"{t} {x} {y}\n" for t,x,y in qs), segmin(a,qs))
P('range-min-update','medium',['segment-tree'],'segment-tree','n, q ≤ 2·10^5','Min đoạn có cập nhật','Range minimum with updates',
 'Truy vấn `1 i x`: gán $a_i = x$. Truy vấn `2 l r`: in $\\min(a_l, \\dots, a_r)$.','`1 i x` sets $a_i$; `2 l r` prints the range minimum.',
 'Dòng 1: $n$, $q$. Dòng 2: dãy $a$. $q$ dòng truy vấn.','Line 1: $n$, $q$. Line 2: $a$. Then queries.','Kết quả mỗi truy vấn loại 2.','One line per type-2 query.',
 'Segment tree: mỗi nút lưu min của đoạn nó quản lý. Cập nhật đi từ lá lên gốc, truy vấn ghép $O(\\log n)$ nút. Sparse table không dùng được vì có cập nhật.',
 'Segment tree with point updates. $O(\\log n)$.',
 [f([5,2,8,1,9],[(2,1,5),(1,4,10),(2,1,5),(2,3,3)]),f([R(-10**9,10**9) for _ in range(60000)],fq(60000,60000))])

def swm(a,k):
    d=deque();o=[]
    for i,x in enumerate(a):
        while d and a[d[-1]]<=x: d.pop()
        d.append(i)
        if d[0]<=i-k: d.popleft()
        if i>=k-1: o.append(a[d[0]])
    return arr(o)
def f(a,k): return T(f"{len(a)} {k}\n{arr(a)}\n", swm(a,k)+"\n")
P('sliding-max','medium',['deque'],'sliding-window-deque','k ≤ n ≤ 10^6','Max trên cửa sổ trượt','Sliding window maximum',
 'In giá trị lớn nhất của mọi đoạn liên tiếp độ dài $k$, từ trái sang phải.','Print the maximum of every window of length $k$.',
 'Dòng 1: $n$, $k$. Dòng 2: $n$ số.','Line 1: $n$, $k$. Line 2: $n$ numbers.','$n - k + 1$ số.','$n-k+1$ numbers.',
 '**Deque đơn điệu** lưu chỉ số, giá trị giảm dần: thêm $i$ thì bỏ các phần tử cuối $\\le a_i$; bỏ đầu nếu ra khỏi cửa sổ. Phần tử đầu là max. Mỗi chỉ số vào/ra một lần: $O(n)$.',
 'Monotonic deque of indices. $O(n)$.',
 [f([1,3,-1,-3,5,3,6,7],3),f([4],1),f([R(-10**9,10**9) for _ in range(150000)],1000),f(list(range(150000)),70000)])

def nge(a):
    o=[-1]*len(a);st=[]
    for i,x in enumerate(a):
        while st and a[st[-1]]<x: o[st.pop()]=x
        st.append(i)
    return arr(o)
def f(a): return T(f"{len(a)}\n{arr(a)}\n", nge(a)+"\n")
P('next-greater','medium',['stack'],'stl','n ≤ 10^6','Phần tử lớn hơn kế tiếp','Next greater element',
 'Với mỗi $i$, in phần tử đầu tiên **bên phải** $a_i$ mà lớn hơn $a_i$, hoặc $-1$.','For each $i$, print the first element to the right that is greater, or $-1$.',
 'Dòng 1: $n$. Dòng 2: $n$ số dương.','Line 1: $n$. Line 2: $n$ positive numbers.','$n$ số.','$n$ numbers.',
 '**Stack đơn điệu**: duyệt trái sang phải, khi $a_i$ lớn hơn đỉnh stack thì $a_i$ là đáp án của đỉnh, pop ra. Mỗi phần tử vào/ra stack một lần: $O(n)$.',
 'Monotonic stack. $O(n)$.',
 [f([4,5,2,25]),f([13,7,6,12]),f([1]),f([R(1,10**9) for _ in range(150000)]),f(list(range(150000,0,-1)))])

def hist(h):
    st=[];b=0;h=h+[0]
    for i,x in enumerate(h):
        s=i
        while st and st[-1][1]>=x:
            j,y=st.pop();b=max(b,y*(i-j));s=j
        st.append((s,x))
    return b
def f(h): return T(f"{len(h)}\n{arr(h)}\n", f"{hist(h)}\n")
P('largest-rectangle','hard',['stack'],'stl','n ≤ 10^6, h_i ≤ 10^9','Hình chữ nhật lớn nhất trong biểu đồ','Largest rectangle in a histogram',
 'Biểu đồ cột có $n$ cột rộng 1, cao $h_i$. Tìm diện tích hình chữ nhật lớn nhất nằm trong biểu đồ.','Find the largest rectangle inside a histogram.',
 'Dòng 1: $n$. Dòng 2: $n$ chiều cao.','Line 1: $n$. Line 2: heights.','Diện tích lớn nhất.','The maximum area.',
 'Với mỗi cột, tìm cột thấp hơn gần nhất bên trái và bên phải bằng **stack đơn điệu**; hình chữ nhật cao $h_i$ trải giữa hai cột đó. $O(n)$, diện tích dùng `long long`.',
 'Nearest smaller to the left/right with a monotonic stack. $O(n)$.',
 [f([2,1,5,6,2,3]),f([5]),f([1,1,1,1]),f([R(1,10**9) for _ in range(150000)]),f(list(range(1,150001)))])

MODP=10**9+7
NMAX=10**6
FA=[1]*(NMAX+1)
for i in range(1,NMAX+1): FA[i]=FA[i-1]*i%MODP
IF=[1]*(NMAX+1); IF[NMAX]=pow(FA[NMAX],MODP-2,MODP)
for i in range(NMAX,0,-1): IF[i-1]=IF[i]*i%MODP
C=lambda n,k: 0 if k<0 or k>n else FA[n]*IF[k]%MODP*IF[n-k]%MODP
def f(qs): return T(f"{len(qs)}\n"+''.join(f"{n} {k}\n" for n,k in qs), ''.join(f"{C(n,k)}\n" for n,k in qs))
P('ncr-queries','medium',['math','combinatorics'],'modular-combinatorics','q ≤ 2·10^5, 0 ≤ k, n ≤ 10^6','Tổ hợp chập k','Binomial coefficients',
 'Trả lời $q$ truy vấn $\\binom{n}{k} \\bmod (10^9+7)$ (bằng 0 nếu $k > n$).','Answer $q$ queries $\\binom{n}{k} \\bmod 10^9+7$.',
 'Dòng 1: $q$. $q$ dòng: $n$, $k$.','Line 1: $q$. Then $n\\ k$.','$q$ dòng kết quả.','$q$ lines.',
 'Tính trước giai thừa và **nghịch đảo giai thừa** tới $10^6$ (nghịch đảo bằng định lý Fermat $a^{p-2}$, rồi lùi $inv[i-1] = inv[i] \\cdot i$). Mỗi truy vấn $O(1)$: $n! \\cdot inv(k!) \\cdot inv((n-k)!)$.',
 'Precompute factorials and inverse factorials. $O(1)$ per query.',
 [f([(5,2),(10,0),(3,5),(1000000,500000)]),f([(R(0,10**6),R(0,10**6)) for _ in range(60000)])])

def mfib(n):
    def mul(A,B): return [[(A[0][0]*B[0][0]+A[0][1]*B[1][0])%MOD,(A[0][0]*B[0][1]+A[0][1]*B[1][1])%MOD],[(A[1][0]*B[0][0]+A[1][1]*B[1][0])%MOD,(A[1][0]*B[0][1]+A[1][1]*B[1][1])%MOD]]
    Rm=[[1,0],[0,1]];M=[[1,1],[1,0]]
    while n:
        if n&1: Rm=mul(Rm,M)
        M=mul(M,M);n>>=1
    return Rm[0][1]
def f(n): return T(f"{n}\n", f"{mfib(n)}\n")
P('fibonacci-huge','hard',['math','matrix'],'matrix-power','n ≤ 10^{18}','Fibonacci khổng lồ','Huge Fibonacci',
 'Tính $F_n \\bmod (10^9+7)$ với $n$ tới $10^{18}$.','Compute $F_n \\bmod 10^9+7$ for $n \\le 10^{18}$.','Một số $n$.','One integer $n$.','Một số.','One number.',
 '$\\begin{pmatrix}F_{n+1} & F_n\\\\ F_n & F_{n-1}\\end{pmatrix} = \\begin{pmatrix}1&1\\\\1&0\\end{pmatrix}^n$. Lũy thừa ma trận $2\\times2$ bằng nhân đôi: $O(\\log n)$.',
 'Fast 2×2 matrix exponentiation. $O(\\log n)$.',
 [f(10),f(0),f(1),f(10**18),f(123456789012345678),f(2**60-1 if 2**60-1<=10**18 else 10**18-7)])

def f(g,qs):
    n=len(g);m=len(g[0]);S=[[0]*(m+1) for _ in range(n+1)]
    for i in range(n):
        for j in range(m): S[i+1][j+1]=g[i][j]+S[i][j+1]+S[i+1][j]-S[i][j]
    o=[str(S[c][d]-S[a-1][d]-S[c][b-1]+S[a-1][b-1]) for a,b,c,d in qs]
    return T(f"{n} {m} {len(qs)}\n"+''.join(arr(r)+"\n" for r in g)+''.join(f"{a} {b} {c} {d}\n" for a,b,c,d in qs), '\n'.join(o)+'\n')
def rq2(n,m,q):
    o=[]
    for _ in range(q):
        a,c=sorted((R(1,n),R(1,n)));b,d=sorted((R(1,m),R(1,m)));o.append((a,b,c,d))
    return o
P('prefix-2d','medium',['prefix-sum'],'prefix-sum','n, m ≤ 1000, q ≤ 10^5','Tổng hình chữ nhật','Rectangle sums',
 'Cho bảng $n \\times m$ số nguyên. Mỗi truy vấn $(a, b, c, d)$ hỏi tổng các ô từ hàng $a$ đến $c$, cột $b$ đến $d$.','Answer rectangle-sum queries on an $n \\times m$ grid.',
 'Dòng 1: $n$, $m$, $q$. $n$ dòng của bảng. $q$ dòng: $a$, $b$, $c$, $d$.','Line 1: $n, m, q$. Grid rows, then queries.','$q$ dòng.','$q$ lines.',
 'Tổng tiền tố 2 chiều $S[i][j]$; đáp án $S[c][d] - S[a-1][d] - S[c][b-1] + S[a-1][b-1]$ (bao hàm–loại trừ). Dựng $O(nm)$, mỗi truy vấn $O(1)$.',
 '2D prefix sums with inclusion–exclusion.',
 [f([[1,2,3],[4,5,6],[7,8,9]],[(1,1,3,3),(2,2,3,3),(1,2,1,2)]),f([[R(-10**6,10**6) for _ in range(300)] for _ in range(300)],rq2(300,300,50000))])

def kmp_count(t,p):
    s=p+'\x00'+t;z=[0]*len(s);pi=[0]*len(s)
    for i in range(1,len(s)):
        k=pi[i-1]
        while k and s[i]!=s[k]: k=pi[k-1]
        if s[i]==s[k]: k+=1
        pi[i]=k
    return sum(1 for x in pi if x==len(p))
def f(t,p): return T(f"{t}\n{p}\n", f"{kmp_count(t,p)}\n")
P('pattern-count','medium',['string','kmp'],'kmp-z','|t|, |p| ≤ 10^6','Đếm lần xuất hiện của mẫu','Count pattern occurrences',
 'Đếm số vị trí xuất hiện của xâu $p$ trong xâu $t$ (được phép chồng lên nhau).','Count (possibly overlapping) occurrences of $p$ in $t$.',
 'Dòng 1: $t$. Dòng 2: $p$.','Line 1: $t$. Line 2: $p$.','Một số.','One number.',
 'Tìm kiếm thô $O(|t||p|)$ quá chậm với `aaaa…a`. Dùng **KMP** (hàm tiền tố của $p\\#t$) hoặc **Z-function**, hoặc hash. $O(|t| + |p|)$.',
 'KMP or Z-function. $O(|t|+|p|)$.',
 [f('abababa','aba'),f('aaaa','a'),f('abc','d'),f('a'*150000,'a'*1000),f(rs(150000,'ab'),'abab')])

def period(s):
    n=len(s);pi=[0]*n
    for i in range(1,n):
        k=pi[i-1]
        while k and s[i]!=s[k]: k=pi[k-1]
        if s[i]==s[k]: k+=1
        pi[i]=k
    p=n-pi[-1]
    return p if n%p==0 else n
def f(s): return T(s+"\n", f"{period(s)}\n")
P('string-period','medium',['string','kmp'],'kmp-z','|s| ≤ 10^6','Chu kỳ của xâu','String period',
 'Tìm độ dài $p$ nhỏ nhất sao cho $s$ là $s[1..p]$ lặp lại nguyên số lần.','Find the smallest $p$ such that $s$ is a power of its prefix of length $p$.',
 'Một dòng chứa $s$.','One line with $s$.','Một số.','One number.',
 'Với hàm tiền tố $\\pi$, $p = n - \\pi[n-1]$ là chu kỳ nhỏ nhất (theo nghĩa dịch). Nếu $p$ chia hết $n$ thì đáp án $p$, ngược lại là $n$. $O(n)$.',
 '$p = n - \\pi[n-1]$; valid only if it divides $n$.',
 [f('abcabcabc'),f('aaaa'),f('abab a'.replace(' ','')),f('abcd'),f('xyz'*50000),f(rs(150000))])

def lca_solve(n,par,qs):
    LOG=17;up=[[0]*(n+1) for _ in range(LOG)];dep=[0]*(n+1)
    for v in range(2,n+1): up[0][v]=par[v-2];dep[v]=dep[par[v-2]]+1
    up[0][1]=1
    for k in range(1,LOG):
        u0=up[k-1];uk=up[k]
        for v in range(1,n+1): uk[v]=u0[u0[v]]
    o=[]
    for a,b in qs:
        if dep[a]<dep[b]: a,b=b,a
        d=dep[a]-dep[b];k=0
        while d:
            if d&1: a=up[k][a]
            d>>=1;k+=1
        if a!=b:
            for k in range(LOG-1,-1,-1):
                if up[k][a]!=up[k][b]: a=up[k][a];b=up[k][b]
            a=up[0][a]
        o.append(str(a))
    return '\n'.join(o)+'\n'
def f(n,par,qs): return T(f"{n} {len(qs)}\n{arr(par)}\n"+''.join(f"{a} {b}\n" for a,b in qs), lca_solve(n,par,qs))
def rpar(n,deep=False): return [max(1,i-R(1,3)) if deep else R(1,i) for i in range(1,n)]
P('lca','hard',['trees','binary-lifting'],'lca','n, q ≤ 10^5','Tổ tiên chung gần nhất','Lowest common ancestor',
 'Cây gốc 1 có $n$ đỉnh, cha của đỉnh $i$ ($i \\ge 2$) là $p_i < i$. Trả lời $q$ truy vấn: tổ tiên chung gần nhất của $u$ và $v$.','Rooted tree (root 1, parent $p_i < i$). Answer LCA queries.',
 'Dòng 1: $n$, $q$. Dòng 2: $p_2, \\dots, p_n$. $q$ dòng: $u$, $v$.','Line 1: $n$, $q$. Line 2: parents. Then queries.','$q$ dòng.','$q$ lines.',
 '**Nhảy nhị phân**: $up[k][v]$ là tổ tiên thứ $2^k$. Đưa hai đỉnh về cùng độ sâu, rồi nhảy từ $k$ lớn xuống khi tổ tiên còn khác nhau. Tiền xử lý $O(n \\log n)$, truy vấn $O(\\log n)$. Cây có thể là đường thẳng dài, nên tránh đệ quy sâu.',
 'Binary lifting. $O(\\log n)$ per query; the tree may be a long path.',
 [f(7,[1,1,2,2,3,3],[(4,5),(4,6),(7,7),(2,4)]),f(50000,rpar(50000),[(R(1,50000),R(1,50000)) for _ in range(50000)]),f(50000,rpar(50000,True),[(R(1,50000),R(1,50000)) for _ in range(50000)])])

def subsz(n,par):
    s=[1]*(n+1)
    for v in range(n,1,-1): s[par[v-2]]+=s[v]
    return arr(s[1:])
def f(n,par): return T(f"{n}\n{arr(par)}\n", subsz(n,par)+"\n")
P('subtree-size','medium',['trees','dfs'],'trees','n ≤ 2·10^5','Kích thước cây con','Subtree sizes',
 'Cây gốc 1, cha của đỉnh $i$ là $p_i < i$. In số đỉnh trong cây con của từng đỉnh.','Print the subtree size of every vertex (root 1, parent $p_i < i$).',
 'Dòng 1: $n$. Dòng 2: $p_2, \\dots, p_n$.','Line 1: $n$. Line 2: parents.','$n$ số.','$n$ numbers.',
 'DFS từ gốc rồi cộng ngược lên. Vì $p_i < i$, chỉ cần duyệt $i$ từ $n$ về 2 và cộng $sz[i]$ vào $sz[p_i]$, không cần đệ quy. $O(n)$.',
 'Since $p_i < i$, iterate $i$ downward and add to the parent. $O(n)$.',
 [f(5,[1,1,2,2]),f(1,[]),f(60000,rpar(60000)),f(60000,list(range(1,60000)))])

# ---------------------------------------------------------------- hard
def tsp(d):
    n=len(d);INF=10**18;dp=[[INF]*n for _ in range(1<<n)];dp[1][0]=0
    for m in range(1<<n):
        if not m&1: continue
        for i in range(n):
            v=dp[m][i]
            if v==INF or not m>>i&1: continue
            for j in range(n):
                if m>>j&1: continue
                nm=m|1<<j
                if v+d[i][j]<dp[nm][j]: dp[nm][j]=v+d[i][j]
    return min(dp[(1<<n)-1][i]+d[i][0] for i in range(n)) if n>1 else 0
def f(d): n=len(d); return T(f"{n}\n"+''.join(arr(r)+"\n" for r in d), f"{tsp(d)}\n")
def rd(n):
    d=[[0]*n for _ in range(n)]
    for i in range(n):
        for j in range(n):
            if i!=j: d[i][j]=R(1,10**6)
    return d
P('tsp-bitmask','hard',['dp','bitmask'],'dp-bitmask','n ≤ 14','Người du lịch','Travelling salesman',
 'Có $n$ thành phố, đi từ $i$ đến $j$ tốn $d_{ij}$ (không nhất thiết đối xứng). Xuất phát từ thành phố 1, đi qua mọi thành phố đúng một lần rồi về 1. Tìm chi phí nhỏ nhất.','Shortest Hamiltonian cycle from city 1.',
 'Dòng 1: $n$. $n$ dòng tiếp theo là ma trận $d$.','Line 1: $n$. Then the matrix.','Chi phí nhỏ nhất.','The minimum cost.',
 'Quy hoạch động trạng thái bitmask: $dp[mask][i]$ = chi phí nhỏ nhất đã thăm tập $mask$ và đang ở $i$. Chuyển sang $j \\notin mask$. $O(2^n n^2)$ ≈ $3 \\cdot 10^6$ với $n = 14$.',
 'Bitmask DP $dp[mask][i]$. $O(2^n n^2)$.',
 [f([[0,10,15,20],[10,0,35,25],[15,35,0,30],[20,25,30,0]]),f([[0]]),f(rd(10)),f(rd(14))])

def digit_count(N,S):
    ds=list(map(int,str(N)));from functools import lru_cache
    @lru_cache(None)
    def go(i,s,tight):
        if s>S: return 0
        if i==len(ds): return 1 if s==S else 0
        lim=ds[i] if tight else 9
        return sum(go(i+1,s+d,tight and d==lim) for d in range(lim+1))
    return go(0,0,True)-(1 if S==0 else 0)
def f(N,S): return T(f"{N} {S}\n", f"{digit_count(N,S)}\n")
P('digit-sum-count','hard',['dp','digit-dp'],'dp-digit','N ≤ 10^{18}, S ≤ 162','Đếm số có tổng chữ số bằng S','Numbers with digit sum S',
 'Đếm số nguyên $x$ trong $[1, N]$ có tổng các chữ số bằng $S$.','Count $x \\in [1, N]$ whose digit sum equals $S$.',
 'Hai số $N$, $S$.','Two integers $N$, $S$.','Một số.','One number.',
 '**Quy hoạch động chữ số**: duyệt từ chữ số cao, trạng thái (vị trí, tổng hiện tại, còn bám sát $N$ không). Ở trạng thái không bám sát, mỗi chữ số được chọn 0–9 tự do. $O(19 \\cdot 162 \\cdot 10)$.',
 'Digit DP over (position, sum, tight).',
 [f(100,10),f(1,1),f(9,10),f(10**18,81),f(987654321987654321,90),f(10**18,1)])

def sam_count(s):
    nxt=[{}];link=[-1];ln=[0];last=0
    for c in s:
        cur=len(nxt);nxt.append({});ln.append(ln[last]+1);link.append(0);p=last
        while p!=-1 and c not in nxt[p]: nxt[p][c]=cur;p=link[p]
        if p!=-1:
            q=nxt[p][c]
            if ln[p]+1==ln[q]: link[cur]=q
            else:
                cl=len(nxt);nxt.append(dict(nxt[q]));ln.append(ln[p]+1);link.append(link[q])
                while p!=-1 and nxt[p].get(c)==q: nxt[p][c]=cl;p=link[p]
                link[q]=cl;link[cur]=cl
        last=cur
    return sum(ln[i]-ln[link[i]] for i in range(1,len(nxt)))
def f(s): return T(s+"\n", f"{sam_count(s)}\n")
P('distinct-substrings','hard',['string','suffix-automaton'],'suffix-automaton','|s| ≤ 10^5','Đếm xâu con phân biệt','Distinct substrings',
 'Đếm số xâu con **khác nhau** (khác rỗng) của $s$.','Count the distinct non-empty substrings of $s$.','Một dòng chứa $s$.','One line with $s$.','Một số (có thể tới $5 \\cdot 10^9$).','One number (64-bit).',
 'Dùng **suffix automaton**: đáp án $\\sum (len[v] - len[link[v]])$ trên mọi trạng thái khác gốc. Hoặc suffix array + LCP: $\\frac{n(n+1)}{2} - \\sum LCP$. $O(n)$ hoặc $O(n \\log n)$.',
 'Suffix automaton $\\sum(len-len_{link})$ or suffix array with LCP.',
 [f('abab'),f('aaa'),f('a'),f(rs(50000,'ab')),f(rs(50000,'abcdefghijklmnopqrstuvwxyz')),f('a'*50000)])

def maxflow(n,ed,s,t):
    g=[[] for _ in range(n+1)]
    def add(u,v,c): g[u].append([v,c,len(g[v])]);g[v].append([u,0,len(g[u])-1])
    for u,v,c in ed: add(u,v,c)
    fl=0
    while True:
        lv=[-1]*(n+1);lv[s]=0;q=deque([s])
        while q:
            u=q.popleft()
            for v,c,r in g[u]:
                if c>0 and lv[v]<0: lv[v]=lv[u]+1;q.append(v)
        if lv[t]<0: return fl
        it=[0]*(n+1)
        def dfs(u,f):
            if u==t: return f
            while it[u]<len(g[u]):
                e=g[u][it[u]];v,c,r=e
                if c>0 and lv[v]==lv[u]+1:
                    d=dfs(v,min(f,c))
                    if d: e[1]-=d;g[v][r][1]+=d;return d
                it[u]+=1
            return 0
        while True:
            f=dfs(s,10**18)
            if not f: break
            fl+=f
def f(n,ed): return T(f"{n} {len(ed)}\n"+''.join(f"{u} {v} {c}\n" for u,v,c in ed), f"{maxflow(n,ed,1,n)}\n")
def rf(n,m): return [(R(1,n),R(1,n),R(1,10**6)) for _ in range(m)]
P('max-flow','hard',['graph','flow'],'max-flow','n ≤ 200, m ≤ 2000','Luồng cực đại','Maximum flow',
 'Mạng có $n$ đỉnh, $m$ cung có hướng với sức chứa $c$. Tìm luồng cực đại từ đỉnh 1 đến đỉnh $n$.','Maximum flow from vertex 1 to vertex $n$.',
 'Dòng 1: $n$, $m$. $m$ dòng: $u$, $v$, $c$.','Line 1: $n$, $m$. Then arcs $u\\ v\\ c$.','Giá trị luồng.','The flow value.',
 'Edmonds–Karp (BFS tìm đường tăng) đủ với giới hạn này; Dinic nhanh hơn. Nhớ thêm **cung ngược** sức chứa 0 cho mỗi cung. Tổng luồng dùng `long long`.',
 'Edmonds–Karp or Dinic with reverse edges.',
 [f(4,[(1,2,3),(1,3,2),(2,3,5),(2,4,2),(3,4,3)]),f(2,[(2,1,5)]),f(200,rf(200,2000)),f(100,rf(100,2000))])

def hull(pts):
    p=sorted(set(pts))
    if len(p)<3: return len(p),0
    cr=lambda o,a,b:(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])
    lo=[];up=[]
    for q in p:
        while len(lo)>=2 and cr(lo[-2],lo[-1],q)<=0: lo.pop()
        lo.append(q)
    for q in reversed(p):
        while len(up)>=2 and cr(up[-2],up[-1],q)<=0: up.pop()
        up.append(q)
    h=lo[:-1]+up[:-1]
    a=sum(h[i][0]*h[(i+1)%len(h)][1]-h[(i+1)%len(h)][0]*h[i][1] for i in range(len(h)))
    return len(h),abs(a)
def f(pts): k,a=hull(pts); return T(f"{len(pts)}\n"+''.join(f"{x} {y}\n" for x,y in pts), f"{k} {a}\n")
P('hull-area','hard',['geometry'],'convex-hull','n ≤ 2·10^5, |x|, |y| ≤ 10^9','Diện tích bao lồi','Convex hull area',
 'Cho $n$ điểm. In số đỉnh của bao lồi (không tính điểm nằm giữa cạnh) và **hai lần** diện tích bao lồi (một số nguyên).','Print the number of hull vertices (no collinear points) and twice the hull area.',
 'Dòng 1: $n$. $n$ dòng: $x$, $y$.','Line 1: $n$. Then points.','Hai số.','Two numbers.',
 'Monotone chain (Andrew): sắp điểm, dựng nửa dưới và nửa trên, bỏ điểm khi tích có hướng $\\le 0$. Diện tích bằng công thức dây giày (shoelace). Toạ độ $10^9$ nên tích tới $4 \\cdot 10^{18}$: dùng `long long` cẩn thận hoặc `__int128`. $O(n \\log n)$.',
 'Andrew\'s monotone chain + shoelace; beware 64-bit overflow.',
 [f([(0,0),(4,0),(4,4),(0,4),(2,2),(2,0)]),f([(0,0),(1,1),(2,2)]),f([(R(-10**9,10**9),R(-10**9,10**9)) for _ in range(60000)]),f([(R(-1000,1000),R(-1000,1000)) for _ in range(60000)])])

def lazy(a,qs):
    n=len(a);sz=1
    while sz<n: sz*=2
    sm=[0]*(2*sz);lz=[0]*(2*sz);ln=[0]*(2*sz)
    for i in range(sz): ln[sz+i]=1 if i<n else 0
    for i,x in enumerate(a): sm[sz+i]=x
    for i in range(sz-1,0,-1): sm[i]=sm[2*i]+sm[2*i+1];ln[i]=ln[2*i]+ln[2*i+1]
    def push(x):
        if lz[x]:
            for c in (2*x,2*x+1): sm[c]+=lz[x]*ln[c];lz[c]+=lz[x]
            lz[x]=0
    def upd(x,l,r,ql,qr,v):
        if qr<l or r<ql: return
        if ql<=l and r<=qr: sm[x]+=v*ln[x];lz[x]+=v;return
        push(x);m=(l+r)//2;upd(2*x,l,m,ql,qr,v);upd(2*x+1,m+1,r,ql,qr,v);sm[x]=sm[2*x]+sm[2*x+1]
    def qry(x,l,r,ql,qr):
        if qr<l or r<ql: return 0
        if ql<=l and r<=qr: return sm[x]
        push(x);m=(l+r)//2;return qry(2*x,l,m,ql,qr)+qry(2*x+1,m+1,r,ql,qr)
    o=[]
    for q in qs:
        if q[0]==1: upd(1,1,sz,q[1],q[2],q[3])
        else: o.append(str(qry(1,1,sz,q[1],q[2])))
    return '\n'.join(o)+'\n'
def f(a,qs): return T(f"{len(a)} {len(qs)}\n{arr(a)}\n"+''.join(' '.join(map(str,q))+"\n" for q in qs), lazy(a,qs))
def lq(n,q):
    o=[]
    for _ in range(q):
        l=R(1,n);r=R(l,n)
        o.append((1,l,r,R(-10**6,10**6)) if R(0,1) else (2,l,r))
    return o
P('range-add-range-sum','hard',['segment-tree','lazy'],'lazy-propagation','n, q ≤ 10^5','Cộng đoạn, tổng đoạn','Range add, range sum',
 'Truy vấn `1 l r x`: cộng $x$ vào mọi $a_i$ với $l \\le i \\le r$. Truy vấn `2 l r`: in tổng $a_l + \\dots + a_r$.','`1 l r x` adds $x$ on a range; `2 l r` prints the range sum.',
 'Dòng 1: $n$, $q$. Dòng 2: dãy $a$. $q$ dòng truy vấn.','Line 1: $n$, $q$. Line 2: $a$. Then queries.','Kết quả mỗi truy vấn loại 2.','One line per type-2 query.',
 'Segment tree với **lazy propagation**: mỗi nút lưu tổng và giá trị "cộng chờ" cho cả đoạn; đẩy xuống con khi cần đi sâu hơn. Mỗi truy vấn $O(\\log n)$. Cách khác: hai Fenwick tree.',
 'Lazy segment tree, or two Fenwick trees. $O(\\log n)$.',
 [f([1,2,3,4,5],[(2,1,5),(1,2,4,10),(2,1,5),(2,3,3)]),f([R(-10**9,10**9) for _ in range(50000)],lq(50000,50000))])

def scc(n,ed):
    g=[[] for _ in range(n+1)]
    for u,v in ed: g[u].append(v)
    idx=[0]*(n+1);low=[0]*(n+1);on=[False]*(n+1);st=[];cnt=0;t=[1]
    for s in range(1,n+1):
        if idx[s]: continue
        stack=[(s,0)];idx[s]=low[s]=t[0];t[0]+=1;st.append(s);on[s]=True
        while stack:
            u,i=stack[-1]
            if i<len(g[u]):
                stack[-1]=(u,i+1);v=g[u][i]
                if not idx[v]:
                    idx[v]=low[v]=t[0];t[0]+=1;st.append(v);on[v]=True;stack.append((v,0))
                elif on[v]: low[u]=min(low[u],idx[v])
            else:
                stack.pop()
                if stack: p=stack[-1][0];low[p]=min(low[p],low[u])
                if low[u]==idx[u]:
                    cnt+=1
                    while True:
                        w=st.pop();on[w]=False
                        if w==u: break
    return cnt
def f(n,ed): return T(f"{n} {len(ed)}\n"+''.join(f"{u} {v}\n" for u,v in ed), f"{scc(n,ed)}\n")
P('scc-count','hard',['graph','scc'],'scc-2sat','n ≤ 10^5, m ≤ 2·10^5','Đếm thành phần liên thông mạnh','Count strongly connected components',
 'Đếm số thành phần liên thông mạnh của đồ thị có hướng.','Count the strongly connected components of a directed graph.',
 'Dòng 1: $n$, $m$. $m$ dòng: cung $u \\to v$.','Line 1: $n$, $m$. Then arcs.','Một số.','One number.',
 'Tarjan (một lần DFS với `low`) hoặc Kosaraju (DFS trên đồ thị, rồi DFS trên đồ thị ngược theo thứ tự thoát giảm dần). Đồ thị có thể là đường dài $10^5$, nên viết DFS **khử đệ quy** hoặc tăng stack. $O(n + m)$.',
 'Tarjan or Kosaraju; beware deep recursion. $O(n+m)$.',
 [f(5,[(1,2),(2,3),(3,1),(4,5)]),f(3,[]),f(50000,[(R(1,50000),R(1,50000)) for _ in range(60000)]),f(50000,[(i,i+1) for i in range(1,50000)]+[(50000,1)])])

# ---------------------------------------------------------------- write
ids=[p['id'] for p in PROBS]; assert len(ids)==len(set(ids)), 'dup'
old={d['id'] for d in tests}
tests=[d for d in tests if d['id'] not in ids]
for p in PROBS:
    tests.append({'id':p['id'],'tests':p['_tests']})
    samples[p['id']]=p['_tests'][0]
json.dump(tests,open(TP,'w'),ensure_ascii=False)
json.dump(samples,open(SP,'w'),ensure_ascii=False)
meta=[{k:v for k,v in p.items() if k!='_tests'} for p in PROBS]
ts=("import type { CodeProblem } from './codeProblems.ts';\n\n/** Third batch of practice problems (generated by scripts/gen-code-tests-3.py). */\n"
    "export const CODE_PROBLEMS_3: Array<CodeProblem & { editorial: { vi: string; en: string } }> = "+json.dumps(meta,ensure_ascii=False,indent=2)+";\n")
open('src/data/codeProblems3.ts','w').write(ts)
print(len(PROBS),'problems;', sum(len(p['_tests']) for p in PROBS),'tests; total problems', len(tests))

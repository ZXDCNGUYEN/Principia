# Fourth batch: math/olympiad-flavoured problems. Run from the project root.
# Writes src/data/codeProblems4.ts, appends hidden tests to codeProblemTests.json and samples.
import json, random, math, sys
from collections import deque
sys.setrecursionlimit(1 << 20)
sys.set_int_max_str_digits(0)
random.seed(20261220)
TP='src/data/codeProblemTests4.json'; SP='src/data/codeProblemSamples.json'
import os
tests=json.load(open(TP)) if os.path.exists(TP) else []; samples=json.load(open(SP))
PROBS=[]
def T(i,o): return {'stdin':i,'expectedOutput':o}
def P(id, diff, tags, lecture, limits, tvi, ten, svi, sen, ivi, ien, ovi, oen, evi, een, cases):
    PROBS.append(dict(id=id,difficulty=diff,tags=tags,lecture=lecture,limits=limits,title={'vi':tvi,'en':ten},
        statement={'vi':svi,'en':sen},input={'vi':ivi,'en':ien},output={'vi':ovi,'en':oen},editorial={'vi':evi,'en':een},_tests=cases))
R=random.randint
arr=lambda a:' '.join(map(str,a))
MOD=10**9+7
def is_prime(n):
    if n<2: return False
    for p in (2,3,5,7,11,13,17,19,23,29,31,37):
        if n%p==0: return n==p
    d=n-1;s=0
    while d%2==0: d//=2;s+=1
    for a in (2,3,5,7,11,13,17,19,23,29,31,37):
        x=pow(a,d,n)
        if x in (1,n-1): continue
        for _ in range(s-1):
            x=x*x%n
            if x==n-1: break
        else: return False
    return True
def rand_prime(lo,hi):
    while True:
        x=R(lo,hi)
        if is_prime(x): return x

# ---------------------------------------------------------------- easy
def f(a,b,c):
    s=sorted([a,b,c])
    if s[0]+s[1]<=s[2]: r='NONE'
    else:
        d=s[0]**2+s[1]**2-s[2]**2
        r='RIGHT' if d==0 else ('ACUTE' if d>0 else 'OBTUSE')
    return T(f"{a} {b} {c}\n", r+"\n")
P('triangle-type','easy',['math','geometry'],'triangle-theorems','a, b, c ≤ 10^9','Phân loại tam giác','Classify a triangle',
 'Cho ba độ dài $a, b, c$. Nếu không tạo thành tam giác (không suy biến) in `NONE`. Ngược lại in `RIGHT` nếu là tam giác vuông, `ACUTE` nếu nhọn, `OBTUSE` nếu tù.',
 'Given three lengths, print `NONE` if they do not form a non-degenerate triangle, otherwise `RIGHT`, `ACUTE` or `OBTUSE`.',
 'Một dòng ba số nguyên dương $a, b, c$.','Three positive integers.','Một từ.','One word.',
 'Sắp xếp để $c$ lớn nhất. Không là tam giác nếu $a + b \\le c$. So sánh $a^2 + b^2$ với $c^2$ (định lý cos): bằng thì vuông, lớn hơn thì nhọn, nhỏ hơn thì tù. Bình phương tới $10^{18}$ nên dùng `long long`.',
 'Sort so $c$ is largest; compare $a^2+b^2$ with $c^2$ using 64-bit integers.',
 [f(3,4,5),f(1,2,3),f(2,2,3),f(5,5,5),f(10**9,10**9,10**9),f(600000000,800000000,1000000000),f(1,1,2),f(3,4,6)])

def f(a): return T(f"{len(a)}\n{arr(a)}\n", f"{math.gcd(*a)}\n")
P('gcd-array','easy',['math','gcd'],'number-theory','n ≤ 10^5, a_i ≤ 10^{18}','ƯCLN của dãy','GCD of an array',
 'Tính ước chung lớn nhất của $n$ số nguyên dương.','Compute the gcd of $n$ positive integers.',
 'Dòng 1: $n$. Dòng 2: $n$ số.','Line 1: $n$. Line 2: the numbers.','Một số.','One number.',
 '$\\gcd(a_1, \\dots, a_n) = \\gcd(\\gcd(a_1, \\dots, a_{n-1}), a_n)$. Dùng `std::gcd` (C++17) hoặc thuật toán Euclid với `long long`. $O(n\\log A)$.',
 'Fold gcd over the array. $O(n \\log A)$.',
 [f([12,18,24]),f([7]),f([10**18,5*10**17]),f([6*R(1,10**12) for _ in range(30000)]),f([R(1,10**18) for _ in range(30000)])])

def f(n): return T(f"{n}\n", ("YES" if is_prime(n) else "NO")+"\n")
P('prime-check','easy',['math','prime'],'sieve','n ≤ 10^{12}','Kiểm tra số nguyên tố','Primality test',
 'Kiểm tra $n$ có phải số nguyên tố không.','Decide whether $n$ is prime.','Một số $n$.','One integer $n$.','`YES` hoặc `NO`.','`YES` or `NO`.',
 'Thử chia cho mọi $d$ từ 2 đến $\\sqrt n$ ($10^6$ phép chia). Nhớ $n = 1$ không là số nguyên tố. Với $n$ tới $10^{18}$ cần Miller–Rabin.',
 'Trial division up to $\\sqrt n$; $1$ is not prime.',
 [f(97),f(1),f(2),f(999999999989),f(999999999999),f(1000000007),f(4),f(10**12),f(999966000289)])

def f(n): return T(f"{n}\n", f"{n%MOD*((n+1)%MOD)%MOD*((2*n+1)%MOD)%MOD*pow(6,MOD-2,MOD)%MOD}\n")
P('sum-squares','easy',['math','modular'],'m-sums-discrete-calculus','n ≤ 10^{18}','Tổng các bình phương','Sum of squares',
 'Tính $1^2 + 2^2 + \\dots + n^2$ modulo $10^9 + 7$.','Compute $\\sum_{k=1}^n k^2 \\bmod 10^9+7$.','Một số $n$.','One integer $n$.','Kết quả.','The answer.',
 'Dùng công thức $\\frac{n(n+1)(2n+1)}{6}$. Lấy mod từng thừa số trước khi nhân, và **nhân với nghịch đảo của 6** (là $6^{10^9+5}$) thay vì chia, vì phép chia không đi qua phép mod.',
 'Use $n(n+1)(2n+1)/6$, reducing each factor and multiplying by the modular inverse of 6.',
 [f(3),f(1),f(10**6),f(10**18),f(123456789012345678)])

def f(a,b): return T(f"{a}\n{b}\n", f"{int(a)+int(b)}\n")
P('big-add','easy',['bigint','string'],'big-integers','tới $10^5$ chữ số','Cộng số lớn','Big addition',
 'Cộng hai số nguyên không âm có tới $10^5$ chữ số.','Add two non-negative integers with up to $10^5$ digits.',
 'Hai dòng, mỗi dòng một số.','Two lines, one number each.','Tổng.','The sum.',
 'Đọc thành xâu, cộng từ hàng đơn vị lên với biến nhớ, giống cộng tay. Nhớ in cả chữ số nhớ cuối cùng. $O(n)$.','Schoolbook addition with a carry. $O(n)$.',
 [f('123','877'),f('0','0'),f('9'*1000,'1'),f(''.join(str(R(1,9)) for _ in range(1))+''.join(str(R(0,9)) for _ in range(60000)),''.join(str(R(1,9)) for _ in range(1))+''.join(str(R(0,9)) for _ in range(59999)))])

# ---------------------------------------------------------------- medium
def phi(n):
    r=n;p=2
    while p*p<=n:
        if n%p==0:
            while n%p==0: n//=p
            r-=r//p
        p+=1
    if n>1: r-=r//n
    return r
def f(n): return T(f"{n}\n", f"{phi(n)}\n")
P('euler-phi','medium',['math','number-theory'],'m-arithmetic-functions','n ≤ 10^{12}','Hàm phi Euler','Euler totient',
 'Tính $\\varphi(n)$: số các số nguyên từ 1 đến $n$ nguyên tố cùng nhau với $n$.','Compute Euler\'s totient $\\varphi(n)$.',
 'Một số $n$.','One integer $n$.','$\\varphi(n)$.','$\\varphi(n)$.',
 'Phân tích $n$ ra thừa số nguyên tố bằng cách thử $p \\le \\sqrt n$. Với mỗi ước nguyên tố $p$: `res -= res / p`. Phần còn lại $> 1$ cũng là một ước nguyên tố. $O(\\sqrt n)$.',
 'Factor by trial division and apply $\\varphi(n) = n\\prod(1-1/p)$. $O(\\sqrt n)$.',
 [f(36),f(1),f(97),f(10**12),f(999999999989),f(963761198400)])

def crt(a1,m1,a2,m2):
    g=math.gcd(m1,m2)
    if (a2-a1)%g: return -1
    l=m1//g*m2
    k=((a2-a1)//g*pow(m1//g,-1,m2//g))%(m2//g) if m2//g>1 else 0
    return (a1+m1*k)%l
def f(a1,m1,a2,m2): return T(f"{a1} {m1}\n{a2} {m2}\n", f"{crt(a1,m1,a2,m2)}\n")
P('crt-two','medium',['math','crt'],'m-crt','m_1, m_2 ≤ 10^9, 0 ≤ a_i < m_i','Hệ hai đồng dư','Two congruences',
 'Tìm số nguyên không âm $x$ nhỏ nhất thỏa $x \\equiv a_1 \\pmod{m_1}$ và $x \\equiv a_2 \\pmod{m_2}$. In $-1$ nếu vô nghiệm. Hai modulo **không nhất thiết** nguyên tố cùng nhau.',
 'Find the smallest $x \\ge 0$ with $x \\equiv a_1 \\pmod{m_1}$, $x \\equiv a_2 \\pmod{m_2}$, or $-1$. Moduli need not be coprime.',
 'Dòng 1: $a_1$ $m_1$. Dòng 2: $a_2$ $m_2$.','Two lines: $a_i$ $m_i$.','Một số.','One number.',
 'Đặt $x = a_1 + m_1 k$. Cần $m_1 k \\equiv a_2 - a_1 \\pmod{m_2}$. Gọi $g = \\gcd(m_1, m_2)$: vô nghiệm nếu $g \\nmid a_2 - a_1$; ngược lại $k \\equiv \\frac{a_2-a_1}{g}\\cdot\\left(\\frac{m_1}{g}\\right)^{-1} \\pmod{\\frac{m_2}{g}}$ (nghịch đảo bằng Euclid mở rộng). Đáp số nhỏ hơn $\\operatorname{lcm} \\le 10^{18}$, cẩn thận tràn số khi nhân: dùng `__int128`.',
 'Write $x = a_1 + m_1k$ and solve for $k$ modulo $m_2/g$ with extended Euclid; use 128-bit products.',
 [f(2,3,3,5),f(1,4,2,6),f(3,4,1,6),f(0,1,0,1),f(5,10**9,7,999999937),f(123456,1000000000,654321,999999999),f(10,12,4,18),f(R(0,10**9-1),10**9,R(0,10**9-7),10**9-6)])

N6=10**6
FACT=[1]*(2*N6+2)
for i in range(1,2*N6+2): FACT[i]=FACT[i-1]*i%MOD
def C(n,k): return FACT[n]*pow(FACT[k]*FACT[n-k]%MOD,MOD-2,MOD)%MOD
def f(n): return T(f"{n}\n", f"{C(2*n,n)*pow(n+1,MOD-2,MOD)%MOD}\n")
P('catalan-mod','medium',['math','combinatorics'],'m-catalan-stirling','n ≤ 10^6','Số Catalan','Catalan numbers',
 'Tính số dãy ngoặc đúng độ dài $2n$, modulo $10^9 + 7$.','Count balanced bracket sequences of length $2n$, modulo $10^9+7$.',
 'Một số $n$.','One integer $n$.','Kết quả.','The answer.',
 'Đáp số là $C_n = \\frac{1}{n+1}\\binom{2n}{n}$. Tính trước giai thừa tới $2n$, nghịch đảo bằng Fermat nhỏ $a^{p-2}$. $O(n)$.',
 '$C_n = \\binom{2n}{n}/(n+1)$ with factorials and Fermat inverses. $O(n)$.',
 [f(3),f(1),f(0),f(10),f(1000),f(10**6)])

DER=[1,0]
for i in range(2,N6+1): DER.append((i-1)*(DER[-1]+DER[-2])%MOD)
def f(n): return T(f"{n}\n", f"{DER[n]}\n")
P('derangements','medium',['math','combinatorics','dp'],'m-inclusion-exclusion','n ≤ 10^6','Hoán vị không điểm cố định','Derangements',
 '$n$ người đổi quà, mỗi người nhận đúng một món và không ai nhận lại quà của mình. Có bao nhiêu cách? In modulo $10^9 + 7$.',
 'Count permutations of $n$ with no fixed point, modulo $10^9+7$.','Một số $n$.','One integer $n$.','Kết quả.','The answer.',
 'Truy hồi $D_n = (n-1)(D_{n-1} + D_{n-2})$, $D_0 = 1$, $D_1 = 0$. Hoặc bù trừ $D_n = \\sum (-1)^k \\frac{n!}{k!}$. $O(n)$.',
 '$D_n = (n-1)(D_{n-1}+D_{n-2})$. $O(n)$.',
 [f(3),f(1),f(2),f(4),f(5),f(1000),f(10**6)])

def f(games):
    out=[]
    for g in games:
        x=0
        for v in g: x^=v
        out.append('First' if x else 'Second')
    return T(f"{len(games)}\n"+''.join(f"{len(g)}\n{arr(g)}\n" for g in games), '\n'.join(out)+'\n')
P('nim-game','medium',['game-theory'],'m-combinatorial-games','tổng số đống ≤ 2·10^5, a_i ≤ 10^9','Trò chơi Nim','Nim',
 'Có nhiều đống sỏi. Hai người lần lượt chọn một đống và bốc ít nhất một viên. Ai không bốc được thì thua. Với mỗi ván, in `First` nếu người đi trước thắng, ngược lại `Second`.',
 'Classic Nim: print `First` if the first player wins, otherwise `Second`.',
 'Dòng 1: số ván $t$. Mỗi ván: dòng số đống $k$, dòng $k$ số.','$t$ games, each: $k$ then $k$ pile sizes.','$t$ dòng.','$t$ lines.',
 'Định lý Bouton: người đi trước thua khi và chỉ khi XOR mọi đống bằng 0. $O(\\sum k)$.','Bouton: first player loses iff the XOR is 0.',
 [f([[3,4,5],[1,1],[7]]),f([[R(0,10**9) for _ in range(R(1,5))] for _ in range(20000)]+[[5,5,5,5]]*1000)])

def mobius_upto(n):
    mu=[1]*(n+1);pr=[];comp=[False]*(n+1)
    mu[0]=0
    for i in range(2,n+1):
        if not comp[i]: pr.append(i);mu[i]=-1
        for p in pr:
            if i*p>n: break
            comp[i*p]=True
            if i%p==0: mu[i*p]=0;break
            mu[i*p]=-mu[i]
    return mu
MU=mobius_upto(N6)
def coprime(n):
    s=0
    for d in range(1,n+1):
        if MU[d]: s+=MU[d]*(n//d)**2
    return s
def f(n): return T(f"{n}\n", f"{coprime(n)}\n")
P('coprime-pairs','medium',['math','mobius'],'m-arithmetic-functions','N ≤ 10^6','Đếm cặp nguyên tố cùng nhau','Coprime pairs',
 'Đếm số cặp có thứ tự $(a, b)$ với $1 \\le a, b \\le N$ và $\\gcd(a, b) = 1$.','Count ordered pairs $(a,b)$ in $[1,N]^2$ with $\\gcd(a,b)=1$.',
 'Một số $N$.','One integer $N$.','Kết quả (có thể vượt $2^{31}$).','The answer (may exceed $2^{31}$).',
 'Nghịch đảo Möbius: đáp số $= \\sum_{d=1}^{N} \\mu(d) \\lfloor N/d \\rfloor^2$. Sàng tuyến tính tính $\\mu$ trong $O(N)$. Cách khác: $2\\sum_{k\\le N}\\varphi(k) - 1$.',
 'Möbius: $\\sum_d \\mu(d)\\lfloor N/d\\rfloor^2$, or $2\\sum\\varphi(k)-1$.',
 [f(3),f(1),f(10),f(1000),f(10**6)])

def vp(n,p):
    s=0
    while n: n//=p;s+=n
    return s
def f(qs): return T(f"{len(qs)}\n"+''.join(f"{n} {p}\n" for n,p in qs), ''.join(f"{vp(n,p)}\n" for n,p in qs))
P('legendre','medium',['math','number-theory'],'m-lte-legendre','n ≤ 10^{18}, p nguyên tố ≤ 10^9, q ≤ 10^4','Số mũ của p trong n!','Exponent of p in n!',
 'Mỗi truy vấn cho $n$ và số nguyên tố $p$. In số mũ lớn nhất $e$ để $p^e$ chia hết $n!$.','For each query, print the largest $e$ with $p^e \\mid n!$.',
 'Dòng 1: $q$. Mỗi dòng: $n$ $p$.','Line 1: $q$. Then $n$ $p$ per line.','$q$ dòng.','$q$ lines.',
 'Công thức Legendre: $e = \\lfloor n/p \\rfloor + \\lfloor n/p^2 \\rfloor + \\cdots$. Lặp `n /= p; e += n;` để tránh tràn khi tính $p^k$. $O(\\log_p n)$ mỗi truy vấn.',
 'Legendre: repeatedly divide $n$ by $p$ and add. $O(\\log_p n)$.',
 [f([(100,5),(10,2),(1,2)]),f([(R(1,10**18),rand_prime(2,10**9) if R(0,1) else [2,3,5,7][R(0,3)]) for _ in range(5000)])])

def matmul(A,B,m): return [[sum(A[i][k]*B[k][j] for k in range(len(B)))%m for j in range(len(B[0]))] for i in range(len(A))]
def rec(a,b,u0,u1,n):
    if n==0: return u0%MOD
    M=[[a%MOD,b%MOD],[1,0]];Rm=[[1,0],[0,1]];e=n-1
    while e:
        if e&1: Rm=matmul(Rm,M,MOD)
        M=matmul(M,M,MOD);e>>=1
    return (Rm[0][0]*u1+Rm[0][1]*u0)%MOD
def f(a,b,u0,u1,n): return T(f"{a} {b} {u0} {u1} {n}\n", f"{rec(a,b,u0,u1,n)}\n")
P('linear-recurrence','medium',['math','matrix'],'m-linear-recurrence','n ≤ 10^{18}, 0 ≤ a, b, u_0, u_1 < 10^9+7','Dãy truy hồi bậc hai','Second-order recurrence',
 'Dãy $u_{n} = a\\,u_{n-1} + b\\,u_{n-2}$ với $u_0$, $u_1$ cho trước. Tính $u_n \\bmod (10^9+7)$.','Compute $u_n \\bmod 10^9+7$ for $u_n = a u_{n-1} + b u_{n-2}$.',
 'Một dòng: $a$ $b$ $u_0$ $u_1$ $n$.','One line: $a$ $b$ $u_0$ $u_1$ $n$.','Kết quả.','The answer.',
 '$\\begin{pmatrix}u_{n}\\\\u_{n-1}\\end{pmatrix} = \\begin{pmatrix}a&b\\\\1&0\\end{pmatrix}^{n-1}\\begin{pmatrix}u_1\\\\u_0\\end{pmatrix}$. Lũy thừa nhanh ma trận $2\\times2$: $O(8\\log n)$ phép nhân.',
 'Fast exponentiation of the $2\\times2$ companion matrix. $O(\\log n)$.',
 [f(1,1,0,1,10),f(2,3,1,1,0),f(2,3,1,1,1),f(1,1,0,1,10**18),f(R(0,MOD-1),R(0,MOD-1),R(0,MOD-1),R(0,MOD-1),R(1,10**18)),f(5,MOD-6,0,1,123456789)])

S2=[[0]*1001 for _ in range(1001)];S2[0][0]=1
for i in range(1,1001):
    for k in range(1,i+1): S2[i][k]=(k*S2[i-1][k]+S2[i-1][k-1])%MOD
def f(qs): return T(f"{len(qs)}\n"+''.join(f"{n} {k}\n" for n,k in qs), ''.join(f"{S2[n][k]}\n" for n,k in qs))
P('stirling2','medium',['math','combinatorics','dp'],'m-catalan-stirling','0 ≤ k ≤ n ≤ 1000, q ≤ 10^5','Số Stirling loại 2','Stirling numbers of the second kind',
 'Mỗi truy vấn $n$ $k$: đếm số cách chia $n$ đồ vật phân biệt thành $k$ nhóm khác rỗng (các nhóm không phân biệt), modulo $10^9+7$.',
 'Count partitions of $n$ labelled items into $k$ non-empty unlabelled groups, modulo $10^9+7$.',
 'Dòng 1: $q$. Mỗi dòng $n$ $k$.','Line 1: $q$. Then $n$ $k$.','$q$ dòng.','$q$ lines.',
 'Bảng $S(n,k) = k\\,S(n-1,k) + S(n-1,k-1)$ (phần tử thứ $n$ vào nhóm cũ hoặc đứng riêng), $S(0,0)=1$. Tính trước $O(1000^2)$, trả lời $O(1)$.',
 'Precompute $S(n,k) = kS(n-1,k)+S(n-1,k-1)$. $O(n^2)$.',
 [f([(4,2),(3,3),(5,0),(0,0)]),f([(n,R(0,n)) for n in (R(0,1000) for _ in range(30000))])])

def ptriples(N):
    c=0;m=2
    while m*m+1<=N:
        for n in range(1 if m%2==0 else 2,m,2):
            if m*m+n*n>N: break
            if math.gcd(m,n)==1: c+=1
        m+=1
    return c
def f(n): return T(f"{n}\n", f"{ptriples(n)}\n")
P('pythagorean-count','medium',['math','number-theory'],'m-diophantine','N ≤ 10^8','Đếm bộ ba Pythagoras nguyên thủy','Primitive Pythagorean triples',
 'Đếm số bộ $(a, b, c)$ nguyên dương với $a < b$, $a^2 + b^2 = c^2$, $\\gcd(a,b,c) = 1$ và $c \\le N$.','Count primitive Pythagorean triples with $a<b$ and $c \\le N$.',
 'Một số $N$.','One integer $N$.','Một số.','One number.',
 'Mỗi bộ nguyên thủy ứng với đúng một cặp $m > n > 0$, $\\gcd(m,n) = 1$, $m - n$ lẻ, qua $a, b = m^2 - n^2, 2mn$ và $c = m^2 + n^2$. Duyệt $m \\le \\sqrt N$ ($10^4$) và $n < m$ khác tính chẵn lẻ với $m$, dừng khi $m^2 + n^2 > N$, đếm các cặp có $\\gcd = 1$. Khoảng $10^7$ phép gcd. Lưu ý: mỗi cặp cho đúng một bộ dù $a$ hay $b$ lớn hơn.',
 'Use Euclid\'s parametrisation $c = m^2+n^2$ and count coprime $n$ of opposite parity for each $m$.',
 [f(20),f(5),f(4),f(100),f(10**6),f(10**8)])

def f(par,qs):
    n=len(par);LOG=18
    up=[[0]*(n+1) for _ in range(LOG)]
    for i in range(1,n+1): up[0][i]=par[i-1]
    for j in range(1,LOG):
        uj=up[j];pj=up[j-1]
        for i in range(1,n+1): uj[i]=pj[pj[i]]
    out=[]
    for v,k in qs:
        if k>=(1<<LOG): out.append(0);continue
        for j in range(LOG):
            if k>>j&1: v=up[j][v]
            if v==0: break
        out.append(v)
    return T(f"{n} {len(qs)}\n{arr(par)}\n"+''.join(f"{v} {k}\n" for v,k in qs), ''.join(f"{x}\n" for x in out))
def randtree(n): return [0]+[R(max(1,i-50),i-1) for i in range(2,n+1)]
P('kth-ancestor','medium',['tree','binary-lifting'],'euler-tour-binary-lifting','n, q ≤ 10^5','Tổ tiên thứ k','k-th ancestor',
 'Cây gốc 1 có $n$ đỉnh, $p_i$ là cha của $i$ ($p_1 = 0$, và $p_i < i$). Mỗi truy vấn $v$ $k$: in tổ tiên thứ $k$ của $v$ (cha là tổ tiên thứ 1), hoặc 0 nếu không tồn tại.',
 'Rooted tree with parents $p_i < i$; answer the $k$-th ancestor of $v$, or 0.',
 'Dòng 1: $n$ $q$. Dòng 2: $p_1 \\dots p_n$. $q$ dòng: $v$ $k$ ($0 \\le k \\le n$).','Line 1: $n$ $q$. Line 2: parents. Then queries.','$q$ dòng.','$q$ lines.',
 'Bảng nhảy nhị phân `up[j][v]` = tổ tiên thứ $2^j$; quy ước tổ tiên của 0 là 0. Phân tích $k$ theo bit. $O((n+q)\\log n)$.',
 'Binary lifting; decompose $k$ into bits. $O((n+q)\\log n)$.',
 [f([0,1,1,2,4],[(5,1),(5,2),(5,3),(5,4),(3,0)]),f(randtree(60000),[(R(1,60000),R(0,3000)) for _ in range(60000)]),f([0]+list(range(1,50000)),[(R(1,50000),R(0,50000)) for _ in range(50000)])])

def wb(g):
    n=len(g);m=len(g[0]);INF=10**9
    d=[[INF]*m for _ in range(n)];d[0][0]=1 if g[0][0]=='#' else 0
    dq=deque([(0,0)])
    while dq:
        x,y=dq.popleft()
        for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
            a,b=x+dx,y+dy
            if 0<=a<n and 0<=b<m:
                w=1 if g[a][b]=='#' else 0
                if d[x][y]+w<d[a][b]:
                    d[a][b]=d[x][y]+w
                    (dq.append if w else dq.appendleft)((a,b))
    return d[n-1][m-1]
def f(g): return T(f"{len(g)} {len(g[0])}\n"+''.join(r+"\n" for r in g), f"{wb(g)}\n")
def rg(n,m,p): return [''.join('#' if random.random()<p else '.' for _ in range(m)) for _ in range(n)]
P('break-walls','medium',['graph','bfs'],'bfs-variants','n, m ≤ 500','Phá ít tường nhất','Fewest walls to break',
 'Lưới $n \\times m$ gồm `.` (trống) và `#` (tường). Đi 4 hướng từ ô $(1,1)$ tới ô $(n,m)$. Mỗi lần bước vào một ô tường thì phải phá nó. Tính số tường ít nhất phải phá (tính cả ô xuất phát nếu là tường).',
 'Move in 4 directions from the top-left to the bottom-right; entering a wall cell costs 1 (including the start). Minimise the cost.',
 'Dòng 1: $n$ $m$. $n$ dòng lưới.','Line 1: $n$ $m$. Then the grid.','Một số.','One number.',
 'Đồ thị trọng số 0/1 (vào ô trống tốn 0, ô tường tốn 1): **BFS 0-1** với deque, cạnh 0 đẩy đầu, cạnh 1 đẩy cuối. $O(nm)$.',
 '0-1 BFS with a deque. $O(nm)$.',
 [f(['.#.','##.','..#']),f(['.']),f(['#']),f(rg(300,300,0.4)),f(rg(400,400,0.7)),f(['.'*400]*400)])

def sum_mins(a):
    n=len(a);L=[0]*n;Rr=[0]*n;st=[]
    for i in range(n):
        while st and a[st[-1]]>=a[i]: st.pop()
        L[i]=st[-1] if st else -1;st.append(i)
    st=[]
    for i in range(n-1,-1,-1):
        while st and a[st[-1]]>a[i]: st.pop()
        Rr[i]=st[-1] if st else n;st.append(i)
    return sum(a[i]*(i-L[i])*(Rr[i]-i) for i in range(n))%MOD
def f(a): return T(f"{len(a)}\n{arr(a)}\n", f"{sum_mins(a)}\n")
P('sum-subarray-mins','medium',['stack','contribution'],'monotonic-stack','n ≤ 2·10^5, a_i ≤ 10^9','Tổng min mọi đoạn con','Sum of subarray minimums',
 'Tính tổng $\\min(a_l, \\dots, a_r)$ trên mọi đoạn con $1 \\le l \\le r \\le n$, modulo $10^9 + 7$.','Sum the minimum of every subarray, modulo $10^9+7$.',
 'Dòng 1: $n$. Dòng 2: dãy $a$.','Line 1: $n$. Line 2: $a$.','Kết quả.','The answer.',
 'Kỹ thuật đóng góp: $a_i$ là min của $(i - L_i)(R_i - i)$ đoạn, với $L_i$ là vị trí gần nhất bên trái có giá trị **nhỏ hơn**, $R_i$ bên phải có giá trị **nhỏ hơn hoặc bằng** (tránh đếm trùng). Tìm bằng ngăn xếp đơn điệu. $O(n)$.',
 'Contribution technique with a monotonic stack (strict on one side). $O(n)$.',
 [f([3,1,2,4]),f([5]),f([2,2,2]),f([R(1,10**9) for _ in range(100000)]),f(list(range(1,100001)))])

def pell(D):
    a0=math.isqrt(D);m,d,a=0,1,a0;h1,h=1,a0;k1,k=0,1
    while h*h-D*k*k!=1:
        m=d*a-m;d=(D-m*m)//d;a=(a0+m)//d
        h1,h=h,a*h+h1;k1,k=k,a*k+k1
    return h,k
def f(ds): return T(f"{len(ds)}\n"+''.join(f"{d}\n" for d in ds), ''.join("%d %d\n"%pell(d) for d in ds))
nonsq=[d for d in range(2,101) if math.isqrt(d)**2!=d]
P('pell-equation','hard',['math','number-theory'],'m-diophantine','2 ≤ D ≤ 100, D không chính phương','Phương trình Pell','Pell equation',
 'Với mỗi $D$, tìm nghiệm nguyên dương nhỏ nhất $(x, y)$ của $x^2 - D y^2 = 1$.','For each $D$, print the fundamental solution of $x^2 - Dy^2 = 1$.',
 'Dòng 1: $t$. Mỗi dòng một số $D$.','Line 1: $t$. Then $D$ per line.','Mỗi dòng: $x$ $y$.','Each line: $x$ $y$.',
 'Duyệt $y = 1, 2, \\dots$ và kiểm tra $1 + Dy^2$ chính phương là quá chậm ($D = 61$ có $y \\approx 2{,}26\\cdot10^8$). Dùng **liên phân số** của $\\sqrt D$: các phân số hội tụ $h_k/k_k$, nghiệm đầu tiên có $h^2 - Dk^2 = 1$ là đáp số. Với $D \\le 100$, $x < 2\\cdot10^9$ nên `long long` đủ.',
 'Continued fraction convergents of $\\sqrt D$; the first one with $h^2-Dk^2=1$ is the answer.',
 [f([2,3,5]),f(nonsq)])

def interp(ys,x):
    n=len(ys)-1;p=MOD;x%=p
    if x<=n: return ys[x]%p
    pre=[1]*(n+2);suf=[1]*(n+2)
    for i in range(n+1): pre[i+1]=pre[i]*((x-i)%p)%p
    for i in range(n,-1,-1): suf[i]=suf[i+1]*((x-i)%p)%p
    fact=[1]*(n+1)
    for i in range(1,n+1): fact[i]=fact[i-1]*i%p
    r=0
    for i in range(n+1):
        num=pre[i]*suf[i+1]%p
        den=fact[i]*fact[n-i]%p
        t=ys[i]*num%p*pow(den,p-2,p)%p
        r=(r-t if (n-i)%2 else r+t)%p
    return r
def f(ys,x): return T(f"{len(ys)-1} {x}\n{arr(ys)}\n", f"{interp(ys,x)}\n")
P('lagrange-eval','hard',['math','polynomial'],'m-interpolation-newton','n ≤ 10^5, x ≤ 10^{18}','Nội suy giá trị đa thức','Evaluate an interpolated polynomial',
 'Đa thức $P$ bậc không quá $n$ có các giá trị $P(0), P(1), \\dots, P(n)$ (đã lấy modulo $10^9+7$). Tính $P(x) \\bmod (10^9+7)$.',
 'Given $P(0..n)$ modulo $10^9+7$ for a polynomial of degree $\\le n$, compute $P(x)$.',
 'Dòng 1: $n$ $x$. Dòng 2: $n+1$ giá trị.','Line 1: $n$ $x$. Line 2: the $n+1$ values.','Kết quả.','The answer.',
 'Nội suy Lagrange tại các điểm $0..n$: $P(x) = \\sum_i y_i \\prod_{j\\ne i}\\frac{x-j}{i-j}$. Mẫu số là $i!\\,(n-i)!\\,(-1)^{n-i}$; tử số dùng tích tiền tố và hậu tố của $(x - j)$. Tổng $O(n)$ (cộng $O(n \\log p)$ nếu tính nghịch đảo riêng). Nếu $x \\le n$ thì trả $y_x$.',
 'Lagrange at $0..n$ with prefix/suffix products of $(x-j)$ and factorial denominators. $O(n)$.',
 [f([0,1,5,14],4),f([7],10**18),f([pow(i,5,MOD)*3%MOD for i in range(6)],10**18),f([sum(pow(k,10,MOD) for k in range(1,i+1))%MOD for i in range(12)],10**12),f([R(0,MOD-1) for _ in range(50001)],R(10**17,10**18))])

def bsgs(a,b,m):
    a%=m;b%=m
    if b==1%m: return 0
    n=math.isqrt(m)+1
    an=pow(a,n,m);vals={}
    cur=b
    for q in range(n+1):
        vals[cur]=q;cur=cur*a%m
    cur=1
    for p in range(1,n+1):
        cur=cur*an%m
        if cur in vals:
            x=n*p-vals[cur]
            # find smallest: check candidates
            return x
    return -1
def smallest_log(a,b,m):
    x=bsgs(a,b,m)
    if x<0: return -1
    # ensure smallest by scanning order: smallest = x mod ord(a); compute order
    phi_=m-1;o=phi_;t=phi_;p=2;fs=[]
    while p*p<=t:
        if t%p==0:
            fs.append(p)
            while t%p==0: t//=p
        p+=1
    if t>1: fs.append(t)
    for q in fs:
        while o%q==0 and pow(a,o//q,m)==1: o//=q
    return x%o
def f(qs): return T(f"{len(qs)}\n"+''.join(f"{a} {b} {p}\n" for a,b,p in qs), ''.join(f"{smallest_log(a,b,p)}\n" for a,b,p in qs))
dq=[]
for _ in range(6):
    p=rand_prime(10**8,10**9);a=R(2,p-1)
    if R(0,1): b=pow(a,R(0,p-2),p)
    else: b=R(1,p-1)
    dq.append((a,b,p))
P('discrete-log','hard',['math','number-theory','bsgs'],'m-order-primitive-root','p nguyên tố ≤ 10^9, 1 ≤ a, b < p, t ≤ 10','Logarit rời rạc','Discrete logarithm',
 'Tìm số nguyên không âm $x$ nhỏ nhất với $a^x \\equiv b \\pmod p$, hoặc in $-1$ nếu không có.','Find the smallest $x \\ge 0$ with $a^x \\equiv b \\pmod p$, or $-1$.',
 'Dòng 1: $t$. Mỗi dòng: $a$ $b$ $p$.','Line 1: $t$. Then $a$ $b$ $p$.','$t$ dòng.','$t$ lines.',
 '**Baby-step giant-step**: đặt $n = \\lceil\\sqrt p\\rceil$, lưu $b\\cdot a^q$ ($0 \\le q \\le n$) vào bảng băm, rồi thử $a^{np}$ với $p = 1, 2, \\dots$ Gặp trùng thì $x = np - q$. Để chắc chắn là nhỏ nhất, duyệt $p$ tăng dần và với cùng giá trị giữ $q$ **lớn nhất**. $O(\\sqrt p)$ mỗi truy vấn.',
 'Baby-step giant-step in $O(\\sqrt p)$; keep the largest $q$ per value so the first hit is minimal.',
 [f([(2,8,11),(3,1,7),(2,3,7),(5,5,13)]),f(dq)])

def grundy_table(S,mx):
    g=[0]*(mx+1)
    for v in range(1,mx+1):
        seen=set(g[v-s] for s in S if s<=v)
        x=0
        while x in seen: x+=1
        g[v]=x
    return g
def f(S,piles):
    g=grundy_table(S,max(piles));x=0
    for p in piles: x^=g[p]
    return T(f"{len(S)} {len(piles)}\n{arr(S)}\n{arr(piles)}\n", ("First" if x else "Second")+"\n")
P('subtraction-game','medium',['game-theory','grundy'],'m-combinatorial-games','k ≤ 10, mỗi đống ≤ 10^5, số đống ≤ 10^5','Trò chơi bốc sỏi tổng quát','Generalised subtraction game',
 'Có nhiều đống sỏi và tập $S$ gồm $k$ số. Mỗi lượt, người chơi chọn một đống và bốc đúng $s$ viên với $s \\in S$ (đống phải còn đủ). Ai không đi được thì thua. In `First` hoặc `Second`.',
 'Remove exactly $s \\in S$ stones from one pile; the player who cannot move loses.',
 'Dòng 1: $k$ $m$. Dòng 2: $k$ số của $S$. Dòng 3: $m$ đống.','Line 1: $k$ $m$. Line 2: $S$. Line 3: piles.','`First` hoặc `Second`.','`First` or `Second`.',
 'Sprague–Grundy: $g(v) = \\operatorname{mex}\\{g(v - s)\\}$. Tính bảng tới đống lớn nhất trong $O(k\\cdot\\max)$, rồi XOR giá trị Grundy các đống.',
 'Compute Grundy values with mex and XOR them.',
 [f([1,3,4],[7]),f([2],[1,1]),f([1,2],[3,3]),f([R(1,20) for _ in range(5)],[R(1,10**5) for _ in range(50000)]),f([1,5,7,11],[R(1,10**5) for _ in range(80000)])])

def qr(a,p):
    a%=p
    if a==0: return 'YES'
    return 'YES' if pow(a,(p-1)//2,p)==1 else 'NO'
def f(qs): return T(f"{len(qs)}\n"+''.join(f"{a} {p}\n" for a,p in qs), ''.join(qr(a,p)+"\n" for a,p in qs))
P('quadratic-residue','medium',['math','number-theory'],'m-quadratic-residues','p nguyên tố lẻ ≤ 10^9, 0 ≤ a < p, q ≤ 10^5','Thặng dư bậc hai','Quadratic residue',
 'Với mỗi truy vấn $a$ $p$ ($p$ nguyên tố lẻ), kiểm tra phương trình $x^2 \\equiv a \\pmod p$ có nghiệm không.','Decide whether $x^2 \\equiv a \\pmod p$ is solvable.',
 'Dòng 1: $q$. Mỗi dòng $a$ $p$.','Line 1: $q$. Then $a$ $p$.','$q$ dòng `YES`/`NO`.','$q$ lines `YES`/`NO`.',
 'Tiêu chuẩn Euler: $a \\ne 0$ là thặng dư khi và chỉ khi $a^{(p-1)/2} \\equiv 1$. $a = 0$ luôn có nghiệm $x = 0$. Lũy thừa nhanh, $O(\\log p)$ mỗi truy vấn.',
 'Euler criterion $a^{(p-1)/2} \\equiv 1$; $a = 0$ is trivially yes.',
 [f([(2,7),(3,7),(0,5),(4,13)]),f([(R(0,p-1),p) for p in (rand_prime(3,10**9) for _ in range(300)) for _ in range(100)])])

def iex(N,ps):
    k=len(ps);s=0
    for mask in range(1,1<<k):
        prod=1;bits=0
        for i in range(k):
            if mask>>i&1:
                prod*=ps[i];bits+=1
                if prod>N: break
        if prod>N: continue
        s+=(N//prod) if bits%2 else -(N//prod)
    return s
SMALLP=[2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71]
def f(N,ps): return T(f"{N} {len(ps)}\n{arr(ps)}\n", f"{iex(N,ps)}\n")
P('divisible-by-any','medium',['math','inclusion-exclusion','bitmask'],'m-inclusion-exclusion','N ≤ 10^{18}, k ≤ 15','Chia hết cho ít nhất một số','Divisible by at least one',
 'Cho $k$ số nguyên tố phân biệt. Đếm các số nguyên từ 1 đến $N$ chia hết cho ít nhất một số trong đó.','Count integers in $[1,N]$ divisible by at least one of $k$ distinct primes.',
 'Dòng 1: $N$ $k$. Dòng 2: $k$ số nguyên tố.','Line 1: $N$ $k$. Line 2: the primes.','Một số.','One number.',
 'Bù trừ trên $2^k$ tập con: tập có $j$ phần tử đóng góp $(-1)^{j+1}\\lfloor N / \\prod \\rfloor$. Tích có thể vượt $10^{18}$: dừng nhân (bỏ qua tập) khi tích $> N$, kiểm tra bằng phép chia trước khi nhân để tránh tràn. $O(2^k k)$.',
 'Inclusion–exclusion over subsets with overflow-safe products. $O(2^k k)$.',
 [f(30,[2,3,5]),f(1,[2]),f(10**18,SMALLP[:15]),f(10**12,[999983,999979,2,3]),f(R(10**17,10**18),random.sample(SMALLP,12))])

def shortest_div(a):
    n=len(a);last={0:0};s=0;best=n+1
    for i,x in enumerate(a,1):
        s=(s+x)%n
        if s in last: best=min(best,i-last[s])
        last[s]=i
    return best
def f(a): return T(f"{len(a)}\n{arr(a)}\n", f"{shortest_div(a)}\n")
P('shortest-divisible-segment','medium',['math','prefix-sum','pigeonhole'],'m-pigeonhole','n ≤ 2·10^5, a_i ≤ 10^9','Đoạn ngắn nhất chia hết cho n','Shortest segment divisible by n',
 'Cho dãy $n$ số nguyên dương. Theo nguyên lý Dirichlet luôn có một đoạn liên tiếp khác rỗng có tổng chia hết cho $n$. In độ dài **ngắn nhất** của đoạn như vậy.',
 'By pigeonhole some non-empty segment has sum divisible by $n$. Print the shortest such length.',
 'Dòng 1: $n$. Dòng 2: dãy $a$.','Line 1: $n$. Line 2: $a$.','Một số.','One number.',
 'Đoạn $(l, r]$ có tổng chia hết $n$ khi $S_l \\equiv S_r \\pmod n$. Với mỗi $r$, chỉ cần vị trí **gần nhất** trước đó có cùng số dư: lưu `last[S mod n]`. $O(n)$.',
 'Store the last index of each prefix-sum residue. $O(n)$.',
 [f([1,2,3]),f([5]),f([1,1,1,1]),f([R(1,10**9) for _ in range(100000)]),f([1]*99999+[100000])])

def cp(pts):
    pts=sorted(pts)
    best=[float('inf')]
    def rec(lo,hi):
        if hi-lo<=3:
            for i in range(lo,hi):
                for j in range(i+1,hi):
                    dx=pts[i][0]-pts[j][0];dy=pts[i][1]-pts[j][1];d=dx*dx+dy*dy
                    if d<best[0]: best[0]=d
            return sorted(pts[lo:hi],key=lambda p:p[1])
        mid=(lo+hi)//2;mx=pts[mid][0]
        L=rec(lo,mid);Rr=rec(mid,hi)
        merged=[];i=j=0
        while i<len(L) or j<len(Rr):
            if j==len(Rr) or (i<len(L) and L[i][1]<=Rr[j][1]): merged.append(L[i]);i+=1
            else: merged.append(Rr[j]);j+=1
        strip=[p for p in merged if (p[0]-mx)**2<best[0]]
        for i in range(len(strip)):
            for j in range(i+1,min(i+8,len(strip))):
                dy=strip[j][1]-strip[i][1]
                if dy*dy>=best[0]: break
                dx=strip[j][0]-strip[i][0];d=dx*dx+dy*dy
                if d<best[0]: best[0]=d
        return merged
    rec(0,len(pts))
    return best[0]
def f(pts): return T(f"{len(pts)}\n"+''.join(f"{x} {y}\n" for x,y in pts), f"{cp(pts)}\n")
P('closest-pair','hard',['geometry','divide-and-conquer'],'divide-and-conquer','2 ≤ n ≤ 10^5, |x|, |y| ≤ 10^9','Cặp điểm gần nhất','Closest pair of points',
 'Cho $n$ điểm trên mặt phẳng. In **bình phương** khoảng cách nhỏ nhất giữa hai điểm (hai điểm có thể trùng nhau).','Print the minimum **squared** distance between two of the $n$ points.',
 'Dòng 1: $n$. $n$ dòng: $x$ $y$.','Line 1: $n$. Then points.','Một số nguyên.','One integer.',
 'Chia để trị: sắp theo $x$, giải hai nửa, $\\delta$ = min hai nửa; xét các điểm trong dải $|x - x_{mid}| < \\delta$ sắp theo $y$, mỗi điểm chỉ so với vài điểm kế tiếp. $O(n\\log n)$. Bình phương tới $8\\cdot10^{18}$: dùng `long long` (vừa đủ) hoặc `__int128`. Cách khác: sắp theo $x$ và quét với `set` theo $y$.',
 'Divide and conquer, or a sweep with a set ordered by $y$. $O(n \\log n)$; squared distances fit in 64 bits.',
 [f([(0,0),(3,4),(1,1)]),f([(5,5),(5,5)]),f([(R(-10**9,10**9),R(-10**9,10**9)) for _ in range(50000)]),f([(i*1000,R(0,10)) for i in range(40000)])])

# ---------------------------------------------------------------- write
ids=[p['id'] for p in PROBS]; assert len(ids)==len(set(ids)), 'dup'
tests=[d for d in tests if d['id'] not in ids]
for p in PROBS:
    tests.append({'id':p['id'],'tests':p['_tests']})
    samples[p['id']]=p['_tests'][0]
json.dump(tests,open(TP,'w'),ensure_ascii=False)
json.dump(samples,open(SP,'w'),ensure_ascii=False)
meta=[{k:v for k,v in p.items() if k!='_tests'} for p in PROBS]
ts=("import type { CodeProblem } from './codeProblems.ts';\n\n/** Fourth batch: math and olympiad-flavoured problems (generated by scripts/gen-code-tests-4.py). */\n"
    "export const CODE_PROBLEMS_4: Array<CodeProblem & { editorial: { vi: string; en: string } }> = "+json.dumps(meta,ensure_ascii=False,indent=2)+";\n")
open('src/data/codeProblems4.ts','w').write(ts)
print(len(PROBS),'problems;', sum(len(p['_tests']) for p in PROBS),'tests; total problems', len(tests))

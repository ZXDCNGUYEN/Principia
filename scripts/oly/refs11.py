# Batch 10: APIO 2024 and 2025. R = reference, B = independent brute force, GRADER = function tasks (see server/graders).
R, B, GRADER = {}, {}, {}
R['apio24sep'] = r'''
#include <bits/stdc++.h>
using namespace std;
int main() {
  int T; scanf("%d", &T);
  while (T--) {
    int n, m; scanf("%d%d", &n, &m); vector<int> f(n), miss(n), in(n), cnt(n);
    for (int i = 1; i < n; i++) scanf("%d", &f[i]), miss[f[i]]++;
    vector<vector<int>> s(m, vector<int>(n - 1)); for (auto &a : s) for (int &x : a) scanf("%d", &x);
    int full = 0, bad = 0, ans = 0;
    for (int j = 0; j < n - 1; j++) {
      for (auto &a : s) full += ++cnt[a[j]] == m;
      int x = s[0][j]; in[x] = 1; bad += miss[x] > 0;
      if (f[x] && --miss[f[x]] == 0 && in[f[x]]) bad--;
      ans += full == j + 1 && !bad;
    }
    printf("%d\n", ans);
  }
}
'''
B['apio24sep'] = r'''
#include <bits/stdc++.h>
using namespace std;
int main() {   // every way to cut the list into days, checked by simulating the tree
  int T; scanf("%d", &T);
  while (T--) {
    int n, m; scanf("%d%d", &n, &m); vector<int> f(n); for (int i = 1; i < n; i++) scanf("%d", &f[i]);
    vector<vector<int>> s(m, vector<int>(n - 1)); for (auto &a : s) for (int &x : a) scanf("%d", &x);
    int best = 0;
    for (int c = 0; c < 1 << (n - 2); c++) {
      bool ok = 1; vector<int> gone(n); int l = 0;
      for (int j = 0; j < n - 1 && ok; j++) if (j == n - 2 || c >> j & 1) {
        set<int> d(s[0].begin() + l, s[0].begin() + j + 1);
        for (auto &a : s) ok &= set<int>(a.begin() + l, a.begin() + j + 1) == d;
        for (size_t r = d.size(); r--;) for (int x : vector<int>(d.begin(), d.end())) { bool leaf = 1; for (int y = 1; y < n; y++) if (f[y] == x && !gone[y]) leaf = 0; if (leaf) gone[x] = 1, d.erase(x); }
        ok &= d.empty(); l = j + 1;
      }
      if (ok) best = max(best, __builtin_popcount(c) + 1);
    }
    printf("%d\n", best);
  }
}
'''
R['apio24train'] = r'''
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int L[4000000], Rr[4000000], c[4000000], cn, S; vector<int> root, rs, ls;
int add(int o, int l, int r, int p) { int x = ++cn; L[x] = L[o]; Rr[x] = Rr[o]; c[x] = c[o] + 1; if (l == r) return x; int m = (l + r) / 2; if (p <= m) L[x] = add(L[o], l, m, p); else Rr[x] = add(Rr[o], m + 1, r, p); return x; }
int ask(int o, int l, int r, int q) { int s = 0; while (o && q >= l) { if (q >= r) return s + c[o]; int m = (l + r) / 2; if (q <= m) o = L[o], r = m; else s += c[L[o]], o = Rr[o], l = m + 1; } return s; }
// meals with l < start and end < r; the tree roots go over meals sorted by start, latest first
int meals(int l, int k) { int i = ls.end() - upper_bound(ls.begin(), ls.end(), l); return k ? ask(root[i], 0, S - 1, k - 1) : 0; }   // k = number of distinct ends < r
struct C { ll d; int t; int from; };
int main() {
  int n, m, w; scanf("%d%d%d", &n, &m, &w); vector<ll> T(n); for (ll &x : T) scanf("%lld", &x);
  vector<array<int, 5>> t(m); for (auto &x : t) for (int &y : x) scanf("%d", &y);
  vector<pair<int, int>> e(w); for (auto &x : e) scanf("%d%d", &x.first, &x.second), rs.push_back(x.second), ls.push_back(x.first);
  sort(e.begin(), e.end()); sort(ls.begin(), ls.end()); sort(rs.begin(), rs.end()); rs.erase(unique(rs.begin(), rs.end()), rs.end()); S = max<int>(1, rs.size());
  root = {0}; for (int i = w; i--;) root.push_back(add(root.back(), 0, S - 1, lower_bound(rs.begin(), rs.end(), e[i].second) - rs.begin()));
  const int END = rs.size();
  vector<deque<C>> q(n); auto cost = [&](int v, const C &a, int k) { return a.d + T[v] * meals(a.t, k); };
  auto push = [&](int v, C x) {              // x arrives later than everything in q[v]: once it is better, it stays better
    auto &d = q[v];
    while (!d.empty()) {
      C &y = d.back(); int lo = y.from, hi = END + 1;
      while (lo < hi) { int k = (lo + hi) / 2; if (cost(v, x, k) <= cost(v, y, k)) hi = k; else lo = k + 1; }
      if (lo <= y.from) { d.pop_back(); continue; }
      x.from = lo; if (lo <= END) d.push_back(x); return;
    }
    x.from = 0; d.push_back(x);
  };
  auto best = [&](int v, int k) { auto &d = q[v]; if (d.empty()) return -1LL; while (d.size() > 1 && d[1].from <= k) d.pop_front(); return cost(v, d[0], k); };
  push(0, {0, 0, 0});
  vector<array<int, 3>> ev; for (int i = 0; i < m; i++) ev.push_back({t[i][2], 1, i}), ev.push_back({t[i][3], 0, i});
  sort(ev.begin(), ev.end()); vector<ll> d(m, -1);
  for (auto &x : ev) { int i = x[2]; if (x[1]) { d[i] = best(t[i][0], lower_bound(rs.begin(), rs.end(), x[0]) - rs.begin()); if (d[i] >= 0) d[i] += t[i][4]; } else if (d[i] >= 0) push(t[i][1], {d[i], t[i][3], 0}); }
  printf("%lld\n", best(n - 1, END));
}
'''
B['apio24train'] = r'''
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int main() {
  int n, m, w; scanf("%d%d%d", &n, &m, &w); vector<ll> T(n); for (ll &x : T) scanf("%lld", &x);
  vector<array<int, 5>> t(m); for (auto &x : t) for (int &y : x) scanf("%d", &y);
  vector<pair<int, int>> e(w); for (auto &x : e) scanf("%d%d", &x.first, &x.second);
  sort(t.begin(), t.end(), [](auto &a, auto &b) { return a[2] < b[2]; });
  auto wait = [&](int l, int r) { ll c = 0; for (auto &x : e) c += x.first > l && x.second < r; return c; };
  vector<ll> d(m, -1); ll ans = -1; auto up = [](ll &a, ll b) { if (a < 0 || b < a) a = b; };
  for (int i = 0; i < m; i++) {
    if (!t[i][0]) up(d[i], T[0] * wait(0, t[i][2]) + t[i][4]);
    for (int j = 0; j < i; j++) if (d[j] >= 0 && t[j][1] == t[i][0] && t[j][3] <= t[i][2]) up(d[i], d[j] + T[t[i][0]] * wait(t[j][3], t[i][2]) + t[i][4]);
    if (d[i] >= 0 && t[i][1] == n - 1) up(ans, d[i] + T[n - 1] * wait(t[i][3], 2e9));
  }
  printf("%lld\n", ans);
}
'''
R['apio24show'] = r'''
#include "show.h"
const int N = 5000;
static vector<int> primes() { vector<int> p(N + 1); int last = 1; for (int i = 2; i <= N; i++) { bool ok = 1; for (int j = 2; j * j <= i; j++) if (i % j == 0) ok = 0; p[i] = last; if (ok) last = i; } return p; }   // p[i]: largest prime below i
vector<pair<int, int>> Alice() {
  long long x = setN(N); auto p = primes(); vector<pair<int, int>> e;
  for (int i = 2; i <= N; i++) e.push_back({x % p[i] + 1, i});
  return e;
}
long long Bob(vector<pair<int, int>> V) {
  auto p = primes(); sort(V.begin(), V.end(), [](auto &a, auto &b) { return a.second > b.second; });
  __int128 x = 0, m = 1; int last = 0;       // Chinese remainder theorem over the distinct primes that are left
  for (auto &e : V) {
    int q = p[e.second]; if (q == last || m > (__int128)1e18) continue;
    while (x % q != e.first - 1) x += m;
    m *= q; last = q;
  }
  return x;
}
'''
R['apio25hack'] = r'''
#include "hack.h"
int hack() {
  long long lo = 500000000, len = 500000001;   // n has a multiple in [lo, lo + len)
  while (len > 1) {
    long long h = (len + 1) / 2, a = ceil(sqrt((double)h)), b = (h + a - 1) / a;
    // differences a*j + lo + (a-1) - i cover [lo, lo + a*b) exactly once
    if (lo + a * b > lo + len) b = h / a;       // never test beyond the interval
    h = a * b; vector<long long> x;
    for (int i = 1; i <= a; i++) x.push_back(i);
    for (int j = 1; j <= b; j++) x.push_back(lo + a * j);
    if (collisions(x) > 0) len = h; else lo += h, len -= h;
  }
  long long m = lo, r = lo;
  for (long long p = 2; r > 1; p++) {
    if (p * p > r) p = r;
    if (r % p) continue;
    while (r % p == 0) r /= p;
    while (m % p == 0 && collisions({1, 1 + m / p}) > 0) m /= p;
  }
  return m;
}
'''
R['apio25perm'] = r'''
#include "permgame.h"
typedef vector<int> V;
static V P; static vector<V> cyc;            // P: current permutation, cyc: its cycles longer than 1
static void cycles() {
  int n = P.size(); V s(n); cyc.clear();
  for (int i = 0; i < n; i++) if (!s[i] && P[i] != i) { V c; for (int j = i; !s[j]; j = P[j]) s[j] = 1, c.push_back(j); cyc.push_back(c); }
  sort(cyc.begin(), cyc.end(), [](const V &a, const V &b) { return a.size() > b.size(); });
}
static V join(const V &ids, int m) {          // m indices, a run of consecutive ones from every chosen cycle
  V t; int left = ids.size();
  for (int i : ids) { left--; for (int x : cyc[i]) { if ((int)t.size() + left >= m) break; t.push_back(x); } }
  return t;
}
static V zigzag(const V &c, int m) {          // 0 2 4 .. 5 3 1: every edge is an arc or cuts off a 2-cycle
  V t; for (int i = 0; i < m; i += 2) t.push_back(c[i]);
  for (int i = m - 1 - m % 2; i > 0; i -= 2) t.push_back(c[i]);
  return t;
}
static V cut(const V &c, int m) {             // m even, |c| >= m + 2: every edge is an arc or leaves an m-cycle
  int L = c.size(), d = min(m, L - m), h = m / 2; V t;
  if (d >= h) { for (int i = 0; i < h; i++) t.push_back(i); for (int i = h - 1; i >= 0; i--) t.push_back(d + i); }
  else {                                      // rows of d consecutive positions, a Hamiltonian cycle of the grid
    int R = m / d; if (R % 2 && d % 2) R--;
    int rest = m - R * d; V last;
    vector<V> ext(d);
    for (int row = R; rest > 0; row++) for (int i = 0; i + 1 < d && rest > 0; i += 2) ext[i].push_back(row), rest -= 2;
    for (int i = 0; i < d; i++) {             // the last row, with pairs of the rows below hanging from it
      last.push_back((R - 1) * d + i);
      if (i % 2 == 0 && !ext[i].empty()) { for (int r : ext[i]) last.push_back(r * d + i); for (int j = ext[i].size(); j--;) last.push_back(ext[i][j] * d + i + 1); }
    }
    t = last;
    if (d % 2 == 0) for (int i = d - 1, k = 0; i >= 0; i--, k++) for (int r = 0; r < R - 1; r++) t.push_back((k % 2 ? r : R - 2 - r) * d + i);
    else { for (int r = R - 2, k = 0; r >= 0; r--, k++) for (int i = 1; i < d; i++) t.push_back(r * d + (k % 2 ? i : d - i)); for (int r = 0; r < R - 1; r++) t.push_back(r * d); }
  }
  for (int &x : t) x = c[x];
  return t;
}
static V cycleMove(int m) {
  int q = cyc.size(); auto len = [&](int i) { return (int)cyc[i].size(); };
  for (int i = 0; i < q; i++) if (len(i) == m) return cyc[i];
  V ids; int sum = 0;
  if (m % 2) {
    for (int i = q; i--;) if (len(i) > m && len(i) % 2) return zigzag(cyc[i], m);
    int E = 0, o0 = 0; for (int i = 0; i < q; i++) if (len(i) % 2) o0 = max(o0, len(i)); else E += len(i);
    if (o0 + E >= m) {                        // one odd cycle and as few even ones as possible
      for (int i = 0; i < q && sum + o0 < m; i++) if (len(i) % 2 == 0) ids.push_back(i), sum += len(i);
      for (int i = 0; i < q; i++) if (len(i) % 2) { ids.push_back(i); break; }
      return join(ids, m);
    }
    for (int i = 0; i < q; i++) if (len(i) % 2 == 0) ids.push_back(i), sum += len(i);
    for (int i = 0; i < q && sum < m; i++) if (len(i) % 2) ids.push_back(i), sum += len(i);
    return join(ids, m);
  }
  for (int i = 0; i < q; i++) if (len(i) % m == 0) return cut(cyc[i], m);
  int M = 3 * m; vector<int> d(M + 1, 1e9); d[0] = 0;   // the fewest cycles with total length m, 2m or 3m: one cut less later
  vector<vector<char>> use(q, vector<char>(M + 1));
  for (int i = 0; i < q; i++) for (int x = M; x >= len(i); x--) if (d[x - len(i)] + 1 < d[x]) d[x] = d[x - len(i)] + 1, use[i][x] = 1;
  int x = m; for (int y : {2 * m, 3 * m}) if (d[y] < d[x]) x = y;
  if (d[x] <= q) { for (int i = q; i--;) if (use[i][x]) ids.push_back(i), x -= len(i); return join(ids, m); }
  for (int i = 0; i < q; i++) if (len(i) >= m + 2) return cut(cyc[i], m);
  for (int i = 0; i < q && sum < m + 2; i++) ids.push_back(i), sum += len(i);
  return join(ids, m);
}
int Alice(int m, int e, V u, V v, int n, V p) {
  P = p; vector<V> g(m); for (int i = 0; i < e; i++) g[u[i]].push_back(v[i]), g[v[i]].push_back(u[i]);
  auto fixed = [&] { int f = 0; for (int i = 0; i < n; i++) f += P[i] == i; return f; };
  int f = fixed(), k = n - f; for (auto &a : g) if (a.size() > 2) return f;
  cycles(); int goal;
  if (m == 2) goal = n;
  else if (k < m) goal = f;
  else if (e == m - 1) goal = n - m + 1;
  else if (m % 2 == 0) goal = k == m ? f + 1 : n - m - 1;
  else {
    V o; int E = 0, at = 0; for (auto &c : cyc) if (c.size() % 2) o.push_back(c.size()); else E += c.size();
    while (at + 1 < (int)o.size() && o[at] + E < m) E += o[at] + o[at + 1], at += 2;
    goal = f + min((int)o.size() - at, k - m + 1);
  }
  goal = max(goal, f);
  V order; int s = 0; if (e == m - 1) while (g[s].size() > 1) s++;   // the vertices along the path or the cycle
  for (int a = s, b = -1; (int)order.size() < m;) { order.push_back(a); int c = -1; for (int x : g[a]) if (x != b && (c < 0)) c = x; b = a; a = c; }
  while (fixed() < goal) {
    cycles(); V t;
    if (e == m - 1) { V ids; int sum = 0; for (int i = 0; sum < m; i++) ids.push_back(i), sum += cyc[i].size(); t = join(ids, m); }
    else t = cycleMove(m);
    V a(m); for (int i = 0; i < m; i++) a[order[i]] = t[i];
    int j = Bob(a); swap(P[a[u[j]]], P[a[v[j]]]);
  }
  return goal;
}
'''
R['apio25rot'] = r'''
#include "rotatelib.h"
void energy(int n, vector<int> v) {
  const int M = 50000, H = M / 2; vector<int> o(n); iota(o.begin(), o.end(), 0); sort(o.begin(), o.end(), [&](int a, int b) { return v[a] < v[b]; });
  auto at = [&](int i) { return v[o[i % n]] + i / n * M; };
  int h = n / 2, odd = n % 2, s = 0, th = 0;
  for (;; s++) {                             // a direction with h lines on each side (and one line on it when n is odd)
    if (odd) { th = at(s); if (at(s + h) <= th + H && at(s + h + 1) >= th + H) break; }
    else { int lo = max(at(s + h - 1) - H, at(s + n - 1) - M), hi = min(at(s), at(s + h) - H); if (lo <= hi) { th = hi; break; } }
  }
  for (int k = 0; k < h; k++) {
    int i = s + odd + k, j = i + h, d = (at(j) - H) - at(i);
    if (d > 0) rotate({o[i % n]}, d); else if (d < 0) rotate({o[j % n]}, -d);
  }
}
'''
GRADER.update(apio24show='show.h', apio25hack='hack.h', apio25perm='permgame.h', apio25rot='rotatelib.h')

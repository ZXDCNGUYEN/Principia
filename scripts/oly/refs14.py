# Batch 13: IOI 2025. R = reference, B = independent brute force, GRADER = function tasks (see server/graders).
R, B, GRADER = {}, {}, dict(ioi25souv='souvenirs.h', ioi25triples='triples.h', ioi25map='worldmap.h', ioi25migr='migrations.h')
R['ioi25souv'] = r'''
#include "souvenirs.h"
typedef long long ll;
static int n, known; static vector<ll> p; static vector<int> bought;   // prices of the kinds known .. n-1 are known
static pair<vector<int>, ll> buy(ll m) { auto r = transaction(m); for (int x : r.first) bought[x]++; r.second = m - r.second; return r; }
static void solve(vector<int> l, ll sum) {   // these kinds cost sum together; afterwards every price from l[0] on is known
  int a = l[0];
  while (true) {
    while (l.back() >= known) sum -= p[l.back()], l.pop_back();
    if (l.size() == 1) break;
    auto r = buy(sum / (ll)l.size()); solve(r.first, r.second);        // less than the price of a, at least the cheapest unknown one
  }
  p[a] = sum;
  if (known > a + 1) { auto r = buy(sum - 1); solve(r.first, r.second); }
  known = a;
}
void buy_souvenirs(int N, ll P0) {
  n = known = N; p.assign(n, 0); bought.assign(n, 0); auto r = buy(P0 - 1); solve(r.first, r.second);
  for (int i = 1; i < n; i++) while (bought[i] < i) buy(p[i]);
}
'''
R['ioi25map'] = r'''
#include "worldmap.h"
vector<vector<int>> create_map(int N, int M, vector<int> A, vector<int> B) {
  vector<vector<int>> g(N + 1), d; vector<char> in(N + 1), seen(N + 1);
  for (int i = 0; i < M; i++) g[A[i]].push_back(B[i]), g[B[i]].push_back(A[i]);
  function<void(int)> dfs = [&](int v) {     // d: colours used on each antidiagonal
    seen[v] = in[v] = 1; vector<int> up; for (int u : g[v]) if (in[u]) up.push_back(u);
    if (up.empty()) up = {v};
    d.push_back({v}); d.push_back(up); d.push_back({v});
    for (int u : g[v]) if (!seen[u]) dfs(u), d.push_back({v});
    in[v] = 0;
  };
  dfs(1); int K = 2 * N; vector<vector<int>> C(K, vector<int>(K));
  for (int i = 0; i < K; i++) for (int j = 0; j < K; j++) { auto &x = d[i + j]; C[i][j] = x[min(i, K - 1 - j) % x.size()]; }
  return C;
}
'''
R['ioi25fest'] = r'''
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int main() {
  int n; ll x; scanf("%d%lld", &n, &x); vector<ll> p(n), t(n); vector<int> one, o, r;
  for (int i = 0; i < n; i++) { scanf("%lld%lld", &p[i], &t[i]); (t[i] == 1 ? one : o).push_back(i); }
  sort(one.begin(), one.end(), [&](int a, int b) { return p[a] < p[b]; });
  sort(o.begin(), o.end(), [&](int a, int b) { return p[a] * t[a] * (t[b] - 1) < p[b] * t[b] * (t[a] - 1); });
  size_t i = 0; for (; i < o.size() && (x - p[o[i]]) * t[o[i]] >= x; i++) x = min((x - p[o[i]]) * t[o[i]], (ll)1e15), r.push_back(o[i]);
  o.erase(o.begin(), o.begin() + i); const int C = 40; int m = o.size();   // from here every purchase loses coins, and the loss doubles
  vector<ll> f(C, -1); f[0] = x; vector<array<bool, C>> take(m);
  for (int k = 0; k < m; k++) for (int c = C; --c;) { ll y = f[c - 1] < p[o[k]] ? -1 : (f[c - 1] - p[o[k]]) * t[o[k]]; take[k][c] = y > f[c]; if (y > f[c]) f[c] = y; }
  vector<ll> s(1); for (int j : one) s.push_back(s.back() + p[j]);
  int best = -1, bc = 0, bo = 0; for (int c = 0; c < C; c++) if (f[c] >= 0) { int z = upper_bound(s.begin(), s.end(), f[c]) - s.begin() - 1; if (c + z > best) best = c + z, bc = c, bo = z; }
  vector<int> q; for (int k = m; k--;) if (bc && take[k][bc]) q.push_back(o[k]), bc--;
  r.insert(r.end(), q.rbegin(), q.rend()); r.insert(r.end(), one.begin(), one.begin() + bo);
  printf("%d\n", (int)r.size()); for (int j : r) printf("%d ", j); puts("");
}
'''
B['ioi25fest'] = r'''
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int main() {      // best number of coins for every set of coupons
  int n; ll a; scanf("%d%lld", &n, &a); vector<ll> p(n), t(n); for (int i = 0; i < n; i++) scanf("%lld%lld", &p[i], &t[i]);
  vector<ll> f(1 << n, -1); f[0] = a; int b = 0;
  for (int s = 0; s < 1 << n; s++) if (f[s] >= 0) { b = max(b, __builtin_popcount(s)); for (int i = 0; i < n; i++) if (!(s >> i & 1) && f[s] >= p[i]) f[s | 1 << i] = max(f[s | 1 << i], (f[s] - p[i]) * t[i]); }
  printf("%d\n", b);
}
'''
R['ioi25llama'] = r'''
#include <bits/stdc++.h>
using namespace std;
typedef vector<int> V;
const int G = 18;
int n, m; V T, H, best; V sp[G]; array<V, G> up[3];
int low(int l, int r) { int k = __lg(r - l + 1), a = sp[k][l], b = sp[k][r - (1 << k) + 1]; return H[b] < H[a] ? b : a; }   // leftmost column with the smallest H
int main() {
  scanf("%d%d", &n, &m); T.resize(n); H.resize(m); for (int &x : T) scanf("%d", &x); for (int &x : H) scanf("%d", &x);
  for (auto &s : sp) s.resize(m); iota(sp[0].begin(), sp[0].end(), 0);
  for (int k = 1; k < G; k++) for (int i = 0; i + (1 << k) <= m; i++) { int a = sp[k - 1][i], b = sp[k - 1][i + (1 << (k - 1))]; sp[k][i] = H[b] < H[a] ? b : a; }
  V mn = T, mx = T; for (int i = 1; i < n; i++) mn[i] = min(mn[i], mn[i - 1]), mx[i] = max(mx[i], mx[i - 1]);
  best.assign(m, -1); V l(m), r(m); for (auto &u : up) for (auto &v : u) v.resize(m);
  for (int j = 0; j < m; j++) {                    // the widest row that column j reaches from the top, and the free columns around j in it
    int a = 0, b = n; while (a < b) { int c = (a + b) / 2; if (mn[c] <= H[j]) b = c; else a = c + 1; }
    l[j] = r[j] = j; for (auto &u : up) u[0][j] = j; if (!a) continue; best[j] = mx[a - 1];
    for (int k = G; k--;) { if (r[j] + (1 << k) < m) { int x = r[j] + 1, y = r[j] + (1 << k); (void)x; (void)y; } }
  }
  { // nearest columns to the left and right with H >= best[j]: sparse table of maxima
    vector<V> q(G, H); for (int k = 1; k < G; k++) for (int i = 0; i + (1 << k) <= m; i++) q[k][i] = max(q[k - 1][i], q[k - 1][i + (1 << (k - 1))]);
    for (int j = 0; j < m; j++) if (best[j] >= 0) {
      for (int k = G; k--;) if (r[j] + (1 << k) < m && q[k][r[j] + 1] < best[j]) r[j] += 1 << k;
      for (int k = G; k--;) if (l[j] - (1 << k) >= 0 && q[k][l[j] - (1 << k)] < best[j]) l[j] -= 1 << k;
      up[0][0][j] = low(l[j], r[j]); up[1][0][j] = low(j, r[j]); up[2][0][j] = low(l[j], j);
    }
  }
  for (auto &u : up) for (int k = 1; k < G; k++) for (int j = 0; j < m; j++) u[k][j] = u[k - 1][u[k - 1][j]];
  auto climb = [&](int t, int c, int L, int R) { auto ok = [&](int j) { return (t == 1 || l[j] >= L) && (t == 2 || r[j] <= R); };
    if (!ok(c)) return c;
    for (int k = G; k--;) if (ok(up[t][k][c])) c = up[t][k][c];
    return up[t][0][c]; };                          // the first column whose row leaves [L, R], or the last one of the chain
  auto end = [&](int c, int L, int R) {
    c = climb(0, c, L, R); if (l[c] >= L && r[c] <= R) return c;
    bool a = l[c] < L, b = r[c] > R; if (a && b) return low(L, R);
    if (a) { c = low(L, r[c]); c = climb(1, c, L, R); return r[c] > R ? low(L, R) : c; }
    c = low(l[c], R); c = climb(2, c, L, R); return l[c] < L ? low(L, R) : c;
  };
  int q; scanf("%d", &q); while (q--) { int L, R, S, D; scanf("%d%d%d%d", &L, &R, &S, &D); puts(end(S, L, R) == end(D, L, R) ? "1" : "0"); }
}
'''
R['ioi25llama'] = R['ioi25llama'].replace('''    for (int k = G; k--;) { if (r[j] + (1 << k) < m) { int x = r[j] + 1, y = r[j] + (1 << k); (void)x; (void)y; } }
''', '')
B['ioi25llama'] = r'''
#include <bits/stdc++.h>
using namespace std;
int main() {
  int n, m, q; scanf("%d%d", &n, &m); vector<int> t(n), h(m); for (int &x : t) scanf("%d", &x); for (int &x : h) scanf("%d", &x); scanf("%d", &q);
  while (q--) {
    int L, R, S, D; scanf("%d%d%d%d", &L, &R, &S, &D); vector<vector<char>> v(n, vector<char>(m)); vector<pair<int, int>> s = {{0, S}}; v[0][S] = 1;
    while (!s.empty()) { auto [i, j] = s.back(); s.pop_back(); for (auto [a, b] : {pair(i + 1, j), pair(i - 1, j), pair(i, j + 1), pair(i, j - 1)}) if (a >= 0 && a < n && b >= L && b <= R && !v[a][b] && t[a] > h[b]) v[a][b] = 1, s.push_back({a, b}); }
    puts(v[0][D] ? "1" : "0");
  }
}
'''

# M = 20 and 500: found by simulated annealing
T20 = '8 9 10 7 12 5 6 15 3 1 2 1 4 3 2 7 6 5 2 3'
T500 = '74 83 106 61 60 63 62 61 66 65 64 93 56 71 70 59 74 73 72 49 64 69 52 81 80 83 82 81 76 39 74 89 42 87 70 83 84 95 94 93 50 99 90 97 88 75 94 57 92 59 58 81 120 15 64 65 18 115 114 113 180 119 118 117 108 75 2 113 112 5 126 3 108 35 10 105 8 13 40 5 60 91 8 113 20 95 18 3 20 15 5 17 148 147 26 18 12 23 34 9 32 17 18 29 36 15 2 33 24 71 168 167 8 5 6 125 124 161 14 1 52 157 58 49 56 7 6 53 44 11 10 189 48 187 144 45 4 145 34 101 32 199 38 197 36 27 26 221 192 31 30 209 20 207 86 165 24 83 202 203 20 219 218 217 32 175 224 223 222 199 252 107 68 105 66 185 4 231 104 61 60 97 240 239 238 195 54 235 8 233 200 87 128 85 126 87 226 123 80 79 82 259 138 257 136 73 34 133 252 267 30 265 270 269 146 125 260 143 150 263 100 147 118 281 116 53 94 153 276 49 110 51 158 243 126 291 104 153 170 121 120 167 138 179 136 177 114 143 174 141 130 309 308 169 136 135 84 219 150 19 80 129 198 159 196 157 94 193 324 323 90 151 204 209 94 201 104 145 204 335 100 109 178 199 176 105 218 93 92 215 170 301 184 189 114 187 164 125 178 21 60 121 312 311 172 221 198 175 168 31 70 29 192 245 246 75 144 209 186 41 140 39 204 203 152 43 222 155 148 51 10 151 228 259 56 87 54 157 166 275 20 273 162 65 270 63 214 403 244 177 10 11 70 173 14 35 236 289 118 255 20 253 230 17 44 25 194 247 22 91 10 51 132 241 34 15 14 99 182 97 102 41 210 143 24 5 206 139 20 9 70 31 30 221 14 27 64 217 78 9 60 21 124 57 122 209 16 343 68 341 50 71 92 135 46 7 176 333 58 141 40 61 82 103 320 35 318 187 48 321 70 51 72 43 26 157 46 155 78 119 120 19 34 83 104 37 168 57 166 27 110 43 30 73 94 93 48 25 68 99 100 289 54 41 84 285 126 59 8 79 90 11 92 277 52 85 116 137 70 3 112 407 22 75 76 63 106 127 28 399 14 101 252 11 114 255 20 117 390 17'
R['ioi25triples'] = r'''
#include "triples.h"
typedef long long ll; typedef vector<int> V;
ll count_triples(V H) {
  int n = H.size(); ll r = 0; auto at = [&](int i) { return i >= 0 && i < n ? H[i] : 0; };
  auto good = [&](int i, int j, int k) {
    if (i < 0 || k >= n || i >= j || j >= k) return 0;
    int a = j - i, b = k - j, x = H[i], y = H[j], z = H[k], m = max({x, y, z}), s = min({x, y, z}); return int(m == a + b && s == min(a, b) && x + y + z == 2 * m);
  };
  for (int i = 0; i < n; i++) {
    int x = H[i], k = i + x; if (k < n) { int j = k - at(k), l = i + at(k); r += good(i, j, k); if (l != j) r += good(i, l, k); }          // i is the highest
    k = i - x; if (k >= 0) { int j = k + at(k), l = i - at(k); r += good(k, j, i); if (l != j) r += good(k, l, i); }                      // k is the highest
    int j = i + x; if (j < n && at(j) > x) r += good(i, j, i + at(j));                                                                     // j is the highest, H[i] = j - i
  }
  // j is the highest and H[i] = k - j, H[k] = j - i: then i + H[i] = k - H[k] = s
  vector<V> A(n), B(n); for (int i = 0; i < n; i++) { if (i + H[i] < n) A[i + H[i]].push_back(i); if (i >= H[i]) B[i - H[i]].push_back(i); }
  for (int s = 0; s < n; s++) {
    if ((ll)A[s].size() * B[s].size() <= n) { for (int i : A[s]) for (int k : B[s]) r += H[i] != H[k] && H[i + H[k]] == H[i] + H[k]; }
    else for (int j = 0; j < n; j++) {
      int i = j - H[j] + s, k = j + H[j] + s; if (i < 0 || i % 2 || k / 2 >= n) continue;
      i /= 2; k /= 2; r += i < s && s < k && i + H[i] == s && k - H[k] == s && H[i] != H[k];
    }
  }
  return r;
}
V construct_range(int M, int K) {
  if (M == 20 || M == 500) { stringstream f(M == 20 ? "@20" : "@500"); V h(M); for (int &x : h) f >> x; return h; }
  // three parts: H[i] - i depends on i mod g in the first, H[k] + k on k mod g in the last; the middle takes the best height for every j
  int n = M, g = 0.481 * sqrt(n), n1 = 0.3809 * n, n2 = 0.6188 * n; vector<ll> w(g), z(g); V h(n, 1);
  for (int r = 0; r < g; r++) w[r] = -2 * r + 2ll * g * (ll)floor(0.1238 * n / g / 2 + (0.0239) * r), z[r] = 2 * r + 2ll * g * (ll)floor(0.8871 * n / g / 2 + (0.9995) * r);
  auto put = [&](int i, ll x) { if (x >= 1 && x < n) h[i] = x; };
  for (int i = 0; i < n1; i++) put(i, i + w[i % g]);
  for (int k = n2; k < n; k++) put(k, z[k % g] - k);
  for (int j = n1; j < n2; j++) {
    ll best = 0, bh = 1;
    for (int r = 0; r < g; r++) {        // i = r mod g, height q = j + w[r], k = i + q
      ll q = j + w[r]; if (q < 1 || q >= n || z[(r + q) % g] != q + j) continue;
      ll lo = max<ll>({0, n2 - q, 1 - w[r]}), hi = min<ll>({n1, n - q, n - w[r]}), f = lo + ((r - lo) % g + g) % g, c = f < hi ? (hi - 1 - f) / g + 1 : 0;
      if (c > best) best = c, bh = q;
    }
    h[j] = bh;
  }
  return h;
}
'''
R['ioi25triples'] = R['ioi25triples'].replace('@20', T20).replace('@500', T500)
B['ioi25triples'] = r'''
#include "triples.h"
long long count_triples(vector<int> H) {
  int n = H.size(); long long r = 0;
  for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) for (int k = j + 1; k < n; k++) { array<int, 3> a = {H[i], H[j], H[k]}, b = {j - i, k - j, k - i}; sort(a.begin(), a.end()); sort(b.begin(), b.end()); r += a == b; }
  return r;
}
vector<int> construct_range(int M, int K) { return vector<int>(M, 1); }
'''

R['ioi25migr'] = r'''
#include "migrations.h"
typedef pair<int, int> E; typedef vector<E> G; typedef unsigned __int128 B;
// Plan: 30 sites send 3 messages that tell the blocks of both ends, then 9 sites send 5 messages that leave a single candidate.
const int A = 30, F = 9, Q = 14;                    // Q: size of a block
// lim[m][r]: edges + vertices of a candidate graph that m messages and r sites can usually resolve (found by search; every branch was checked)
static const int lim[6][F + 1] = {{0}, {0, 5, 2}, {0, 5, 10, 6, 3}, {0, 5, 10, 23, 25, 20, 15, 11, 6, 3},
  {0, 5, 10, 23, 74, 115, 145, 154, 136, 127}, {0, 5, 10, 23, 74, 278, 587, 955, 1306, 1557}};
static unsigned rs; static unsigned rnd() { rs ^= rs << 13; rs ^= rs >> 17; rs ^= rs << 5; return rs; }
static int cnt(B x) { return __builtin_popcountll((unsigned long long)x) + __builtin_popcountll((unsigned long long)(x >> 64)); }
static int low(B x) { unsigned long long l = x; return l ? __builtin_ctzll(l) : 64 + __builtin_ctzll((unsigned long long)(x >> 64)); }
static unordered_map<string, bool> memo;
static bool solve(const G &g, int m, int r);
static G add(const G &g, int v) { set<int> s; for (auto &e : g) s.insert(e.first), s.insert(e.second); G h = g; for (int x : s) h.push_back({x, v}); return h; }
// splits the edges into 5 groups, one for every message value; group 0 keeps all m messages. Every group must be solvable afterwards.
static bool attempt(const G &g, int m, int r, vector<G> &out, int t) {
  out.assign(5, G()); vector<int> nm; for (auto &e : g) nm.push_back(e.first), nm.push_back(e.second);
  sort(nm.begin(), nm.end()); nm.erase(unique(nm.begin(), nm.end()), nm.end()); int n = nm.size(), left = g.size(); vector<B> a(n);
  for (auto &e : g) { int x = lower_bound(nm.begin(), nm.end(), e.first) - nm.begin(), y = lower_bound(nm.begin(), nm.end(), e.second) - nm.begin(); a[x] |= (B)1 << y; a[y] |= (B)1 << x; }
  for (int c = 0; c < 5 && left; c++) {
    if (c && !m) break;
    int cap = r == 1 ? 3 : lim[m - (c > 0)][r - 1]; G take; bool ok = false;
    for (int full = cap; cap >= 3 && !ok; cap = min(cap - 1, cap - full / 16)) {
      B best = 0; int part = -1, bs = -1, brest = 0; vector<int> deg(n); for (int x = 0; x < n; x++) deg[x] = cnt(a[x]);
      for (int s = 0; s < n; s++) if (deg[s] && (n <= 60 || s % (n / 30) == 0)) {       // grow a dense piece from s
        B in = (B)1 << s, nb = a[s]; int e = 0, u = 1, pt = -1, rm = 0; vector<int> k(n); for (B q = a[s]; q; q &= q - 1) k[low(q)]++;
        while (nb) {
          int b = -1; for (B q = nb; q; q &= q - 1) { int y = low(q); if (b < 0 || k[y] > k[b] || (k[y] == k[b] && (t && rnd() % 2 ? true : deg[y] < deg[b]))) b = y; }
          int room = cap - e - u - 1; if (room <= 0) break;
          if (k[b] > room) { pt = b; rm = room; e += room; break; }
          e += k[b]; u++; in |= (B)1 << b; nb = (nb | a[b]) & ~in; for (B q = a[b] & ~in; q; q &= q - 1) k[low(q)]++;
        }
        if (e > bs || (t && e == bs && rnd() % 3 == 0)) bs = e, best = in, part = pt, brest = rm;
      }
      take.clear();
      for (B q = best; q; q &= q - 1) { int x = low(q); for (B w = a[x] & best; w; w &= w - 1) { int y = low(w); if (y > x) take.push_back({x, y}); } }
      if (part >= 0) for (B w = a[part] & best; w && brest; w &= w - 1, brest--) take.push_back({part, low(w)});
      G z; for (auto &e : take) z.push_back({nm[e.first], nm[e.second]});
      if (take.size() && solve(z, m - (c > 0), r - 1)) out[c] = z, ok = true;
    }
    if (!ok) continue;
    for (auto &e : take) a[e.first] &= ~((B)1 << e.second), a[e.second] &= ~((B)1 << e.first), left--;
  }
  return !left;
}
static bool split(const G &g, int m, int r, vector<G> &out) {
  unsigned save = rs; rs = 12345; int tries = g.size() < 16 ? 100 : g.size() < 40 ? 12 : g.size() < 200 ? 4 : 2; bool ok = false;
  for (int t = 0; t < tries && !ok; t++) ok = attempt(g, m, r, out, t);
  rs = save; return ok;
}
static bool solve(const G &g, int m, int r) {       // can the sender always end with one candidate?
  if (!r) return g.size() == 1;
  vector<int> v; for (auto &e : g) v.push_back(e.first), v.push_back(e.second);
  sort(v.begin(), v.end()); v.erase(unique(v.begin(), v.end()), v.end()); int n = v.size(); if (r == 1) return m && (int)g.size() + n <= 5;
  G h; for (auto &e : g) { int x = lower_bound(v.begin(), v.end(), e.first) - v.begin(), y = lower_bound(v.begin(), v.end(), e.second) - v.begin(); h.push_back({min(x, y), max(x, y)}); }
  sort(h.begin(), h.end()); string k = {char(m), char(r)}; for (auto &e : h) k += char(e.first), k += char(e.second);
  auto it = memo.find(k); if (it != memo.end()) return it->second;
  vector<G> o; bool ok = split(add(h, n), m, r, o); return memo[k] = ok;
}
// candidates after the first part, by label: 0 .. Q-1 and Q .. 2Q-1 are the two blocks, then the A sites of the first part, then the F last ones
static G start(bool same) {
  G g; for (int i = 0; i < Q; i++) for (int j = 0; j < Q; j++) if (!same) g.push_back({i, Q + j}); else if (i < j) g.push_back({i, j});
  for (int k = 0; k < A; k++) for (int x = 0; x < 2 * Q + k; x++) if (!same || x < Q || x >= 2 * Q) g.push_back({x, 2 * Q + k});
  return g;
}
// first part: at most 3 of A sites send a value 1 .. 4. Number of the messages s, or (s empty) the messages with number id
static int code(vector<int> &s, int id) {
  bool enc = s.empty(); vector<int> at; for (int i = 0; i < (int)s.size(); i++) if (s[i]) at.push_back(i + 1);
  while (at.size() < 3) at.insert(at.begin(), 0);
  int base = 0;
  for (int i = 0; i <= A; i++) for (int j = i; j <= A; j++) for (int k = j; k <= A; k++) {   // site 0 stands for "no message"
    if ((i && i == j) || (j && j == k)) continue;
    int w = (i ? 4 : 1) * (j ? 4 : 1) * (k ? 4 : 1);
    if (enc && id < base + w) { id -= base; s.assign(A, 0); for (int x : {i, j, k}) if (x) s[x - 1] = 1 + id % 4, id /= 4; return 0; }
    if (!enc && at == vector<int>{i, j, k}) { int r = 0, q = 1; for (int x : at) if (x) r += q * (s[x - 1] - 1), q *= 4; return base + r; }
    base += w;
  }
  return -1;
}
struct Blocks {                                     // blocks of the two ends <-> number
  int n0, x = 0, y = 0; bool same;
  int id(int a, int b) { x = a / Q; y = b / Q; same = x == y; return y * (y + 1) / 2 + x; }
  void of(int i) { y = 0; while ((y + 1) * (y + 2) / 2 <= i) y++; x = i - y * (y + 1) / 2; same = x == y; }
  int label(int v) { return v >= n0 ? 2 * Q + v - n0 : v / Q == x ? v % Q : Q + v % Q; }
  int site(int l) { return l >= 2 * Q ? n0 + l - 2 * Q : l < Q ? x * Q + l : y * Q + l - Q; }
};
static vector<int> P, D, J, first; static int U, W, msgs; static Blocks bl; static G cand;
static int dist(int a, int b) {                     // J: skipping ancestors
  int s = D[a] + D[b]; if (D[a] < D[b]) swap(a, b);
  while (D[a] > D[b]) a = D[J[a]] >= D[b] ? J[a] : P[a];
  while (a != b) { if (J[a] != J[b]) a = J[a], b = J[b]; else a = P[a], b = P[b]; }
  return s - 2 * D[a];
}
int send_message(int N, int i, int Pi) {
  if (i == 1) P.assign(N, 0), D = J = P, U = W = 0, bl.n0 = N - A - F;
  if (i == bl.n0) { if (U > W) swap(U, W); first.clear(); code(first, bl.id(U, W)); cand = start(bl.same); msgs = 5; }
  P[i] = Pi; D[i] = D[Pi] + 1; int k = J[Pi]; J[i] = D[Pi] - D[k] == D[k] - D[J[k]] ? J[k] : Pi;
  int a = dist(i, U), b = dist(i, W), c = dist(U, W); if (max(a, b) > c) { if (a > b) W = i; else U = i; }
  if (i < bl.n0) return 0;
  if (i < bl.n0 + A) return first[i - bl.n0];
  vector<G> o; split(add(cand, bl.label(i)), msgs, N - i, o); E p = {bl.label(U), bl.label(W)};
  for (int s = 0; s < 5; s++) for (auto &e : o[s]) if (e == p || e == E(p.second, p.first)) { cand = o[s]; msgs -= s > 0; return s; }
  return 0;
}
pair<int, int> longest_path(vector<int> S) {
  int N = S.size(); bl.n0 = N - A - F; vector<int> f(S.begin() + bl.n0, S.begin() + bl.n0 + A);
  bl.of(code(f, 0)); cand = start(bl.same); msgs = 5;
  for (int i = N - F; i < N; i++) { vector<G> o; split(add(cand, bl.label(i)), msgs, N - i, o); cand = o[S[i]]; msgs -= S[i] > 0; }
  return {bl.site(cand[0].first), bl.site(cand[0].second)};
}
'''

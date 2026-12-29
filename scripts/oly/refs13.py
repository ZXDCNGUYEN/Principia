# Batch 12: IOI 2024. R = reference, B = independent brute force, GRADER = function tasks (see server/graders).
R, B, GRADER = {}, {}, dict(ioi24msg='message.h', ioi24sphinx='sphinx.h')
R['ioi24nile'] = r'''
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int main() {
  int n, q; scanf("%d", &n); vector<array<int, 3>> a(n); for (auto &x : a) scanf("%d%d%d", &x[0], &x[1], &x[2]);
  sort(a.begin(), a.end()); int S = 1; while (S < n) S *= 2; const int INF = 2e9;
  vector<int> t[2]; for (auto &v : t) v.assign(2 * S, INF);        // t[p]: extra costs usable when the block starts at a position of parity p
  auto put = [&](int p, int i, int v) { for (t[p][i += S] = v; i /= 2;) t[p][i] = min(t[p][2 * i], t[p][2 * i + 1]); };
  auto ask = [&](int p, int l, int r) { int m = INF; for (l += S, r += S + 1; l < r; l /= 2, r /= 2) { if (l & 1) m = min(m, t[p][l++]); if (r & 1) m = min(m, t[p][--r]); } return m; };
  ll sum = 0; vector<int> L(n), Rr(n); for (int i = 0; i < n; i++) L[i] = Rr[i] = i, sum += a[i][1], put(i % 2, i, a[i][1] - a[i][2]);
  auto cost = [&](int l, int r) { return (r - l) % 2 ? 0 : ask(l % 2, l, r); };
  vector<array<int, 3>> e; for (int i = 0; i + 1 < n; i++) { e.push_back({a[i + 1][0] - a[i][0], 1, i}); if (i) e.push_back({a[i + 1][0] - a[i - 1][0], 0, i}); }
  scanf("%d", &q); vector<ll> ans(q); for (int i = 0, d; i < q; i++) scanf("%d", &d), e.push_back({d, 2, i});
  sort(e.begin(), e.end(), [](auto &x, auto &y) { return make_pair(x[0], x[1] == 0 ? 1 : x[1] == 1 ? 0 : 2) < make_pair(y[0], y[1] == 0 ? 1 : y[1] == 1 ? 0 : 2); });
  ll base = 0; for (auto &x : a) base += x[2];
  ll extra = sum - base; vector<int> id(n); iota(id.begin(), id.end(), 0); function<int(int)> f = [&](int x) { while (id[x] != x) x = id[x] = id[id[x]]; return x; };
  for (auto &x : e) {
    int i = x[2];
    if (x[1] == 2) { ans[i] = base + extra; continue; }
    if (x[1] == 1) { int l = f(i), r = f(i + 1); extra -= cost(L[l], Rr[l]) + cost(L[r], Rr[r]); id[r] = l; Rr[l] = Rr[r]; extra += cost(L[l], Rr[l]); }
    else { int l = f(i); extra -= cost(L[l], Rr[l]); put(!(i % 2), i, a[i][1] - a[i][2]); extra += cost(L[l], Rr[l]); }
  }
  for (ll x : ans) printf("%lld\n", x);
}
'''
B['ioi24nile'] = r'''
#include <bits/stdc++.h>
using namespace std;
int main() {
  int n, q; scanf("%d", &n); vector<array<int, 3>> a(n); for (auto &x : a) scanf("%d%d%d", &x[0], &x[1], &x[2]);
  scanf("%d", &q);
  while (q--) {
    long long d; scanf("%lld", &d); vector<long long> f(1 << n, 4e18); f[0] = 0;
    for (int s = 0; s + 1 < 1 << n; s++) { int i = __builtin_ctz(~s); f[s | 1 << i] = min(f[s | 1 << i], f[s] + a[i][1]);
      for (int j = i + 1; j < n; j++) if (!(s >> j & 1) && abs(a[i][0] - a[j][0]) <= d) { int t = s | 1 << i | 1 << j; f[t] = min(f[t], f[s] + a[i][2] + a[j][2]); } }
    printf("%lld\n", f.back());
  }
}
'''
R['ioi24msg'] = r'''
#include "message.h"
void send_message(vector<bool> M, vector<bool> C) {
  M.push_back(1); vector<int> f; for (int i = 0; i < 31; i++) if (!C[i]) f.push_back(i);   // a final 1 marks the end
  size_t at = 0;
  for (int t = 1; at < M.size() || t <= 16; t++) {
    vector<bool> A(31);
    for (int k = 0; k < 16; k++) {
      int d = (f[(k + 1) % 16] - f[k] + 31) % 31;            // first d bits: 0 .. 0 1, the distance to the next safe index
      if (t <= d) A[f[k]] = t == d; else A[f[k]] = at < M.size() ? M[at++] : 0;
    }
    send_packet(A);
  }
}
vector<bool> receive_message(vector<vector<bool>> R) {
  int q = R.size(); vector<int> d(31), nx(31, -1);
  for (int i = 0; i < 31; i++) { while (d[i] < q && !R[d[i]][i]) d[i]++; d[i]++; if (d[i] <= 31) nx[i] = (i + d[i]) % 31; }
  vector<bool> safe(31), m;
  for (int i = 0; i < 31; i++) { vector<bool> s(31); int x = i, c = 0; while (x >= 0 && !s[x]) s[x] = 1, x = nx[x], c++; if (x == i && c == 16) safe = s; }
  for (int t = 1; t <= q; t++) for (int i = 0; i < 31; i++) if (safe[i] && t > d[i]) m.push_back(R[t - 1][i]);
  while (!m.back()) m.pop_back();
  m.pop_back(); return m;
}
'''
R['ioi24tree'] = r'''
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int main() {
  int n; scanf("%d", &n); vector<int> p(n, -1), w(n), cnt(n), id(n), since(n), o(n); for (int i = 1; i < n; i++) scanf("%d", &p[i]), cnt[p[i]]++;
  for (int &x : w) scanf("%d", &x);
  vector<vector<int>> ch(n); for (int i = 1; i < n; i++) ch[p[i]].push_back(i);
  ll leaf = 0; for (int i = 0; i < n; i++) if (!cnt[i]) cnt[i] = 1, leaf += w[i];
  iota(id.begin(), id.end(), 0); iota(o.begin(), o.end(), 0); sort(o.begin(), o.end(), [&](int a, int b) { return w[a] > w[b]; });
  auto f = [&](int x) { while (id[x] != x) x = id[x] = id[id[x]]; return x; };
  vector<ll> A(n + 2), Bb(n + 2); vector<char> on(n);        // parts with c lower ends that exist for len thresholds: c * len, len
  auto close = [&](int r, int t) { A[cnt[r]] += (ll)cnt[r] * (since[r] - t); Bb[cnt[r]] += since[r] - t; };
  auto join = [&](int up, int v, int t) { int a = f(up), b = f(v); close(a, t); close(b, t); cnt[a] += cnt[b] - 1; since[a] = t; id[b] = a; };
  for (int v : o) { on[v] = 1; since[v] = w[v]; for (int c : ch[v]) if (on[c]) join(v, c, w[v]); if (v && on[p[v]]) join(p[v], v, w[v]); }
  for (int v = 0; v < n; v++) if (f(v) == v) close(v, 0);
  for (int c = n; c--;) A[c] += A[c + 1], Bb[c] += Bb[c + 1];
  int q; scanf("%d", &q);
  while (q--) { ll L, R; scanf("%lld%lld", &L, &R); ll k = min<ll>(n + 1, R / L + 1); printf("%lld\n", leaf * L + A[k] * L - Bb[k] * R); }
}
'''
B['ioi24tree'] = r'''
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int main() {   // f[v][s]: smallest cost of the subtree of v when its sum is s
  int n; scanf("%d", &n); vector<int> p(n, -1), w(n); for (int i = 1; i < n; i++) scanf("%d", &p[i]); for (int &x : w) scanf("%d", &x);
  int q; scanf("%d", &q);
  while (q--) {
    int L, R; scanf("%d%d", &L, &R); vector<vector<ll>> g(n, vector<ll>(1, 0)); ll ans = 4e18;   // g[v][x]: the children of v sum to x
    for (int v = n; v--;) {
      vector<ll> f(R + 1, 4e18); for (int s = L; s <= R; s++) for (int x = 0; x < (int)g[v].size(); x++) f[s] = min(f[s], g[v][x] + (ll)abs(s - x) * w[v]);
      if (!v) { ans = *min_element(f.begin(), f.end()); break; }
      auto &h = g[p[v]]; vector<ll> r(h.size() + R, 4e18); for (int x = 0; x < (int)h.size(); x++) for (int s = L; s <= R; s++) r[x + s] = min(r[x + s], min<ll>(4e18, h[x] + f[s])); h = r;
      for (ll &x : h) x = min<ll>(x, 1e18);
    }
    printf("%lld\n", ans);
  }
}
'''
R['ioi24hier'] = r'''
#include <bits/stdc++.h>
using namespace std;
typedef vector<int> V;
const int K = 200001;
struct Seq { V a; vector<V> pos; V rank_; Seq(const V &a) : a(a), pos(K), rank_(a.size()) { for (int i = 0; i < (int)a.size(); i++) rank_[i] = pos[a[i]].size(), pos[a[i]].push_back(i); } };
static bool embed(const V &u, const Seq &s, V &e) { size_t i = 0; e.clear(); for (int x : u) { while (i < s.a.size() && s.a[i] != x) i++; if (i == s.a.size()) return false; e.push_back(i++); } return true; }
int main() {
  int n, m; scanf("%d%d", &n, &m); V a(n), b(m); for (int &x : a) scanf("%d", &x); for (int &x : b) scanf("%d", &x);
  Seq A(a), B(b); auto rare = [&](int x) { return A.pos[x].size() <= B.pos[x].size(); };   // every copy in A (else in B) has to be used
  V x, y; for (int i = 0; i < n; i++) if (rare(a[i])) x.push_back(i); for (int i = 0; i < m; i++) if (!rare(b[i])) y.push_back(i);
  // the last position in t at which the element i of s can stand so that the later copies still fit
  auto late = [&](const Seq &s, const Seq &t, int i) { int c = s.a[i]; return t.pos[c][t.pos[c].size() - s.pos[c].size() + s.rank_[i]]; };
  auto early = [&](const Seq &s, const Seq &t, int i) { return t.pos[s.a[i]][s.rank_[i]]; };
  V u, from; size_t i = 0, j = 0; bool ok = 1;
  while (i < x.size() || j < y.size()) {
    bool first;
    if (j == y.size()) first = 1; else if (i == x.size()) first = 0;
    else if (x[i] < late(B, A, y[j]) && early(A, B, x[i]) < y[j]) first = 1; else if (y[j] < late(A, B, x[i]) && early(B, A, y[j]) < x[i]) first = 0; else { ok = 0; break; }
    if (first) from.push_back(x[i]), u.push_back(a[x[i++]]); else from.push_back(~y[j]), u.push_back(b[y[j++]]);
  }
  V eA, eB; ok = ok && embed(u, A, eA) && embed(u, B, eB);
  // A shortest common sequence that is missing in u splits into a prefix P and a suffix Q: P needs u[0..l], Q needs u[r..] with r <= l,
  // and in one of the two strings P ends as late (Q starts as early) as u itself does, so only the best end in the other string matters.
  int z = u.size();
  // best[k]: the earliest end in s of a sequence whose shortest prefix of w has length k
  auto walk = [&](const V &w, const Seq &s) {
    V r(z + 1, -1), st, last(K, 0);          // st: positions of the suffix minima of r
    for (int k = 0; k <= z; k++) {
      if (k) { int c = w[k - 1], v = *lower_bound(st.begin(), st.end(), last[c]); r[k] = *upper_bound(s.pos[c].begin(), s.pos[c].end(), r[v]); last[c] = k; }
      while (!st.empty() && r[st.back()] >= r[k]) st.pop_back();
      st.push_back(k);
    }
    return r;
  };
  if (ok) {
    V ra(a.rbegin(), a.rend()), rb(b.rbegin(), b.rend()), ru(u.rbegin(), u.rend()), fA, fB; Seq RA(ra), RB(rb); embed(ru, RA, fA); embed(ru, RB, fB);
    V I = walk(u, A), J = walk(u, B), I2 = walk(ru, RA), J2 = walk(ru, RB);
    auto check = [&](const V &eS, const V &Sfar, int len, const V &T, const V &fT, int lenT) {
      V t(len + 1, -1);
      for (int l = 0; l < z; l++) {
        for (int q = Sfar[z - l] + 1; q <= len; q += q & -q) t[q] = max(t[q], lenT - 1 - fT[z - 1 - l]);
        int m = -1; for (int q = len - 1 - eS[l]; q > 0; q &= q - 1) m = max(m, t[q]);
        if (m > T[l + 1]) return false;
      }
      return true;
    };
    ok = check(eA, I2, n, J, fB, m) && check(eB, J2, m, I, fA, n);
  }
  if (!ok) { puts("-1"); return 0; }
  printf("%d\n", (int)u.size()); for (size_t k = 0; k < u.size(); k++) printf("%d%c", u[k], " \n"[k + 1 == u.size()]);
}
'''
B['ioi24hier'] = r'''
#include <bits/stdc++.h>
using namespace std;
typedef vector<int> V;
static set<V> subs(const V &a) { set<V> s = {{}}; for (int x : a) { vector<V> n; for (V v : s) { v.push_back(x); n.push_back(v); } s.insert(n.begin(), n.end()); } return s; }
int main() {
  int n, m; scanf("%d%d", &n, &m); V a(n), b(m); for (int &x : a) scanf("%d", &x); for (int &x : b) scanf("%d", &x);
  auto s = subs(a), t = subs(b); vector<V> c; for (auto &v : s) if (t.count(v)) c.push_back(v);
  V u; for (auto &v : c) if (v.size() > u.size()) u = v;
  for (auto &v : c) { size_t i = 0; for (int x : u) if (i < v.size() && v[i] == x) i++; if (i < v.size()) { puts("-1"); return 0; } }
  printf("%d\n", (int)u.size()); for (size_t k = 0; k < u.size(); k++) printf("%d%c", u[k], " \n"[k + 1 == u.size()]);
}
'''
R['ioi24mosaic'] = r'''
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int main() {
  int n; scanf("%d", &n); vector<int> X(n), Y(n); for (int &x : X) scanf("%d", &x); for (int &y : Y) scanf("%d", &y);
  // rows 0..2 and columns 0..2; from there every diagonal has one colour
  vector<vector<int>> r(3, X), c(3, Y); int k = min(3, n);
  for (int i = 1; i < k; i++) { r[i][0] = Y[i]; c[i][0] = X[i]; for (int j = 1; j < n; j++) { r[i][j] = !r[i - 1][j] && !r[i][j - 1]; c[i][j] = !c[i - 1][j] && !c[i][j - 1]; } }
  auto pre = [&](const vector<int> &a) { vector<ll> s(n + 1); for (int i = 0; i < n; i++) s[i + 1] = s[i] + a[i]; return s; };
  vector<ll> pr[2], pc[2]; for (int i = 0; i < min(2, n); i++) pr[i] = pre(r[i]), pc[i] = pre(c[i]);
  vector<ll> s(2 * n + 1), w(2 * n + 1);                  // diagonals j - i + n: prefix sums of v and of v * index
  for (int d = 0; d < 2 * n; d++) { int e = d - n, v = 0; if (n > 2 && e >= 0 && e + 2 < n) v = r[2][e + 2]; if (n > 2 && e < 0 && 2 - e < n) v = c[2][2 - e]; s[d + 1] = s[d] + v; w[d + 1] = w[d] + (ll)v * d; }
  auto G = [&](int h, int l) -> ll {                     // black cells in rows 2..h-1, columns 2..l-1
    h -= 2; l -= 2; if (h <= 0 || l <= 0) return 0;
    auto S = [&](int a, int b) { return s[b + n + 1] - s[a + n]; }; auto W = [&](int a, int b) { return w[b + n + 1] - w[a + n] - n * S(a, b); };
    int t = min(h, l); ll z = 0;                          // the number of cells on diagonal d rises, stays, falls
    int lo = -h, hi = l, p = lo + t, q = hi - t;
    z += W(lo, p) - (ll)lo * S(lo, p); if (p + 1 <= q) z += (ll)t * S(p + 1, q); int b = max(p, q) + 1; if (p >= q) b = p + 1;
    if (b <= hi) z += (ll)hi * S(b, hi) - W(b, hi);
    return z;
  };
  int q; scanf("%d", &q);
  while (q--) {
    int t, b, l, rr; scanf("%d%d%d%d", &t, &b, &l, &rr); b++; rr++;
    ll z = G(b, rr) - G(t, rr) - G(b, l) + G(t, l);
    for (int i = t; i < min(b, 2); i++) z += pr[i][rr] - pr[i][l];
    for (int j = l; j < min(rr, 2); j++) if (b > max(t, 2)) z += pc[j][b] - pc[j][max(t, 2)];
    printf("%lld\n", z);
  }
}
'''
B['ioi24mosaic'] = r'''
#include <bits/stdc++.h>
using namespace std;
int main() {
  int n, q; scanf("%d", &n); vector<vector<int>> a(n, vector<int>(n)); for (int &x : a[0]) scanf("%d", &x); for (int i = 0; i < n; i++) scanf("%d", &a[i][0]);
  for (int i = 1; i < n; i++) for (int j = 1; j < n; j++) a[i][j] = !a[i - 1][j] && !a[i][j - 1];
  scanf("%d", &q); while (q--) { int t, b, l, r, z = 0; scanf("%d%d%d%d", &t, &b, &l, &r); for (int i = t; i <= b; i++) for (int j = l; j <= r; j++) z += a[i][j]; printf("%d\n", z); }
}
'''
R['ioi24sphinx'] = r'''
#include "sphinx.h"
typedef vector<int> V;
static int n; static V X, Y;
static int parts(const V &c) {                // number of monochromatic components, known colours only
  V up(n); iota(up.begin(), up.end(), 0); int k = n; auto f = [&](int a) { while (up[a] != a) a = up[a] = up[up[a]]; return a; };
  for (size_t i = 0; i < X.size(); i++) if (c[X[i]] == c[Y[i]]) { int a = f(X[i]), b = f(Y[i]); if (a != b) up[a] = b, k--; }
  return k;
}
V find_colours(int N, V x_, V y_) {
  n = N; X = x_; Y = y_; vector<V> g(n); for (size_t i = 0; i < X.size(); i++) g[X[i]].push_back(Y[i]), g[Y[i]].push_back(X[i]);
  V id(n); iota(id.begin(), id.end(), 0);     // id: component, named after one of its vertices
  for (int i = 1; i < n; i++) {
    V t; for (int v : g[i]) if (v < i) t.push_back(id[v]);
    sort(t.begin(), t.end()); t.erase(unique(t.begin(), t.end()), t.end()); if (t.empty()) continue;
    auto same = [&](int l, int r) {           // how many of the components t[l..r) have the colour of i
      V e(n, n), k(n, n); vector<char> in(n); for (int j = l; j < r; j++) in[t[j]] = 1;
      for (int v = 0; v < n; v++) if (v == i || (v < i && in[id[v]])) e[v] = -1, k[v] = n + 1 + id[v];
      return parts(k) - perform_experiment(e);
    };
    int left = same(0, t.size()), at = 0; V hit;
    while (left--) {
      int l = at, r = t.size(); while (r - l > 1) { int m = (l + r) / 2; if (same(l, m)) r = m; else l = m; }
      hit.push_back(t[l]); at = l + 1;
    }
    for (int h : hit) for (int v = 0; v < i; v++) if (id[v] == h) id[v] = i;
  }
  V c(n, -1), comp, dep(n, -1);
  for (int v = 0; v < n; v++) if (id[v] == v) comp.push_back(v);
  if (comp.size() == 1) for (int k = 0;; k++) { V e(n, -1); e[0] = k; if (perform_experiment(e) == 1) return V(n, k); }
  vector<set<int>> h(n); for (size_t i = 0; i < X.size(); i++) if (id[X[i]] != id[Y[i]]) h[id[X[i]]].insert(id[Y[i]]), h[id[Y[i]]].insert(id[X[i]]);
  queue<int> q; q.push(comp[0]); dep[comp[0]] = 0; while (!q.empty()) { int a = q.front(); q.pop(); for (int b : h[a]) if (dep[b] < 0) dep[b] = dep[a] + 1, q.push(b); }
  for (int side = 0; side < 2; side++) {
    V t; for (int a : comp) if (dep[a] % 2 == side) t.push_back(a);
    for (int k = 0; k < n; k++) {             // the other side gets colour k: components of colour k in t join it
      V rest; for (int a : t) if (c[a] < 0) rest.push_back(a);
      int at = 0, z = rest.size(); if (!z) break;
      auto any = [&](int l, int r) {
        V e(n, n), w(n, n); vector<char> in(n); for (int j = l; j < r; j++) in[rest[j]] = 1;
        for (int v = 0; v < n; v++) if (dep[id[v]] % 2 != side) e[v] = w[v] = k; else if (in[id[v]]) e[v] = -1, w[v] = n + 1 + id[v];
        return parts(w) != perform_experiment(e);
      };
      bool more = any(0, z);
      while (more) {
        int l = at, r = z; while (r - l > 1) { int m = (l + r) / 2; if (any(l, m)) r = m; else l = m; }
        c[rest[l]] = k; at = l + 1; more = at < z && any(at, z);
      }
    }
  }
  V res(n); for (int v = 0; v < n; v++) res[v] = c[id[v]];
  return res;
}
'''

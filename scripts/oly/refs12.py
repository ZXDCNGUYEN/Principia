# Batch 11: APIO 2026. R = reference, B = independent brute force, GRADER = function tasks (see server/graders).
R, B, GRADER = {}, {}, dict(apio26bike='bike.h', apio26nav='navigation.h', apio26party='party.h')
R['apio26bike'] = r'''
#include "bike.h"
typedef long long ll;
static vector<vector<int>> g; static vector<int> par, X; static vector<ll> d, sub, Y;
static ll net(int v, int c) { return par[c] == v ? sub[c] : -sub[v]; }          // surplus of the part of the tree behind the neighbour c of v
static void go(int v) { X.push_back(v); Y.push_back(0); }
static void visit(int v, int a, int b, int part) {   // part 0: take the surplus of v and of the branches, part 1: serve the shortages; a, b: neighbours to skip
  if (part ? d[v] < 0 : d[v] > 0) Y.back() -= d[v];
  for (int c : g[v]) if (c != a && c != b && (net(v, c) < 0) == part) { go(c); visit(c, v, -1, 0); visit(c, v, -1, 1); go(v); }
}
pair<vector<int>, vector<ll>> find_rebalancing_strategy(int n, vector<int> A, vector<int> B, vector<int> U, vector<int> V) {
  vector<vector<int>> t(n); for (int i = 0; i + 1 < n; i++) t[U[i]].push_back(V[i]), t[V[i]].push_back(U[i]);
  g.assign(n, {}); par.assign(n, -1); d.assign(n, 0); X.clear(); Y.clear(); vector<int> o = {0}, cnt(n); int all = 0;
  for (int i = 0; i < n; i++) d[i] = (ll)A[i] - B[i], all += cnt[i] = d[i] != 0;
  for (int k = 0; k < (int)o.size(); k++) for (int c : t[o[k]]) if (c != par[o[k]]) par[c] = o[k], o.push_back(c);
  sub = d; for (int k = n; --k;) { int v = o[k], p = par[v]; sub[p] += sub[v]; cnt[p] += cnt[v]; if (cnt[v] && cnt[v] < all) g[v].push_back(p), g[p].push_back(v); }
  // the best path: an edge followed with the flow (or without flow) counts +1, against the flow -1
  vector<int> up(n), dn(n), us(n), ds(n); iota(us.begin(), us.end(), 0); ds = us; int best = -1, s = 0, e = 0;
  for (int k = n; --k >= 0;) {
    int v = o[k];
    for (int c : g[v]) if (c != par[v]) {
      int a = up[c] + (sub[c] >= 0 ? 1 : -1), b = dn[c] + (sub[c] <= 0 ? 1 : -1);
      if (up[v] + b > best) best = up[v] + b, s = us[v], e = ds[c];
      if (dn[v] + a > best) best = dn[v] + a, s = us[c], e = ds[v];
      if (a > up[v]) up[v] = a, us[v] = us[c];
      if (b > dn[v]) dn[v] = b, ds[v] = ds[c];
    }
  }
  vector<int> dep(n), p, q; for (int k = 1; k < n; k++) dep[o[k]] = dep[par[o[k]]] + 1;
  for (int a = s, b = e;;) { if (a == b) { p.push_back(a); break; } if (dep[a] >= dep[b]) p.push_back(a), a = par[a]; else q.push_back(b), b = par[b]; }
  p.insert(p.end(), q.rbegin(), q.rend()); int m = p.size();
  auto part = [&](int i, int w) { visit(p[i], i ? p[i - 1] : -1, i + 1 < m ? p[i + 1] : -1, w); };
  auto bad = [&](int i) { return i + 1 < m && net(p[i], p[i + 1]) > 0; };       // the rest of the path has a surplus that this side needs
  go(p[0]);
  for (int i = 0;; i++) {
    int j = i; part(i, 0);
    while (bad(j)) go(p[++j]), part(j, 0);                                       // take everything first, come back, then serve
    for (int k = j; k > i;) go(p[--k]);
    for (part(i, 1); i < j;) go(p[++i]), part(i, 1);
    if (i + 1 == m) break;
    go(p[i + 1]);
  }
  return {X, Y};
}
'''
B['apio26bike'] = r'''
#include <bits/stdc++.h>
using namespace std;
int main() {   // breadth-first search over (position, bikes everywhere)
  int T; scanf("%d", &T); unsigned long long h = 0;
  while (T--) {
    int n; scanf("%d", &n); vector<int> a(n), b(n); for (int &x : a) scanf("%d", &x); for (int &x : b) scanf("%d", &x);
    vector<vector<int>> g(n); for (int i = 1, u, v; i < n; i++) scanf("%d%d", &u, &v), g[u].push_back(v), g[v].push_back(u);
    typedef vector<int> S; set<S> seen; vector<S> cur; int len = 0; S goal = b; goal.push_back(0);
    auto spread = [&](vector<S> &l) { for (size_t i = 0; i < l.size(); i++) for (int x : {-1, 1}) { S s = l[i]; int p = s.back(); s[n] += x; s[p] -= x; if (s[n] >= 0 && s[p] >= 0 && seen.insert(s).second) l.push_back(s); } };
    for (int i = 0; i < n; i++) { S s = a; s.push_back(0); s.push_back(i); seen.insert(s); cur.push_back(s); }
    for (;; len++) {
      spread(cur); bool ok = 0; for (auto &s : cur) ok |= S(s.begin(), s.end() - 1) == goal; if (ok) break;
      vector<S> nx; for (auto &s : cur) for (int v : g[s.back()]) { S r = s; r.back() = v; if (seen.insert(r).second) nx.push_back(r); } cur = nx;
    }
    h = (h * 1000003 + len + 1) % 1000000007;
  }
  printf("OK %llu 1\n", h);
}
'''
R['apio26nav'] = r'''
#include "navigation.h"
typedef vector<int> V;
static const int CAP = 7;                     // 7 or more cables of one type can only lead to 0 stations
static vector<V> L; static int S;             // L[a]: types allowed for a cable with a stations below it
struct Opt { V key, dec, lab; };              // key: how many cables of each type (capped), dec: stations per type, lab: types of the children
struct Conf { int s, up, z; V ch; vector<Opt> opt; int pick = -1; };
static vector<Conf> conf; static map<V, V> table_; static map<V, int> where_;
static void addConf(int s, int up, V ch, int z) {
  Conf c{s, up, z, ch, {}}; int n = ch.size(), total = 1; for (int a : ch) total *= L[a].size();
  for (int zl : z ? L[0] : V{-1}) for (int code = 0; code < total; code++) {
    Opt o{V(S), V(S, -1), {}}; bool ok = 1; int x = code;
    auto put = [&](int l, int v, int times) { if (o.dec[l] >= 0 && o.dec[l] != v) ok = 0; o.dec[l] = v; o.key[l] = min(CAP, o.key[l] + times); };
    for (int i = 0; i < n; i++) { int l = L[ch[i]][x % L[ch[i]].size()]; x /= L[ch[i]].size(); o.lab.push_back(l); put(l, ch[i], 1); }
    if (z) put(zl, 0, z);
    if (s >= 0) put(up, 6 - s, 1);
    o.lab.push_back(zl); if (ok) c.opt.push_back(o);
  }
  V k = {s, up, z}; k.insert(k.end(), ch.begin(), ch.end()); where_[k] = conf.size(); conf.push_back(c);
}
static bool solve() {                         // gives every situation a labelling so that equal keys always mean the same
  int best = -1, few = 1e9;
  for (int i = 0; i < (int)conf.size(); i++) if (conf[i].pick < 0) {
    int c = 0; for (auto &o : conf[i].opt) { auto it = table_.find(o.key); if (it == table_.end()) c++; else if (it->second == o.dec) { c = 0; conf[i].pick = &o - &conf[i].opt[0]; break; } }
    if (conf[i].pick >= 0) { if (solve()) return true; conf[i].pick = -1; return false; }
    if (c < few) few = c, best = i;
  }
  if (best < 0) return true;
  for (int j = 0; j < (int)conf[best].opt.size(); j++) {
    auto &o = conf[best].opt[j]; if (table_.count(o.key)) continue;
    table_[o.key] = o.dec; conf[best].pick = j; if (solve()) return true;
    table_.erase(o.key); conf[best].pick = -1;
  }
  return false;
}
static void prepare(int B) {
  static bool done = 0; if (done) return; done = 1;
  if (B >= 4) S = 4, L = {{0, 1}, {2, 3}, {0, 1, 2, 3}, {0}}; else S = 5, L = {{0, 1, 2}, {0, 3, 4}, {1, 2, 3, 4}, {0}};
  function<void(int, int, V)> gen = [&](int s, int left, V ch) {
    if (!left) {
      for (int up : s < 6 ? L[s] : V{-1}) for (int z = 0; z <= CAP; z++) if ((s < 6) + (int)ch.size() + z >= max(B, 2)) addConf(s < 6 ? s : -1, up, ch, z);
      return;
    }
    for (int a = min({3, left, ch.empty() ? 3 : ch.back()}); a; a--) { V c = ch; c.push_back(a); gen(s, left - a, c); }
  };
  for (int s : {0, 1, 2, 3, 6}) gen(s, s, {});
  solve();
}
V construct_network(int n, int K, int B, V U, V W, V P) {
  prepare(B); V T(n - 1), cnt(n), st(n), par(n, -1); vector<vector<pair<int, int>>> g(n);
  for (int i = 0; i + 1 < n; i++) g[U[i]].push_back({W[i], i}), g[W[i]].push_back({U[i], i});
  for (int x : P) st[x] = 1;
  int root = 0; V o;
  for (int turn = 0; turn < 2; turn++) {      // second time from a vertex whose branches all have at most 3 stations
    o = {root}; par.assign(n, -1); cnt = st;
    for (int k = 0; k < (int)o.size(); k++) for (auto &e : g[o[k]]) if (e.first != par[o[k]]) par[e.first] = o[k], o.push_back(e.first);
    for (int k = n; --k;) cnt[par[o[k]]] += cnt[o[k]];
    if (!turn) for (int k = n; k--;) if (cnt[o[k]] >= 3) { bool ok = 1; for (auto &e : g[o[k]]) if (e.first != par[o[k]] && cnt[e.first] > 3) ok = 0; if (ok) { root = o[k]; break; } }
  }
  V up(n, -1);
  for (int v : o) {
    vector<pair<int, int>> ch; int z = 0; for (auto &e : g[v]) if (e.first != par[v]) { if (cnt[e.first]) ch.push_back({-cnt[e.first], e.second}); else z++; }
    if (ch.empty() && !z) continue;
    sort(ch.begin(), ch.end()); V lab;
    if (st[v]) { for (auto &c : ch) lab.push_back(L[-c.first][0]); lab.push_back(L[0][0]); }
    else { V k = {v == root ? -1 : cnt[v], up[v], min(z, CAP)}; for (auto &c : ch) k.push_back(-c.first); auto &c = conf[where_.at(k)]; lab = c.opt[c.pick].lab; }
    for (int i = 0; i < (int)ch.size(); i++) T[ch[i].second] = lab[i];
    for (auto &e : g[v]) if (e.first != par[v]) { if (!cnt[e.first]) T[e.second] = lab.back(); up[e.first] = T[e.second]; }
  }
  return T;
}
V navigate(int K, int B, V C) {
  prepare(B); V k(S); for (int c : C) k[c] = min(CAP, k[c] + 1);
  auto &d = table_.at(k); for (int &c : C) c = d[c];
  return C;
}
'''
R['apio26party'] = r'''
#include "party.h"
struct Plan {                                 // the counting part of the bags and the plan for the others; everybody can rebuild it from the flavours
  int n, dup = 0, last = -1; vector<int> cnt, lack, seen; bool open = 1;
  Plan(int n) : n(n), cnt(n), lack(n), seen(n) {}
  void add(int f) {                           // one more bag of the counting part
    last = f; if (cnt[f]++) dup++;
    if (dup < n - 1) return;
    open = 0; int j = 1; for (int x = 0; x < n; x++) if (x != f) for (int i = 1; i < cnt[x]; i++) lack[j++] = x;
    while (j < n) lack[j++] = f;
  }
  int owner(int f) { int t = seen[f]++; for (int j = 1; j < n; j++) if (lack[j] != f && !t--) return j; return 0; }
};
static Plan *q; static int n, P, me, ate, eaten; static bool unsure, stuck; static vector<int> left_, begun;
void init(int N, int K, int p, int r) { n = N; P = p; q = new Plan(N); ate = eaten = 0; unsure = stuck = 0; left_.clear(); begun.assign(N + 1, 0); }
int strategy(int b, int f, int s) {
  if (q->open) {
    q->add(f); if (s) left_.push_back(f); else eaten++;
    int x = s && !ate && f != P ? s : 0; if (x) ate = 1;
    if (!q->open) {
      me = eaten + 1; int w = q->last; unsure = P != w && s > 0; for (int y : left_) if (y != w) unsure = 0;
      stuck = P == w && !ate;                 // could not be counted: tells the later guests by taking the first bag of their groups
    }
    return x;
  }
  int j = q->owner(f); bool first = !begun[j]++;
  if (stuck && j > me && first) return s;
  if (j != me) return 0;
  if (unsure) { unsure = 0; if (!s) { me++; return 0; } }
  return f == P ? 0 : s;
}
vector<int> guess(int N, int K, vector<int> F, vector<int> S) {
  Plan p(N); vector<int> a(N, -1), used(N), first(N + 1, -1); bool seenW = 0;
  for (int b = 0; b < N * N; b++) if (p.open) p.add(F[b]); else { int j = p.owner(F[b]); if (first[j] < 0) first[j] = F[b]; if (j && S[b]) a[j - 1] = F[b]; }
  for (int j = 1; j < N; j++) {
    if (a[j - 1] < 0) { bool w = p.lack[j] == p.last; a[j - 1] = w && seenW ? first[j] : p.lack[j]; seenW |= w; }
    used[a[j - 1]] = 1;
  }
  a[N - 1] = find(used.begin(), used.end(), 0) - used.begin();
  return a;
}
'''

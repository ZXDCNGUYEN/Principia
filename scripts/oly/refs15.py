# Batch 14: IOI 2026. R = reference, B = independent brute force, GRADER = function tasks (see server/graders).
R, B, GRADER = {}, {}, dict(ioi26ball='ballmachine.h', ioi26tile='tiling.h', ioi26class='classroom.h', ioi26city='magiccity.h', ioi26part='partition.h')
R['ioi26ball'] = r'''
#include "ballmachine.h"
static vector<int> par, leafOf, capOf, lab; static vector<vector<int>> kid; static vector<char> isLeaf;   // the part of the machine found so far, node 0 is the root
static int a, b;                                              // labels 0 .. b-1 for new leaves, b .. b+a-1 for known nodes
static int node(int p) { par.push_back(p); kid.push_back({}); leafOf.push_back(-1); isLeaf.push_back(0); if (p >= 0) kid[p].push_back(par.size() - 1); return par.size() - 1; }
static vector<int> kept(int v) {                              // the known children that get a ball
  vector<int> r; for (int c : kid[v]) if (!isLeaf[c]) r.push_back(c);
  if (r.empty()) r.push_back(kid[v][0]);
  return r;
}
static int measure(int v) {                                   // the largest possible smallest label among the children of v, -1 if impossible
  if (isLeaf[v]) return capOf[v] = a - 1;
  vector<int> q; for (int c : kept(v)) { q.push_back(measure(c)); if (q.back() < 0) return capOf[v] = -1; }
  sort(q.begin(), q.end());
  for (int m = a - 1; m >= 0; m--) { bool ok = true; for (int k = 0; k < (int)q.size(); k++) ok &= (a - m) * (q[k] + 1) > k; if (ok) return capOf[v] = m; }
  return capOf[v] = -1;
}
static void assign(int v, int m) {                            // children get different pairs (own label, smallest label below)
  if (isLeaf[v]) return;
  auto q = kept(v); sort(q.begin(), q.end(), [](int x, int y) { return capOf[x] < capOf[y]; });
  for (int k = 0; k < (int)q.size(); k++) lab[q[k]] = b + m + k % (a - m), assign(q[k], k / (a - m));
}
static void fillKnown(int v) { insert(leafOf[v], lab[v]); if (!isLeaf[v]) for (int c : kept(v)) fillKnown(c); }
static vector<int> S; static size_t at; static vector<int> last;
static void readNew(int v) {                                  // new balls hanging below v
  vector<pair<int, int>> st = {{b, v}};
  while (at < S.size() && S[at] < b) { int x = S[at++]; while (st.back().first < x) st.pop_back(); st.push_back({x, last[x] = node(st.back().second)}); }
}
static void readKnown(int v, vector<vector<int>> &old) {
  at++; auto q = old[v]; readNew(v);
  while (!q.empty()) {
    size_t k = at + 1; while (k < S.size() && S[k] < b) k++;
    size_t i = 0; for (; i < q.size(); i++) if (lab[q[i]] == S[at] && (isLeaf[q[i]] || (k < S.size() && lab[old[q[i]][0]] == S[k]))) break;
    int c = q[i]; q.erase(q.begin() + i); readKnown(c, old);
  }
}
vector<int> find_structure(int M) {
  par.clear(); kid.clear(); leafOf.clear(); isLeaf.clear();
  int L = 1, best = 1e9;                                      // number of labels: balance the labels against the rounds
  for (int l = 1; l <= M + 1; l++) { int d = min(l, M), k = 1; while (d < M) { int x = 1; while (x * x < d) x++; if (x >= l) { k = 1e6; break; } d += l - x; k++; } if (l - 1 + k < best) best = l - 1 + k, L = l; }
  for (int done = 0; done < M; ) {
    a = 0; vector<vector<int>> old;
    if (done) {
      capOf.assign(par.size(), 0); lab.assign(par.size(), 0); a = 1; while (measure(0) < 0) a++;
      b = max(1, L - a); lab[0] = b; assign(0, 0); fillKnown(0); old.resize(par.size());
      for (size_t v = 0; v < par.size(); v++) if (!isLeaf[v]) { old[v] = kept(v); sort(old[v].begin(), old[v].end(), [](int x, int y) { return lab[x] < lab[y]; }); }
    } else b = L;
    int c = min(b, M - done); for (int i = 0; i < c; i++) while (insert(done + i, b - 1 - i));
    S = collect(); at = 0; last.assign(b, -1); int before = par.size();
    if (done) readKnown(0, old); else readNew(-1);
    for (int i = 0; i < c; i++) isLeaf[last[b - 1 - i]] = 1, leafOf[last[b - 1 - i]] = done + i;
    for (int v = par.size() - 1; v > 0; v--) if (v >= before || leafOf[par[v]] < 0) if (leafOf[par[v]] < 0) leafOf[par[v]] = leafOf[v];
    done += c;
  }
  int N = par.size(), z = M; vector<int> id(N), r(N - 1); for (int v = 0; v < N; v++) id[v] = isLeaf[v] ? leafOf[v] : v ? z++ : N - 1;
  for (int v = 1; v < N; v++) r[id[v]] = id[par[v]];
  return r;
}
'''
R['ioi26mon'] = r'''
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int main() {
  int n, m; scanf("%d%d", &n, &m); vector<int> x(n); vector<char> fix(n); for (int &v : x) scanf("%d", &v);
  for (int i = 0, p; i < m; i++) scanf("%d", &p), fix[p] = 1;
  struct Ev { int h, p, q, fp, fq; }; map<int, Ev> ev; ll zero = 0;             // everything that stands at distance h
  vector<array<int, 3>> v(n); for (int i = 0; i < n; i++) v[i] = {abs(x[i]), x[i] > 0, fix[i]};
  sort(v.rbegin(), v.rend()); vector<Ev> e;
  for (auto &t : v) {
    if (!t[0]) { zero += t[2]; continue; }
    if (e.empty() || e.back().h != t[0]) e.push_back({t[0], 0, 0, 0, 0});
    auto &c = e.back(); (t[1] ? c.p : c.q)++; if (t[2]) (t[1] ? c.fp : c.fq)++;
  }
  ll need = 0; for (auto &c : e) need += max(c.fp, c.fq);
  ll cap = (n - zero) / 2 - need; if (n - zero < 2 * need) { puts("-1"); return 0; }
  priority_queue<pair<ll, ll>> f;                               // breakpoints of the cost as a function of the free pairs beyond h, with slopes
  ll P = 0, Q = 0, G = 0, res = 0;
  for (size_t i = 0; i < e.size(); i++) {
    P += e[i].p; Q += e[i].q; G += max(e[i].fp, e[i].fq); ll w = e[i].h - (i + 1 < e.size() ? e[i + 1].h : 0);
    ll lo = min(P, Q) - G, hi = max(P, Q) - G; res += w * (hi - lo); w *= 2;
    if (lo > cap) res += w * (lo - cap), lo = cap;
    if (lo > 0) f.push({lo, w});
    if (hi < 0) res += w * -hi, hi = 0;
    if (hi >= cap) continue;
    f.push({hi, w}); ll left = w;                               // slope +w beyond hi: move the minimum left
    while (left) { auto [b, k] = f.top(); f.pop(); ll t = min(k, left); res += t * (b - hi); left -= t; if (k > t) f.push({b, k - t}); }
  }
  printf("%lld\n", res);
}
'''
B['ioi26mon'] = r'''
#include <bits/stdc++.h>
using namespace std;
int main() {
  int n, m; cin >> n >> m; vector<long long> x(n), f(1 << n, 1e18); vector<int> c(n); for (auto &v : x) cin >> v; for (int i = 0, p; i < m; i++) cin >> p, c[p] = 1;
  f[0] = 0;
  for (int s = 0; s + 1 < 1 << n; s++) if (f[s] < 1e17) {
    int i = 0; while (s >> i & 1) i++;
    if (!c[i] || !x[i]) f[s | 1 << i] = min(f[s | 1 << i], f[s] + abs(x[i]));
    for (int j = i + 1; j < n; j++) if (!(s >> j & 1) && !(c[i] && c[j] && x[i] + x[j])) f[s | 1 << i | 1 << j] = min(f[s | 1 << i | 1 << j], f[s] + abs(x[i] + x[j]));
  }
  cout << (f.back() < 1e17 ? f.back() : -1) << endl;
}
'''
R['ioi26tile'] = r'''
#include "tiling.h"
struct Row { int l, r; };
static vector<Row> row; static int top, bottom;
void init(int N, int M) { row.assign(N, {0, M - 1}); top = 0; bottom = N - 1; }
pair<int, int> receive_block(int TL, int TR, int BL, int BR) {
  bool low = !BL || !BR, right = low ? !BR : !TR;              // one white tile: is it in the lower row, in the right column?
  int i = low ? top : bottom, j = right ? row[i].l++ : row[i].r--;
  if (row[i].l > row[i].r && top < bottom) { if (low) top++; else bottom--; }
  return {2 * i, 2 * j};
}
'''
R['ioi26class'] = r'''
#include "classroom.h"
using namespace std;
typedef vector<int> VI;
namespace game {
// Mã trên giấy: v là học sinh, c là thời điểm (0..62) hoặc một trong ba ký hiệu.
const int G = 100, F = 101, E = 102;
struct Code { int v = -1, c = 0; bool operator==(const Code& o) const { return v == o.v && c == o.c; } };
typedef vector<Code> View;
VI pack(const Code& x) {
    if (x.v < 0) return {};
    if (x.c == G) return {x.v, 63};
    if (x.c == F) return {63, x.v};
    if (x.c == E) return {x.v};
    return {x.v, x.c};
}
Code unpack(const VI& a) {
    if (a.empty()) return {-1, 0};
    if (a.size() == 1) return {a[0], E};
    if (a[1] == 63) return {a[0], G};
    if (a[0] == 63) return {a[1], F};
    return {a[0], a[1]};
}
struct Flag { int pos, tm, u; };
// Lịch sử sau bước j: H[v] = bước giơ tay, -1 nếu chưa.
VI decode(const View& w, int j, vector<Flag>* flags = nullptr) {
    int N = w.size();
    VI H(N, -2), age1(N, -1), mx(N, -1), cnt(N, 0), g(N, 0), wr(N, 0), now(N, 0);
    for (int y = 0; y < N; y++) if (w[y].v >= 0) {
        int v = w[y].v, c = w[y].c;
        cnt[v]++;
        if (c == G) g[v] = 1;
        else if (c < G) {
            if (c > j) wr[v] = 1;
            else {
                mx[v] = max(mx[v], c);
                if (c == j) now[v] = 1;
                if (c == j - 1) age1[v] = y;
            }
        }
    }
    for (int y = 0; y < N; y++) if (w[y].v >= 0 && (w[y].c == F || w[y].c == E)) {
        int cur = y, s = 0;
        while (age1[cur] >= 0 && s++ <= N) cur = age1[cur];
        int tm = w[y].c == F ? cur : w[y].v, u = w[y].c == F ? w[y].v : cur;
        H[tm] = j; H[u] = mx[tm] + 1;
        if (flags) flags->push_back({y, tm, u});
    }
    for (int v = 0; v < N; v++) if (H[v] == -2) {
        if (wr[v]) H[v] = 0;
        else if (now[v]) H[v] = -1;
        else if (g[v] && mx[v] < 0) H[v] = j - 1;
        else if (mx[v] < 0) H[v] = j;
        else if (cnt[v] == 1 && mx[v] == j - 1) H[v] = j;
        else H[v] = mx[v];
    }
    return H;
}
// Giáo viên j viết gì khi đã biết H (trước bước j), T và hoán vị P.
View act(const View& w, const VI& H, const vector<char>& T, int j, const VI& P, bool* used = nullptr) {
    int N = w.size();
    VI inv(N), st(N, -1);
    for (int i = 0; i < N; i++) inv[P[i]] = i;
    for (int t = 0; t < N; t++) if (T[t] && w[t].v >= 0) st[w[t].v] = w[t].c;
    View own(N), out = w;
    for (int q = 0; q < N; q++) if (!T[q])
        own[q] = {q, H[q] == -1 ? j : H[q] == j - 1 && st[q] < 0 ? G : H[q]};
    bool left = false; // còn ai chưa giơ tay sau bước này?
    for (int i = 0; i < N; i++) left |= H[i] == -1 && !T[i];
    if (j >= 1 && left) {
        vector<pair<int, int>> S;
        VI rank(N, 0);
        int k = 0;
        for (int t = 0; t < N; t++) if (T[t]) {
            rank[t] = k++;
            if (w[t].v < 0) S.push_back({H[P[t]] == -1 ? P[t] : N, t});
        }
        sort(S.begin(), S.end());
        size_t i = 0;
        for (int p = 0; p < N && i < S.size(); p++)
            if (H[p] == 0 && !T[p] && st[p] < 0) own[p] = {p, 62 - rank[S[i++].second]};
    }
    VI to(N, -1), isU(N, 0);
    vector<Code> fc(N);
    for (int tm = 0; tm < N; tm++) if (T[tm]) {
        int u = P[tm];
        if (T[u] || H[u] == -1 || st[tm] < 0 || st[tm] > j - 2) continue;
        int a = tm, len = 1;
        while (T[inv[a]]) a = inv[a], len++;
        int q = inv[a];
        to[q] = u; isU[u] = 1;
        fc[q] = len % 2 ? Code{u, F} : Code{tm, E};
        if (used) *used = true;
    }
    for (int q = 0; q < N; q++) if (!T[q]) {
        if (to[q] >= 0) out[q] = fc[q];
        else if (!isU[q]) out[q] = own[q];
    }
    for (int q = 0; q < N; q++) if (!T[q] && to[q] >= 0 && !isU[q]) {
        int x = q;
        while (to[x] >= 0) x = to[x];
        out[x] = own[q];
    }
    return out;
}
// Chơi lại từ đầu với hoán vị P để xem có ra đúng các tờ giấy đang thấy không.
bool replay(const VI& P, const VI& H, int J, const View& w) {
    int N = P.size();
    View a(N);
    VI h(N, -1);
    vector<char> T(N);
    for (int j = 0; j <= J; j++) {
        for (int i = 0; i < N; i++) T[i] = H[i] == j;
        View b = act(a, h, T, j, P);
        for (int i = 0; i < N; i++) a[P[i]] = b[i];
        for (int i = 0; i < N; i++) if (T[i]) h[i] = j;
    }
    return a == w;
}
struct Stale { int v, t, y; }; // t: thời điểm của người nhận đầu tiên, -1 nếu chưa rõ
struct Solver {
    int N, J, leaves = 0;
    View w;
    VI H;
    vector<Stale> st;
    vector<vector<char>> dom;
    VI P, inv;
    bool fix(int a, int b) {
        if (P[a] == b) return true;
        if (P[a] >= 0 || inv[b] >= 0 || !dom[a][b]) return false;
        P[a] = b; inv[b] = a;
        return true;
    }
    // Suy luận; trả về false nếu mâu thuẫn. need[a] = thời điểm bắt buộc của P[a].
    bool propagate(VI& need) {
        for (bool ch = true; ch;) {
            ch = false;
            need.assign(N, -5);
            VI pre(N, -5);
            for (auto& s : st) {
                int a = s.v, t = s.t, step = 0;
                // tiến
                while (true) {
                    if (step > 0 && H[a] == J) {
                        if (P[a] != s.y) { if (!fix(a, s.y)) return false; ch = true; }
                        break;
                    }
                    int want = step == 0 ? t : H[a] + 1;
                    if (P[a] < 0) {
                        if (want >= 0) { if (need[a] != -5 && need[a] != want) return false; need[a] = want; }
                        break;
                    }
                    int b = P[a];
                    if (want >= 0 && H[b] != want) return false;
                    if (H[b] < 0) return false;
                    a = b; step++;
                    if (step > N) return false;
                }
                // lùi
                int b = s.y, want = J;
                bool first = true;
                while (true) {
                    if (!first && t >= 0 && H[b] == t) {
                        if (P[s.v] != b) { if (!fix(s.v, b)) return false; ch = true; }
                        break;
                    }
                    if (inv[b] < 0 && !first && t < 0) break; // có thể nhận thẳng từ s.v
                    if (inv[b] < 0) { if (pre[b] != -5 && pre[b] != want) return false; pre[b] = want; break; }
                    int c = inv[b];
                    if (!first && c == s.v && t < 0) break;
                    if (H[c] != want) return false;
                    b = c; first = false; want--;
                    if (want < 0) break;
                }
            }
            for (int a = 0; a < N; a++) if (P[a] < 0) {
                int c = 0, l = -1;
                for (int b = 0; b < N; b++) if (dom[a][b] && inv[b] < 0 && (need[a] == -5 || H[b] == need[a]) && (pre[b] == -5 || H[a] == pre[b])) c++, l = b;
                if (!c) return false;
                if (c == 1) { if (!fix(a, l)) return false; ch = true; }
            }
            for (int b = 0; b < N; b++) if (inv[b] < 0) {
                int c = 0, l = -1;
                for (int a = 0; a < N; a++) if (dom[a][b] && P[a] < 0 && (need[a] == -5 || H[b] == need[a]) && (pre[b] == -5 || H[a] == pre[b])) c++, l = a;
                if (!c) return false;
                if (c == 1) { if (!fix(l, b)) return false; ch = true; }
            }
            pre_ = pre;
        }
        return true;
    }
    VI pre_;
    bool dfs() {
        VI need, sp = P, si = inv;
        if (!propagate(need)) { P = sp; inv = si; return false; }
        VI pre = pre_;
        int best = -1, bc = 1e9;
        auto ok = [&](int a, int b) { return dom[a][b] && inv[b] < 0 && (need[a] == -5 || H[b] == need[a]) && (pre[b] == -5 || H[a] == pre[b]); };
        for (int a = 0; a < N; a++) if (P[a] < 0) {
            int c = 0;
            for (int b = 0; b < N; b++) c += ok(a, b);
            if (c < bc) bc = c, best = a;
        }
        if (best < 0) {
            leaves++;
            if (replay(P, H, J, w)) return true;
            P = sp; inv = si;
            return false;
        }
        VI cand;
        for (int b = 0; b < N; b++) if (ok(best, b)) cand.push_back(b);
        VI p1 = P, i1 = inv;
        for (int b : cand) {
            P = p1; inv = i1;
            if (fix(best, b) && dfs()) return true;
        }
        P = sp; inv = si;
        return false;
    }
    bool run(const View& view, const VI& h, int j) {
        N = view.size(); J = j; w = view; H = h;
        vector<Flag> fl;
        decode(w, J, &fl);
        P.assign(N, -1); inv.assign(N, -1);
        dom.assign(N, vector<char>(N, 0));
        vector<vector<pair<int, int>>> cd(N);
        for (int y = 0; y < N; y++) if (w[y].v >= 0 && w[y].c != F && w[y].c != E) cd[w[y].v].push_back({w[y].c, y});
        VI isU(N, 0), fresh(N, -1), isF(N, 0), staleAt(N, 0);
        for (auto& f : fl) isU[f.u] = 1, isF[f.pos] = 1;
        for (int y = 0; y < N; y++) if (w[y].v < 0) staleAt[y] = 1;
        auto addStale = [&](int v, int c, int y) {
            int t = -1;
            if (c == G) t = H[v] + 2;
            else if (c > J) t = -1;
            else if (H[v] < 0 || c < H[v]) t = c + 1;
            st.push_back({v, t, y}); staleAt[y] = 1;
        };
        for (int v = 0; v < N; v++) {
            auto& L = cd[v];
            if (H[v] == J || isU[v]) { for (auto& z : L) addStale(v, z.first, z.second); continue; }
            int f = 0;
            if (L.size() == 2) {
                auto key = [&](pair<int, int> z) {
                    if (H[v] < 0) return z.first == J ? 3 : 0;
                    if (H[z.second] < 0) return -1;
                    return z.first == H[v] ? 3 : z.first < G && z.first > J ? 2 : z.first == G ? 1 : 0;
                };
                int a = key(L[0]), b = key(L[1]);
                f = b > a;
                if (L[0].first == L[1].first && a == b) f = -1;
                if (f >= 0) addStale(v, L[!f].first, L[!f].second);
            }
            if (f >= 0 && !L.empty()) fresh[v] = L[f].second;
            else for (auto& z : L) dom[v][z.second] = 1, staleAt[z.second] = 2;
        }
        VI cand(N, 0); // vị trí có thể chứa mã bị dời
        for (int v = 0; v < N; v++) if (fresh[v] >= 0) {
            int y = fresh[v];
            dom[v][y] = 1;
            bool sus = false;
            for (auto& f : fl) if (H[y] == H[f.u] + 1) sus = true, dom[f.u][y] = 1;
            if (sus) for (auto& f : fl) dom[v][f.pos] = 1;
        }
        for (int v = 0; v < N; v++) if (H[v] != J && !isU[v] && fresh[v] < 0) for (auto& f : fl) dom[v][f.pos] = 1;
        for (auto& f : fl) for (auto& g : fl) if (H[g.pos] == H[f.u] + 1) dom[f.u][g.pos] = 1;
        for (auto& f : fl) for (int y = 0; y < N; y++) if (staleAt[y] == 2 && H[y] == H[f.u] + 1) dom[f.u][y] = 1;
        for (int a = 0; a < N; a++) if (H[a] == J) for (int y = 0; y < N; y++) if (staleAt[y]) dom[a][y] = 1;
        for (auto& f : fl) { for (int y = 0; y < N; y++) dom[f.tm][y] = y == f.u; for (int a = 0; a < N; a++) if (a != f.tm) dom[a][f.u] = 0; }
        if (J >= 1) {
            VI X, C, S;
            for (int y = 0; y < N; y++) if (w[y].v < 0 && (H[y] < 0 || H[y] == J)) X.push_back(y);
            for (int p = 0; p < N; p++) {
                if (H[p] == J) S.push_back(p);
                if (H[p] == 0 && J > 0 && cd[p].size() == 1 && cd[p][0].first < G && cd[p][0].first > J) C.push_back(p);
            }
            // C kể lần lượt ai vừa cầm tờ trống: trước hết theo thứ tự các vị trí X, sau đó là những người còn lại.
            vector<char> inX(N, 0), held(N, 0);
            for (int x : X) inX[x] = 1;
            size_t total = 0;
            for (int y = 0; y < N; y++) total += w[y].v < 0;
            for (size_t i = 0; i < total && i < C.size(); i++) {
                int q = 62 - cd[C[i]][0].first;
                if (q < 0 || q >= (int)S.size()) continue;
                int a = S[q];
                held[a] = 1;
                for (int y = 0; y < N; y++)
                    if (i < X.size() ? y != X[i] : w[y].v >= 0 || inX[y]) dom[a][y] = 0;
            }
            for (int a : S) if (!held[a]) for (int y = 0; y < N; y++) if (w[y].v < 0) dom[a][y] = 0;
        }
        return dfs();
    }
};
View teacher(const View& w, const VI& Tl, int j, VI* info = nullptr) {
    int N = w.size();
    vector<char> T(N, 0);
    for (int t : Tl) T[t] = 1;
    VI H = j ? decode(w, j - 1) : VI(N, -1), P(N);
    for (int i = 0; i < N; i++) P[i] = i;
    if (j && !Tl.empty()) {
        Solver s;
        bool ok = s.run(w, H, j - 1);
        if (info) *info = {ok, s.leaves};
        if (ok) P = s.P;
    }
    return act(w, H, T, j, P);
}
}
vector<VI> process_step(int N, int M, int R, VI T, vector<VI> A) {
    game::View w(N);
    for (int i = 0; i < N; i++) w[i] = game::unpack(A[i]);
    w = game::teacher(w, T, R);
    vector<VI> B(N);
    for (int i = 0; i < N; i++) B[i] = game::pack(w[i]);
    return B;
}
VI determine_steps(int N, int M, vector<VI> A) {
    game::View w(N);
    for (int i = 0; i < N; i++) w[i] = game::unpack(A[i]);
    return game::decode(w, M - 1);
}
'''
R['ioi26city'] = r'''
#include "magiccity.h"
static vector<vector<int>> cover(int K, int t) {              // sets of at most K types that cover every pair of types other than t
  int c = 2 * K; vector<int> a; auto rest = [&](vector<int> x) { a = x; for (int i = 0; i < c; i++) if (i != t && !count(x.begin(), x.end(), i)) a.push_back(i); };
  vector<vector<int>> d, r;
  if (K == 1) rest({}), d = {{0}};
  else if (K == 2) rest({}), d = {{0, 1}, {0, 2}, {1, 2}};
  else if (K == 3) rest({(t + 1) % c, (t + 5) % c}), d = {{0, 1, 2}, {0, 1, 3}, {0, 1, 4}, {2, 3, 4}};
  else if (K == 4) rest({t ^ 1}), d = {{0, 1, 2, 3}, {0, 4, 5, 6}, {1, 2, 4, 5}, {2, 3, 5, 6}, {1, 3, 4, 6}};
  else if (K == 5) rest({(t + 1) % c, (t + 9) % c}), d = {{0, 1, 2, 3, 4}, {0, 5, 6, 7, 8}, {1, 5, 6, 7, 8}, {2, 3, 4, 5, 6}, {2, 3, 4, 7, 8}};
  else {
    rest({}); vector<vector<int>> g(4); int k = 0;
    for (int i = 0; i < 4; i++) { int s = K % 2 ? (i ? K / 2 : K / 2 + 1) : (i ? K / 2 : K / 2 - 1); while (s--) g[i].push_back(k++); }
    for (int i = 0; i < 4; i++) for (int j = 0; j < i; j++) { d.push_back(g[i]); d.back().insert(d.back().end(), g[j].begin(), g[j].end()); }
  }
  for (auto &s : d) { r.push_back({}); for (int x : s) r.back().push_back(a[x]); }
  return r;
}
pair<vector<int>, vector<pair<int, int>>> construct(int K) {
  int c = 2 * K; vector<int> T; vector<pair<int, int>> E; vector<vector<vector<int>>> w(c, vector<vector<int>>(c));   // w[t][u]: places of type t that need a neighbour of type u
  for (int t = 0; t < c; t++) for (auto &s : cover(K, t)) { for (int u : s) w[t][u].push_back(T.size()); T.push_back(t); }
  for (int t = 0; t < c; t++) for (int u = 0; u < t; u++) for (size_t i = 0; i < w[t][u].size(); i++) E.push_back({w[t][u][i], w[u][t][i]});
  return {T, E};
}
'''
R['ioi26part'] = r'''
#include "partition.h"
typedef long long ll;
// Cut the numbers, largest first, into runs with sums of at most T; returns the number of runs, rest[i] = what run i lacks.
static int runs(const vector<int> &A, int K, ll T, vector<ll> *rest = nullptr) {
  ll r = T; int s = 1;
  for (int v : A) { if (r < v) { if (rest) rest->push_back(r); if (++s > K) return s; r = T; } r -= v; }
  if (rest) rest->push_back(r);
  return s;
}
static vector<int> with(const vector<int> &A, int x, int times) { auto B = A; B.insert(upper_bound(B.begin(), B.end(), x, greater<int>()), times, x); return B; }
vector<int> add_numbers(vector<int> A, int K, int M) {
  sort(A.rbegin(), A.rend()); M = A[0]; ll lo = M - 1, T = accumulate(A.begin(), A.end(), 0LL);
  while (T - lo > 1) { ll t = (lo + T) / 2; (runs(A, K, t) <= K ? T : lo) = t; }
  vector<int> c; bool first = true;
  while (true) {
    vector<ll> r; int s = runs(A, K, T, &r);
    if (s == K && r.back() <= A.back()) { for (ll x : r) if (x) c.push_back(x); return c; }
    if (first) {                                              // as many copies of M as possible
      first = false; int a = 0, b = K; while (b - a > 1) { int m = (a + b) / 2; (runs(with(A, M, m), K, T) <= K ? a : b) = m; }
      A = with(A, M, a); c.assign(a, M); continue;
    }
    int a = 1, b = M + 1; while (b - a > 1) { int x = (a + b) / 2; (runs(with(A, x, 1), K, T) <= K ? a : b) = x; }
    A = with(A, a, 1); c.push_back(a);                        // the largest number that still fits
  }
}
vector<int> find_partition(vector<int> B, int K) {
  ll T = accumulate(B.begin(), B.end(), 0LL) / K, r = T; int g = 0; vector<int> P(B.size()); map<ll, vector<int>> open;
  for (int i = B.size(); i--;) {
    auto it = open.find(B[i]);
    if (it != open.end()) { P[i] = it->second.back(); it->second.pop_back(); if (it->second.empty()) open.erase(it); continue; }
    if (r < B[i]) { if (r) open[r].push_back(g); g++; r = T; }
    P[i] = g; r -= B[i];
  }
  return P;
}
'''

// Grader: IOI 2026 "ballmachine". Input: N M s (s = 3 or 4: the subtask whose points depend on C, 0 otherwise), then P[0..N-2].
// Prints "OK C" (C = collects + largest ball value) or "WA reason". Equal values are traversed in an order that only depends on the calls made.
#pragma once
#include <bits/stdc++.h>
using namespace std;
vector<int> find_structure(int M);
namespace grader {
  [[noreturn]] static void stop(const char *s) { printf("WA %s\n", s); fflush(stdout); _Exit(0); }
  static int n, m, K, B, calls; static vector<int> par, ball; static vector<vector<int>> kid; static unsigned seed = 12345;
  static void cost() { if (K + B > 1000) stop("too many resources used"); }
}
bool insert(int U, int X) {
  using namespace grader; if (U < 0 || U >= m || X < 0 || X > 1000) stop("invalid insert"); if (++calls > 500000) stop("too many inserts");
  B = max(B, X); cost(); seed = seed * 1664525u + U * 31u + X + 1013904223u; if (ball[U] >= 0) return false;
  while (U != n - 1 && ball[par[U]] < 0) U = par[U];
  ball[U] = X; return true;
}
vector<int> collect() {
  using namespace grader; K++; cost(); vector<int> s; if (ball[n - 1] < 0) return s; vector<int> st = {n - 1};
  while (!st.empty()) {
    int u = st.back(); st.pop_back(); s.push_back(ball[u]); vector<pair<pair<int, unsigned>, int>> c;
    for (int v : kid[u]) if (ball[v] >= 0) { unsigned h = (seed ^ (v * 2654435761u)) * 2246822519u; c.push_back({{ball[v], h ^ (h >> 13)}, v}); }
    sort(c.rbegin(), c.rend()); for (auto &x : c) st.push_back(x.second);
  }
  fill(ball.begin(), ball.end(), -1); return s;
}
int main() {
  using namespace grader; int s; if (scanf("%d%d%d", &n, &m, &s) != 3) return 0;
  par.assign(n, -1); kid.resize(n); ball.assign(n, -1); for (int i = 0; i + 1 < n; i++) { if (scanf("%d", &par[i]) != 1) return 0; kid[par[i]].push_back(i); }
  vector<int> r = find_structure(m); if (ball[n - 1] >= 0) stop("the machine is not empty"); if ((int)r.size() != n - 1) stop("wrong number of nodes");
  for (int x : r) if (x < 0 || x >= n) stop("invalid parent");
  vector<int> L(n, -1), I(n, -1); auto same = [&](int u, int v) { if (L[u] < 0 && I[v] < 0) { L[u] = v; I[v] = u; } if (L[u] != v || I[v] != u) stop("wrong structure"); };
  same(n - 1, n - 1); for (int i = 0; i < m; i++) for (int u = i, v = i; ; u = par[u], v = r[v]) { same(u, v); if (u == n - 1) break; }
  printf("OK %d\n", K + B); return 0;
}

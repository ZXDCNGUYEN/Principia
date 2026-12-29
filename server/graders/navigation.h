// Grader: APIO 2026 "navigation". Input: "subtask T B", then T networks: N, N-1 edges, 6 stations. Prints "OK S subtask" (S: number of cable types) or "WA reason".
#pragma once
#include "twophase.h"
vector<int> construct_network(int N, int K, int B, vector<int> U, vector<int> V, vector<int> P);
vector<int> navigate(int K, int B, vector<int> C);
namespace grader {
struct Net { int n; vector<int> u, v, p, t; };
static void run() {
  int sub, T, B, S = 0; if (scanf("%d%d%d", &sub, &T, &B) != 3) return;
  vector<Net> a(T);
  for (auto &x : a) {
    if (scanf("%d", &x.n) != 1) return;
    x.u.resize(x.n - 1); x.v.resize(x.n - 1); x.p.resize(6);
    for (int i = 0; i + 1 < x.n; i++) if (scanf("%d%d", &x.u[i], &x.v[i]) != 2) return;
    for (int &y : x.p) if (scanf("%d", &y) != 1) return;
  }
  auto r = isolated([&] { vector<int> o; for (auto &x : a) { auto t = construct_network(x.n, 6, B, x.u, x.v, x.p); if ((int)t.size() != x.n - 1) fail(); o.insert(o.end(), t.begin(), t.end()); } return o; });
  size_t at = 0; vector<vector<int>> C, D; mt19937 rng(20260516);
  for (auto &x : a) {
    x.t.assign(r.begin() + at, r.begin() + at + x.n - 1); at += x.n - 1;
    for (int t : x.t) { if (t < 0 || t >= 100) stop("invalid cable type"); S = max(S, t + 1); }
    vector<vector<int>> g(x.n); for (int i = 0; i + 1 < x.n; i++) g[x.u[i]].push_back(i), g[x.v[i]].push_back(i);
    vector<int> par(x.n, -1), ord = {0}, cnt(x.n), st(x.n); for (int y : x.p) cnt[y] = st[y] = 1;
    for (int k = 0; k < (int)ord.size(); k++) for (int e : g[ord[k]]) if (e != par[ord[k]]) { int w = x.u[e] ^ x.v[e] ^ ord[k]; par[w] = e; ord.push_back(w); }
    for (int k = x.n; --k > 0;) cnt[x.u[par[ord[k]]] ^ x.v[par[ord[k]]] ^ ord[k]] += cnt[ord[k]];
    for (int v = 0; v < x.n; v++) if (!st[v] && g[v].size() > 1) {
      shuffle(g[v].begin(), g[v].end(), rng); vector<int> c, d;
      for (int e : g[v]) c.push_back(x.t[e]), d.push_back(e == par[v] ? 6 - cnt[v] : cnt[x.u[e] ^ x.v[e] ^ v]);
      C.push_back(c); D.push_back(d);
    }
  }
  vector<int> o(C.size()); iota(o.begin(), o.end(), 0); shuffle(o.begin(), o.end(), rng);
  auto ok = isolated([&] { for (int i : o) if (navigate(6, B, C[i]) != D[i]) return vector<int>{0}; return vector<int>{1}; });
  if (ok.size() != 1 || !ok[0]) stop("navigate returned a wrong answer");
  printf("OK %d %d\n", S, sub);
}
}
int main() { grader::run(); return 0; }

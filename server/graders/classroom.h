// Grader: IOI 2026 "classroom". Input: the number of games, then for each game N M, Q[0..N-1] (step in which the hand goes up, or -1), P[0..N-1].
// Every call runs in its own process. Prints "OK C" (C = longest array written) or "WA reason".
#pragma once
#include "twophase.h"
vector<vector<int>> process_step(int N, int M, int R, vector<int> T, vector<vector<int>> A);
vector<int> determine_steps(int N, int M, vector<vector<int>> A);
int main() {
  using grader::stop; int g, C = 0; if (scanf("%d", &g) != 1) return 0;
  while (g--) {
    int n, m; if (scanf("%d%d", &n, &m) != 2) return 0; vector<int> q(n), p(n); for (int &x : q) if (scanf("%d", &x) != 1) return 0; for (int &x : p) if (scanf("%d", &x) != 1) return 0;
    vector<vector<int>> a(n);
    for (int j = 0; j < m; j++) {
      vector<int> t; for (int i = 0; i < n; i++) if (q[i] == j) t.push_back(i);
      vector<int> f = grader::isolated([&] { auto b = process_step(n, m, j, t, a); vector<int> o = {(int)b.size()}; for (auto &x : b) { o.push_back(x.size()); o.insert(o.end(), x.begin(), x.end()); } return o; });
      size_t k = 1; if (f.empty() || f[0] != n) stop("wrong number of papers"); vector<vector<int>> b(n);
      for (auto &x : b) { int l = f[k++]; if (l > 63) stop("an array is too long"); x.assign(f.begin() + k, f.begin() + k + l); k += l; for (int v : x) if (v < 0 || v > 63) stop("invalid number"); }
      for (int i : t) if (b[i] != a[i]) stop("a paper that must not change was changed");
      for (int i = 0; i < n; i++) C = max(C, (int)b[i].size()), a[p[i]] = b[i];
    }
    if (grader::isolated([&] { return determine_steps(n, m, a); }) != q) stop("wrong steps");
  }
  printf("OK %d\n", C); return 0;
}

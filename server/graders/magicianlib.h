// Grader: TST 2026 "magician". Input: T, then T trees: N, and N lines "count children...". Prints "OK M" (largest number written) or "WA reason".
#pragma once
#include "twophase.h"
vector<int> solveAlice(vector<vector<int>> adj);
vector<vector<int>> solveBob(vector<int> S);
namespace grader {
static void run() {
  int T; if (scanf("%d", &T) != 1) return;
  vector<vector<vector<int>>> t(T);
  for (auto &g : t) { int n; if (scanf("%d", &n) != 1) return; g.resize(n); for (auto &v : g) { int k; if (scanf("%d", &k) != 1) return; v.resize(k); for (int &x : v) if (scanf("%d", &x) != 1) return; } }
  vector<int> a = isolated([&] { vector<int> r; for (auto &g : t) { auto s = solveAlice(g); if (s.size() != g.size()) { r.push_back(0); return r; } r.insert(r.end(), s.begin(), s.end()); } return r; });
  size_t total = 0; for (auto &g : t) total += g.size();
  if (a.size() != total) stop("solveAlice: wrong length");
  int M = 0; for (int x : a) { if (x <= 0) stop("solveAlice: numbers must be positive"); M = max(M, x); }
  mt19937 rng(20260101); vector<vector<int>> ord(T), sent(T); size_t at = 0;
  for (int i = 0; i < T; i++) { int n = t[i].size(); ord[i].resize(n); iota(ord[i].begin(), ord[i].end(), 0); shuffle(ord[i].begin(), ord[i].end(), rng); for (int x : ord[i]) sent[i].push_back(a[at + x]); at += n; }
  vector<int> b = isolated([&] { vector<int> r; for (auto &s : sent) { auto g = solveBob(s); r.push_back(g.size()); for (auto &v : g) { r.push_back(v.size()); r.insert(r.end(), v.begin(), v.end()); } } return r; });
  size_t p = 0; auto next = [&] { if (p >= b.size()) stop("solveBob: wrong length"); return b[p++]; };
  for (int i = 0; i < T; i++) {
    int n = t[i].size(), edges = 0; vector<int> fa(n, -1); for (int v = 0; v < n; v++) for (int c : t[i][v]) fa[c] = v;
    if (next() != n) stop("solveBob: wrong length");
    vector<char> seen(n);
    for (int v = 0; v < n; v++) for (int k = next(); k > 0; k--) { int c = next(); if (c < 0 || c >= n || seen[c] || fa[ord[i][c]] != ord[i][v]) stop("wrong tree"); seen[c] = 1; edges++; }
    if (edges != n - 1) stop("wrong tree");
  }
  printf("OK %d\n", M);
}
}
int main() { grader::run(); return 0; }

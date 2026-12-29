// Grader: IOI 2025 "worldmap". Input: T s (s = 1: the size of the maps decides the points), then T times: N M and M pairs.
// Prints "OK c": c = 1..6 for the largest K/N <= 2, 2.5, 3, 4, 6, more; or "WA reason".
#pragma once
#include <bits/stdc++.h>
using namespace std;
vector<vector<int>> create_map(int N, int M, vector<int> A, vector<int> B);
namespace grader { [[noreturn]] static void stop(const char *s) { printf("WA %s\n", s); fflush(stdout); _Exit(0); } }
int main() {
  using grader::stop; int T, s, c = 1; if (scanf("%d%d", &T, &s) != 2) return 0;
  while (T--) {
    int n, m; if (scanf("%d%d", &n, &m) != 2) return 0;
    vector<int> a(m), b(m); vector<vector<int>> g(n + 1, vector<int>(n + 1)); vector<char> seen(n + 1);
    for (int i = 0; i < m; i++) { if (scanf("%d%d", &a[i], &b[i]) != 2) return 0; g[a[i]][b[i]] = g[b[i]][a[i]] = 1; }
    auto C = create_map(n, m, a, b); int k = C.size(); if (k < 1 || k > 240) stop("invalid size");
    for (auto &r : C) { if ((int)r.size() != k) stop("the map is not a square"); for (int x : r) { if (x < 1 || x > n) stop("invalid colour"); seen[x] = 1; } }
    auto touch = [&](int x, int y) { if (x == y) return; if (!g[x][y]) stop("two countries must not be adjacent"); g[x][y] = g[y][x] = 2; };
    for (int i = 0; i < k; i++) for (int j = 0; j < k; j++) { if (i) touch(C[i][j], C[i - 1][j]); if (j) touch(C[i][j], C[i][j - 1]); }
    for (int i = 1; i <= n; i++) if (!seen[i]) stop("a country is missing");
    for (int i = 0; i < m; i++) if (g[a[i]][b[i]] != 2) stop("two adjacent countries do not touch");
    c = max(c, k <= 2 * n ? 1 : 2 * k <= 5 * n ? 2 : k <= 3 * n ? 3 : k <= 4 * n ? 4 : k <= 6 * n ? 5 : 6);
  }
  printf("OK %d\n", c); return 0;
}

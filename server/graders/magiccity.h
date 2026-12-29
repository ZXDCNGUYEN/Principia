// Grader: IOI 2026 "magiccity". Input: K. Prints "OK N" (N = attractions used) or "WA reason".
#pragma once
#include <bits/stdc++.h>
using namespace std;
pair<vector<int>, vector<pair<int, int>>> construct(int K);
int main() {
  auto stop = [](const char *s) { printf("WA %s\n", s); fflush(stdout); _Exit(0); };
  int k; if (scanf("%d", &k) != 1) return 0; auto [t, e] = construct(k); int n = t.size(), c = 2 * k; if (n < 1 || n > 2000) stop("invalid number of attractions");
  for (int x : t) if (x < 0 || x >= c) stop("invalid type"); vector<vector<int>> g(n);
  for (auto [u, v] : e) { if (u < 0 || v < 0 || u >= n || v >= n || u == v) stop("invalid walkway"); g[u].push_back(t[v]); g[v].push_back(t[u]); if ((int)max(g[u].size(), g[v].size()) > k) stop("too many walkways at one attraction"); }
  vector<char> ok(c * c * c); for (int i = 0; i < n; i++) for (int a : g[i]) for (int b : g[i]) ok[(a * c + t[i]) * c + b] = 1;
  for (int a = 0; a < c; a++) for (int b = 0; b < c; b++) for (int d = 0; d < c; d++) if (a != b && b != d && !ok[(a * c + b) * c + d]) stop("an interesting triple is missing");
  printf("OK %d\n", n); return 0;
}

// Grader: TST 2026 "festival". Input: N K S, then K pairs. Prints "OK P" (largest number on a cloak) or "WA reason".
#pragma once
#include "twophase.h"
vector<int> solveGenius(int N, int S, const vector<int> &U, const vector<int> &V);
bool solveCitizen(const vector<int> &A, const vector<vector<int>> &history);
namespace grader {
static void run() {
  int n, k, s; if (scanf("%d%d%d", &n, &k, &s) != 3) return;
  vector<int> u(k), v(k); for (int i = 0; i < k; i++) if (scanf("%d%d", &u[i], &v[i]) != 2) return;
  vector<int> x = isolated([&] { return solveGenius(n, s, u, v); });
  if ((int)x.size() != n) stop("solveGenius: wrong length");
  for (int c : x) if (c <= 0) stop("solveGenius: numbers must be positive");
  vector<int> when = isolated([&] {
    vector<vector<int>> history; vector<int> w(n);
    for (int turn = 1; turn <= n; turn++) {
      vector<int> now;
      for (int i = 0; i < n; i++) if (!w[i]) { vector<int> a = x; a.erase(a.begin() + i); sort(a.begin(), a.end()); if (solveCitizen(a, history)) now.push_back(i); }
      vector<int> h; for (int i : now) w[i] = turn, h.push_back(x[i]);
      sort(h.begin(), h.end()); history.push_back(h);
    }
    return w;
  });
  if ((int)when.size() != n) stop("wrong length");
  vector<int> c(n + 1); for (int w : when) { if (w < 1 || w > n) stop("somebody never leaves"); if (++c[w] > s) stop("too many people in one turn"); }
  for (int i = 0; i < k; i++) if (when[u[i]] >= when[v[i]]) stop("wrong order");
  printf("OK %d\n", *max_element(x.begin(), x.end()));
}
}
int main() { grader::run(); return 0; }

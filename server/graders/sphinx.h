// Grader: IOI 2024 "sphinx". Input: N M, C, M edges. Prints "OK 1 v": v = 1 if all colours are right, 0 if only the equalities along the edges are right; or "WA reason".
#pragma once
#include <bits/stdc++.h>
using namespace std;
vector<int> find_colours(int N, vector<int> X, vector<int> Y);
int perform_experiment(vector<int> E);
namespace grader {
static int n, m, q; static vector<int> c, x, y;
[[noreturn]] static void stop(const char *s) { printf("WA %s\n", s); fflush(stdout); _Exit(0); }
static void run() {
  if (scanf("%d%d", &n, &m) != 2) return;
  c.resize(n); x.resize(m); y.resize(m); for (int &a : c) if (scanf("%d", &a) != 1) return;
  for (int i = 0; i < m; i++) if (scanf("%d%d", &x[i], &y[i]) != 2) return;
  auto g = find_colours(n, x, y); if ((int)g.size() != n) stop("wrong length");
  for (int a : g) if (a < 0 || a >= n) stop("invalid colour");
  if (g != c) for (int i = 0; i < m; i++) if ((g[x[i]] == g[y[i]]) != (c[x[i]] == c[y[i]])) stop("wrong colours");
  printf("OK 1 %d\n", g == c);
}
}
int perform_experiment(vector<int> E) {
  using namespace grader; if ((int)E.size() != n || ++q > 2750) stop("too many experiments or a wrong length");
  for (int i = 0; i < n; i++) { if (E[i] < -1 || E[i] > n) stop("invalid colour"); if (E[i] < 0) E[i] = c[i]; }
  vector<int> up(n); iota(up.begin(), up.end(), 0); int k = n; auto f = [&](int a) { while (up[a] != a) a = up[a] = up[up[a]]; return a; };
  for (int i = 0; i < m; i++) if (E[x[i]] == E[y[i]]) { int a = f(x[i]), b = f(y[i]); if (a != b) up[a] = b, k--; }
  return k;
}
int main() { grader::run(); return 0; }

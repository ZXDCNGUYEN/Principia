// Grader: APIO 2024 "show". Input: T, then T times "X w" (w: how Catherine removes edges). Prints "OK n" (the largest n) or "WA reason".
#pragma once
#include "twophase.h"
vector<pair<int, int>> Alice();
long long setN(int n);
long long Bob(vector<pair<int, int>> V);
namespace grader {
static long long X; static int N_; static mt19937 rng(20240518);
typedef vector<pair<int, int>> Edges;
/* w = 0: random, 1 / 2: removes the edges with the largest / smallest larger endpoint, 3: keeps the edges around the busiest vertices, 4: removes those,
   5: nothing, 6: a random half of the vertices loses its edges first, 7 / 8: like 1 / 2 with the smaller endpoint */
static void catherine(Edges &e, int n, int w) {
  int cut = (n - 2) / 2; if (w == 5) return;
  vector<int> deg(n + 1), z(n + 1); for (auto &x : e) deg[x.first]++, deg[x.second]++; for (int &x : z) x = rng() % 2;
  shuffle(e.begin(), e.end(), rng);
  auto key = [&](const pair<int, int> &x) -> int {
    switch (w) { case 1: return -x.second; case 2: return x.second; case 3: return max(deg[x.first], deg[x.second]); case 4: return -max(deg[x.first], deg[x.second]);
      case 6: return -(z[x.first] + z[x.second]); case 7: return -x.first; case 8: return x.first; } return 0; };
  stable_sort(e.begin(), e.end(), [&](auto &a, auto &b) { return key(a) < key(b); });
  e.erase(e.begin(), e.begin() + cut); sort(e.begin(), e.end());
}
static void run() {
  int T, best = 0; if (scanf("%d", &T) != 1) return;
  while (T--) {
    int w; if (scanf("%lld%d", &X, &w) != 2) return;
    auto a = isolated([] { N_ = 0; Edges e = Alice(); if (!N_) fail(); vector<int> r = {N_}; for (auto &x : e) r.push_back(x.first), r.push_back(x.second); return r; });
    int n = a[0]; if ((int)a.size() != 2 * n - 1) stop("the graph must have n - 1 edges");
    vector<int> up(n + 1); iota(up.begin(), up.end(), 0); function<int(int)> f = [&](int x) { while (up[x] != x) x = up[x] = up[up[x]]; return x; };
    Edges e; for (int i = 1; i < 2 * n - 1; i += 2) {
      int x = min(a[i], a[i + 1]), y = max(a[i], a[i + 1]); if (x < 1 || y > n) stop("invalid vertex");
      if (f(x) == f(y)) stop("the graph is not a tree"); up[f(x)] = f(y); e.push_back({x, y});
    }
    catherine(e, n, w); sort(e.begin(), e.end());
    auto b = isolated([&] { long long r = Bob(e); return vector<int>{(int)(r >> 32), (int)(r & 0xffffffffLL)}; });
    if (b.size() != 2 || (((long long)b[0] << 32) | (unsigned)b[1]) != X) stop("Bob names a wrong number");
    best = max(best, n);
  }
  printf("OK %d\n", best);
}
}
long long setN(int n) { using namespace grader; if (N_ || n < 2 || n > 5000) fail(); N_ = n; return X; }
int main() { grader::run(); return 0; }

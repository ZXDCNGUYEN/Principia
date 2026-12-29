// Grader: APIO 2026 "party". Input: T, then T games: "N K reveal", P, F. Prints "OK 1" or "WA reason".
#pragma once
#include "twophase.h"
void init(int N, int K, int p, int r);
int strategy(int b, int f, int s);
vector<int> guess(int N, int K, vector<int> F, vector<int> S);
namespace grader {
static void run() {
  int T; if (scanf("%d", &T) != 1) return;
  while (T--) {
    int n, k, reveal; if (scanf("%d%d%d", &n, &k, &reveal) != 3) return;
    vector<int> p(n), f(n * n), s(n * n, k); for (int &x : p) if (scanf("%d", &x) != 1) return;
    for (int &x : f) if (scanf("%d", &x) != 1) return;
    for (int i = 0; i < n; i++) {
      s = isolated([&] { init(n, k, p[i], reveal ? i : -1); vector<int> r = s;
        for (int b = 0; b < n * n; b++) { int x = strategy(b, f[b], s[b]); if (x < 0 || x > s[b] || (x && f[b] == p[i])) fail(); r[b] -= x; } return r; });
      if ((int)s.size() != n * n) stop("wrong length");
    }
    if (isolated([&] { return guess(n, k, f, s); }) != p) stop("wrong permutation");
  }
  printf("OK 1\n");
}
}
int main() { grader::run(); return 0; }

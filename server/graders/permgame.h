// Grader: APIO 2025 "permgame". Input: Bob's behaviour, "m e", e edges, n, p. Prints "OK turns n returned" or "WA reason".
#pragma once
#include <bits/stdc++.h>
using namespace std;
int Alice(int m, int e, vector<int> u, vector<int> v, int n, vector<int> p);
int Bob(vector<int> t);
namespace grader {
static int mode, m, e, n, turns; static vector<int> u, v, p; static mt19937 rng(20250517);
[[noreturn]] static void stop(const char *s) { printf("WA %s\n", s); fflush(stdout); _Exit(0); }
static void run() {
  if (scanf("%d%d%d", &mode, &m, &e) != 3) return;
  u.resize(e); v.resize(e); for (int i = 0; i < e; i++) if (scanf("%d%d", &u[i], &v[i]) != 2) return;
  if (scanf("%d", &n) != 1) return;
  p.resize(n); for (int &x : p) if (scanf("%d", &x) != 1) return;
  int r = Alice(m, e, u, v, n, p), f = 0; for (int i = 0; i < n; i++) f += p[i] == i;
  if (f < r) stop("the final score is below the returned value");
  printf("OK %d %d %d\n", r, turns, n);
}
}
/* Bob keeps the score as low as he can. Between equal edges he picks one at random (mode 0), prefers to join cycles (1) or to split them (2). Mode 3 is fully random. */
int Bob(vector<int> t) {
  using namespace grader;
  if (++turns > 12 * n) stop("too many turns");
  if ((int)t.size() != m) stop("wrong length of t");
  static vector<int> seen, id; seen.assign(n, 0); for (int x : t) if (x < 0 || x >= n || seen[x]++) stop("invalid t");
  id.assign(n, -1); if (mode == 1 || mode == 2) for (int i = 0; i < n; i++) if (id[i] < 0) for (int j = i; id[j] < 0; j = p[j]) id[j] = i;
  int best = 0; long long w = LLONG_MAX;
  for (int j = 0; j < e; j++) {
    int a = t[u[j]], b = t[v[j]], g = (p[a] == b) + (p[b] == a) - (p[a] == a) - (p[b] == b); long long c = rng() & 0xffff;
    if (mode != 3) { c += (long long)(g + 2) << 40; if (mode == 1 || mode == 2) c += (long long)((id[a] == id[b]) == (mode == 1)) << 30; }
    if (c < w) w = c, best = j;
  }
  swap(p[t[u[best]]], p[t[v[best]]]); return best;
}
int main() { grader::run(); return 0; }

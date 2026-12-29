// Grader: APIO 2025 "rotate". Input: n, v. Prints "OK s" (total size of all calls) or "WA reason".
#pragma once
#include <bits/stdc++.h>
using namespace std;
void energy(int n, vector<int> v);
void rotate(vector<int> t, int x);
namespace grader {
const int M = 50000;
static int n; static long long used; static vector<int> v, seen; static int stamp;
static long long cnt[M + 1], sum[M + 1];                      // Fenwick trees: how many lines, and the sum of their positions
[[noreturn]] static void stop(const char *m) { printf("WA %s\n", m); fflush(stdout); _Exit(0); }
static void put(int p, int s) { for (int i = p + 1; i <= M; i += i & -i) cnt[i] += s, sum[i] += s * p; }
static void get(int p, long long &c, long long &s) { c = s = 0; for (int i = p + 1; i > 0; i &= i - 1) c += cnt[i], s += sum[i]; }  // positions <= p
static long long far(int p) {                                 // sum of acute(p, q) over the lines q in the trees
  long long c0, s0, c1, s1, c2, s2, C, S; int h = M / 2; get(M - 1, C, S); get(p, c1, s1);
  if (p >= h) { get(p - h, c0, s0); return (c1 - c0) * p - (s1 - s0) + (S - s1) - (C - c1) * p + c0 * (M - p) + s0; }
  get(p + h, c2, s2); return c1 * p - s1 + (s2 - s1) - (c2 - c1) * p + (C - c2) * (M + p) - (S - s2);
}
static void run() {
  if (scanf("%d", &n) != 1) return;
  v.resize(n); seen.assign(n, 0); for (int &x : v) if (scanf("%d", &x) != 1) return;
  for (int x : v) put(x, 1);
  energy(n, v);
  long long e = 0; for (int x : v) e += far(x);
  if (e / 2 != (long long)(n / 2) * (n - n / 2) * (M / 2)) stop("the efficiency is not the largest possible");
  printf("OK %lld\n", used);
}
}
void rotate(vector<int> t, int x) {
  using namespace grader;
  if ((used += t.size()) > 2000000) stop("more than 2000000 chosen lines");
  stamp++; for (int i : t) { if (i < 0 || i >= n || seen[i] == stamp) stop("invalid t"); seen[i] = stamp; }
  x = (x % M + M) % M; long long before = 0, after = 0;
  for (int i : t) put(v[i], -1);
  for (int i : t) before += far(v[i]), v[i] = (v[i] + x) % M, after += far(v[i]);
  for (int i : t) put(v[i], 1);
  if (after < before) stop("the efficiency decreased");
}
int main() { grader::run(); return 0; }

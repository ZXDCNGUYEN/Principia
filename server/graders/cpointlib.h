// Grader: TST 2025 "cpoint". Input: T, then T times 29 points "x y". Prints "OK Q" (most questions in one call) or "WA reason".
#pragma once
#include <bits/stdc++.h>
using namespace std;
vector<int> solve();
void add(int i, int j, int k);
void sub(int i, int j, int k);
void half(int i, int j);
bool ask(string s);
namespace grader {
static unsigned a[64]; static int ops, asks, worst;
[[noreturn]] static void stop(const char *m) { printf("WA %s\n", m); fflush(stdout); _Exit(0); }
static void step(int i, int j, int k) { if ((unsigned)i > 63u || (unsigned)j > 63u || (unsigned)k > 63u) stop("invalid cell"); if (++ops > 100000) stop("too many operations"); }
static void run() {
  int T; if (scanf("%d", &T) != 1) return;
  while (T--) {
    unsigned p[58]; for (unsigned &x : p) if (scanf("%u", &x) != 1) return;
    memset(a, 0, sizeof a); memcpy(a, p, sizeof p); ops = asks = 0;
    vector<int> r = solve(); worst = max(worst, asks);
    if (r.size() != 8) stop("must choose 8 points");
    sort(r.begin(), r.end()); unsigned x = 0, y = 0;
    for (int i = 0; i < 8; i++) { if (r[i] < 0 || r[i] > 28 || (i && r[i] == r[i - 1])) stop("invalid points"); x += p[2 * r[i]]; y += p[2 * r[i] + 1]; }
    if (x % 8 || y % 8) stop("the average is not an integer point");
  }
  printf("OK %d\n", worst);
}
}
void add(int i, int j, int k) { using namespace grader; step(i, j, k); a[k] = (a[i] + a[j]) & ((1u << 30) - 1); }
void sub(int i, int j, int k) { using namespace grader; step(i, j, k); a[k] = a[i] > a[j] ? a[i] - a[j] : 0; }
void half(int i, int j) { using namespace grader; step(i, j, 0); a[j] = a[i] / 2; }
bool ask(string s) {
  using namespace grader; if (s.size() != 64) stop("invalid question"); if (++asks > 100000) stop("too many questions");
  vector<unsigned> v; for (int i = 0; i < 64; i++) if (s[i] == '1') v.push_back(a[i]); else if (s[i] != '0') stop("invalid question");
  sort(v.begin(), v.end()); return adjacent_find(v.begin(), v.end()) != v.end();
}
int main() { grader::run(); return 0; }

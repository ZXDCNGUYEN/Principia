// Grader: TST 2026 "vmachine". Input: T, then T trees: N and N-1 lines "parent child". Prints "OK C" (most commands in one call) or "WA reason".
#pragma once
#include <bits/stdc++.h>
using namespace std;
void solve(int N);
namespace grader {
static int16_t A[2000]; static int n, ops, worst; static vector<int> out;
[[noreturn]] static void stop(const char *m) { printf("WA %s\n", m); fflush(stdout); _Exit(0); }
static inline void step(int i, int j, int k) { if ((unsigned)i > 1999u || (unsigned)j > 1999u || (unsigned)k > 1999u) stop("invalid cell"); if (++ops > 4000000) stop("too many commands"); }
static void run() {
  int T; if (scanf("%d", &T) != 1) return;
  while (T--) {
    if (scanf("%d", &n) != 1) return;
    memset(A, 0, sizeof A); vector<pair<int, int>> e(n - 1); out.clear(); ops = 0;
    for (int i = 0; i < n - 1; i++) { int u, v; if (scanf("%d%d", &u, &v) != 2) return; e[i] = {u, v}; A[2 * i] = u; A[2 * i + 1] = v; }
    solve(n); worst = max(worst, ops);
    if ((int)out.size() != n) stop("must print exactly N numbers");
    vector<int> at(n + 1, -1);
    for (int i = 0; i < n; i++) { if (out[i] < 1 || out[i] > n || at[out[i]] >= 0) stop("not a permutation"); at[out[i]] = i; }
    for (auto &x : e) if (at[x.first] > at[x.second]) stop("child printed before its parent");
  }
  printf("OK %d\n", worst);
}
}
void print(int i) { grader::step(i, 0, 0); if (grader::out.size() > 100000) grader::stop("too many prints"); grader::out.push_back(grader::A[i]); }
void sub(int i, int j, int k) { grader::step(i, j, k); grader::A[k] = (int16_t)(grader::A[i] - grader::A[j]); }
void mul(int i, int j, int k) { grader::step(i, j, k); grader::A[k] = (int16_t)(grader::A[i] * grader::A[j]); }
void cmp(int i, int j, int k) { grader::step(i, j, k); grader::A[k] = grader::A[i] == grader::A[j]; }
int main() { grader::run(); return 0; }

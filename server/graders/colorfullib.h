// Grader: TST 2026 "colorful". Input: T, then T times "N K" and N colours. Prints "OK P" (P = most questions in one call) or "WA reason".
#pragma once
#include <bits/stdc++.h>
using namespace std;
vector<int> solve(int N);
bool ask(vector<int> pos);
namespace grader {
static vector<int> a; static int n, k, used_, worst;
[[noreturn]] static void stop(const char *m) { printf("WA %s\n", m); fflush(stdout); _Exit(0); }
static bool answer(const vector<int> &p) {
  if (++used_ > 14000) stop("too many questions");
  vector<char> ball(n), col(k); int c = 0;
  for (int x : p) { if (x < 0 || x >= n || ball[x]) stop("invalid question"); ball[x] = 1; if (!col[a[x]]) col[a[x]] = 1, c++; }
  return c >= (k + 1) / 2;
}
static void run() {
  int T; if (scanf("%d", &T) != 1) return;
  while (T--) {
    if (scanf("%d%d", &n, &k) != 2) return;
    a.assign(n, 0); for (int &x : a) if (scanf("%d", &x) != 1) return;
    used_ = 0; vector<int> b = solve(n); worst = max(worst, used_);
    if ((int)b.size() != n) stop("wrong answer length");
    vector<int> f(k, -1), g(k, -1);
    for (int i = 0; i < n; i++) {
      if (b[i] < 0 || b[i] >= k) stop("colour out of range");
      if (f[a[i]] < 0 && g[b[i]] < 0) f[a[i]] = b[i], g[b[i]] = a[i];
      if (f[a[i]] != b[i] || g[b[i]] != a[i]) stop("wrong colours");
    }
  }
  printf("OK %d\n", worst);
}
}
bool ask(vector<int> pos) { return grader::answer(pos); }
int main() { grader::run(); return 0; }

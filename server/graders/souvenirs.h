// Grader: IOI 2025 "souvenirs". Input: N, then P[0..N-1] in decreasing order. Prints "OK 1" or "WA reason".
#pragma once
#include <bits/stdc++.h>
using namespace std;
void buy_souvenirs(int N, long long P0);
pair<vector<int>, long long> transaction(long long M);
namespace grader {
static int n, calls; static vector<long long> p; static vector<int> q;
[[noreturn]] static void stop(const char *s) { printf("WA %s\n", s); fflush(stdout); _Exit(0); }
}
pair<vector<int>, long long> transaction(long long M) {
  using namespace grader; if (++calls > 5000) stop("too many transactions"); if (M >= p[0] || M < p[n - 1]) stop("invalid argument");
  vector<int> l; for (int i = 0; i < n; i++) if (M >= p[i]) M -= p[i], q[i]++, l.push_back(i);
  return {l, M};
}
int main() {
  using namespace grader; if (scanf("%d", &n) != 1) return 0;
  p.resize(n); q.assign(n, 0); for (auto &x : p) if (scanf("%lld", &x) != 1) return 0;
  buy_souvenirs(n, p[0]); for (int i = 0; i < n; i++) if (q[i] != i) stop("wrong number of souvenirs");
  puts("OK 1"); return 0;
}

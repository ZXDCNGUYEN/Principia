// Grader: APIO 2025 "hack". Input: t, then t secret values n. Prints "OK q" (largest total cost of one call) or "WA reason".
#pragma once
#include <bits/stdc++.h>
using namespace std;
int hack();
long long collisions(vector<long long> x);
namespace grader {
static int secret; static long long cost, worst;
[[noreturn]] static void stop(const char *m) { printf("WA %s\n", m); fflush(stdout); _Exit(0); }
static void run() {
  int t; if (scanf("%d", &t) != 1) return;
  vector<int> a(t); for (int &x : a) if (scanf("%d", &x) != 1) return;
  for (int n : a) { secret = n; cost = 0; if (hack() != n) stop("wrong value of n"); worst = max(worst, cost); }
  printf("OK %lld\n", worst);
}
}
long long collisions(vector<long long> x) {
  using namespace grader;
  if ((cost += x.size()) > 1000000) stop("total cost above 1000000");
  for (long long v : x) if (v < 1 || v > 1000000000000000000LL) stop("invalid number");
  vector<unsigned> r(x.size()); for (size_t i = 0; i < x.size(); i++) r[i] = x[i] % secret;
  sort(x.begin(), x.end()); for (size_t i = 1; i < x.size(); i++) if (x[i] == x[i - 1]) stop("numbers must be distinct");
  sort(r.begin(), r.end()); long long s = 0; for (size_t i = 0, j = 0; i < r.size(); i++) { if (r[i] != r[j]) j = i; s += i - j; }
  return s;
}
int main() { grader::run(); return 0; }

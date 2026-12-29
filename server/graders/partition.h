// Grader: IOI 2026 "partition". Input: N K M, then A[0..N-1]. The two functions run in separate processes. Prints "OK 1" or "WA reason".
#pragma once
#include "twophase.h"
vector<int> add_numbers(vector<int> A, int K, int M);
vector<int> find_partition(vector<int> B, int K);
int main() {
  using grader::stop; int n, k, m; if (scanf("%d%d%d", &n, &k, &m) != 3) return 0; vector<int> a(n); for (int &x : a) if (scanf("%d", &x) != 1) return 0;
  vector<int> c = grader::isolated([&] { return add_numbers(a, k, m); }); if ((int)c.size() > k - 1) stop("too many numbers added");
  for (int x : c) { if (x < 1 || x > m) stop("invalid number added"); a.push_back(x); }
  sort(a.begin(), a.end()); vector<int> p = grader::isolated([&] { return find_partition(a, k); }); if (p.size() != a.size()) stop("wrong size");
  vector<long long> s(k); for (size_t i = 0; i < p.size(); i++) { if (p[i] < 0 || p[i] >= k) stop("invalid group"); s[p[i]] += a[i]; }
  for (long long x : s) if (x != s[0]) stop("the sums differ");
  puts("OK 1"); return 0;
}

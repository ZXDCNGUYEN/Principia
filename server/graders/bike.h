// Grader: APIO 2026 "bike". Input: T, then T times: N, A, B, N-1 edges. Prints "OK h v": h is a hash of all route lengths, v = 1 if every route is valid.
#pragma once
#include <bits/stdc++.h>
using namespace std;
pair<vector<int>, vector<long long>> find_rebalancing_strategy(int N, vector<int> A, vector<int> B, vector<int> U, vector<int> V);
namespace grader {
static bool valid(int n, const vector<int> &a, const vector<int> &b, const vector<int> &u, const vector<int> &v, const vector<int> &x, const vector<long long> &y) {
  if (x.empty() || x.size() != y.size()) return false;
  vector<vector<int>> g(n); for (int i = 0; i + 1 < n; i++) g[u[i]].push_back(v[i]), g[v[i]].push_back(u[i]);
  for (auto &l : g) sort(l.begin(), l.end());
  vector<long long> c(a.begin(), a.end()); long long load = 0;
  for (size_t j = 0; j < x.size(); j++) {
    if (x[j] < 0 || x[j] >= n || (j && !binary_search(g[x[j - 1]].begin(), g[x[j - 1]].end(), x[j]))) return false;
    if (y[j] > 1000000000000000LL || y[j] < -1000000000000000LL) return false;
    c[x[j]] += y[j]; load -= y[j]; if (c[x[j]] < 0 || load < 0) return false;
  }
  for (int i = 0; i < n; i++) if (c[i] != b[i]) return false;
  return true;
}
static void run() {
  int T; if (scanf("%d", &T) != 1) return;
  unsigned long long h = 0; bool ok = true;
  while (T--) {
    int n; if (scanf("%d", &n) != 1) return;
    vector<int> a(n), b(n), u(n - 1), v(n - 1);
    for (int &x : a) if (scanf("%d", &x) != 1) return;
    for (int &x : b) if (scanf("%d", &x) != 1) return;
    for (int i = 0; i + 1 < n; i++) if (scanf("%d%d", &u[i], &v[i]) != 2) return;
    auto r = find_rebalancing_strategy(n, a, b, u, v);
    h = (h * 1000003 + r.first.size()) % 1000000007; ok = ok && valid(n, a, b, u, v, r.first, r.second);
  }
  printf("OK %llu %d\n", h, ok);
}
}
int main() { grader::run(); return 0; }

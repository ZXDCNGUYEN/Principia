// Grader: IOI 2025 "triples". Input: 1 N H (count) or 2 M K (construct). Prints "OK T"; for part 2, T is the number of mythical triples found, at most K.
#pragma once
#include <bits/stdc++.h>
using namespace std;
long long count_triples(vector<int> H);
vector<int> construct_range(int M, int K);
namespace grader {
static long long count(const vector<int> &h) {
  int n = h.size(); long long r = 0; auto H = [&](int i) { return i >= 0 && i < n ? h[i] : 0; };
  for (int i = 0; i < n; i++) {
    int k = i + h[i], a = H(k); if (k < n && a < h[i]) { r += H(k - a) == h[i] - a; if (2 * a != h[i]) r += H(i + a) == h[i] - a; }          // the first is the highest
    k = i - h[i]; a = H(k); if (k >= 0 && a < h[i]) { r += H(k + a) == h[i] - a; if (2 * a != h[i]) r += H(i - a) == h[i] - a; }              // the last is the highest
    int j = i + h[i]; if (j < n && H(j) > h[i]) r += H(i + H(j)) == H(j) - h[i];                                                              // the middle, in order
  }
  vector<vector<int>> A(n), B(n); for (int i = 0; i < n; i++) { if (i + h[i] < n) A[i + h[i]].push_back(i); if (i >= h[i]) B[i - h[i]].push_back(i); }
  for (int s = 0; s < n; s++) {                                                                                                              // the middle, crossed
    if ((long long)A[s].size() * B[s].size() <= n) { for (int i : A[s]) for (int k : B[s]) if (h[i] != h[k]) r += h[i + h[k]] == h[i] + h[k]; }
    else for (int j = 0; j < n; j++) { int x = j - h[j] + s, y = j + h[j] + s; if (x < 0 || x & 1 || y / 2 >= n) continue; x /= 2; y /= 2; r += x < s && y > s && h[x] == s - x && h[y] == y - s && h[x] != h[y]; }
  }
  return r;
}
}
int main() {
  int t, n, k; if (scanf("%d%d", &t, &n) != 2) return 0;
  if (t == 1) { vector<int> h(n); for (int &x : h) if (scanf("%d", &x) != 1) return 0; printf("OK %lld\n", count_triples(h)); return 0; }
  if (scanf("%d", &k) != 1) return 0;
  auto h = construct_range(n, k); int z = h.size(); if (z < 3 || z > n) { puts("WA invalid length"); return 0; }
  for (int x : h) if (x < 1 || x >= z) { puts("WA invalid height"); return 0; }
  printf("OK %lld\n", min<long long>(k, grader::count(h))); return 0;
}

// Grader: TST 2025 "smatch". Input: T, then T lines "N L R". Prints "OK P1 ... PT" (questions + length of U, for every call) or "WA reason".
#pragma once
#include <bits/stdc++.h>
using namespace std;
string solve();
int ask(string s);
namespace grader {
static int n, l, r, asks;
[[noreturn]] static void stop(const char *m) { printf("WA %s\n", m); fflush(stdout); _Exit(0); }
// may the set s be the first |s| letters of a word? ("a" stands on a position from l to r)
static bool fits(int s) { int k = __builtin_popcount(s); return s & 1 ? k >= l : k < r; }
static vector<array<int, 13>> nexts(const string &s) {
  int m = s.size(); vector<array<int, 13>> x(m + 2); x[m].fill(m + 1); x[m + 1].fill(m + 1);
  for (int i = m - 1; i >= 0; i--) { x[i] = x[i + 1]; if (s[i] - 'a' < 13) x[i][s[i] - 'a'] = i + 1; } return x;
}
static int count(const string &s) {
  int m = s.size(); auto x = nexts(s); vector<vector<int>> c(1 << n); c[0].assign(m + 1, 0); c[0][0] = 1;
  for (int v = 0; v < (1 << n) - 1; v++) if (c[v].size()) {
    for (int a = 0; a < n; a++) if (!(v >> a & 1) && fits(v | 1 << a)) {
      auto &d = c[v | 1 << a]; if (d.empty()) d.assign(m + 1, 0);
      for (int p = 0; p <= m; p++) if (c[v][p] && x[p][a] <= m) d[x[p][a]] += c[v][p];
    }
    vector<int>().swap(c[v]);
  } else continue;
  int t = 0; for (int y : c.back()) t = (t + y % 379) % 379; return t;
}
static bool covers(const string &s) {
  int m = s.size(); auto x = nexts(s); vector<int> f(1 << n, -1); f[0] = 0;
  for (int v = 1; v < 1 << n; v++) if (fits(v)) for (int a = 0; a < n; a++) if (v >> a & 1 && f[v ^ 1 << a] >= 0) { f[v] = max(f[v], x[f[v ^ 1 << a]][a]); if (f[v] > m) return false; }
  return true;
}
static void run() {
  int T; if (scanf("%d", &T) != 1) return;
  string out = "OK";
  while (T--) {
    if (scanf("%d%d%d", &n, &l, &r) != 3) return;
    asks = 0; string u = solve(); if (u.size() > 5000) stop("answer too long");
    for (char c : u) if (c < 'a' || c > 'z') stop("invalid letter");
    if (!covers(u)) stop("some word is not contained in U");
    out += ' ' + to_string(asks > 10 ? 99999 : asks + (int)u.size());
  }
  puts(out.c_str());
}
}
int ask(string s) {
  using namespace grader; if (s.size() > 200) stop("question too long"); for (char c : s) if (c < 'a' || c > 'z') stop("invalid letter");
  if (++asks > 100) stop("too many questions"); return count(s);
}
int main() { grader::run(); return 0; }

// Grader: TST 2025 "treasure". Input: N, N-1 edges, "a b" (starts of Alice and Bob), then N lamps as a 0/1 string. Prints "OK Q" (lamp changes) or "WA reason".
#pragma once
#include "twophase.h"
void solveAlice(vector<int> S);
void solveBob(vector<int> S);
vector<int> move(int i);
void flip();
namespace grader {
static int n, at, seen_, moves, flips; static vector<array<int, 3>> g; static vector<int> mark_; static vector<char> lamp; static mt19937 rng(20250101);
static vector<int> state() {
  auto &a = g[at]; shuffle(a.begin(), a.end(), rng);   // directions have no fixed order
  vector<int> s = {lamp[at]}; for (int x : a) s.push_back(x < 0 ? -1 : mark_[x]); return s;
}
static vector<int> arrive(int v) { at = v; if (!mark_[v]) mark_[v] = ++seen_; return state(); }
static vector<int> play(int start, void (*f)(vector<int>)) {
  return isolated([&] {
    mark_.assign(n, 0); seen_ = moves = flips = 0; f(arrive(start));
    vector<int> r = {at, flips}; r.insert(r.end(), lamp.begin(), lamp.end()); return r;
  });
}
static void run() {
  if (scanf("%d", &n) != 1) return;
  g.assign(n, {-1, -1, -1}); auto put = [&](int a, int b) { for (int &x : g[a]) if (x < 0) { x = b; return; } };
  for (int i = 1, u, v; i < n; i++) { if (scanf("%d%d", &u, &v) != 2) return; put(u - 1, v - 1); put(v - 1, u - 1); }
  int a, b; if (scanf("%d%d", &a, &b) != 2) return;
  vector<char> s(n + 2); if (scanf("%s", s.data()) != 1) return;
  lamp.resize(n); for (int i = 0; i < n; i++) lamp[i] = s[i] - '0';
  auto x = play(a - 1, solveAlice); if ((int)x.size() != n + 2) stop("wrong length");
  for (int i = 0; i < n; i++) lamp[i] = x[i + 2];
  auto y = play(b - 1, solveBob); if ((int)y.size() != n + 2) stop("wrong length");
  if (y[0] != a - 1) stop("Bob is not in the treasure room");
  printf("OK %d\n", x[1] + y[1]);
}
}
vector<int> move(int i) {
  using namespace grader;
  if (i < 1 || i > 3 || g[at][i - 1] < 0 || ++moves > 5 * n) fail();
  return arrive(g[at][i - 1]);
}
void flip() { grader::lamp[grader::at] ^= 1; grader::flips++; }
int main() { grader::run(); return 0; }

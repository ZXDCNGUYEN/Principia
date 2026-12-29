// Grader: IOI 2025 "migrations". Input: subtask mode shape seed N; shape 0..6: the grader makes the tree itself; shape 9: P[1..N-1] follow.
// mode 0: P does not depend on the messages; near the end the longest path often grows, in mode 1 after a site without a message, in mode 2 after a message, in mode 3 at random.
// Prints "OK Z M subtask" (largest message, number of messages) or "WA reason".
#pragma once
#include "twophase.h"
int send_message(int N, int i, int Pi);
pair<int, int> longest_path(vector<int> S);
namespace grader {
struct Tree {
  vector<int> p, d, j; int u = 0, v = 0, best = 0;
  Tree(int n) : p(n), d(n), j(n) {}
  int dist(int a, int b) const {
    int s = d[a] + d[b]; if (d[a] < d[b]) swap(a, b);
    while (d[a] > d[b]) a = d[j[a]] >= d[b] ? j[a] : p[a];
    while (a != b) { if (j[a] != j[b]) a = j[a], b = j[b]; else a = p[a], b = p[b]; }
    return s - 2 * d[a];
  }
  int reach(int q) const { return max(dist(q, u), dist(q, v)) + 1; }
  void add(int i, int q) { p[i] = q; d[i] = d[q] + 1; int k = j[q]; j[i] = d[q] - d[k] == d[k] - d[j[k]] ? j[k] : q; int a = dist(i, u), b = dist(i, v); if (max(a, b) > best) { best = max(a, b); (a > b ? v : u) = i; } }
};
}
int main() {
  using namespace grader; int sub, mode, shape, seed, n; if (scanf("%d%d%d%d%d", &sub, &mode, &shape, &seed, &n) != 5 || n < 2) return 0;
  vector<int> given(n); if (shape == 9) for (int i = 1; i < n; i++) if (scanf("%d", &given[i]) != 1 || given[i] < 0 || given[i] >= i) return 0;
  auto r = isolated([&] {
    mt19937 g(seed); auto rnd = [&](int k) { return int(g() % k); }; Tree t(n); int last = 0, deep = 0; vector<int> out;
    for (int i = 1; i < n; i++) {
      int q = given[i];
      if (shape < 9) {
        if (shape == 0) q = rnd(i);
        if (shape == 1) q = max(0, i - 1 - rnd(3));
        if (shape == 2) q = i < n / 2 ? rnd(min(i, 5)) : rnd(i);
        if (shape == 3) q = max(0, i - 2);
        if (shape == 4) q = i < n - 200 ? rnd(i) / 2 : i - 1;
        if (shape == 5) q = rnd(3) ? rnd(i) : rnd(2) ? t.u : t.v;
        if (shape == 6) q = i % 97 ? rnd(min(i, 40)) : rnd(2) ? t.u : t.v;
        if (mode && i >= n - 150 && (mode == 3 || (last == 0) == (mode == 1)) && rnd(8)) q = rnd(2) ? t.u : t.v;
        if (sub == 1) { if (i == 1) q = 0; else if (t.reach(q) > max(t.d[deep], t.d[q] + 1)) q = i == 2 || rnd(2) ? deep : 1; }     // site 0 stays one end of a longest path
      }
      t.add(i, q); if (t.d[i] > t.d[deep]) deep = i;
      last = send_message(n, i, q); out.push_back(q); out.push_back(last);
    }
    return out; });
  if ((int)r.size() != 2 * n - 2) stop("send_message failed");
  Tree t(n); vector<int> s(n); int z = 0, m = 0;
  for (int i = 1; i < n; i++) { t.add(i, r[2 * i - 2]); s[i] = r[2 * i - 1]; if (s[i] < 0 || s[i] > 20000) stop("invalid message"); z = max(z, s[i]); m += s[i] > 0; }
  if (m > 50) stop("too many messages");
  auto a = isolated([&] { auto q = longest_path(s); return vector<int>{q.first, q.second}; });
  if (a.size() != 2 || a[0] < 0 || a[1] < 0 || a[0] >= n || a[1] >= n) stop("invalid site");
  if (t.dist(a[0], a[1]) != t.best) stop("not a longest path");
  printf("OK %d %d %d\n", z, m, sub); return 0;
}

// Grader: IOI 2024 "message". Input: T, then T times: "S w seed", S message bits, 31 bits C (w: how Cleopatra fills her bits). Prints "OK Q" (most packets in one call) or "WA reason".
#pragma once
#include "twophase.h"
void send_message(vector<bool> M, vector<bool> C);
vector<bool> send_packet(vector<bool> A);
vector<bool> receive_message(vector<vector<bool>> R);
namespace grader {
static int w_; static vector<bool> C_; static vector<int> own_, free_; static vector<vector<bool>> sent, got; static mt19937 rng;
static void run() {
  int T, Q = 0; if (scanf("%d", &T) != 1) return;
  while (T--) {
    int s, seed; if (scanf("%d%d%d", &s, &w_, &seed) != 3) return;
    vector<bool> m(s); C_.assign(31, 0); own_.clear(); free_.clear(); sent.clear(); got.clear(); rng.seed(seed); int x;
    for (int i = 0; i < s; i++) { if (scanf("%d", &x) != 1) return; m[i] = x; }
    for (int i = 0; i < 31; i++) { if (scanf("%d", &x) != 1) return; C_[i] = x; (x ? own_ : free_).push_back(i); }
    auto r = isolated([&] { send_message(m, C_); vector<int> o; for (auto &b : got) for (bool y : b) o.push_back(y); return o; });
    int q = r.size() / 31; Q = max(Q, q); vector<vector<bool>> R(q, vector<bool>(31)); for (int i = 0; i < q * 31; i++) R[i / 31][i % 31] = r[i];
    auto g = isolated([&] { auto a = receive_message(R); return vector<int>(a.begin(), a.end()); });
    if ((int)g.size() != s) stop("wrong message length"); for (int i = 0; i < s; i++) if (g[i] != m[i]) stop("wrong message");
  }
  printf("OK %d\n", Q);
}
}
/* w = 0: 0 and 1 in turn, 1: random, 2: zeros, 3: ones, 4: each bit copies a bit Cleopatra does not control, 5: like 4 but inverted, 6: the bits of the previous packet, 7: a single 1 that moves, 8: keeps what Aisha wrote */
vector<bool> send_packet(vector<bool> A) {
  using namespace grader; if (A.size() != 31 || got.size() >= 100) fail();
  int t = got.size(); vector<bool> B = A;
  for (int k = 0; k < 15; k++) {
    bool y = 0;
    switch (w_) { case 0: y = k % 2; break; case 1: y = rng() % 2; break; case 2: y = 0; break; case 3: y = 1; break; case 4: y = A[free_[k]]; break; case 5: y = !A[free_[k]]; break;
      case 6: y = t ? sent[t - 1][free_[(k + 1) % 16]] : k % 2; break; case 7: y = t % 15 == k; break; default: y = A[own_[k]]; }
    B[own_[k]] = y;
  }
  sent.push_back(A); got.push_back(B); return B;
}
int main() { grader::run(); return 0; }

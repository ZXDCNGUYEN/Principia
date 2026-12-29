// Grader: IOI 2026 "tiling". Input: N M, then N*M blocks written as four digits TL TR BL BR. Prints "OK 1" or "WA reason".
#pragma once
#include <bits/stdc++.h>
using namespace std;
void init(int N, int M);
pair<int, int> receive_block(int TL, int TR, int BL, int BR);
int main() {
  auto stop = [](const char *s) { printf("WA %s\n", s); fflush(stdout); _Exit(0); };
  int n, m; if (scanf("%d%d", &n, &m) != 2) return 0; vector<string> b(n * m); for (auto &x : b) { char t[8]; if (scanf("%7s", t) != 1) return 0; x = t; }
  vector<vector<int>> g(2 * n + 2, vector<int>(2 * m + 2, -1)); init(n, m);
  for (auto &x : b) {
    auto [i, j] = receive_block(x[0] - '0', x[1] - '0', x[2] - '0', x[3] - '0');
    if (i < 0 || j < 0 || i >= 2 * n || j >= 2 * m || i % 2 || j % 2) stop("invalid position"); if (g[i][j] >= 0) stop("the position is taken");
    for (int k = 0; k < 4; k++) g[i + k / 2][j + k % 2] = x[k] - '0';
    for (int a = max(0, i - 1); a <= i + 1; a++) for (int c = max(0, j - 1); c <= j + 1; c++) if (g[a][c] == 1 && g[a + 1][c] == 1 && g[a][c + 1] == 1 && g[a + 1][c + 1] == 1) stop("a black square appeared");
  }
  puts("OK 1"); return 0;
}

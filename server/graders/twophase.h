// Runs a function in its own process and returns the numbers it produced: the two halves of a solution cannot share memory.
#pragma once
#include <bits/stdc++.h>
#include <sys/wait.h>
#include <unistd.h>
using namespace std;
namespace grader {
[[noreturn]] static void stop(const char *m) { printf("WA %s\n", m); fflush(stdout); _Exit(0); }
/* called inside a phase: the program used a function in a way the rules forbid */
[[noreturn]] static inline void fail() { _Exit(77); }
static vector<int> isolated(const function<vector<int>()> &f) {
  int p[2]; if (pipe(p)) _Exit(3);
  fflush(stdout); pid_t c = fork();
  if (c < 0) _Exit(3);
  if (!c) {
    close(p[0]); vector<int> r = f(); const char *b = (const char *)r.data(); size_t left = r.size() * sizeof(int);
    while (left) { ssize_t w = write(p[1], b, left); if (w <= 0) _Exit(3); b += w; left -= w; }
    close(p[1]); _Exit(0);
  }
  close(p[1]); vector<char> buf; char t[65536]; ssize_t g;
  while ((g = read(p[0], t, sizeof t)) > 0) { buf.insert(buf.end(), t, t + g); if (buf.size() > (64u << 20)) _Exit(3); }
  close(p[0]); int st = 0; waitpid(c, &st, 0);
  if (WIFEXITED(st) && WEXITSTATUS(st) == 77) stop("invalid call");
  if (!WIFEXITED(st) || WEXITSTATUS(st)) { fprintf(stderr, "runtime error\n"); _Exit(2); }
  vector<int> r(buf.size() / sizeof(int)); memcpy(r.data(), buf.data(), r.size() * sizeof(int)); return r;
}
}

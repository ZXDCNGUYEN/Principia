import os, subprocess, random, sys, json
from refs2 import R, B
from gens import G
EXPECT = {'triangle':'30','game':'18 11','palindrome':'2','mobiles':'3\n4','batch':'153','miners':'12','islands':'24','raisins':'77','poi':'3 2',
 'quality':'9','ricehub':'3','race':'2','dreaming':'18','wall':'3\n4\n5\n4\n3\n3\n0\n0\n1\n0','shoes':'4','backup':'4','commando':'9','palindromes':'7','oil':'27',
 'stove':'4','bitaro':'2','jjooii':'2','exhibition':'2','cowdance':'4','lemonade':'3','grass':'3','haybales':'2\n2\n3\n4\n1\n0','closing':'YES\nNO\nYES\nYES'}
os.makedirs('/tmp/oly', exist_ok=True)
def comp(name, src):
    p = f'/tmp/oly/{name}'
    if not os.path.exists(p) or open(p+'.cpp').read() != src if os.path.exists(p+'.cpp') else True:
        open(p+'.cpp','w').write(src)
        r = subprocess.run(['g++','-O2','-std=c++17','-o',p,p+'.cpp'], capture_output=True, text=True)
        if r.returncode: print(name, r.stderr[:3000]); sys.exit(1)
    return p
def run(exe, inp, to=60):
    r = subprocess.run([exe], input=inp, capture_output=True, text=True, timeout=to)
    if r.returncode: raise RuntimeError(f'{exe} rc={r.returncode} {r.stderr[:300]}')
    return r.stdout.strip()
only = sys.argv[1:]
out = {}
for key in G:
    if only and key not in only: continue
    ref = comp('r_'+key, R[key]); tests_fn, small_fn = G[key]
    rng = random.Random(hash(key) % 100000 + 7)
    if key in B and small_fn:
        br = comp('b_'+key, B[key]); bad = 0
        for it in range(int(os.environ.get('IT','300'))):
            inp = small_fn(rng); a = run(ref, inp); b = run(br, inp)
            if a != b:
                print('MISMATCH', key, repr(inp[:300]), a[:100], b[:100]); bad += 1
                if bad > 2: break
        print(key, 'brute ok' if not bad else 'BRUTE FAIL')
    tests = []
    for inp in tests_fn(rng):
        o = run(ref, inp); tests.append({'stdin': inp, 'expectedOutput': o + '\n'})
    if tests[0]['expectedOutput'].strip() != EXPECT[key]: print('SAMPLE FAIL', key, tests[0]['expectedOutput'][:80], 'expected', EXPECT[key])
    sz = sum(len(t['stdin'])+len(t['expectedOutput']) for t in tests)
    print(f'{key}: {len(tests)} tests, {sz/1024:.0f} KB'); out[key] = tests
json.dump(out, open('/tmp/oly/tests.json','w'))

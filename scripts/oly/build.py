import os, subprocess, random, sys, json
from refs3 import R, B
import refs4
from gens2 import G
import refs5
import gens3
G.update(gens3.G)
EXPECT = {'triangle':'30','game':'18 11','palindrome':'2','mobiles':'3\n4','batch':'153','miners':'12','islands':'24','raisins':'77','poi':'3 2',
 'quality':'9','ricehub':'3','race':'2','dreaming':'18','wall':'3\n4\n5\n4\n3\n3\n0\n0\n1\n0','shoes':'4','backup':'4','commando':'9','palindromes':'7','oil':'27',
 'stove':'4','bitaro':'2','jjooii':'2','exhibition':'2','cowdance':'4','lemonade':'3','grass':'3','haybales':'2\n2\n3\n4\n1\n0','closing':'YES\nNO\nYES\nYES',
 'moocast':'3','lifeguards':'7','rental':'725','convention':'4','sevens':'5','angry':'5','breedcount':'3 2 1\n1 0 0\n2 0 1','helpcross':'3','icyperim':'13 22',
 'outofsorts':'4','flowers':'53','polygon':'33\n1 2','postoffice':'9','trail':'-1\n-1\n-1\n14\n12\n8','phidias':'10','mayan':'2','garage':'5300','boxes':'10','veg4':'3','sgame':'0',
 'loan':'2','wormsort':'9','berries':'8','swapity':'1\n2\n4\n3\n5\n7\n6','trisum':'3','clocktree':'1','spacedout':'22','dance':'4\n4\n3\n4\n1','notime':'4\n3',
 'comfy':'0\n0\n0\n1\n0\n0\n1\n2\n4','yearcow':'36','green':'8','soulmates':'8\n3\n8\n3\n0\n20','frisbee':'24','veg3':'2','stamps3':'4','snowball':'5\n4\n2\n6',
 'castella':'7\n9\n1\n1\n1\n3','selfstudy':'18','stones2':'1\n1\n1\n2\n2\n2','roomtemp':'1','dispatch':'6','splitseq':'108','sculptures':'11','rivers':'4','sails':'10','mecho':'1',
 'voi26light':'3\n2\n-1','voi26gift':'0\n1\n3','voi26post':'3\n2','voi26tet':'9\n2\n2','voi26pine':'0\n3\n4',
 'voi25ship':'6','voi25robot':'7','voi25pnum':'1\n5\n12','voi25cycle':'15','voi25seq':'11\n35','voi25encode':'4\n4\n1','voi24three':'17\n19\n24\n6\n7',
 'voi24rank':'1 2\n1 1','voi24buy':'120\n137\n139','voi24wood':'38','voi24net':'44\n26\n85\n35\n43\n36\n73','voi24noel':'2\n0',
 'voi23dna':'7','voi23income':'3','voi23robot':'5\n3\n8','voi23wood':'30','voi23smart':'6','voi23food':'11','voi22pair':'3','voi22graph':'1','voi22net':'5','voi22seg':'8','voi22paint':'3.0\n18.5\n48.0','voi22matrix':'6',
 'voi21noel':'2','voi21net':'14','voi21or':'4','voi21bonus':'16','voi21rmat':'6','voi21team':'1\n2\n2','voi20bonus':'12','voi20bus':'12','voi20stars':'19','voi20light':'2',
 'voi20build':'2','voi20quake':'7\n3\n4 2 20\n3 1 19\n1 2 1','voi19solar':'15\n3\n17','voi19run':'3','voi19pal':'19','voi19zip':'1','voi19robot':'3','voi19fill':'14.00',
 'tst25sort':'17\n3','tst26game':'3\n2','tst26station':'3\n2','tst25perm':'3\n5','tst25pow':'2\n+ 1 1 2\n* 2 2 2','apio24sep':'2\n1','apio24train':'40',
 'ioi24nile':'16\n11\n23','ioi24tree':'3\n2','ioi24hier':'4\n0 1 0 2','ioi24mosaic':'7\n3','ioi24sphinx':'OK 1 1','ioi25souv':'OK 1','ioi25triples':'OK 3','ioi25map':'OK 1','ioi25fest':'3\n2 3 0','ioi25llama':'1\n0','ioi26mon':'3','ioi26tile':'OK 1','ioi26city':'OK 2','ioi26part':'OK 1','ioi26class':'OK 2'}
# outputs that are not unique text: only the total is compared (quake), rounding may differ by 0.01 (fill)
SAME = {'voi20quake': lambda a, b: a.split()[0] == b.split()[0], 'ioi25fest': lambda a, b: a.split()[0] == b.split()[0], 'voi19fill': lambda a, b: abs(float(a) - float(b)) < .0101}
os.makedirs('/tmp/oly', exist_ok=True)
def comp(name, src):
    p = f'/tmp/oly/{name}'
    if not os.path.exists(p) or open(p+'.cpp').read() != src if os.path.exists(p+'.cpp') else True:
        open(p+'.cpp','w').write(src)
        r = subprocess.run(['g++','-O2','-std=c++17','-I../../server/graders','-o',p,p+'.cpp'], capture_output=True, text=True)
        if r.returncode: print(name, r.stderr[:3000]); sys.exit(1)
    return p
def run(exe, inp, to=60):
    r = subprocess.run([exe], input=inp, capture_output=True, text=True, timeout=to)
    if r.returncode: raise RuntimeError(f'{exe} rc={r.returncode} {r.stderr[:300]}')
    return r.stdout.strip()
sys.modules['build'] = sys.modules[__name__]   # gens4 calls comp/run while generating
import refs6, refs7, refs8, refs9, refs10, refs11, refs12, refs13, refs14, refs15
refs9.GRADER.update(refs10.GRADER); refs9.GRADER.update(refs11.GRADER); refs9.GRADER.update(refs12.GRADER); refs9.GRADER.update(refs13.GRADER); refs9.GRADER.update(refs14.GRADER); refs9.GRADER.update(refs15.GRADER)
for m in (refs6, refs7, refs8, refs9, refs10, refs11, refs12, refs13, refs14, refs15): R.update(m.R); B.update(m.B)
import gens4, gens5, gens6, gens7, gens8, gens9, gens10, gens11, gens12, gens13, gens14
for m in (gens4, gens5, gens6, gens7, gens8, gens9, gens10, gens11, gens12, gens13, gens14): G.update(m.G)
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
            if not SAME.get(key, str.__eq__)(a, b):
                print('MISMATCH', key, repr(inp[:300]), a[:100], b[:100]); bad += 1
                if bad > 2: break
        print(key, 'brute ok' if not bad else 'BRUTE FAIL')
    tests = []
    for inp in tests_fn(rng):
        o = run(ref, inp)
        if key in ('tst25pow', 'ioi25fest') and tests: o = o.split('\n')[0]   # only the length is kept, the checker replays the output
        tests.append({'stdin': inp, 'expectedOutput': o + '\n'})
    if key in refs9.GRADER and not all(t['expectedOutput'].startswith('OK ') for t in tests): print('GRADER FAIL', key)
    if key in EXPECT and tests[0]['expectedOutput'].strip() != EXPECT[key]: print('SAMPLE FAIL', key, tests[0]['expectedOutput'][:80], 'expected', EXPECT[key])
    sz = sum(len(t['stdin'])+len(t['expectedOutput']) for t in tests)
    print(f'{key}: {len(tests)} tests, {sz/1024:.0f} KB'); out[key] = tests
OUT = os.environ.get('OUT', '/tmp/oly/tests.json')   # give each parallel run its own OUT; emit.py reads /tmp/oly/tests*.json
prev = json.load(open(OUT)) if os.path.exists(OUT) else {}
prev.update(out)
prev['_sub'] = {**prev.get('_sub', {}), **{k: v for k, v in gens4.SUB.items() if k in out}}
json.dump(prev, open(OUT,'w'))

"""Build src/data/contestLinks.json: direct links to real contests and problems.

Usage: python3 build.py <dir>   where <dir> holds the crawled lists:
  ojuz.json       oj.uz /problems/source tree   {path: {title, probs: [[id, name]]}}
  usaco*.json     usaco.org results/problems pages {page: {division: [[cpid, name]]}}
  luogu.json      Luogu search by contest tag   {"NOI2020": [[pid, name]]}
  atcoder.json    AtCoder archive search for JOI {path: title}
  gym.json        codeforces.com/api/contest.list?gym=true

Output: {collection id: [{y, n, u, k?, g?, p?: [[name, code]]}]}
Problem codes: o:<oj.uz id>, u:<usaco cpid>, l:<luogu pid> (expanded in contestCollections.ts).
"""
import json, re, sys
D = sys.argv[1].rstrip('/') + '/'
load = lambda f: json.load(open(D + f))
OJ, LG, AT = load('ojuz.json'), load('luogu.json'), load('atcoder.json')
GYM = load('gym.json')['result']
OUT = {}

def add(cid, y, n, u, g=None, p=None, k=None):
    e = {'y': y, 'n': n, 'u': u}
    if k: e['k'] = k
    if g: e['g'] = g
    if p: e['p'] = p
    OUT.setdefault(cid, []).append(e)
def ojp(v): return [[b, 'o:' + a] for a, b in v['probs']]
def by_id(sid):
    path = '/problems/source/' + sid
    return ('https://oj.uz' + path, ojp(OJ[path])) if path in OJ else None

# ---- series on oj.uz, one entry per day (or per year when there are no days) ----
def series(cid, sid, label, joined=False):
    years = sorted({int(m[1]) for k in OJ for m in [re.fullmatch(rf'/problems/source/{sid}(\d{{4}}).*', k)] if m})
    for y in years:
        days = [(d, by_id(f'{sid}{y}day{d}')) for d in (1, 2, 3, 4)]
        days = [(d, r) for d, r in days if r]
        if days and not joined:
            for d, (u, p) in days: add(cid, y, f'{label} {y} · Ngày {d}', u, p=p)
        else:
            r = by_id(f'{sid}{y}')
            if r: add(cid, y, f'{label} {y}', r[0], p=r[1])
        x = by_id(f'{sid}{y}day0') or by_id(f'{sid}{y}practice')
        if x: add(cid, y, f'{label} {y} · Thi thử', x[0], p=x[1])
for a in [('ioi', 'ioi', 'IOI'), ('boi', 'boi', 'BOI'), ('ceoi', 'ceoi', 'CEOI'), ('egoi', 'egoi', 'EGOI'), ('ejoi', 'ejoi', 'EJOI'),
          ('balkan-oi', 'balkanoi', 'Balkan OI'), ('cco', 'cco', 'CCO'), ('izho', 'izho', 'IZhO'), ('rmi', 'rmi', 'RMI')]: series(*a)
series('apio', 'apio', 'APIO', True)
if not any(e['y'] == 2024 for e in OUT['ejoi']): add('ejoi', 2024, 'EJOI 2024', *[by_id('ejoi2024')[0]], p=by_id('ejoi2024')[1])

def tree(cid, prefix, fmt):   # leaves of an irregular tree
    for k, v in OJ.items():
        s = k.split('/')[3] if k.count('/') >= 3 else ''
        m = re.fullmatch(prefix, s)
        if m and k == '/problems/source/' + s:
            r = fmt(m)
            if r: add(cid, r[0], r[1], 'https://oj.uz' + k, r[2] if len(r) > 2 else None, ojp(v))
tree('coi', r'coi(\d{4})()', lambda m: (int(m[1]), f'COI {m[1]}'))
tree('noi-sg', r'sgnoi(\d{4})(preliminary|finals|qual)', lambda m: (int(m[1]), f'NOI Singapore {m[1]} · ' + {'preliminary': 'Vòng sơ loại', 'finals': 'Chung kết', 'qual': 'Vòng loại'}[m[2]]))
have = {(e['y']) for e in OUT['noi-sg'] if 'Chung kết' in e['n']}
tree('noi-sg', r'sgnoi(\d{4})()', lambda m: None if int(m[1]) in have else (int(m[1]), f'NOI Singapore {m[1]}'))
tree('coci', r'coci(\d{4})(\d{4})(?:r|contest)(\d)', lambda m: (int(m[2]), f'COCI {m[1]}/{m[2]} · Vòng {m[3]}'))
tree('koi', r'koi(\d{4})(regional|final|)([emh])', lambda m: (int(m[1]), f'KOI {m[1]} · ' + {'e': 'Sơ cấp', 'm': 'Trung cấp', 'h': 'Cao cấp'}[m[3]] + (' (vòng vùng)' if m[2] == 'regional' else '')))
tree('poi', r'poi(\d{4})(\d{4})stage(\d)', lambda m: (int(m[2]), f'POI {m[1]}/{m[2]} · Vòng {m[3]}'))
tree('info1cup', r'info1cup(\d{4})(national|international)', lambda m: (int(m[1]), f'InfO(1) Cup {m[1]} · ' + ('Quốc gia' if m[2] == 'national' else 'Quốc tế')))
tree('info1cup', r'info1cup(2020)()', lambda m: (2020, 'InfO(1) Cup 2020'))
tree('innopolis', r'innopolis(\d{4})(\d{4})final', lambda m: (int(m[2]), f'Innopolis Open {m[1]}/{m[2]} · Chung kết'))

# ---- JOI / JOIG: contests on AtCoder, problem lists from oj.uz ----
fin = {int(m[1]): ojp(v) for k, v in OJ.items() for m in [re.fullmatch(r'.*/joifinal\d{4}(\d{4})', k)] if m}
camp_days = {}
for k in OJ:
    m = re.fullmatch(r'.*/joisc(\d{4})day(\d)', k)
    if m:
        y, d = int(m[1]), int(m[2]); camp_days.setdefault(y, set()).add(d)
        add('joi', y, f'JOI Spring Camp {y} · Ngày {d}', 'https://oj.uz' + k, 'Spring Camp', ojp(OJ[k]))
for k in OJ:
    m = re.fullmatch(r'.*/joioc(\d{4})', k)
    if m: add('joi', int(m[1]), f'JOI Open {m[1]}', 'https://oj.uz' + k, 'JOI Open', ojp(OJ[k]))
opened = {e['y'] for e in OUT['joi'] if e.get('g') == 'JOI Open'}
for path in AT:
    m = re.fullmatch(r'/contests/(joig?)(open|sc|sp)?(\d{4})-?(.*)', path)
    if not m: continue
    fam, kind, y, rest = m[1], m[2], int(m[3]), m[4]
    u = 'https://atcoder.jp' + path
    if fam == 'joig':
        add('joig', y, f'JOIG {y} · ' + ('Trại xuân' if kind else 'Final'), u)
    elif kind == 'open':
        if y not in opened: add('joi', y, f'JOI Open {y}' + (f' · {rest.upper()}' if rest else ''), u, 'JOI Open')
    elif kind in ('sc', 'sp'):
        d = re.fullmatch(r'day(\d)', rest)
        if d and int(d[1]) not in camp_days.get(y, ()): add('joi', y, f'JOI Spring Camp {y} · Ngày {d[1]}', u, 'Spring Camp')
        elif not d and len(camp_days.get(y, ())) < 4: add('joi', y, f'JOI Spring Camp {y}', u, 'Spring Camp')
    elif rest in ('ho', 'final'): add('joi', y, f'JOI {y} 本選 (Final)', u, 'Final', fin.get(y))
    elif rest == 'sf': add('joi', y, f'JOI {y} · Bán kết', u, 'Final')
    elif rest == 'yo': add('joi', y, f'JOI {y} 予選 (Vòng loại)', u, 'Vòng loại')
    elif rest.startswith('yo1'): add('joi', y, f'JOI {y} · Vòng loại 1 (lần {"abc".index(rest[3]) + 1})', u, 'Vòng loại')
    elif rest == 'yo2': add('joi', y, f'JOI {y} · Vòng loại 2', u, 'Vòng loại')

# ---- USACO: one entry per month and division ----
MON = {'nov': 'November', 'dec': 'December', 'jan': 'January', 'feb': 'February', 'mar': 'March', 'open': 'US Open'}
for page, divs in {**load('usaco_old.json'), **load('usaco.json')}.items():
    m = re.match(r'([a-z]+)(\d\d)', page); y = 2000 + int(m[2])
    for title, probs in divs.items():
        d = re.search(r'Bronze|Silver|Gold|Platinum', title)[0]
        add('usaco', y, f'USACO {y} {MON[m[1]]} · {d}', f'https://usaco.org/index.php?page={page}', p=[[n, f'u:{c}'] for c, n in probs], k='official')

# ---- Luogu: Chinese NOI, and older years that oj.uz does not have ----
LAB = {'NOI': ('noi-cn', 'NOI Trung Quốc'), 'IOI': ('ioi', 'IOI'), 'APIO': ('apio', 'APIO'), 'CEOI': ('ceoi', 'CEOI'), 'BalticOI': ('boi', 'BOI')}
for key, probs in LG.items():
    m = re.fullmatch(r'([A-Za-z]+)(\d{4})', key); cid, lab = LAB[m[1]]; y = int(m[2])
    have_n = sum(len(e.get('p', [])) for e in OUT.get(cid, []) if e['y'] == y and 'Thi thử' not in e['n'])
    if have_n >= len(probs) or (have_n and cid == 'ioi'): continue
    OUT[cid] = [e for e in OUT.get(cid, []) if e['y'] != y]
    kw = {'BalticOI': 'BalticOI%20', 'IOI': 'IOI%20', 'CEOI': 'CEOI%20'}.get(m[1], m[1])
    ps = [[re.sub(r'^\[[^\]]*\]\s*', '', n).strip(), 'l:' + a] for a, n in probs]
    add(cid, y, f'{lab} {y}' + (' · Luogu' if cid == 'ioi' else ''), f'https://www.luogu.com.cn/problem/list?keyword={kw}{y}', p=ps)

# ---- ICPC on Codeforces Gym ----
def gym(cid, c, y, name, g): add(cid, y, name, f'https://codeforces.com/gym/{c["id"]}', g)
REG = [(r'NEERC|NERC', 'NERC (Bắc Âu – Á)'), (r'SWERC', 'SWERC (Tây Nam Âu)'), (r'SEERC', 'SEERC (Đông Nam Âu)'), (r'\bCERC', 'CERC (Trung Âu)'),
       (r'NWERC|Northwestern Europ', 'NWERC (Tây Bắc Âu)'), (r'North America|\bNAC\b', 'Bắc Mỹ'), (r'Latin America', 'Mỹ Latinh'), (r'Asia|Vietnam|Shanghai|Jinan', 'Châu Á – Thái Bình Dương')]
SKIP = r'(?i)training|replay|mirror|CT S0|open cup, grand prix|camp|selection|preliminary|qualif|subregional|deprecated|junior|school|collegiate programming contest \d'
for c in GYM:
    n = c['name']
    if not re.search(r'ICPC|SWERC|NWERC', n) or c['phase'] != 'FINISHED' or re.search(SKIP, n.split('(')[0]) or 'Codeforces Trainings' in n or 'Deprecated' in n: continue
    m = re.search(r'(19|20)\d\d', n)
    if not m: continue
    y = int(m[0])
    if re.search(r'World Finals', n):
        if re.match(r'^\d{4} (ACM-)?ICPC World Finals$', n): gym('icpc', c, y, f'ICPC World Finals {y}', 'World Finals')
        continue
    g = next((g for r, g in REG if re.search(r, n)), None)
    if g and re.search(r'Vietnam', n): g = 'Việt Nam'
    if g: gym('icpc', c, y, re.sub(r'\s+', ' ', n), g)

# ---- Vietnamese contests on VNOJ / LQDOJ. Both sites refuse automated access, so this list is hand-kept from
#      pages a public search engine has indexed ("seen"); the second day of a pair follows the same address pattern. ----
V = 'https://oj.vnoi.info/contest/'; L = 'https://lqdoj.edu.vn/contest/'
VOI_P = {
 18: ['Robot|voi18_robot', 'Dòng xe vào bến|', 'Trò chơi khối hộp|voi18_blgame'],
 19: ['Năng lượng mặt trời|voi19_solpin', 'Tập thể dục|voi19_workout'],
 20: ['Phần thưởng|voi20_bonus', 'Đi xe buýt|voi20_bus', 'Các chòm sao|voi20_stars', 'Giàn đèn|voi20_light', 'Tòa nhà|voi20_building', 'Động đất|voi20_equake'],
 21: ['Tặng quà|voi21_noel', 'Mạng truyền thông|voi21_comnet', 'Phép toán OR|voi21_or', 'Phần thưởng|voi21_bonus', 'Rút gọn ma trận|voi21_rmat', 'Chia nhóm|voi21_teamup'],
 22: ['Chọn cặp|voi22_pair', 'Đặc trưng đồ thị|voi22_graph', 'Kết nối internet|voi22_internet', 'Đoạn số|voi22_sseq'],
 23: ['Chuỗi ADN|voi23_adn', 'Thu nhập ổn định|voi23_income', '|', 'Nhà gỗ|voi23_whome', 'Thiết bị thông minh|voi23_sdev', 'Canh tác lương thực|voi23_food'],
 24: ['Ba đường truyền điện|voi24_three', 'Cải thiện đánh giá|voi24_impeval', 'Thu mua nông sản|voi24_fbuy'],
 25: ['Người giao hàng|voi25_ship', 'Lập trình Robot AI|voi25_roai', '|', 'Vòng tròn|voi25_cycle'],
}
for y in range(17, 27):
    for d in (1, 2):
        ps = [x.split('|') for x in VOI_P.get(y, [])[(d - 1) * 3:d * 3]]
        add('voi', 2000 + y, f'VOI {2000 + y} · Ngày {d}', f'{V}voi{y}_day{d}', p=[[n, 'v:' + c] for n, c in ps if c])
for y in (22, 23, 25, 26):
    for d in (1, 2):
        p = {(22, 1): [['Chia ruộng', 'v:tst22_a'], ['Canh tác', 'v:tst22_b'], ['Xổ số', 'v:tst22_c']], (22, 2): [['Numino', 'v:tst22_d'], ['Nén dữ liệu', 'v:tst22_e'], ['Phần thưởng', 'v:tst22_f']]}.get((y, d))
        add('vnoi-tst', 2000 + y, f'TST {2000 + y} · Ngày {d}', f'{V}tst{y}_day{d}', p=p)
add('olp-sv', 2022, 'OLP SV 2022 · Không chuyên', V + 'olp_kc22', p=[['Nghệ thuật trừu tượng', 'v:olp_kc22_abstract'], ['Cắt dán', 'v:olp_kc22_cutpaste'], ['Quà Noel', 'v:olp_kc22_noelgift'], ['Cửa hàng năng lượng thông minh', 'v:olp_kc22_smartshop']])
for y in (23, 24, 25): add('olp-sv', 2000 + y, f'OLP SV {2000 + y} · Chuyên tin', f'{V}olp_ct{y}')
add('olp-sv', 2025, 'OLP SV 2025 · Siêu cúp', V + 'olp_sc25')
add('tht-b', 2021, 'Tin học trẻ 2021 · Bảng B · Toàn quốc', V + 'tht21_ckb'); add('tht-c', 2021, 'Tin học trẻ 2021 · Bảng C · Toàn quốc', V + 'tht21_ckc')
add('tht-b', 2024, 'Tin học trẻ 2024 · Bảng B · Khu vực', L + '24thtbkv'); add('tht-a', 2022, 'Tin học trẻ 2022 · Bảng A · Sơ khảo', L + '22sla')
for y, r in ((23, 1), (23, 2), (23, 3), (24, 1), (24, 2), (25, 1), (26, 1)): add('vnoi-cup', 2000 + y, f'VNOI Cup {2000 + y} · Vòng {r}', f'{V}vnoicup{y}_r{r}')
for r in (1, 2, 4): add('lqdoj-cup', 2024, f'LQDOJ Cup 2024 · Vòng {r}', f'{L}lqdojcup2024r{r}')
add('pvhoi', 2021, 'PVHOI 2.0 (2021)', V + 'pvhoi2')
for y, c, n in ((2022, 'icpc22_national', 'ICPC Vietnam National 2022'), (2025, 'icpc25_national', 'ICPC Vietnam National 2025'), (2026, 'icpc26_na', 'ICPC Vietnam National 2026'),
                (2024, 'icpc24_mb', 'ICPC Vietnam miền Bắc 2024'), (2025, 'icpc25_mb', 'ICPC Vietnam miền Bắc 2025'), (2026, 'icpc26_mn', 'ICPC Vietnam miền Nam 2026'), (2025, 'icpc25_regional', 'ICPC Regional 2025 (VNOJ)')):
    add('icpc', y, n, V + c, 'Việt Nam')

for cid, es in OUT.items():
    names = [e['n'] for e in es]; dup = {n for n in names if names.count(n) > 1}
    if dup: print('duplicate names', cid, sorted(dup)[:5])
    print(cid, len(es), 'contests', sum(len(e.get('p', [])) for e in es), 'problems', min(e['y'] for e in es), max(e['y'] for e in es))
json.dump(OUT, open(__file__.rsplit('/', 1)[0] + '/../../src/data/contestLinks.json', 'w'), ensure_ascii=False, separators=(',', ':'))

/**
 * "Bộ sưu tập kỳ thi": every series as a folder, every sitting (year, day, round, division) as a contest.
 * Links go to the official archive when its URL pattern is known, to an online judge that hosts the
 * problems, or to a web search for the paper. `kind` says which, so the UI can label it honestly.
 */
import type { ExamSubject } from './examLibrary';
import RAW_LINKS from './contestLinks.json';

export type ContestLinkKind = 'official' | 'judge' | 'search';
export interface CollectionContest { name: string; year: number; url: string; kind: ContestLinkKind; group?: string; problems?: Array<{ name: string; url: string }> }
export interface ContestCollection { id: string; subject: ExamSubject; name: string; exam?: string; note?: string; contests: CollectionContest[] }

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const yy = (y: number) => String(y % 100).padStart(2, '0');
const gs = (q: string) => `https://www.google.com/search?q=${encodeURIComponent(q)}`;
const vnoj = (q: string) => `https://oj.vnoi.info/problems/?search=${encodeURIComponent(q)}`;
const lqdoj = (q: string) => `https://lqdoj.edu.vn/problems/?search=${encodeURIComponent(q)}`;
const aops = (q: string) => gs(`site:artofproblemsolving.com ${q}`);
const ojuz = (q: string) => gs(`site:oj.uz ${q}`);
const gym = (q: string) => gs(`site:codeforces.com/gym ${q}`);
const C = (name: string, year: number, url: string, kind: ContestLinkKind, group?: string): CollectionContest => ({ name, year, url, kind, group });
const days = (label: string, y: number, url: string, kind: ContestLinkKind, n = 2) => range(1, n).map((d) => C(`${label} ${y} · Ngày ${d}`, y, url, kind));

const PROVINCES = ['Hà Nội', 'TP. Hồ Chí Minh', 'Đà Nẵng', 'Hải Phòng', 'Cần Thơ', 'Nghệ An', 'Thanh Hóa', 'Hà Tĩnh', 'Bắc Ninh', 'Quảng Ninh', 'Nam Định', 'Thái Bình', 'Hải Dương', 'Vĩnh Phúc', 'Phú Thọ', 'Thừa Thiên Huế', 'Quảng Nam', 'Quảng Ngãi', 'Bình Định', 'Khánh Hòa', 'Đồng Nai', 'Bình Dương', 'Bà Rịa – Vũng Tàu', 'Long An', 'An Giang', 'Đắk Lắk', 'Lâm Đồng', 'Gia Lai'];
const SCHOOLS = ['THPT chuyên KHTN (ĐHQG HN)', 'THPT chuyên ĐHSP Hà Nội', 'Hà Nội – Amsterdam', 'Chuyên Lê Hồng Phong (TP.HCM)', 'Phổ thông Năng khiếu (ĐHQG HCM)', 'Chuyên Trần Đại Nghĩa', 'Chuyên Lê Quý Đôn (Đà Nẵng)', 'Chuyên Quốc Học Huế', 'Chuyên Phan Bội Châu (Nghệ An)', 'Chuyên Hà Tĩnh', 'Chuyên Lam Sơn (Thanh Hóa)', 'Chuyên Bắc Ninh', 'Chuyên Trần Phú (Hải Phòng)', 'Chuyên Lương Văn Tụy (Ninh Bình)', 'Chuyên Lê Quý Đôn (Khánh Hòa)', 'Chuyên Lý Tự Trọng (Cần Thơ)'];
const SUBJ_VI: Record<ExamSubject, string> = { math: 'Toán', physics: 'Vật lý', chemistry: 'Hóa học', cs: 'Tin học' };

/** HSG cấp tỉnh/thành phố: one search link per province and year. */
function provincial(subject: ExamSubject, grade: number, years: number[], provinces = PROVINCES): CollectionContest[] {
  const s = SUBJ_VI[subject];
  return years.flatMap((y) => provinces.map((p) => C(`HSG ${s} ${grade} ${p} ${y}`, y, gs(`đề thi học sinh giỏi ${s} lớp ${grade} ${p} năm ${y}`), 'search', p)));
}
function ts10(subject: ExamSubject, years: number[]): CollectionContest[] {
  const s = SUBJ_VI[subject];
  return years.flatMap((y) => SCHOOLS.map((sc) => C(`TS10 chuyên ${s} · ${sc} ${y}`, y, gs(`đề thi tuyển sinh lớp 10 chuyên ${s} ${sc} ${y}`), 'search', sc)));
}
function gradeRounds(label: string, subject: ExamSubject | null, years: number[], grades: number[], judge?: (q: string) => string): CollectionContest[] {
  const s = subject ? ` ${SUBJ_VI[subject]}` : '';
  return years.flatMap((y) => grades.map((g) => {
    const q = `${label}${s} lớp ${g} ${y}`;
    return judge ? C(`${label}${s} ${y} · Khối ${g}`, y, judge(`${label} ${y}`), 'judge') : C(`${label}${s} ${y} · Khối ${g}`, y, gs(`đề thi ${q}`), 'search');
  }));
}

/* ---------------- Link trực tiếp (scripts/links/build.py) ---------------- */
interface RawLink { y: number; n: string; u: string; k?: string; g?: string; p?: string[][] }
const LINKS = RAW_LINKS as unknown as Record<string, RawLink[]>;
const PROBLEM_URL: Record<string, string> = {
  o: 'https://oj.uz/problem/view/',
  u: 'https://usaco.org/index.php?page=viewproblem2&cpid=',
  l: 'https://www.luogu.com.cn/problem/',
  v: 'https://oj.vnoi.info/problem/',
};
function direct(id: string): CollectionContest[] {
  return (LINKS[id] ?? []).map((e) => ({
    name: e.n, year: e.y, url: e.u, kind: (e.k ?? 'judge') as ContestLinkKind, group: e.g,
    problems: e.p?.map(([name, code]) => ({ name, url: PROBLEM_URL[code[0]] + code.slice(2) })),
  }));
}
/** Known direct links first; a generated entry stays only where no direct link covers it ('name' or whole 'year'). */
function withDirect(id: string, generated: CollectionContest[], cover: 'name' | 'year' = 'year'): CollectionContest[] {
  const known = direct(id);
  const key = (c: CollectionContest) => (cover === 'name' ? c.name : `${c.year}|${c.group ?? ''}`);
  const covered = new Set(known.map(key));
  return [...known, ...generated.filter((c) => !covered.has(key(c)))];
}

/* ---------------- Tin học ---------------- */
function icpc(): CollectionContest[] {
  const wf = range(1977, 2025).map((y) => C(`ICPC World Finals ${y}`, y, y === 2025 ? `https://worldfinals.icpc.global/problems/${y}/finals/` : 'https://icpc.global/worldfinals/problems', 'official', 'World Finals'));
  const vn = range(2010, 2026).flatMap((y) => [
    C(`ICPC Vietnam National ${y}`, y, vnoj(`ICPC ${y}`), 'judge', 'Việt Nam · Quốc gia'),
    C(`ICPC Vietnam Central / Southern / Northern ${y}`, y, gs(`ICPC Vietnam ${y} miền đề thi`), 'search', 'Việt Nam · Miền'),
  ]);
  const other = range(2015, 2025).flatMap((y) => ['NERC (Bắc Âu)', 'SWERC (Tây Nam Âu)', 'CERC (Trung Âu)', 'SEERC (Đông Nam Âu)', 'NAC (Bắc Mỹ)', 'Latin America'].map((r) => C(`ICPC ${r} ${y}`, y, gym(`${r.split(' ')[0]} ${y}`), 'search', 'Châu Âu, châu Mỹ')));
  return [...wf, ...vn, ...other];
}
function gcj(): CollectionContest[] {
  return range(2008, 2022).flatMap((y) => ['Qualification Round', 'Round 1A', 'Round 1B', 'Round 1C', 'Round 2', 'Round 3', 'World Finals'].map((r) => C(`Code Jam ${y} · ${r}`, y, `https://github.com/google/coding-competitions-archive/tree/main/codejam/${y}`, 'official')));
}
function joi(): CollectionContest[] {
  return range(2006, 2026).flatMap((y) => [
    C(`JOI ${y} 予選 (Vòng loại)`, y, gs(`JOI ${y} 予選 問題`), 'search', 'Vòng loại'),
    C(`JOI ${y} 本選 (Final)`, y, y >= 2019 ? `https://contests.ioi-jp.org/joi-${y >= 2026 ? 'final' : 'ho'}-${y}/index-en.html` : ojuz(`JOI ${y} Final`), y >= 2019 ? 'official' : 'search', 'Final'),
    ...range(1, 4).map((d) => C(`JOI Spring Camp ${y} · Ngày ${d}`, y, y >= 2023 && y <= 2025 ? `https://atcoder.jp/contests/joisp${y}` : ojuz(`JOI ${y} Spring Camp Day ${d}`), y >= 2023 && y <= 2025 ? 'judge' : 'search', 'Spring Camp')),
    ...(y >= 2014 ? [C(`JOI Open ${y}`, y, ojuz(`JOI Open ${y}`), 'search', 'JOI Open')] : []),
  ]);
}
/** Rounds per season as listed on hsin.hr; the 2024/25 archive page is closed (403), so that season opens the COCI home page. */
const COCI_ROUNDS: Record<number, number> = { 2006: 6, 2007: 6, 2008: 6, 2009: 7, 2010: 7, 2011: 6, 2012: 6, 2013: 6, 2014: 7, 2015: 7, 2016: 7, 2017: 7, 2018: 6, 2019: 6, 2020: 6, 2021: 6, 2022: 5, 2023: 5, 2024: 5, 2025: 6 };
const COCI_NO_OLYMPIAD = [2022, 2024, 2025];
function coci(): CollectionContest[] {
  return range(2006, 2025).flatMap((s) => {
    const file = (name: string) => (s === 2024 ? 'https://hsin.hr/coci/' : `https://hsin.hr/coci/archive/${s}_${s + 1}/${name}_tasks.pdf`);
    return [
      ...range(1, COCI_ROUNDS[s]).map((k) => C(`COCI ${s}/${s + 1} · Vòng ${k}`, s + 1, file(`contest${k}`), 'official')),
      ...(COCI_NO_OLYMPIAD.includes(s) ? [] : [C(`COCI ${s}/${s + 1} · Olympiad`, s + 1, file('olympiad'), 'official')]),
    ];
  });
}
function ucup(): CollectionContest[] {
  const stages: Array<[number, number, number]> = [[1, 2022, 40], [2, 2023, 30], [3, 2024, 37], [4, 2025, 20]];
  return stages.flatMap(([season, y, n]) => range(1, n).map((k) => C(`Universal Cup ${season} · Stage ${k}`, y + (k > n / 2 ? 1 : 0), 'https://ucup.ac/', 'official', `Season ${season}`)));
}

const CS: ContestCollection[] = [
  { id: 'ioi', subject: 'cs', exam: 'ioi', name: 'IOI', contests: withDirect('ioi', range(1989, 2026).flatMap((y) => days('IOI', y, `https://stats.ioinformatics.org/tasks/${y}/`, 'official')), 'name') },
  { id: 'apio', subject: 'cs', exam: 'apio', name: 'APIO', contests: withDirect('apio', range(2007, 2026).map((y) => C(`APIO ${y}`, y, ojuz(`APIO ${y}`), 'search'))) },
  { id: 'boi', subject: 'cs', name: 'BOI', contests: withDirect('boi', range(1995, 2026).flatMap((y) => days('BOI', y, ojuz(`BOI ${y}`), 'search'))) },
  { id: 'ceoi', subject: 'cs', exam: 'ceoi', name: 'CEOI', contests: withDirect('ceoi', range(1994, 2026).flatMap((y) => days('CEOI', y, ojuz(`CEOI ${y}`), 'search'))) },
  { id: 'egoi', subject: 'cs', name: 'EGOI', contests: withDirect('egoi', range(2021, 2026).flatMap((y) => days('EGOI', y, ojuz(`EGOI ${y}`), 'search'))) },
  { id: 'ejoi', subject: 'cs', exam: 'ejoi', name: 'EJOI', contests: withDirect('ejoi', range(2017, 2026).flatMap((y) => days('EJOI', y, ojuz(`eJOI ${y}`), 'search'))) },
  { id: 'joi', subject: 'cs', exam: 'joi', name: 'JOI', contests: withDirect('joi', joi()) },
  { id: 'joig', subject: 'cs', name: 'JOIG', contests: withDirect('joig', range(2021, 2026).flatMap((y) => [C(`JOIG ${y} · Vòng loại`, y, gs(`JOIG ${y} 予選`), 'search'), C(`JOIG ${y} · Final`, y, gs(`JOIG ${y} 本選`), 'search')])) },
  { id: 'usaco', subject: 'cs', exam: 'usaco', name: 'USACO', contests: direct('usaco') },
  { id: 'gcj', subject: 'cs', exam: 'gcj', name: 'Google Code Jam', contests: gcj() },
  { id: 'icpc', subject: 'cs', exam: 'icpc', name: 'ICPC (World Finals, Asia, Việt Nam…)', contests: withDirect('icpc', icpc(), 'name') },
  { id: 'ucup', subject: 'cs', exam: 'universal-cup', name: 'Universal Cup', contests: ucup() },
  { id: 'coci', subject: 'cs', exam: 'coci', name: 'COCI', contests: withDirect('coci', coci(), 'name') },
  { id: 'koi', subject: 'cs', exam: 'koi', name: 'KOI', contests: withDirect('koi', range(2012, 2026).flatMap((y) => ['Sơ cấp', 'Trung cấp', 'Cao cấp'].map((d) => C(`KOI ${y} · ${d}`, y, gs(`KOI ${y} 한국정보올림피아드 ${d} 문제`), 'search'))), 'name') },
  { id: 'noi-sg', subject: 'cs', exam: 'noi-world', name: 'NOI Singapore', contests: withDirect('noi-sg', range(2005, 2026).map((y) => C(`NOI Singapore ${y}`, y, ojuz(`NOI ${y} Singapore`), 'search'))) },
  { id: 'noi-cn', subject: 'cs', exam: 'noi-world', name: 'NOI Trung Quốc', contests: withDirect('noi-cn', range(1999, 2026).flatMap((y) => days('NOI Trung Quốc', y, gs(`site:luogu.com.cn NOI${y}`), 'search'))) },
  { id: 'balkan-oi', subject: 'cs', name: 'Balkan OI', contests: direct('balkan-oi') },
  { id: 'cco', subject: 'cs', name: 'CCO (Canada)', contests: direct('cco') },
  { id: 'coi', subject: 'cs', name: 'COI (Croatia)', contests: direct('coi') },
  { id: 'izho', subject: 'cs', name: 'IZhO (Zhautykov)', contests: direct('izho') },
  { id: 'poi', subject: 'cs', name: 'POI (Ba Lan)', contests: direct('poi') },
  { id: 'rmi', subject: 'cs', name: 'RMI (Romania)', contests: direct('rmi') },
  { id: 'info1cup', subject: 'cs', name: 'InfO(1) Cup', contests: direct('info1cup') },
  { id: 'innopolis', subject: 'cs', name: 'Innopolis Open', contests: direct('innopolis') },
  { id: 'ioai', subject: 'cs', exam: 'ioai', name: 'IOAI · VOAI · IAIO (AI)', contests: [...range(2024, 2026).flatMap((y) => [C(`IOAI ${y} · Lý thuyết`, y, 'https://ioai-official.org/', 'official'), C(`IOAI ${y} · Thực hành`, y, 'https://ioai-official.org/', 'official')]), ...range(2024, 2026).map((y) => C(`VOAI ${y}`, y, gs(`VOAI ${y} đề thi trí tuệ nhân tạo`), 'search')), ...range(2024, 2026).map((y) => C(`IAIO ${y}`, y, gs(`IAIO ${y} International Artificial Intelligence Olympiad problems`), 'search'))] },
  { id: 'voi', subject: 'cs', exam: 'voi', name: 'VOI (HSG Quốc gia)', contests: withDirect('voi', range(2005, 2026).flatMap((y) => days('VOI', y, vnoj(`VOI ${yy(y)}`), 'judge'))) },
  { id: 'vnoi-tst', subject: 'cs', exam: 'vnoi-tst', name: 'Chọn đội tuyển IOI (TST)', contests: withDirect('vnoi-tst', range(2008, 2026).flatMap((y) => days('TST', y, vnoj(`TST ${y}`), 'judge'))) },
  { id: 'prevoi', subject: 'cs', exam: 'prevoi', name: 'PreVOI', contests: range(2013, 2026).flatMap((y) => days('PreVOI', y, vnoj(`PreVOI ${y}`), 'judge')) },
  { id: 'hsg12-cs', subject: 'cs', exam: 'hsg12-cs', name: 'Học sinh giỏi lớp 12 (cấp tỉnh)', contests: provincial('cs', 12, range(2018, 2026)) },
  { id: 'chon-dt-12', subject: 'cs', exam: 'hsg12-cs', name: 'Chọn đội tuyển HSG QG các tỉnh', contests: provincial('cs', 12, range(2019, 2026), PROVINCES.slice(0, 16)).map((c) => ({ ...c, name: c.name.replace('HSG Tin học 12', 'Chọn ĐT QG Tin'), url: gs(`đề chọn đội tuyển học sinh giỏi quốc gia Tin học ${c.group} ${c.year}`) })) },
  { id: 'hsg11-cs', subject: 'cs', name: 'Học sinh giỏi lớp 11', contests: provincial('cs', 11, range(2020, 2026), PROVINCES.slice(0, 14)) },
  { id: 'hsg10-cs', subject: 'cs', name: 'Học sinh giỏi lớp 10', contests: provincial('cs', 10, range(2020, 2026), PROVINCES.slice(0, 14)) },
  { id: 'hsg9-cs', subject: 'cs', exam: 'hsg9-cs', name: 'Học sinh giỏi lớp 9', contests: provincial('cs', 9, range(2016, 2026)) },
  { id: 'ts10-cs', subject: 'cs', exam: 'ts10-cs', name: 'TS10 chuyên Tin', contests: ts10('cs', range(2018, 2026)) },
  { id: 'olp-304-cs', subject: 'cs', exam: 'olp-304-cs', name: 'Olympic 30/4', contests: gradeRounds('Olympic 30/4', 'cs', range(2014, 2026), [10, 11]) },
  { id: 'olp-dhbb-cs', subject: 'cs', exam: 'olp-dhbb-cs', name: 'Duyên hải và Đồng bằng Bắc Bộ', contests: gradeRounds('Duyên hải Bắc Bộ', 'cs', range(2014, 2026), [10, 11]) },
  { id: 'olp-mttn', subject: 'cs', exam: 'olp-mttn', name: 'Olympic Miền Trung – Tây Nguyên', contests: gradeRounds('Olympic Miền Trung Tây Nguyên', 'cs', range(2019, 2026), [10, 11]) },
  { id: 'tht-a', subject: 'cs', exam: 'tht', name: 'Tin học trẻ · Bảng A (Tiểu học)', contests: withDirect('tht-a', range(2015, 2026).flatMap((y) => ['Sơ khảo', 'Khu vực', 'Toàn quốc'].map((r) => C(`Tin học trẻ ${y} · Bảng A · ${r}`, y, gs(`đề thi Tin học trẻ ${y} bảng A ${r}`), 'search', r))), 'name') },
  { id: 'tht-b', subject: 'cs', exam: 'tht', name: 'Tin học trẻ · Bảng B (THCS)', contests: withDirect('tht-b', range(2015, 2026).flatMap((y) => ['Sơ khảo', 'Khu vực', 'Toàn quốc'].map((r) => C(`Tin học trẻ ${y} · Bảng B · ${r}`, y, vnoj(`Tin học trẻ ${y} B`), 'judge', r))), 'name') },
  { id: 'tht-c', subject: 'cs', exam: 'tht', name: 'Tin học trẻ · Bảng C (THPT)', contests: withDirect('tht-c', range(2015, 2026).flatMap((y) => ['Sơ khảo', 'Khu vực', 'Toàn quốc'].map((r) => C(`Tin học trẻ ${y} · Bảng C · ${r}`, y, vnoj(`Tin học trẻ ${y} C`), 'judge', r))), 'name') },
  { id: 'olp-sv', subject: 'cs', exam: 'olp-sv', name: 'Olympic Tin học Sinh viên (Không chuyên, Chuyên tin, Siêu cúp)', contests: withDirect('olp-sv', range(2008, 2026).flatMap((y) => ['Không chuyên', 'Chuyên tin', 'Siêu cúp'].map((k) => C(`OLP SV ${y} · ${k}`, y, vnoj(`Olympic sinh viên ${y}`), 'judge', k))), 'name') },
  { id: 'vnoi-cup', subject: 'cs', exam: 'vnoi-cup', name: 'VNOI Cup', contests: withDirect('vnoi-cup', range(2022, 2026).flatMap((y) => ['Vòng 1', 'Vòng 2', 'Vòng 3', 'Chung kết'].map((r) => C(`VNOI Cup ${y} · ${r}`, y, vnoj(`VNOI Cup ${y}`), 'judge'))), 'name') },
  { id: 'lqdoj-cup', subject: 'cs', exam: 'lqdoj-cup', name: 'LQDOJ Cup', contests: withDirect('lqdoj-cup', range(2022, 2026).flatMap((y) => range(1, 8).map((k) => C(`LQDOJ Cup ${y} · Vòng ${k}`, y, lqdoj(`LQDOJ Cup ${y}`), 'judge'))), 'name') },
  { id: 'sqrtoj-cup', subject: 'cs', exam: 'sqrtoj-cup', name: 'SQRTOJ Cup', contests: range(2023, 2026).flatMap((y) => range(1, 4).map((k) => C(`SQRTOJ Cup ${y} · Vòng ${k}`, y, gs(`SQRTOJ Cup ${y}`), 'search'))) },
  { id: 'young-ict', subject: 'cs', exam: 'young-ict', name: 'Young ICT Talent', contests: range(2021, 2026).flatMap((y) => ['Vòng loại', 'Chung kết'].map((r) => C(`Young ICT ${y} · ${r}`, y, gs(`Young ICT Talent ${y} đề`), 'search'))) },
  { id: 'pvhoi', subject: 'cs', exam: 'pvhoi', name: 'PVHOI', contests: withDirect('pvhoi', range(2019, 2026).flatMap((y) => days('PVHOI', y, vnoj(`PVHOI ${y}`), 'judge')), 'name') },
  { id: 'seatst', subject: 'cs', exam: 'seatst', name: 'SEATST', contests: range(2023, 2026).flatMap((y) => days('SEATST', y, gs(`SEATST ${y} problems`), 'search')) },
  { id: 'goi', subject: 'cs', exam: 'goi', name: 'GOI', contests: range(2022, 2026).flatMap((y) => days('GOI', y, gs(`GOI ${y} olympiad informatics problems`), 'search')) },
  { id: 'trai-he-bac', subject: 'cs', exam: 'trai-he-cs', name: 'Trại hè Hùng Vương / Miền Bắc', contests: range(2015, 2026).flatMap((y) => [10, 11].map((g) => C(`Trại hè Miền Bắc ${y} · Khối ${g}`, y, gs(`đề trại hè Hùng Vương Tin học ${y}`), 'search'))) },
  { id: 'trai-he-nam', subject: 'cs', exam: 'trai-he-cs', name: 'Trại hè Phương Nam', contests: range(2015, 2026).flatMap((y) => [10, 11].map((g) => C(`Trại hè Phương Nam ${y} · Khối ${g}`, y, gs(`đề trại hè Phương Nam Tin học ${y}`), 'search'))) },
];

/* ---------------- Toán ---------------- */
const MATH: ContestCollection[] = [
  { id: 'imo', subject: 'math', exam: 'imo', name: 'IMO', contests: range(1959, 2026).filter((y) => y !== 1980).flatMap((y) => days('IMO', y, `https://www.imo-official.org/problems/${y}/`, 'official')) },
  { id: 'vmo', subject: 'math', exam: 'vmo', name: 'VMO (HSG Quốc gia)', contests: range(1990, 2026).flatMap((y) => days('VMO', y, aops(`Vietnam National Olympiad ${y}`), 'search')) },
  { id: 'vtst', subject: 'math', exam: 'vtst', name: 'Chọn đội tuyển IMO (VTST)', contests: range(1990, 2026).flatMap((y) => days('VTST', y, aops(`Vietnam TST ${y}`), 'search')) },
  { id: 'apmo', subject: 'math', exam: 'apmo', name: 'APMO', contests: range(1989, 2026).map((y) => C(`APMO ${y}`, y, aops(`APMO ${y}`), 'search')) },
  { id: 'usamo', subject: 'math', exam: 'usamo', name: 'USAMO', contests: range(1972, 2026).flatMap((y) => (y >= 2002 ? days('USAMO', y, `https://artofproblemsolving.com/wiki/index.php/${y}_USAMO_Problems`, 'official') : [C(`USAMO ${y}`, y, `https://artofproblemsolving.com/wiki/index.php/${y}_USAMO_Problems`, 'official')])) },
  { id: 'aime', subject: 'math', exam: 'amc-aime', name: 'AIME', contests: range(2000, 2026).flatMap((y) => ['I', 'II'].map((k) => C(`AIME ${y} ${k}`, y, `https://artofproblemsolving.com/wiki/index.php/${y}_AIME_${k}_Problems`, 'official'))) },
  { id: 'amc12', subject: 'math', exam: 'amc-aime', name: 'AMC 10 / AMC 12', contests: range(2002, 2025).flatMap((y) => ['10A', '10B', '12A', '12B'].map((k) => C(`AMC ${k} ${y}`, y, `https://artofproblemsolving.com/wiki/index.php/${y}_AMC_${k.slice(0, 2)}${k.slice(2)}_Problems`, 'official'))) },
  { id: 'egmo', subject: 'math', exam: 'egmo', name: 'EGMO', contests: range(2012, 2026).flatMap((y) => days('EGMO', y, `https://www.egmo.org/egmos/egmo${y - 2011}/`, 'official')) },
  { id: 'balkan', subject: 'math', exam: 'balkan', name: 'Balkan MO', contests: range(1984, 2026).map((y) => C(`Balkan MO ${y}`, y, aops(`Balkan MO ${y}`), 'search')) },
  { id: 'putnam', subject: 'math', exam: 'putnam', name: 'Putnam', contests: range(1985, 2025).map((y) => C(`Putnam ${y}`, y, `https://kskedlaya.org/putnam-archive/${y}.pdf`, 'official')) },
  { id: 'olp-toan-sv', subject: 'math', exam: 'olp-toan-sv', name: 'Olympic Toán Sinh viên', contests: range(2005, 2026).flatMap((y) => ['Đại số', 'Giải tích'].map((k) => C(`OLP Toán SV ${y} · ${k}`, y, gs(`đề thi Olympic Toán sinh viên ${y} ${k}`), 'search'))) },
  { id: 'hsg12-math', subject: 'math', exam: 'hsg-tinh-math', name: 'Học sinh giỏi Toán 12 (cấp tỉnh)', contests: provincial('math', 12, range(2018, 2026)) },
  { id: 'hsg11-math', subject: 'math', exam: 'hsg-tinh-math', name: 'Học sinh giỏi Toán 11', contests: provincial('math', 11, range(2020, 2026), PROVINCES.slice(0, 16)) },
  { id: 'hsg10-math', subject: 'math', exam: 'hsg-tinh-math', name: 'Học sinh giỏi Toán 10', contests: provincial('math', 10, range(2020, 2026), PROVINCES.slice(0, 16)) },
  { id: 'hsg9-math', subject: 'math', exam: 'hsg-tinh-math', name: 'Học sinh giỏi Toán 9', contests: provincial('math', 9, range(2016, 2026)) },
  { id: 'ts10-math', subject: 'math', exam: 'vao10-math', name: 'TS10 chuyên Toán', contests: ts10('math', range(2015, 2026)) },
  { id: 'olp-304-math', subject: 'math', exam: 'olympic-304', name: 'Olympic 30/4', contests: gradeRounds('Olympic 30/4', 'math', range(2010, 2026), [10, 11]) },
  { id: 'dhbb-math', subject: 'math', exam: 'duyen-hai', name: 'Duyên hải và Đồng bằng Bắc Bộ', contests: gradeRounds('Duyên hải Bắc Bộ', 'math', range(2010, 2026), [10, 11]) },
  { id: 'homc', subject: 'math', exam: 'homc', name: 'HOMC (Hà Nội Open)', contests: range(2004, 2026).flatMap((y) => ['Junior', 'Senior'].map((k) => C(`HOMC ${y} · ${k}`, y, gs(`HOMC ${y} ${k} problems`), 'search'))) },
  { id: 'thpt-math', subject: 'math', exam: 'thpt-math', name: 'Tốt nghiệp THPT Toán', contests: range(2017, 2026).flatMap((y) => range(101, 124).filter((_, i) => i % 6 === 0).map((m) => C(`THPT QG Toán ${y} · Mã đề ${m}`, y, gs(`đề thi tốt nghiệp THPT ${y} môn Toán mã đề ${m}`), 'search'))) },
];

/* ---------------- Vật lý ---------------- */
const PHYS: ContestCollection[] = [
  { id: 'ipho', subject: 'physics', exam: 'ipho', name: 'IPhO', contests: range(1967, 2026).filter((y) => ![1973, 1978, 1980].includes(y)).flatMap((y) => ['Lý thuyết', 'Thực hành'].map((k) => C(`IPhO ${y} · ${k}`, y, gs(`IPhO ${y} ${k === 'Lý thuyết' ? 'theory' : 'experimental'} problems pdf`), 'search'))) },
  { id: 'apho', subject: 'physics', exam: 'apho', name: 'APhO', contests: range(2000, 2026).flatMap((y) => ['Lý thuyết', 'Thực hành'].map((k) => C(`APhO ${y} · ${k}`, y, gs(`APhO ${y} ${k === 'Lý thuyết' ? 'theory' : 'experimental'} problems`), 'search'))) },
  { id: 'eupho', subject: 'physics', exam: 'eupho', name: 'EuPhO', contests: range(2017, 2026).flatMap((y) => ['Lý thuyết', 'Thực hành'].map((k) => C(`EuPhO ${y} · ${k}`, y, 'https://eupho.ee/problems/', 'official'))) },
  { id: 'vpho', subject: 'physics', exam: 'vpho', name: 'HSG Quốc gia Vật lý', contests: range(2005, 2026).flatMap((y) => days('HSG QG Lý', y, gs(`đề thi học sinh giỏi quốc gia Vật lý ${y}`), 'search')) },
  { id: 'tst-phys', subject: 'physics', name: 'Chọn đội tuyển IPhO / APhO', contests: range(2008, 2026).flatMap((y) => days('TST Vật lý', y, gs(`đề chọn đội tuyển Olympic Vật lý quốc tế ${y}`), 'search')) },
  { id: 'hsg12-phys', subject: 'physics', exam: 'hsg-tinh-phys', name: 'Học sinh giỏi Vật lý 12', contests: provincial('physics', 12, range(2018, 2026)) },
  { id: 'hsg11-phys', subject: 'physics', exam: 'hsg-tinh-phys', name: 'Học sinh giỏi Vật lý 11', contests: provincial('physics', 11, range(2020, 2026), PROVINCES.slice(0, 14)) },
  { id: 'hsg10-phys', subject: 'physics', exam: 'hsg-tinh-phys', name: 'Học sinh giỏi Vật lý 10', contests: provincial('physics', 10, range(2020, 2026), PROVINCES.slice(0, 14)) },
  { id: 'hsg9-phys', subject: 'physics', exam: 'hsg-tinh-phys', name: 'Học sinh giỏi Vật lý 9', contests: provincial('physics', 9, range(2017, 2026)) },
  { id: 'ts10-phys', subject: 'physics', name: 'TS10 chuyên Lý', contests: ts10('physics', range(2016, 2026)) },
  { id: 'olp-304-phys', subject: 'physics', name: 'Olympic 30/4', contests: gradeRounds('Olympic 30/4', 'physics', range(2010, 2026), [10, 11]) },
  { id: 'dhbb-phys', subject: 'physics', name: 'Duyên hải và Đồng bằng Bắc Bộ', contests: gradeRounds('Duyên hải Bắc Bộ', 'physics', range(2010, 2026), [10, 11]) },
  { id: 'olp-ly-sv', subject: 'physics', exam: 'olp-ly-sv', name: 'Olympic Vật lý Sinh viên', contests: range(2008, 2026).map((y) => C(`OLP Vật lý SV ${y}`, y, gs(`đề thi Olympic Vật lý sinh viên toàn quốc ${y}`), 'search')) },
  { id: 'thpt-phys', subject: 'physics', exam: 'thpt-phys', name: 'Tốt nghiệp THPT Vật lý', contests: range(2017, 2026).flatMap((y) => range(201, 224).filter((_, i) => i % 6 === 0).map((m) => C(`THPT QG Lý ${y} · Mã đề ${m}`, y, gs(`đề thi tốt nghiệp THPT ${y} môn Vật lý mã đề ${m}`), 'search'))) },
];

/* ---------------- Hóa học ---------------- */
const CHEM: ContestCollection[] = [
  { id: 'icho', subject: 'chemistry', exam: 'icho', name: 'IChO', contests: range(1968, 2026).filter((y) => y !== 1971).flatMap((y) => ['Lý thuyết', 'Thực hành', ...(y >= 1990 ? ['Bài chuẩn bị'] : [])].map((k) => C(`IChO ${y} · ${k}`, y, gs(`IChO ${y} ${k === 'Lý thuyết' ? 'theoretical' : k === 'Thực hành' ? 'practical' : 'preparatory'} problems pdf`), 'search'))) },
  { id: 'mendeleev', subject: 'chemistry', exam: 'mendeleev', name: 'Mendeleev', contests: range(2000, 2026).map((y) => C(`Mendeleev ${y}`, y, gs(`International Mendeleev Chemistry Olympiad ${y} problems`), 'search')) },
  { id: 'vcho', subject: 'chemistry', exam: 'vcho', name: 'HSG Quốc gia Hóa học', contests: range(2005, 2026).flatMap((y) => days('HSG QG Hóa', y, gs(`đề thi học sinh giỏi quốc gia Hóa học ${y}`), 'search')) },
  { id: 'tst-chem', subject: 'chemistry', name: 'Chọn đội tuyển IChO', contests: range(2008, 2026).flatMap((y) => days('TST Hóa', y, gs(`đề chọn đội tuyển Olympic Hóa học quốc tế ${y}`), 'search')) },
  { id: 'hsg12-chem', subject: 'chemistry', exam: 'hsg-tinh-chem', name: 'Học sinh giỏi Hóa 12', contests: provincial('chemistry', 12, range(2018, 2026)) },
  { id: 'hsg11-chem', subject: 'chemistry', exam: 'hsg-tinh-chem', name: 'Học sinh giỏi Hóa 11', contests: provincial('chemistry', 11, range(2020, 2026), PROVINCES.slice(0, 14)) },
  { id: 'hsg10-chem', subject: 'chemistry', exam: 'hsg-tinh-chem', name: 'Học sinh giỏi Hóa 10', contests: provincial('chemistry', 10, range(2020, 2026), PROVINCES.slice(0, 14)) },
  { id: 'hsg9-chem', subject: 'chemistry', exam: 'hsg-tinh-chem', name: 'Học sinh giỏi Hóa 9', contests: provincial('chemistry', 9, range(2017, 2026)) },
  { id: 'ts10-chem', subject: 'chemistry', name: 'TS10 chuyên Hóa', contests: ts10('chemistry', range(2016, 2026)) },
  { id: 'olp-304-chem', subject: 'chemistry', name: 'Olympic 30/4', contests: gradeRounds('Olympic 30/4', 'chemistry', range(2010, 2026), [10, 11]) },
  { id: 'dhbb-chem', subject: 'chemistry', name: 'Duyên hải và Đồng bằng Bắc Bộ', contests: gradeRounds('Duyên hải Bắc Bộ', 'chemistry', range(2010, 2026), [10, 11]) },
  { id: 'olp-hoa-sv', subject: 'chemistry', exam: 'olp-hoa-sv', name: 'Olympic Hóa học Sinh viên', contests: range(2008, 2026).map((y) => C(`OLP Hóa SV ${y}`, y, gs(`đề thi Olympic Hóa học sinh viên ${y}`), 'search')) },
  { id: 'thpt-chem', subject: 'chemistry', exam: 'thpt-chem', name: 'Tốt nghiệp THPT Hóa học', contests: range(2017, 2026).flatMap((y) => range(201, 224).filter((_, i) => i % 6 === 0).map((m) => C(`THPT QG Hóa ${y} · Mã đề ${m}`, y, gs(`đề thi tốt nghiệp THPT ${y} môn Hóa học mã đề ${m}`), 'search'))) },
];

export const CONTEST_COLLECTIONS: ContestCollection[] = [...CS, ...MATH, ...PHYS, ...CHEM]
  .map((c) => ({ ...c, contests: [...c.contests].sort((a, b) => b.year - a.year) }))
  .sort((a, b) => a.name.localeCompare(b.name, 'vi'));

export function yearSpan(c: ContestCollection): string {
  const ys = c.contests.map((x) => x.year);
  const lo = Math.min(...ys), hi = Math.max(...ys);
  return lo === hi ? String(lo) : `${lo}–${hi}`;
}

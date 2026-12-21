/**
 * Year-by-year catalogue of real papers for the exam library, grouped by round or region.
 * Every link opens the official archive (or the VNOJ problem search) for that year.
 */
export interface YearLink { label: string; url: string }
export interface YearGroup { name: { vi: string; en: string }; links: YearLink[] }

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const vnoj = (q: string) => `https://oj.vnoi.info/problems/?search=${encodeURIComponent(q)}`;
const gsearch = (q: string) => `https://www.google.com/search?q=${encodeURIComponent(q)}`;
const yy = (y: number) => String(y % 100).padStart(2, '0');

/** USACO seasons: December, January, February (until 2024) and US Open. */
function usacoSeason(start: number): YearLink[] {
  const months: Array<[string, number]> = [['dec', start], ['jan', start + 1], ['feb', start + 1], ['open', start + 1]];
  return months
    .filter(([m, y]) => !(m === 'feb' && y >= 2025))
    .map(([m, y]) => ({ label: `${m === 'open' ? 'US Open' : m[0].toUpperCase() + m.slice(1)} ${y}`, url: `https://usaco.org/index.php?page=${m}${yy(y)}results` }));
}

export const EXAM_YEARS: Record<string, YearGroup[]> = {
  icpc: [
    {
      name: { vi: 'World Finals (chung kết thế giới)', en: 'World Finals' },
      links: [
        ...range(2021, 2025).reverse().map((y) => ({ label: `WF ${y}`, url: `https://worldfinals.icpc.global/problems/${y}/finals` })),
        { label: 'WF 1977–2020', url: 'https://icpc.global/worldfinals/problems' },
      ],
    },
    {
      name: { vi: 'Việt Nam: Quốc gia, miền và Regional (Hà Nội, TP.HCM, Huế)', en: 'Vietnam: National, local and Regional' },
      links: [
        ...range(2018, 2025).reverse().map((y) => ({ label: `ICPC VN ${y}`, url: vnoj(`ICPC ${y}`) })),
        { label: 'National 2019 (Kattis)', url: 'https://open.kattis.com/contests/vietnam-national19open/problems' },
      ],
    },
    {
      name: { vi: 'Châu Á – Thái Bình Dương (Jakarta, Seoul, Yokohama, Taipei, Manila…)', en: 'Asia Pacific regionals' },
      links: [
        { label: 'Yokohama 2023', url: 'https://codeforces.com/gym/104832' },
        ...range(2018, 2025).reverse().map((y) => ({ label: `Asia ${y}`, url: gsearch(`site:codeforces.com/gym ICPC Asia Regional ${y}`) })),
      ],
    },
    {
      name: { vi: 'Châu Âu, Bắc Mỹ và các khu vực khác', en: 'Europe, North America and other regions' },
      links: range(2018, 2025).reverse().map((y) => ({ label: `Regional ${y}`, url: gsearch(`site:codeforces.com/gym ${y} ICPC Regional Contest`) })),
    },
  ],
  voi: [
    { name: { vi: 'VOI theo năm (trên VNOJ)', en: 'VOI by year (on VNOJ)' }, links: range(2008, 2025).reverse().map((y) => ({ label: `VOI ${y}`, url: vnoj(`VOI ${yy(y)}`) })) },
  ],
  ioi: [
    { name: { vi: 'Đề IOI từng năm', en: 'IOI tasks by year' }, links: range(1989, 2025).reverse().map((y) => ({ label: `IOI ${y}`, url: `https://stats.ioinformatics.org/tasks/${y}/` })) },
  ],
  joi: [
    { name: { vi: 'Vòng chung kết (本選, Final)', en: 'Final round' }, links: range(2019, 2025).reverse().map((y) => ({ label: `Final ${y}`, url: `https://contests.ioi-jp.org/joi-ho-${y}/index-en.html` })) },
    {
      name: { vi: 'Trại xuân (Spring Camp) và JOI Open', en: 'Spring Camp and JOI Open' },
      links: [
        { label: 'Spring Camp 2025', url: 'https://atcoder.jp/contests/joisp2025' },
        { label: 'Spring Camp 2024', url: 'https://atcoder.jp/contests/joisp2024' },
        { label: 'Spring Camp 2022', url: 'https://contests.ioi-jp.org/joi-sp-2022/index-en.html' },
        { label: 'Spring Camp 2021', url: 'https://contests.ioi-jp.org/joi-sp-2021/index-en.html' },
        { label: 'Open 2024', url: 'https://atcoder.jp/contests/joiopen2024' },
        { label: 'Open 2023', url: 'https://atcoder.jp/contests/joiopen2023' },
        { label: 'Open 2021', url: 'https://atcoder.jp/contests/joiopen2021' },
      ],
    },
  ],
  usaco: range(2015, 2024).reverse().map((y) => ({ name: { vi: `Mùa ${y}–${y + 1}`, en: `${y}–${y + 1} season` }, links: usacoSeason(y) })),
  'olp-sv': [
    { name: { vi: 'Olympic Tin học Sinh viên (trên VNOJ)', en: 'Student olympiad (on VNOJ)' }, links: range(2019, 2025).reverse().map((y) => ({ label: `OLP SV ${y}`, url: vnoj(`Olympic Sinh Viên ${y}`) })) },
  ],
  'olp-dhbb-cs': [
    { name: { vi: 'Duyên hải Bắc Bộ (trên VNOJ)', en: 'Northern Coastal olympiad (on VNOJ)' }, links: range(2019, 2025).reverse().map((y) => ({ label: `Duyên hải ${y}`, url: vnoj(`Duyên Hải ${y}`) })) },
  ],
  'vnoi-cup': [
    { name: { vi: 'VNOI Cup', en: 'VNOI Cup' }, links: [{ label: 'Chung kết 2023 (đề PDF)', url: 'https://vnoi-admin.github.io/vnoi-cup/2023/final/statements-en.pdf' }, { label: 'Các kỳ trên VNOJ', url: 'https://oj.vnoi.info/contests/' }] },
  ],
  vmo: [
    {
      name: { vi: 'Đề VMO (bản tiếng Anh trên AoPS và Kalva)', en: 'VMO papers (AoPS and Kalva)' },
      links: [
        { label: 'VMO 2021', url: 'https://artofproblemsolving.com/downloads/printable_post_collections/1676123.pdf' },
        { label: 'VMO 2020', url: 'https://artofproblemsolving.com/downloads/printable_post_collections/1036575.pdf' },
        { label: 'VMO 2019', url: 'https://artofproblemsolving.com/downloads/printable_post_collections/861220.pdf' },
        { label: 'VMO 1962–2008', url: 'https://prase.cz/kalva/vietnam.html' },
      ],
    },
  ],
  imo: [
    { name: { vi: 'Đề IMO từng năm', en: 'IMO papers by year' }, links: range(1959, 2025).reverse().filter((y) => y !== 1980).map((y) => ({ label: `IMO ${y}`, url: `https://www.imo-official.org/year_info.aspx?year=${y}` })) },
  ],
};

/**
 * Exam library: well-known competitions and exams for each subject, with links to the
 * official archive (or the most complete public archive). Principia does not copy the
 * exam texts; students open the original and can practise with original AI-made mock tests.
 */
export type ExamSubject = 'math' | 'physics' | 'chemistry' | 'cs';
export type ExamScope = 'school' | 'national' | 'regional' | 'international' | 'online';

export interface ExamEntry {
  id: string;
  subject: ExamSubject;
  scope: ExamScope;
  name: { vi: string; en: string };
  desc: { vi: string; en: string };
  format: { vi: string; en: string };
  since?: number;
  url?: string;
  /** Tags used for the "practice this style" mock test. */
  level: 'basic' | 'advanced';
}

const AOPS = 'https://artofproblemsolving.com/community/c13_contest_collections';
const PHO = 'https://physics.bgu.ac.il/~katsye/links2ipho/';
const CHEM = 'https://chem.hbcse.tifr.res.in/resources/past-icho-resources/';

export const EXAM_LIBRARY: ExamEntry[] = [
  /* ------------------------------- Toán ------------------------------- */
  { id: 'thpt-math', subject: 'math', scope: 'school', level: 'basic', name: { vi: 'Thi tốt nghiệp THPT môn Toán', en: 'Vietnam high-school graduation exam (Math)' },
    desc: { vi: 'Đề thi quốc gia lớp 12 theo chương trình GDPT 2018: hàm số, mũ – logarit, tích phân, hình học không gian, xác suất.', en: 'National grade-12 exam (2018 curriculum): functions, exponentials, integrals, solid geometry, probability.' },
    format: { vi: '90 phút, trắc nghiệm nhiều lựa chọn, đúng/sai và trả lời ngắn', en: '90 min, multiple choice, true/false and short answer' } },
  { id: 'vao10-math', subject: 'math', scope: 'school', level: 'basic', name: { vi: 'Thi vào lớp 10 và lớp 10 chuyên Toán', en: 'Grade-10 entrance and gifted-school entrance (Math)' },
    desc: { vi: 'Đề của từng tỉnh và các trường chuyên: biến đổi đại số, phương trình, hệ phương trình, hình học phẳng, bất đẳng thức.', en: 'Provincial and gifted-school papers: algebra, equations, plane geometry, inequalities.' },
    format: { vi: '120–150 phút, tự luận', en: '120–150 min, written' } },
  { id: 'hsg-tinh-math', subject: 'math', scope: 'school', level: 'advanced', name: { vi: 'Học sinh giỏi cấp tỉnh môn Toán', en: 'Provincial gifted-student contest (Math)' },
    desc: { vi: 'Vòng chọn đội tuyển tỉnh: đại số, số học, tổ hợp, hình học phẳng ở mức THCS và THPT.', en: 'Provincial team selection: algebra, number theory, combinatorics, geometry.' },
    format: { vi: '180 phút, 5–6 bài tự luận', en: '180 min, 5–6 problems' } },
  { id: 'olympic-304', subject: 'math', scope: 'regional', level: 'advanced', name: { vi: 'Olympic truyền thống 30/4', en: 'April 30th Traditional Olympiad' },
    desc: { vi: 'Kỳ thi cho các trường chuyên phía Nam, lớp 10 và 11, độ khó gần VMO.', en: 'Contest for southern gifted schools, grades 10–11, close to national level.' },
    format: { vi: '180 phút, 6 bài', en: '180 min, 6 problems' } },
  { id: 'duyen-hai', subject: 'math', scope: 'regional', level: 'advanced', name: { vi: 'Trại hè Hùng Vương và Duyên hải Bắc Bộ', en: 'Hung Vuong Summer Camp and Northern Coastal Olympiad' },
    desc: { vi: 'Các kỳ thi khu vực phía Bắc cho học sinh chuyên lớp 10, 11.', en: 'Northern regional olympiads for gifted grade 10–11 students.' },
    format: { vi: '180 phút, 5 bài', en: '180 min, 5 problems' } },
  { id: 'vmo', subject: 'math', scope: 'national', level: 'advanced', since: 1962, url: AOPS, name: { vi: 'Học sinh giỏi Quốc gia (VMO)', en: 'Vietnam Mathematical Olympiad (VMO)' },
    desc: { vi: 'Kỳ thi chọn học sinh giỏi quốc gia môn Toán, hai ngày thi. Lưu trữ đầy đủ trên AoPS (mục Vietnam).', en: 'National olympiad over two days. Full archive on AoPS (Vietnam section).' },
    format: { vi: '2 ngày × 180 phút, 7 bài', en: '2 days × 180 min, 7 problems' } },
  { id: 'vtst', subject: 'math', scope: 'national', level: 'advanced', url: AOPS, name: { vi: 'Chọn đội tuyển IMO Việt Nam (VTST)', en: 'Vietnam IMO Team Selection Test' },
    desc: { vi: 'Vòng chọn 6 thành viên dự IMO, độ khó tương đương IMO.', en: 'Selects the 6 IMO team members; IMO difficulty.' },
    format: { vi: '2 ngày × 270 phút, 6 bài', en: '2 days × 270 min, 6 problems' } },
  { id: 'imo', subject: 'math', scope: 'international', level: 'advanced', since: 1959, url: 'https://www.imo-official.org/problems.aspx', name: { vi: 'Olympic Toán quốc tế (IMO)', en: 'International Mathematical Olympiad (IMO)' },
    desc: { vi: 'Kỳ thi Toán lâu đời và danh giá nhất cho học sinh phổ thông. Trang chính thức có đề của mọi năm.', en: 'The oldest and most prestigious math olympiad; the official site has every paper.' },
    format: { vi: '2 ngày × 4,5 giờ, 6 bài', en: '2 days × 4.5 h, 6 problems' } },
  { id: 'apmo', subject: 'math', scope: 'regional', level: 'advanced', since: 1989, url: AOPS, name: { vi: 'Olympic Toán châu Á – Thái Bình Dương (APMO)', en: 'Asian Pacific Mathematics Olympiad (APMO)' },
    desc: { vi: 'Thi tại từng nước, chấm chung. Việt Nam tham gia hằng năm.', en: 'Sat in each country and graded jointly; Vietnam takes part every year.' },
    format: { vi: '4 giờ, 5 bài', en: '4 h, 5 problems' } },
  { id: 'amc-aime', subject: 'math', scope: 'international', level: 'basic', url: 'https://artofproblemsolving.com/wiki/index.php/AMC_Problems_and_Solutions', name: { vi: 'AMC 8/10/12 và AIME (Mỹ)', en: 'AMC 8/10/12 and AIME (USA)' },
    desc: { vi: 'Đề trắc nghiệm rất hay để luyện tư duy, có lời giải trên AoPS Wiki.', en: 'Excellent multiple-choice papers with solutions on the AoPS Wiki.' },
    format: { vi: '40–75 phút, 25 câu trắc nghiệm; AIME 3 giờ, 15 câu', en: '40–75 min, 25 MCQ; AIME 3 h, 15 questions' } },
  { id: 'putnam', subject: 'math', scope: 'international', level: 'advanced', url: 'https://kskedlaya.org/putnam-archive/', name: { vi: 'William Lowell Putnam (đại học)', en: 'William Lowell Putnam Competition' },
    desc: { vi: 'Kỳ thi Toán đại học Bắc Mỹ, lưu trữ đề và lời giải từ 1985.', en: 'North American undergraduate contest; archive with solutions since 1985.' },
    format: { vi: '2 buổi × 3 giờ, 12 bài', en: '2 sessions × 3 h, 12 problems' } },

  /* ------------------------------- Vật lý ------------------------------- */
  { id: 'thpt-phys', subject: 'physics', scope: 'school', level: 'basic', name: { vi: 'Thi tốt nghiệp THPT môn Vật lý', en: 'High-school graduation exam (Physics)' },
    desc: { vi: 'Vật lý nhiệt, khí lí tưởng, từ trường, vật lý hạt nhân theo chương trình 2018.', en: 'Thermal physics, ideal gas, magnetism, nuclear physics (2018 curriculum).' },
    format: { vi: '50 phút, trắc nghiệm nhiều dạng', en: '50 min, mixed multiple choice' } },
  { id: 'hsg-tinh-phys', subject: 'physics', scope: 'school', level: 'advanced', name: { vi: 'Học sinh giỏi cấp tỉnh môn Vật lý', en: 'Provincial gifted-student contest (Physics)' },
    desc: { vi: 'Cơ học, nhiệt học, điện học, quang học ở mức nâng cao.', en: 'Advanced mechanics, heat, electricity and optics.' },
    format: { vi: '180 phút, 5–6 bài tự luận', en: '180 min, 5–6 problems' } },
  { id: 'vpho', subject: 'physics', scope: 'national', level: 'advanced', name: { vi: 'Học sinh giỏi Quốc gia môn Vật lý', en: 'Vietnam National Physics Olympiad' },
    desc: { vi: 'Hai ngày thi lý thuyết và một phần thực hành (phương án thí nghiệm).', en: 'Two days of theory plus an experimental-design task.' },
    format: { vi: '2 ngày × 180 phút', en: '2 days × 180 min' } },
  { id: 'apho', subject: 'physics', scope: 'regional', level: 'advanced', since: 2000, url: PHO, name: { vi: 'Olympic Vật lý châu Á (APhO)', en: 'Asian Physics Olympiad (APhO)' },
    desc: { vi: 'Đề lý thuyết và thực nghiệm khó, thường dài hơn IPhO. Bộ sưu tập liên kết đề các năm ở trang lưu trữ.', en: 'Long, hard theory and experiment papers; the archive links every year.' },
    format: { vi: '5 giờ lý thuyết + 5 giờ thực hành', en: '5 h theory + 5 h experiment' } },
  { id: 'ipho', subject: 'physics', scope: 'international', level: 'advanced', since: 1967, url: PHO, name: { vi: 'Olympic Vật lý quốc tế (IPhO)', en: 'International Physics Olympiad (IPhO)' },
    desc: { vi: 'Ba bài lý thuyết lớn và hai bài thực hành mỗi năm.', en: 'Three long theory problems and two experiments each year.' },
    format: { vi: '5 giờ lý thuyết + 5 giờ thực hành', en: '5 h theory + 5 h experiment' } },
  { id: 'pho-archive', subject: 'physics', scope: 'international', level: 'advanced', url: 'https://olympiads.win.tue.nl/ipho/index-cave.html', name: { vi: 'Kho đề Olympic Vật lý (TU Eindhoven)', en: 'Physics olympiad archive (TU Eindhoven)' },
    desc: { vi: 'Lưu trữ lâu năm đề IPhO và nhiều kỳ thi quốc gia.', en: 'Long-running archive of IPhO and national olympiads.' },
    format: { vi: 'Đề và lời giải PDF', en: 'Papers and solutions (PDF)' } },

  /* ------------------------------- Hóa học ------------------------------- */
  { id: 'thpt-chem', subject: 'chemistry', scope: 'school', level: 'basic', name: { vi: 'Thi tốt nghiệp THPT môn Hóa học', en: 'High-school graduation exam (Chemistry)' },
    desc: { vi: 'Hóa hữu cơ, kim loại, điện hóa, cân bằng theo chương trình 2018.', en: 'Organic chemistry, metals, electrochemistry, equilibrium (2018 curriculum).' },
    format: { vi: '50 phút, trắc nghiệm nhiều dạng', en: '50 min, mixed multiple choice' } },
  { id: 'hsg-tinh-chem', subject: 'chemistry', scope: 'school', level: 'advanced', name: { vi: 'Học sinh giỏi cấp tỉnh môn Hóa học', en: 'Provincial gifted-student contest (Chemistry)' },
    desc: { vi: 'Cấu tạo nguyên tử, nhiệt động, động học, cân bằng dung dịch, hữu cơ.', en: 'Atomic structure, thermodynamics, kinetics, solution equilibria, organic.' },
    format: { vi: '180 phút, tự luận', en: '180 min, written' } },
  { id: 'vcho', subject: 'chemistry', scope: 'national', level: 'advanced', name: { vi: 'Học sinh giỏi Quốc gia môn Hóa học', en: 'Vietnam National Chemistry Olympiad' },
    desc: { vi: 'Hai ngày lý thuyết (vô cơ – hóa lý, hữu cơ) và thi thực hành ở vòng chọn đội tuyển.', en: 'Two theory days (inorganic/physical, organic); practical at team selection.' },
    format: { vi: '2 ngày × 180 phút', en: '2 days × 180 min' } },
  { id: 'icho', subject: 'chemistry', scope: 'international', level: 'advanced', since: 1968, url: CHEM, name: { vi: 'Olympic Hóa học quốc tế (IChO)', en: 'International Chemistry Olympiad (IChO)' },
    desc: { vi: 'Đề chính thức, bài chuẩn bị (preparatory problems) và lời giải các năm.', en: 'Official papers, preparatory problems and solutions from past years.' },
    format: { vi: '5 giờ lý thuyết + 5 giờ thực hành', en: '5 h theory + 5 h practical' } },
  { id: 'icho-archive', subject: 'chemistry', scope: 'international', level: 'advanced', url: 'https://olympiads.win.tue.nl/icho/index-cave.html', name: { vi: 'Kho đề Olympic Hóa học (TU Eindhoven)', en: 'Chemistry olympiad archive (TU Eindhoven)' },
    desc: { vi: 'Lưu trữ đề IChO nhiều năm.', en: 'Multi-year archive of IChO papers.' },
    format: { vi: 'Đề và lời giải PDF', en: 'Papers and solutions (PDF)' } },

  /* ------------------------------- Tin học ------------------------------- */
  { id: 'voi', subject: 'cs', scope: 'national', level: 'advanced', url: 'https://oj.vnoi.info/problems/', name: { vi: 'Học sinh giỏi Quốc gia môn Tin (VOI)', en: 'Vietnam Olympiad in Informatics (VOI)' },
    desc: { vi: 'Đề VOI các năm có trên VNOI Online Judge (tìm “VOI”).', en: 'Past VOI tasks are on VNOI Online Judge (search “VOI”).' },
    format: { vi: '2 ngày × 180 phút, 3 bài mỗi ngày', en: '2 days × 180 min, 3 tasks a day' } },
  { id: 'lqdoj', subject: 'cs', scope: 'online', level: 'basic', url: 'https://lqdoj.edu.vn/problems/', name: { vi: 'LQDOJ (Lê Quý Đôn Online Judge)', en: 'LQDOJ (Le Quy Don Online Judge)' },
    desc: { vi: 'Rất nhiều đề HSG tỉnh, thi vào 10 chuyên Tin, chấm tự động.', en: 'Many provincial and gifted-entrance tasks with an online judge.' },
    format: { vi: 'Bài lẻ và contest', en: 'Single tasks and contests' } },
  { id: 'ioi', subject: 'cs', scope: 'international', level: 'advanced', since: 1989, url: 'https://ioinformatics.org/', name: { vi: 'Olympic Tin học quốc tế (IOI)', en: 'International Olympiad in Informatics (IOI)' },
    desc: { vi: 'Kỳ thi Tin học phổ thông lớn nhất thế giới. Đề và test chính thức trên trang IOI; có thể nộp thử trên oj.uz.', en: 'The top high-school informatics olympiad; official tasks and tests on the IOI site, judge on oj.uz.' },
    format: { vi: '2 ngày × 5 giờ, 3 bài mỗi ngày, chấm theo subtask', en: '2 days × 5 h, 3 tasks a day, subtask scoring' } },
  { id: 'apio', subject: 'cs', scope: 'regional', level: 'advanced', url: 'https://oj.uz/problems/source/', name: { vi: 'APIO (Châu Á – Thái Bình Dương)', en: 'Asia-Pacific Informatics Olympiad (APIO)' },
    desc: { vi: 'Đề APIO, BOI, CEOI, JOI… đều có thể nộp trên oj.uz.', en: 'APIO, BOI, CEOI, JOI and more can be submitted on oj.uz.' },
    format: { vi: '5 giờ, 3 bài', en: '5 h, 3 tasks' } },
  { id: 'icpc', subject: 'cs', scope: 'international', level: 'advanced', since: 1977, url: 'https://icpc.global/worldfinals/problems', name: { vi: 'ICPC (Olympic Tin học sinh viên)', en: 'ICPC (International Collegiate Programming Contest)' },
    desc: { vi: 'Thi đồng đội 3 người, 1 máy. Đề World Finals các năm trên trang ICPC.', en: 'Teams of three on one computer; World Finals problems on the ICPC site.' },
    format: { vi: '5 giờ, 10–13 bài, tính điểm kiểu ICPC', en: '5 h, 10–13 problems, ICPC scoring' } },
  { id: 'usaco', subject: 'cs', scope: 'online', level: 'basic', url: 'https://usaco.org/', name: { vi: 'USACO (Bronze → Platinum)', en: 'USACO (Bronze to Platinum)' },
    desc: { vi: 'Bốn hạng từ dễ đến rất khó, có lời giải chính thức. Lộ trình ôn tại usaco.guide.', en: 'Four divisions with official analyses; study path at usaco.guide.' },
    format: { vi: '4–5 giờ, 3 bài', en: '4–5 h, 3 problems' } },
  { id: 'codeforces', subject: 'cs', scope: 'online', level: 'basic', url: 'https://codeforces.com/problemset', name: { vi: 'Codeforces', en: 'Codeforces' },
    desc: { vi: 'Contest hằng tuần (Div. 1–4), hơn 9.000 bài có độ khó và tag.', en: 'Weekly rounds (Div. 1–4) and thousands of rated, tagged problems.' },
    format: { vi: '2–2,5 giờ, 5–8 bài', en: '2–2.5 h, 5–8 problems' } },
  { id: 'atcoder', subject: 'cs', scope: 'online', level: 'basic', url: 'https://atcoder.jp/contests/archive', name: { vi: 'AtCoder (ABC, ARC, AGC)', en: 'AtCoder (ABC, ARC, AGC)' },
    desc: { vi: 'Đề rất sạch, test mạnh. ABC hợp người mới, AGC dành cho cao thủ.', en: 'Clean statements and strong tests; ABC for beginners, AGC for experts.' },
    format: { vi: '100–180 phút', en: '100–180 min' } },
  { id: 'cses', subject: 'cs', scope: 'online', level: 'basic', url: 'https://cses.fi/problemset/', name: { vi: 'CSES Problem Set', en: 'CSES Problem Set' },
    desc: { vi: '400 bài kinh điển xếp theo chủ đề, rất hợp để luyện thuật toán có hệ thống.', en: '400 classic problems by topic; ideal for systematic practice.' },
    format: { vi: 'Bài lẻ', en: 'Single tasks' } },
  { id: 'leetcode', subject: 'cs', scope: 'online', level: 'basic', url: 'https://leetcode.com/problemset/', name: { vi: 'LeetCode', en: 'LeetCode' },
    desc: { vi: 'Bài phỏng vấn và contest hằng tuần, hợp để luyện cấu trúc dữ liệu cơ bản.', en: 'Interview-style problems and weekly contests.' },
    format: { vi: '90 phút, 4 bài', en: '90 min, 4 problems' } },
  { id: 'spoj', subject: 'cs', scope: 'online', level: 'advanced', url: 'https://www.spoj.com/problems/classical/', name: { vi: 'SPOJ', en: 'SPOJ' },
    desc: { vi: 'Kho bài cổ điển rất lớn, nhiều bài cấu trúc dữ liệu khó.', en: 'Huge classic archive with many hard data-structure problems.' },
    format: { vi: 'Bài lẻ', en: 'Single tasks' } },
];

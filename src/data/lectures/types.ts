export type LectureSubject = 'cs' | 'math' | 'physics' | 'chemistry' | 'ai';

export interface Lecture {
  id: string;
  subject: LectureSubject;
  /** Group id inside the subject, see LECTURE_GROUPS. */
  group: string;
  level: 1 | 2 | 3;
  title: { vi: string; en: string };
  summary: { vi: string; en: string };
  /**
   * Markdown-like body: "## " starts a section, "- " a bullet, "> " a highlighted
   * definition/theorem box, ```lang fences code. Math uses $...$ and $$...$$.
   */
  body: string;
  /** Code practice problem ids related to this lecture. */
  practice?: string[];
}

export const LECTURE_GROUPS: Record<LectureSubject, Array<{ id: string; vi: string; en: string; zh: string }>> = {
  cs: [
    { id: 'basics', vi: 'Nền tảng & STL', en: 'Foundations & STL', zh: '基础与 STL' },
    { id: 'techniques', vi: 'Kỹ thuật cài đặt', en: 'Implementation techniques', zh: '实现技巧' },
    { id: 'paradigms', vi: 'Chiến lược thuật toán', en: 'Algorithm paradigms', zh: '算法范式' },
    { id: 'structures', vi: 'Cây & đồ thị', en: 'Trees & graphs', zh: '树与图' },
    { id: 'ds', vi: 'Cấu trúc dữ liệu nâng cao', en: 'Advanced data structures', zh: '高级数据结构' },
    { id: 'graphs', vi: 'Đồ thị nâng cao', en: 'Advanced graphs', zh: '高级图论' },
    { id: 'strings', vi: 'Xử lý xâu', en: 'Strings', zh: '字符串' },
    { id: 'dp-adv', vi: 'Quy hoạch động nâng cao', en: 'Advanced dynamic programming', zh: '高级动态规划' },
    { id: 'math-cp', vi: 'Toán cho lập trình thi đấu', en: 'Math for competitive programming', zh: '竞赛数学' },
    { id: 'geometry', vi: 'Hình học tính toán', en: 'Computational geometry', zh: '计算几何' },
    { id: 'contest', vi: 'Thi đấu & tư duy', en: 'Contest skills & thinking', zh: '竞赛技巧与思维' },
  ],
  math: [
    { id: 'algebra', vi: 'Đại số', en: 'Algebra', zh: '代数' },
    { id: 'number', vi: 'Số học', en: 'Number theory', zh: '数论' },
    { id: 'geometry', vi: 'Hình học', en: 'Geometry', zh: '几何' },
    { id: 'analysis', vi: 'Giải tích', en: 'Analysis', zh: '分析' },
    { id: 'combinatorics', vi: 'Tổ hợp & xác suất', en: 'Combinatorics & probability', zh: '组合与概率' },
    { id: 'inequality', vi: 'Bất đẳng thức', en: 'Inequalities', zh: '不等式' },
    { id: 'sequence', vi: 'Dãy số & tổng', en: 'Sequences & sums', zh: '数列与求和' },
    { id: 'proof', vi: 'Phương pháp chứng minh & trò chơi', en: 'Proof methods & games', zh: '证明方法与博弈' },
  ],
  physics: [
    { id: 'classical', vi: 'Vật lý cổ điển', en: 'Classical physics', zh: '经典物理' },
    { id: 'theoretical', vi: 'Vật lý lý thuyết (trừu tượng)', en: 'Theoretical physics', zh: '理论物理' },
    { id: 'quantum', vi: 'Vật lý lượng tử', en: 'Quantum physics', zh: '量子物理' },
  ],
  chemistry: [
    { id: 'general', vi: 'Hóa đại cương', en: 'General chemistry', zh: '普通化学' },
    { id: 'physical', vi: 'Hóa lý', en: 'Physical chemistry', zh: '物理化学' },
    { id: 'organic', vi: 'Hóa hữu cơ', en: 'Organic chemistry', zh: '有机化学' },
  ],
  ai: [
    { id: 'foundations', vi: 'Nền tảng: Python & toán cho AI', en: 'Foundations: Python & math for AI', zh: '基础：Python 与 AI 数学' },
    { id: 'ml', vi: 'Học máy cổ điển', en: 'Classical machine learning', zh: '经典机器学习' },
    { id: 'dl', vi: 'Học sâu', en: 'Deep learning', zh: '深度学习' },
    { id: 'cv', vi: 'Thị giác máy tính', en: 'Computer vision', zh: '计算机视觉' },
    { id: 'nlp', vi: 'Xử lý ngôn ngữ & LLM', en: 'Language & LLMs', zh: '自然语言与大模型' },
    { id: 'olympiad', vi: 'Thi VOAI / IOAI & đạo đức AI', en: 'VOAI / IOAI & AI ethics', zh: 'IOAI 竞赛与 AI 伦理' },
  ],
};

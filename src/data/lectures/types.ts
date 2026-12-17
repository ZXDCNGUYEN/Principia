export type LectureSubject = 'cs' | 'math' | 'physics' | 'chemistry';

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
    { id: 'geometry', vi: 'Hình học tính toán', en: 'Computational geometry', zh: '计算几何' },
  ],
  math: [
    { id: 'algebra', vi: 'Đại số', en: 'Algebra', zh: '代数' },
    { id: 'number', vi: 'Số học', en: 'Number theory', zh: '数论' },
    { id: 'geometry', vi: 'Hình học', en: 'Geometry', zh: '几何' },
    { id: 'analysis', vi: 'Giải tích', en: 'Analysis', zh: '分析' },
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
};

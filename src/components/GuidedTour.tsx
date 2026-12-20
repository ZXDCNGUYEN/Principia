/**
 * Interactive first-visit tour: dims the page, highlights one part of the interface at a time
 * and explains it. Targets are found by their data-tour attribute; a step whose target is not
 * on screen (e.g. on a phone) is shown as a centred card instead.
 */
import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import type { PageKey } from '../navigation';
import { useI18n } from '../i18n/core';

interface Step { target?: string; page?: PageKey; vi: [string, string]; en: [string, string] }

const STEPS: Step[] = [
  { vi: ['Chào mừng đến Principia!', 'Chuyến tham quan này mất khoảng 1 phút và chỉ cho bạn các phần chính của web. Bấm “Tiếp” để bắt đầu, hoặc Esc để thoát.'], en: ['Welcome to Principia!', 'This one-minute tour shows the main parts of the site. Press “Next” to begin, or Esc to leave.'] },
  { target: 'nav', vi: ['Thanh menu', 'Mọi khu vực của web nằm ở đây. Rê chuột vào từng biểu tượng để xem tên. Trong “Giao diện” bạn chọn được menu ngang, menu dọc hoặc cả hai.'], en: ['Menu bar', 'Every area of the site lives here. Hover an icon to see its name. Under “Appearance” you can choose a top bar, a side bar or both.'] },
  { target: 'subjects', page: 'subjects', vi: ['Môn học', 'Chọn một trong 4 môn: Toán, Vật lý, Hóa học, Tin học. Mỗi môn có một hành trình học từ cơ bản đến chuyên.'], en: ['Subjects', 'Pick one of four subjects. Each has a learning journey from basics to olympiad level.'] },
  { target: 'journey', page: 'subjects', vi: ['Hành trình học', 'Bấm vào một môn để mở hành trình của môn đó. Mỗi vòng tròn là một bài. Đọc bài được cúp 1, đạt từ 80% trắc nghiệm được cúp 2 và mở bài tiếp theo, làm bài tập được cúp 3. Bài có ổ khoá sẽ mở khi bạn xong bài trước.'], en: ['Learning journey', 'Open a subject to see its journey. Each circle is a lesson. Reading earns trophy 1, 80%+ on the quiz earns trophy 2 and unlocks the next lesson, exercises earn trophy 3.'] },
  { target: 'group-learn', vi: ['Học tập', 'Phòng học, kiến thức phổ thông theo lớp 1–12, bài giảng chuyên đề, luyện code, lộ trình và flashcard.'], en: ['Learn', 'Study room, school knowledge by grade, topic lectures, code practice, roadmaps and flashcards.'] },
  { target: 'new', vi: ['Bài mới với gia sư AI', 'Nhập hoặc chụp ảnh một bài toán. Gia sư Socrates không đưa đáp án ngay mà hỏi gợi ý từng bước để bạn tự giải.'], en: ['New problem with the AI tutor', 'Type or photograph a problem. The Socratic tutor asks guiding questions instead of giving the answer away.'] },
  { target: 'group-community', vi: ['Cộng đồng', 'Kỳ thi Div 4 → Div Grandmaster cho từng môn, kỳ thi code, bảng xếp hạng, bảng cao thủ theo rating kiểu Codeforces, diễn đàn hỏi đáp và học nhóm.'], en: ['Community', 'Division contests per subject, code contests, rankings, Codeforces-style ratings, Q&A forum and study rooms.'] },
  { target: 'group-library', vi: ['Thư viện', 'Đề thi Toán, Lý, Hóa, Tin từ HSG tỉnh đến IOI, thi thử có giờ và kho bài mẫu.'], en: ['Library', 'Exam archive from provincial contests to IOI, timed mock tests and sample problems.'] },
  { target: 'group-tools', vi: ['Công cụ', 'Vẽ đồ thị và hình học, máy tính, giải LaTeX, chạy code, sinh test và mô phỏng Lý, Hóa.'], en: ['Tools', 'Graphing and geometry, calculator, LaTeX solver, code runner, test generator and simulations.'] },
  { target: 'search', vi: ['Tìm kiếm nhanh', 'Bấm Ctrl + K ở bất kỳ đâu để tìm bài giảng, bài code, công thức hay công cụ.'], en: ['Quick search', 'Press Ctrl + K anywhere to find lectures, problems, formulas or tools.'] },
  { target: 'account', vi: ['Tài khoản', 'Đăng ký để lưu tiến độ, điểm, chuỗi ngày học và rating trên mọi thiết bị.'], en: ['Account', 'Sign up to keep progress, points, streaks and ratings across devices.'] },
  { target: 'chat', vi: ['Thảo luận', 'Khung chat để hỏi bạn bè và giúp đỡ nhau. Chúc bạn học vui!'], en: ['Discussion', 'Chat with other learners and help each other. Have fun learning!'] },
];

function findTarget(name?: string): HTMLElement | null {
  if (!name) return null;
  const all = Array.from(document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`));
  return all.find((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; }) ?? null;
}

export const GuidedTour: React.FC<{ open: boolean; onClose: () => void; onOpenPage: (p: PageKey) => void }> = ({ open, onClose, onOpenPage }) => {
  const { lang } = useI18n();
  const vi = lang === 'vi';
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const step = STEPS[i];

  const measure = useCallback(() => {
    const el = findTarget(step?.target);
    setRect(el ? el.getBoundingClientRect() : null);
    return el;
  }, [step]);

  useEffect(() => { if (open) setI(0); }, [open]);

  useEffect(() => {
    if (!open || !step) return;
    if (step.page) onOpenPage(step.page);
    let tries = 0;
    const tick = () => {
      const el = measure();
      if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); window.setTimeout(measure, 350); }
      else if (step.target && tries++ < 15) window.setTimeout(tick, 100);
    };
    tick();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, i]);

  useLayoutEffect(() => {
    if (!open) return;
    const h = () => measure();
    window.addEventListener('resize', h);
    window.addEventListener('scroll', h, true);
    return () => { window.removeEventListener('resize', h); window.removeEventListener('scroll', h, true); };
  }, [open, measure]);

  const next = useCallback(() => (i + 1 < STEPS.length ? setI(i + 1) : onClose()), [i, onClose]);
  const prev = useCallback(() => setI((v) => Math.max(0, v - 1)), []);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); else if (e.key === 'ArrowRight') next(); else if (e.key === 'ArrowLeft') prev(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, next, prev, onClose]);

  if (!open || !step) return null;
  const [title, body] = vi ? step.vi : step.en;
  const pad = 6;
  const W = 340;
  const vw = window.innerWidth, vh = window.innerHeight;
  let cardStyle: React.CSSProperties;
  if (rect) {
    const H = 280;
    const left = Math.min(Math.max(12, rect.left + rect.width / 2 - W / 2), vw - W - 12);
    const top =
      rect.bottom + pad + 10 + H < vh
        ? rect.bottom + pad + 10
        : rect.top - pad - 10 - H > 0
          ? rect.top - pad - 10 - H
          : Math.max(12, vh - H - 12);
    cardStyle = { top, left, width: W };
  } else {
    cardStyle = { top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: Math.min(W + 40, vw - 24) };
  }

  return (
    <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-labelledby="tour-title">
      {rect ? (
        <div className="pointer-events-none fixed rounded-xl ring-2 ring-white transition-all duration-200"
          style={{ top: rect.top - pad, left: rect.left - pad, width: rect.width + pad * 2, height: rect.height + pad * 2, boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.6)' }} />
      ) : (
        <div className="fixed inset-0 bg-slate-900/60" />
      )}
      <div className="fixed rounded-2xl bg-white p-5 shadow-2xl" style={cardStyle}>
        <div className="flex items-start justify-between gap-3">
          <p className="font-mono text-xs font-semibold text-blue-700">{i + 1} / {STEPS.length}</p>
          <button type="button" onClick={onClose} aria-label={vi ? 'Đóng hướng dẫn' : 'Close tour'} className="-m-1 rounded-lg p-1 text-slate-500 hover:bg-slate-100"><X className="h-4 w-4" aria-hidden="true" /></button>
        </div>
        <h2 id="tour-title" className="mt-1 font-display text-lg font-semibold text-slate-950">{title}</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{body}</p>
        <div className="mt-3 flex gap-1" aria-hidden="true">
          {STEPS.map((_, k) => <span key={k} className={`h-1.5 flex-1 rounded-full ${k <= i ? 'bg-blue-600' : 'bg-slate-200'}`} />)}
        </div>
        <div className="mt-4 flex items-center gap-2">
          <button type="button" onClick={onClose} className="text-sm font-semibold text-slate-500 hover:text-slate-800">{vi ? 'Bỏ qua' : 'Skip'}</button>
          <span className="flex-1" />
          {i > 0 && <button type="button" onClick={prev} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"><ArrowLeft className="h-4 w-4" aria-hidden="true" />{vi ? 'Trước' : 'Back'}</button>}
          <button type="button" onClick={next} autoFocus className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-blue-800">
            {i + 1 < STEPS.length ? (vi ? 'Tiếp' : 'Next') : vi ? 'Xong' : 'Done'}{i + 1 < STEPS.length && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default GuidedTour;

/** Math / physics / chemistry exercises with AI grading. */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Atom, BookOpenCheck, Camera, CheckCircle2, ExternalLink, FlaskConical, Globe, Loader2, Medal, PenLine, Pi, Send, Sparkles, Trash2, XCircle } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { useI18n } from '../i18n/core';
import { exerciseApi, PracticeApiError, type ExerciseGrade, type ExerciseItem, type ExSubject, type ExTrack } from '../practice/api';
import { MathText } from './MathText';
import { useToast } from './Toasts';

export interface ExercisePreset {
  subject: ExSubject;
  grade?: number;
  topic?: string;
  track?: ExTrack;
  /** Open a real-exam paper (tab "Đề thi thật"). */
  paper?: string;
  nonce: number;
}

const SUBJECT_ICON: Record<ExSubject, React.ComponentType<{ className?: string }>> = { math: Pi, physics: Atom, chemistry: FlaskConical };

const S = {
  vi: {
    title: 'Bài tập & chấm bài',
    sub: 'Làm bài Toán, Vật lý, Hóa học rồi nộp lời giải (gõ chữ hoặc chụp ảnh bài làm). Gia sư AI chấm theo thang 10, chỉ ra chỗ sai và cho xem lời giải tham khảo.',
    subjects: { math: 'Toán học', physics: 'Vật lý', chemistry: 'Hóa học' } as Record<ExSubject, string>,
    pt: 'Phổ thông',
    chuyen: 'Chuyên (nâng cao)',
    allGrades: 'Mọi lớp',
    grade: 'Lớp {g}',
    tabBank: 'Ngân hàng bài',
    tabExam: 'Đề thi thật',
    examIntro: 'Bài thật từ các kỳ thi olympic (IMO, USAMO, IPhO, IChO), dịch và viết lại bằng tiếng Việt. Chọn một đề rồi làm lần lượt từng bài: bài chứng minh do AI chấm theo đáp án gốc, bài có đáp số được chấm ngay.',
    noExam: 'Môn này chưa có đề thi thật.',
    quick: 'Chấm ngay',
    quickPh: 'Ghi đáp số. Nhiều đáp số thì cách nhau bằng dấu chấm phẩy, ví dụ: 12; 840. Dấu thập phân dùng dấu phẩy hoặc dấu chấm đều được.',
    quickNote: 'Bài này chấm tự động theo đáp số, không cần AI.',
    searchBank: 'Tìm bài…',
    allTopics: 'Mọi chủ đề',
    more: 'Xem thêm {n} bài',
    count: '{n} bài',
    tabAi: 'Gia sư ra bài mới',
    tabWeb: 'Nguồn bài trên mạng',
    noBank: 'Chưa có bài trong mục này. Hãy thử "Gia sư ra bài mới".',
    topic: 'Chủ đề (không bắt buộc)',
    topicPh: 'Ví dụ: định lí Viète, chuyển động ném ngang, pH của dung dịch…',
    level: 'Mức độ',
    levels: ['Cơ bản', 'Vận dụng', 'Vận dụng cao'],
    generate: 'Ra đề',
    generating: 'Gia sư đang soạn đề…',
    pick: 'Chọn một bài ở cột bên trái, hoặc để gia sư ra bài mới.',
    yourWork: 'Bài làm của bạn',
    workPh: 'Trình bày lời giải từng bước. Có thể gõ công thức LaTeX trong $...$, ví dụ $x^2 + 1$.',
    photo: 'Chụp/tải ảnh bài làm',
    removePhoto: 'Bỏ ảnh',
    submit: 'Nộp để chấm',
    grading: 'Đang chấm…',
    score: 'Điểm',
    verdict: { correct: 'Đúng', partial: 'Đúng một phần', incorrect: 'Chưa đúng' },
    steps: 'Nhận xét từng bước',
    advice: 'Gợi ý ôn tập',
    finalAnswer: 'Đáp số',
    solution: 'Lời giải tham khảo',
    showSolution: 'Xem lời giải tham khảo',
    gained: 'Bài tập: +{n} điểm',
    best: 'Điểm cao nhất của bạn: {b}/10',
    guest: 'Đăng nhập để lưu điểm và lên bảng xếp hạng.',
    errors: {
      ai_unavailable: 'Máy chủ chưa có khóa Gemini API nên chưa chấm/ra đề được. Quản trị viên cần thêm GEMINI_API_KEY trên Render.',
      rate_limited: 'Bạn thao tác hơi nhanh, đợi vài giây rồi thử lại nhé.',
      ai_failed: 'Gia sư AI đang bận hoặc gặp lỗi, thử lại sau ít phút.',
      bad_image: 'Ảnh không hợp lệ hoặc lớn hơn 4 MB.',
      empty_answer: 'Hãy viết bài làm hoặc đính kèm ảnh.',
    } as Record<string, string>,
    webIntro: 'Các trang có kho bài tập và đề thi lớn. Làm bài ở đó rồi có thể chép đề vào "Gia sư ra bài mới" → hỏi gia sư, hoặc dán đề vào Phòng học.',
    levelTag: ['Cơ bản', 'Vận dụng', 'Vận dụng cao'],
    ai: 'AI',
  },
  en: {
    title: 'Exercises & grading',
    sub: 'Solve maths, physics and chemistry problems, then submit your work (typed or a photo). The AI tutor grades it out of 10, points out mistakes and shows a reference solution.',
    subjects: { math: 'Mathematics', physics: 'Physics', chemistry: 'Chemistry' } as Record<ExSubject, string>,
    pt: 'School level',
    chuyen: 'Advanced (olympiad)',
    allGrades: 'All grades',
    grade: 'Grade {g}',
    tabBank: 'Problem bank',
    tabExam: 'Real exams',
    examIntro: 'Real olympiad problems (IMO, USAMO, IPhO, IChO). Pick a paper and solve each problem; proofs are graded by AI against the official answer, numeric answers instantly.',
    noExam: 'No real exam papers for this subject yet.',
    quick: 'Instant',
    quickPh: 'Type the answer. Separate several answers with semicolons, e.g. 12; 840.',
    quickNote: 'This problem is graded instantly from the final answer, no AI needed.',
    searchBank: 'Search…',
    allTopics: 'All topics',
    more: 'Show {n} more',
    count: '{n} problems',
    tabAi: 'New problem from the tutor',
    tabWeb: 'Online sources',
    noBank: 'No problems here yet. Try “New problem from the tutor”.',
    topic: 'Topic (optional)',
    topicPh: 'e.g. Vieta’s formulas, projectile motion, pH of solutions…',
    level: 'Level',
    levels: ['Basic', 'Applied', 'Challenging'],
    generate: 'Create problem',
    generating: 'The tutor is writing a problem…',
    pick: 'Pick a problem on the left, or let the tutor create one.',
    yourWork: 'Your work',
    workPh: 'Write your solution step by step. LaTeX works inside $...$, e.g. $x^2 + 1$.',
    photo: 'Add a photo of your work',
    removePhoto: 'Remove photo',
    submit: 'Submit for grading',
    grading: 'Grading…',
    score: 'Score',
    verdict: { correct: 'Correct', partial: 'Partly correct', incorrect: 'Not correct yet' },
    steps: 'Step-by-step feedback',
    advice: 'What to review',
    finalAnswer: 'Answer',
    solution: 'Reference solution',
    showSolution: 'Show reference solution',
    gained: 'Exercise: +{n} points',
    best: 'Your best score: {b}/10',
    guest: 'Sign in to save your score and join the leaderboard.',
    errors: {
      ai_unavailable: 'The server has no Gemini API key yet, so grading is off. The admin needs to add GEMINI_API_KEY on Render.',
      rate_limited: 'Too fast. Wait a few seconds and try again.',
      ai_failed: 'The AI tutor is busy or failed. Try again in a minute.',
      bad_image: 'The image is invalid or larger than 4 MB.',
      empty_answer: 'Write your work or attach a photo.',
    } as Record<string, string>,
    webIntro: 'Sites with large problem and exam archives. You can paste any problem into the Studio to work on it with the tutor.',
    levelTag: ['Basic', 'Applied', 'Challenging'],
    ai: 'AI',
  },
};

const WEB_SOURCES: Record<ExSubject, Array<{ name: string; url: string; note: { vi: string; en: string } }>> = {
  math: [
    { name: 'Diễn đàn Toán học', url: 'https://diendantoanhoc.org', note: { vi: 'Diễn đàn toán lớn nhất Việt Nam, nhiều đề thi HSG', en: 'Largest Vietnamese maths forum, olympiad problems' } },
    { name: 'AoPS Community', url: 'https://artofproblemsolving.com/community', note: { vi: 'Kho đề olympic toàn thế giới kèm thảo luận lời giải', en: 'Olympiad problems from every country with solutions' } },
    { name: 'IMO – đề thi chính thức', url: 'https://www.imo-official.org/problems.aspx', note: { vi: 'Đề Olympic Toán quốc tế qua các năm', en: 'International Mathematical Olympiad papers' } },
    { name: 'Khan Academy', url: 'https://www.khanacademy.org/math', note: { vi: 'Bài tập cơ bản có chấm tự động', en: 'Auto-graded school exercises' } },
    { name: 'Project Euler', url: 'https://projecteuler.net/archives', note: { vi: 'Toán kết hợp lập trình', en: 'Maths meets programming' } },
    { name: 'Bộ GD&ĐT', url: 'https://moet.gov.vn', note: { vi: 'Đề thi tốt nghiệp THPT, đề minh họa chính thức', en: 'Official national exam papers (Vietnam)' } },
  ],
  physics: [
    { name: 'Thư viện Vật lý', url: 'https://thuvienvatly.com', note: { vi: 'Đề thi, tài liệu vật lý tiếng Việt', en: 'Vietnamese physics papers and notes' } },
    { name: 'IPhO (unofficial archive)', url: 'https://ipho-unofficial.org/', note: { vi: 'Đề Olympic Vật lý quốc tế kèm lời giải', en: 'International Physics Olympiad problems with solutions' } },
    { name: 'OpenStax University Physics', url: 'https://openstax.org/details/books/university-physics-volume-1', note: { vi: 'Giáo trình miễn phí, nhiều bài tập cuối chương', en: 'Free textbook with end-of-chapter problems' } },
    { name: 'PhET Simulations', url: 'https://phet.colorado.edu', note: { vi: 'Mô phỏng thí nghiệm vật lý tương tác', en: 'Interactive physics simulations' } },
    { name: 'Khan Academy Physics', url: 'https://www.khanacademy.org/science/physics', note: { vi: 'Bài giảng và bài tập cơ bản', en: 'Lessons and basic exercises' } },
  ],
  chemistry: [
    { name: 'Chemistry LibreTexts', url: 'https://chem.libretexts.org', note: { vi: 'Thư viện giáo trình hóa học mở, rất đầy đủ', en: 'Huge open chemistry library' } },
    { name: 'OpenStax Chemistry 2e', url: 'https://openstax.org/details/books/chemistry-2e', note: { vi: 'Giáo trình miễn phí, bài tập kèm đáp số', en: 'Free textbook with answers' } },
    { name: 'Khan Academy Chemistry', url: 'https://www.khanacademy.org/science/chemistry', note: { vi: 'Bài giảng và bài tập cơ bản', en: 'Lessons and basic exercises' } },
    { name: 'PhET Chemistry', url: 'https://phet.colorado.edu', note: { vi: 'Mô phỏng: cân bằng phương trình, pH, cấu tạo nguyên tử…', en: 'Simulations: balancing equations, pH, atoms…' } },
    { name: 'Bộ GD&ĐT', url: 'https://moet.gov.vn', note: { vi: 'Đề thi tốt nghiệp THPT, đề minh họa chính thức', en: 'Official national exam papers (Vietnam)' } },
  ],
};

function readImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      // Downscale so the upload stays small.
      const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => reject(new Error('bad image'));
    img.src = url;
  });
}

export const ExercisesView: React.FC<{ preset?: ExercisePreset | null }> = ({ preset }) => {
  const { lang } = useI18n();
  const s = lang === 'vi' ? S.vi : S.en;
  const L = lang === 'vi' ? 'vi' : 'en';
  const auth = useAuth();
  const toast = useToast();
  const [subject, setSubject] = useState<ExSubject>(preset?.subject ?? 'math');
  const [track, setTrack] = useState<ExTrack>(preset?.track ?? 'pt');
  const [grade, setGrade] = useState<number>(preset?.grade ?? 0);
  const [tab, setTab] = useState<'bank' | 'exam' | 'ai' | 'web'>(preset?.topic ? 'ai' : 'bank');
  const [bank, setBank] = useState<ExerciseItem[] | null>(null);
  const [aiItems, setAiItems] = useState<ExerciseItem[]>([]);
  const [current, setCurrent] = useState<ExerciseItem | null>(null);
  const [topic, setTopic] = useState(preset?.topic ?? '');
  const [level, setLevel] = useState(2);
  const [busy, setBusy] = useState<'gen' | 'grade' | null>(null);
  const [error, setError] = useState('');
  const [work, setWork] = useState('');
  const [image, setImage] = useState('');
  const [result, setResult] = useState<{ grade: ExerciseGrade; answer: string; solution: string; best: number } | null>(null);
  const [showSol, setShowSol] = useState(false);
  const [paper, setPaper] = useState(preset?.paper ?? '');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!preset) return;
    setSubject(preset.subject);
    setTrack(preset.track ?? 'pt');
    setGrade(preset.grade ?? 0);
    setTopic(preset.topic ?? '');
    setTab(preset.paper ? 'exam' : preset.topic ? 'ai' : 'bank');
    if (preset.paper) setPaper(preset.paper);
  }, [preset?.nonce]);

  useEffect(() => {
    let alive = true;
    setBank(null);
    exerciseApi
      .bank({ subject, track })
      .then((r) => alive && setBank(r.items))
      .catch(() => alive && setBank([]));
    return () => {
      alive = false;
    };
  }, [subject, track]);

  const [examItems, setExamItems] = useState<ExerciseItem[] | null>(null);
  useEffect(() => {
    if (tab !== 'exam') return;
    let alive = true;
    setExamItems(null);
    exerciseApi
      .bank({ subject, track: 'chuyen' })
      .then((r) => alive && setExamItems(r.items.filter((e) => e.paper)))
      .catch(() => alive && setExamItems([]));
    return () => {
      alive = false;
    };
  }, [tab, subject]);
  const papers = useMemo(() => {
    const m = new Map<string, { title: string; n: number; exam: string }>();
    for (const e of examItems ?? []) m.set(e.paper!, { title: e.paperTitle ?? e.paper!, n: (m.get(e.paper!)?.n ?? 0) + 1, exam: (e.examId ?? '').toUpperCase() });
    return [...m.entries()];
  }, [examItems]);
  const paperGroups = useMemo(() => {
    const g = new Map<string, Array<[string, { title: string; n: number }]>>();
    for (const [k, v] of papers) g.set(v.exam, [...(g.get(v.exam) ?? []), [k, v]]);
    return [...g.entries()];
  }, [papers]);
  useEffect(() => { if (papers.length && !papers.some(([k]) => k === paper)) setPaper(papers[0][0]); }, [papers, paper]);
  const [bankTopic, setBankTopic] = useState('all');
  const [bankQ, setBankQ] = useState('');
  const [bankN, setBankN] = useState(60);
  const bankByGrade = useMemo(
    () => (bank ?? []).filter((e) => !e.paper && (track === 'chuyen' || !grade || e.grade === grade)).sort((a, b) => (a.grade ?? 0) - (b.grade ?? 0)),
    [bank, grade, track]
  );
  const bankTopics = useMemo(() => {
    const c = new Map<string, number>();
    for (const e of bankByGrade) c.set(e.topic, (c.get(e.topic) ?? 0) + 1);
    return [...c.entries()].sort((a, b) => b[1] - a[1]);
  }, [bankByGrade]);
  const bankShown = useMemo(() => {
    const q = bankQ.trim().toLowerCase();
    return bankByGrade.filter((e) => (bankTopic === 'all' || e.topic === bankTopic) && (!q || e.title.toLowerCase().includes(q) || e.topic.toLowerCase().includes(q)));
  }, [bankByGrade, bankTopic, bankQ]);
  useEffect(() => setBankN(60), [bankTopic, bankQ, grade, subject, track]);
  useEffect(() => setBankTopic('all'), [subject, track, grade]);

  const open = (e: ExerciseItem) => {
    setCurrent(e);
    setWork('');
    setImage('');
    setResult(null);
    setShowSol(false);
    setError('');
  };

  const errText = (err: unknown) => {
    const code = err instanceof PracticeApiError ? err.code : '';
    return s.errors[code] ?? (err instanceof Error ? err.message : String(err));
  };

  const generate = async () => {
    setBusy('gen');
    setError('');
    try {
      const r = await exerciseApi.generate({ subject, track, grade: track === 'pt' ? grade || 10 : undefined, topic, level, lang });
      setAiItems((prev) => [r.exercise, ...prev].slice(0, 20));
      open(r.exercise);
    } catch (err) {
      setError(errText(err));
    } finally {
      setBusy(null);
    }
  };

  const submit = async () => {
    if (!current) return;
    setBusy('grade');
    setError('');
    try {
      const r = await exerciseApi.grade({ id: current.id, answer: work, imageDataUrl: image || undefined, lang });
      setResult({ grade: r.grade, answer: r.answer, solution: r.solution, best: r.best });
      if (r.gained > 0) toast.push(s.gained.replace('{n}', String(r.gained)), 'points');
    } catch (err) {
      setError(errText(err));
    } finally {
      setBusy(null);
    }
  };

  const chip = (active: boolean) =>
    `rounded-full border px-3 py-1 text-xs font-semibold ${active ? 'border-blue-300 bg-blue-50 text-blue-800' : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900'}`;

  useEffect(() => {
    if (tab !== 'exam' || !examItems || (current && current.paper === paper)) return;
    const first = examItems.find((e) => e.paper === paper);
    if (first) open(first);
  }, [tab, examItems, paper]); // eslint-disable-line react-hooks/exhaustive-deps
  const list = tab === 'ai' ? aiItems : tab === 'exam' ? (examItems ?? []).filter((e) => e.paper === paper) : bankShown.slice(0, bankN);

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="flex items-center gap-2 font-display text-3xl font-semibold tracking-tight text-slate-950">
          <PenLine className="h-7 w-7 text-blue-600" aria-hidden="true" />
          {s.title}
        </h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-600">{s.sub}</p>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {(['math', 'physics', 'chemistry'] as const).map((x) => {
          const Icon = SUBJECT_ICON[x];
          return (
            <button
              key={x}
              type="button"
              onClick={() => setSubject(x)}
              aria-pressed={subject === x}
              className={`inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-sm font-semibold ${
                subject === x ? 'border-blue-600 bg-blue-700 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {s.subjects[x]}
            </button>
          );
        })}
        <span className="mx-1 h-6 w-px bg-slate-200" aria-hidden="true" />
        <button type="button" onClick={() => setTrack('pt')} className={chip(track === 'pt')}>
          {s.pt}
        </button>
        <button type="button" onClick={() => setTrack('chuyen')} className={chip(track === 'chuyen')}>
          {s.chuyen}
        </button>
        {track === 'pt' && (
          <select value={grade} onChange={(e) => setGrade(Number(e.target.value))} aria-label={s.grade.replace('{g}', '')} className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700">
            <option value={0}>{s.allGrades}</option>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((g) => (
              <option key={g} value={g}>
                {s.grade.replace('{g}', String(g))}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <aside className="space-y-3">
          <div role="tablist" className="grid grid-cols-2 gap-0.5 rounded-xl border border-slate-200 bg-white p-1 text-xs font-semibold">
            {([
              ['bank', s.tabBank, BookOpenCheck],
              ['exam', s.tabExam, Medal],
              ['ai', s.tabAi, Sparkles],
              ['web', s.tabWeb, Globe],
            ] as const).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`flex items-center justify-center gap-1 rounded-lg px-2 py-2 ${tab === id ? 'bg-blue-700 text-white' : 'text-slate-600 hover:text-slate-900'}`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </button>
            ))}
          </div>

          {tab === 'ai' && (
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
              <label className="block text-xs font-semibold text-slate-600">
                {s.topic}
                <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder={s.topicPh} className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2.5 text-sm font-normal text-slate-800" />
              </label>
              <div>
                <p className="mb-1 text-xs font-semibold text-slate-600">{s.level}</p>
                <div className="flex gap-1.5">
                  {s.levels.map((name, i) => (
                    <button key={name} type="button" onClick={() => setLevel(i + 1)} className={chip(level === i + 1)}>
                      {name}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={generate}
                disabled={busy === 'gen'}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-blue-700 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
              >
                {busy === 'gen' ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Sparkles className="h-4 w-4" aria-hidden="true" />}
                {busy === 'gen' ? s.generating : s.generate}
              </button>
            </div>
          )}

          {tab === 'web' ? (
            <div className="space-y-2">
              <p className="text-xs text-slate-600">{s.webIntro}</p>
              {WEB_SOURCES[subject].map((w) => (
                <a key={w.url + w.name} href={w.url} target="_blank" rel="noreferrer" className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5 hover:border-blue-300 hover:bg-blue-50/40">
                  <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
                  <span>
                    <span className="block text-sm font-semibold text-slate-900">{w.name}</span>
                    <span className="block text-xs text-slate-500">{w.note[L]}</span>
                  </span>
                </a>
              ))}
            </div>
          ) : (
            <>
            {tab === 'exam' && (
              <div className="space-y-2 rounded-2xl border border-amber-200 bg-amber-50/60 p-3">
                <p className="text-xs text-amber-900">{s.examIntro}</p>
                {papers.length > 0 && (
                  <select value={paper} onChange={(e) => setPaper(e.target.value)} aria-label={s.tabExam} className="h-9 w-full rounded-lg border border-amber-200 bg-white px-2 text-sm text-slate-800">
                    {paperGroups.map(([exam, ps]) => (
                      <optgroup key={exam} label={exam.replace('IPHO', 'IPhO').replace('ICHO', 'IChO')}>
                        {ps.map(([k, v]) => (
                          <option key={k} value={k}>
                            {v.title} ({v.n} {L === 'vi' ? 'bài' : v.n > 1 ? 'problems' : 'problem'})
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                )}
                {examItems && papers.length === 0 && <p className="text-sm text-slate-500">{s.noExam}</p>}
              </div>
            )}
                        {tab === 'bank' && bank && bankByGrade.length > 0 && (
              <div className="space-y-2">
                <input
                  type="search"
                  value={bankQ}
                  onChange={(e) => setBankQ(e.target.value)}
                  placeholder={s.searchBank}
                  aria-label={s.searchBank}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none"
                />
                <div className="flex items-center gap-2">
                  <select value={bankTopic} onChange={(e) => setBankTopic(e.target.value)} aria-label={s.allTopics} className="h-8 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700">
                    <option value="all">{s.allTopics}</option>
                    {bankTopics.map(([k, n]) => (
                      <option key={k} value={k}>
                        {k} ({n})
                      </option>
                    ))}
                  </select>
                  <span className="shrink-0 text-xs text-slate-500">{s.count.replace('{n}', String(bankShown.length))}</span>
                </div>
              </div>
            )}
            <ul className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {((tab === 'bank' && !bank) || (tab === 'exam' && !examItems)) && (
                <li className="flex items-center gap-2 px-4 py-6 text-sm text-slate-500">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />…
                </li>
              )}
              {tab === 'bank' && bank && bankShown.length === 0 && <li className="px-4 py-6 text-sm text-slate-500">{s.noBank}</li>}
              {list.map((e, i) => (
                <li key={e.id} className={i ? 'border-t border-slate-100' : ''}>
                  <button type="button" onClick={() => open(e)} aria-current={current?.id === e.id ? 'true' : undefined} className={`w-full px-4 py-3 text-left ${current?.id === e.id ? 'bg-blue-50' : 'hover:bg-slate-50'}`}>
                    {e.exam && <span className="block text-[11px] font-semibold text-amber-700">🏅 {e.exam}</span>}
                    <span className="block text-sm font-semibold text-slate-900">{e.title}</span>
                    <span className="mt-0.5 block text-[11px] text-slate-500">
                      {e.grade ? `${s.grade.replace('{g}', String(e.grade))} · ` : ''}
                      {e.topic} · {s.levelTag[e.level - 1]}
                      {e.source === 'ai' ? ` · ${s.ai}` : ''}
                      {e.quick ? <span className="ml-1.5 rounded-full bg-emerald-50 px-1.5 py-px font-semibold text-emerald-700 ring-1 ring-emerald-200">{s.quick}</span> : null}
                    </span>
                  </button>
                </li>
              ))}
              {tab === 'bank' && bankShown.length > bankN && (
                <li className="border-t border-slate-100">
                  <button type="button" onClick={() => setBankN((x) => x + 100)} className="w-full px-4 py-3 text-center text-sm font-semibold text-blue-700 hover:bg-blue-50">
                    {s.more.replace('{n}', String(Math.min(100, bankShown.length - bankN)))}
                  </button>
                </li>
              )}
            </ul>
            </>
          )}
        </aside>

        <section className="min-w-0 space-y-4">
          {error && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
          )}
          {!current ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center text-sm text-slate-500">{s.pick}</div>
          ) : (
            <>
              <article className="rounded-2xl border border-slate-200 bg-white p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {s.subjects[current.subject]} · {current.track === 'chuyen' ? s.chuyen : current.grade ? s.grade.replace('{g}', String(current.grade)) : s.pt} · {current.topic}
                </p>
                {current.exam && <p className="mt-1 inline-block rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">🏅 {current.exam}</p>}
                <h2 className="mt-1 text-xl font-semibold text-slate-950">{current.title}</h2>
                <MathText text={current.statement} className="mt-3 block text-[15px] leading-relaxed text-slate-800" />
                {current.quick ? <p className="mt-3 text-xs font-medium text-emerald-700">{s.quickNote}</p> : null}
              </article>

              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5">
                  <span className="text-sm font-semibold text-slate-900">{s.yourWork}</span>
                  <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-700">
                    <Camera className="h-4 w-4" aria-hidden="true" />
                    {s.photo}
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      if (!f) return;
                      try {
                        setImage(await readImage(f));
                      } catch {
                        setError(s.errors.bad_image);
                      }
                    }}
                  />
                </div>
                <textarea value={work} onChange={(e) => setWork(e.target.value)} placeholder={current.quick ? s.quickPh : s.workPh} aria-label={s.yourWork} className={`block ${current.quick ? 'h-24' : 'h-52'} w-full resize-y p-4 text-sm leading-6 text-slate-800 focus:outline-none`} />
                {work.includes('$') && (
                  <div className="border-t border-slate-100 bg-slate-50 px-4 py-3 text-sm">
                    <MathText text={work} />
                  </div>
                )}
                {image && (
                  <div className="flex items-start gap-3 border-t border-slate-100 px-4 py-3">
                    <img src={image} alt="" className="max-h-48 rounded-lg border border-slate-200" />
                    <button type="button" onClick={() => setImage('')} className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-red-700">
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {s.removePhoto}
                    </button>
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 px-4 py-3">
                  {!auth.user && (
                    <button type="button" onClick={() => auth.openAuth('login')} className="mr-auto text-xs text-slate-500 hover:text-blue-700">
                      {s.guest}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={submit}
                    disabled={busy === 'grade' || (!work.trim() && !image)}
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-700 px-5 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {busy === 'grade' ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
                    {busy === 'grade' ? s.grading : s.submit}
                  </button>
                </div>
              </div>

              {result && (
                <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5" aria-live="polite">
                  <div className="flex flex-wrap items-center gap-4">
                    <div
                      className={`flex h-20 w-20 flex-col items-center justify-center rounded-2xl text-white ${
                        result.grade.verdict === 'correct' ? 'bg-emerald-600' : result.grade.verdict === 'partial' ? 'bg-amber-500' : 'bg-red-600'
                      }`}
                    >
                      <span className="text-2xl font-bold">{result.grade.score}</span>
                      <span className="text-[10px] uppercase tracking-wider">/ 10</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-lg font-semibold text-slate-950">{s.verdict[result.grade.verdict]}</p>
                      <MathText text={result.grade.summary} className="text-sm text-slate-700" />
                      {auth.user && <p className="mt-1 text-xs text-slate-500">{s.best.replace('{b}', String(result.best))}</p>}
                    </div>
                  </div>
                  {result.grade.steps.length > 0 && (
                    <div>
                      <p className="mb-2 text-sm font-semibold text-slate-900">{s.steps}</p>
                      <ul className="space-y-1.5">
                        {result.grade.steps.map((st, i) => (
                          <li key={i} className={`flex gap-2 rounded-lg px-3 py-2 text-sm ${st.ok ? 'bg-emerald-50 text-emerald-900' : 'bg-red-50 text-red-900'}`}>
                            {st.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
                            <MathText text={st.comment} className="min-w-0 flex-1" />
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {result.grade.advice && (
                    <div className="rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-900">
                      <span className="font-semibold">{s.advice}: </span>
                      <MathText text={result.grade.advice} />
                    </div>
                  )}
                  <div className="border-t border-slate-100 pt-3">
                    {showSol ? (
                      <div className="space-y-2 text-sm text-slate-800">
                        <p>
                          <span className="font-semibold">{s.finalAnswer}: </span>
                          <MathText text={result.answer} />
                        </p>
                        <p className="font-semibold">{s.solution}</p>
                        <div className="space-y-1.5">
                          {result.solution.split('\n').map((line, i) => (
                            <MathText key={i} text={line} className="block" />
                          ))}
                        </div>
                      </div>
                    ) : (
                      <button type="button" onClick={() => setShowSol(true)} className="text-sm font-semibold text-blue-700 hover:underline">
                        {s.showSolution}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
};

export default ExercisesView;

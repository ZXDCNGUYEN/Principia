/** Step-by-step tutorial for first-time visitors, plus a first-visit welcome card. */
import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Circle, Compass, ClipboardCheck, FileCode2, GraduationCap, LibraryBig, Map as MapIcon, MessagesSquare, School, Sparkles, Trophy, UserPlus, Wrench, X } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { useI18n } from '../i18n/core';
import type { PageKey } from '../navigation';

type Tr = { vi: string; en: string; zh: string };
const DONE_KEY = 'principia_guide_done_v1';
export const WELCOME_KEY = 'principia_welcome_seen_v1';

interface Step {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  title: Tr;
  body: Tr;
  tips: Tr[];
  action: Tr;
  page?: PageKey;
  account?: true;
}

const tr = (vi: string, en: string, zh: string): Tr => ({ vi, en, zh });

const STEPS: Step[] = [
  {
    id: 'account', icon: UserPlus, account: true,
    title: tr('Tạo tài khoản', 'Create an account', '创建账号'),
    body: tr('Tài khoản giúp lưu tiến độ học, điểm, huy hiệu và cho phép bạn chat, lên bảng xếp hạng. Không có tài khoản bạn vẫn học được, nhưng tiến độ chỉ lưu trên trình duyệt này.',
      'An account saves your progress, points and badges, and lets you chat and join the leaderboard. You can learn without one, but progress then stays in this browser only.',
      '账号会保存学习进度、积分和徽章，并可参与聊天和排行榜。不注册也能学习，但进度只保存在当前浏览器。'),
    tips: [tr('Bấm nút ảnh đại diện ở góc phải trên → Đăng ký.', 'Use the avatar button at the top right → Sign up.', '点击右上角头像按钮 → 注册。'),
      tr('Lưu lại mã khôi phục để lấy lại mật khẩu khi quên.', 'Keep the recovery code to reset a forgotten password.', '保存恢复码，忘记密码时使用。')],
    action: tr('Đăng ký ngay', 'Sign up', '立即注册'),
  },
  {
    id: 'curriculum', icon: School, page: 'curriculum',
    title: tr('Chọn lớp và ôn kiến thức phổ thông', 'Pick your grade and review the basics', '选择年级，复习基础知识'),
    body: tr('Mục Học tập → Kiến thức phổ thông liệt kê nội dung từng môn từ lớp 1 đến lớp 12 theo chương trình GDPT 2018. Tích vào nội dung đã học để theo dõi tiến độ.',
      'Learn → School curriculum lists every subject from grade 1 to 12. Tick what you have learned to track progress.',
      '学习 → 基础课程按年级列出各科内容（1–12 年级）。勾选已学内容来跟踪进度。'),
    tips: [tr('Bấm biểu tượng dấu hỏi cạnh một nội dung để gia sư giảng lại.', 'Press the question icon next to a topic to have the tutor explain it.', '点击知识点旁的问号，让导师讲解。'),
      tr('Bấm biểu tượng bút để luyện bài đúng nội dung đó.', 'Press the pencil icon to practise that exact topic.', '点击铅笔图标练习该知识点。')],
    action: tr('Mở Kiến thức phổ thông', 'Open the curriculum', '打开基础课程'),
  },
  {
    id: 'studio', icon: Compass, page: 'studio',
    title: tr('Hỏi bài trong Chat AI', 'Ask in the AI chat', '在 AI 对话中提问'),
    body: tr('Mở Chat AI rồi gõ câu hỏi, dán đề bài, gửi ảnh chụp hoặc file PDF, Word như đang nhắn tin. AI gợi ý từng bước để bạn tự làm ra, hoặc viết luôn lời giải đầy đủ nếu bạn chọn "Giải chi tiết".',
      'Open the AI chat and type a question, paste a problem, or send photos, PDF and Word files, just like texting. The AI gives step-by-step hints, or the whole solution if you pick "Full solution".',
      '打开 AI 对话，像发消息一样输入问题、粘贴题目，或发送照片、PDF 和 Word 文件。AI 会逐步提示，选择“完整解答”则直接写出全部解答。'),
    tips: [tr('Không cần chọn môn, AI tự nhận ra môn học từ câu hỏi.', 'No need to pick a subject; the AI works it out from your question.', '无需选择科目，AI 会自动识别。'),
      tr('Kẹt quá thì bấm "Gợi ý thêm" hoặc "Xem lời giải" ngay dưới câu trả lời.', 'Stuck? Press "Another hint" or "Show the solution" under the reply.', '卡住时点击回答下方的“再给提示”或“查看解答”。'),
      tr('Ôn một chương dài thì tạo dự án: AI nhớ hướng dẫn và tài liệu của dự án trong mọi chat. Câu trả lời hay thì lưu vào Thư viện.', 'For a long topic, create a project: the AI uses its instructions and files in every chat there. Save good replies to the Library.', '复习较长内容时可创建项目，AI 会在其中每个对话使用项目说明和文件。好的回答可保存到资料库。')],
    action: tr('Mở Chat AI', 'Open the AI chat', '打开 AI 对话'),
  },
  {
    id: 'exercises', icon: ClipboardCheck, page: 'exercises',
    title: tr('Làm bài tập và được chấm điểm', 'Solve exercises and get graded', '做题并获得批改'),
    body: tr('Bài tập & chấm bài có bài Toán, Lý, Hóa chia mức Phổ thông và Chuyên. Bạn gõ lời giải hoặc chụp ảnh bài làm, AI chấm thang 10, chỉ ra bước sai và cho xem lời giải mẫu.',
      'Exercises & grading has math, physics and chemistry at school and olympiad level. Type or photograph your work; the AI grades it out of 10 and shows the model solution.',
      '习题与批改提供基础和竞赛难度的数理化题。输入或拍照提交解答，AI 按 10 分制批改并给出参考解答。'),
    tips: [tr('Viết đủ các bước, không chỉ ghi đáp số.', 'Write every step, not just the final answer.', '写出完整步骤，而不只是答案。'),
      tr('Công thức gõ bằng LaTeX, ví dụ $x^2 + 1$.', 'Type formulas in LaTeX, e.g. $x^2 + 1$.', '公式可用 LaTeX，例如 $x^2 + 1$。')],
    action: tr('Thử một bài', 'Try an exercise', '试做一题'),
  },
  {
    id: 'practice', icon: FileCode2, page: 'practice',
    title: tr('Nộp bài lập trình đầu tiên', 'Submit your first program', '提交第一份程序'),
    body: tr('Bài tập có bài lập trình chấm tự động. Chọn bài "A + B", chọn ngôn ngữ (C++, Python, C, JavaScript), viết code đọc dữ liệu từ bàn phím và in kết quả, rồi bấm Nộp bài.',
      'Code practice has auto-judged problems. Open "A + B", choose a language (C++, Python, C, JavaScript), read from standard input, print the answer and submit.',
      '编程练习有自动评测的题目。打开“A + B”，选择语言（C++、Python、C、JavaScript），从标准输入读取并输出结果，然后提交。'),
    tips: [tr('AC = đúng, WA = sai đáp án, TLE = quá thời gian, RE = lỗi khi chạy, CE = lỗi biên dịch.', 'AC = accepted, WA = wrong answer, TLE = time limit, RE = runtime error, CE = compile error.', 'AC 通过，WA 答案错误，TLE 超时，RE 运行错误，CE 编译错误。'),
      tr('Không in thêm chữ như "Nhập n:", máy chấm chỉ so kết quả.', 'Do not print prompts like "Enter n:"; the judge compares output only.', '不要输出“请输入”之类的提示，评测只比较输出。')],
    action: tr('Mở Bài tập', 'Open code practice', '打开编程练习'),
  },
  {
    id: 'roadmap', icon: MapIcon, page: 'roadmap',
    title: tr('Đi theo lộ trình', 'Follow a roadmap', '跟随学习路线'),
    body: tr('Lộ trình học sắp xếp sẵn thứ tự: Tin học từ cơ bản đến đẳng cấp thế giới (18 module), Toán chuyên, Vật lý và Hóa học từ phổ thông lên chuyên. Mỗi bước bạn học xong sẽ tự được đánh dấu.',
      'Roadmaps give you an order to follow: CS from basics to world class (18 modules), olympiad math, and physics and chemistry from school to olympiad. Finished steps tick themselves.',
      '学习路线给出学习顺序：信息学从入门到世界级（18 个模块）、竞赛数学，以及从基础到竞赛的物理和化学。完成的步骤会自动打勾。'),
    tips: [tr('Học sinh chuyên Tin nên bắt đầu từ module M1 dù đã biết code.', 'CS olympiad students should still start from M1.', '信息学竞赛生也建议从 M1 开始。')],
    action: tr('Xem lộ trình', 'See roadmaps', '查看路线'),
  },
  {
    id: 'lectures', icon: LibraryBig, page: 'lectures-cs',
    title: tr('Đọc chuyên đề nâng cao', 'Read the advanced topics', '阅读进阶专题'),
    body: tr('Chuyên đề nâng cao (trong menu Học tập) dành cho học sinh chuyên: Tin học, Toán, Vật lý, Hóa học. Mỗi bài có lý thuyết, code hoặc ví dụ mẫu, và quiz 3 câu cuối bài.',
      'Advanced topics (under Learn) are for specialised students: CS, math, physics and chemistry. Each has theory, examples and a 3-question quiz.',
      '进阶专题（在“学习”菜单中）面向专业班学生：信息学、数学、物理、化学。每篇都有理论、示例和 3 道小测。'),
    tips: [tr('Đúng từ 2/3 câu quiz thì bài được đánh dấu đã học và cộng điểm.', 'Get 2 of 3 quiz answers right to mark the lecture done and earn points.', '小测答对 2/3 即标记为已学并获得积分。')],
    action: tr('Mở chuyên đề Tin học', 'Open CS topics', '打开信息学专题'),
  },
  {
    id: 'community', icon: Trophy, page: 'leaderboard',
    title: tr('Ghi điểm, lên bảng xếp hạng và thảo luận', 'Earn points, climb the leaderboard, discuss', '赚积分、冲排行、参与讨论'),
    body: tr('Bài code đúng, bài giảng đã học, quiz và bài tập được chấm đều cho điểm. Bảng xếp hạng có tuần, tháng và mọi lúc. Nút Thảo luận ở góc phải dưới mở khung chat để hỏi và giúp nhau.',
      'Solved problems, lectures, quizzes and graded exercises all give points. The leaderboard has weekly, monthly and all-time views. The Discussion button at the bottom right opens the chat.',
      '解题、学习课程、小测和批改习题都能获得积分。排行榜分周、月和总榜。右下角的“讨论区”按钮可打开聊天。'),
    tips: [tr('Giữ chuỗi ngày học liên tục để nhận huy hiệu.', 'Keep a daily streak to earn badges.', '保持连续学习天数可获得徽章。'),
      tr('Chat lịch sự, không gửi đáp án của kỳ thi đang diễn ra.', 'Be kind in chat and never post answers to live contests.', '文明聊天，不要发布进行中比赛的答案。')],
    action: tr('Xem bảng xếp hạng', 'See the leaderboard', '查看排行榜'),
  },
  {
    id: 'tools', icon: Wrench, page: 'geometry',
    title: tr('Dùng công cụ', 'Use the tools', '使用工具'),
    body: tr('Công cụ có vẽ hình kiểu GeoGebra, giải số, giải tích từ LaTeX, vẽ đồ thị hàm số, trình chạy code và Sinh test cho bài lập trình.',
      'Tools include GeoGebra-style geometry, a numeric solver, LaTeX calculus, function plots, a code runner and a test generator.',
      '工具包括类 GeoGebra 的几何作图、数值求解、LaTeX 微积分、函数图像、代码运行器和数据生成器。'),
    tips: [tr('Nhấn Ctrl + K ở bất kỳ đâu để tìm nhanh trang, bài giảng hay bài tập.', 'Press Ctrl + K anywhere to search pages, lectures and problems.', '任意页面按 Ctrl + K 可快速搜索。')],
    action: tr('Mở Vẽ hình', 'Open geometry', '打开几何作图'),
  },
];

const PATHS: Array<{ who: Tr; steps: Tr; page: PageKey }> = [
  { who: tr('Học sinh tiểu học, THCS', 'Primary and lower-secondary students', '小学、初中生'), steps: tr('Kiến thức phổ thông → Chat AI → Bài tập phổ thông', 'Curriculum → Study room → School exercises', '基础课程 → 自习室 → 基础习题'), page: 'curriculum' },
  { who: tr('Học sinh THPT ôn thi', 'High-school students preparing for exams', '备考高中生'), steps: tr('Bài tập & chấm bài → Lộ trình Vật lý / Hóa học → Chat AI', 'Exercises → Physics/chemistry roadmap → Study room', '习题批改 → 物理/化学路线 → 自习室'), page: 'exercises' },
  { who: tr('Học sinh chuyên Toán, Lý, Hóa', 'Math, physics, chemistry olympiad students', '数理化竞赛生'), steps: tr('Chuyên đề nâng cao → Bài tập mức Chuyên → Lộ trình', 'Advanced topics → Olympiad exercises → Roadmaps', '进阶专题 → 竞赛习题 → 学习路线'), page: 'lectures-math' },
  { who: tr('Người mới học lập trình, học sinh chuyên Tin', 'New programmers and CS olympiad students', '编程新手、信息学竞赛生'), steps: tr('Lộ trình Tin học M1 → Bài tập → Chuyên đề Tin học → Sinh test', 'CS roadmap M1 → Code practice → CS topics → Test generator', '信息学路线 M1 → 编程练习 → 信息学专题 → 数据生成'), page: 'roadmap' },
];

const T = {
  vi: { title: 'Hướng dẫn cho người mới', sub: 'Mới đến Principia? Làm lần lượt 9 bước dưới đây, mỗi bước chỉ mất 1–2 phút. Bấm "Đã xong" để đánh dấu.', progress: 'Đã xong {d}/{n} bước', done: 'Đã xong', paths: 'Bạn nên bắt đầu từ đâu?', start: 'Bắt đầu', firstCode: 'Bài code đầu tiên: A + B', firstCodeSub: 'Đọc hai số nguyên và in tổng. Chọn một ngôn ngữ, chép vào bài "A + B" ở Bài tập rồi bấm Nộp bài.' },
  en: { title: 'Getting started', sub: 'New to Principia? Go through these 9 short steps, 1–2 minutes each. Press "Done" to tick them off.', progress: '{d}/{n} steps done', done: 'Done', paths: 'Where should you start?', start: 'Start', firstCode: 'Your first program: A + B', firstCodeSub: 'Read two integers and print their sum. Pick a language, paste it into "A + B" in Code practice and submit.' },
  zh: { title: '新手指南', sub: '第一次使用 Principia？按顺序完成下面 9 个步骤，每步 1–2 分钟。点击“完成”打勾。', progress: '已完成 {d}/{n} 步', done: '完成', paths: '你该从哪里开始？', start: '开始', firstCode: '第一份程序：A + B', firstCodeSub: '读入两个整数并输出它们的和。选择一种语言，粘贴到编程练习的“A + B”中提交。' },
};

const SAMPLES: Array<[string, string]> = [
  ['C++', '#include <bits/stdc++.h>\nusing namespace std;\nint main() {\n    long long a, b;\n    cin >> a >> b;\n    cout << a + b << "\\n";\n}'],
  ['Python', 'a, b = map(int, input().split())\nprint(a + b)'],
];

function readDone(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(DONE_KEY) || '[]'));
  } catch {
    return new Set();
  }
}

export const GuideView: React.FC<{ onOpenPage: (page: PageKey) => void; onStartTour?: () => void }> = ({ onOpenPage, onStartTour }) => {
  const { lang } = useI18n();
  const k = lang === 'vi' ? 'vi' : lang === 'zh' ? 'zh' : 'en';
  const t = T[k];
  const auth = useAuth();
  const [done, setDone] = useState<Set<string>>(readDone);
  useEffect(() => {
    localStorage.setItem(WELCOME_KEY, '1');
  }, []);
  useEffect(() => {
    if (auth.user && !done.has('account')) toggle('account', true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.user]);

  function toggle(id: string, force?: boolean) {
    const next = new Set(readDone());
    if (force ?? !next.has(id)) next.add(id);
    else next.delete(id);
    localStorage.setItem(DONE_KEY, JSON.stringify([...next]));
    setDone(next);
  }
  const run = (s: Step) => {
    if (s.account) {
      if (auth.user) onOpenPage('profile');
      else auth.openAuth('register');
    } else if (s.page) onOpenPage(s.page);
    toggle(s.id, true);
  };
  const pct = Math.round((done.size / STEPS.length) * 100);

  return (
    <div className="mx-auto max-w-[1000px] px-4 py-8 sm:px-6">
      <h1 className="flex items-center gap-2 font-display text-3xl font-semibold tracking-tight text-slate-950">
        <GraduationCap className="h-7 w-7 text-blue-600" aria-hidden="true" />
        {t.title}
      </h1>
      <p className="mt-1 max-w-2xl text-sm text-slate-600">{t.sub}</p>
      {onStartTour && (
        <button type="button" onClick={onStartTour} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800">
          <Compass className="h-4 w-4" aria-hidden="true" />{k === 'vi' ? 'Tham quan nhanh: chỉ từng phần trên màn hình (1 phút)' : k === 'zh' ? '快速导览（1 分钟）' : 'Quick tour of the screen (1 min)'}
        </button>
      )}
      <div className="mt-4 max-w-md">
        <div className="flex justify-between text-xs text-slate-600">
          <span>{t.progress.replace('{d}', String(Math.min(done.size, STEPS.length))).replace('{n}', String(STEPS.length))}</span>
          <span className="font-mono">{Math.min(pct, 100)}%</span>
        </div>
        <div className="mt-1 h-2 rounded-full bg-slate-200"><div className="h-2 rounded-full bg-emerald-500 transition-all" style={{ width: `${Math.min(pct, 100)}%` }} /></div>
      </div>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-slate-950">{t.paths}</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {PATHS.map((p) => (
            <button key={p.page + p.who.en} type="button" onClick={() => onOpenPage(p.page)} className="group rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:border-blue-300 hover:shadow-sm">
              <span className="block text-sm font-semibold text-slate-950">{p.who[k]}</span>
              <span className="mt-1 block text-xs text-slate-600">{p.steps[k]}</span>
              <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-700">{t.start}<ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" aria-hidden="true" /></span>
            </button>
          ))}
        </div>
      </section>

      <ol className="mt-8 space-y-3">
        {STEPS.map((s, i) => {
          const Icon = s.icon;
          const ok = done.has(s.id);
          return (
            <li key={s.id} className={`rounded-2xl border bg-white p-4 sm:p-5 ${ok ? 'border-emerald-200' : 'border-slate-200'}`}>
              <div className="flex items-start gap-3">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${ok ? 'bg-emerald-600 text-white' : 'bg-blue-50 text-blue-700'}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-semibold text-slate-950">
                    <span className="mr-1.5 text-slate-400">{i + 1}.</span>
                    {s.title[k]}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700">{s.body[k]}</p>
                  <ul className="mt-2 space-y-1">
                    {s.tips.map((tip) => (
                      <li key={tip.en} className="flex gap-2 text-xs text-slate-600">
                        <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-amber-500" aria-hidden="true" />
                        {tip[k]}
                      </li>
                    ))}
                  </ul>
                  {s.id === 'practice' && (
                    <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <p className="text-xs font-semibold text-slate-900">{t.firstCode}</p>
                      <p className="mt-0.5 text-xs text-slate-600">{t.firstCodeSub}</p>
                      <div className="mt-2 grid gap-2 md:grid-cols-2">
                        {SAMPLES.map(([name, code]) => (
                          <div key={name}>
                            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{name}</p>
                            <pre className="overflow-x-auto rounded-lg bg-slate-900 p-2.5 font-mono text-xs leading-relaxed text-slate-100">{code}</pre>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button type="button" onClick={() => run(s)} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800">
                      {s.action[k]}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button type="button" onClick={() => toggle(s.id)} aria-pressed={ok} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${ok ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200' : 'border border-slate-300 text-slate-700 hover:bg-slate-50'}`}>
                      {ok ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> : <Circle className="h-3.5 w-3.5" aria-hidden="true" />}
                      {t.done}
                    </button>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

const W = {
  vi: { title: 'Chào mừng bạn đến với Principia!', body: 'Đây là nơi học Toán, Lý, Hóa, Tin từ lớp 1 đến chuyên, có gia sư AI gợi ý từng bước, bài tập được chấm điểm và cộng đồng để hỏi bài. Xem hướng dẫn 2 phút để biết bắt đầu từ đâu nhé.', go: 'Xem hướng dẫn', later: 'Để sau', chat: 'Có thắc mắc? Hỏi mọi người ở khung Thảo luận góc phải dưới.' },
  en: { title: 'Welcome to Principia!', body: 'Learn math, physics, chemistry and CS from grade 1 to olympiad level, with an AI tutor that guides you step by step, graded exercises and a community to ask. Take the 2-minute tour to see where to start.', go: 'Take the tour', later: 'Later', chat: 'Questions? Ask everyone in the Discussion box at the bottom right.' },
  zh: { title: '欢迎来到 Principia！', body: '在这里学习从小学到竞赛的数学、物理、化学和信息学：AI 导师逐步引导，习题自动批改，还有社区可以提问。花 2 分钟看看新手指南吧。', go: '查看指南', later: '稍后', chat: '有疑问？在右下角的讨论区提问。' },
};

/** Shown once to first-time visitors. */
export const WelcomeCard: React.FC<{ onOpenGuide: () => void; onStartTour?: () => void }> = ({ onOpenGuide, onStartTour }) => {
  const { lang } = useI18n();
  const w = W[lang === 'vi' ? 'vi' : lang === 'zh' ? 'zh' : 'en'];
  const [show, setShow] = useState(() => !localStorage.getItem(WELCOME_KEY));
  if (!show) return null;
  const close = () => {
    localStorage.setItem(WELCOME_KEY, '1');
    setShow(false);
  };
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="welcome-title" className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 p-4">
      <div className="relative w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <button type="button" onClick={close} aria-label={w.later} className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-700 text-white">
          <GraduationCap className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2 id="welcome-title" className="mt-4 font-display text-2xl font-semibold text-slate-950">{w.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{w.body}</p>
        <p className="mt-3 flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
          <MessagesSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-700" aria-hidden="true" />
          {w.chat}
        </p>
        {onStartTour && (
          <button type="button" onClick={() => { close(); onStartTour(); }} className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">
            <Compass className="h-4 w-4" aria-hidden="true" />{lang === 'vi' ? 'Tham quan nhanh 1 phút' : 'Quick 1-minute tour'}
          </button>
        )}
        <div className="mt-2 flex gap-2">
          <button type="button" onClick={() => { close(); onOpenGuide(); }} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800">
            {w.go}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={close} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">{w.later}</button>
        </div>
      </div>
    </div>
  );
};

export default GuideView;

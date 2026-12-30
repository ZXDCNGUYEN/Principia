/**
 * Posts shown in "News & updates" on the home page (newest first).
 * To publish a new post, add an object at the top of NEWS_POSTS.
 * `action` (optional) is the page the post's button opens.
 */
import type { Lang } from '../i18n/core';

export type NewsTag = 'feature' | 'update' | 'tip';
export type NewsAction =
  | 'studio' | 'practice' | 'history' | 'samples' | 'formulas' | 'graph' | 'compiler'
  | 'geometry' | 'numeric' | 'latex' | 'lectures-cs' | 'lectures-math' | 'lectures-physics' | 'account'
  | 'leaderboard' | 'roadmap' | 'submissions' | 'lectures-chem' | 'curriculum' | 'exercises' | 'testgen' | 'guide' | 'flashcards' | 'contests' | 'forum' | 'classes' | 'simulations' | 'lectures-ai' | 'exams' | 'rooms'
  | 'gaps' | 'mistakes' | 'plan' | 'duel';

export interface NewsPost {
  id: string;
  date: string; // YYYY-MM-DD
  tag: NewsTag;
  action?: NewsAction;
  title: Record<Lang, string>;
  summary: Record<Lang, string>;
}

export const NEWS_POSTS: NewsPost[] = [
  {
    id: 'gaps-v70',
    date: '2026-12-30',
    tag: 'feature',
    action: 'gaps',
    title: {
      en: 'Find the gap behind a mistake',
      vi: 'Tìm lỗ hổng kiến thức từ bài làm của bạn',
      zh: '从你的解答中找到知识漏洞',
    },
    summary: {
      en: 'Send a photo of your maths working to see the first wrong line, then trace it back to the skill you are missing, from grade 12 down to grade 6. Teachers see the gaps of a whole class and can run before and after tests.',
      vi: 'Chụp bài làm Toán để biết sai từ dòng nào, rồi truy ngược về kiến thức gốc bị hổng, từ lớp 12 xuống tới lớp 6. Giáo viên xem được lỗ hổng của cả lớp và cho kiểm tra trước, sau.',
      zh: '拍下数学解答，看看从哪一行开始出错，再从 12 年级一直追溯到 6 年级缺失的知识。教师可查看全班的漏洞并进行前后测。',
    },
  },
  {
    id: 'study-tools-v70',
    date: '2026-12-30',
    tag: 'feature',
    action: 'mistakes',
    title: {
      en: 'Mistake notebook, exam plan, 1v1 duels',
      vi: 'Sổ lỗi sai, kế hoạch ôn thi và đấu 1v1',
      zh: '错题本、备考计划和 1v1 对决',
    },
    summary: {
      en: 'Wrong answers collect by themselves and come back until you remember them. Get daily tasks until your exam, race a friend through five questions, turn a chat into flashcards or a quiz, and share a chat with a link.',
      vi: 'Câu làm sai tự gom lại và hẹn ngày làm lại cho tới khi nhớ. Có kế hoạch từng ngày tới ngày thi, đấu 5 câu với bạn bè, biến đoạn chat thành flashcard hoặc đề ngắn, và chia sẻ chat bằng link.',
      zh: '错题自动收集并反复出现直到记住。还有直到考试的每日任务、与朋友比拼五道题、把对话变成闪卡或小测，以及用链接分享对话。',
    },
  },
  {
    id: 'ai-chat-v61',
    date: '2026-12-30',
    tag: 'feature',
    action: 'studio',
    title: {
      en: 'AI chat: projects, a library and file uploads',
      vi: 'Chat AI có thêm dự án, thư viện và gửi file',
      zh: 'AI 对话新增项目、资料库和文件上传',
    },
    summary: {
      en: 'Group chats into projects with their own instructions and files, find every photo, file and saved answer in the library, send PDF and Word files, and watch replies appear as they are written.',
      vi: 'Gom chat vào dự án có hướng dẫn và tài liệu riêng, xem lại ảnh, file và câu trả lời đã lưu trong thư viện, gửi file PDF hoặc Word, và đọc câu trả lời ngay khi AI đang viết.',
      zh: '把对话归入带有专属说明和文件的项目，在资料库中查看图片、文件和已保存的回答，可发送 PDF 和 Word 文件，回答会边写边显示。',
    },
  },
  {
    id: 'ai-chat-v60',
    date: '2026-12-30',
    tag: 'feature',
    action: 'studio',
    title: {
      en: 'The AI tutor is now a chat',
      vi: 'Gia sư AI giờ là khung chat',
      zh: 'AI 导师改为对话形式',
    },
    summary: {
      en: 'Type a question, paste a problem or send a photo, just like texting. Choose step-by-step hints or a full solution, and reopen old chats from the list.',
      vi: 'Gõ câu hỏi, dán đề bài hoặc gửi ảnh như đang nhắn tin. Chọn gợi ý từng bước hoặc giải chi tiết, và mở lại các cuộc trò chuyện cũ trong danh sách.',
      zh: '像发消息一样输入问题、粘贴题目或发送照片。可选逐步提示或完整解答，并可从列表中重新打开旧对话。',
    },
  },
  {
    id: 'exams-v34',
    date: '2026-12-18',
    tag: 'feature',
    action: 'exams',
    title: {
      en: 'Exam library, timed mock exams, knowledge contests and study rooms',
      vi: 'Thư viện đề thi, thi thử có giờ, kỳ thi kiến thức và phòng học nhóm',
      zh: '试题库、限时模拟考、知识竞赛与小组学习室',
    },
    summary: {
      en: 'Browse Math, Physics, Chemistry and Informatics exams from school level to IMO, IPhO, IChO, IOI and ICPC; take auto-graded mock exams (from the question bank or written by AI); join the Saturday 20:00 knowledge contest; study together in group rooms; get an AI study plan; 44 new judged code problems with editorials.',
      vi: 'Kho đề Toán, Lý, Hóa, Tin từ phổ thông đến IMO, IPhO, IChO, IOI, ICPC; thi thử chấm tự động (ngân hàng câu hỏi hoặc AI soạn); kỳ thi kiến thức tối thứ Bảy 20:00; phòng học nhóm; lộ trình cá nhân do AI gợi ý; thêm 44 bài code có lời giải.',
      zh: '从校内到 IMO、IPhO、IChO、IOI、ICPC 的四科试题库；自动评分的模拟考（题库或 AI 出题）；每周六 20:00 知识竞赛；小组学习室；AI 学习计划；新增 44 道带题解的编程题。',
    },
  },
  {
    id: 'modern-v33',
    date: '2026-12-17',
    tag: 'feature',
    action: 'contests',
    title: {
      en: 'Contests with rating, 1v1 duels, Q&A, classes, flashcards and AI lectures',
      vi: 'Kỳ thi có rating, đấu 1–1, Hỏi đáp, Lớp học, Flashcard và bài giảng AI',
      zh: '等级分比赛、1v1 对战、问答、班级、闪卡与 AI 讲义',
    },
    summary: {
      en: 'Principia Weekly every Sunday 20:00, a Q&A forum, classes for teachers, spaced-repetition flashcards, interactive simulations, an AI tutor inside every lecture, 21 AI lectures for VOAI/IOAI, notifications, and you can now install Principia as an app.',
      vi: 'Principia Weekly tối Chủ nhật 20:00, diễn đàn Hỏi đáp, Lớp học cho giáo viên, Flashcard ôn ngắt quãng, Mô phỏng tương tác, gia sư AI ngay trong mỗi bài giảng, 21 bài giảng AI cho VOAI/IOAI, chuông thông báo, và cài được Principia như ứng dụng.',
      zh: '每周日 20:00 的 Principia Weekly、问答区、教师班级、间隔重复闪卡、交互模拟、讲义内 AI 导师、21 篇 AI 讲义、通知，并可安装为应用。',
    },
  },
  {
    id: 'cs-all-techniques',
    date: '2026-12-17',
    tag: 'feature',
    action: 'lectures-cs',
    title: {
      en: '96 CS lectures: every technique on the 18-month roadmap',
      vi: '96 bài giảng Tin học: đủ mọi kỹ thuật trong lộ trình 18 tháng',
      zh: '96 篇信息学讲义：覆盖 18 个月路线图的全部技巧',
    },
    summary: {
      en: 'New: Cartesian tree, wavelet tree, link-cut tree, segment tree beats, suffix automaton, palindromic tree, Möbius, FWHT, min-cost flow, dominator tree, rotating calipers, half-plane intersection, interactive and constructive problems, and more. Each lecture has C++ code and a quiz, linked from the roadmap.',
      vi: 'Mới: Cartesian tree, wavelet tree, link-cut tree, segment tree beats, suffix automaton, cây palindrome, Möbius, FWHT, luồng chi phí nhỏ nhất, cây dominator, rotating calipers, giao nửa mặt phẳng, bài tương tác và constructive… Mỗi bài có code C++ và quiz, gắn vào từng module lộ trình.',
      zh: '新增：笛卡尔树、小波树、LCT、吉司机线段树、后缀自动机、回文树、莫比乌斯、FWHT、费用流、支配树、旋转卡壳、半平面交、交互题与构造题等。每篇附 C++ 代码与测验，并接入路线图。',
    },
  },
  {
    id: 'cs-topics-guide',
    date: '2026-12-17',
    tag: 'feature',
    action: 'guide',
    title: {
      en: '37 new CS topics and a getting-started guide',
      vi: '37 chuyên đề Tin học mới và hướng dẫn cho người mới',
      zh: '37 篇信息学新专题与新手指南',
    },
    summary: {
      en: 'Segment trees, Fenwick, DSU, HLD, centroid, shortest paths, LCA, SCC/2-SAT, flows, matching, hashing, KMP, suffix arrays, Aho–Corasick, bitmask/digit/tree DP, CHT, FFT, number theory and more, each with C++ code and a quiz. New here? Open Learn → Start here.',
      vi: 'Segment tree, Fenwick, DSU, HLD, centroid, đường đi ngắn nhất, LCA, SCC/2-SAT, luồng, cặp ghép, hash, KMP, mảng hậu tố, Aho–Corasick, DP bitmask/chữ số/trên cây, CHT, FFT, lý thuyết số… mỗi bài có code C++ và quiz. Mới đến? Mở Học tập → Bắt đầu.',
      zh: '线段树、树状数组、并查集、树剖、点分治、最短路、LCA、SCC/2-SAT、网络流、匹配、哈希、KMP、后缀数组、AC 自动机、状压/数位/树形 DP、斜率优化、FFT、数论等，每篇附 C++ 代码与小测。新用户请打开 学习 → 新手入门。',
    },
  },
  {
    id: 'curriculum-exercises',
    date: '2026-12-17',
    tag: 'feature',
    action: 'curriculum',
    title: {
      en: 'School curriculum 1–12, graded exercises and a test generator',
      vi: 'Kiến thức phổ thông lớp 1–12, bài tập có chấm và công cụ sinh test',
      zh: '1–12 年级基础课程、批改习题与数据生成器',
    },
    summary: {
      en: 'Browse every grade of the 2018 curriculum, then practise math, physics and chemistry: submit your working (typed or a photo) and the tutor grades it step by step. Advanced topics now include chemistry, the CS roadmap goes from basics to world class, and a new tool generates test data.',
      vi: 'Xem kiến thức từng khối lớp theo chương trình GDPT 2018, rồi luyện bài Toán, Lý, Hóa: nộp lời giải (gõ hoặc chụp ảnh) để gia sư chấm từng bước. Chuyên đề nâng cao có thêm Hóa học, lộ trình Tin học đi từ cơ bản đến đẳng cấp thế giới, và có thêm công cụ sinh test.',
      zh: '按 2018 课程浏览各年级知识，然后练习数理化：提交解答（文字或照片），导师逐步批改。进阶专题新增化学，信息学路线从入门到世界级，并新增测试数据生成工具。',
    },
  },
  {
    id: 'leaderboard',
    date: '2026-12-17',
    tag: 'feature',
    action: 'leaderboard',
    title: {
      en: 'Leaderboard, profiles, quizzes and 9 new problems',
      vi: 'Bảng xếp hạng, hồ sơ cá nhân, quiz và 9 bài code mới',
      zh: '排行榜、个人主页、测验和 9 道新题',
    },
    summary: {
      en: 'Code is now judged on the server and every submission is saved. Earn points from solved problems, lectures and end-of-lecture quizzes, collect badges, follow the learning roadmaps and climb the weekly leaderboard.',
      vi: 'Bài code giờ được chấm trên máy chủ và lưu lại mọi bài nộp. Ghi điểm từ bài code, bài giảng và quiz cuối bài, nhận huy hiệu, đi theo lộ trình học và leo bảng xếp hạng tuần.',
      zh: '代码现在在服务器上评测，并保存每次提交。通过解题、学习课程和课后测验得分，收集徽章，跟随学习路线，冲上每周排行榜。',
    },
  },
  {
    id: 'search-daily',
    date: '2026-12-17',
    tag: 'tip',
    action: 'lectures-math',
    title: {
      en: 'Quick search, daily challenge and lecture progress',
      vi: 'Tìm kiếm nhanh, thử thách mỗi ngày và tiến độ bài giảng',
      zh: '快速搜索、每日挑战与讲义进度',
    },
    summary: {
      en: 'Press Ctrl + K to jump to any lecture, problem, tool or formula. Mark lectures as studied to fill your progress bar, and try three new tasks every day on the home page.',
      vi: 'Nhấn Ctrl + K để tìm ngay bài giảng, bài code, công cụ hay công thức. Đánh dấu bài giảng đã học để xem tiến độ, và làm ba thử thách mới mỗi ngày ở trang chủ.',
      zh: '按 Ctrl + K 即可搜索讲义、编程题、工具或公式。将讲义标记为已学来查看进度，并在首页完成每天三个新任务。',
    },
  },
  {
    id: 'lectures',
    date: '2026-12-17',
    tag: 'feature',
    action: 'lectures-cs',
    title: {
      en: 'New: Lectures for computer science, mathematics and physics',
      vi: 'Mới: khu Bài giảng Tin học, Toán học và Vật lý',
      zh: '新增：信息学、数学与物理讲义',
    },
    summary: {
      en: '32 lectures: STL, prefix and suffix sums, backtracking, DP, graphs and convex hulls; key theorems and lemmas; classical, theoretical and quantum physics. Content is in Vietnamese for now.',
      vi: '32 bài giảng: STL, prefix/suffix, quay lui, quy hoạch động, đồ thị, bao lồi; các định lý, bổ đề, công thức Toán; Vật lý cổ điển, lý thuyết và lượng tử.',
      zh: '32 篇讲义：STL、前后缀和、回溯、动态规划、图论、凸包；数学定理与公式；经典、理论与量子物理。内容目前为越南语。',
    },
  },
  {
    id: 'code-practice',
    date: '2026-12-17',
    tag: 'feature',
    action: 'practice',
    title: {
      en: 'Code practice with an automatic judge',
      vi: 'Bài tập có chấm bài tự động',
      zh: '带自动评测的编程练习',
    },
    summary: {
      en: 'Solve 12 programming problems checked against hidden tests. Write your code first; you choose the language (C++, Python, C or JavaScript) when you submit.',
      vi: 'Giải 12 bài lập trình được chấm bằng bộ test ẩn. Viết code trước, khi nộp bài mới chọn ngôn ngữ (C++, Python, C hoặc JavaScript).',
      zh: '完成 12 道编程题，由隐藏测试自动评测。先写代码，提交时再选择语言（C++、Python、C 或 JavaScript）。',
    },
  },
  {
    id: 'math-tools',
    date: '2026-12-17',
    tag: 'feature',
    action: 'geometry',
    title: {
      en: 'Three new math tools: geometry board, numeric solver, LaTeX calculus',
      vi: 'Ba công cụ Toán mới: Vẽ hình, Giải số, Giải tích LaTeX',
      zh: '三个新数学工具：几何画板、数值求解、LaTeX 微积分',
    },
    summary: {
      en: 'Build GeoGebra-style constructions, solve equations and systems numerically, and type LaTeX to get derivatives, antiderivatives, limits and Taylor series.',
      vi: 'Dựng hình như GeoGebra, giải phương trình và hệ phương trình bằng số, gõ LaTeX để tính đạo hàm, nguyên hàm, giới hạn và khai triển Taylor.',
      zh: '像 GeoGebra 一样作图，数值求解方程与方程组，输入 LaTeX 求导数、原函数、极限和泰勒展开。',
    },
  },
  {
    id: 'home-and-areas',
    date: '2026-12-17',
    tag: 'feature',
    action: 'samples',
    title: {
      en: 'A new home page and areas menu',
      vi: 'Trang chủ mới và menu theo khu vực',
      zh: '全新首页与分区菜单',
    },
    summary: {
      en: 'Principia is now organised into Learn, Library and Tools. Open an area from the menu and switch between its pages from the bar under the header.',
      vi: 'Principia giờ chia thành Học tập, Thư viện và Công cụ. Mở một khu vực từ menu, rồi chuyển qua lại các trang trong khu vực bằng thanh ngay dưới đầu trang.',
      zh: 'Principia 现在分为学习、资料库和工具三个区域。从菜单打开一个区域，再用页眉下方的栏在区域内切换页面。',
    },
  },
  {
    id: 'themes',
    date: '2026-12-16',
    tag: 'feature',
    title: {
      en: 'Dark mode and three study palettes',
      vi: 'Chế độ tối và ba bảng màu học tập',
      zh: '深色模式和三种学习配色',
    },
    summary: {
      en: 'Use the Theme button to switch between light and dark, and pick Cobalt Observatory, Botanical Lab or Archival Manuscript. Your choice is remembered.',
      vi: 'Bấm nút Giao diện để chuyển sáng/tối và chọn Cobalt Observatory, Botanical Lab hoặc Archival Manuscript. Lựa chọn của bạn được ghi nhớ.',
      zh: '点击“主题”按钮切换浅色/深色，并选择 Cobalt Observatory、Botanical Lab 或 Archival Manuscript。你的选择会被记住。',
    },
  },
  {
    id: 'account-dialog',
    date: '2026-12-16',
    tag: 'update',
    action: 'account',
    title: {
      en: 'One Account button with an AI Usage tab',
      vi: 'Một nút Tài khoản, có thêm tab Mức dùng AI',
      zh: '统一的账户按钮，新增 AI 用量标签',
    },
    summary: {
      en: 'Sign in and sign up now live in one dialog. The AI Usage tab shows whether the tutor is ready and how many AI requests you have made.',
      vi: 'Đăng nhập và đăng ký giờ nằm chung một hộp. Tab Mức dùng AI cho biết gia sư đã sẵn sàng chưa và bạn đã gọi AI bao nhiêu lần.',
      zh: '登录和注册现在位于同一个对话框。“AI 用量”标签显示导师是否就绪以及你发出的 AI 请求次数。',
    },
  },
  {
    id: 'graph-lab',
    date: '2026-12-15',
    tag: 'update',
    action: 'graph',
    title: {
      en: 'Graph lab: tangents, roots and integrals',
      vi: 'Phòng đồ thị: tiếp tuyến, nghiệm và tích phân',
      zh: '函数实验室：切线、零点与积分',
    },
    summary: {
      en: 'Plot up to three functions, drag a tangent point, shade a definite integral and read the roots instantly.',
      vi: 'Vẽ tối đa ba hàm số, kéo điểm tiếp tuyến, tô miền tích phân xác định và đọc ngay các nghiệm.',
      zh: '最多绘制三个函数，拖动切点，给定积分着色，并即时读出零点。',
    },
  },
  {
    id: 'code-lab',
    date: '2026-12-15',
    tag: 'update',
    action: 'compiler',
    title: {
      en: 'Code lab with automatic tests',
      vi: 'Phòng lập trình có bộ test tự động',
      zh: '带自动测试的编程实验室',
    },
    summary: {
      en: 'Write Python, C++, C or JavaScript, feed custom input and check your solution against test cases before asking the tutor to debug.',
      vi: 'Viết Python, C++, C hoặc JavaScript, nhập dữ liệu tuỳ chỉnh và kiểm tra lời giải với bộ test trước khi nhờ gia sư gỡ lỗi.',
      zh: '编写 Python、C++、C 或 JavaScript，输入自定义数据，并在请导师调试前用测试用例检验你的解答。',
    },
  },
  {
    id: 'tip-smaller-hint',
    date: '2026-12-14',
    tag: 'tip',
    action: 'studio',
    title: {
      en: 'Stuck? Ask for a smaller hint',
      vi: 'Bí bài? Hãy xin gợi ý nhỏ hơn',
      zh: '卡住了？请求更小的提示',
    },
    summary: {
      en: 'Switching the guidance style to "Scaffolding" breaks each milestone into tinier questions. It is the fastest way to get unstuck without seeing the answer.',
      vi: 'Chuyển phong cách hướng dẫn sang "Chia nhỏ" để mỗi mốc được tách thành những câu hỏi nhỏ hơn. Đây là cách nhanh nhất để gỡ bí mà không phải xem đáp án.',
      zh: '把引导风格切换为“脚手架式”，每个里程碑会被拆成更小的问题。这是不看答案也能摆脱卡顿的最快方法。',
    },
  },
];

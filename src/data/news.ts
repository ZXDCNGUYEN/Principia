/**
 * Posts shown in "News & updates" on the home page (newest first).
 * To publish a new post, add an object at the top of NEWS_POSTS.
 * `action` (optional) is the page the post's button opens.
 */
import type { Lang } from '../i18n/core';

export type NewsTag = 'feature' | 'update' | 'tip';
export type NewsAction = 'studio' | 'history' | 'samples' | 'formulas' | 'graph' | 'compiler' | 'account';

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

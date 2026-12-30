import type { Lang } from '../../i18n/core';

const vi = {
  title: 'Chat AI', newChat: 'Chat mới', chats: 'Cuộc trò chuyện', noChats: 'Chưa có cuộc trò chuyện nào.', close: 'Đóng', cancel: 'Huỷ', save: 'Lưu',
  del: 'Xoá', confirmDel: 'Bấm lần nữa để xoá', hello: 'Chào bạn, hôm nay học gì nào?', helloName: 'Chào {n}, hôm nay học gì nào?',
  sub: 'Gõ câu hỏi, dán đề bài, gửi ảnh hoặc file PDF, Word. Toán, Lý, Hóa, Tin đều được.',
  placeholder: 'Hỏi bất cứ điều gì…', send: 'Gửi', stop: 'Dừng', attach: 'Thêm ảnh hoặc file', symbols: 'Ký hiệu toán', removeItem: 'Bỏ {n}',
  imageOnly: 'Xem giúp mình ảnh này.', fileOnly: 'Đọc giúp mình file này.', guide: 'Gợi ý từng bước', answer: 'Giải chi tiết', modeLabel: 'Cách trả lời',
  guideTip: 'AI gợi ý để bạn tự làm ra', answerTip: 'AI viết luôn lời giải đầy đủ', deep: 'Nghĩ kỹ', deepTip: 'Cho bài khó, trả lời lâu hơn',
  hint: 'Gợi ý thêm', concept: 'Giải thích kiến thức', reveal: 'Xem lời giải', similar: 'Cho bài tương tự', making: 'Đang soạn bài…', graph: 'Vẽ đồ thị',
  thinking: 'Đang trả lời', thinkingDeep: 'Đang nghĩ kỹ, có thể mất khoảng một phút…', waited: (n: number) => `${n} giây`, copy: 'Chép', copied: 'Đã chép', retry: 'Thử lại', again: 'Trả lời lại', edit: 'Sửa câu hỏi', editSend: 'Gửi lại',
  speak: 'Đọc to', speakStop: 'Dừng đọc', keep: 'Lưu vào thư viện', kept: 'Đã lưu, bấm để bỏ lưu', dictate: 'Nói', dictateStop: 'Dừng nói', solved: 'Bạn đã giải xong bài này!',
  details: 'Các bước', formula: 'Công thức', notes: 'Ghi chú của bạn', notesHint: 'Nháp tại đây…', exportNotes: 'Tải về', noSteps: 'Các bước sẽ hiện ở đây khi bạn hỏi một bài tập.',
  foot: 'AI có thể sai, bạn nên kiểm tra lại kết quả quan trọng.', drop: 'Thả ảnh hoặc file vào đây', you: 'Bạn', image: 'Ảnh đã gửi', view: 'Xem ảnh lớn',
  reading: 'Đang đọc file…', filesFull: 'Mỗi tin nhắn gửi được tối đa 6 ảnh và 5 file.',
  fileErr: {
    type: 'Chưa đọc được loại file này. Bạn gửi ảnh, PDF, Word (.docx) hoặc file chữ nhé.', size: 'File quá lớn. PDF tối đa 8 MB, Word 20 MB, file chữ 2 MB.',
    read: 'Không đọc được file này, bạn thử file khác nhé.', empty: 'File này không có chữ để đọc.', busy: 'AI đang bận nên chưa đọc được PDF, bạn thử lại sau ít phút.',
  },
  search: 'Tìm trong các chat', noMatch: 'Không tìm thấy chat nào.', library: 'Thư viện', projects: 'Dự án', newProject: 'Dự án mới', pinned: 'Đã ghim',
  today: 'Hôm nay', yesterday: 'Hôm qua', week: '7 ngày qua', older: 'Cũ hơn', more: 'Tuỳ chọn cho {n}', pin: 'Ghim', unpin: 'Bỏ ghim', rename: 'Đổi tên', moveTo: 'Chuyển vào dự án', noProject: 'Không thuộc dự án nào',
  personal: 'Cá nhân hoá', personalHint: 'AI sẽ nhớ điều này trong mọi cuộc trò chuyện.', personalPh: 'Ví dụ: Mình học lớp 11 chuyên Tin, đang ôn học sinh giỏi. Trả lời ngắn gọn, ví dụ bằng C++.',
  temp: 'Chat tạm thời', tempOn: 'Chat này không được lưu lại và không tính điểm.', projName: 'Tên dự án', projNamePh: 'Ví dụ: Ôn thi HSG Lý 11',
  projInstr: 'Hướng dẫn cho AI', projInstrPh: 'Ví dụ: Mình đang ôn phần điện trường. Hãy hỏi mình trước khi đưa công thức.', projFiles: 'Tài liệu', projFilesHint: 'AI dùng các tài liệu này trong mọi chat của dự án. Tối đa {n} file.',
  addFile: 'Thêm file', projChats: 'Chat trong dự án', projEmpty: 'Chưa có chat nào. Gõ câu hỏi ở trên để bắt đầu.', delProject: 'Xoá dự án', delProjectHint: 'Các chat vẫn được giữ lại.', projMax: 'Bạn đã có tối đa {n} dự án.',
  images: 'Ảnh', files: 'Tài liệu', answers: 'Câu trả lời đã lưu', libHint: 'Mọi ảnh và file bạn đã gửi, cùng các câu trả lời bạn lưu lại.', noImages: 'Ảnh bạn gửi trong chat sẽ hiện ở đây.', noFiles: 'File bạn gửi trong chat hoặc thêm vào dự án sẽ hiện ở đây.', noAnswers: 'Bấm biểu tượng dấu trang dưới một câu trả lời để lưu vào đây.',
  libFull: 'Khi đầy bộ nhớ, ảnh trong các chat cũ nhất sẽ tự xoá.', openChat: 'Mở chat', useNew: 'Hỏi về mục này', unsave: 'Bỏ lưu', savedLocal: 'Đang lưu trên máy này. Đăng nhập để dùng ở mọi nơi.',
  starters: [
    ['Giải thích dễ hiểu', 'Giải thích đạo hàm là gì bằng một ví dụ đời thường.'],
    ['Làm bài Vật lý', 'Một vật được ném lên thẳng đứng với vận tốc 20 m/s. Vật lên cao nhất bao nhiêu mét? Lấy g = 10 m/s².'],
    ['Cân bằng phương trình', 'Hướng dẫn mình cân bằng phương trình Fe + HNO₃ → Fe(NO₃)₃ + NO + H₂O.'],
    ['Học thuật toán', 'Tìm kiếm nhị phân hoạt động thế nào? Cho mình code C++ mẫu.'],
  ] as Array<[string, string]>,
};

export type ChatCopy = typeof vi;

const en: ChatCopy = {
  title: 'AI chat', newChat: 'New chat', chats: 'Chats', noChats: 'No chats yet.', close: 'Close', cancel: 'Cancel', save: 'Save',
  del: 'Delete', confirmDel: 'Click again to delete', hello: 'Hi! What are we learning today?', helloName: 'Hi {n}! What are we learning today?',
  sub: 'Type a question, paste a problem, or send a photo, PDF or Word file. Maths, physics, chemistry and informatics.',
  placeholder: 'Ask anything…', send: 'Send', stop: 'Stop', attach: 'Add photos or files', symbols: 'Math symbols', removeItem: 'Remove {n}',
  imageOnly: 'Please look at this photo.', fileOnly: 'Please read this file.', guide: 'Step-by-step hints', answer: 'Full solution', modeLabel: 'How to answer',
  guideTip: 'The AI gives hints so you solve it yourself', answerTip: 'The AI writes the whole solution', deep: 'Think harder', deepTip: 'For hard problems, takes longer',
  hint: 'Another hint', concept: 'Explain the idea', reveal: 'Show the solution', similar: 'Similar problem', making: 'Writing a problem…', graph: 'Plot graph',
  thinking: 'Replying', thinkingDeep: 'Thinking hard, this can take about a minute…', waited: (n: number) => `${n}s`, copy: 'Copy', copied: 'Copied', retry: 'Try again', again: 'Answer again', edit: 'Edit question', editSend: 'Send again',
  speak: 'Read aloud', speakStop: 'Stop reading', keep: 'Save to library', kept: 'Saved, click to remove', dictate: 'Dictate', dictateStop: 'Stop dictating', solved: 'You solved this problem!',
  details: 'Steps', formula: 'Formula', notes: 'Your notes', notesHint: 'Scratch space…', exportNotes: 'Download', noSteps: 'Steps appear here when you ask about an exercise.',
  foot: 'AI can make mistakes. Check important results.', drop: 'Drop photos or files here', you: 'You', image: 'Sent photo', view: 'View full image',
  reading: 'Reading the file…', filesFull: 'Each message can hold up to 6 photos and 5 files.',
  fileErr: {
    type: 'This file type is not supported. Send a photo, PDF, Word (.docx) or text file.', size: 'The file is too large. Limits: PDF 8 MB, Word 20 MB, text 2 MB.',
    read: 'This file could not be read. Try another one.', empty: 'This file has no text to read.', busy: 'The AI is busy and could not read the PDF. Try again in a few minutes.',
  },
  search: 'Search chats', noMatch: 'No chats found.', library: 'Library', projects: 'Projects', newProject: 'New project', pinned: 'Pinned',
  today: 'Today', yesterday: 'Yesterday', week: 'Last 7 days', older: 'Older', more: 'Options for {n}', pin: 'Pin', unpin: 'Unpin', rename: 'Rename', moveTo: 'Move to project', noProject: 'No project',
  personal: 'Personalise', personalHint: 'The AI keeps this in mind in every chat.', personalPh: 'E.g. I am in grade 11 and training for olympiads. Keep answers short and use C++ examples.',
  temp: 'Temporary chat', tempOn: 'This chat is not saved and earns no points.', projName: 'Project name', projNamePh: 'E.g. Physics olympiad prep',
  projInstr: 'Instructions for the AI', projInstrPh: 'E.g. I am revising electric fields. Ask me before giving a formula.', projFiles: 'Files', projFilesHint: 'The AI uses these files in every chat of this project. Up to {n} files.',
  addFile: 'Add files', projChats: 'Chats in this project', projEmpty: 'No chats yet. Type a question above to start.', delProject: 'Delete project', delProjectHint: 'Its chats are kept.', projMax: 'You have reached the limit of {n} projects.',
  images: 'Photos', files: 'Files', answers: 'Saved answers', libHint: 'Every photo and file you sent, and the answers you saved.', noImages: 'Photos you send in chats appear here.', noFiles: 'Files you send in chats or add to projects appear here.', noAnswers: 'Press the bookmark under a reply to save it here.',
  libFull: 'When storage is full, photos in the oldest chats are removed.', openChat: 'Open chat', useNew: 'Ask about this', unsave: 'Remove', savedLocal: 'Saved on this device. Sign in to use it anywhere.',
  starters: [
    ['Explain it simply', 'Explain what a derivative is with an everyday example.'],
    ['Physics problem', 'A ball is thrown straight up at 20 m/s. How high does it go? Use g = 10 m/s².'],
    ['Balance an equation', 'Guide me through balancing Fe + HNO₃ → Fe(NO₃)₃ + NO + H₂O.'],
    ['Learn an algorithm', 'How does binary search work? Show me sample C++ code.'],
  ],
};

const zh: ChatCopy = {
  title: 'AI 对话', newChat: '新对话', chats: '对话记录', noChats: '还没有对话。', close: '关闭', cancel: '取消', save: '保存',
  del: '删除', confirmDel: '再点一次确认删除', hello: '你好！今天学什么？', helloName: '{n}，你好！今天学什么？',
  sub: '输入问题、粘贴题目，或发送照片、PDF、Word 文件。数学、物理、化学、信息学都可以。',
  placeholder: '随便问…', send: '发送', stop: '停止', attach: '添加图片或文件', symbols: '数学符号', removeItem: '移除 {n}',
  imageOnly: '请帮我看看这张图片。', fileOnly: '请帮我读一下这个文件。', guide: '逐步提示', answer: '完整解答', modeLabel: '回答方式',
  guideTip: 'AI 给出提示，由你自己解出', answerTip: 'AI 直接写出完整解答', deep: '深入思考', deepTip: '适合难题，耗时更长',
  hint: '再给提示', concept: '讲解知识点', reveal: '查看解答', similar: '类似题目', making: '正在出题…', graph: '画图像',
  thinking: '正在回答', thinkingDeep: '正在深入思考，可能需要约一分钟…', waited: (n: number) => `${n} 秒`, copy: '复制', copied: '已复制', retry: '重试', again: '重新回答', edit: '修改问题', editSend: '重新发送',
  speak: '朗读', speakStop: '停止朗读', keep: '保存到资料库', kept: '已保存，点击取消', dictate: '语音输入', dictateStop: '停止语音输入', solved: '你解出了这道题！',
  details: '步骤', formula: '公式', notes: '你的笔记', notesHint: '草稿…', exportNotes: '下载', noSteps: '提问习题后，步骤会显示在这里。',
  foot: 'AI 可能出错，重要结果请自行核对。', drop: '把图片或文件拖到这里', you: '你', image: '已发送的图片', view: '查看大图',
  reading: '正在读取文件…', filesFull: '每条消息最多 6 张图片和 5 个文件。',
  fileErr: {
    type: '不支持该文件类型，请发送图片、PDF、Word（.docx）或文本文件。', size: '文件太大。PDF 上限 8 MB，Word 20 MB，文本 2 MB。',
    read: '无法读取该文件，请换一个试试。', empty: '该文件没有可读取的文字。', busy: 'AI 正忙，暂时无法读取 PDF，请几分钟后再试。',
  },
  search: '搜索对话', noMatch: '没有找到对话。', library: '资料库', projects: '项目', newProject: '新建项目', pinned: '已置顶',
  today: '今天', yesterday: '昨天', week: '过去 7 天', older: '更早', more: '{n} 的选项', pin: '置顶', unpin: '取消置顶', rename: '重命名', moveTo: '移到项目', noProject: '不属于任何项目',
  personal: '个性化', personalHint: 'AI 会在所有对话中记住这些内容。', personalPh: '例如：我读高二，正在准备竞赛。回答简短一些，用 C++ 举例。',
  temp: '临时对话', tempOn: '此对话不会保存，也不计积分。', projName: '项目名称', projNamePh: '例如：物理竞赛复习',
  projInstr: '给 AI 的说明', projInstrPh: '例如：我在复习电场，给公式前请先问我。', projFiles: '资料', projFilesHint: 'AI 会在该项目的所有对话中使用这些资料，最多 {n} 个文件。',
  addFile: '添加文件', projChats: '项目中的对话', projEmpty: '还没有对话，在上方输入问题开始。', delProject: '删除项目', delProjectHint: '其中的对话会保留。', projMax: '最多只能创建 {n} 个项目。',
  images: '图片', files: '文件', answers: '已保存的回答', libHint: '你发送过的所有图片和文件，以及保存的回答。', noImages: '你在对话中发送的图片会显示在这里。', noFiles: '你在对话中发送或添加到项目的文件会显示在这里。', noAnswers: '点击回答下方的书签即可保存到这里。',
  libFull: '存储空间不足时，最早对话中的图片会被自动删除。', openChat: '打开对话', useNew: '就此提问', unsave: '取消保存', savedLocal: '仅保存在本设备。登录后可在任何设备使用。',
  starters: [
    ['通俗讲解', '用生活中的例子解释什么是导数。'],
    ['物理题', '以 20 m/s 竖直上抛一物体，最高能到多少米？取 g = 10 m/s²。'],
    ['配平方程式', '教我配平 Fe + HNO₃ → Fe(NO₃)₃ + NO + H₂O。'],
    ['学习算法', '二分查找是怎么工作的？给我一段 C++ 示例代码。'],
  ],
};

export const CHAT_COPY: Record<Lang, ChatCopy> = { vi, en, zh };
export const fill = (text: string, n: string | number) => text.replace('{n}', () => String(n));

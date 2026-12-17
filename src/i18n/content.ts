/**
 * Localized versions of curated content (sample problems, formula cards,
 * graph presets, compiler templates and math-symbol tooltips).
 * English lives in the original data files; only overrides are stored here.
 * LaTeX inside problem texts is kept identical across languages.
 */
import type { FormulaReferenceItem, StemSampleProblem } from '../data/stemSamples';
import type { Lang } from './core';

type SampleText = Pick<StemSampleProblem, 'title' | 'level' | 'problemText'>;
type FormulaText = Pick<FormulaReferenceItem, 'name' | 'whenToUse'>;

const SAMPLE_TEXT: Record<Exclude<Lang, 'en'>, Record<string, SampleText>> = {
  vi: {
    'calc-related-rates': {
      title: 'Tốc độ liên quan trong bể hình nón',
      level: 'Giải tích nâng cao · Đạo hàm',
      problemText:
        'Nước được bơm vào một bể hình nón đặt ngược có chiều cao $12\\text{ m}$ và bán kính đáy $4\\text{ m}$ với tốc độ $3\\text{ m}^3/\\text{min}$. Mực nước dâng lên nhanh như thế nào khi nước sâu $6\\text{ m}$?',
    },
    'math-geo-triangle-area': {
      title: 'Diện tích tam giác biết ba cạnh',
      level: 'Hình học phẳng · Tam giác',
      problemText:
        'Tam giác có ba cạnh $a = 13$, $b = 14$, $c = 15$. Tính diện tích, bán kính $R$ đường tròn ngoại tiếp và bán kính $r$ đường tròn nội tiếp.',
    },
    'math-geo-circle-tangent': {
      title: 'Tiếp tuyến của đường tròn',
      level: 'Hình học giải tích · Đường tròn',
      problemText:
        'Viết phương trình các tiếp tuyến của đường tròn $(x-1)^2 + (y+2)^2 = 25$ đi qua điểm $M(8, -1)$.',
    },
    'math-num-gcd-diophantine': {
      title: 'Phương trình Diophantine bậc nhất',
      level: 'Số học · ƯCLN & Bézout',
      problemText: 'Tìm mọi nghiệm nguyên của $21x + 35y = 14$. Sau đó tìm nghiệm có $x$ dương nhỏ nhất.',
    },
    'math-num-modular': {
      title: 'Hai chữ số tận cùng của một lũy thừa',
      level: 'Số học · Đồng dư',
      problemText: 'Tìm hai chữ số tận cùng của $7^{2026}$, tức là tính $7^{2026} \\bmod 100$.',
    },
    'math-alg-quadratic-system': {
      title: 'Hệ phương trình đối xứng',
      level: 'Đại số · Hệ phương trình & Vi-ét',
      problemText: 'Giải hệ $x + y = 5$, $x^2 + y^2 = 13$ trên tập số thực.',
    },
    'calc-int-by-parts': {
      title: 'Tích phân xác định bằng đổi biến & từng phần',
      level: 'Giải tích II · Tích phân',
      problemText:
        'Tính tích phân xác định $\\int_0^1 x e^{2x} \\, dx$ mà không dùng máy tính, trình bày rõ từng phép biến đổi.',
    },
    'phys-inclined-plane': {
      title: 'Vật trên mặt phẳng nghiêng có ma sát',
      level: 'Cơ học cổ điển · Động lực học',
      problemText:
        'Một vật khối lượng $5.0\\text{ kg}$ được thả không vận tốc đầu trên mặt phẳng nghiêng $30^\\circ$ với hệ số ma sát trượt $\\mu_k = 0.25$. Tìm gia tốc của vật khi trượt xuống (lấy $g = 9.8\\text{ m/s}^2$).',
    },
    'phys-conservation-collision': {
      title: 'Va chạm con lắc thử đạn',
      level: 'Cơ học · Động lượng & Năng lượng',
      problemText:
        'Một viên đạn $12\\text{ g}$ bay ngang với tốc độ $420\\text{ m/s}$ cắm vào một khối gỗ $2.4\\text{ kg}$ treo bằng dây nhẹ. Hệ khối gỗ–đạn lên tới độ cao cực đại $h$ bằng bao nhiêu?',
    },
    'chem-limiting-reagent': {
      title: 'Chất phản ứng hết & hiệu suất',
      level: 'Hóa đại cương · Lượng pháp',
      problemText:
        'Khi $14.0\\text{ g}$ $\\text{N}_2$ phản ứng với $6.0\\text{ g}$ $\\text{H}_2$ theo phương trình $\\text{N}_2(g) + 3\\text{H}_2(g) \\rightarrow 2\\text{NH}_3(g)$, chất nào phản ứng hết và khối lượng $\\text{NH}_3$ theo lý thuyết là bao nhiêu gam?',
    },
    'chem-weak-acid-ph': {
      title: 'pH cân bằng của axit yếu',
      level: 'Cân bằng · Axit–Bazơ',
      problemText:
        'Tính pH của dung dịch axit axetic ($\\text{CH}_3\\text{COOH}$) $0.20\\text{ M}$ ở $25^\\circ\\text{C}$, biết $K_a = 1.8 \\times 10^{-5}$.',
    },
    'it-recurrence-bigo': {
      title: 'Hệ thức truy hồi chia để trị & Big-O',
      level: 'Giải thuật · Phân tích độ phức tạp',
      problemText:
        'Phân tích hệ thức thời gian chạy $T(n) = 2T(n/2) + n$ với điều kiện cơ sở $T(1) = 1$. Xác định cận tiệm cận chặt $\\Theta(\\cdot)$ bằng cây đệ quy hoặc Định lý thợ (Master Theorem).',
    },
    'it-cidr-subnetting': {
      title: 'Chia mạng con IPv4 CIDR & dải host',
      level: 'Mạng máy tính · Địa chỉ IP',
      problemText:
        'Cho khối IPv4 $192.168.10.0/26$, hãy tìm mặt nạ mạng con dạng thập phân có dấu chấm, số địa chỉ host dùng được, dải host hợp lệ và địa chỉ quảng bá.',
    },
  },
  zh: {
    'calc-related-rates': {
      title: '倒圆锥水箱的相关变化率',
      level: 'AP 微积分 BC · 导数',
      problemText:
        '水以 $3\\text{ m}^3/\\text{min}$ 的速率注入一个高 $12\\text{ m}$、底面半径 $4\\text{ m}$ 的倒圆锥形水箱。当水深为 $6\\text{ m}$ 时，水面上升的速度是多少？',
    },
    'math-geo-triangle-area': {
      title: '已知三边求三角形面积',
      level: '平面几何 · 三角形',
      problemText: '三角形三边为 $a = 13$、$b = 14$、$c = 15$。求其面积、外接圆半径 $R$ 和内切圆半径 $r$。',
    },
    'math-geo-circle-tangent': {
      title: '圆的切线',
      level: '解析几何 · 圆',
      problemText: '求过点 $M(8, -1)$ 且与圆 $(x-1)^2 + (y+2)^2 = 25$ 相切的直线方程。',
    },
    'math-num-gcd-diophantine': {
      title: '一次不定方程',
      level: '数论 · 最大公约数与裴蜀定理',
      problemText: '求 $21x + 35y = 14$ 的所有整数解，并求出 $x$ 为最小正数的解。',
    },
    'math-num-modular': {
      title: '幂的末两位',
      level: '数论 · 同余',
      problemText: '求 $7^{2026}$ 的末两位数字，即计算 $7^{2026} \\bmod 100$。',
    },
    'math-alg-quadratic-system': {
      title: '对称方程组',
      level: '代数 · 方程组与韦达定理',
      problemText: '在实数范围内解方程组 $x + y = 5$，$x^2 + y^2 = 13$。',
    },
    'calc-int-by-parts': {
      title: '用换元与分部积分求定积分',
      level: '微积分 II · 积分',
      problemText: '不使用计算器，求定积分 $\\int_0^1 x e^{2x} \\, dx$，并清楚写出每一步变换。',
    },
    'phys-inclined-plane': {
      title: '粗糙斜面上的物块',
      level: '经典力学 · 动力学',
      problemText:
        '一个 $5.0\\text{ kg}$ 的物块从静止开始在倾角 $30^\\circ$ 的斜面上释放，动摩擦因数 $\\mu_k = 0.25$。求物块沿斜面下滑的加速度（取 $g = 9.8\\text{ m/s}^2$）。',
    },
    'phys-conservation-collision': {
      title: '冲击摆碰撞',
      level: '力学 · 动量与能量',
      problemText:
        '一颗 $12\\text{ g}$ 的子弹以 $420\\text{ m/s}$ 水平射入用轻绳悬挂的 $2.4\\text{ kg}$ 木块并留在其中。木块与子弹组成的系统能摆到的最大高度 $h$ 是多少？',
    },
    'chem-limiting-reagent': {
      title: '限量反应物与产率',
      level: '普通化学 · 化学计量',
      problemText:
        '当 $14.0\\text{ g}$ $\\text{N}_2$ 与 $6.0\\text{ g}$ $\\text{H}_2$ 按 $\\text{N}_2(g) + 3\\text{H}_2(g) \\rightarrow 2\\text{NH}_3(g)$ 反应时，哪种反应物是限量反应物？$\\text{NH}_3$ 的理论产量是多少克？',
    },
    'chem-weak-acid-ph': {
      title: '弱酸平衡的 pH',
      level: '化学平衡 · 酸碱',
      problemText:
        '已知 $K_a = 1.8 \\times 10^{-5}$，计算 $25^\\circ\\text{C}$ 时 $0.20\\text{ M}$ 醋酸（$\\text{CH}_3\\text{COOH}$）溶液的 pH。',
    },
    'it-recurrence-bigo': {
      title: '分治递推式的 Big-O',
      level: '算法 · 复杂度分析',
      problemText:
        '分析运行时间递推式 $T(n) = 2T(n/2) + n$，基础情形 $T(1) = 1$。用递归树或主定理确定其紧渐近界 $\\Theta(\\cdot)$。',
    },
    'it-cidr-subnetting': {
      title: 'IPv4 CIDR 子网划分与主机范围',
      level: '计算机网络 · IP 编址',
      problemText:
        '给定 IPv4 地址块 $192.168.10.0/26$，求点分十进制形式的子网掩码、可用主机地址数量、有效主机范围以及广播地址。',
    },
  },
};

const FORMULA_TEXT: Record<Exclude<Lang, 'en'>, Record<string, FormulaText>> = {
  vi: {
    'calc-chain': { name: 'Quy tắc dây chuyền', whenToUse: 'Đạo hàm hàm hợp hoặc bài tốc độ liên quan dạng ẩn.' },
    'calc-ibp': { name: 'Tích phân từng phần', whenToUse: 'Tích phân tích của đa thức với hàm mũ hoặc lượng giác.' },
    'calc-ftc': {
      name: 'Định lý cơ bản của giải tích',
      whenToUse: 'Tính tích phân xác định khi đã biết một nguyên hàm F.',
    },
    'phys-n2l': { name: 'Định luật II Newton', whenToUse: 'Liên hệ hợp lực theo các trục đã chọn với gia tốc.' },
    'phys-energy': {
      name: 'Bảo toàn cơ năng',
      whenToUse: 'Liên hệ tốc độ và độ cao trước và sau chuyển động khi không có xung lực ngoài.',
    },
    'phys-momentum': {
      name: 'Bảo toàn động lượng',
      whenToUse: 'Va chạm và nổ trong hệ cô lập khi hợp ngoại lực bằng không.',
    },
    'chem-ideal-gas': {
      name: 'Phương trình khí lý tưởng',
      whenToUse: 'Chuyển đổi giữa áp suất, thể tích, nhiệt độ và số mol khí.',
    },
    'chem-ka': { name: 'Hằng số phân li axit', whenToUse: 'Tìm nồng độ H₃O⁺ cân bằng của axit yếu đơn chức.' },
    'chem-henderson': {
      name: 'Phương trình Henderson–Hasselbalch',
      whenToUse: 'Ước tính pH của dung dịch đệm gồm cặp axit–bazơ liên hợp.',
    },
    'it-master-theorem': {
      name: 'Định lý thợ (Master Theorem)',
      whenToUse: 'Tìm cận Big-O cho hệ thức chia để trị bằng cách so sánh f(n) với số hạng phân thủy.',
    },
    'it-cidr-hosts': {
      name: 'Số host IPv4 dùng được',
      whenToUse: 'Tính số địa chỉ host dùng được trong mạng con /p (trừ địa chỉ mạng và quảng bá).',
    },
    'it-demorgan': {
      name: 'Định luật De Morgan (logic Boolean)',
      whenToUse: 'Rút gọn điều kiện phủ định, cổng logic số và mệnh đề WHERE trong SQL.',
    },
  },
  zh: {
    'calc-chain': { name: '链式法则', whenToUse: '对复合函数求导，或处理隐式相关变化率。' },
    'calc-ibp': { name: '分部积分', whenToUse: '对多项式与指数或三角函数的乘积求积分。' },
    'calc-ftc': { name: '微积分基本定理', whenToUse: '已知原函数 F 时计算定积分。' },
    'phys-n2l': { name: '牛顿第二定律', whenToUse: '将所选坐标轴上的合力与线加速度联系起来。' },
    'phys-energy': { name: '机械能守恒', whenToUse: '在无外部冲量时联系运动前后的速度与高度。' },
    'phys-momentum': { name: '线动量守恒', whenToUse: '合外力为零的孤立碰撞与爆炸。' },
    'chem-ideal-gas': { name: '理想气体状态方程', whenToUse: '在气体压强、体积、温度和物质的量之间换算。' },
    'chem-ka': { name: '酸解离常数', whenToUse: '求一元弱酸的平衡水合氢离子浓度。' },
    'chem-henderson': { name: 'Henderson–Hasselbalch 方程', whenToUse: '估算含共轭酸碱对的缓冲溶液 pH。' },
    'it-master-theorem': { name: '主定理', whenToUse: '通过比较 f(n) 与分水岭项，求分治递推式的 Big-O 界。' },
    'it-cidr-hosts': { name: 'IPv4 可用主机数', whenToUse: '计算 /p 子网中的可用主机地址数（不含网络地址和广播地址）。' },
    'it-demorgan': { name: '德摩根定律（布尔逻辑）', whenToUse: '化简取反的条件表达式、数字逻辑门和 SQL WHERE 子句。' },
  },
};

const PRESET_TITLES: Record<Exclude<Lang, 'en'>, Record<string, string>> = {
  vi: {
    'cubic-tangent': 'Đường cong bậc ba & đạo hàm',
    'integral-x-exp': 'Diện tích dưới x·e^(0.5x)',
    'damped-oscillator': 'Dao động điều hòa tắt dần',
    'titration-sigmoid': 'Đường logistic / chuẩn độ',
    'bigo-growth': 'Tăng trưởng thuật toán: n·log₂(n) so với n²',
  },
  zh: {
    'cubic-tangent': '三次曲线与导数',
    'integral-x-exp': 'x·e^(0.5x) 下方的面积',
    'damped-oscillator': '阻尼简谐运动',
    'titration-sigmoid': 'Logistic / 滴定曲线',
    'bigo-growth': '算法增长：n·log₂(n) 与 n²',
  },
};

const TEMPLATE_TITLES: Record<Exclude<Lang, 'en'>, Record<string, string>> = {
  vi: {
    'py-binary-search': 'Tìm kiếm nhị phân',
    'cpp-dijkstra-or-fib': 'Lũy thừa nhanh (mod M)',
    'c-newton-sqrt': 'Căn bậc hai Newton–Raphson',
    'js-projectile': 'Tầm xa & độ cao cực đại của vật ném',
  },
  zh: {
    'py-binary-search': '二分查找',
    'cpp-dijkstra-or-fib': '快速幂（mod M）',
    'c-newton-sqrt': '牛顿迭代法求平方根',
    'js-projectile': '抛体射程与最高点',
  },
};

const SYMBOL_TITLES: Record<Exclude<Lang, 'en'>, Record<string, string>> = {
  vi: {
    Integral: 'Tích phân',
    Derivative: 'Đạo hàm',
    Limit: 'Giới hạn',
    'Square root': 'Căn bậc hai',
    Exponent: 'Số mũ',
    Pi: 'Số pi',
    Theta: 'Theta',
    Delta: 'Delta',
    'Big-O notation': 'Ký hiệu Big-O',
    'Logical negation': 'Phủ định logic',
    'Reaction or implication arrow': 'Mũi tên phản ứng hoặc kéo theo',
    'Equilibrium arrow': 'Mũi tên cân bằng',
  },
  zh: {
    Integral: '积分',
    Derivative: '导数',
    Limit: '极限',
    'Square root': '平方根',
    Exponent: '指数',
    Pi: '圆周率',
    Theta: 'Theta',
    Delta: 'Delta',
    'Big-O notation': 'Big-O 记号',
    'Logical negation': '逻辑非',
    'Reaction or implication arrow': '反应或蕴含箭头',
    'Equilibrium arrow': '平衡箭头',
  },
};

export function localizeSample(sample: StemSampleProblem, lang: Lang): StemSampleProblem {
  if (lang === 'en') return sample;
  const override = SAMPLE_TEXT[lang][sample.id];
  return override ? { ...sample, ...override } : sample;
}

export function localizeFormula(item: FormulaReferenceItem, lang: Lang): FormulaReferenceItem {
  if (lang === 'en') return item;
  const override = FORMULA_TEXT[lang][item.id];
  return override ? { ...item, ...override } : item;
}

export function localizePresetTitle(id: string, fallback: string, lang: Lang): string {
  if (lang === 'en') return fallback;
  return PRESET_TITLES[lang][id] ?? fallback;
}

export function localizeTemplateTitle(id: string, fallback: string, lang: Lang): string {
  if (lang === 'en') return fallback;
  return TEMPLATE_TITLES[lang][id] ?? fallback;
}

export function localizeSymbolTitle(title: string, lang: Lang): string {
  if (lang === 'en') return title;
  return SYMBOL_TITLES[lang][title] ?? title;
}

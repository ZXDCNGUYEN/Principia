/**
 * Question templates for every skill of the knowledge map. Each call makes a new question with
 * random numbers, its exact answer and a worked solution, so nothing depends on the AI.
 * `traps` are answers produced by a typical mistake; they let the site say what went wrong.
 */
export interface SkillQuestion {
  q: string;
  /** Expected numbers. */
  a: number[];
  /** The numbers have names (a, b, k, m…), so their order matters. */
  ordered?: boolean;
  /** The answer as shown to the student. */
  show: string;
  s: string;
  traps?: Array<{ v: number[]; why: string }>;
}

/** Small deterministic generator (mulberry32), so a question can be rebuilt from its seed. */
export class Rng {
  private x: number;
  constructor(seed: number) { this.x = seed >>> 0; }
  next(): number {
    this.x = (this.x + 0x6d2b79f5) >>> 0;
    let t = this.x;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(a: number, b: number): number { return a + Math.floor(this.next() * (b - a + 1)); }
  /** Integer in [-b, b] other than zero. */
  nz(b: number): number { const v = this.int(1, b); return this.next() < 0.5 ? -v : v; }
  pick<T>(list: readonly T[]): T { return list[this.int(0, list.length - 1)]; }
}

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const f = (n: number) => String(n).replace('.', '{,}');
/** n/d in lowest terms, as LaTeX. */
export function frac(n: number, d: number): string {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d) || 1;
  n /= g; d /= g;
  return d === 1 ? String(n) : `${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{${d}}`;
}
/** Signed term for the middle of a sum: "+ 3", "- 5". */
const sg = (n: number) => (n < 0 ? `- ${-n}` : `+ ${n}`);
const par = (n: number) => (n < 0 ? `(${n})` : `${n}`);
/** Polynomial from the highest power down: poly([1,-3,2]) = x^2 - 3x + 2. */
export function poly(c: number[], x = 'x'): string {
  let out = '';
  c.forEach((k, i) => {
    const p = c.length - 1 - i;
    if (!k) return;
    const body = `${Math.abs(k) === 1 && p > 0 ? '' : Math.abs(k)}${p > 1 ? `${x}^${p}` : p === 1 ? x : ''}`;
    out += out ? ` ${k < 0 ? '-' : '+'} ${body}` : `${k < 0 ? '-' : ''}${body}`;
  });
  return out || '0';
}
/** (x - r) written properly. */
const xm = (r: number, x = 'x') => (r === 0 ? x : `(${x} ${sg(-r)})`);
const fact = (n: number): number => (n < 2 ? 1 : n * fact(n - 1));
const A = (n: number, k: number) => fact(n) / fact(n - k);
const C = (n: number, k: number) => A(n, k) / fact(k);
const one = (n: number, unit = ''): Pick<SkillQuestion, 'a' | 'show'> => ({ a: [n], show: `$${f(n)}${unit}$` });
const rat = (n: number, d: number): Pick<SkillQuestion, 'a' | 'show'> => ({ a: [n / d], show: `$${frac(n, d)}$` });
const two = (x: number, y: number, kx = 'x_1', ky = 'x_2'): Pick<SkillQuestion, 'a' | 'show' | 'ordered'> => ({ a: [x, y], show: `$${kx}=${f(x)};\\ ${ky}=${f(y)}$`, ordered: kx !== 'x_1' && kx !== 'm' });
const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29], [12, 16, 20]] as const;
type Make = (r: Rng) => SkillQuestion;
const FR = ' Ghi phân số dạng $a/b$ nếu cần.';

export const TEMPLATES: Record<string, Make[]> = {
  'int-ops': [
    (r) => { const a = r.int(5, 30), b = r.int(5, 30), c = r.int(2, 9), d = r.int(2, 9); const v = -a - -b + -c * d; return { q: `Tính: $-${a} - (-${b}) + (-${c})\\cdot ${d}$.`, ...one(v), s: `$-${a} + ${b} - ${c * d} = ${v}$.`, traps: [{ v: [-a - b - c * d], why: 'Trừ một số âm phải thành cộng: $-(-b)=+b$.' }, { v: [-a + b + c * d], why: 'Tích của một số âm và một số dương là số âm.' }] }; },
    (r) => { const a = r.int(2, 9), b = r.int(2, 9), c = r.int(10, 40), d = r.int(3, 20); const v = a * b - (c - d); return { q: `Tính: $(-${a})\\cdot(-${b}) - (${c} - ${d})$.`, ...one(v), s: `$${a * b} - ${c - d < 0 ? `(${c - d})` : c - d} = ${v}$.`, traps: [{ v: [-a * b - (c - d)], why: 'Tích của hai số âm là số dương.' }, { v: [a * b - c - d], why: 'Bỏ ngoặc có dấu trừ đằng trước thì phải đổi dấu mọi số hạng trong ngoặc.' }] }; },
  ],
  'order-ops': [
    (r) => { const a = r.int(10, 40), b = r.int(2, 6), c = r.int(2, 5), d = r.int(2, 9); const v = a - b * c * c + d; return { q: `Tính: $${a} - ${b}\\cdot ${c}^2 + ${d}$.`, ...one(v), s: `Lũy thừa trước: $${c}^2=${c * c}$. Rồi nhân: $${b}\\cdot${c * c}=${b * c * c}$. Vậy $${a}-${b * c * c}+${d}=${v}$.`, traps: [{ v: [a - (b * c) ** 2 + d], why: 'Lũy thừa phải tính trước phép nhân.' }, { v: [(a - b) * c * c + d], why: 'Nhân phải làm trước phép trừ.' }] }; },
    (r) => { const b = r.int(2, 6), k = r.int(2, 6), c = r.int(3, 9), d = r.int(1, 8), e = r.int(2, 5); const a = b * k; const v = a / b * c - (d + e) * 2; return { q: `Tính: $${a} : ${b}\\cdot ${c} - (${d} + ${e})\\cdot 2$.`, ...one(v), s: `Nhân chia làm từ trái sang phải: $${a}:${b}=${k}$, $${k}\\cdot${c}=${k * c}$. Vậy $${k * c} - ${2 * (d + e)} = ${v}$.`, traps: [{ v: [a / (b * c) - (d + e) * 2], why: 'Phép nhân và phép chia làm lần lượt từ trái sang phải.' }] }; },
  ],
  'gcd-lcm': [
    (r) => { const g = r.int(3, 12), [m, n] = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [2, 7], [3, 7]]); return { q: `Tìm ƯCLN của $${g * m}$ và $${g * n}$.`, ...one(g), s: `$${g * m}=${g}\\cdot${m}$, $${g * n}=${g}\\cdot${n}$, mà $${m}$ và $${n}$ nguyên tố cùng nhau nên ƯCLN bằng $${g}$.`, traps: [{ v: [g * m * n], why: 'Đây là BCNN, đề hỏi ƯCLN.' }] }; },
    (r) => { const g = r.int(2, 8), [m, n] = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [2, 7]]); return { q: `Hai đèn chớp cùng lúc rồi cứ $${g * m}$ giây và $${g * n}$ giây lại chớp một lần. Sau ít nhất bao nhiêu giây hai đèn lại chớp cùng lúc?`, ...one(g * m * n), s: `Cần tìm BCNN$(${g * m},${g * n}) = ${g}\\cdot${m}\\cdot${n} = ${g * m * n}$.`, traps: [{ v: [g * m * g * n], why: 'Tích hai số là bội chung nhưng chưa phải bội chung nhỏ nhất.' }, { v: [g], why: 'Đây là ƯCLN, bài này cần BCNN.' }] }; },
  ],
  fraction: [
    (r) => { const b = r.int(2, 7); let d = r.int(3, 9); if (d === b) d++; const a = r.int(1, b * 2 - 1), c = r.int(1, d - 1); const n = a * d - c * b; return { q: `Tính: $\\frac{${a}}{${b}} - \\frac{${c}}{${d}}$.${FR}`, ...rat(n, b * d), s: `Quy đồng: $\\frac{${a * d}}{${b * d}} - \\frac{${c * b}}{${b * d}} = ${frac(n, b * d)}$.`, traps: [{ v: [(a - c) / (b - d)], why: 'Không được trừ tử với tử, mẫu với mẫu. Phải quy đồng mẫu trước.' }] }; },
    (r) => { const a = r.int(1, 7), b = r.int(2, 8), c = r.int(1, 7), d = r.int(2, 9); return { q: `Tính: $\\frac{${a}}{${b}} : \\frac{${c}}{${d}}$.${FR}`, ...rat(a * d, b * c), s: `$\\frac{${a}}{${b}}\\cdot\\frac{${d}}{${c}} = ${frac(a * d, b * c)}$.`, traps: [{ v: [(a * c) / (b * d)], why: 'Chia cho phân số là nhân với phân số nghịch đảo.' }] }; },
  ],
  percent: [
    (r) => { const p = r.pick([10, 20, 25, 30, 40]), k = r.int(4, 20) * 20; const v = (k * (100 - p)) / 100; return { q: `Một món hàng giá $${k}$ nghìn đồng được giảm $${p}\\%$. Giá sau khi giảm là bao nhiêu nghìn đồng?`, ...one(v), s: `$${k}\\cdot\\frac{${100 - p}}{100} = ${v}$ (nghìn đồng).`, traps: [{ v: [(k * p) / 100], why: 'Đây là số tiền được giảm, chưa phải giá sau khi giảm.' }, { v: [k - p], why: 'Giảm theo phần trăm của giá, không phải trừ thẳng số phần trăm.' }] }; },
    (r) => { const p = r.pick([10, 20, 25, 50]), k = r.int(3, 15) * 20; const after = (k * (100 + p)) / 100; return { q: `Sau khi tăng $${p}\\%$, số học sinh của một trường là $${after}$. Trước khi tăng, trường có bao nhiêu học sinh?`, ...one(k), s: `Số cũ là $${after} : \\frac{${100 + p}}{100} = ${k}$.`, traps: [{ v: [(after * (100 - p)) / 100], why: `Phải chia cho $${100 + p}\\%$. Giảm $${p}\\%$ của số mới không ra số cũ.` }] }; },
  ],
  rational: [
    (r) => { const a = r.int(1, 5), b = r.int(2, 6), c = r.int(1, 7), d = r.int(2, 5); const n = c * b - a * d; return { q: `Tìm $x$, biết $x + \\frac{${a}}{${b}} = \\frac{${c}}{${d}}$.${FR}`, ...rat(n, b * d), s: `$x = \\frac{${c}}{${d}} - \\frac{${a}}{${b}} = ${frac(n, b * d)}$.`, traps: [{ v: [c / d + a / b], why: 'Chuyển vế thì phải đổi dấu.' }] }; },
    (r) => { const a = r.int(2, 9), x = r.nz(9), b = r.int(2, 15); const c = b - a * x; return { q: `Tìm $x$, biết $${b} - ${a}x = ${c}$.`, ...one(x), s: `$${a}x = ${b} - ${par(c)} = ${b - c}$, vậy $x = ${x}$.`, traps: [{ v: [-x], why: 'Sai dấu khi chuyển vế: $-ax=c-b$ nên $x=\\frac{b-c}{a}$.' }] }; },
  ],
  power: [
    (r) => { const m = r.int(3, 9), n = r.int(2, 8), k = r.int(2, 6); const v = m + n - k; return { q: `Viết $\\frac{x^{${m}}\\cdot x^{${n}}}{x^{${k}}}$ dưới dạng $x^n$. Số mũ $n$ bằng bao nhiêu?`, ...one(v), s: `$${m}+${n}-${k}=${v}$.`, traps: [{ v: [m * n - k], why: 'Nhân hai lũy thừa cùng cơ số thì cộng số mũ, không nhân số mũ.' }, { v: [m + n + k], why: 'Chia lũy thừa cùng cơ số thì trừ số mũ.' }] }; },
    (r) => { const a = r.pick([2, 3]), m = r.int(2, 3), n = r.int(2, 4); const k = m * n - r.int(1, 3); const v = a ** (m * n - k); return { q: `Tính: $(${a}^${m})^${n} : ${a}^${k}$.`, ...one(v), s: `$${a}^{${m * n}} : ${a}^{${k}} = ${a}^{${m * n - k}} = ${v}$.`, traps: [{ v: [a ** (m + n - k)], why: 'Lũy thừa của lũy thừa thì nhân hai số mũ.' }] }; },
  ],
  proportion: [
    (r) => { const a = r.int(2, 6); let b = r.int(2, 7); if (b === a) b++; const k = r.int(2, 9); return { q: `Biết $\\frac{x}{${a}} = \\frac{y}{${b}}$ và $x + y = ${k * (a + b)}$. Tìm $x$ và $y$.`, ...two(a * k, b * k, 'x', 'y'), s: `$\\frac{x}{${a}}=\\frac{y}{${b}}=\\frac{x+y}{${a + b}}=${k}$, nên $x=${a * k}$, $y=${b * k}$.` }; },
    (r) => { const a = r.int(2, 9), b = r.int(2, 9), k = r.int(2, 8); return { q: `$${b}$ quyển vở giá $${a * b}$ nghìn đồng. Mua $${b * k}$ quyển vở như thế hết bao nhiêu nghìn đồng?`, ...one(a * b * k), s: `Giá một quyển là $${a}$ nghìn, nên $${b * k}$ quyển hết $${a * b * k}$ nghìn đồng.` }; },
  ],
  'abs-value': [
    (r) => { const a = r.nz(9), k = r.int(2, 12); return { q: `Tìm tất cả $x$, biết $|x ${sg(-a)}| = ${k}$.`, ...two(a + k, a - k), s: `$x ${sg(-a)} = ${k}$ hoặc $x ${sg(-a)} = -${k}$, nên $x=${a + k}$ hoặc $x=${a - k}$.`, traps: [{ v: [a + k], why: 'Còn thiếu trường hợp biểu thức trong dấu giá trị tuyệt đối bằng số âm.' }] }; },
    (r) => { const a = r.int(3, 12), b = r.int(13, 25), c = r.int(2, 9); const v = Math.abs(a - b) - Math.abs(-c); return { q: `Tính: $|${a} - ${b}| - |-${c}|$.`, ...one(v), s: `$${b - a} - ${c} = ${v}$.`, traps: [{ v: [a - b - c], why: 'Giá trị tuyệt đối không bao giờ âm.' }, { v: [b - a + c], why: '$|-c|=c$, rồi vẫn phải trừ đi.' }] }; },
  ],
  'triangle-angle': [
    (r) => { const a = r.int(30, 80), b = r.int(30, 80); return { q: `Tam giác $ABC$ có $\\hat A = ${a}^\\circ$, $\\hat B = ${b}^\\circ$. Tính số đo góc $C$ (độ).`, ...one(180 - a - b, '^\\circ'), s: `$\\hat C = 180^\\circ - ${a}^\\circ - ${b}^\\circ = ${180 - a - b}^\\circ$.`, traps: [{ v: [a + b], why: 'Đây là góc ngoài tại đỉnh $C$, đề hỏi góc trong.' }] }; },
    (r) => { const a = r.int(20, 75) * 2; const v = (180 - a) / 2; return { q: `Tam giác $ABC$ cân tại $A$ có $\\hat A = ${a}^\\circ$. Tính số đo góc $B$ (độ).`, ...one(v, '^\\circ'), s: `$\\hat B = \\hat C = \\frac{180^\\circ - ${a}^\\circ}{2} = ${v}^\\circ$.`, traps: [{ v: [180 - a], why: 'Đây là tổng hai góc ở đáy, phải chia đôi.' }] }; },
  ],
  sqrt: [
    (r) => { const n = r.pick([2, 3, 5, 6, 7]), a = r.int(3, 6), b = r.int(2, 5), c = r.int(1, 2); const v = a + b - c; return { q: `Rút gọn $\\sqrt{${a * a * n}} + \\sqrt{${b * b * n}} - ${c === 1 ? '' : c}\\sqrt{${n}}$ về dạng $k\\sqrt{${n}}$. Tìm $k$.`, ...one(v), s: `$${a}\\sqrt{${n}} + ${b}\\sqrt{${n}} - ${c === 1 ? '' : c}\\sqrt{${n}} = ${v}\\sqrt{${n}}$.`, traps: [{ v: [a * a + b * b - c], why: 'Đưa thừa số ra ngoài dấu căn phải lấy căn của nó.' }] }; },
    (r) => { const a = r.int(5, 9), b = r.int(1, 4); const v = a - b; return { q: `Tính: $\\sqrt{(${b} - ${a})^2}$.`, ...one(v), s: `$\\sqrt{A^2}=|A|$, nên $|${b}-${a}| = ${v}$.`, traps: [{ v: [b - a], why: '$\\sqrt{A^2}=|A|$, căn bậc hai không thể là số âm.' }] }; },
  ],
  'poly-ops': [
    (r) => { const a = r.int(2, 6), b = r.nz(7), c = r.int(2, 6), d = r.nz(7); const v = a * d + b * c; return { q: `Khai triển $(${poly([a, b])})(${poly([c, d])})$. Hệ số của $x$ bằng bao nhiêu?`, ...one(v), s: `Hệ số của $x$: $${a}\\cdot${par(d)} + ${par(b)}\\cdot${c} = ${v}$.`, traps: [{ v: [a * d - b * c], why: 'Sai dấu khi nhân số hạng tự do của ngoặc thứ nhất.' }] }; },
    (r) => { const a = r.int(4, 9), b = r.int(2, 9), c = r.int(1, 3), d = r.int(2, 9); const v = -b + d; return { q: `Thu gọn $(${poly([a, -b, 1])}) - (${poly([c, -d, 3])})$. Hệ số của $x$ bằng bao nhiêu?`, ...one(v), s: `Bỏ ngoặc phải đổi dấu: $-${b}x + ${d}x = ${v}x$.`, traps: [{ v: [-b - d], why: 'Dấu trừ trước ngoặc phải đổi dấu mọi số hạng trong ngoặc.' }] }; },
  ],
  identities: [
    (r) => { const a = r.int(2, 5), b = r.int(2, 7); return { q: `Khai triển $(${a}x - ${b})^2 = mx^2 + nx + p$. Tìm $n$.`, ...one(-2 * a * b), s: `$(${a}x-${b})^2 = ${a * a}x^2 - ${2 * a * b}x + ${b * b}$, nên $n = ${-2 * a * b}$.`, traps: [{ v: [0], why: '$(a-b)^2$ còn có số hạng $-2ab$, không phải $a^2-b^2$.' }, { v: [-a * b], why: 'Số hạng giữa là $-2ab$, còn thiếu hệ số 2.' }, { v: [2 * a * b], why: 'Sai dấu: $(a-b)^2=a^2-2ab+b^2$.' }] }; },
    (r) => { const n = r.int(3, 9), d = r.int(1, 4); const m = n * 10; return { q: `Tính nhanh bằng hằng đẳng thức: $${m + d}\\cdot ${m - d}$.`, ...one(m * m - d * d), s: `$(${m}+${d})(${m}-${d}) = ${m}^2 - ${d}^2 = ${m * m - d * d}$.`, traps: [{ v: [m * m + d * d], why: '$(a+b)(a-b)=a^2-b^2$, là hiệu chứ không phải tổng.' }] }; },
  ],
  factor: [
    (r) => { const p = r.nz(7); let q = r.nz(8); if (q === p || q === -p) q = p > 0 ? p + 1 : p - 1; return { q: `Phân tích $${poly([1, -(p + q), p * q])}$ thành $(x - m)(x - n)$. Tìm $m$ và $n$.`, ...two(p, q, 'm', 'n'), s: `Tìm hai số có tổng $${p + q}$ và tích $${p * q}$: đó là $${p}$ và $${q}$.`, traps: [{ v: [-p, -q], why: 'Đúng hai số nhưng ngược dấu: dạng cần viết là $(x-m)(x-n)$.' }] }; },
    (r) => { const a = r.int(2, 5), b = r.int(2, 7); return { q: `Phân tích $${a}x^3 - ${a * b * b}x$ thành $${a}x(x - k)(x + k)$ với $k > 0$. Tìm $k$.`, ...one(b), s: `$${a}x(x^2 - ${b * b}) = ${a}x(x-${b})(x+${b})$.`, traps: [{ v: [b * b], why: 'Phải viết số tự do thành bình phương trước khi dùng $a^2-b^2$.' }] }; },
  ],
  'alg-fraction': [
    (r) => { const p = r.int(1, 6); let q = r.nz(7); if (q === p || q === 0) q = p + 1; const x = p + r.int(1, 5); return { q: `Rút gọn $\\frac{${poly([1, -(p + q), p * q])}}{x - ${p}}$ rồi tính giá trị tại $x = ${x}$.`, ...one(x - q), s: `Tử bằng $${xm(p)}${xm(q)}$, rút gọn còn $x ${sg(-q)}$. Tại $x=${x}$ được $${x - q}$.` }; },
    (r) => { const a = r.int(1, 5), b = a + r.int(1, 4); return { q: `Thực hiện phép tính $\\frac{1}{x + ${a}} - \\frac{1}{x + ${b}} = \\frac{k}{(x + ${a})(x + ${b})}$. Tìm $k$.`, ...one(b - a), s: `Tử số: $(x+${b}) - (x+${a}) = ${b - a}$.`, traps: [{ v: [a - b], why: 'Khi quy đồng, tử thứ nhất nhân với $x+b$: $(x+b)-(x+a)$.' }, { v: [a + b], why: 'Dấu trừ phải đổi dấu cả hai số hạng của tử thứ hai.' }] }; },
  ],
  'linear-eq': [
    (r) => { const x = r.nz(8), a = r.int(4, 9), c = r.int(1, 3), b = r.nz(9); const d = (a - c) * x + b; return { q: `Giải phương trình: $${poly([a, b])} = ${poly([c, d])}$.`, ...one(x), s: `$${a}x - ${c === 1 ? '' : c}x = ${d} ${sg(-b)}$, tức $${a - c}x = ${d - b}$, vậy $x=${x}$.`, traps: [{ v: [(d + b) / (a - c)], why: 'Chuyển số hạng tự do sang vế kia mà chưa đổi dấu.' }, { v: [(d - b) / (a + c)], why: 'Chuyển số hạng chứa $x$ sang vế kia mà chưa đổi dấu.' }] }; },
    (r) => { const x = r.nz(7), a = r.int(2, 5), b = r.int(1, 6), k = r.int(1, 9); const c = k - a * (x - b); return { q: `Giải phương trình: $${k} - ${a}(x - ${b}) = ${c}$.`, ...one(x), s: `$${k} - ${a}x + ${a * b} = ${c}$, tức $-${a}x = ${c - k - a * b}$, vậy $x=${x}$.`, traps: [{ v: [(k - a * b - c) / a], why: 'Bỏ ngoặc có số âm đằng trước phải đổi dấu: $-a(x-b)=-ax+ab$.' }] }; },
  ],
  'linear-fn': [
    (r) => { const a = r.nz(5), x1 = r.int(-3, 2), x2 = x1 + r.int(1, 4), b = r.nz(6); return { q: `Đường thẳng $y = ax + b$ đi qua $A(${x1};${a * x1 + b})$ và $B(${x2};${a * x2 + b})$. Tìm $a$ và $b$.`, ...two(a, b, 'a', 'b'), s: `$a = \\frac{${a * x2 + b} - ${par(a * x1 + b)}}{${x2} - ${par(x1)}} = ${a}$. Thay tọa độ $A$ được $b = ${b}$.` }; },
    (r) => { const m = r.nz(6), k = r.int(1, 5); return { q: `Tìm $m$ để đường thẳng $y = (m ${sg(k)})x + 1$ song song với đường thẳng $y = ${m === 1 ? '' : m === -1 ? '-' : m}x + 5$.`, ...one(m - k), s: `Hai hệ số góc bằng nhau: $m ${sg(k)} = ${m}$, nên $m = ${m - k}$ (và $1\\ne5$).`, traps: [{ v: [m + k], why: 'Sai dấu khi chuyển vế.' }, { v: [m], why: 'Hệ số góc là cả biểu thức $m+k$, không phải chỉ $m$.' }] }; },
  ],
  similar: [
    (r) => { const k = r.int(2, 4), am = r.int(2, 6), an = r.int(2, 7); return { q: `Tam giác $ABC$ có $M \\in AB$, $N \\in AC$, $MN \\parallel BC$. Biết $AM = ${am}$, $AB = ${am * k}$, $AN = ${an}$. Tính $AC$.`, ...one(an * k), s: `$\\frac{AM}{AB} = \\frac{AN}{AC}$, nên $AC = ${an}\\cdot${k} = ${an * k}$.`, traps: [{ v: [an * k - an], why: 'Đây là $NC$, đề hỏi $AC$.' }] }; },
    (r) => { const k = r.int(2, 5), s0 = r.int(3, 12); return { q: `Hai tam giác đồng dạng có tỉ số đồng dạng (lớn so với nhỏ) bằng $${k}$. Tam giác nhỏ có diện tích $${s0}$. Tính diện tích tam giác lớn.`, ...one(s0 * k * k), s: `Tỉ số diện tích bằng $${k}^2 = ${k * k}$, nên diện tích là $${s0 * k * k}$.`, traps: [{ v: [s0 * k], why: 'Tỉ số diện tích bằng bình phương tỉ số đồng dạng.' }] }; },
  ],
  pythagoras: [
    (r) => { const [a, b, c] = r.pick(TRIPLES); return { q: `Tam giác vuông có hai cạnh góc vuông dài $${a}$ và $${b}$. Tính cạnh huyền.`, ...one(c), s: `$\\sqrt{${a}^2+${b}^2} = \\sqrt{${c * c}} = ${c}$.`, traps: [{ v: [a + b], why: 'Phải cộng bình phương hai cạnh rồi mới lấy căn.' }] }; },
    (r) => { const [a, b, c] = r.pick(TRIPLES); return { q: `Một chiếc thang dài $${c}$ dm dựa vào tường, chân thang cách tường $${a}$ dm. Đầu thang cao bao nhiêu dm?`, ...one(b), s: `Thang là cạnh huyền: $\\sqrt{${c}^2-${a}^2} = ${b}$.`, traps: [{ v: [Math.sqrt(c * c + a * a)], why: 'Thang là cạnh huyền nên phải trừ, không phải cộng.' }] }; },
  ],
  'linear-ineq': [
    (r) => { const a = r.int(2, 6), k = r.nz(7), b = r.int(1, 9); const c = b - a * k; return { q: `Bất phương trình $${b} - ${a}x > ${c}$ có nghiệm là $x < m$. Tìm $m$.`, ...one(k), s: `$-${a}x > ${c - b}$. Chia cho $-${a}$ thì đổi chiều: $x < ${k}$.`, traps: [{ v: [-k], why: 'Sai dấu khi chuyển vế hoặc khi chia cho số âm.' }] }; },
    (r) => { const a = r.int(2, 5), n = r.int(3, 9), b = r.int(1, 8); const c = a * n + b + r.int(0, a - 1); return { q: `Tìm số nguyên lớn nhất thỏa mãn $${a}x + ${b} \\le ${c}$.`, ...one(n), s: `$x \\le ${frac(c - b, a)}$, nên số nguyên lớn nhất là $${n}$.` }; },
  ],
  system2: [
    (r) => { const x = r.nz(6), y = r.nz(6), a = r.int(1, 3), b = r.int(1, 4), c = r.int(2, 5); const e = -r.int(1, 4); return { q: `Giải hệ $\\begin{cases} ${poly([a, 0])} + ${b === 1 ? '' : b}y = ${a * x + b * y} \\\\ ${poly([c, 0])} - ${e === -1 ? '' : -e}y = ${c * x + e * y} \\end{cases}$. Ghi $x$ và $y$.`, ...two(x, y, 'x', 'y'), s: `Khử $y$ (nhân phương trình đầu với $${-e}$, phương trình sau với $${b}$ rồi cộng) được $x=${x}$, thay lại được $y=${y}$.` }; },
    (r) => { const g = r.int(5, 20), c = r.int(4, 15); return { q: `Vừa gà vừa chó có $${g + c}$ con và $${2 * g + 4 * c}$ chân. Hỏi có bao nhiêu con gà và bao nhiêu con chó?`, ...two(g, c, '\\text{gà}', '\\text{chó}'), s: `$\\begin{cases}x+y=${g + c}\\\\2x+4y=${2 * g + 4 * c}\\end{cases}$ cho $x=${g}$, $y=${c}$.` }; },
  ],
  'quad-eq': [
    (r) => { const p = r.nz(7); let q = r.nz(7); if (p === q || p === -q) q = q > 0 ? q + 1 : q - 1; if (p === -q) q++; const c = [1, -(p + q), p * q]; return { q: `Giải phương trình: $${poly(c)} = 0$.`, ...two(p, q), s: `$\\Delta = ${par(c[1])}^2 - 4\\cdot${par(c[2])} = ${(p - q) ** 2}$, $\\sqrt\\Delta=${Math.abs(p - q)}$, nên $x=${p}$ hoặc $x=${q}$.`, traps: [{ v: [-p, -q], why: 'Sai dấu của $-b$ trong công thức nghiệm.' }, { v: [p], why: 'Phương trình còn một nghiệm nữa.' }, { v: [q], why: 'Phương trình còn một nghiệm nữa.' }] }; },
    (r) => { const p = r.int(1, 5), a = r.int(2, 4), q = r.pick([1, 3, 5].filter((x) => gcd(x, a) === 1)); const c = [a, a * p - q, -p * q]; return { q: `Giải phương trình: $${poly(c)} = 0$.${FR}`, a: [-p, q / a], show: `$x_1=${-p};\\ x_2=${frac(q, a)}$`, s: `$\\Delta = ${par(c[1])}^2 - 4\\cdot${a}\\cdot(${c[2]}) = ${(a * p + q) ** 2}$, nên $x = ${-p}$ hoặc $x = ${frac(q, a)}$.`, traps: [{ v: [-p * a, q], why: 'Quên chia cho $2a$ trong công thức nghiệm.' }, { v: [p, -q / a], why: 'Sai dấu của $-b$ trong công thức nghiệm.' }] }; },
  ],
  viete: [
    (r) => { const s = r.int(3, 9), p = r.int(1, Math.floor((s * s) / 4)); const v = s * s - 2 * p; return { q: `Phương trình $${poly([1, -s, p])} = 0$ có hai nghiệm $x_1, x_2$. Tính $x_1^2 + x_2^2$.`, ...one(v), s: `$x_1+x_2=${s}$, $x_1x_2=${p}$, nên $x_1^2+x_2^2 = ${s}^2 - 2\\cdot${p} = ${v}$.`, traps: [{ v: [s * s], why: '$(x_1+x_2)^2=x_1^2+2x_1x_2+x_2^2$, còn phải trừ $2x_1x_2$.' }, { v: [s * s + 2 * p], why: 'Phải trừ $2x_1x_2$, không phải cộng.' }] }; },
    (r) => { const p = r.pick([1, 2, 3, 4, 6]), s = p + r.int(1, 6); return { q: `Phương trình $${poly([1, -s, p])} = 0$ có hai nghiệm $x_1, x_2$. Tính $\\frac{1}{x_1} + \\frac{1}{x_2}$.${FR}`, ...rat(s, p), s: `$\\frac{x_1+x_2}{x_1x_2} = ${frac(s, p)}$.`, traps: [{ v: [p / s], why: 'Quy đồng cho $\\frac{x_1+x_2}{x_1x_2}$, tổng ở trên tử.' }, { v: [-s / p], why: 'Sai dấu của tổng: $x_1+x_2=-\\frac ba$.' }] }; },
  ],
  'trig-acute': [
    (r) => { const [a, b, c] = r.pick(TRIPLES); return { q: `Tam giác $ABC$ vuông tại $A$ có $AB = ${a}$, $AC = ${b}$. Tính $\\sin B$.${FR}`, ...rat(b, c), s: `$BC = ${c}$. Cạnh đối của góc $B$ là $AC$, nên $\\sin B = ${frac(b, c)}$.`, traps: [{ v: [a / c], why: 'Đây là $\\cos B$. Cạnh đối của góc $B$ là $AC$.' }, { v: [b / a], why: 'Đây là $\\tan B$. $\\sin$ phải chia cho cạnh huyền.' }] }; },
    (r) => { const h = r.int(2, 12) * 2; return { q: `Tam giác $ABC$ vuông tại $A$ có $BC = ${h}$, $\\hat B = 60^\\circ$. Tính $AB$.`, ...one(h / 2), s: `$AB = BC\\cos 60^\\circ = ${h / 2}$.`, traps: [{ v: [(h * Math.sqrt(3)) / 2], why: 'Đây là $AC$. $AB$ là cạnh kề góc $B$ nên dùng $\\cos$.' }] }; },
  ],
  circle: [
    (r) => { const a = r.int(20, 80) * 2; return { q: `Trong đường tròn $(O)$, góc ở tâm $\\widehat{AOB} = ${a}^\\circ$. Điểm $M$ thuộc cung lớn $AB$. Tính góc $AMB$ (độ).`, ...one(a / 2, '^\\circ'), s: `Góc nội tiếp bằng nửa góc ở tâm cùng chắn cung nhỏ $AB$: $${a / 2}^\\circ$.`, traps: [{ v: [a], why: 'Góc nội tiếp chỉ bằng nửa góc ở tâm cùng chắn một cung.' }, { v: [2 * a], why: 'Góc nội tiếp bằng nửa, không phải gấp đôi góc ở tâm.' }] }; },
    (r) => { const a = r.int(50, 130); return { q: `Tứ giác $ABCD$ nội tiếp đường tròn có $\\hat A = ${a}^\\circ$. Tính góc $C$ (độ).`, ...one(180 - a, '^\\circ'), s: `Hai góc đối có tổng $180^\\circ$: $\\hat C = ${180 - a}^\\circ$.`, traps: [{ v: [a], why: 'Hai góc đối của tứ giác nội tiếp bù nhau, không bằng nhau.' }, { v: [360 - a], why: 'Tổng hai góc đối là $180^\\circ$.' }] }; },
  ],
  'quad-fn': [
    (r) => { const h = r.nz(4), a = r.pick([1, 2, -1, -2]), k = r.int(-6, 6); return { q: `Tìm tọa độ đỉnh $I(x;y)$ của parabol $y = ${poly([a, -2 * a * h, a * h * h + k])}$.`, ...two(h, k, 'x', 'y'), s: `$x = -\\frac{b}{2a} = ${h}$, thay vào được $y = ${k}$.`, traps: [{ v: [-h, 4 * a * h * h + k], why: 'Sai dấu: hoành độ đỉnh là $-\\frac{b}{2a}$.' }] }; },
    (r) => { const h = r.nz(5), k = r.int(-9, 9); return { q: `Tìm giá trị nhỏ nhất của $y = ${poly([1, -2 * h, h * h + k])}$.`, ...one(k), s: `$y = ${xm(h)}^2 ${sg(k)} \\ge ${k}$, dấu bằng khi $x=${h}$.`, traps: [{ v: [h], why: 'Đây là giá trị của $x$, đề hỏi giá trị nhỏ nhất của $y$.' }] }; },
  ],
  'sign-table': [
    (r) => { const p = r.int(-6, 2), q = p + r.int(2, 7); return { q: `Tập nghiệm của $${poly([1, -(p + q), p * q])} < 0$ là khoảng $(a; b)$. Tìm $a$ và $b$.`, ...two(p, q, 'a', 'b'), s: `Hai nghiệm là $${p}$ và $${q}$. Hệ số $a=1>0$ nên tam thức âm ở giữa hai nghiệm.` }; },
    (r) => { const p = r.int(-4, 2), q = p + r.int(2, 6); const v = q - p + 1; return { q: `Có bao nhiêu số nguyên $x$ thỏa mãn $${poly([-1, p + q, -p * q])} \\ge 0$?`, ...one(v), s: `Hệ số $a=-1<0$ nên biểu thức không âm khi $${p}\\le x\\le ${q}$, có $${v}$ số nguyên.`, traps: [{ v: [q - p - 1], why: 'Dấu $\\ge$ nên phải tính cả hai nghiệm.' }, { v: [q - p], why: 'Đếm thiếu: từ $p$ đến $q$ có $q-p+1$ số nguyên.' }] }; },
  ],
  vector: [
    (r) => { const ax = r.nz(5), ay = r.nz(5), bx = r.nz(6), by = r.nz(6); const v = ax * bx + ay * by; return { q: `Cho $\\vec a = (${ax};${ay})$, $\\vec b = (${bx};${by})$. Tính $\\vec a\\cdot\\vec b$.`, ...one(v), s: `$${ax}\\cdot${par(bx)} + ${par(ay)}\\cdot${par(by)} = ${v}$.`, traps: [{ v: [ax * by - ay * bx], why: 'Tích vô hướng là $x_1x_2+y_1y_2$: hoành nhân hoành, tung nhân tung.' }] }; },
    (r) => { const [a, b, c] = r.pick(TRIPLES), x = r.nz(4), y = r.nz(4); const sx = r.pick([1, -1]); return { q: `Cho $A(${x};${y})$ và $B(${x + sx * a};${y + b})$. Tính độ dài $AB$.`, ...one(c), s: `$\\overrightarrow{AB} = (${sx * a};${b})$, $AB = \\sqrt{${a * a}+${b * b}} = ${c}$.`, traps: [{ v: [a + b], why: 'Phải lấy căn của tổng bình phương hai tọa độ.' }] }; },
  ],
  'line-oxy': [
    (r) => { const [a, b, c] = r.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [6, 8, 10]] as const), x = r.nz(4), y = r.nz(4), d = r.int(1, 5); const k = c * d - a * x - b * y; return { q: `Tính khoảng cách từ $M(${x};${y})$ đến đường thẳng $${a}x + ${b}y ${k ? sg(k) : ''} = 0$.`, ...one(d), s: `$\\frac{|${a}\\cdot${par(x)} + ${b}\\cdot${par(y)} ${k ? sg(k) : ''}|}{\\sqrt{${a * a}+${b * b}}} = \\frac{${c * d}}{${c}} = ${d}$.`, traps: [{ v: [c * d], why: 'Còn phải chia cho $\\sqrt{a^2+b^2}$.' }] }; },
    (r) => { const a = r.int(1, 5), b = r.nz(5), x = r.nz(4), y = r.nz(4); const v = -(a * x + b * y); return { q: `Đường thẳng qua $A(${x};${y})$ có vectơ pháp tuyến $(${a};${b})$ có phương trình $${a === 1 ? '' : a}x ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}y + c = 0$. Tìm $c$.`, ...one(v), s: `Thay tọa độ $A$: $${a}\\cdot${par(x)} + ${par(b)}\\cdot${par(y)} + c = 0$, nên $c = ${v}$.`, traps: [{ v: [-v], why: 'Sai dấu: $c=-(ax_A+by_A)$.' }] }; },
  ],
  'circle-oxy': [
    (r) => { const a = r.nz(5), b = r.nz(5), R = r.int(1, 6); const c = a * a + b * b - R * R; return { q: `Tìm bán kính của đường tròn $x^2 + y^2 ${sg(-2 * a)}x ${sg(-2 * b)}y ${c ? sg(c) : ''} = 0$.`, ...one(R), s: `Tâm $(${a};${b})$, $R = \\sqrt{${a * a}+${b * b}-${par(c)}} = ${R}$.`, traps: [{ v: [R * R], why: 'Đây là $R^2$, còn phải lấy căn.' }] }; },
    (r) => { const a = r.nz(6), b = r.nz(6), R = r.int(2, 7); return { q: `Đường tròn $${xm(a)}^2 + ${xm(b, 'y')}^2 = ${R * R}$ có tâm $I(a;b)$. Tìm $a$ và $b$.`, ...two(a, b, 'a', 'b'), s: `So với $(x-a)^2+(y-b)^2=R^2$ được tâm $(${a};${b})$.`, traps: [{ v: [-a, -b], why: 'Sai dấu: dạng chuẩn là $(x-a)^2+(y-b)^2$.' }] }; },
  ],
  'cosine-law': [
    (r) => { const [b, c, a] = r.pick([[3, 8, 7], [5, 8, 7], [7, 15, 13], [8, 15, 13], [5, 21, 19], [16, 21, 19]] as const); return { q: `Tam giác $ABC$ có $AB = ${c}$, $AC = ${b}$, $\\hat A = 60^\\circ$. Tính $BC$.`, ...one(a), s: `$BC^2 = ${b}^2 + ${c}^2 - 2\\cdot${b}\\cdot${c}\\cdot\\frac12 = ${a * a}$, nên $BC=${a}$.`, traps: [{ v: [a * a], why: 'Đây là $BC^2$, còn phải lấy căn.' }, { v: [Math.sqrt(b * b + c * c)], why: 'Góc $A$ không vuông nên phải có số hạng $-2bc\\cos A$.' }] }; },
    (r) => { const b = r.int(2, 9) * 2, c = r.int(3, 12); return { q: `Tam giác $ABC$ có $AB = ${c}$, $AC = ${b}$, $\\hat A = 30^\\circ$. Tính diện tích tam giác.`, ...rat(b * c, 4), s: `$S = \\frac12\\cdot${b}\\cdot${c}\\cdot\\sin30^\\circ = ${frac(b * c, 4)}$.`, traps: [{ v: [(b * c) / 2], why: 'Thiếu $\\sin A$ hoặc thiếu hệ số $\\frac12$.' }] }; },
  ],
  counting: [
    (r) => { const n = r.int(6, 10), k = r.int(2, 4); return { q: `Có bao nhiêu cách chọn $${k}$ học sinh từ $${n}$ học sinh để đi trực nhật?`, ...one(C(n, k)), s: `Không kể thứ tự: $C_{${n}}^{${k}} = ${C(n, k)}$.`, traps: [{ v: [A(n, k)], why: 'Chọn một nhóm thì không kể thứ tự, phải dùng tổ hợp.' }] }; },
    (r) => { const n = r.int(5, 9), k = r.int(2, 4); return { q: `Từ các chữ số $1$ đến $${n}$ lập được bao nhiêu số có $${k}$ chữ số khác nhau?`, ...one(A(n, k)), s: `Có kể thứ tự: $A_{${n}}^{${k}} = ${A(n, k)}$.`, traps: [{ v: [C(n, k)], why: 'Đổi chỗ các chữ số được số khác, nên có kể thứ tự.' }, { v: [n ** k], why: 'Các chữ số phải khác nhau.' }] }; },
  ],
  probability: [
    (r) => { const a = r.int(3, 6), b = r.int(2, 5); const n = C(a, 1) * C(b, 1), d = C(a + b, 2); return { q: `Hộp có $${a}$ bi đỏ và $${b}$ bi xanh. Lấy ngẫu nhiên cùng lúc $2$ viên. Tính xác suất lấy được $2$ viên khác màu.${FR}`, ...rat(n, d), s: `$\\frac{${a}\\cdot${b}}{C_{${a + b}}^2} = \\frac{${n}}{${d}}${gcd(n, d) > 1 ? ` = ${frac(n, d)}` : ''}$.`, traps: [{ v: [n / ((a + b) * (a + b - 1))], why: 'Mẫu số đếm có thứ tự còn tử số thì không. Phải đếm theo cùng một cách.' }] }; },
    (r) => { const s = r.int(4, 10); const n = 6 - Math.abs(s - 7); return { q: `Gieo hai con xúc xắc cân đối. Tính xác suất để tổng số chấm bằng $${s}$.${FR}`, ...rat(n, 36), s: `Có $${n}$ kết quả thuận lợi trong $36$ kết quả, xác suất là $${frac(n, 36)}$.`, traps: [{ v: [1 / 11], why: 'Các tổng từ 2 đến 12 không đồng khả năng. Phải đếm trên 36 kết quả.' }] }; },
  ],
  'trig-formula': [
    (r) => { const [m, n, c] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]] as const); const [a, b] = r.next() < 0.5 ? [m, n] : [n, m]; return { q: `Cho $\\sin x = \\frac{${a}}{${c}}$ với $\\frac{\\pi}{2} < x < \\pi$. Tính $\\cos x$.${FR}`, ...rat(-b, c), s: `$\\cos^2x = 1-\\frac{${a * a}}{${c * c}} = \\frac{${b * b}}{${c * c}}$. Góc phần tư II có $\\cos x<0$, nên $\\cos x = -\\frac{${b}}{${c}}$.`, traps: [{ v: [b / c], why: 'Ở góc phần tư thứ II, $\\cos x$ âm.' }] }; },
    (r) => { const n = r.int(3, 9), m = r.int(1, n - 1); const g = gcd(m, n), a = m / g, b = n / g; return { q: `Cho $\\cos x = \\frac{${a}}{${b}}$. Tính $\\cos 2x$.${FR}`, ...rat(2 * a * a - b * b, b * b), s: `$\\cos2x = 2\\cos^2x-1 = ${frac(2 * a * a - b * b, b * b)}$.`, traps: [{ v: [(2 * a) / b], why: '$\\cos2x$ không bằng $2\\cos x$.' }, { v: [(b * b - 2 * a * a) / (b * b)], why: 'Sai dấu: $\\cos2x=2\\cos^2x-1$.' }] }; },
  ],
  'arith-seq': [
    (r) => { const u = r.int(-5, 9), d = r.nz(5), n = r.int(8, 20); const v = u + (n - 1) * d; return { q: `Cấp số cộng có $u_1 = ${u}$ và công sai $d = ${d}$. Tính $u_{${n}}$.`, ...one(v), s: `$u_{${n}} = ${u} + ${n - 1}\\cdot${par(d)} = ${v}$.`, traps: [{ v: [u + n * d], why: 'Từ $u_1$ đến $u_n$ chỉ có $n-1$ bước.' }] }; },
    (r) => { const u = r.int(1, 8), d = r.int(1, 5), n = r.int(5, 12) * 2; const v = (n * (2 * u + (n - 1) * d)) / 2; return { q: `Cấp số cộng có $u_1 = ${u}$, $d = ${d}$. Tính tổng $${n}$ số hạng đầu.`, ...one(v), s: `$S_{${n}} = \\frac{${n}(2\\cdot${u}+${n - 1}\\cdot${d})}{2} = ${v}$.`, traps: [{ v: [u + (n - 1) * d], why: `Đây là $u_{${n}}$, đề hỏi tổng.` }] }; },
  ],
  'geo-seq': [
    (r) => { const u = r.int(1, 5), q = r.pick([2, 3, -2]), n = r.int(4, 6); const v = u * q ** (n - 1); return { q: `Cấp số nhân có $u_1 = ${u}$, công bội $q = ${q}$. Tính $u_{${n}}$.`, ...one(v), s: `$u_{${n}} = ${u}\\cdot${par(q)}^{${n - 1}} = ${v}$.`, traps: [{ v: [u * q ** n], why: 'Số mũ là $n-1$, không phải $n$.' }, { v: [u + (n - 1) * q], why: 'Đây là công thức của cấp số cộng.' }] }; },
    (r) => { const u = r.int(1, 4), n = r.int(4, 7); const v = u * (2 ** n - 1); return { q: `Cấp số nhân có $u_1 = ${u}$, $q = 2$. Tính tổng $${n}$ số hạng đầu.`, ...one(v), s: `$S_{${n}} = ${u}\\cdot\\frac{2^{${n}}-1}{2-1} = ${v}$.`, traps: [{ v: [u * 2 ** (n - 1)], why: `Đây là $u_{${n}}$, đề hỏi tổng.` }] }; },
  ],
  'exp-log': [
    (r) => { const a = r.pick([2, 3, 5]), m = r.int(2, 4), n = r.int(1, 3); return { q: `Tính: $\\log_${a} ${a ** m} + \\log_${a} \\frac{1}{${a ** n}}$.`, ...one(m - n), s: `$${m} + (-${n}) = ${m - n}$.`, traps: [{ v: [m + n], why: '$\\log_a\\frac1{a^n}=-n$, là số âm.' }] }; },
    (r) => { const p = r.int(2, 6), q = r.int(2, 5); return { q: `Cho $\\log_a b = ${p}$. Tính $\\log_{a^{${q}}} b^{${q * 2}}$ với $a>0$, $a\\ne1$, $b>0$.`, ...one(2 * p), s: `$\\frac{${q * 2}}{${q}}\\log_ab = 2\\cdot${p} = ${2 * p}$.`, traps: [{ v: [2 * q * q * p], why: 'Số mũ của cơ số khi đưa ra ngoài phải nằm ở mẫu.' }] }; },
  ],
  'exp-eq': [
    (r) => { const a = r.pick([2, 3]), p = r.int(0, 1), q = p + r.int(1, 2); const P = a ** p, Q = a ** q; return { q: `Giải phương trình: $${a ** 2}^x - ${P + Q}\\cdot ${a}^x + ${P * Q} = 0$.`, ...two(p, q), s: `Đặt $t=${a}^x>0$: $t^2-${P + Q}t+${P * Q}=0$ có $t=${P}$, $t=${Q}$, nên $x=${p}$ hoặc $x=${q}$.`, traps: [{ v: [P, Q], why: 'Đây là giá trị của $t$, còn phải tìm $x$ từ $t=a^x$.' }] }; },
    (r) => { const a = r.pick([2, 3]), k = r.int(1, 3), b = r.nz(6); const v = a ** k - b; return { q: `Giải phương trình: $\\log_${a}(x ${sg(b)}) = ${k}$.`, ...one(v), s: `$x ${sg(b)} = ${a}^${k} = ${a ** k}$, nên $x = ${v}$ (thỏa mãn điều kiện).`, traps: [{ v: [k - b], why: '$\\log_ax=k$ nghĩa là $x=a^k$, không phải $x=k$.' }, { v: [k ** a - b], why: '$\\log_ax=k$ nghĩa là $x=a^k$, không phải $k^a$.' }] }; },
  ],
  limit: [
    (r) => { const p = r.nz(5); let q = r.nz(6); if (q === p) q = p + 1 || 1; return { q: `Tính: $\\lim_{x\\to ${p}} \\frac{${poly([1, -(p + q), p * q])}}{x ${sg(-p)}}$.`, ...one(p - q), s: `Tử bằng $${xm(p)}${xm(q)}$, rút gọn được giới hạn $${p} ${sg(-q)} = ${p - q}$.`, traps: [{ v: [0], why: 'Dạng $\\frac00$ chưa kết luận được, phải rút gọn nhân tử chung.' }] }; },
    (r) => { const a = r.nz(7), b = r.nz(9), c = r.int(2, 6), d = r.nz(9); return { q: `Tính: $\\lim_{x\\to+\\infty} \\frac{${poly([a, 0, b])}}{${poly([c, d, 0])}}$.${FR}`, ...rat(a, c), s: `Chia cả tử và mẫu cho $x^2$: giới hạn bằng $${frac(a, c)}$.`, traps: [{ v: [b / d], why: 'Ở vô cực chỉ hệ số của lũy thừa cao nhất quyết định giới hạn.' }] }; },
  ],
  derivative: [
    (r) => { const a = r.int(1, 4), b = r.nz(5), c = r.nz(9), x = r.pick([-2, -1, 1, 2]); const v = 3 * a * x * x + 2 * b * x + c; return { q: `Cho $f(x) = ${poly([a, b, c, r.int(1, 9)])}$. Tính $f'(${x})$.`, ...one(v), s: `$f'(x) = ${poly([3 * a, 2 * b, c])}$, nên $f'(${x}) = ${v}$.`, traps: [{ v: [a * x ** 2 + b * x + c], why: 'Quên nhân với số mũ: $(x^n)^\\prime=nx^{n-1}$.' }] }; },
    (r) => { const a = r.int(1, 5), b = r.nz(6), d = r.int(1, 5), x = r.pick([0, 1, 2]); const n = a * d - b; return { q: `Cho $f(x) = \\frac{${poly([a, b])}}{x + ${d}}$. Tính $f'(${x})$.${FR}`, ...rat(n, (x + d) ** 2), s: `$f'(x) = \\frac{${a}(x+${d})-(${poly([a, b])})}{(x+${d})^2} = \\frac{${n}}{(x+${d})^2}$, nên $f'(${x}) = ${frac(n, (x + d) ** 2)}$.`, traps: [{ v: [-n / (x + d) ** 2], why: 'Sai thứ tự: tử là $u^\\prime v-uv^\\prime$.' }, { v: [a], why: 'Đạo hàm của thương không phải thương các đạo hàm.' }] }; },
  ],
  tangent: [
    (r) => { const b = r.nz(4), c = r.nz(6), x = r.pick([-2, -1, 1, 2]); const k = 2 * x + b, y = x * x + b * x + c; const m = y - k * x; return { q: `Tiếp tuyến của $y = ${poly([1, b, c])}$ tại điểm có hoành độ $${x}$ có dạng $y = kx + m$. Tìm $k$ và $m$.`, ...two(k, m, 'k', 'm'), s: `$y'=${poly([2, b])}$, $k = y'(${x}) = ${k}$; $y(${x})=${y}$, nên $m = ${y} - ${par(k)}\\cdot${par(x)} = ${m}$.`, traps: [{ v: [k, y], why: '$m$ không phải tung độ tiếp điểm. Phải thay tọa độ tiếp điểm vào $y=kx+m$.' }] }; },
    (r) => { const a = r.pick([-2, -1, 1, 2, 3]), b = r.nz(5); return { q: `Tính hệ số góc của tiếp tuyến của $y = ${poly([1, 0, b, 0])}$ tại điểm có hoành độ $${a}$.`, ...one(3 * a * a + b), s: `$y' = ${poly([3, 0, b])}$, tại $x=${a}$ được $${3 * a * a + b}$.`, traps: [{ v: [a ** 3 + b * a], why: 'Đây là tung độ tiếp điểm. Hệ số góc là giá trị của đạo hàm.' }] }; },
  ],
  monotone: [
    (r) => { const p = r.int(-3, 0), q = p + r.int(1, 3) * 2; const c = [2, -3 * (p + q), 6 * p * q, r.int(1, 9)]; return { q: `Hàm số $y = ${poly(c)}$ nghịch biến trên khoảng $(a; b)$ (lớn nhất có thể). Tìm $a$ và $b$.`, ...two(p, q, 'a', 'b'), s: `$y' = 6${xm(p)}${xm(q)} < 0$ khi $x$ nằm giữa hai nghiệm $${p}$ và $${q}$.` }; },
    (r) => { const k = r.int(1, 5); return { q: `Tìm số nguyên $m$ nhỏ nhất để hàm số $y = x^3 - ${3 * k}x^2 + mx + 1$ đồng biến trên $\\mathbb R$.`, ...one(3 * k * k), s: `$y'=3x^2-${6 * k}x+m\\ge0$ với mọi $x$ khi $\\Delta' = ${9 * k * k}-3m\\le0$, tức $m\\ge${3 * k * k}$.`, traps: [{ v: [3 * k * k + 1], why: 'Khi $\\Delta^\\prime=0$ hàm số vẫn đồng biến, nên lấy cả dấu bằng.' }] }; },
  ],
  extrema: [
    (r) => { const p = r.int(-3, 1), q = p + r.int(1, 2) * 2; const d = r.int(-5, 5); const y = (x: number) => 2 * x ** 3 - 3 * (p + q) * x * x + 6 * p * q * x + d; return { q: `Tìm giá trị cực đại của hàm số $y = ${poly([2, -3 * (p + q), 6 * p * q, d])}$.`, ...one(y(p)), s: `$y' = 6${xm(p)}${xm(q)}$ đổi dấu từ dương sang âm tại $x=${p}$, nên giá trị cực đại là $y(${p}) = ${y(p)}$.`, traps: [{ v: [y(q)], why: 'Đây là giá trị cực tiểu. Phải xét dấu $y^\\prime$ để phân biệt.' }, { v: [p], why: 'Đây là điểm cực đại $x_0$, đề hỏi giá trị cực đại $y(x_0)$.' }] }; },
    (r) => { const roots = [r.int(-5, -2), r.int(-1, 1), r.int(2, 5)], pow = [r.int(1, 3), r.int(1, 3), r.int(1, 3)]; if (pow.every((k) => k % 2)) pow[r.int(0, 2)] = 2; const v = pow.filter((k) => k % 2).length; const even = roots.filter((_, i) => pow[i] % 2 === 0); return { q: `Hàm số $f(x)$ có $f'(x) = ${roots.map((x, i) => `${xm(x)}${pow[i] > 1 ? `^${pow[i]}` : ''}`).join('')}$. Hàm số có bao nhiêu điểm cực trị?`, ...one(v), s: `$f'$ không đổi dấu khi qua nghiệm bội chẵn ($${even.map((x) => `x=${x}`).join(',\\ ')}$), nên chỉ có $${v}$ điểm cực trị.`, traps: [{ v: [3], why: '$f^\\prime=0$ chưa đủ. Qua nghiệm bội chẵn $f^\\prime$ không đổi dấu nên không có cực trị.' }] }; },
  ],
  minmax: [
    (r) => { const k = r.int(1, 2), b = k + r.int(1, 2), d = r.int(-5, 5); const y = (x: number) => x ** 3 - 3 * k * k * x + d; const v = Math.max(y(0), y(k), y(b)); return { q: `Tìm giá trị lớn nhất của $y = ${poly([1, 0, -3 * k * k, d])}$ trên đoạn $[0; ${b}]$.`, ...one(v), s: `$y'=0$ tại $x=${k}$. So sánh $y(0)=${y(0)}$, $y(${k})=${y(k)}$, $y(${b})=${y(b)}$: lớn nhất là $${v}$.`, traps: [{ v: [y(-k)], why: `$x=-${k}$ không thuộc đoạn đang xét.` }, { v: [y(k)], why: 'Còn phải so sánh với giá trị ở hai đầu mút.' }].filter((t) => t.v[0] !== v) }; },
    (r) => { const k = r.int(2, 6); return { q: `Tìm giá trị nhỏ nhất của $y = x + \\frac{${k * k}}{x}$ trên khoảng $(0; +\\infty)$.`, ...one(2 * k), s: `$y'=1-\\frac{${k * k}}{x^2}=0$ khi $x=${k}$, giá trị nhỏ nhất là $${2 * k}$.`, traps: [{ v: [k], why: 'Đây là giá trị của $x$, đề hỏi giá trị nhỏ nhất của $y$.' }] }; },
  ],
  asymptote: [
    (r) => { const a = r.nz(6), c = r.int(1, 3), x0 = r.nz(5); let b = r.nz(9); if (a * x0 + b === 0) b++; if (b === 0) b = 1; if (a * x0 + b === 0) b++; return { q: `Đồ thị $y = \\frac{${poly([a, b])}}{${poly([c, -c * x0])}}$ có tiệm cận đứng $x = m$ và tiệm cận ngang $y = n$. Tìm $m$ và $n$.${FR}`, a: [x0, a / c], ordered: true, show: `$m=${x0};\\ n=${frac(a, c)}$`, s: `Mẫu bằng 0 tại $x=${x0}$; giới hạn ở vô cực là $${frac(a, c)}$.`, traps: [{ v: [-x0, a / c], why: 'Sai dấu nghiệm của mẫu.' }] }; },
    (r) => { const p = r.int(1, 4), q = p + r.int(1, 4), cancel = r.next() < 0.6; const top = cancel ? p : q + r.int(1, 3); return { q: `Đồ thị $y = \\frac{x - ${top}}{${poly([1, -(p + q), p * q])}}$ có bao nhiêu đường tiệm cận đứng?`, ...one(cancel ? 1 : 2), s: cancel ? `Rút gọn được $\\frac{1}{x-${q}}$, nên chỉ có một tiệm cận đứng $x=${q}$.` : `Mẫu có hai nghiệm $${p}$ và $${q}$, tử khác 0 tại cả hai, nên có hai tiệm cận đứng.`, traps: cancel ? [{ v: [2], why: `$x=${p}$ cũng làm tử bằng 0 và rút gọn được, nên không phải tiệm cận đứng.` }] : [] }; },
  ],
  antiderivative: [
    (r) => { const a = r.int(1, 4), b = r.nz(5), c = r.nz(6), k = r.int(1, 3), C0 = r.nz(5); const v = a * k ** 3 + b * k * k + c * k + C0; return { q: `$F(x)$ là một nguyên hàm của $f(x) = ${poly([3 * a, 2 * b, c])}$ và $F(0) = ${C0}$. Tính $F(${k})$.`, ...one(v), s: `$F(x) = ${poly([a, b, c, C0])}$, nên $F(${k}) = ${v}$.`, traps: [{ v: [v - C0], why: 'Quên hằng số $C$ tìm từ điều kiện $F(0)$.' }, { v: [6 * a * k + 2 * b], why: 'Đây là đạo hàm, đề hỏi nguyên hàm.' }] }; },
    (r) => { const n = r.int(2, 5), a = r.int(2, 9); return { q: `Biết $\\int ${a}x^{${n}}\\,dx = kx^{${n + 1}} + C$. Tìm $k$.${FR}`, ...rat(a, n + 1), s: `$k = ${frac(a, n + 1)}$.`, traps: [{ v: [a * n], why: 'Đây là quy tắc đạo hàm. Nguyên hàm phải chia cho $n+1$.' }, { v: [a / n], why: 'Phải chia cho số mũ mới $n+1$.' }] }; },
  ],
  integral: [
    (r) => { const p = r.int(0, 2), q = p + r.int(1, 3), a = r.int(1, 3), b = r.nz(5); const F = (x: number) => a * x ** 3 + b * x; const v = F(q) - F(p); return { q: `Tính: $\\int_{${p}}^{${q}} (${poly([3 * a, 0, b])})\\,dx$.`, ...one(v), s: `$F(x) = ${poly([a, 0, b, 0])}$, $F(${q})-F(${p}) = ${F(q)} - ${par(F(p))} = ${v}$.`, traps: [{ v: [-v], why: 'Phải lấy cận trên trừ cận dưới.' }, { v: [F(q) + F(p)], why: 'Phải trừ giá trị ở cận dưới.' }] }; },
    (r) => { const I = r.nz(6), J = r.nz(6), a = r.int(2, 4), b = r.int(2, 5); return { q: `Cho $\\int_0^2 f(x)\\,dx = ${I}$ và $\\int_0^2 g(x)\\,dx = ${J}$. Tính $\\int_0^2 [${a}f(x) - ${b}g(x)]\\,dx$.`, ...one(a * I - b * J), s: `$${a}\\cdot${par(I)} - ${b}\\cdot${par(J)} = ${a * I - b * J}$.`, traps: [{ v: [a * I + b * J], why: 'Sai dấu của tích phân thứ hai.' }] }; },
  ],
  'area-volume': [
    (r) => { const p = r.int(-2, 1), q = p + r.int(1, 4); const d = q - p; return { q: `Tính diện tích hình phẳng giới hạn bởi $y = ${poly([1, 0, 0])}$ và đường thẳng $y = ${poly([p + q, -p * q])}$.${FR}`, ...rat(d ** 3, 6), s: `Giao điểm tại $x=${p}$, $x=${q}$. $S = \\int_{${p}}^{${q}} (${poly([-1, p + q, -p * q])})\\,dx = ${frac(d ** 3, 6)}$.`, traps: [{ v: [-(d ** 3) / 6], why: 'Diện tích không thể âm, phải lấy giá trị tuyệt đối.' }] }; },
    (r) => { const k = r.int(1, 4), b = r.int(1, 3) * 2; const v = (k * b * b) / 2; return { q: `Quay hình phẳng giới hạn bởi $y = \\sqrt{${k === 1 ? '' : k}x}$, trục $Ox$ và $x = ${b}$ quanh trục $Ox$ được khối có thể tích $V = m\\pi$. Tìm $m$.`, ...one(v), s: `$V = \\pi\\int_0^{${b}} ${k === 1 ? '' : k}x\\,dx = ${v}\\pi$.`, traps: [{ v: [k * b * b], why: 'Quên chia 2 khi tính nguyên hàm của $x$.' }] }; },
  ],
  vector3d: [
    (r) => { const [a, b, c, d] = r.pick([[1, 2, 2, 3], [2, 3, 6, 7], [4, 4, 7, 9], [2, 6, 9, 11], [2, 4, 4, 6]] as const), x = r.nz(3), y = r.nz(3), z = r.nz(3); return { q: `Trong không gian $Oxyz$, cho $A(${x};${y};${z})$ và $B(${x + a};${y - b};${z + c})$. Tính $AB$.`, ...one(d), s: `$\\overrightarrow{AB} = (${a};${-b};${c})$, $AB = \\sqrt{${d * d}} = ${d}$.`, traps: [{ v: [d * d], why: 'Còn phải lấy căn bậc hai.' }] }; },
    (r) => { const a = [r.nz(4), r.nz(4), r.nz(4)], x = r.nz(4), y = r.nz(4); const g = a[2]; const need = -(a[0] * x + a[1] * y); return { q: `Tìm $m$ để hai vectơ $\\vec a = (${a.join(';')})$ và $\\vec b = (${x};${y};m)$ vuông góc.${FR}`, ...rat(need, g), s: `$\\vec a\\cdot\\vec b = ${a[0] * x + a[1] * y} ${sg(g)}m = 0$, nên $m = ${frac(need, g)}$.`, traps: need ? [{ v: [-need / g], why: 'Sai dấu khi chuyển vế.' }] : [] }; },
  ],
  plane3d: [
    (r) => { const [a, b, c, n] = r.pick([[1, 2, 2, 3], [2, 1, 2, 3], [2, 3, 6, 7], [2, 2, 1, 3]] as const), x = r.nz(3), y = r.nz(3), z = r.nz(3), d = r.int(1, 5); const k = n * d - a * x + b * y - c * z; return { q: `Tính khoảng cách từ $M(${x};${y};${z})$ đến mặt phẳng $${a === 1 ? '' : a}x - ${b === 1 ? '' : b}y + ${c === 1 ? '' : c}z ${k ? sg(k) : ''} = 0$.`, ...one(d), s: `Tử số là $|${a}\\cdot${par(x)} - ${b}\\cdot${par(y)} + ${c}\\cdot${par(z)} ${k ? sg(k) : ''}| = ${n * d}$, mẫu là $\\sqrt{${n * n}}=${n}$, nên khoảng cách bằng $${d}$.`, traps: [{ v: [n * d], why: 'Còn phải chia cho $\\sqrt{a^2+b^2+c^2}$.' }] }; },
    (r) => { const n = [r.int(1, 4), r.nz(4), r.nz(4)], p = [r.nz(3), r.nz(3), r.nz(3)]; const v = -(n[0] * p[0] + n[1] * p[1] + n[2] * p[2]); return { q: `Mặt phẳng qua $A(${p.join(';')})$ có vectơ pháp tuyến $(${n.join(';')})$ có phương trình $${poly([n[0], 0])} ${n[1] < 0 ? '-' : '+'} ${Math.abs(n[1]) === 1 ? '' : Math.abs(n[1])}y ${n[2] < 0 ? '-' : '+'} ${Math.abs(n[2]) === 1 ? '' : Math.abs(n[2])}z + d = 0$. Tìm $d$.`, ...one(v), s: `Thay tọa độ $A$ vào phương trình được $d = ${v}$.`, traps: v ? [{ v: [-v], why: 'Sai dấu: $d=-(ax_A+by_A+cz_A)$.' }] : [] }; },
  ],
  'cond-prob': [
    (r) => { const b = r.int(4, 8), ab = r.int(1, b - 1); return { q: `Cho $P(B) = ${f(b / 10)}$ và $P(AB) = ${f(ab / 10)}$. Tính $P(A\\mid B)$.${FR}`, ...rat(ab, b), s: `$\\frac{${f(ab / 10)}}{${f(b / 10)}} = ${frac(ab, b)}$.`, traps: [{ v: [(ab * b) / 100], why: 'Phải chia $P(AB)$ cho $P(B)$, không phải nhân.' }] }; },
    (r) => { const p = r.pick([20, 30, 40, 60]), x = r.int(1, 4) * 10, y = r.int(5, 9) * 10; const v = (p * x + (100 - p) * y) / 10000; return { q: `Trường có $${p}\\%$ học sinh ở nội trú. Tỉ lệ thích bóng đá là $${x}\\%$ ở nhóm nội trú và $${y}\\%$ ở nhóm còn lại. Chọn ngẫu nhiên một học sinh, tính xác suất bạn đó thích bóng đá (ghi số thập phân).`, ...one(v), s: `$${f(p / 100)}\\cdot${f(x / 100)} + ${f((100 - p) / 100)}\\cdot${f(y / 100)} = ${f(v)}$.`, traps: [{ v: [(x + y) / 200], why: 'Hai nhóm không đông bằng nhau, phải nhân với tỉ lệ của từng nhóm.' }] }; },
  ],
};

export function makeQuestion(skill: string, variant: number, seed: number): SkillQuestion {
  const list = TEMPLATES[skill];
  const q = list[variant % list.length](new Rng(seed));
  q.a = q.a.map((x) => Math.round(x * 1e9) / 1e9 + 0);
  return q;
}

const same = (x: number, y: number) => Math.abs(x - y) <= Math.max(1e-6, 0.005 * Math.min(1, Math.abs(y)) + (Number.isInteger(y) ? 0 : 0.0051));
function matches(expected: number[], got: number[], ordered = false): boolean {
  if (got.length !== expected.length) return false;
  if (ordered) return expected.every((e, i) => same(got[i], e));
  const left = [...got];
  return expected.every((e) => {
    const i = left.findIndex((g) => same(g, e));
    if (i < 0) return false;
    left.splice(i, 1);
    return true;
  });
}
/** Checks typed numbers. `why` names the typical mistake behind a wrong answer when it is a known one. */
export function checkAnswer(question: SkillQuestion, got: number[]): { ok: boolean; why?: string } {
  if (matches(question.a, got, question.ordered)) return { ok: true };
  if (question.ordered && matches(question.a, got)) return { ok: false, why: 'Đúng các số nhưng sai thứ tự. Ghi theo thứ tự đề hỏi.' };
  return { ok: false, why: question.traps?.find((t) => !matches(question.a, t.v, question.ordered) && matches(t.v, got, question.ordered))?.why };
}

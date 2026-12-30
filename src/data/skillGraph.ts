/**
 * The Math knowledge map: skills from grade 6 to 12 and what each one builds on.
 * `needs` holds direct prerequisites only; the root of a mistake is searched along these links.
 * Every skill must have question templates in server/skills/questions.ts.
 */
export type Strand = 'number' | 'algebra' | 'function' | 'geometry' | 'calculus' | 'chance';

export interface Skill {
  id: string;
  grade: number;
  strand: Strand;
  vi: string;
  en: string;
  needs: string[];
  /** The one thing to remember, shown when this skill turns out to be a gap. */
  tip: string;
}

export const STRANDS: Record<Strand, { vi: string; en: string }> = {
  number: { vi: 'Số học', en: 'Numbers' },
  algebra: { vi: 'Đại số', en: 'Algebra' },
  function: { vi: 'Hàm số, dãy số', en: 'Functions and sequences' },
  geometry: { vi: 'Hình học', en: 'Geometry' },
  calculus: { vi: 'Giải tích', en: 'Calculus' },
  chance: { vi: 'Tổ hợp, xác suất', en: 'Counting and probability' },
};

const s = (id: string, grade: number, strand: Strand, vi: string, en: string, needs: string[], tip: string): Skill => ({ id, grade, strand, vi, en, needs, tip });

export const SKILLS: Skill[] = [
  s('int-ops', 6, 'number', 'Cộng, trừ, nhân số nguyên', 'Integer operations', [], 'Trừ một số là cộng với số đối: $a-(-b)=a+b$. Tích hai số âm là số dương.'),
  s('order-ops', 6, 'number', 'Thứ tự thực hiện phép tính', 'Order of operations', ['int-ops'], 'Trong ngoặc trước, rồi lũy thừa, rồi nhân chia, cuối cùng là cộng trừ.'),
  s('gcd-lcm', 6, 'number', 'ƯCLN và BCNN', 'GCD and LCM', [], 'Phân tích ra thừa số nguyên tố: ƯCLN lấy thừa số chung với số mũ nhỏ nhất, BCNN lấy mọi thừa số với số mũ lớn nhất.'),
  s('fraction', 6, 'number', 'Phép tính với phân số', 'Fractions', ['int-ops', 'gcd-lcm'], 'Cộng trừ phải quy đồng mẫu. Chia cho một phân số là nhân với phân số nghịch đảo.'),
  s('percent', 6, 'number', 'Tỉ số phần trăm', 'Percentages', ['fraction'], 'Tăng $p\\%$ là nhân với $1+\\frac{p}{100}$, giảm $p\\%$ là nhân với $1-\\frac{p}{100}$.'),
  s('rational', 7, 'number', 'Số hữu tỉ và quy tắc chuyển vế', 'Rational numbers', ['fraction'], 'Chuyển một số hạng sang vế kia thì phải đổi dấu số hạng đó.'),
  s('power', 7, 'number', 'Lũy thừa và quy tắc số mũ', 'Exponent rules', ['order-ops'], '$a^m\\cdot a^n=a^{m+n}$, $a^m:a^n=a^{m-n}$, $(a^m)^n=a^{mn}$.'),
  s('proportion', 7, 'number', 'Tỉ lệ thức, dãy tỉ số bằng nhau', 'Proportions', ['rational'], '$\\frac{x}{a}=\\frac{y}{b}=\\frac{x+y}{a+b}$.'),
  s('abs-value', 7, 'number', 'Giá trị tuyệt đối', 'Absolute value', ['rational'], '$|A|=k$ với $k>0$ có hai trường hợp: $A=k$ hoặc $A=-k$.'),
  s('triangle-angle', 7, 'geometry', 'Tổng các góc trong tam giác', 'Angles of a triangle', ['int-ops'], 'Tổng ba góc bằng $180^\\circ$. Góc ngoài bằng tổng hai góc trong không kề với nó.'),
  s('sqrt', 9, 'number', 'Căn bậc hai', 'Square roots', ['power'], '$\\sqrt{a^2b}=|a|\\sqrt b$. Chỉ gộp được các căn có cùng biểu thức dưới dấu căn.'),
  s('poly-ops', 8, 'algebra', 'Cộng, trừ, nhân đa thức', 'Polynomial operations', ['power', 'int-ops'], 'Dấu trừ trước ngoặc đổi dấu mọi số hạng trong ngoặc. Nhân từng số hạng với từng số hạng.'),
  s('identities', 8, 'algebra', 'Hằng đẳng thức đáng nhớ', 'Algebraic identities', ['poly-ops'], '$(a\\pm b)^2=a^2\\pm2ab+b^2$, nhớ số hạng $2ab$. $a^2-b^2=(a-b)(a+b)$.'),
  s('factor', 8, 'algebra', 'Phân tích đa thức thành nhân tử', 'Factoring', ['identities'], 'Đặt nhân tử chung trước, rồi mới tách hạng tử hoặc dùng hằng đẳng thức.'),
  s('alg-fraction', 8, 'algebra', 'Phân thức đại số', 'Algebraic fractions', ['factor', 'fraction'], 'Chỉ rút gọn được nhân tử chung của cả tử và mẫu, không gạch từng số hạng.'),
  s('linear-eq', 8, 'algebra', 'Phương trình bậc nhất', 'Linear equations', ['rational', 'poly-ops'], 'Bỏ ngoặc, chuyển vế đổi dấu, thu gọn về $ax=b$ rồi chia hai vế cho $a$.'),
  s('linear-fn', 8, 'function', 'Hàm số bậc nhất', 'Linear functions', ['linear-eq'], 'Với $y=ax+b$, $a$ là hệ số góc. Hai đường thẳng song song có cùng $a$ và khác $b$.'),
  s('similar', 8, 'geometry', 'Định lí Thalès, tam giác đồng dạng', 'Thales and similar triangles', ['proportion'], 'Viết đúng thứ tự đỉnh tương ứng rồi mới lập tỉ số. Tỉ số diện tích bằng bình phương tỉ số đồng dạng.'),
  s('pythagoras', 8, 'geometry', 'Định lí Pythagore', 'Pythagorean theorem', ['sqrt'], 'Bình phương cạnh huyền bằng tổng bình phương hai cạnh góc vuông.'),
  s('linear-ineq', 9, 'algebra', 'Bất phương trình bậc nhất', 'Linear inequalities', ['linear-eq'], 'Nhân hoặc chia hai vế cho số âm thì phải đổi chiều bất đẳng thức.'),
  s('system2', 9, 'algebra', 'Hệ hai phương trình bậc nhất', 'Linear systems', ['linear-eq'], 'Làm cho hệ số của một ẩn bằng nhau hoặc đối nhau rồi trừ hoặc cộng hai phương trình.'),
  s('quad-eq', 9, 'algebra', 'Phương trình bậc hai', 'Quadratic equations', ['sqrt', 'factor', 'linear-eq'], '$\\Delta=b^2-4ac$, $x=\\frac{-b\\pm\\sqrt\\Delta}{2a}$. Chú ý dấu của $b$ và $c$.'),
  s('viete', 9, 'algebra', 'Định lí Viète', 'Vieta’s formulas', ['quad-eq', 'identities'], '$x_1+x_2=-\\frac ba$ và $x_1x_2=\\frac ca$, chỉ dùng khi phương trình có nghiệm.'),
  s('trig-acute', 9, 'geometry', 'Tỉ số lượng giác của góc nhọn', 'Right-triangle trigonometry', ['pythagoras', 'proportion'], '$\\sin=\\frac{\\text{đối}}{\\text{huyền}}$, $\\cos=\\frac{\\text{kề}}{\\text{huyền}}$, $\\tan=\\frac{\\text{đối}}{\\text{kề}}$.'),
  s('circle', 9, 'geometry', 'Góc nội tiếp, góc ở tâm', 'Inscribed angles', ['triangle-angle'], 'Góc nội tiếp bằng nửa góc ở tâm cùng chắn một cung. Tứ giác nội tiếp có tổng hai góc đối bằng $180^\\circ$.'),
  s('quad-fn', 10, 'function', 'Hàm số bậc hai, parabol', 'Quadratic functions', ['quad-eq', 'linear-fn'], 'Đỉnh có hoành độ $-\\frac{b}{2a}$. Thay vào hàm số để tìm tung độ.'),
  s('sign-table', 10, 'algebra', 'Dấu tam thức, bất phương trình bậc hai', 'Quadratic inequalities', ['quad-eq', 'linear-ineq'], 'Ngoài hai nghiệm cùng dấu với $a$, giữa hai nghiệm trái dấu với $a$.'),
  s('vector', 10, 'geometry', 'Tọa độ vectơ, tích vô hướng', 'Vectors and dot product', ['int-ops', 'pythagoras'], '$\\overrightarrow{AB}=(x_B-x_A;\\,y_B-y_A)$: lấy điểm cuối trừ điểm đầu.'),
  s('line-oxy', 10, 'geometry', 'Đường thẳng trong mặt phẳng Oxy', 'Lines in the plane', ['vector', 'linear-fn'], 'Đường thẳng $ax+by+c=0$ có vectơ pháp tuyến $(a;b)$ và vectơ chỉ phương $(-b;a)$.'),
  s('circle-oxy', 10, 'geometry', 'Phương trình đường tròn', 'Circle equations', ['line-oxy', 'identities'], '$x^2+y^2-2ax-2by+c=0$ có tâm $(a;b)$ và $R=\\sqrt{a^2+b^2-c}$.'),
  s('cosine-law', 10, 'geometry', 'Định lí côsin, diện tích tam giác', 'Law of cosines', ['trig-acute'], '$a^2=b^2+c^2-2bc\\cos A$ và $S=\\frac12bc\\sin A$.'),
  s('counting', 10, 'chance', 'Hoán vị, chỉnh hợp, tổ hợp', 'Counting', ['order-ops'], 'Có thứ tự thì dùng chỉnh hợp, không kể thứ tự thì dùng tổ hợp: $C_n^k=\\frac{A_n^k}{k!}$.'),
  s('probability', 10, 'chance', 'Xác suất cổ điển', 'Classical probability', ['counting', 'fraction'], '$P(A)=\\frac{n(A)}{n(\\Omega)}$. Hai số phải đếm theo cùng một cách.'),
  s('trig-formula', 11, 'algebra', 'Công thức lượng giác', 'Trigonometric identities', ['trig-acute', 'identities'], '$\\sin^2x+\\cos^2x=1$. Xét góc thuộc góc phần tư nào để chọn dấu.'),
  s('arith-seq', 11, 'function', 'Cấp số cộng', 'Arithmetic sequences', ['system2'], '$u_n=u_1+(n-1)d$ và $S_n=\\frac{n(u_1+u_n)}2$.'),
  s('geo-seq', 11, 'function', 'Cấp số nhân', 'Geometric sequences', ['power', 'rational'], '$u_n=u_1q^{n-1}$ và $S_n=u_1\\frac{q^n-1}{q-1}$.'),
  s('exp-log', 11, 'function', 'Lũy thừa, lôgarit', 'Logarithms', ['power'], '$\\log_a(xy)=\\log_ax+\\log_ay$, $\\log_{a}x^n=n\\log_ax$, $\\log_{a^n}x=\\frac1n\\log_ax$.'),
  s('exp-eq', 11, 'algebra', 'Phương trình mũ, lôgarit', 'Exponential equations', ['exp-log', 'quad-eq'], 'Đưa về cùng cơ số hoặc đặt ẩn phụ. Phương trình lôgarit phải kiểm tra điều kiện.'),
  s('limit', 11, 'calculus', 'Giới hạn', 'Limits', ['alg-fraction'], 'Dạng $\\frac00$ thì phân tích và rút gọn nhân tử chung. Ở vô cực thì chia cả tử và mẫu cho lũy thừa cao nhất.'),
  s('derivative', 11, 'calculus', 'Quy tắc tính đạo hàm', 'Derivatives', ['power', 'alg-fraction'], '$(x^n)^\\prime=nx^{n-1}$, $(uv)^\\prime=u^\\prime v+uv^\\prime$, $\\left(\\frac uv\\right)^\\prime=\\frac{u^\\prime v-uv^\\prime}{v^2}$.'),
  s('tangent', 11, 'calculus', 'Tiếp tuyến của đồ thị', 'Tangent lines', ['derivative', 'linear-fn'], 'Hệ số góc của tiếp tuyến tại $x_0$ là $f^\\prime(x_0)$: $y=f^\\prime(x_0)(x-x_0)+f(x_0)$.'),
  s('monotone', 12, 'calculus', 'Tính đơn điệu của hàm số', 'Monotonicity', ['derivative', 'sign-table'], 'Hàm số đồng biến khi $f^\\prime(x)>0$ và nghịch biến khi $f^\\prime(x)<0$. Phải xét dấu $f^\\prime$.'),
  s('extrema', 12, 'calculus', 'Cực trị của hàm số', 'Local extrema', ['monotone'], '$f^\\prime$ đổi dấu từ dương sang âm là cực đại, từ âm sang dương là cực tiểu. $f^\\prime(x_0)=0$ thôi chưa đủ.'),
  s('minmax', 12, 'calculus', 'Giá trị lớn nhất, nhỏ nhất', 'Absolute extrema', ['derivative', 'quad-eq'], 'So sánh giá trị tại các điểm có $f^\\prime=0$ trong đoạn và tại hai đầu mút.'),
  s('asymptote', 12, 'calculus', 'Đường tiệm cận', 'Asymptotes', ['limit'], 'Tiệm cận đứng ở nghiệm của mẫu mà không triệt tiêu được với tử. Tiệm cận ngang là giới hạn ở vô cực.'),
  s('antiderivative', 12, 'calculus', 'Nguyên hàm', 'Antiderivatives', ['derivative', 'fraction'], '$\\int x^n\\,dx=\\frac{x^{n+1}}{n+1}+C$ với $n\\ne-1$. Tính đạo hàm kết quả để kiểm tra.'),
  s('integral', 12, 'calculus', 'Tích phân', 'Definite integrals', ['antiderivative', 'order-ops'], '$\\int_a^bf(x)\\,dx=F(b)-F(a)$: cận trên trừ cận dưới.'),
  s('area-volume', 12, 'calculus', 'Diện tích, thể tích bằng tích phân', 'Area and volume', ['integral', 'quad-eq'], '$S=\\int_a^b|f(x)-g(x)|\\,dx$. Cận là hoành độ giao điểm. Thể tích tròn xoay có thêm $\\pi$ và bình phương hàm số.'),
  s('vector3d', 12, 'geometry', 'Tọa độ trong không gian Oxyz', 'Vectors in space', ['vector'], '$AB=\\sqrt{(x_B-x_A)^2+(y_B-y_A)^2+(z_B-z_A)^2}$.'),
  s('plane3d', 12, 'geometry', 'Phương trình mặt phẳng', 'Planes in space', ['vector3d', 'line-oxy'], '$d(M,(P))=\\frac{|ax_0+by_0+cz_0+d|}{\\sqrt{a^2+b^2+c^2}}$.'),
  s('cond-prob', 12, 'chance', 'Xác suất có điều kiện', 'Conditional probability', ['probability', 'percent'], '$P(A\\mid B)=\\frac{P(AB)}{P(B)}$. Xác suất toàn phần: cộng theo từng trường hợp.'),
];

export const SKILL_BY_ID = new Map(SKILLS.map((x) => [x.id, x]));

/** Skills that directly build on this one. */
export const usedBy = (id: string): Skill[] => SKILLS.filter((x) => x.needs.includes(id));

/** Every skill this one rests on, nearest first. */
export function ancestors(id: string): string[] {
  const out: string[] = [];
  let level = SKILL_BY_ID.get(id)?.needs ?? [];
  while (level.length) {
    const next: string[] = [];
    for (const x of level) if (!out.includes(x)) { out.push(x); next.push(...(SKILL_BY_ID.get(x)?.needs ?? [])); }
    level = next;
  }
  return out;
}

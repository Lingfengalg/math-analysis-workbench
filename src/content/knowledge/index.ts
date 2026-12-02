import { z } from 'zod';
import { knowledgeCardSchema } from '@/shared/contracts';

// Starter examples only; the course team must independently review and expand.
export const knowledgeCards = z.array(knowledgeCardSchema).parse([
  {
    id: 'limit-square',
    topic: 'limit',
    title: '函数极限：靠近，而非到达',
    definition:
      '当 x 在去心邻域内趋近 a 时，若函数值可以任意接近 L，则称 L 为该函数在 a 处的极限。函数在 a 处可以没有定义。',
    formula: '\\lim_{x\\to a} f(x)=L',
    conditions: [
      '在 a 的某个去心邻域内有定义。',
      '两侧极限都存在且相等时，双侧极限才存在。',
    ],
    examples: [
      {
        explanation: '观察 x² 在 x 趋近 1 时的变化，其函数值趋近 1。',
        plot: {
          expression: 'x^2',
          xMin: -2,
          xMax: 3,
          sourceKnowledgeId: 'limit-square',
        },
      },
    ],
    pitfalls: [
      '不能仅凭图像或有限次采样证明极限存在。',
      '极限存在不要求 f(a) 等于该极限，甚至不要求 f(a) 有定义。',
    ],
    related: ['continuity-reciprocal', 'derivative-absolute'],
    references: [
      '参考主题：函数极限的 ε-δ 定义；提交前由组员对照本课程教材补充版本与页码。',
    ],
  },
  {
    id: 'continuity-reciprocal',
    topic: 'continuity',
    title: '连续性：先检查定义域',
    definition:
      '设 D 是函数定义域，a ∈ D。若对任意 ε > 0，都存在 δ > 0，使定义域内满足 |x − a| < δ 的 x 均有 |f(x) − f(a)| < ε，则称函数在 a 处连续。',
    formula: 'x\\in D,\\quad |x-a|<\\delta\\implies |f(x)-f(a)|<\\varepsilon',
    conditions: [
      'a 是函数定义域中的点。',
      '当 a 是定义域的聚点时，连续等价于按定义域取值趋近 a 的函数极限等于 f(a)。',
      '区间端点通常使用对应的单侧极限；定义域的孤立点按上述相对定义域的定义连续，不使用去心极限刻画。',
    ],
    examples: [
      {
        explanation:
          '1/x 在 (-∞, 0) 与 (0, +∞) 上连续，但 0 不在定义域中，不能说它在 0 点连续。',
        plot: {
          expression: '1/x',
          xMin: -5,
          xMax: 5,
          sourceKnowledgeId: 'continuity-reciprocal',
        },
      },
      {
        explanation:
          '例如函数 f(x) = x 的定义域为 {0} ∪ [1, 2]，0 是定义域的孤立点；按相对定义域的 ε-δ 定义，f 在 0 处连续。',
      },
    ],
    pitfalls: [
      '图中看起来平滑不代表已证明连续。',
      '不能不加条件地用去心极限刻画孤立点处的连续性。',
      '绘图不得把 1/x 在 0 两侧的分支直接相连。',
    ],
    references: [
      '参考主题：函数连续性与定义域；提交前对照本课程教材补充引用。',
    ],
    related: ['limit-square', 'derivative-absolute'],
  },
  {
    id: 'derivative-absolute',
    topic: 'derivative',
    title: '可导与连续：逆命题不成立',
    definition: '导数是差商的极限。内点处可导必连续，但连续不一定可导。',
    formula: "f'(a)=\\lim_{h\\to0}\\frac{f(a+h)-f(a)}{h}",
    conditions: ['函数在 a 附近有定义。', '差商的左右极限存在、有限且相等。'],
    examples: [
      {
        explanation:
          '|x| 在 0 处连续，左导数为 -1，右导数为 1，因此在 0 处不可导。',
        plot: {
          expression: 'abs(x)',
          xMin: -3,
          xMax: 3,
          sourceKnowledgeId: 'derivative-absolute',
        },
      },
    ],
    pitfalls: [
      '不能把“可导必连续”倒过来使用。',
      '数值差商只是观察工具，不能替代极限论证。',
    ],
    related: ['continuity-reciprocal', 'limit-square'],
    references: [
      '参考主题：导数定义及可导与连续的关系；提交前对照本课程教材补充引用。',
    ],
  },
  // 第 3–6 章（一元积分、常微分方程、多元微分、多元积分）。
  // 题目均为原创示例，用于演示章节题型；不转载第三方习题册原文。
  {
    id: 'integral-fundamental-theorem',
    topic: 'integral',
    title: '定积分与变限积分',
    definition:
      '定积分是积分和的极限；变限积分把上限当作变量，是微积分基本定理的桥梁。',
    formula: '\\frac{d}{dx}\\int_{a}^{x}f(t)\\,dt=f(x)',
    conditions: [
      'f 在 [a, b] 上可积（连续即可积）。',
      '变限积分求导要求被积函数连续，且上限可导。',
    ],
    examples: [
      {
        explanation:
          '题目：求 d/dx ∫₀^{x²} sin t dt。解：由变限积分求导法则得 sin(x²)·2x。',
      },
    ],
    pitfalls: [
      '上限是复合函数时忘记乘以内层导数。',
      '把「可积」与「连续」当成同一件事：有有限个间断点的有界函数仍可积。',
    ],
    references: [
      '原创示例题目；章节主题参照《工科数学分析基础》对应章节，引用版本与页码待课程组补充。',
    ],
  },
  {
    id: 'integral-techniques',
    topic: 'integral',
    title: '换元、分部与定积分应用',
    definition:
      '换元把复杂被积函数化为基本形式；分部积分来自乘积求导公式；定积分可求面积与旋转体体积。',
    formula:
      '\\int_{a}^{b}u\\,dv=\\left[uv\\right]_{a}^{b}-\\int_{a}^{b}v\\,du',
    conditions: [
      '定积分换元需同时改写积分上下限，换元函数在区间上单调可导。',
      '面积与体积公式要求区域边界明确、被积函数在区间上连续。',
    ],
    examples: [
      {
        explanation:
          '题目：求 ∫₀^{π/2} x sin x dx。解：分部积分得 [-x cos x + sin x]₀^{π/2} = 1。',
      },
      {
        explanation:
          '题目：y = x 与 y = x² 在 [0,1] 围成的区域绕 x 轴旋转，求体积。解：π∫₀¹(x² − x⁴)dx = 2π/15。',
      },
    ],
    pitfalls: [
      '换元后仍用旧上下限，导致结果差一个符号或常数。',
      '求面积时不判断上下曲线关系，直接相减可能得到负值。',
    ],
    references: [
      '原创示例题目；章节主题参照《工科数学分析基础》对应章节，引用版本与页码待课程组补充。',
    ],
  },
  {
    id: 'ode-first-order',
    topic: 'ode',
    title: '可分离变量与一阶线性方程',
    definition:
      '可分离方程可写成 y′ = g(x)h(y)；一阶线性方程 y′ + P(x)y = Q(x) 可用积分因子求解。',
    formula: 'y=e^{-\\int P\\,dx}\\left(\\int Q\\,e^{\\int P\\,dx}dx+C\\right)',
    conditions: [
      '分离变量时需 h(y) ≠ 0，否则要单独检查常数解。',
      '积分因子法要求 P、Q 在求解区间上连续。',
    ],
    examples: [
      {
        explanation:
          '题目：解 y′ = xy，y(0)=1。解：dy/y = x dx，得 ln|y| = x²/2 + C，由初值 y = e^{x²/2}。',
      },
    ],
    pitfalls: [
      '两边同除 h(y) 时漏掉 h(y)=0 对应的解。',
      '初值条件代入前先整理出显式常数，否则容易代错。',
    ],
    references: [
      '原创示例题目；章节主题参照《工科数学分析基础》对应章节，引用版本与页码待课程组补充。',
    ],
  },
  {
    id: 'ode-constant-coefficient',
    topic: 'ode',
    title: '二阶常系数线性方程',
    definition:
      'y″ + py′ + qy = f(x)：先解齐次特征方程，再按 f(x) 形式找特解，通解为齐次通解加一个特解。',
    formula: 'r^{2}+pr+q=0',
    conditions: [
      '齐次通解由特征根的重数决定：两不同实根、重根、共轭复根三种情形。',
      '非齐次特解形式取决于 f(x) 与特征根是否重合。',
    ],
    examples: [
      {
        explanation:
          '题目：解 y″ − 3y′ + 2y = 0。解：r² − 3r + 2 = 0 得 r = 1, 2，通解 y = C₁e^x + C₂e^{2x}。',
      },
      {
        explanation:
          '题目：解 y″ + y = 1。解：齐次通解 C₁cos x + C₂sin x，特解 y = 1，故通解为 C₁cos x + C₂sin x + 1。',
      },
    ],
    pitfalls: [
      '把重根情形写成两个相同指数项的线性组合（应为 (C₁ + C₂x)e^{rx}）。',
      '非齐次项与特征根重合时仍套用普通特解形式，导致无解。',
    ],
    references: [
      '原创示例题目；章节主题参照《工科数学分析基础》对应章节，引用版本与页码待课程组补充。',
    ],
  },
  {
    id: 'multivariable-partial',
    topic: 'multivariable-diff',
    title: '偏导数、全微分与可微性',
    definition:
      '偏导数固定其余变量对单个变量求导；可微要求增量可被线性主部一致逼近，比偏导存在更强。',
    formula: 'dz=f_x\\,dx+f_y\\,dy',
    conditions: [
      '偏导数存在不保证连续，更不保证可微。',
      '偏导在一点附近连续是可微的充分条件，不是必要条件。',
    ],
    examples: [
      {
        explanation:
          '题目：f(x,y)=xy/(x²+y²)（原点补 0），判断原点处的连续性。解：沿 y=x 极限为 1/2，沿 y=0 为 0，故不连续；但两个偏导数在原点都存在（均为 0），说明偏导存在不推出连续。',
      },
    ],
    pitfalls: [
      '用「偏导存在」直接当成「可微」。',
      '只沿一条路径求极限就断言二重极限存在。',
    ],
    references: [
      '原创示例题目；章节主题参照《工科数学分析基础》对应章节，引用版本与页码待课程组补充。',
    ],
  },
  {
    id: 'multivariable-extrema',
    topic: 'multivariable-diff',
    title: '多元极值与 Lagrange 乘数法',
    definition:
      '无约束极值先找驻点再用二阶判别；约束极值用 Lagrange 乘数法把约束并入梯度条件。',
    formula: '\\nabla f=\\lambda\\nabla g',
    conditions: [
      '二阶判别需要 Hessian 在驻点处正定或负定；不定时需另作判断。',
      'Lagrange 法要求约束曲面光滑（∇g ≠ 0），并比较所有候选点与边界。',
    ],
    examples: [
      {
        explanation:
          '题目：求 f(x,y)=x²+y²−2x 在 x²+y²=1 上的最值。解：约束下 f = 1 − 2x，x ∈ [−1,1]，最大 3（x=−1），最小 −1（x=1）。',
      },
    ],
    pitfalls: [
      '只解驻点方程而漏掉边界或约束退化的点。',
      '用 Hessian 判别时忘记先确认该点确实是驻点。',
    ],
    references: [
      '原创示例题目；章节主题参照《工科数学分析基础》对应章节，引用版本与页码待课程组补充。',
    ],
  },
  {
    id: 'multiple-integral-coordinates',
    topic: 'multivariable-integral',
    title: '二重、三重积分与坐标变换',
    definition:
      '重积分把区域上的求和化为累次积分；极坐标、柱坐标、球坐标通过雅可比因子简化对称区域。',
    formula:
      '\\iint_{D}f\\,dA=\\int\\!\\!\\int f(r\\cos\\theta,r\\sin\\theta)\\,r\\,dr\\,d\\theta',
    conditions: [
      '极坐标需 r ≥ 0，并正确描述 θ 的范围。',
      '球坐标体积元为 ρ² sin φ dρ dφ dθ，柱坐标为 r dr dθ dz。',
    ],
    examples: [
      {
        explanation:
          '题目：求单位圆盘上 e^{−(x²+y²)} 的二重积分。解：极坐标下 ∫₀^{2π}∫₀¹ e^{−r²} r dr dθ = π(1 − e^{−1})。',
      },
      {
        explanation:
          '题目：用球坐标求半径 R 的球体积。解：∫₀^{2π}∫₀^{π}∫₀^{R} ρ² sin φ dρ dφ dθ = 4πR³/3。',
      },
    ],
    pitfalls: [
      '极坐标下漏掉雅可比因子 r。',
      'θ 的范围按直角坐标习惯写错，导致重复或漏算区域。',
    ],
    references: [
      '原创示例题目；章节主题参照《工科数学分析基础》对应章节，引用版本与页码待课程组补充。',
    ],
  },
  {
    id: 'line-surface-integrals',
    topic: 'multivariable-integral',
    title: '线面积分与 Green、Gauss、Stokes 公式',
    definition:
      '线面积分把函数或向量场沿曲线、曲面求和；三大公式把边界上的积分与内部的重积分联系起来。',
    formula: '\\oint_{C}P\\,dx+Q\\,dy=\\iint_{D}\\left(Q_x-P_y\\right)dA',
    conditions: [
      'Green 公式要求 C 为分段光滑闭曲线、取正向，P、Q 在闭区域上有连续偏导。',
      'Gauss、Stokes 要求曲面分片光滑、定向与边界一致。',
    ],
    examples: [
      {
        explanation:
          '题目：沿单位圆正向计算 ∮ (x dy − y dx)。解：由 Green 公式，Q_x − P_y = 1 − (−1) = 2，区域面积为 π，故积分为 2π。',
      },
    ],
    pitfalls: [
      '曲线方向取反后忘记整体变号。',
      '区域内有奇点时直接套用 Green 公式，未先挖去奇点。',
    ],
    references: [
      '原创示例题目；章节主题参照《工科数学分析基础》对应章节，引用版本与页码待课程组补充。',
    ],
  },
]);

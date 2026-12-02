import { z } from 'zod';

export const plotRequestSchema = z
  .object({
    expression: z
      .string()
      .trim()
      .min(1, '请输入函数表达式')
      .max(160, '表达式最多 160 个字符'),
    xMin: z.number().finite().min(-10000).max(10000),
    xMax: z.number().finite().min(-10000).max(10000),
    sourceKnowledgeId: z.string().max(100).optional(),
  })
  .refine((value) => value.xMin < value.xMax, {
    message: '左端点必须小于右端点',
    path: ['xMax'],
  });

export type PlotRequest = z.infer<typeof plotRequestSchema>;
export type PlotPoint = [number, number | null];
/** 水平渐近趋势候选：数值启发式结果，可能漏检或误判，不构成极限证明。 */
export interface HorizontalAsymptoteCandidate {
  side: 'left' | 'right';
  /** 候选水平线 y 值（尾部后半段均值，数值近似，不等于极限值）。 */
  y: number;
  /** 虚线绘制范围（该尾部的 x 跨度）。 */
  xFrom: number;
  xTo: number;
}
export interface PlotResult {
  points: PlotPoint[];
  gaps: number;
  /** 仅函数模式产生；数列模式不检测渐近趋势。 */
  asymptotes?: HorizontalAsymptoteCandidate[];
}

/** 数列绘图请求：通项表达式写作 a_n（变量用 n 表示项序号），计算前 terms 项。 */
export const sequenceRequestSchema = z.object({
  expression: z
    .string()
    .trim()
    .min(1, '请输入通项表达式')
    .max(160, '表达式最多 160 个字符'),
  terms: z
    .number()
    .int('项数须为整数')
    .min(2, '项数至少为 2')
    .max(1000, '项数最多为 1000'),
});

export type SequenceRequest = z.infer<typeof sequenceRequestSchema>;

/** 两条曲线差值的近似零点（数值二分），不构成交点存在的证明。 */
export interface IntersectionPoint {
  x: number;
  y: number;
}
export interface IntersectionResult {
  points: IntersectionPoint[];
}
/** Worker 协议：按 kind 区分函数采样与数列采样，响应格式相同。 */
/** 符号导数在给定点的数值，不构成极限证明。 */
export interface TangentResult {
  slope: number;
  value: number;
}
/** 数值计算的泰勒系数及采样点。 */
export interface TaylorResult {
  coefficients: number[];
  points: PlotPoint[];
}
export type PlotWorkerMessage =
  | {
      type: 'editor-roundtrip';
      original: string;
      converted: string;
      variable: 'x' | 'n';
    }
  | { type: 'plot'; request: PlotRequest }
  | { type: 'sequence'; request: SequenceRequest }
  | { type: 'intersections'; a: PlotRequest; b: PlotRequest }
  | { type: 'tangent'; request: PlotRequest; x0: number }
  | { type: 'taylor'; request: PlotRequest; center: number; order: number };
export type PlotWorkerResponse =
  | { ok: true; type: 'editor-roundtrip' }
  | { ok: true; type: 'plot' | 'sequence'; data: PlotResult }
  | { ok: true; type: 'intersections'; data: IntersectionResult }
  | { ok: true; type: 'tangent'; data: TangentResult }
  | { ok: true; type: 'taylor'; data: TaylorResult }
  | { ok: false; error: string };

export const knowledgeCardSchema = z.object({
  id: z.string().regex(/^[a-z][a-z0-9-]*$/),
  topic: z.enum([
    'limit',
    'continuity',
    'derivative',
    'integral',
    'ode',
    'multivariable-diff',
    'multivariable-integral',
  ]),
  title: z.string().min(1),
  definition: z.string().min(1),
  formula: z.string().min(1),
  conditions: z.array(z.string()).min(1),
  examples: z
    .array(
      z.object({ explanation: z.string(), plot: plotRequestSchema.optional() }),
    )
    .min(1),
  pitfalls: z.array(z.string()).min(1),
  references: z.array(z.string()).min(1),
  /** 相关概念：只存卡片 id，旧数据缺省表示暂无互链。 */
  related: z
    .array(z.string().regex(/^[a-z][a-z0-9-]*$/))
    .max(5)
    .optional(),
});
export type KnowledgeCard = z.infer<typeof knowledgeCardSchema>;

export const preferencesSchema = z.object({
  defaultPlot: plotRequestSchema,
});
export type Preferences = z.infer<typeof preferencesSchema>;

import rawJson from './exercises.json?raw';

/** 第 1–3 章习题，来源见 notice 与每条记录的 source/exam。 */
export type ExerciseChapter = 1 | 2 | 3;

export type Exercise = {
  id: string;
  chapter: ExerciseChapter;
  section: string;
  point: string;
  source: string;
  exam: string;
  question: string;
  answer: string;
  solution: string;
};

// 以原始字符串导入再解析：直接 import JSON 会被转成巨大的对象字面量，
// 在 Vitest 的转换阶段耗时以分钟计（实测单文件导入约 13 分钟）。
export const exercises = JSON.parse(rawJson) as Exercise[];

export const EXERCISE_CHAPTERS = [1, 2, 3] as const;

export const exerciseChapterTitles: Record<ExerciseChapter, string> = {
  1: '第 1 章 函数、极限、连续',
  2: '第 2 章 一元函数微分学',
  3: '第 3 章 一元函数积分学',
};

export type ExerciseGroup = {
  key: string;
  title: string;
  caption: string;
  items: Exercise[];
};

/** 按知识点成组，组内保持题号顺序。 */
export function groupByPoint(list: Exercise[]): ExerciseGroup[] {
  const groups = new Map<string, ExerciseGroup>();
  for (const item of list) {
    const key = `${item.section}｜${item.point}`;
    const group = groups.get(key);
    if (group) {
      group.items.push(item);
      continue;
    }
    groups.set(key, {
      key,
      title: item.point ? `知识点 ${item.point}` : item.section,
      caption: item.section,
      items: [item],
    });
  }
  return [...groups.values()];
}

export function matchesExercise(item: Exercise, keyword: string): boolean {
  const query = keyword.trim();
  if (!query) return true;
  return `${item.id} ${item.section} ${item.point} ${item.question} ${item.solution}`.includes(
    query,
  );
}

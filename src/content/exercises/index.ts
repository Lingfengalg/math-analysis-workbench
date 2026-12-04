import exercisesUrl from './exercises.json?url';

/** 第 1–3 章习题，题目与解析均来自原书页面截图。 */
export type ExerciseChapter = 1 | 2 | 3;

export type ExerciseShot = {
  src: string;
  w: number;
  h: number;
};

export type Exercise = {
  id: string;
  chapter: ExerciseChapter;
  section: string;
  point: string;
  source: string;
  exam: string;
  /** 仅用于搜索的题面文字，不直接展示 */
  search: string;
  q: ExerciseShot[];
  s: ExerciseShot[];
};

/**
 * 数据以静态资源形式加载，不打进 JS 包。
 * 0.4 MB 的 JSON 内联进 chunk 会让总 JS 预算超标（见 perf/budgets.json）。
 */
export { exercisesUrl };

export const EXERCISE_CHAPTERS = [1, 2, 3] as const;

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
  return `${item.id} ${item.section} ${item.point} ${item.exam} ${item.search}`.includes(
    query,
  );
}

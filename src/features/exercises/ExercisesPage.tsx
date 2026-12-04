import { useEffect, useMemo, useState } from 'react';
import { Input, Pagination, Segmented } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import {
  EXERCISE_CHAPTERS,
  exercisesUrl,
  groupByPoint,
  matchesExercise,
  type Exercise,
  type ExerciseChapter,
  type ExerciseShot,
} from '@/content/exercises';
import styles from './ExercisesPage.module.css';

type View = 'topic' | 'example';
type ChapterFilter = 'all' | ExerciseChapter;

const views: { label: string; value: View }[] = [
  { label: '专题实战', value: 'topic' },
  { label: '例题实战', value: 'example' },
];

const chapterOptions = [
  { label: '全部章节', value: 'all' as const },
  ...EXERCISE_CHAPTERS.map((chapter) => ({
    label: `第 ${chapter} 章`,
    value: chapter,
  })),
];

const TOPIC_GROUP_PAGE_SIZE = 5;
const EXAMPLE_PAGE_SIZE = 4;

function base(path: string): string {
  return `${import.meta.env.BASE_URL}${path}`;
}

function Shots({
  shots,
  alt,
  label,
}: {
  shots: ExerciseShot[];
  alt: string;
  label?: string;
}) {
  if (shots.length === 0) return null;
  return (
    <div className={styles.shots}>
      {label && <span className={styles.shotLabel}>{label}</span>}
      {shots.map((shot) => (
        <img
          key={shot.src}
          className={styles.shot}
          src={base(shot.src)}
          width={shot.w}
          height={shot.h}
          alt={alt}
          loading="lazy"
        />
      ))}
    </div>
  );
}

function TopicCard({ item }: { item: Exercise }) {
  return (
    <article className={styles.card}>
      <Shots shots={item.q} alt={`第 ${item.id} 题题目`} />
      <details className={styles.details}>
        <summary>查看答案与解析</summary>
        <Shots shots={item.s} alt={`第 ${item.id} 题解析`} label="解析" />
      </details>
    </article>
  );
}

function ExampleCard({ item }: { item: Exercise }) {
  return (
    <article className={styles.card}>
      <Shots shots={item.q} alt={`第 ${item.id} 题题目`} />
      <Shots shots={item.s} alt={`第 ${item.id} 题解析`} label="解析" />
    </article>
  );
}

export default function ExercisesPage() {
  const [all, setAll] = useState<Exercise[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [view, setView] = useState<View>('topic');

  useEffect(() => {
    let cancelled = false;
    fetch(exercisesUrl)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json() as Promise<Exercise[]>;
      })
      .then((data) => {
        if (!cancelled) setAll(data);
      })
      .catch(() => {
        if (!cancelled) setLoadError('习题数据加载失败，请刷新重试。');
      });
    return () => {
      cancelled = true;
    };
  }, []);
  const [chapter, setChapter] = useState<ChapterFilter>('all');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);

  const filtered = useMemo(
    () =>
      (all ?? []).filter(
        (item) =>
          (chapter === 'all' || item.chapter === chapter) &&
          matchesExercise(item, keyword),
      ),
    [all, chapter, keyword],
  );

  const groups = useMemo(() => groupByPoint(filtered), [filtered]);

  const topicPageCount = Math.max(
    1,
    Math.ceil(groups.length / TOPIC_GROUP_PAGE_SIZE),
  );
  const examplePageCount = Math.max(
    1,
    Math.ceil(filtered.length / EXAMPLE_PAGE_SIZE),
  );
  const currentTopicPage = Math.min(page, topicPageCount);
  const currentExamplePage = Math.min(page, examplePageCount);

  const visibleGroups = groups.slice(
    (currentTopicPage - 1) * TOPIC_GROUP_PAGE_SIZE,
    currentTopicPage * TOPIC_GROUP_PAGE_SIZE,
  );
  const visibleExamples = filtered.slice(
    (currentExamplePage - 1) * EXAMPLE_PAGE_SIZE,
    currentExamplePage * EXAMPLE_PAGE_SIZE,
  );

  const resetPage = () => setPage(1);

  return (
    <div className={styles.page}>
      <header className={styles.heading}>
        <p>数学分析 / 习题实战</p>
        <h1>习题实战</h1>
        <span>
          第 1–3 章共 {all?.length ?? 0}{' '}
          题，先按专题分组练习，再按例题逐题精读。
        </span>
      </header>

      <div className={styles.notice} role="note">
        <strong>数据来源</strong>
        <span>
          题目与解析为《大邮分类集 · 工科数学分析》Demo 1.2.0
          的原书页面截图，公式与排版与原文一致。
        </span>
      </div>

      <div className={styles.toolbar}>
        <Segmented
          aria-label="练习方式"
          value={view}
          options={views}
          onChange={(value) => {
            setView(value as View);
            resetPage();
          }}
        />
        <Segmented
          aria-label="章节"
          value={chapter === 'all' ? 'all' : chapter}
          options={chapterOptions}
          onChange={(value) => {
            setChapter(value as ChapterFilter);
            resetPage();
          }}
        />
        <Input
          aria-label="搜索题目或解析"
          placeholder="搜索题号、知识点或考试名称"
          prefix={<SearchOutlined />}
          value={keyword}
          allowClear
          onChange={(event) => {
            setKeyword(event.target.value);
            resetPage();
          }}
        />
      </div>

      {!all && !loadError && (
        <p className={styles.summary} role="status">
          正在加载题目…
        </p>
      )}
      {loadError && (
        <p className={styles.empty} role="alert">
          {loadError}
        </p>
      )}

      <p className={styles.summary} role="status">
        {view === 'topic'
          ? `共 ${filtered.length} 题，${groups.length} 个知识点`
          : `共 ${filtered.length} 题，按题号顺序展示`}
      </p>

      {view === 'topic' ? (
        <div className={styles.groups}>
          {visibleGroups.map((group) => (
            <section key={group.key} className={styles.group}>
              <header className={styles.groupHead}>
                <h2>{group.title}</h2>
                <span>
                  {group.caption} · {group.items.length} 题
                </span>
              </header>
              <div className={styles.list}>
                {group.items.map((item) => (
                  <TopicCard key={item.id} item={item} />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className={styles.list}>
          {visibleExamples.map((item) => (
            <ExampleCard key={item.id} item={item} />
          ))}
        </div>
      )}

      {filtered.length === 0 && (
        <p className={styles.empty}>没有匹配的题目，试试更短的关键词。</p>
      )}

      <div className={styles.pagination}>
        {view === 'topic' ? (
          <Pagination
            aria-label="专题分页"
            current={currentTopicPage}
            pageSize={TOPIC_GROUP_PAGE_SIZE}
            total={groups.length}
            showSizeChanger={false}
            onChange={setPage}
          />
        ) : (
          <Pagination
            aria-label="例题分页"
            current={currentExamplePage}
            pageSize={EXAMPLE_PAGE_SIZE}
            total={filtered.length}
            showSizeChanger={false}
            onChange={setPage}
          />
        )}
      </div>
    </div>
  );
}

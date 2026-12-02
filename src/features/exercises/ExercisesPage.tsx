import { useMemo, useState } from 'react';
import { Input, Pagination, Segmented, Tag } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import {
  EXERCISE_CHAPTERS,
  exercises,
  groupByPoint,
  matchesExercise,
  type Exercise,
  type ExerciseChapter,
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

function Meta({ item }: { item: Exercise }) {
  return (
    <div className={styles.meta}>
      <span className={styles.id}>{item.id}</span>
      <Tag>{item.source}</Tag>
      <span className={styles.exam}>{item.exam}</span>
    </div>
  );
}

function Answer({ item }: { item: Exercise }) {
  if (!item.answer) return null;
  return (
    <p className={styles.answer}>
      <b>答案</b>
      <span>{item.answer}</span>
    </p>
  );
}

function TopicCard({ item }: { item: Exercise }) {
  return (
    <article className={styles.card}>
      <Meta item={item} />
      <p className={styles.prompt}>{item.question}</p>
      <details className={styles.details}>
        <summary>查看答案与解析</summary>
        <Answer item={item} />
        <p className={styles.solution}>
          <b>解析</b>
          <span>{item.solution}</span>
        </p>
      </details>
    </article>
  );
}

function ExampleCard({ item }: { item: Exercise }) {
  return (
    <article className={styles.card}>
      <Meta item={item} />
      <p className={styles.prompt}>{item.question}</p>
      <Answer item={item} />
      <p className={styles.solution}>
        <b>解析</b>
        <span>{item.solution}</span>
      </p>
    </article>
  );
}

export default function ExercisesPage() {
  const [view, setView] = useState<View>('topic');
  const [chapter, setChapter] = useState<ChapterFilter>('all');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);

  const filtered = useMemo(
    () =>
      exercises.filter(
        (item) =>
          (chapter === 'all' || item.chapter === chapter) &&
          matchesExercise(item, keyword),
      ),
    [chapter, keyword],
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
          第 1–3 章共 {exercises.length}{' '}
          题，先按专题分组练习，再按例题逐题精读。
        </span>
      </header>

      <div className={styles.notice} role="note">
        <strong>数据来源</strong>
        <span>
          题目与解析整理自《大邮分类集 · 工科数学分析》 Demo
          1.2.0；「答案」由解析末尾自动摘录，仅供参考，以解析为准。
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
          placeholder="搜索题目、知识点或解析"
          prefix={<SearchOutlined />}
          value={keyword}
          allowClear
          onChange={(event) => {
            setKeyword(event.target.value);
            resetPage();
          }}
        />
      </div>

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

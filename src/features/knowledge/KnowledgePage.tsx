import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Input, Segmented } from 'antd';
import { ArrowRightOutlined, SearchOutlined } from '@ant-design/icons';
import { knowledgeCards } from '@/content/knowledge';
import { matchesKnowledgeQuery } from './search';
import { createPlotLink } from '@/shared/navigation/plot-link';
import { createKnowledgeCardLink } from '@/shared/navigation/knowledge-link';
const MiniPlot = lazy(() =>
  import('./MiniPlot').then((module) => ({ default: module.MiniPlot })),
);
import { createMistakeTopicLink } from '@/shared/navigation/knowledge-link';
import { Formula } from '@/shared/ui/Formula';
import { DerivativeLab } from './DerivativeLab';
import { LimitLab } from './LimitLab';
import styles from './KnowledgePage.module.css';

const labels = {
  limit: '极限',
  continuity: '连续',
  derivative: '导数',
  integral: '一元积分',
  ode: '常微分方程',
  'multivariable-diff': '多元微分',
  'multivariable-integral': '多元积分',
} as const;

export default function KnowledgePage() {
  const [search, setSearch] = useState('');
  const [params, setParams] = useSearchParams();
  const requestedTopic = params.get('topic') ?? 'all';
  const topic = Object.keys(labels).includes(requestedTopic)
    ? requestedTopic
    : 'all';
  const focus = params.get('focus');
  const focusCard = knowledgeCards.find((card) => card.id === focus) ?? null;
  const listRef = useRef<HTMLDivElement>(null);

  // 从错题跳转过来时，把关联卡片滚到视野内（筛选条件不影响定位目标）
  useEffect(() => {
    if (!focusCard) return;
    const node = listRef.current?.querySelector(
      `[data-card-id="${focusCard.id}"]`,
    );
    // jsdom 没有 scrollIntoView，只在真实浏览器里滚动
    if (node && typeof node.scrollIntoView === 'function') {
      node.scrollIntoView({ block: 'center' });
    }
  }, [focusCard]);

  const cards = knowledgeCards.filter(
    (card) =>
      card.id === focusCard?.id ||
      ((topic === 'all' || card.topic === topic) &&
        matchesKnowledgeQuery(card, search)),
  );
  return (
    <div className={styles.page}>
      <header className={styles.heading}>
        <p>数学分析 / 知识导航</p>
        <h1>知识导航</h1>
        <span>先读定义，再检查条件，用例子和反例检验自己的理解。</span>
      </header>
      <div className={styles.notice} role="note">
        <span className={styles.noticeMark} aria-hidden="true">
          i
        </span>
        <p>
          <strong>基础示例：{knowledgeCards.length} 张知识卡片</strong>
          <span>
            内容用于演示模块结构，数学内容与参考文献仍需人工核验和完善。
          </span>
        </p>
      </div>
      <div className={styles.toolbar}>
        <div className={styles.topicFilter}>
          <Segmented
            aria-label="知识主题"
            value={Object.keys(labels).includes(topic) ? topic : 'all'}
            options={[
              { label: '全部', value: 'all' },
              ...Object.entries(labels).map(([value, label]) => ({
                value,
                label,
              })),
            ]}
            onChange={(value) =>
              setParams(value === 'all' ? {} : { topic: value })
            }
          />
        </div>
        <Input
          aria-label="搜索知识卡片"
          placeholder="搜索概念、条件、例题或误区"
          prefix={<SearchOutlined />}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          allowClear
        />
      </div>
      {focusCard && (
        <p className={styles.focusNotice} role="status">
          已定位到错题关联的卡片：{focusCard.title}
        </p>
      )}
      <div className={styles.resultsHeader}>
        <h2>知识卡片</h2>
        <span aria-live="polite">{cards.length} 个知识点</span>
      </div>
      <div className={styles.knowledgeList} ref={listRef}>
        {cards.map((card) => (
          <article
            key={card.id}
            className={
              card.id === focusCard?.id
                ? `${styles.card} ${styles.cardFocused}`
                : styles.card
            }
            data-card-id={card.id}
            data-annotation-anchor={`knowledge:${card.id}`}
          >
            <div className={styles.cardMain}>
              <div className={styles.cardHeading}>
                <span className={styles.topic}>{labels[card.topic]}</span>
                <h2>{card.title}</h2>
              </div>
              <p className={styles.definition}>{card.definition}</p>
              <div className={styles.equation}>
                <Formula value={card.formula} />
              </div>
              <section className={styles.conditions}>
                <h3>先检查这些条件</h3>
                <ul>
                  {card.conditions.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
              <details className={styles.references}>
                <summary>参考与核验说明</summary>
                {card.references.map((item) => (
                  <p key={item}>{item}</p>
                ))}
              </details>
            </div>
            <aside
              className={styles.cardAside}
              aria-label={`${card.title}的例子与提醒`}
            >
              <section className={styles.example}>
                <h3>具体例子</h3>
                {card.examples.map((example) => (
                  <div key={example.explanation}>
                    <p>{example.explanation}</p>
                    {example.plot && (
                      <Suspense fallback={null}>
                        <MiniPlot
                          request={example.plot}
                          label={`${card.title} 的迷你示意图`}
                        />
                      </Suspense>
                    )}
                    {example.plot && (
                      <Link
                        className={styles.plotLink}
                        to={createPlotLink(example.plot)}
                      >
                        去绘图中观察 <ArrowRightOutlined />
                      </Link>
                    )}
                  </div>
                ))}
              </section>
              <div className="section-gap">
                {card.id === 'derivative-absolute' &&
                  topic !== 'derivative' && (
                    <p>
                      <Link
                        className={styles.plotLink}
                        to="/knowledge?topic=derivative"
                      >
                        打开导数互动实验
                      </Link>
                    </p>
                  )}
                {card.id === 'limit-square' && topic !== 'limit' && (
                  <p>
                    <Link
                      className={styles.plotLink}
                      to="/knowledge?topic=limit"
                    >
                      打开极限互动动画
                    </Link>
                  </p>
                )}
                <Link
                  className={styles.plotLink}
                  to={createMistakeTopicLink(card.topic)}
                >
                  查看「{labels[card.topic]}」错题{' '}
                  <ArrowRightOutlined aria-hidden="true" />
                </Link>
              </div>
              <section className={styles.pitfalls}>
                <h3>容易忽略</h3>
                <ul>
                  {card.pitfalls.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            </aside>
            {(card.related?.length ?? 0) > 0 && (
              <nav className={styles.related} aria-label="相关概念">
                <span className={styles.relatedLabel}>相关概念：</span>
                {card.related?.map((id) => {
                  const target = knowledgeCards.find(
                    (entry) => entry.id === id,
                  );
                  return (
                    <Link
                      key={id}
                      className={styles.relatedLink}
                      to={createKnowledgeCardLink(id)}
                    >
                      {target ? target.title : `未知卡片（${id}）`}
                    </Link>
                  );
                })}
              </nav>
            )}
            {card.id === 'derivative-absolute' && topic === 'derivative' && (
              <DerivativeLab />
            )}
            {card.id === 'limit-square' && topic === 'limit' && <LimitLab />}
          </article>
        ))}
      </div>
      {cards.length === 0 && (
        <div className={styles.empty}>
          没有找到匹配的知识点，请更换关键词或选择“全部”。
        </div>
      )}
    </div>
  );
}

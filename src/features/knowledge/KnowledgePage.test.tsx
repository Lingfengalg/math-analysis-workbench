import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import KnowledgePage from './KnowledgePage';

vi.mock('./DerivativeChart', () => ({ default: () => null }));

describe('知识导航', () => {
  it('连续性卡片展示孤立点示例并保留绘图入口', () => {
    render(
      <MemoryRouter initialEntries={['/knowledge?topic=continuity']}>
        <KnowledgePage />
      </MemoryRouter>,
    );
    const article = screen.getByRole('article');
    expect(within(article).getByText(/0 是定义域的孤立点/)).toBeInTheDocument();
    expect(
      within(article).getByRole('heading', { name: '具体例子' }),
    ).toBeInTheDocument();
    expect(
      within(article).getByRole('link', { name: /去绘图中观察/ }),
    ).toBeInTheDocument();
  });
  it('能搜索知识卡片并展示空状态', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <KnowledgePage />
      </MemoryRouter>,
    );
    expect(screen.getAllByRole('link', { name: /去绘图中观察/ })).toHaveLength(
      3,
    );
    const search = screen.getByRole('textbox', { name: '搜索知识卡片' });
    await user.type(search, '可导与连续');
    expect(screen.getAllByRole('link', { name: /去绘图中观察/ })).toHaveLength(
      1,
    );
    await user.clear(search);
    await user.type(search, '不存在的知识点');
    expect(screen.getByText(/没有找到匹配的知识点/)).toBeInTheDocument();
  });
  it('按主题展示知识点数量并保留批注锚点', () => {
    render(
      <MemoryRouter initialEntries={['/knowledge?topic=derivative']}>
        <KnowledgePage />
      </MemoryRouter>,
    );
    expect(screen.getByText('1 个知识点')).toBeInTheDocument();
    const article = screen.getByRole('article');
    expect(article).toHaveAttribute(
      'data-annotation-anchor',
      'knowledge:derivative-absolute',
    );
    expect(
      within(article).getByRole('heading', {
        name: '可导与连续：逆命题不成立',
      }),
    ).toBeInTheDocument();
    expect(
      within(article).getByRole('link', { name: /去绘图中观察/ }),
    ).toBeInTheDocument();
  });
  it('支持按路由参数筛选', () => {
    render(
      <MemoryRouter initialEntries={['/knowledge?topic=derivative']}>
        <KnowledgePage />
      </MemoryRouter>,
    );
    expect(screen.getByText('可导与连续：逆命题不成立')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: '查看「导数」错题' }),
    ).toHaveAttribute('href', '/mistakes?topic=derivative');
    // 互链会以链接文字出现其他卡片标题，这里只断言卡片本身被筛掉
    expect(
      screen.queryByRole('heading', { name: '函数极限：靠近，而非到达' }),
    ).not.toBeInTheDocument();
  });
  it('未知主题回退到全部卡片', () => {
    render(
      <MemoryRouter initialEntries={['/knowledge?topic=unknown']}>
        <KnowledgePage />
      </MemoryRouter>,
    );
    expect(screen.getAllByRole('link', { name: /去绘图中观察/ })).toHaveLength(
      3,
    );
  });
});

describe('知识搜索覆盖其他字段', () => {
  const renderPage = (entry = '/knowledge') =>
    render(
      <MemoryRouter initialEntries={[entry]}>
        <KnowledgePage />
      </MemoryRouter>,
    );

  it('例题中的关键词可以找到卡片', async () => {
    const user = userEvent.setup();
    renderPage();
    await user.type(
      screen.getByRole('textbox', { name: '搜索知识卡片' }),
      '左导数',
    );
    expect(screen.getByText('可导与连续：逆命题不成立')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /去绘图中观察/ })).toHaveLength(
      1,
    );
  });

  it('常见误区中的关键词可以找到卡片', async () => {
    const user = userEvent.setup();
    renderPage();
    await user.type(
      screen.getByRole('textbox', { name: '搜索知识卡片' }),
      '倒过来',
    );
    expect(screen.getByText('可导与连续：逆命题不成立')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /去绘图中观察/ })).toHaveLength(
      1,
    );
  });

  it('适用条件中的关键词可以找到卡片', async () => {
    const user = userEvent.setup();
    renderPage();
    await user.type(
      screen.getByRole('textbox', { name: '搜索知识卡片' }),
      '区间端点',
    );
    expect(screen.getByText('连续性：先检查定义域')).toBeInTheDocument();
  });

  it('与主题筛选组合时同时生效', async () => {
    const user = userEvent.setup();
    renderPage();
    const input = screen.getByRole('textbox', { name: '搜索知识卡片' });
    await user.type(input, '极限');
    expect(screen.getAllByRole('link', { name: /去绘图中观察/ })).toHaveLength(
      3,
    );

    await user.click(
      within(screen.getByRole('radiogroup', { name: '知识主题' })).getByText(
        '导数',
      ),
    );
    expect(screen.getAllByRole('link', { name: /去绘图中观察/ })).toHaveLength(
      1,
    );
    expect(screen.getByText('可导与连续：逆命题不成立')).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, '倒过来');
    await user.click(
      within(screen.getByRole('radiogroup', { name: '知识主题' })).getByText(
        '极限',
      ),
    );
    expect(screen.getByText(/没有找到匹配的知识点/)).toBeInTheDocument();
  });

  it('空白搜索不会过滤任何卡片', async () => {
    const user = userEvent.setup();
    renderPage();
    const input = screen.getByRole('textbox', { name: '搜索知识卡片' });
    await user.type(input, '   ');
    expect(screen.getAllByRole('link', { name: /去绘图中观察/ })).toHaveLength(
      3,
    );
  });
});

describe('按卡片 id 定位（#70）', () => {
  it('focus 参数会提示并高亮对应卡片，其他卡片不受影响', () => {
    render(
      <MemoryRouter initialEntries={['/knowledge?focus=derivative-absolute']}>
        <KnowledgePage />
      </MemoryRouter>,
    );
    expect(screen.getByText(/已定位到错题关联的卡片/)).toBeInTheDocument();
    const card = screen
      .getByRole('heading', { name: '可导与连续：逆命题不成立' })
      .closest('article');
    expect(card).not.toBeNull();
    expect(card?.getAttribute('data-card-id')).toBe('derivative-absolute');
    expect(card?.className).toMatch(/cardFocused/);
  });
});

describe('相关概念互链（#66）', () => {
  it('卡片展示相关概念链接并指向 focus 参数', () => {
    render(
      <MemoryRouter initialEntries={['/knowledge']}>
        <KnowledgePage />
      </MemoryRouter>,
    );
    const nav = screen.getAllByRole('navigation', { name: '相关概念' })[0];
    expect(nav).toBeInTheDocument();
    const link = within(nav).getAllByRole('link')[0];
    expect(link.getAttribute('href')).toMatch(/focus=/);
  });
});

describe('章节主题筛选（第 3–6 章）', () => {
  it('选择「一元积分」只显示积分章节卡片', () => {
    render(
      <MemoryRouter initialEntries={['/knowledge?topic=integral']}>
        <KnowledgePage />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole('heading', { name: '定积分与变限积分' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: '函数极限：靠近，而非到达' }),
    ).not.toBeInTheDocument();
  });
});

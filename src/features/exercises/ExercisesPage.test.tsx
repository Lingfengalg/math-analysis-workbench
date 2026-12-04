import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Exercise } from '@/content/exercises';
import ExercisesPage from './ExercisesPage';

const fixture: Exercise[] = [
  {
    id: '1.1.1',
    chapter: 1,
    section: '1.1 集合、映射与函数',
    point: '1.1.1',
    source: '卷4 ·一、1 ·原书8 页',
    exam: '2025–2026 学年第一学期《高等数学A（上）》期中考试试题',
    search: '已知 f(x)=arccos(1-x^2)',
    q: [{ src: 'exercises/q/1.1.1-1.webp', w: 100, h: 40 }],
    s: [{ src: 'exercises/s/1.1.1-1.webp', w: 100, h: 60 }],
  },
  {
    id: '1.1.2',
    chapter: 1,
    section: '1.1 集合、映射与函数',
    point: '1.1.1',
    source: '卷5 ·一、1 ·原书11 页',
    exam: '2025–2026 学年第一学期《高等数学B（上）》期中考试试题',
    search: '函数定义域',
    q: [{ src: 'exercises/q/1.1.2-1.webp', w: 100, h: 40 }],
    s: [{ src: 'exercises/s/1.1.2-1.webp', w: 100, h: 60 }],
  },
];

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({
      ok: true,
      json: async () => fixture,
    })),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('习题实战', () => {
  it('默认进入专题实战，并按知识点分组显示题量', async () => {
    render(<ExercisesPage />);
    expect(
      screen.getByRole('heading', { name: '习题实战' }),
    ).toBeInTheDocument();
    expect(await screen.findByText(/共 2 题，1 个知识点/)).toBeInTheDocument();
    expect(screen.getByText('知识点 1.1.1')).toBeInTheDocument();
  });

  it('切换到例题实战后直接显示解析', async () => {
    const user = userEvent.setup();
    render(<ExercisesPage />);
    await screen.findByText(/共 2 题，1 个知识点/);
    await user.click(screen.getByText('例题实战'));
    expect(screen.getAllByText('解析').length).toBe(2);
  });

  it('搜索题号可以把列表缩小到该题', async () => {
    const user = userEvent.setup();
    render(<ExercisesPage />);
    await screen.findByText(/共 2 题，1 个知识点/);
    await user.type(screen.getByLabelText('搜索题目或解析'), '1.1.2');
    expect(screen.getByRole('status')).toHaveTextContent('共 1 题');
    expect(screen.getAllByAltText(/第 1\.1\.2 题题目/).length).toBe(1);
  });

  it('专题卡可以展开答案解析', async () => {
    const user = userEvent.setup();
    render(<ExercisesPage />);
    await screen.findByText(/共 2 题，1 个知识点/);
    await user.click(screen.getAllByText('查看答案与解析')[0]);
    expect(screen.getAllByText('解析').length).toBeGreaterThan(0);
  });

  it('数据加载失败时给出提示', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: false, status: 500, json: async () => [] })),
    );
    render(<ExercisesPage />);
    expect(await screen.findByRole('alert')).toHaveTextContent('加载失败');
  });
});

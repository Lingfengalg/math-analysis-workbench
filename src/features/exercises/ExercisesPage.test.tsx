import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import ExercisesPage from './ExercisesPage';

describe('习题实战', () => {
  it('默认进入专题实战，并显示题量', () => {
    render(<ExercisesPage />);
    expect(
      screen.getByRole('heading', { name: '习题实战' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/共 \d+ 题/);
  });

  it('切换到例题实战后直接显示解析', async () => {
    const user = userEvent.setup();
    render(<ExercisesPage />);
    await user.click(screen.getByText('例题实战'));
    expect(screen.getAllByText('解析').length).toBeGreaterThan(0);
  });

  it('搜索题号可以把列表缩小到该题', async () => {
    const user = userEvent.setup();
    render(<ExercisesPage />);
    await user.type(screen.getByLabelText('搜索题目或解析'), '1.1.1');
    expect(screen.getByRole('status')).not.toHaveTextContent('共 685 题');
    expect(screen.getAllByAltText(/第 1\.1\.1 题题目/).length).toBe(1);
  });

  it('专题卡可以展开答案解析', async () => {
    const user = userEvent.setup();
    render(<ExercisesPage />);
    const triggers = screen.getAllByText('查看答案与解析');
    await user.click(triggers[0]);
    expect(screen.getAllByText('解析').length).toBeGreaterThan(0);
  });
});

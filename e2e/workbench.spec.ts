import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

test('知识导航可以将示例传给绘图模块', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    '数学分析学习工作台',
  );
  await page.getByRole('link', { name: /探索这个问题/ }).click();
  await expect(page.getByText('可导与连续：逆命题不成立')).toBeVisible();
  await page.getByRole('link', { name: /去绘图中观察/ }).click();
  await expect(page.getByLabel('函数表达式 f(x)')).toHaveValue('abs(x)');
  await expect(page.getByRole('status')).toContainText('f(x) = abs(x)', {
    timeout: 20000,
  });
  await expect(
    page.getByRole('img', { name: '函数 abs(x) 的采样图像' }),
  ).toBeVisible();
});

test('首页示例可直接带入绝对值函数绘图', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('region', { name: '学习工具' })).toBeVisible();
  await expect(page.getByText('连续，但不可导', { exact: true })).toBeVisible();
  await expect(page.getByText('−1', { exact: true })).toBeVisible();
  await expect(page.getByText('+1', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: /在绘图中观察/ }).click();
  await expect(page.getByLabel('函数表达式 f(x)')).toHaveValue('abs(x)');
  await expect(page.getByLabel('左端点')).toHaveValue('-5');
  await expect(page.getByLabel('右端点')).toHaveValue('5');
});

test('知识来源提示在编辑或切换示例后清除', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /探索这个问题/ }).click();
  await page.getByRole('link', { name: /去绘图中观察/ }).click();
  await expect(page.getByText('已接收知识导航中的示例')).toBeVisible();
  await expect(page.getByText(/来源卡片：/)).toBeVisible();
  await expect(page.getByLabel('函数表达式 f(x)')).toHaveValue('abs(x)');
  // 等待链接示例的首次自动绘制完成，避免绘制按钮仍在 loading 时点击被忽略
  await expect(page.getByRole('status')).toContainText('f(x) = abs(x)', {
    timeout: 20000,
  });
  // 修改表达式后重新绘制：来源提示清除
  await page.getByLabel('函数表达式 f(x)').fill('abs(x)+1');
  await page.getByRole('button', { name: /绘制函数/ }).click();
  await expect(page.getByRole('status')).toContainText('f(x) = abs(x)+1');
  await expect(page.getByText('已接收知识导航中的示例')).toHaveCount(0);
  // 选择预设：来源提示保持清除
  await page.getByRole('button', { name: '1/x', exact: true }).click();
  await expect(page.getByText('已接收知识导航中的示例')).toHaveCount(0);
  // 刷新后重新从链接进入：提示恢复
  await page.reload();
  await expect(page.getByText('已接收知识导航中的示例')).toBeVisible();
});

test('经典函数库可以一键载入并绘制', async ({ page }) => {
  await page.goto('/#/plotting');
  await expect(page.getByRole('status')).toContainText('f(x)', {
    timeout: 20000,
  });
  await page.getByRole('button', { name: /经典函数示例/ }).click();
  await page.getByRole('button', { name: /可去间断/ }).click();
  await expect(page.getByLabel('函数表达式 f(x)')).toHaveValue('(x^2-1)/(x-1)');
  await expect(page.getByRole('status')).toContainText('f(x) = (x^2-1)/(x-1)', {
    timeout: 20000,
  });
  await expect(
    page.getByRole('img', { name: '函数 (x^2-1)/(x-1) 的采样图像' }),
  ).toBeVisible();
});

test('函数图像可以导出为 PNG 下载', async ({ page }) => {
  await page.goto('/#/plotting');
  await expect(page.getByRole('status')).toContainText('f(x)', {
    timeout: 20000,
  });
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /导出图像/ }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('函数图像_x^2_-5到5.png');
  const path = await download.path();
  expect(path).not.toBeNull();
  const bytes = readFileSync(path!);
  // PNG 文件头；尺寸明显大于空白画布，证明图像内容已写入文件。
  expect([...bytes.subarray(0, 8)]).toEqual([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  ]);
  expect(bytes.length).toBeGreaterThan(10000);
  await expect(
    page.getByText('已导出 PNG 图像，请查看浏览器下载。'),
  ).toBeVisible();
});

test('表达式与区间错误有明确反馈', async ({ page }) => {
  await page.goto('/#/plotting');
  await expect(page.getByRole('status')).toContainText('f(x)', {
    timeout: 20000,
  });
  await page.getByLabel('函数表达式 f(x)').fill('unknown(x)');
  await page.getByRole('button', { name: /绘制函数/ }).click();
  await expect(page.getByText('无法绘制', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: '1/x', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('f(x) = 1/x');
  await page.getByLabel('左端点').fill('10');
  await page.getByRole('button', { name: /绘制函数/ }).click();
  await expect(
    page.getByText('左端点必须小于右端点', { exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('status')).toHaveCount(0);
  await expect(page.getByRole('img', { name: /采样图像/ })).toHaveCount(0);
});

test('函数名不能当作数值表达式', async ({ page }) => {
  await page.goto('/#/plotting');
  await expect(page.getByRole('status')).toContainText('f(x)', {
    timeout: 20000,
  });
  for (const expression of ['sin', 'x+sin']) {
    await page.getByLabel('函数表达式 f(x)').fill(expression);
    await page.getByRole('button', { name: /绘制函数/ }).click();
    await expect(page.getByText('无法绘制', { exact: true })).toBeVisible();
    await expect(page.getByText(/函数名 sin 不能作为数值使用/)).toBeVisible();
  }
  // 合法调用形式不受影响
  await page.getByLabel('函数表达式 f(x)').fill('sin(x)');
  await page.getByRole('button', { name: /绘制函数/ }).click();
  await expect(page.getByRole('status')).toContainText('f(x) = sin(x)');
});

test('绘图结果提供数据摘要与疑似间断标记，键盘可操作', async ({ page }) => {
  await page.goto('/#/plotting');
  await expect(page.getByRole('status')).toContainText('f(x)', {
    timeout: 20000,
  });
  // 键盘激活预设按钮：Tab 聚焦后 Enter 触发，不依赖鼠标
  await page.getByRole('button', { name: '1/x', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toContainText('f(x) = 1/x');
  await expect(
    page.getByRole('img', { name: '函数 1/x 的采样图像' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: '采样数据摘要' }),
  ).toBeVisible();
  await expect(page.getByText(/有效数据点：/)).toBeVisible();
  await expect(page.getByText(/有限值范围：/)).toBeVisible();
  await expect(page.getByText(/检测到.*处采样缺口位置：.*x = 0/)).toBeVisible();
  // 文案不把采样缺口表述成数学间断
  await expect(page.getByText(/虚线标记的是疑似间断位置/)).toBeVisible();
  await expect(
    page.getByText(/这些采样缺口不代表一定是数学间断/),
  ).toBeVisible();
  // Verify the actual canvas marker, not just the surrounding text.
  await expect
    .poll(async () =>
      page.locator('.function-chart canvas').evaluateAll(
        (canvases) =>
          canvases.some((element) => {
            const canvas = element as HTMLCanvasElement;
            const ctx = canvas.getContext('2d');
            if (!ctx) return false;
            const pixels = ctx.getImageData(
              0,
              0,
              canvas.width,
              canvas.height,
            ).data;
            let count = 0;
            for (let i = 0; i < pixels.length; i += 4) {
              if (
                pixels[i] >= 180 &&
                pixels[i] <= 220 &&
                pixels[i + 1] >= 100 &&
                pixels[i + 1] <= 155 &&
                pixels[i + 2] <= 70 &&
                pixels[i + 3] > 100
              )
                count++;
            }
            return count > 10;
          }),
        { timeout: 10000 },
      ),
    )
    .toBe(true);
  // 连续函数的摘要不含缺口表述
  await page.getByRole('button', { name: 'x^2', exact: true }).click();
  await expect(page.getByText('未检测到采样缺口。')).toBeVisible();
});

test('数列模式可以绘制散点并显示项数', async ({ page }) => {
  await page.goto('/#/plotting');
  await expect(page.getByRole('status')).toContainText('f(x)', {
    timeout: 20000,
  });
  // antd Segmented 的 radio 被视觉隐藏，点击可见的选项文本
  await page.getByText('数列散点', { exact: true }).click();
  await expect(page.getByLabel('通项表达式 a_n')).toBeVisible();
  // 函数模式专属控件在数列模式下隐藏
  await expect(page.getByLabel('左端点')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /经典函数示例/ })).toHaveCount(
    0,
  );
  await expect(page.getByRole('button', { name: '保存默认设置' })).toHaveCount(
    0,
  );
  await page.getByLabel('通项表达式 a_n').fill('sin(n)/n');
  await expect(page.getByLabel('绘制项数')).toHaveValue('30');
  await page.getByRole('button', { name: /绘制数列/ }).click();
  await expect(page.getByRole('status')).toContainText('a_n = sin(n)/n');
  await expect(page.getByRole('status')).toContainText('前 30 项');
  await expect(
    page.getByRole('img', { name: '数列 sin(n)/n 的前若干项散点图' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: '数列数据摘要' }),
  ).toBeVisible();
  await expect(page.getByText(/有效项：30 项（共 30 项）/)).toBeVisible();
  // sin(n)/n 的前 30 项都在定义域内
  await expect(page.getByText(/所有项都采样到有限实数值/)).toBeVisible();
  // 换一个带无定义项的数列：log(n-1) 在 n=1 无定义，留空但不称为间断
  await page.getByLabel('通项表达式 a_n').fill('log(n-1)');
  await page.getByRole('button', { name: /绘制数列/ }).click();
  await expect(page.getByRole('status')).toContainText('1 项无定义（留空）');
  await expect(page.getByText(/留空不代表该处是数学间断/)).toBeVisible();
});

test('水平渐近趋势提示以虚线绘制并注明是数值观察', async ({ page }) => {
  await page.goto('/#/plotting');
  await expect(page.getByRole('status')).toContainText('f(x)', {
    timeout: 20000,
  });
  await page.getByRole('button', { name: '1/x', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('f(x) = 1/x');
  await expect(page.getByText(/水平渐近趋势提示：左侧疑似趋于/)).toBeVisible();
  await expect(page.getByText(/右侧疑似趋于/)).toBeVisible();
  await expect(page.getByText(/数值观察，不构成极限证明/)).toBeVisible();
  // Verify the actual canvas line, not just the surrounding text:
  // 渐近趋势虚线为青绿色 #0e7490，与竖直间断标记的橙色 #c47f17 区分。
  await expect
    .poll(async () =>
      page.locator('.function-chart canvas').evaluateAll(
        (canvases) =>
          canvases.some((element) => {
            const canvas = element as HTMLCanvasElement;
            const ctx = canvas.getContext('2d');
            if (!ctx) return false;
            const pixels = ctx.getImageData(
              0,
              0,
              canvas.width,
              canvas.height,
            ).data;
            let count = 0;
            for (let i = 0; i < pixels.length; i += 4) {
              if (
                pixels[i] <= 45 &&
                pixels[i + 1] >= 90 &&
                pixels[i + 1] <= 140 &&
                pixels[i + 2] >= 120 &&
                pixels[i + 2] <= 170 &&
                pixels[i + 3] > 100
              )
                count++;
            }
            return count > 10;
          }),
        { timeout: 10000 },
      ),
    )
    .toBe(true);
});

test('默认绘图设置可在刷新后保留', async ({ page }) => {
  await page.goto('/#/plotting');
  await expect(page.getByRole('status')).toContainText('f(x)', {
    timeout: 20000,
  });
  await page.getByRole('button', { name: 'sin(x)', exact: true }).click();
  await page.getByRole('button', { name: /保存默认设置/ }).click();
  await expect(page.getByText(/已保存到当前浏览器/)).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('函数表达式 f(x)')).toHaveValue('sin(x)');
});

test('无效表达式或区间不会覆盖已保存的默认设置', async ({ page }) => {
  await page.goto('/#/plotting');
  await expect(page.getByRole('status')).toContainText('f(x)', {
    timeout: 20000,
  });
  await page.getByRole('button', { name: 'sin(x)', exact: true }).click();
  await page.getByRole('button', { name: /保存默认设置/ }).click();
  await expect(page.getByText(/已保存到当前浏览器/)).toBeVisible();

  await page.getByLabel('函数表达式 f(x)').fill('unknown(x)');
  await page.getByRole('button', { name: /保存默认设置/ }).click();
  await expect(page.getByText(/未保存：/)).toBeVisible();
  await page.getByLabel('函数表达式 f(x)').fill('x');
  await page.getByLabel('左端点').fill('10');
  await page.getByRole('button', { name: /保存默认设置/ }).click();
  await expect(page.getByText('左端点必须小于右端点')).toBeVisible();

  await page.reload();
  await expect(page.getByLabel('函数表达式 f(x)')).toHaveValue('sin(x)');
});

test('不兼容的默认设置可导出原始备份，清除需明确确认', async ({ page }) => {
  await page.goto('/#/plotting');
  const raw = JSON.stringify({ schemaVersion: 2, data: { sentinel: 'keep' } });
  await page.evaluate(
    (value) => localStorage.setItem('math-workbench:preferences', value),
    raw,
  );
  await page.reload();
  await expect(page.getByText('本地默认设置无法读取')).toBeVisible();
  await page.getByRole('button', { name: /保存默认设置/ }).click();
  await expect(
    page.getByText('旧设置无法读取，未覆盖原始数据。'),
  ).toBeVisible();
  expect(
    await page.evaluate(() =>
      localStorage.getItem('math-workbench:preferences'),
    ),
  ).toBe(raw);
  // 备份导出：下载文件内容与本地原始字符串完全一致，且不修改存储
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: '备份原始数据' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe(
    'math-workbench-preferences-backup.json',
  );
  expect(readFileSync((await download.path())!, 'utf8')).toBe(raw);
  await expect(page.getByText(/已导出原始数据备份/)).toBeVisible();
  expect(
    await page.evaluate(() =>
      localStorage.getItem('math-workbench:preferences'),
    ),
  ).toBe(raw);
  // 备份后取消清除：数据仍在
  await page.getByRole('button', { name: '清除旧设置' }).click();
  await page.getByRole('button', { name: /取\s*消/ }).click();
  expect(
    await page.evaluate(() =>
      localStorage.getItem('math-workbench:preferences'),
    ),
  ).toBe(raw);
  await page.getByRole('button', { name: '清除旧设置' }).click();
  await page.getByRole('button', { name: '确认清除' }).click();
  expect(
    await page.evaluate(() =>
      localStorage.getItem('math-workbench:preferences'),
    ),
  ).toBeNull();
});

test('矮窗口可以滚动侧栏访问全部导航项', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 300 });
  await page.goto('/');
  const last = page
    .getByRole('navigation', { name: '主导航' })
    .getByRole('link', { name: /AI 助教/ });
  await last.scrollIntoViewIfNeeded();
  const visible = await last.evaluate((el) => {
    const rect = el.getBoundingClientRect();
    return rect.top >= 0 && rect.bottom <= window.innerHeight;
  });
  expect(visible).toBe(true);
});

test('扩展模块与未知路由有真实状态', async ({ page }) => {
  await page.goto('/#/assistant');
  await expect(page.getByText('这是扩展入口，不是已完成功能')).toBeVisible();
  await page.goto('/#/does-not-exist');
  await expect(page.getByText('没有找到这个页面')).toBeVisible();
});

test('移动端导航与内容不横向溢出', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const nav = page.getByRole('navigation', { name: '主导航' });
  for (const name of [
    /工作台概览/,
    /知识导航/,
    /绘图计算/,
    /错题本/,
    /AI 助教（待开发）/,
  ])
    await expect(nav.getByRole('link', { name })).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page
    .getByRole('navigation', { name: '主导航' })
    .getByRole('link', { name: /知识导航/ })
    .click();
  await expect(
    page.getByPlaceholder('搜索概念、条件、例题或误区'),
  ).toBeVisible();
});

test('知识搜索覆盖条件、例题与误区', async ({ page }) => {
  await page.goto('/#/knowledge');
  const search = page.getByPlaceholder('搜索概念、条件、例题或误区');
  const heading = (name: string) => page.getByRole('heading', { name });
  await expect(heading('函数极限：靠近，而非到达')).toBeVisible();

  // 只在误区里出现
  await search.fill('倒过来');
  await expect(heading('可导与连续：逆命题不成立')).toBeVisible();
  await expect(heading('函数极限：靠近，而非到达')).toBeHidden();

  // 只在例题里出现
  await search.fill('左导数');
  await expect(heading('可导与连续：逆命题不成立')).toBeVisible();

  // 只在适用条件里出现
  await search.fill('区间端点');
  await expect(heading('连续性：先检查定义域')).toBeVisible();

  await search.fill('不存在的关键词');
  await expect(page.getByText(/没有找到匹配的知识点/)).toBeVisible();
});

test('对比曲线与主曲线共享坐标轴并以颜色区分', async ({ page }) => {
  await page.goto('/#/plotting');
  await expect(page.getByRole('status')).toContainText('f(x)', {
    timeout: 20000,
  });
  await page.getByRole('button', { name: '添加对比曲线' }).click();
  await page.getByLabel('对比表达式 g(x)').fill('abs(x)');
  await page.getByRole('button', { name: '绘制对比曲线 g(x)' }).click();
  const comparisonStatus = page
    .getByRole('status')
    .filter({ hasText: 'g(x) = abs(x)' });
  await expect(comparisonStatus).toBeVisible({ timeout: 20000 });
  // 图像无障碍名称同时包含两条曲线
  await expect(
    page.getByRole('img', { name: '函数 x^2 与 abs(x) 的采样图像' }),
  ).toBeVisible();
  // 图例列出两条表达式
  const legend = page.getByRole('list', { name: '图例：曲线颜色与表达式' });
  await expect(legend).toContainText('f(x) = x^2');
  await expect(legend).toContainText('g(x) = abs(x)');
  // 画布像素验证：主曲线蓝 #485bb2 与对比曲线玫红 #b03a5b 同时出现
  await expect
    .poll(
      async () =>
        page.locator('.function-chart canvas').evaluateAll((canvases) => {
          let blue = 0;
          let rose = 0;
          for (const element of canvases) {
            const canvas = element as HTMLCanvasElement;
            const ctx = canvas.getContext('2d');
            if (!ctx) continue;
            const pixels = ctx.getImageData(
              0,
              0,
              canvas.width,
              canvas.height,
            ).data;
            for (let i = 0; i < pixels.length; i += 4) {
              if (pixels[i + 3] <= 100) continue;
              const [r, g, b] = [pixels[i], pixels[i + 1], pixels[i + 2]];
              if (
                r >= 60 &&
                r <= 85 &&
                g >= 75 &&
                g <= 110 &&
                b >= 160 &&
                b <= 195
              )
                blue++;
              if (
                r >= 160 &&
                r <= 195 &&
                g >= 45 &&
                g <= 75 &&
                b >= 75 &&
                b <= 110
              )
                rose++;
            }
          }
          return blue > 10 && rose > 10;
        }),
      { timeout: 10000 },
    )
    .toBe(true);
  // 最多 3 条：再加两条后按钮禁用；移除一条后恢复
  await page.getByRole('button', { name: '添加对比曲线' }).click();
  await page.getByRole('button', { name: '添加对比曲线' }).click();
  await expect(
    page.getByRole('button', { name: '添加对比曲线' }),
  ).toBeDisabled();
  await page.getByRole('button', { name: '移除对比曲线 g(x)' }).click();
  await expect(
    page.getByRole('button', { name: '添加对比曲线' }),
  ).toBeEnabled();
});

test('对比曲线图例与输入行的标签保持一致', async ({ page }) => {
  await page.goto('/#/plotting');
  await expect(page.getByRole('status')).toContainText('f(x)', {
    timeout: 20000,
  });
  const add = page.getByRole('button', { name: '添加对比曲线' });
  await add.click();
  await add.click();
  const legend = page.getByRole('list', { name: '图例：曲线颜色与表达式' });
  await page.getByLabel('对比表达式 h(x)').fill('abs(x)');
  await page.getByRole('button', { name: '绘制对比曲线 h(x)' }).click();
  await expect(legend).toContainText('h(x) = abs(x)', { timeout: 20000 });
  await expect(legend).not.toContainText('g(x) = abs(x)');
  await page.getByLabel('对比表达式 g(x)').fill('x^3');
  await page.getByRole('button', { name: '绘制对比曲线 g(x)' }).click();
  await expect(legend).toContainText('g(x) = x^3', { timeout: 20000 });
  await expect(legend).toContainText('h(x) = abs(x)');
  await page.getByRole('button', { name: '移除对比曲线 g(x)' }).click();
  await expect(legend).toContainText('g(x) = abs(x)');
  await expect(legend).not.toContainText('h(x) = abs(x)');
  await page.getByText('数列散点', { exact: true }).click();
  await expect(page.getByRole('button', { name: '添加对比曲线' })).toHaveCount(
    0,
  );
  await page.getByText('函数图像', { exact: true }).click();
  await expect(page.getByLabel('对比表达式 g(x)')).toHaveValue('abs(x)');
  await expect(legend).toContainText('g(x) = abs(x)');
});

test('对比曲线出现近似交点标记与坐标文本', async ({ page }) => {
  await page.goto('/#/plotting');
  await expect(page.getByRole('status')).toContainText('f(x)', {
    timeout: 20000,
  });
  // 无对比曲线时不出现交点相关内容
  await expect(page.getByText(/近似交点/)).toHaveCount(0);
  await page.getByRole('button', { name: '添加对比曲线' }).click();
  await page.getByLabel('对比表达式 g(x)').fill('2');
  await page.getByRole('button', { name: '绘制对比曲线 g(x)' }).click();
  await expect(
    page.getByRole('status').filter({ hasText: 'g(x) = 2' }),
  ).toBeVisible({ timeout: 20000 });
  // 交点坐标文本：x^2 与 2 交于 ±√2，且写明数值近似、非符号求解
  const intersectionLine = page
    .getByRole('status')
    .filter({ hasText: 'g(x) 与 f(x) 的近似交点' });
  await expect(intersectionLine).toBeVisible({ timeout: 20000 });
  await expect(intersectionLine).toContainText('x ≈ 1.4142');
  await expect(intersectionLine).toContainText('x ≈ -1.4142');
  await expect(intersectionLine).toContainText('y ≈ 2');
  await expect(intersectionLine).toContainText('数值近似，非符号求解');
  // 画布出现交点标记色 #854d0e（与曲线、虚线标记颜色都可区分）
  await expect
    .poll(
      async () =>
        page.locator('.function-chart canvas').evaluateAll((canvases) => {
          let markers = 0;
          for (const element of canvases) {
            const canvas = element as HTMLCanvasElement;
            const ctx = canvas.getContext('2d');
            if (!ctx) continue;
            const pixels = ctx.getImageData(
              0,
              0,
              canvas.width,
              canvas.height,
            ).data;
            for (let i = 0; i < pixels.length; i += 4) {
              if (pixels[i + 3] <= 100) continue;
              const [r, g, b] = [pixels[i], pixels[i + 1], pixels[i + 2]];
              if (r >= 115 && r <= 155 && g >= 60 && g <= 100 && b <= 45)
                markers++;
            }
          }
          return markers > 4;
        }),
      { timeout: 10000 },
    )
    .toBe(true);
  // 无交点时给出「未检测到」而非空白
  await page.getByLabel('对比表达式 g(x)').fill('x^2 + 5');
  await page.getByRole('button', { name: '绘制对比曲线 g(x)' }).click();
  await expect(
    page.getByRole('status').filter({ hasText: 'g(x) 与 f(x) 的近似交点' }),
  ).toContainText('近似交点：未检测到');
});

test('切线可见且斜率文本注明数值来源', async ({ page }) => {
  await page.goto('/#/plotting');
  await expect(page.getByRole('status')).toContainText('f(x)', {
    timeout: 20000,
  });
  // 未开启时没有切线相关状态行
  await expect(
    page.getByRole('status').filter({ hasText: '切线' }),
  ).toHaveCount(0);
  // 开启切线并指定切点 x₀ = 1：x^2 的符号导数为 2x，斜率应为 2
  await page.getByRole('checkbox', { name: '显示切线' }).check();
  await page.getByLabel('切点横坐标 x₀').fill('1');
  const tangentStatus = page.getByRole('status').filter({ hasText: '切线' });
  await expect(tangentStatus).toContainText('f′(1) = 2', { timeout: 20000 });
  await expect(tangentStatus).toContainText('不构成极限证明');
  // 图例包含切线条目
  await expect(
    page.getByRole('list', { name: '图例：曲线颜色与表达式' }),
  ).toContainText('切线（x₀ = 1）');
  // 画布像素验证：亮青色切线 #06b6d4（窗口与主曲线蓝等颜色互不重叠）
  await expect
    .poll(
      async () =>
        page.locator('.function-chart canvas').evaluateAll((canvases) => {
          let cyan = 0;
          for (const element of canvases) {
            const canvas = element as HTMLCanvasElement;
            const ctx = canvas.getContext('2d');
            if (!ctx) continue;
            const pixels = ctx.getImageData(
              0,
              0,
              canvas.width,
              canvas.height,
            ).data;
            for (let i = 0; i < pixels.length; i += 4) {
              if (pixels[i + 3] <= 100) continue;
              const [r, g, b] = [pixels[i], pixels[i + 1], pixels[i + 2]];
              if (r <= 35 && g >= 150 && g <= 215 && b >= 180 && b <= 235)
                cyan++;
            }
          }
          return cyan > 10;
        }),
      { timeout: 10000 },
    )
    .toBe(true);
  // 关闭后切线状态行与图像一起消失
  await page.getByRole('checkbox', { name: '显示切线' }).uncheck();
  await expect(
    page.getByRole('status').filter({ hasText: '切线' }),
  ).toHaveCount(0);
  await expect
    .poll(
      async () =>
        page.locator('.function-chart canvas').evaluateAll((canvases) => {
          let cyan = 0;
          for (const element of canvases) {
            const canvas = element as HTMLCanvasElement;
            const ctx = canvas.getContext('2d');
            if (!ctx) continue;
            const pixels = ctx.getImageData(
              0,
              0,
              canvas.width,
              canvas.height,
            ).data;
            for (let i = 0; i < pixels.length; i += 4) {
              if (pixels[i + 3] <= 100) continue;
              const [r, g, b] = [pixels[i], pixels[i + 1], pixels[i + 2]];
              if (r <= 35 && g >= 150 && g <= 215 && b >= 180 && b <= 235)
                cyan++;
            }
          }
          return cyan;
        }),
      { timeout: 10000 },
    )
    .toBeLessThanOrEqual(10);
});

test('泰勒多项式滑块叠加 Tₙ(x) 并注明近似前提', async ({ page }) => {
  await page.goto('/#/plotting');
  await expect(page.getByRole('status')).toContainText('f(x)', {
    timeout: 20000,
  });
  await page.getByRole('button', { name: 'sin(x)' }).click();
  await expect(
    page.getByRole('status').filter({ hasText: 'f(x)' }),
  ).toContainText('sin(x)');
  await page.getByRole('checkbox', { name: '显示泰勒多项式' }).check();
  const taylorStatus = page.getByRole('status').filter({ hasText: 'T₃(x)' });
  await expect(taylorStatus).toBeVisible({ timeout: 20000 });
  await expect(taylorStatus).toContainText('x − 0.16667·x^3');
  // 状态文本注明图像不等于证明
  await expect(taylorStatus).toContainText('图像不等于证明');
  // 图例列出泰勒多项式
  await expect(
    page.getByRole('list', { name: '图例：曲线颜色与表达式' }),
  ).toContainText('T₃(x)（展开中心 0）');
  // 图像无障碍名称包含叠加曲线信息
  await expect(
    page.getByRole('img', {
      name: '函数 sin(x) 的采样图像，叠加 3 阶泰勒多项式（展开中心 0）',
    }),
  ).toBeVisible();
  // 画布像素验证：紫红 #d946ef 叠加曲线可见
  await expect
    .poll(
      async () =>
        page.locator('.function-chart canvas').evaluateAll((canvases) => {
          let fuchsia = 0;
          for (const element of canvases) {
            const canvas = element as HTMLCanvasElement;
            const ctx = canvas.getContext('2d');
            if (!ctx) continue;
            const pixels = ctx.getImageData(
              0,
              0,
              canvas.width,
              canvas.height,
            ).data;
            for (let i = 0; i < pixels.length; i += 4) {
              if (pixels[i + 3] <= 100) continue;
              const [r, g, b] = [pixels[i], pixels[i + 1], pixels[i + 2]];
              if (
                r >= 190 &&
                r <= 240 &&
                g >= 45 &&
                g <= 95 &&
                b >= 215 &&
                b <= 255
              )
                fuchsia++;
            }
          }
          return fuchsia;
        }),
      { timeout: 10000 },
    )
    .toBeGreaterThan(10);
  // 阶数滑块 3 → 5：状态与图像随之更新，且曲线仍可见
  const slider = page.getByRole('slider', { name: '泰勒多项式阶数' });
  await slider.focus();
  await slider.press('ArrowRight');
  await slider.press('ArrowRight');
  const taylor5 = page.getByRole('status').filter({ hasText: 'T₅(x)' });
  await expect(taylor5).toBeVisible({ timeout: 20000 });
  await expect(taylor5).toContainText('0.0083333·x^5');
  await expect(
    page.getByRole('img', {
      name: '函数 sin(x) 的采样图像，叠加 5 阶泰勒多项式（展开中心 0）',
    }),
  ).toBeVisible();
  await expect
    .poll(
      async () =>
        page.locator('.function-chart canvas').evaluateAll((canvases) => {
          let fuchsia = 0;
          for (const element of canvases) {
            const canvas = element as HTMLCanvasElement;
            const ctx = canvas.getContext('2d');
            if (!ctx) continue;
            const pixels = ctx.getImageData(
              0,
              0,
              canvas.width,
              canvas.height,
            ).data;
            for (let i = 0; i < pixels.length; i += 4) {
              if (pixels[i + 3] <= 100) continue;
              const [r, g, b] = [pixels[i], pixels[i + 1], pixels[i + 2]];
              if (
                r >= 190 &&
                r <= 240 &&
                g >= 45 &&
                g <= 95 &&
                b >= 215 &&
                b <= 255
              )
                fuchsia++;
            }
          }
          return fuchsia;
        }),
      { timeout: 10000 },
    )
    .toBeGreaterThan(10);
  // 取消勾选后状态与叠加曲线均消失
  await page.getByRole('checkbox', { name: '显示泰勒多项式' }).uncheck();
  await expect(taylor5).toHaveCount(0);
  await expect
    .poll(
      async () =>
        page.locator('.function-chart canvas').evaluateAll((canvases) => {
          let fuchsia = 0;
          for (const element of canvases) {
            const canvas = element as HTMLCanvasElement;
            const ctx = canvas.getContext('2d');
            if (!ctx) continue;
            const pixels = ctx.getImageData(
              0,
              0,
              canvas.width,
              canvas.height,
            ).data;
            for (let i = 0; i < pixels.length; i += 4) {
              if (pixels[i + 3] <= 100) continue;
              const [r, g, b] = [pixels[i], pixels[i + 1], pixels[i + 2]];
              if (
                r >= 190 &&
                r <= 240 &&
                g >= 45 &&
                g <= 95 &&
                b >= 215 &&
                b <= 255
              )
                fuchsia++;
            }
          }
          return fuchsia;
        }),
      { timeout: 10000 },
    )
    .toBeLessThanOrEqual(10);
});

test('对比交点、切线和泰勒曲线可同时使用并跨模式保留', async ({ page }) => {
  await page.goto('/#/plotting');
  await expect(page.getByRole('status')).toContainText('f(x)', {
    timeout: 20000,
  });
  await page.getByRole('button', { name: 'sin(x)', exact: true }).click();
  await expect(
    page.getByRole('status').filter({ hasText: 'f(x)' }),
  ).toContainText('sin(x)');
  await page.getByRole('button', { name: '添加对比曲线' }).click();
  await page.getByLabel('对比表达式 g(x)').fill('0');
  await page.getByRole('button', { name: '绘制对比曲线 g(x)' }).click();
  await expect(
    page.getByRole('status').filter({ hasText: 'g(x) 与 f(x) 的近似交点' }),
  ).toBeVisible({ timeout: 20000 });
  await page.getByRole('checkbox', { name: '显示切线' }).check();
  await page.getByLabel('切点横坐标 x₀').fill('0');
  await expect(
    page.getByRole('status').filter({ hasText: '切线：x₀ = 0' }),
  ).toBeVisible({ timeout: 20000 });
  await page.getByRole('checkbox', { name: '显示泰勒多项式' }).check();
  await expect(
    page.getByRole('status').filter({ hasText: 'T₃(x)' }),
  ).toBeVisible({ timeout: 20000 });
  await expect(
    page.getByRole('list', { name: '图例：曲线颜色与表达式' }),
  ).toContainText('切线');
  await expect(
    page.getByRole('list', { name: '图例：曲线颜色与表达式' }),
  ).toContainText('T₃(x)');
  await page.getByText('数列散点', { exact: true }).click();
  await expect(page.getByRole('checkbox', { name: '显示切线' })).toHaveCount(0);
  await page.getByText('函数图像', { exact: true }).click();
  await expect(page.getByLabel('对比表达式 g(x)')).toHaveValue('0');
  await expect(
    page.getByRole('status').filter({ hasText: 'T₃(x)' }),
  ).toBeVisible({ timeout: 20000 });
});

test('首页与侧栏的模块入口、路由和待开发状态一致', async ({ page }) => {
  await page.goto('/#/');
  const tools = page.getByRole('region', { name: '学习工具' });
  const nav = page.getByRole('navigation', { name: '主导航' });
  await expect(tools.getByRole('link')).toHaveCount(6);
  await expect(tools.getByRole('link', { name: /AI 助教/ })).toContainText(
    '待开发',
  );
  for (const [title, path] of [
    ['知识导航', '/knowledge'],
    ['绘图计算', '/plotting'],
    ['错题本', '/mistakes'],
    ['数据备份', '/backup'],
    ['习题实战', '/exercises'],
    ['AI 助教', '/assistant'],
  ]) {
    await tools.getByRole('link', { name: new RegExp(title) }).click();
    await expect(page).toHaveURL(new RegExp(`#${path}$`));
    await expect(
      nav.getByRole('link', { name: new RegExp(title) }),
    ).toHaveAttribute('aria-current', 'page');
    if (title === 'AI 助教') {
      await expect(
        page.getByText('这是扩展入口，不是已完成功能'),
      ).toBeVisible();
    }
    await nav.getByRole('link', { name: /工作台概览/ }).click();
    await expect(tools).toBeVisible();
  }
});

test('知识卡片的「相关概念」可以跳转并高亮目标卡片', async ({ page }) => {
  await page.goto('/#/knowledge');
  const nav = page.getByRole('navigation', { name: '相关概念' }).first();
  const link = nav.getByRole('link').first();
  const href = (await link.getAttribute('href')) ?? '';
  const focusId = new URLSearchParams(href.split('?')[1] ?? '').get('focus');
  expect(focusId).toBeTruthy();

  await link.click();
  await expect(page).toHaveURL(new RegExp(`#\\/knowledge\\?focus=${focusId}$`));
  await expect(page.getByText(/已定位到错题关联的卡片/)).toBeVisible();

  await expect(page.locator(`[data-card-id="${focusId}"]`)).toHaveClass(
    /cardFocused/,
  );
});

test('知识卡片的迷你示意图渲染出像素并保留整页入口 (#67)', async ({ page }) => {
  await page.goto('/#/knowledge');
  const canvas = page.getByRole('img', { name: /的迷你示意图/ }).first();
  await expect(canvas).toBeVisible();

  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const element = document.querySelector('canvas[role="img"]');
          if (!(element instanceof HTMLCanvasElement)) return 0;
          const context = element.getContext('2d');
          if (!context) return 0;
          const data = context.getImageData(
            0,
            0,
            element.width,
            element.height,
          ).data;
          let colored = 0;
          for (let index = 0; index < data.length; index += 4) {
            const [r, g, b, a] = [
              data[index],
              data[index + 1],
              data[index + 2],
              data[index + 3],
            ];
            if (a > 0 && !(r > 240 && g > 240 && b > 240)) colored += 1;
          }
          return colored;
        }),
      { timeout: 20000 },
    )
    .toBeGreaterThan(100);
  await expect(
    page.getByText(/迷你示意图：数值采样，仅用于快速观察/).first(),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: /去绘图中观察/ }).first(),
  ).toBeVisible();
});

test('最近绘制记录可恢复表单并重绘 (#65)', async ({ page }) => {
  await page.goto('/#/plotting');
  await expect(page.getByRole('status')).toContainText('f(x)', {
    timeout: 20000,
  });

  await page.getByLabel('函数表达式 f(x)').fill('x^2');
  await page.getByRole('button', { name: /绘制函数/ }).click();
  await expect(page.getByRole('status')).toContainText('f(x) = x^2');

  await page.getByLabel('函数表达式 f(x)').fill('abs(x)');
  await page.getByRole('button', { name: /绘制函数/ }).click();
  await expect(page.getByRole('status')).toContainText('f(x) = abs(x)');

  await expect(page.getByText('最近绘制：')).toBeVisible();
  await page.getByLabel('最近绘制记录').click();
  await page
    .locator('.ant-select-dropdown:visible .ant-select-item-option')
    .filter({ hasText: 'x^2 · [-5, 5]' })
    .first()
    .click();

  await expect(page.getByLabel('函数表达式 f(x)')).toHaveValue('x^2');
  await expect(page.getByRole('status')).toContainText('f(x) = x^2');

  // 刷新后历史仍在
  await page.reload();
  await expect(page.getByText('最近绘制：')).toBeVisible();
});

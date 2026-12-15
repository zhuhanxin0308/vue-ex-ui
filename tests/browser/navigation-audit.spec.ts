import { expect, test, type Locator, type Page } from '@playwright/test';

const open = (page: Page, scene: string) =>
  page.goto('/tests/browser/navigation-audit-fixture.html?scene=' + scene);
const bounds = (element: Locator) =>
  element.evaluate(node => {
    const { x, y, width, height, right, bottom } = node.getBoundingClientRect();
    return { x, y, width, height, right, bottom, cx: x + width / 2, cy: y + height / 2 };
  });

test('栅格的推拉位移随断点与书写方向生效', async ({ page }) => {
  await page.setViewportSize({ width: 600, height: 700 });
  await open(page, 'grid');
  for (const rtl of [false, true]) {
    if (rtl) await page.locator('#direction').click();
    for (const [width, offset] of [
      [600, 100],
      [1024, 250],
    ] as const) {
      await page.setViewportSize({ width, height: 700 });
      const grid = await bounds(page.locator('.ex-grid'));
      const item = await bounds(page.locator('.ex-grid-item'));
      expect(rtl ? grid.right - item.right : item.x - grid.x).toBeCloseTo(offset);
    }
  }
});

test('移动端指示器让出内容点击区且轮播在 RTL 反转后保持对齐', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 'carousel');
  const viewport = page.locator('.ex-carousel__container');
  const active = page.locator('.ex-carousel-item--active');
  const indicator = await bounds(page.locator('.ex-carousel__indicator').first());
  const button = active.getByRole('button');
  const action = await bounds(button);
  expect(indicator.bottom).toBeLessThan(action.y);
  expect(indicator.height).toBeGreaterThanOrEqual(24);
  await button.click();
  await expect(page.locator('#clicks')).toHaveText('1');
  await page.locator('.ex-carousel__arrow--next').click();
  for (const rtl of [false, true]) {
    if (rtl) await page.locator('#direction').click();
    expect((await bounds(active)).cx).toBeCloseTo((await bounds(viewport)).cx);
  }
  await page.locator('.ex-carousel').press('ArrowLeft');
  await expect(active).toHaveText('操作 3');
  expect((await bounds(active)).cx).toBeCloseTo((await bounds(viewport)).cx);
  await page.locator('#direction').click();
  await page.locator('main').evaluate(el => {
    el.style.direction = 'rtl';
  });
  expect((await bounds(active)).cx).toBeCloseTo((await bounds(viewport)).cx);
});

test('窄屏可横向滚动十个触摸目标并从两端直接选页', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 'carousel&many');
  const strip = page.locator('.ex-carousel__indicators');
  const first = strip.getByRole('button').first();
  const last = strip.getByRole('button').last();
  const withinStrip = async (button: Locator) => {
    const target = await bounds(button);
    const frame = await bounds(strip);
    return target.x >= frame.x - 1 && target.right <= frame.right + 1;
  };
  await expect.poll(() => withinStrip(first)).toBe(true);
  expect((await bounds(first)).width).toBeGreaterThanOrEqual(44);
  await strip.hover();
  await page.mouse.wheel(900, 0);
  await expect.poll(() => withinStrip(last)).toBe(true);
  await last.click();
  await expect(page.locator('.ex-carousel-item--active')).toHaveText('操作 10');
  await page.mouse.wheel(-900, 0);
  await expect.poll(() => withinStrip(first)).toBe(true);
  await first.click();
  await expect(page.locator('.ex-carousel-item--active')).toHaveText('操作 1');
});

test('嵌套锚点的指示球对齐标题的实际中心', async ({ page }) => {
  await open(page, 'anchor');
  const title = page.getByText('父标题', { exact: true });
  await title.click();
  const ball = page.locator('.ex-anchor__ink-ball');
  await expect
    .poll(async () => Math.abs((await bounds(ball)).cy - (await bounds(title)).cy))
    .toBeLessThan(1);
});

test('独立堆叠上下文中的侧栏按钮实际命中并触发，且断点收起态不遮挡主内容', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await open(page, 'sider');
  const sider = page.locator('.ex-sider');
  const content = page.locator('.ex-content');
  const collapsedSiderBox = await bounds(sider);
  const contentBox = await bounds(content);
  expect(collapsedSiderBox.right).toBeLessThanOrEqual(contentBox.x + 1);

  const trigger = page.locator('.ex-sider__trigger');
  await trigger.focus();
  await trigger.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.locator('#sider-action').click();
  await expect(page.locator('#clicks')).toHaveText('1');
  await page.keyboard.press('Escape');
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(trigger).toBeFocused();
});

test('侧栏与内嵌菜单无横向溢出、展开子菜单双主题可见且折叠支持右浮弹出选择', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await open(page, 'sidebar-nav');
  const siderContent = page.locator('.ex-sider__content');
  const overflow = await siderContent.evaluate(el => el.scrollWidth - el.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);

  // 嵌套子项焦点环不被 collapse-inner 裁切
  const activeItem = page.locator('[data-menu-key="projects"]');
  const innerWrap = page.locator('.ex-submenu__collapse-inner').first();
  const itemBox = await bounds(activeItem);
  const wrapBox = await bounds(innerWrap);
  expect(wrapBox.right - itemBox.right).toBeGreaterThanOrEqual(3);

  // 折叠侧栏自动同步收缩菜单，点击子菜单弹出 right-start 浮层并可在选择后自动收起
  await page.locator('.ex-sider__trigger').click();
  await expect(page.locator('.ex-menu')).toHaveClass(/ex-menu--collapsed/);
  const collapsedOverflow = await siderContent.evaluate(el => el.scrollWidth - el.clientWidth);
  expect(collapsedOverflow).toBeLessThanOrEqual(0);

  await page.locator('.ex-submenu__title').first().click();
  const popup = page.locator('.ex-dropdown__menu');
  await expect(popup).toBeVisible();
  await expect(popup).toHaveAttribute('data-placement', 'right-start');
  await popup.locator('[data-menu-key="projects"]').click();
  await expect(popup).not.toBeVisible();

  // 折叠态叶节点悬停弹出文字 Tooltip
  await page.locator('[data-menu-key="overview"]').hover();
  await expect(page.getByRole('tooltip')).toHaveText('概览');
});

test('侧栏手风琴菜单仅保持同级唯一展开并保留祖先链路，点击叶节点不误展开兄弟', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await open(page, 'sidebar-accordion');

  const workspace = page.locator('[data-menu-key="workspace"]');
  const resources = page.locator('[data-menu-key="resources"]');
  const settings = page.locator('[data-menu-key="settings"]');
  const customers = page.locator('[data-menu-key="customers"]');

  await expect(workspace).toHaveAttribute('aria-expanded', 'true');
  await expect(customers).toHaveAttribute('aria-expanded', 'false');

  // 展开二级子菜单应保留一级祖先 workspace，并互斥同级 settings
  await resources.click();
  await expect(workspace).toHaveAttribute('aria-expanded', 'true');
  await expect(resources).toHaveAttribute('aria-expanded', 'true');
  await settings.click();
  await expect(workspace).toHaveAttribute('aria-expanded', 'true');
  await expect(resources).toHaveAttribute('aria-expanded', 'false');
  await expect(settings).toHaveAttribute('aria-expanded', 'true');

  // 切换到同级顶层菜单 customers 应自动折叠 workspace 及其已展开后代
  await customers.click();
  await expect(customers).toHaveAttribute('aria-expanded', 'true');
  await expect(workspace).toHaveAttribute('aria-expanded', 'false');
  await expect(settings).toHaveAttribute('aria-expanded', 'false');

  // 手动收起后点击无子菜单节点，所有同级子菜单仍保持折叠（高度为 0）
  await customers.click();
  await expect(customers).toHaveAttribute('aria-expanded', 'false');
  await page.locator('[data-menu-key="overview"]').click();
  for (const collapse of await page.locator('.ex-submenu__collapse').all()) {
    await expect.poll(async () => (await bounds(collapse)).height).toBeLessThanOrEqual(1);
  }
});

for (const size of ['small', 'medium', 'large']) {
  test(`${size} 标签切换与关闭命中区域分离，溢出可翻页并跟随受控切换`, async ({ page }) => {
    await open(page, 'tabs&size=' + size);
    const tab = page.getByRole('tab', { name: 'I', exact: true });
    const close = tab.locator('..').getByRole('button');
    const label = await bounds(tab.locator('.ex-tabs__tab-label'));
    const remove = await bounds(close);
    expect(label.right).toBeLessThanOrEqual(remove.x);
    expect(remove.width).toBeGreaterThanOrEqual(44);
    await page.mouse.click(label.cx, label.cy);
    await expect(page.locator('#last-closed')).toHaveText('0');
    await close.click();
    await expect(page.locator('#last-closed')).toHaveText('1');
    const scroll = page.locator('.ex-tabs__nav-scroll');
    await page.locator('.ex-tabs__overflow-select').selectOption({ label: '标签页 9' });
    await expect(page.getByRole('tab', { name: '标签页 9', exact: true })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    await page.locator('#add-tab').click();
    await page.locator('#select-last').click();
    const last = page.getByRole('tab', { name: '标签页 10', exact: true });
    await expect(last).toHaveAttribute('aria-selected', 'true');
    await expect
      .poll(async () => (await bounds(last)).right - (await bounds(scroll)).right)
      .toBeLessThanOrEqual(1);
  });
}

test('交替时间线的轴在桌面和单侧断点连续', async ({ page }) => {
  await open(page, 'timeline');
  for (const width of [1024, 375]) {
    await page.setViewportSize({ width, height: 700 });
    const axes = page.locator('.ex-timeline-item__node');
    const first = await bounds(axes.first());
    for (const axis of await axes.all()) expect((await bounds(axis)).cx).toBeCloseTo(first.cx);
    const left = await bounds(page.locator('.ex-timeline-item__content--left').first());
    const right = await bounds(page.locator('.ex-timeline-item__content--right').first());
    expect(right.x).toBeGreaterThan(first.cx);
    if (width > 480) expect(left.right).toBeLessThan(first.cx);
    else expect(left.x).toBeGreaterThan(first.cx);
  }
});

test('无宿主 reset 时列表行和右端操作仍在容器内', async ({ page }) => {
  await open(page, 'list');
  const row = await bounds(page.locator('.ex-list__item'));
  const surface = await bounds(page.locator('.ex-list__item-surface'));
  expect(surface.right).toBeLessThanOrEqual(row.right + 1);
  expect((await bounds(page.locator('#extra'))).right).toBeLessThanOrEqual(row.right);
  await page.locator('#extra').click();
  await expect(page.locator('#clicks')).toHaveText('1');
});

test('关闭装饰效果后步骤保留键盘焦点环', async ({ page }) => {
  await open(page, 'steps');
  await page.locator('#direction').focus();
  await page.keyboard.press('Tab');
  const step = page.locator('.ex-step');
  await expect(step).toBeFocused();
  await expect(step).toHaveCSS('outline-style', 'solid');
});

test('双向嵌套的亮色按钮与独立主题拥有相同前景和背景', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 'theme');
  for (const theme of ['neon-blue', 'light']) {
    await expect(page.locator('#inner')).toHaveAttribute('data-theme', theme);
    await expect(page.locator('#reference')).toHaveAttribute('data-theme', theme);
    const [inner, reference] = await page.locator('#inner, #reference').evaluateAll(roots =>
      roots.map(root =>
        Array.from(root.querySelectorAll('button'), button => {
          const style = getComputedStyle(button);
          return [style.color, style.backgroundColor, style.backgroundImage];
        })
      )
    );
    expect(inner).toHaveLength(2);
    expect(inner).toEqual(reference);
    await page.locator('#theme-switch').click();
  }
});

test('正文尊重系统滚动偏好和原生有序列表编号', async ({ page }) => {
  await open(page, 'prose');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('.ex-app')).toHaveCSS('scroll-behavior', 'smooth');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.ex-app')).toHaveCSS('scroll-behavior', 'auto');
  for (const li of await page.locator('li').all()) {
    expect(await li.evaluate(el => getComputedStyle(el, '::before').content)).toMatch(
      /^(none|normal)$/
    );
    await expect(li).toHaveCSS('list-style-type', 'decimal');
  }
});

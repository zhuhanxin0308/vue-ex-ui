import { expect, test, type Locator, type Page } from '@playwright/test';
import { contrast } from './contrast';

const TEXT_CONTRAST = 4.5;
const CONTROL_CONTRAST = 3;
const NEUTRAL_CHANNEL_SPREAD = 32;
const LIGHT_GLOW_MAX_ALPHA = 0.2;
const THEMES = ['light', 'neon-blue'] as const;
const SURFACES = ['primary', 'secondary', 'tertiary'] as const;

const openScene = async (page: Page, scene: string, theme: string, surface = 'primary') => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(
    `/tests/browser/theme-accessibility-fixture.html?scene=${scene}&theme=${theme}&surface=${surface}`
  );
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
};

// 在目标节点的真实主题作用域解析变量，覆盖嵌套 Provider 与颜色别名。
const tokenColor = (element: Locator, token: string) =>
  element.evaluate((node, name) => {
    const probe = document.createElement('span');
    probe.style.color = `var(${name})`;
    node.appendChild(probe);
    const resolved = getComputedStyle(probe).color;
    probe.remove();
    return resolved;
  }, token);

const inspectStates = async (
  page: Page,
  element: Locator,
  inspect: (state: string) => Promise<void>
) => {
  await element.scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0);
  await inspect('静止');
  await element.hover();
  await inspect('悬停');
  await page.mouse.down();
  try {
    expect(await element.evaluate(node => node.matches(':active'))).toBe(true);
    await inspect('按下');
  } finally {
    await page.mouse.up();
  }
};

for (const theme of THEMES) {
  for (const surface of SURFACES) {
    for (const [scene, label, selector, count] of [
      ['buttons', '按钮', '.ex-button', 22],
      ['tags', '标签', '.ex-tag', 15],
      ['links', '链接', '.ex-link', 6],
    ] as const) {
      test(`${label} ${theme}/${surface} 三态文本达到 AA`, async ({ page }) => {
        await openScene(page, scene, theme, surface);
        await expect(page.locator(selector)).toHaveCount(count);
        for (const element of await page.locator(selector).all()) {
          const name = await element.getAttribute('data-case');
          await inspectStates(page, element, async state => {
            expect
              .soft(await contrast(element), `${name}/${state}`)
              .toBeGreaterThanOrEqual(TEXT_CONTRAST);
          });
        }
      });
    }

    test(`表单 ${theme}/${surface} 默认边界与校验反馈清晰`, async ({ page }) => {
      await openScene(page, 'controls', theme, surface);
      for (const [selector, count] of [
        ['.ex-input__inner', 5],
        ['.ex-select__trigger', 1],
        ['.ex-number-input', 1],
        ['.ex-checkbox__box', 2],
        ['.ex-radio__box', 1],
      ] as const) {
        await expect(page.locator(selector)).toHaveCount(count);
        for (const element of await page.locator(selector).all()) {
          const border = await element.evaluate(node => {
            const style = getComputedStyle(node);
            return { width: parseFloat(style.borderTopWidth), style: style.borderTopStyle };
          });
          expect(border.width, selector).toBeGreaterThan(0);
          expect(['none', 'hidden'], selector).not.toContain(border.style);
          expect
            .soft(await contrast(element, ':parent', 'border-top-color'), selector)
            .toBeGreaterThanOrEqual(CONTROL_CONTRAST);
        }
      }
      for (const selector of [
        '.ex-input__error',
        '.ex-input__success-text',
        '.ex-form-item__error',
      ]) {
        const message = page.locator(selector).first();
        await expect(message).toBeVisible();
        expect.soft(await contrast(message), selector).toBeGreaterThanOrEqual(TEXT_CONTRAST);
      }
    });
  }

  test(`实心按钮 ${theme} 按下态不被悬停规则覆盖`, async ({ page }) => {
    await openScene(page, 'buttons', theme);
    for (const type of ['primary', 'success', 'warning', 'danger', 'error', 'info']) {
      const element = page.locator(`[data-case="${type}/regular"]`);
      await element.hover();
      await page.mouse.down();
      try {
        const semantic = type === 'error' ? 'danger' : type;
        await expect(element.locator('> .ex-button__surface')).toHaveCSS(
          'background-color',
          await tokenColor(element, `--ex-color-${semantic}-active`)
        );
      } finally {
        await page.mouse.up();
      }
    }
  });

  test(`校验反馈 ${theme} 遵循自定义错误颜色`, async ({ page }) => {
    await openScene(page, 'custom-errors', theme, 'tertiary');
    for (const selector of [
      '.ex-checkbox__error',
      '.ex-checkbox-group__error',
      '.ex-radio__error',
      '.ex-radio-group__error',
      '.ex-verification-code__help--error',
      '.ex-form-item__error',
    ]) {
      const message = page.locator(selector);
      await expect(message).toHaveCount(1);
      await expect(message).toHaveCSS('color', await tokenColor(message, '--ex-color-error'));
      expect(await contrast(message), selector).toBeGreaterThanOrEqual(TEXT_CONTRAST);
    }
  });

  test(`语义组件 ${theme} 错误、次要与卡片悬停保持色彩职责`, async ({ page }) => {
    await openScene(page, 'semantics', theme);
    const alert = page.locator('.ex-alert--error');
    await expect(alert.locator('> .ex-alert__surface')).toHaveCSS(
      'border-top-color',
      await tokenColor(alert, '--ex-color-error')
    );
    const badge = page.locator('.ex-badge__sup--secondary');
    await expect(badge).toHaveCSS(
      'background-color',
      await tokenColor(badge, '--ex-color-secondary')
    );
    const defaultCard = page.locator('.ex-card[data-case="default"]');
    const defaultCardSurface = defaultCard.locator('> .ex-card__surface');
    await expect(defaultCardSurface).toHaveCSS(
      'background-color',
      await tokenColor(defaultCard, '--ex-color-bg-surface')
    );
    for (const section of ['header', 'footer']) {
      await expect(defaultCard.locator(`.ex-card__${section}`)).toHaveCSS(
        'background-color',
        await tokenColor(defaultCard, '--ex-color-bg-tertiary')
      );
    }
    if (theme === 'light')
      await expect(defaultCardSurface).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    for (const type of ['primary', 'success', 'warning', 'danger', 'info']) {
      const card = page.locator(`.ex-card[data-case="${type}"]`);
      await card.hover();
      // 语义卡片可以增强亮度，但不能在悬停后换成不相关的品牌色。
      const allowed = await Promise.all(
        [`--ex-color-${type}`, `--ex-color-${type}-hover`].map(token => tokenColor(card, token))
      );
      expect(allowed).toContain(
        await card
          .locator('> .ex-card__surface')
          .evaluate(node => getComputedStyle(node).borderTopColor)
      );
    }
    const striped = page.locator('.ex-table__body tr').nth(1);
    const rowCheckbox = striped.locator('.ex-checkbox__box');
    await expect(rowCheckbox).toHaveCount(1);
    await page.mouse.move(0, 0);
    const resting = await striped.evaluate(node => getComputedStyle(node).backgroundColor);
    expect(await contrast(rowCheckbox, ':parent', 'border-top-color')).toBeGreaterThanOrEqual(
      CONTROL_CONTRAST
    );
    await striped.hover();
    expect(await striped.evaluate(node => getComputedStyle(node).backgroundColor)).not.toBe(
      resting
    );
    expect(await contrast(rowCheckbox, ':parent', 'border-top-color')).toBeGreaterThanOrEqual(
      CONTROL_CONTRAST
    );
    await page.locator('.ex-list__item').hover();
    expect(await contrast(page.locator('.ex-list__item-extra'))).toBeGreaterThanOrEqual(
      TEXT_CONTRAST
    );
  });
}

test.describe('系统增强对比偏好', () => {
  // 从创建上下文时启用用户偏好，让首屏样式计算使用同一媒体环境。
  test.use({ contrast: 'more' });

  test('增强对比偏好覆盖嵌套主题边框并保留显式配色', async ({ page }) => {
    await openScene(page, 'high-contrast', 'light');
    expect(await page.evaluate(() => matchMedia('(prefers-contrast: more)').matches)).toBe(true);
    expect(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)).toBe(false);
    for (const selector of [
      '[data-case="outer-light"] .ex-input__inner',
      '[data-case="inner-dark"] .ex-input__inner',
      '[data-case="outer-card"] > .ex-card__surface',
      '[data-case="inner-card"] > .ex-card__surface',
    ]) {
      const element = page.locator(selector);
      await expect(element).toHaveCSS(
        'border-top-color',
        await tokenColor(element, '--ex-color-text-primary')
      );
    }
    await expect(page.locator('[data-case="custom-border"] .ex-input__inner')).toHaveCSS(
      'border-top-color',
      'rgb(18, 52, 86)'
    );
  });
});

test('嵌套主题恢复各自发光策略且亮色使用中性阴影', async ({ page }) => {
  await openScene(page, 'nested', 'neon-blue');
  const outer = page.locator('[data-case="outer-light"]');
  const inner = page.locator('[data-case="inner-dark"]');
  const deep = page.locator('[data-case="deep-light"]');
  const styles = await Promise.all(
    [outer, inner, deep].map(element =>
      element.evaluate(node => {
        const style = getComputedStyle(node);
        const surface = node.querySelector(':scope > .ex-button__surface');
        const surfaceStyle = surface ? getComputedStyle(surface) : style;
        return {
          background: surfaceStyle.backgroundColor,
          shadow: style.filter,
          hostClip: style.clipPath,
          surfaceClip: surfaceStyle.clipPath,
        };
      })
    )
  );
  expect(styles[0]).toEqual(styles[2]);
  expect(styles[0].shadow).not.toBe(styles[1].shadow);
  for (const item of styles) {
    // 根元素承载外投影且不被 clip-path 裁切，切角只作用于内层 surface。
    expect(item.hostClip).toBe('none');
    expect(item.surfaceClip).toContain('polygon(');
  }
  for (const element of [outer, deep]) {
    const shadow = await element.evaluate(node => getComputedStyle(node).filter);
    expect(shadow).toContain(await tokenColor(element, '--ex-glow-color'));
  }
  expect(styles[1].shadow).toContain(await tokenColor(inner, '--ex-button-glow-color'));
  for (const element of [outer, inner, deep])
    expect(await contrast(element)).toBeGreaterThanOrEqual(TEXT_CONTRAST);
});

test('独立暗色终端在亮色页面及渐变组合中保留自己的辉光', async ({ page }) => {
  for (const theme of THEMES) {
    await openScene(page, 'terminal-glow', theme);
    for (const [kind, token] of [
      ['plain', '--ex-typography-terminal-color'],
      ['gradient', '--ex-color-primary'],
    ]) {
      const element = page.locator(`[data-case="${kind}"]`);
      const expected = await tokenColor(element, token);
      const shadow = await element.evaluate(node => getComputedStyle(node).textShadow);
      const colors = shadow.match(/rgba?\([^)]+\)/g) ?? [];
      expect(colors).toHaveLength(3);
      expect(
        colors.every(color => color === expected),
        `${theme}/${kind}`
      ).toBe(true);
    }
  }
});

test('亮色组件的直写阴影与 SVG 发光同样收敛为柔和中性色', async ({ page }) => {
  await openScene(page, 'glows', 'light');
  for (const [selector, property, hover] of [
    ['.ex-avatar', 'box-shadow', true],
    ['.ex-barcode', 'box-shadow', false],
    ['.ex-barcode__svg', 'filter', false],
    ['.ex-qrcode', 'box-shadow', false],
    ['.ex-progress__bar', 'box-shadow', false],
    ['.ex-progress__circle-path', 'filter', false],
    ['.ex-typography', 'text-shadow', false],
    ['.ex-loading-bar__bar', 'box-shadow', false],
    ['.ex-loading__dot', 'box-shadow', false],
  ] as const) {
    const element = page.locator(selector).first();
    await expect(element).toBeAttached();
    if (hover) await element.hover();
    const shadow = await element.evaluate(
      (node, name) => getComputedStyle(node).getPropertyValue(name),
      property
    );
    const colors = shadow.match(/rgba?\([^)]+\)/g) ?? [];
    expect(colors.length, `${selector}/${property}`).toBeGreaterThan(0);
    for (const color of colors) {
      const values = (color.match(/[\d.]+/g) ?? []).map(Number);
      const channels = values.slice(0, 3);
      // 中性冷灰允许小幅蓝灰偏色，透明度限制防止浅色面板出现浓重彩晕。
      expect(Math.max(...channels) - Math.min(...channels), selector).toBeLessThanOrEqual(
        NEUTRAL_CHANNEL_SPREAD
      );
      expect(values[3] ?? 1, selector).toBeLessThanOrEqual(LIGHT_GLOW_MAX_ALPHA);
    }
  }
});

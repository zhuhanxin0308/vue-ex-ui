import { expect, test } from '@playwright/test';
import { contrast } from './contrast';

const TEXT_CONTRAST = 4.5;

for (const theme of ['neon-blue', 'light'] as const) {
  test(`Batch 1 (#259) ${theme} 主题 .ex-app 隔离、浮层箭头、跨主题代码、面板焦点与进度条回归`, async ({
    page,
  }) => {
    await page.goto(`/tests/browser/batch1-p0-fixture.html?theme=${theme}`);
    await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');

    // 1. .ex-app 不污染 ExPageHeader <h1>、ExBreadcrumb <li> 与 ExTable 行悬停
    const pageTitleFill = await page
      .locator('.ex-page-header__title')
      .evaluate(el => getComputedStyle(el).webkitTextFillColor);
    expect(pageTitleFill).not.toBe('rgba(0, 0, 0, 0)');

    const breadcrumbMargins = await page
      .locator('.ex-breadcrumb-item')
      .evaluateAll(els => els.map(el => getComputedStyle(el).marginBottom));
    expect(breadcrumbMargins.every(m => m === '0px')).toBe(true);

    const row = page.locator('.ex-table__row').first();
    const restingRowBg = await row.evaluate(el => getComputedStyle(el).backgroundColor);
    await row.hover();
    expect(await row.evaluate(el => getComputedStyle(el).backgroundColor)).toBe(restingRowBg);

    // 原生正文表格表头在双主题均达到 WCAG AA
    expect(await contrast(page.locator('#prose-table th'))).toBeGreaterThanOrEqual(TEXT_CONTRAST);

    // 2. ExTooltip effect="light" 即使在暗色主题也达到 AA，且 Tooltip/Popover top 箭头隐藏内侧边
    const tooltipPopper = page.locator('.ex-tooltip__popper--light');
    await expect(tooltipPopper).toBeVisible();
    expect(await contrast(tooltipPopper)).toBeGreaterThanOrEqual(TEXT_CONTRAST);

    for (const arrowSelector of ['.ex-tooltip__arrow', '.ex-popover__arrow']) {
      const borders = await page.locator(arrowSelector).evaluate(el => {
        const s = getComputedStyle(el);
        return {
          top: s.borderTopStyle,
          left: s.borderLeftStyle,
          bottom: s.borderBottomStyle,
          right: s.borderRightStyle,
        };
      });
      expect(borders.top).toBe('none');
      expect(borders.left).toBe('none');
      expect(borders.bottom).toBe('solid');
      expect(borders.right).toBe('solid');
    }

    // 3. Notification 彩色类型保持不透明实底
    const notifBg = await page
      .locator('.ex-notification--success')
      .evaluate(el => getComputedStyle(el).backgroundColor);
    expect(notifBg).toMatch(/^rgb\(/);

    // 4. ExCode 跨主题（亮页暗码 / 暗页亮码）文件名与语法高亮均达到 AA
    const codeBlock = page.locator('[data-case="cross-theme-code"]');
    expect(await contrast(codeBlock.locator('.ex-code__filename'))).toBeGreaterThanOrEqual(
      TEXT_CONTRAST
    );
    for (const tokenSel of ['.ex-token-keyword', '.ex-token-string', '.ex-token-function']) {
      expect(
        await contrast(codeBlock.locator(tokenSel).first()),
        `${theme}/${tokenSel}`
      ).toBeGreaterThanOrEqual(TEXT_CONTRAST);
    }

    // 5. ExPanel 切角与外层阴影/焦点轮廓解耦
    const panel = page.locator('#interactive-panel');
    await panel.focus();
    const panelGeom = await panel.evaluate(el => {
      const host = getComputedStyle(el);
      const surface = getComputedStyle(el.querySelector(':scope > .ex-panel__surface')!);
      return {
        hostClip: host.clipPath,
        hostFilter: host.filter,
        surfaceClip: surface.clipPath,
      };
    });
    expect(panelGeom.hostClip).toBe('none');
    expect(panelGeom.hostFilter).toContain('drop-shadow(');
    expect(panelGeom.surfaceClip).toContain('polygon(');

    // 6. ExProgress 5% textInside 不被裁切，且 wave 文字具备高对比度
    const lowText = page.locator('#low-inside-progress .ex-progress__text-inside');
    await expect(lowText).toBeVisible();
    const lowBox = await lowText.boundingBox();
    expect(lowBox!.width).toBeGreaterThan(12);
    expect(await contrast(lowText)).toBeGreaterThanOrEqual(TEXT_CONTRAST);

    const waveSpan = page.locator('#wave-progress .ex-progress__wave-text > span');
    await expect(waveSpan).toBeVisible();
    expect(await contrast(waveSpan)).toBeGreaterThanOrEqual(TEXT_CONTRAST);
  });
}

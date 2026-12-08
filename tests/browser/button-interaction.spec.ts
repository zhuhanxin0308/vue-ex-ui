import { expect, test, type Locator, type Page } from '@playwright/test';
import { contrast } from './contrast';

// 等候按钮及其切角表面层的颜色、位移过渡结束，再读取真实命中元素。
const settleButton = (button: Locator) =>
  button.evaluate(async element => {
    await Promise.all(
      element.getAnimations({ subtree: true }).map(animation => animation.finished)
    );
  });

async function pressAt(page: Page, button: Locator, point: { x: number; y: number }) {
  const hitsButton = () =>
    button.evaluate(
      (element, { x, y }) => element.contains(document.elementFromPoint(x, y)),
      point
    );
  expect(await hitsButton()).toBe(true);
  await page.mouse.move(point.x, point.y);
  await settleButton(button);
  expect.soft(await hitsButton()).toBe(true);
  await page.mouse.down();
  await settleButton(button);
  expect.soft(await hitsButton()).toBe(true);
  await page.mouse.up();
}

for (const theme of ['neon-blue', 'light']) {
  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    test(`${theme} ${reducedMotion} 从按钮外侧移入上下沿后各触发一次点击`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion });
      await page.goto(`/tests/browser/button-interaction-fixture.html?theme=${theme}`);
      const button = page.getByRole('button', { name: '保存' });
      const { x, top, bottom } = await button.evaluate(element => {
        const { left, width, top, bottom } = element.getBoundingClientRect();
        return { x: left + width / 2, top, bottom };
      });
      // 从各自的外侧直接进入可见边缘内四分之一像素，始终在同一点按放。
      await page.mouse.move(x, top - 1);
      await pressAt(page, button, { x, y: top + 0.25 });
      await expect(page.locator('output')).toHaveText('1');
      await page.mouse.move(x, bottom + 1);
      await settleButton(button);
      await pressAt(page, button, { x, y: bottom - 0.25 });
      await expect(page.locator('output')).toHaveText('2');
    });
  }

  test(`${theme} 按钮中心按下使用主题按下色，鼠标和键盘均只激活一次`, async ({ page }) => {
    await page.goto(`/tests/browser/button-interaction-fixture.html?theme=${theme}`);
    const button = page.getByRole('button', { name: '保存' });
    const output = page.locator('output');
    const activeColor = await output.evaluate(element => getComputedStyle(element).color);
    await button.hover();
    await page.mouse.down();
    await expect(button.locator('> .ex-button__surface')).toHaveCSS(
      'background-color',
      activeColor
    );
    expect(await contrast(button)).toBeGreaterThanOrEqual(4.5);
    await page.mouse.up();
    await expect(output).toHaveText('1');

    await page.mouse.move(0, 0);
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(output).toHaveText('2');
    await page.keyboard.down('Space');
    await expect(output).toHaveText('2');
    await page.keyboard.up('Space');
    await expect(output).toHaveText('3');
  });
}

test('Provider 禁用动画时保留外部定位，原地按放只激活一次', async ({ page }) => {
  await page.goto('/tests/browser/button-interaction-fixture.html?positioned');
  const button = page.getByRole('button', { name: '保存' });
  const point = await button.evaluate(element => {
    const { left, top, width, height } = element.getBoundingClientRect();
    return { x: left + width / 2, y: top + height / 2 };
  });
  await expect(button).not.toHaveCSS('transform', 'none');
  await pressAt(page, button, point);
  await expect(page.locator('output')).toHaveText('1');
});

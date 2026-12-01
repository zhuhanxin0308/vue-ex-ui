import { expect, test, type Locator } from '@playwright/test';

// 把误差限在亚像素内，可识别缩放错误地作用于角落位移造成的轻微漂移。
const pixelTolerance = 0.1;

async function geometry(locator: Locator) {
  return locator.evaluate(async element => {
    // 等待按压过渡完成，测量用户长按后真正命中的区域。
    await Promise.all(element.getAnimations().map(animation => animation.finished));
    const rect = element.getBoundingClientRect();
    return {
      x: rect.x + rect.width / 2,
      y: rect.y + rect.height / 2,
      width: rect.width,
      height: rect.height,
    };
  });
}

test.beforeEach(async ({ page }) => {
  await page.goto('/tests/browser/badge-interaction-fixture.html');
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
});

for (const position of ['top-left', 'top-right', 'bottom-left', 'bottom-right']) {
  test(`带偏移的 ${position} 徽章按下时保持锚点，松开只激活一次`, async ({ page }) => {
    const badge = page.getByRole('button', { name: position });
    const anchor = (await badge.locator('..').boundingBox())!;
    const before = await geometry(badge);
    const cornerX = position.endsWith('right') ? anchor.x + anchor.width : anchor.x;
    const cornerY = position.startsWith('bottom') ? anchor.y + anchor.height : anchor.y;
    expect(Math.abs(before.x - (cornerX + 48))).toBeLessThan(pixelTolerance);
    expect(Math.abs(before.y - (cornerY - 32))).toBeLessThan(pixelTolerance);

    await page.mouse.move(before.x, before.y);
    await page.mouse.down();
    const pressed = await geometry(badge);
    await page.mouse.up();
    expect.soft(Math.abs(pressed.x - before.x)).toBeLessThan(pixelTolerance);
    expect.soft(Math.abs(pressed.y - before.y)).toBeLessThan(pixelTolerance);
    expect.soft(pressed.width).toBeCloseTo(before.width, 1);
    expect.soft(pressed.height).toBeCloseTo(before.height, 1);
    await expect(page.getByLabel('激活次数')).toHaveText('1');
  });
}

test('静态徽章按下时保持尺寸和坐标，独立徽章可由鼠标、回车与空格分别激活', async ({ page }) => {
  const still = page.getByTestId('static');
  await expect(still.getByRole('button')).toHaveCount(0);
  const sup = still.locator('.ex-badge__sup');
  const before = await geometry(sup);
  await page.mouse.move(before.x, before.y);
  await page.mouse.down();
  expect(await geometry(sup)).toEqual(before);
  await page.mouse.up();

  const button = page.getByRole('button', { name: '独立徽章' });
  const clicks = page.getByLabel('激活次数');
  await button.click();
  await expect(clicks).toHaveText('1');
  await button.press('Enter');
  await expect(clicks).toHaveText('2');
  await page.keyboard.down('Space');
  await expect(button).toBeFocused();
  await expect(button).toHaveCSS('outline-style', 'solid');
  await page.keyboard.up('Space');
  await expect(clicks).toHaveText('3');
});

test('从长文本徽章边缘按住时有可见描边，原处松开仍由按钮接收点击', async ({ page }) => {
  const button = page.getByRole('button', { name: '等待处理的通知' });
  const before = await geometry(button);
  const edge = { x: before.x - before.width / 2 + 1, y: before.y };
  const indicator = () =>
    button.evaluate(element => {
      const style = getComputedStyle(element, '::after');
      return (
        style.content !== 'none' &&
        style.borderTopStyle === 'solid' &&
        style.borderTopColor === getComputedStyle(element).color &&
        parseFloat(style.borderTopWidth) > 0
      );
    });
  expect(await indicator()).toBe(false);
  await page.mouse.move(edge.x, edge.y);
  await page.mouse.down();
  const pressed = await geometry(button);
  const stillHit = await button.evaluate(
    (element, { x, y }) => element.contains(document.elementFromPoint(x, y)),
    edge
  );
  const hasIndicator = await indicator();
  await page.mouse.up();
  expect.soft(pressed).toEqual(before);
  expect.soft(stillHit).toBe(true);
  expect.soft(hasIndicator).toBe(true);
  expect(await indicator()).toBe(false);
  await expect(page.getByLabel('激活次数')).toHaveText('1');
});

test('减少动态效果时按住徽章保持原有尺寸和偏移，仍可激活', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const button = page.getByRole('button', { name: 'top-right' });
  const before = await geometry(button);
  await page.mouse.move(before.x, before.y);
  await page.mouse.down();
  const pressed = await geometry(button);
  await page.mouse.up();
  expect(pressed).toEqual(before);
  await expect(page.getByLabel('激活次数')).toHaveText('1');
});

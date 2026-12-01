import Color from 'colorjs.io';
import { color } from 'echarts';
import { describe, expect, it } from 'vitest';
import type { Theme } from '../../../src/types/theme';
import { getChartTheme } from '../../../src/components/chart/utils';
import {
  resolveChartPalette,
  resolveChartTheme,
} from '../../../src/components/chart/chart-runtime';

// Machado 等人（2009，doi:10.1109/TVCG.2009.113）的完全色觉缺陷矩阵作用于线性 sRGB。
const simulations = {
  Protan: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  Deutan: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  Tritan: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};

function simulate(color: Color, matrix: number[][]) {
  const rgb = color.to('srgb-linear').coords;
  const projected = matrix.map(row => {
    const channel = row.reduce((sum, weight, index) => sum + weight * rgb[index]!, 0);
    return Math.max(0, Math.min(1, channel));
  });
  return new Color('srgb-linear', [projected[0], projected[1], projected[2]]);
}

function minimumDistance(colors: Color[]) {
  return Math.min(
    ...colors.flatMap((color, index) => colors.slice(index + 1).map(other => color.deltaEOK(other)))
  );
}

it('将光晕变量重置为初始值时，暗色系列恢复使用当前品牌色的半透明阴影', () => {
  const palette = resolveChartPalette(
    'neon-blue',
    document.createElement('div'),
    { '--ex-color-primary': '#aa0055', '--ex-glow-color': 'initial' },
    color.modifyAlpha
  );
  expect(new Color(palette.glow).to('srgb').coords).toEqual(new Color('#aa0055').coords);
  expect(new Color(palette.glow).alpha).toBe(0.3);
});

it('渲染时以样式表的实际计算值优先于 Provider，并辨识旧边框覆盖', () => {
  const host = document.createElement('div');
  const stylesheet = document.createElement('style');
  host.className = 'custom-chart-canvas';
  stylesheet.textContent = `
    .custom-chart-canvas {
      --ex-color-accent: #66ffff;
      --ex-color-border-subtle: #d9e0e8;
      --ex-color-border-secondary: #3344ff;
    }
  `;
  document.head.appendChild(stylesheet);
  document.body.appendChild(host);
  try {
    const theme = resolveChartTheme('light', host, { '--ex-color-accent': '#cc4488' });
    expect(theme).toHaveProperty('color.2', '#66ffff');
    expect(theme).toHaveProperty('valueAxis.axisLine.lineStyle.color', '#3344ff');
    host.style.setProperty('--ex-color-border-subtle', '#445566');
    expect(resolveChartTheme('light', host, {})).toHaveProperty(
      'valueAxis.axisLine.lineStyle.color',
      '#445566'
    );
  } finally {
    host.remove();
    stylesheet.remove();
  }
});

it('已加载主题的图表清空继承光晕后，使用本主题回退色', () => {
  const wrapper = document.createElement('div');
  const host = document.createElement('div');
  const stylesheet = document.createElement('style');
  stylesheet.textContent = '.reset-chart-glow { --ex-glow-color: initial; }';
  wrapper.className = 'reset-chart-glow';
  host.style.setProperty('--ex-color-bg-primary', '#ffffff');
  document.head.appendChild(stylesheet);
  wrapper.appendChild(host);
  document.body.appendChild(wrapper);
  try {
    const palette = resolveChartPalette('light', host, { '--ex-glow-color': 'red' });
    expect(palette.glow).toBe('rgba(16, 24, 40, 0.1)');
  } finally {
    wrapper.remove();
    stylesheet.remove();
  }
});

describe.each([
  { theme: 'neon-blue', background: '#0f1720', label: '#8fa3b8', axis: '#243447' },
  { theme: 'light', background: '#ffffff', label: '#3f4f63', axis: '#d9e0e8' },
] satisfies { theme: Theme; background: string; label: string; axis: string }[])(
  '$theme 图表默认色',
  ({ theme, background, label, axis }) => {
    const rendered = resolveChartTheme(theme, document.createElement('div'), {});
    const colors = (rendered.color as string[]).map(hex => new Color(hex));

    it('八个系列均能从绘图表面辨认，相近色在模拟下仍保持间距', () => {
      expect(colors).toHaveLength(8);
      for (const color of colors) {
        expect(color.contrastWCAG21(background)).toBeGreaterThanOrEqual(3);
      }
      // 项目回归下限取自核验后的色板，两两色差没有通用的 WCAG 阈值。
      expect(minimumDistance(colors)).toBeGreaterThanOrEqual(0.1);
      for (const [name, matrix] of Object.entries(simulations)) {
        expect(minimumDistance(colors.map(color => simulate(color, matrix))), name).toBeGreaterThan(
          0.035
        );
      }
    });

    it('独立主题工具与渲染器在未加载 CSS 时仍给出相同的坐标轴与系列色', () => {
      expect(getChartTheme(theme)).toMatchObject({
        color: rendered.color,
        categoryAxis: { axisLabel: { color: label }, splitLine: { lineStyle: { color: axis } } },
      });
      expect(rendered).toHaveProperty('categoryAxis.axisLine.lineStyle.color', axis);
    });
  }
);

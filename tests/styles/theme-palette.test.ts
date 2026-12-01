import { compileString } from 'sass-embedded';
import { describe, expect, it } from 'vitest';

const themes = ['neon-blue', 'light'] as const;
const semanticColors = ['primary', 'secondary', 'success', 'warning', 'danger', 'info'];
const alphaStops = ['05', '08', '10', '15', '20', '30', '40', '50', '60', '80'];

/** 分别编译主题，防止另一个主题的同名声明意外补全了缺失值。 */
function themeVariables(theme: (typeof themes)[number], highContrast = false) {
  const { css } = compileString(`@use 'src/styles/themes/${theme}';`, {
    loadPaths: [process.cwd()],
  });
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css);
  const variables = new Map<string, string>();
  // 按层叠顺序只读取当前媒体偏好下生效的主题声明。
  const collect = (rules: CSSRuleList) => {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSStyleRule && rule.selectorText.includes(`.ex-theme-${theme}`)) {
        for (const name of Array.from(rule.style)) {
          if (name.startsWith('--ex-')) {
            variables.set(name, rule.style.getPropertyValue(name).trim());
          }
        }
      } else if (
        highContrast &&
        rule instanceof CSSMediaRule &&
        rule.conditionText === '(prefers-contrast: more)'
      ) {
        collect(rule.cssRules);
      }
    }
  };
  collect(sheet.cssRules);
  const resolve = (name: string): string => {
    const value = variables.get(name);
    if (!value) throw new Error(`${theme} 缺少 ${name}`);
    return value.replace(/var\((--ex-[\w-]+)\)/g, (_, reference: string) => resolve(reference));
  };
  return { variables, resolve };
}

function luminance(value: string) {
  const channels = value.startsWith('#')
    ? value
        .slice(1)
        .match(/../g)!
        .map(channel => parseInt(channel, 16))
    : value.match(/[\d.]+/g)!.map(Number);
  const linear = channels.map(channel => {
    const srgb = channel / 255;
    return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  });
  return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
}

function contrast(first: string, second: string) {
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

describe.each(themes)('%s 主题色板', theme => {
  const { variables, resolve } = themeVariables(theme);
  const surfaces = ['primary', 'secondary', 'tertiary'].map(name =>
    resolve(`--ex-color-bg-${name}`)
  );

  it('实心与透明控件在三级表面和全部交互态下保持 AA 对比度', () => {
    for (const name of semanticColors) {
      for (const state of ['', '-hover', '-active']) {
        const color = resolve(`--ex-color-${name}${state}`);
        for (const background of [resolve('--ex-button-ink-on-bright'), ...surfaces]) {
          expect
            .soft(contrast(color, background), `${name}${state} / ${background}`)
            .toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });

  it('默认边界能辨识输入控件，同时保留低干扰容器分隔线', () => {
    const control = resolve('--ex-color-border-control');
    const subtle = resolve('--ex-color-border-subtle');
    // 表格行上的透明复选框也要能在悬停或选中行的底色上辨认。
    const rowStates = ['hover', 'active'].map(state => resolve(`--ex-color-bg-${state}`));
    for (const surface of [...surfaces, ...rowStates]) {
      expect(contrast(control, surface)).toBeGreaterThanOrEqual(3);
      expect(contrast(subtle, surface)).toBeLessThan(3);
    }
    expect(resolve('--ex-color-border-focus')).toBe(resolve('--ex-color-primary'));
    expect(resolve('--ex-color-border-hover')).toBe(resolve('--ex-color-primary-hover'));
  });

  it('高对比偏好下，主题边界随当前正文墨色增强控件和分隔线', () => {
    const preferred = themeVariables(theme, true);
    for (const kind of ['primary', 'secondary', 'control', 'subtle']) {
      expect(preferred.resolve(`--ex-color-border-${kind}`)).toBe(
        preferred.resolve('--ex-color-text-primary')
      );
    }
  });

  it('覆写本主题的通道后，完整透明色阶和默认实色同步取色', () => {
    for (const name of [...semanticColors.filter(color => color !== 'danger'), 'error']) {
      const token = `--ex-color-${name}`;
      // 信息色默认追随主色，包括品牌方仅覆写主色实色的已有用法。
      const channel = name === 'info' ? '--ex-color-primary-rgb' : `${token}-rgb`;
      const channels = variables.get(channel)!;
      try {
        variables.set(channel, '37, 51, 79');
        for (const stop of alphaStops) {
          expect(resolve(`${token}-alpha-${stop}`)).toBe(`rgba(37, 51, 79, ${Number(stop) / 100})`);
        }
        expect(resolve(token)).toBe('rgb(37, 51, 79)');
      } finally {
        variables.set(channel, channels);
      }
    }
  });
});

it('关键帧的每层霓虹投影在播放时继续跟随当前主题', () => {
  const { css } = compileString("@use 'src/styles/animations/keyframes';", {
    loadPaths: [process.cwd()],
  });
  for (const name of ['ex-glow', 'ex-neon-pulse', 'ex-cyber-glitch']) {
    const animation = css.split(`@keyframes ${name} {`)[1]?.split('@keyframes')[0] ?? '';
    const shadows = Array.from(animation.matchAll(/(?:text|box)-shadow:\s*([^;]+);/g));
    expect(shadows.length, name).toBeGreaterThan(0);
    for (const [, shadow] of shadows) {
      // 每层从水平/垂直偏移开始；颜色变量自身的逗号不产生新图层。
      for (const layer of shadow.split(/,\s*(?=-?\d)/)) {
        expect(layer, name).toContain('var(--ex-glow-color,');
      }
    }
  }
});

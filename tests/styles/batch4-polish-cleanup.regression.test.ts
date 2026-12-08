import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { compileString } from 'sass-embedded';
import { describe, expect, it } from 'vitest';
import type { ThemeVariables } from '../../src/types/theme';
import { getChartTheme } from '../../src/components/chart/utils';

const root = process.cwd();
const loadPaths = [root, join(root, 'node_modules')];
const compileScss = (source: string) => compileString(source, { loadPaths, style: 'expanded' }).css;

describe('Batch 4 (#262) 字体字重、TS 类型同步、动效性能、backdrop-filter 降级与 Sass 瘦身回归', () => {
  it('字体入口补全 Noto Sans SC 600 与 Orbitron 500/600，图表与轮播对齐打包字体栈', () => {
    const fontCss = compileScss("@use 'src/styles/font';");
    expect(fontCss).toContain('font-weight: 600;');
    expect(fontCss).toContain('noto-sans-sc-chinese-simplified-600-normal.woff2?no-inline');

    const fontEntry = readFileSync(join(root, 'src/style-font.ts'), 'utf8');
    expect(fontEntry).toContain('@fontsource/orbitron/latin-500.css');
    expect(fontEntry).toContain('@fontsource/orbitron/latin-600.css');

    const chartTheme = getChartTheme('neon-blue') as {
      textStyle?: { fontFamily?: string };
      title?: { textStyle?: { fontFamily?: string } };
    };
    expect(chartTheme.textStyle?.fontFamily).toContain('JetBrains Mono');
    expect(chartTheme.textStyle?.fontFamily).toContain('Noto Sans SC');
    expect(chartTheme.textStyle?.fontFamily).not.toContain('Inter');
    expect(chartTheme.title?.textStyle?.fontFamily).toContain('Orbitron');
    expect(chartTheme.title?.textStyle?.fontFamily).toContain('Noto Sans SC');

    const carouselCss = compileScss("@use 'src/components/carousel/ExCarousel';");
    expect(carouselCss).not.toContain('Arial');
    expect(carouselCss).toContain('font-family: var(--ex-font-secondary);');
  });

  it('ThemeVariables 与设计文档同步，暗色按压态保持明确色差', () => {
    // 编译期校验 ThemeVariables 涵盖 v3.0.4 与 Batch 1-3 新增的核心变量键
    const sampleKeys: Array<keyof ThemeVariables> = [
      '--ex-color-border-subtle',
      '--ex-color-border-control',
      '--ex-color-secondary-on-soft',
      '--ex-button-ink-on-bright',
      '--ex-glow-color',
      '--ex-color-primary-rgb',
      '--ex-color-secondary-rgb',
      '--ex-color-accent-alpha-30',
      '--ex-radius-rounded',
      '--ex-touch-target-min',
      '--ex-opacity-disabled',
    ];
    expect(sampleKeys).toHaveLength(11);

    const designDoc = readFileSync(join(root, 'docs/design/theme-design-guide.md'), 'utf8');
    expect(designDoc).toContain('--ex-color-text-secondary: #3f4f63;');
    expect(designDoc).toContain('--ex-color-text-tertiary: #5f6f84;');
    expect(designDoc).not.toContain('#5a6b7d');
    expect(designDoc).not.toContain('#64748b');

    const darkCss = compileScss("@use 'src/styles/themes/neon-blue';");
    expect(darkCss).toContain('--ex-color-secondary-active: #9275ff;');
    expect(darkCss).toContain('--ex-color-danger-active: #e85d4a;');
  });

  it('动效全部切换为 GPU 合成属性，移除常驻/无效 will-change，backdrop-filter 统一使用 @supports 降级', () => {
    const contentSfc = readFileSync(join(root, 'src/components/layout/ExContent.vue'), 'utf8');
    expect(contentSfc).toContain('transform: translateY(48px)');
    expect(contentSfc).not.toContain('background-position: 0 100%');
    expect(contentSfc).toContain('(forced-colors: active)');

    const skeletonCss = compileScss("@use 'src/components/skeleton/ExSkeleton';");
    expect(skeletonCss).toContain('transform: translateX(-100%)');
    expect(skeletonCss).not.toContain('left: -100%');
    expect(skeletonCss).not.toMatch(/@keyframes skeleton-pulse\s*\{[\s\S]*?box-shadow:/);

    const loadingBarCss = compileScss("@use 'src/components/loading-bar/ExLoadingBar';");
    expect(loadingBarCss).toContain('transform: translateX(-20px)');
    expect(loadingBarCss).not.toContain('background-position: 20px 0');

    const progressCss = compileScss("@use 'src/components/progress/ExProgress';");
    expect(progressCss).toContain('transform: translateX(-20px)');
    expect(progressCss).not.toContain('background-position: 20px 0');

    const typographyCss = compileScss("@use 'src/components/typography/ExTypography';");
    expect(typographyCss).not.toContain('will-change: background-position');

    const alertCss = compileScss("@use 'src/components/alert/ExAlert';");
    expect(alertCss).not.toContain('will-change: transform');

    const notificationCss = compileScss("@use 'src/components/notification/ExNotification';");
    expect(notificationCss).not.toContain('will-change: transform');

    for (const file of [
      'src/components/barcode/ExBarcode',
      'src/components/card/ExCard',
      'src/components/carousel/ExCarousel',
      'src/components/dialog/ExDialog',
      'src/components/drawer/ExDrawer',
      'src/components/file-preview/ExFilePreview',
      'src/components/loading/ExLoading',
      'src/components/panel/ExPanel',
      'src/components/select/ExSelect',
      'src/components/table/ExTable',
      'src/components/virtual-list/ExVirtualList',
    ]) {
      const css = compileScss(`@use '${file}';`);
      expect(css, file).toContain('@supports (backdrop-filter: blur(');
    }
  });

  it('二次全量复查补漏：消除双 :focus-visible、补齐原生焦点环/forced-colors/圆角与字号对齐', () => {
    const timelineCss = compileScss("@use 'src/components/timeline/ExTimelineItem';");
    expect(timelineCss).not.toContain(':focus-visible:focus-visible');
    expect(timelineCss).toContain('.ex-timeline-item__primary-action:focus-visible');

    const treeSelectCss = compileScss("@use 'src/components/tree-select/ExTreeSelect';");
    expect(treeSelectCss).toContain('outline: 2px solid var(--ex-color-border-focus);');
    expect(treeSelectCss).toContain('@media (prefers-reduced-motion: reduce)');
    expect(treeSelectCss).toContain('@media (forced-colors: active)');

    const timePickerCss = compileScss("@use 'src/components/time-picker/ExTimePicker';");
    expect(timePickerCss).toContain('outline: 2px solid var(--ex-color-border-focus);');
    expect(timePickerCss).toContain('@media (prefers-reduced-motion: reduce)');
    expect(timePickerCss).toContain('@media (forced-colors: active)');

    const colorPickerCss = compileScss("@use 'src/components/color-picker/ExColorPicker';");
    expect(colorPickerCss).not.toContain('border-radius: 6px;');
    expect(colorPickerCss).toContain('.ex-color-picker__input:focus-visible');

    const sliderCss = compileScss("@use 'src/components/slider/ExSlider';");
    expect(sliderCss).toContain('.ex-slider__input:focus-visible');

    const calendarCss = compileScss("@use 'src/components/calendar/ExCalendar';");
    expect(calendarCss).not.toContain('border-radius: 2px;');

    const tabsCss = compileScss("@use 'src/components/tabs/ExTabs';");
    expect(tabsCss).not.toContain('border-radius: 2px;');

    const treeNodeSfc = readFileSync(join(root, 'src/components/tree/ExTreeNode.vue'), 'utf8');
    expect(treeNodeSfc).toContain('@media (forced-colors: active)');
  });

  it('死样式文件已删除，废弃 Sass 语法、非标准 prefers-reduced-data 与冗余变量已清理', () => {
    expect(existsSync(join(root, 'src/components/table/table.scss'))).toBe(false);
    expect(existsSync(join(root, 'src/components/tabs/ExTabPane.scss'))).toBe(false);
    expect(existsSync(join(root, 'src/components/affix/ExAffix.scss'))).toBe(false);

    const spaceVue = readFileSync(join(root, 'src/components/space/ExSpace.vue'), 'utf8');
    expect(spaceVue).toContain('src="./ExSpace.scss"');

    const functionsSrc = readFileSync(join(root, 'src/styles/_functions.scss'), 'utf8');
    expect(functionsSrc).not.toMatch(/\b(type-of|map-merge|lighten|darken|mix)\(/);

    const perfSrc = readFileSync(join(root, 'src/styles/_performance.scss'), 'utf8');
    expect(perfSrc).not.toContain('prefers-reduced-data');

    const varsCss = compileScss("@use 'src/styles/variables';");
    expect(varsCss).not.toContain('--ex-color-purple-dark:');
    expect(varsCss).not.toContain('--ex-color-neon-blue-50:');

    const utilitiesTypographyCss = compileScss("@use 'src/styles/utilities/typography';");
    expect(utilitiesTypographyCss).not.toContain('@keyframes ex-gradient-shift');
    expect(utilitiesTypographyCss).not.toContain('.text-primary {');

    const virtualListCss = compileScss("@use 'src/components/virtual-list/ExVirtualList';");
    expect(virtualListCss).not.toContain('.ex-virtual-list--empty');
    expect(virtualListCss).not.toContain('.ex-virtual-list--loading');
  });
});

import { join } from 'node:path';
import { compileString } from 'sass-embedded';
import { compileStyle } from '@vue/compiler-sfc';
import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { createProviderEffectStyles } from '../../src/components/config-provider/effect-styles';
import ExStep from '../../src/components/steps/ExStep.vue';

const root = process.cwd();
const loadPaths = [root, join(root, 'node_modules')];
const compileScss = (source: string) => compileString(source, { loadPaths, style: 'expanded' }).css;

describe('Batch 2 (#260) 全局焦点环、浅色模式完整适配与 forced-colors 回归', () => {
  it('focus-ring 与关键表单/媒体控件采用原生 outline 焦点环且不被 box-shadow 替代', () => {
    const mixinProbe = compileScss(
      "@use 'src/styles/mixins' as *; .probe { @include focus-ring(); }"
    );
    expect(mixinProbe).toContain('outline: 2px solid var(--ex-color-border-focus);');
    expect(mixinProbe).toContain('outline-offset: 2px;');
    expect(mixinProbe).not.toContain('outline: none;');

    for (const file of [
      'src/components/datetime-picker/ExDateTimePicker',
      'src/components/select/ExSelect',
      'src/components/slider/ExSlider',
      'src/components/number-input/ExNumberInput',
      'src/components/verification-code/ExVerificationCode',
      'src/components/file-upload/ExFileUpload',
      'src/components/image-crop/ExImageCrop',
      'src/components/color-picker/ExColorPicker',
      'src/components/file-preview/ExFilePreview',
    ]) {
      const css = compileScss(`@use '${file}';`);
      expect(css, file).toContain('outline: 2px solid var(--ex-color-border-focus);');
    }

    const imageCss = compileScss("@use 'src/components/image/ExImage';");
    expect(imageCss).toContain('outline: 3px solid var(--ex-color-border-focus);');
  });

  it('ConfigProvider effect-styles 覆盖伪元素霓虹与动效，ExLoading 迁移至统一 effect-boundary', () => {
    const css = createProviderEffectStyles('p1', false, false);
    expect(css).toContain('::before');
    expect(css).toContain('::after');
    expect(css).toContain('.ex-typography--glitch');

    const loadingCss = compileScss("@use 'src/components/loading/ExLoading';");
    expect(loadingCss).toMatch(/\.ex-loading--no-animation[\s\S]*?animation:\s*none;/);
    expect(loadingCss).toMatch(/\.ex-loading--no-neon[\s\S]*?box-shadow:\s*none;/);
    expect(loadingCss).toContain('background: rgba(var(--ex-color-bg-primary-rgb), 0.84);');
  });

  it('浅色主题双选择器、深色遮罩与低对比度交互态全部修正', () => {
    for (const file of [
      'src/components/drawer/ExDrawer',
      'src/components/modal/ExModal',
      'src/components/popover/ExPopover',
      'src/components/select/ExSelect',
      'src/components/table/ExTable',
      'src/components/typography/ExTypography',
    ]) {
      const css = compileScss(`@use '${file}';`);
      const scoped = compileStyle({
        source: css,
        filename: `${file}.scss`,
        id: 'data-v-batch2',
        scoped: true,
      });
      expect(scoped.errors, file).toEqual([]);
      expect(scoped.code, file).toContain('.ex-theme-light');
      // 严禁被 :global(...) 截断成直接作用于 .ex-theme-light 根元素的裸规则
      expect(scoped.code, file).not.toMatch(/(?:^|,)\s*\.ex-theme-light\s*\{/m);
    }
    for (const file of ['src/styles/variables', 'src/styles/base']) {
      const css = compileScss(`@use '${file}';`);
      expect(css, file).toContain('.ex-theme-light');
    }

    const lightCss = compileScss("@use 'src/styles/themes/light';");
    expect(lightCss).toContain('--ex-color-cyber-cyan-rgb: 40, 111, 133;');

    const watermarkCss = compileScss("@use 'src/components/watermark/ExWatermark';");
    expect(watermarkCss).toContain('transition: none;');

    const loadingBarCss = compileScss("@use 'src/components/loading-bar/ExLoadingBar';");
    expect(loadingBarCss).toContain('var(--ex-color-danger-hover)');
    expect(loadingBarCss).not.toContain('var(--ex-color-error-light)');

    const paginationCss = compileScss("@use 'src/components/pagination/ExPagination';");
    expect(paginationCss).toContain('color: var(--ex-button-ink-on-bright);');
    expect(paginationCss).not.toContain('var(--ex-color-neon-blue-600)');

    const timePickerCss = compileScss("@use 'src/components/time-picker/ExTimePicker';");
    expect(timePickerCss).toContain('color: var(--ex-color-primary-hover);');

    const lightStep = mount(ExStep, { props: { title: '亮色', iconColor: '#00ff88' } });
    expect(lightStep.get('.ex-step__icon').attributes('style')).toContain('rgb(10, 15, 22)');
    const darkStep = mount(ExStep, { props: { title: '暗色', iconColor: '#123456' } });
    expect(darkStep.get('.ex-step__icon').attributes('style')).toContain('rgb(255, 255, 255)');
  });

  it('Tag / TagInput 拆分 prefers-contrast 与 forced-colors，核心自定义绘制组件补齐 forced-colors', () => {
    const tagCss = compileScss("@use 'src/components/tag/ExTag';");
    const tagInputCss = compileScss("@use 'src/components/tag/ExTagInput';");
    expect(tagCss).not.toContain('@media (prefers-contrast: more), (forced-colors: active)');
    expect(tagInputCss).not.toContain('@media (prefers-contrast: more), (forced-colors: active)');

    const checkboxCss = compileScss("@use 'src/components/checkbox/ExCheckbox';");
    expect(checkboxCss).toContain('color: HighlightText;');

    for (const file of [
      'src/components/radio/ExRadio',
      'src/components/switch/ExSwitch',
      'src/components/slider/ExSlider',
      'src/components/color-picker/ExColorPicker',
      'src/components/heatmap/ExHeatmap',
      'src/components/progress/ExProgress',
      'src/components/file-download/ExFileDownload',
      'src/components/divider/ExDivider',
      'src/components/icon/ExIcon',
      'src/components/table/ExTable',
      'src/components/tabs/ExTabs',
      'src/components/steps/ExStep',
      'src/components/loading/ExLoading',
      'src/components/anchor/ExAnchor',
      'src/components/badge/ExBadge',
      'src/components/dropdown/ExDropdown',
      'src/components/dropdown/ExDropdownItem',
      'src/components/popover/ExPopover',
      'src/components/tooltip/ExTooltip',
      'src/components/tree/ExTree',
      'src/components/code/ExCode',
    ]) {
      const css = compileScss(`@use '${file}';`);
      expect(css, file).toContain('@media (forced-colors: active)');
    }
  });
});

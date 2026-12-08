import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { compileString } from 'sass-embedded';
import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import ExBackTop from '../../src/components/back-top/ExBackTop.vue';
import ExBarcode from '../../src/components/barcode/ExBarcode.vue';
import ExQRCode from '../../src/components/qrcode/ExQRCode.vue';
import ExSwitch from '../../src/components/switch/ExSwitch.vue';
import {
  createZIndexCssVariables,
  resolveZIndexLayer,
} from '../../src/components/config-provider/z-index';

const root = process.cwd();
const loadPaths = [root, join(root, 'node_modules')];
const compileScss = (source: string) => compileString(source, { loadPaths, style: 'expanded' }).css;

describe('Batch 3 (#261) 圆角 Token 体系、变量契约、响应式触控、浮层 Z-Index 与表单布局回归', () => {
  it('圆角 Token 与变量契约：新增 --ex-radius-rounded、补齐断点默认值与对齐孤立变量', () => {
    const varsCss = compileScss("@use 'src/styles/variables';");
    expect(varsCss).toContain('--ex-radius-rounded: 8px;');
    expect(varsCss).toContain('--ex-spacing-container:');
    expect(varsCss).toContain('--ex-size-button-height:');
    expect(varsCss).toContain('--ex-touch-target-min: 44px;');
    expect(varsCss).toContain('--ex-opacity-disabled: 0.5;');
    expect(varsCss).toContain('--ex-divider-horizontal-margin:');
    expect(varsCss).toContain('--ex-divider-vertical-margin:');
    expect(varsCss).not.toContain('--ex-divider-margin:');
    expect(varsCss).not.toContain('--ex-nav-height:');

    const darkCss = compileScss("@use 'src/styles/themes/neon-blue';");
    const lightCss = compileScss("@use 'src/styles/themes/light';");
    expect(darkCss).toContain('--ex-color-accent-alpha-30:');
    expect(lightCss).toContain('--ex-color-accent-alpha-30:');

    const skeletonCss = compileScss("@use 'src/components/skeleton/ExSkeleton';");
    expect(skeletonCss).toContain('var(--ex-radius-rounded, 8px)');

    const backTopSfc = readFileSync(join(root, 'src/components/back-top/ExBackTop.vue'), 'utf8');
    expect(backTopSfc).toContain('var(--ex-radius-rounded, 8px)');

    const dividerCss = compileScss("@use 'src/components/divider/ExDivider';");
    expect(dividerCss).toContain('var(--ex-divider-horizontal-margin');
    expect(dividerCss).toContain('var(--ex-divider-vertical-margin');

    const tooltipCss = compileScss("@use 'src/components/tooltip/ExTooltip';");
    expect(tooltipCss).toContain('var(--ex-tooltip-max-width');
    expect(tooltipCss).toContain('var(--ex-tooltip-padding-x');

    const avatarGroupCss = compileScss("@use 'src/components/avatar/ExAvatarGroup';");
    expect(avatarGroupCss).toContain('var(--ex-avatar-overlap');

    const tableCss = compileScss("@use 'src/components/table/ExTable';");
    expect(tableCss).toContain('var(--ex-table-header-height');

    const barcode = mount(ExBarcode, { props: { value: '123456' } });
    expect((barcode.element as HTMLElement).style.borderRadius).toBe('');

    const qrcode = mount(ExQRCode, { props: { value: 'https://example.com' } });
    expect((qrcode.element as HTMLElement).style.borderRadius).toBe('');
  });

  it('表单与数据组件关键布局 Bug 全部修复', async () => {
    const checkboxCss = compileScss("@use 'src/components/checkbox/ExCheckbox';");
    const radioCss = compileScss("@use 'src/components/radio/ExRadio';");
    expect(checkboxCss).toMatch(/\.ex-checkbox\s*\{[\s\S]*?flex-direction:\s*column;/);
    expect(radioCss).toMatch(/\.ex-radio\s*\{[\s\S]*?flex-direction:\s*column;/);

    const switchWrapper = mount(ExSwitch, {
      props: { modelValue: true, activeColor: '#10b981' },
    });
    const switchCore = switchWrapper.get('.ex-switch__core').element as HTMLElement;
    expect(switchCore.style.backgroundColor).toBe('rgb(16, 185, 129)');
    expect(switchCore.style.backgroundImage).toBe('none');

    const switchCss = compileScss("@use 'src/components/switch/ExSwitch';");
    expect(switchCss).toContain('border-radius: var(--ex-radius-full);');
    expect(switchCss).toContain('box-sizing: border-box;');

    const rateCss = compileScss("@use 'src/components/rate/ExRate';");
    expect(rateCss).toContain('filter: drop-shadow(');

    const timelineCss = compileScss("@use 'src/components/timeline/ExTimelineItem';");
    expect(timelineCss).toContain('linear-gradient(to right, var(--ex-color-neon-blue-500)');
    expect(timelineCss).toContain('linear-gradient(to bottom, var(--ex-color-neon-blue-500)');

    const popconfirmCss = compileScss("@use 'src/components/popconfirm/ExPopconfirm';");
    expect(popconfirmCss).toContain('.ex-popconfirm--error');

    const barcodeCss = compileScss("@use 'src/components/barcode/ExBarcode';");
    expect(barcodeCss).toMatch(/\.ex-barcode--gaming\s*\{[\s\S]*?isolation:\s*isolate;/);

    const backTop = mount(ExBackTop, { props: { shape: 'rounded', visibilityHeight: 0 } });
    (backTop.vm as unknown as { show: () => void }).show();
    await backTop.vm.$nextTick();
    expect(document.body.querySelector('.ex-back-top--rounded')).not.toBeNull();
    backTop.unmount();
  });

  it('浮层 Z-Index 契约与 Teleported 组件字体栈统一', () => {
    const zVars = createZIndexCssVariables(1000);
    expect(zVars['--ex-z-skipLink']).toBe('1070');
    expect(resolveZIndexLayer(1000, 'skipLink')).toBe(1070);
    expect(resolveZIndexLayer(1000, 'toast')).toBe(1080);
    expect(resolveZIndexLayer(1000, 'loading')).toBe(1100);

    const dropdownCss = compileScss("@use 'src/components/dropdown/ExDropdown';");
    expect(dropdownCss).toContain('var(--ex-z-dropdown, 1000)');

    const messageCss = compileScss("@use 'src/components/message/ExMessage';");
    expect(messageCss).toContain('var(--ex-z-toast, 1080)');
    expect(messageCss).toContain('font-family: var(--ex-font-secondary);');
    expect(messageCss).toContain('overflow: visible;');

    const notificationCss = compileScss("@use 'src/components/notification/ExNotification';");
    expect(notificationCss).toContain('var(--ex-z-toast, 1080)');
    expect(notificationCss).toContain('font-family: var(--ex-font-secondary);');

    for (const file of [
      'src/components/dialog/ExDialog',
      'src/components/drawer/ExDrawer',
      'src/components/modal/ExModal',
      'src/components/loading/ExLoading',
    ]) {
      const css = compileScss(`@use '${file}';`);
      expect(css, file).toContain('font-family: var(--ex-font-secondary);');
    }

    const loadingCss = compileScss("@use 'src/components/loading/ExLoading';");
    expect(loadingCss).toContain('var(--ex-z-loading, 1100)');

    const loadingBarCss = compileScss("@use 'src/components/loading-bar/ExLoadingBar';");
    expect(loadingBarCss).toContain('overflow: visible;');
  });

  it('触屏悬停隔离 (@media (hover: hover)) 与粗指针触控热区 (@media (pointer: coarse)) 生效', () => {
    for (const file of [
      'src/components/alert/ExAlert',
      'src/components/card/ExCard',
      'src/components/calendar/ExCalendar',
      'src/components/cascader/ExCascader',
      'src/components/datetime-picker/ExDateTimePicker',
      'src/components/dialog/ExDialog',
      'src/components/drawer/ExDrawer',
      'src/components/file-list/ExFileList',
      'src/components/file-upload/ExFileUpload',
      'src/components/pagination/ExPagination',
      'src/components/select/ExSelect',
      'src/components/slider/ExSlider',
      'src/components/table/ExTable',
      'src/components/tabs/ExTabs',
      'src/components/time-picker/ExTimePicker',
      'src/components/virtual-list/ExVirtualList',
    ]) {
      const css = compileScss(`@use '${file}';`);
      expect(css, file).toContain('@media (hover: hover)');
    }

    for (const file of [
      'src/components/code/ExCode',
      'src/components/datetime-picker/ExDateTimePicker',
      'src/components/file-list/ExFileList',
      'src/components/file-upload/ExFileUpload',
      'src/components/file-preview/ExFilePreview',
      'src/components/image-crop/ExImageCrop',
      'src/components/rate/ExRate',
      'src/components/slider/ExSlider',
      'src/components/time-picker/ExTimePicker',
      'src/components/color-picker/ExColorPicker',
      'src/components/dialog/ExDialog',
      'src/components/drawer/ExDrawer',
      'src/components/modal/ExModal',
    ]) {
      const css = compileScss(`@use '${file}';`);
      expect(css, file).toContain('@media (pointer: coarse)');
    }
  });
});

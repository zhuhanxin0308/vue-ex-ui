import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { compileString } from 'sass-embedded';
import { compileStyle, parse } from '@vue/compiler-sfc';
import { afterEach, describe, expect, it } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import ExCollapse from '../../src/components/collapse/ExCollapse.vue';
import ExCollapseItem from '../../src/components/collapse/ExCollapseItem.vue';
import ExFormItem from '../../src/components/form/ExFormItem.vue';
import ExProgress from '../../src/components/progress/ExProgress.vue';
import ExTree from '../../src/components/tree/ExTree.vue';

enableAutoUnmount(afterEach);

const root = process.cwd();
const loadPaths = [root, join(root, 'node_modules')];
const styleElements: HTMLStyleElement[] = [];

afterEach(() => {
  styleElements.splice(0).forEach(el => el.remove());
  document.body.innerHTML = '';
});

const compileScss = (source: string) => compileString(source, { loadPaths, style: 'expanded' }).css;

const installScopedComponentStyle = (relativePath: string, scopeId: string) => {
  const fileUrl = pathToFileURL(resolve('src/components', relativePath));
  const raw = readFileSync(fileUrl, 'utf8');
  const scss = relativePath.endsWith('.vue') ? parse(raw).descriptor.styles[0]!.content : raw;
  const css = compileString(scss, { url: fileUrl, loadPaths }).css;
  const compiled = compileStyle({ source: css, filename: relativePath, id: scopeId, scoped: true });
  expect(compiled.errors).toEqual([]);
  const style = document.createElement('style');
  style.textContent = compiled.code;
  document.head.appendChild(style);
  styleElements.push(style);
  return style;
};

describe('Batch 1 (#259) 样式架构隔离与 P0 硬伤回归', () => {
  it('.ex-app 基础样式采用零特异度 :where() 并排除 ex-* 组件，同时修复表头墨色与负变量语法', () => {
    const baseCss = compileScss("@use 'src/styles/base';");
    const typographyUtilCss = compileScss("@use 'src/styles/utilities/typography';");

    expect(baseCss).toContain(':where(.ex-app)');
    expect(baseCss).toContain('table:not([class^=ex-], [class*=" ex-"])');
    expect(baseCss).toContain('color: var(--ex-button-ink-on-bright);');
    expect(baseCss).toContain('left: calc(-1 * var(--ex-spacing-4));');
    expect(baseCss).not.toContain('left: -var(--ex-spacing-4)');
    expect(baseCss).toContain('color: var(--ex-color-primary);');
    expect(baseCss).toContain('color: var(--ex-color-primary-hover);');
    expect(typographyUtilCss).toContain('color: var(--ex-color-text-primary) !important;');
    expect(typographyUtilCss).not.toContain('color: #e6f0ff !important;');
  });

  it('Tooltip 与 Popover 箭头四个方向仅隐藏内侧边并修复浅色 Tooltip 暗底可读性', () => {
    const tooltipCss = compileScss("@use 'src/components/tooltip/ExTooltip';");
    const popoverCss = compileScss("@use 'src/components/popover/ExPopover';");

    expect(tooltipCss).toContain('color: var(--ex-tooltip-light-color, #1a2332);');
    expect(tooltipCss).toContain('background: var(--ex-tooltip-dark-bg, #0f1720);');

    for (const [css, prefix] of [
      [tooltipCss, 'ex-tooltip'],
      [popoverCss, 'ex-popover'],
    ] as const) {
      expect(css).toMatch(
        new RegExp(
          `\\.${prefix}__popper--top\\s+\\.${prefix}__arrow[\\s\\S]*?border-top:\\s*none;[\\s\\S]*?border-left:\\s*none;`
        )
      );
      expect(css).toMatch(
        new RegExp(
          `\\.${prefix}__popper--bottom\\s+\\.${prefix}__arrow[\\s\\S]*?border-bottom:\\s*none;[\\s\\S]*?border-right:\\s*none;`
        )
      );
      expect(css).toMatch(
        new RegExp(
          `\\.${prefix}__popper--left\\s+\\.${prefix}__arrow[\\s\\S]*?border-bottom:\\s*none;[\\s\\S]*?border-left:\\s*none;`
        )
      );
      expect(css).toMatch(
        new RegExp(
          `\\.${prefix}__popper--right\\s+\\.${prefix}__arrow[\\s\\S]*?border-top:\\s*none;[\\s\\S]*?border-right:\\s*none;`
        )
      );
    }
  });

  it('Notification 与 TimelineItem 彩色卡片保留不透明底色层，避免 95% 透底', () => {
    const notificationCss = compileScss("@use 'src/components/notification/ExNotification';");
    const timelineItemCss = compileScss("@use 'src/components/timeline/ExTimelineItem';");

    for (const type of ['info', 'success', 'warning', 'error']) {
      expect(notificationCss).toMatch(
        new RegExp(
          `\\.ex-notification--${type}\\s*\\{[\\s\\S]*?background-color:\\s*var\\(--ex-color-bg-surface\\);[\\s\\S]*?background-image:\\s*linear-gradient\\(`
        )
      );
    }

    for (const type of ['primary', 'success', 'warning', 'danger', 'info']) {
      expect(timelineItemCss).toMatch(
        new RegExp(
          `\\.ex-timeline-item--${type}\\s+\\.ex-timeline-item__card\\s*\\{[\\s\\S]*?background-color:\\s*var\\(--ex-color-bg-secondary\\);[\\s\\S]*?background-image:\\s*linear-gradient\\(`
        )
      );
    }
  });

  it('Code 的 dark/light 主题局部锁定完整语义与语法高亮变量以防跨主题不可读', () => {
    const codeCss = compileScss("@use 'src/components/code/ExCode';");

    expect(codeCss).toMatch(
      /\.ex-code--theme-dark\s*\{[\s\S]*?--ex-color-text-primary:\s*var\(--ex-code-dark-text\);[\s\S]*?--ex-color-neon-blue-500:\s*#4ec1f0;/
    );
    expect(codeCss).toMatch(
      /\.ex-code--theme-light\s*\{[\s\S]*?--ex-color-text-primary:\s*var\(--ex-code-light-text\);[\s\S]*?--ex-color-neon-blue-500:\s*#0550ae;/
    );
  });

  it('Scoped 组件通过 :deep() 正确命中嵌套树节点、折叠子项与插槽原生表单控件', () => {
    const treeStyle = installScopedComponentStyle(
      'tree/ExTree.scss',
      (ExTree as unknown as { __scopeId: string }).__scopeId
    );
    const treeWrapper = mount(ExTree, {
      props: {
        showLine: true,
        defaultExpandAll: true,
        data: [
          {
            key: 'root',
            label: '根节点',
            children: [
              {
                key: 'child',
                label: '一级子节点',
                children: [{ key: 'grandchild', label: '二级子节点' }],
              },
            ],
          },
        ],
      },
      attachTo: document.body,
    });
    const nestedExpandedNode = treeWrapper.findAll('.ex-tree-node--expanded')[1]!.element;
    const matchesGuideLine = Array.from(treeStyle.sheet!.cssRules).some(
      rule =>
        rule instanceof CSSStyleRule &&
        rule.selectorText.includes('.ex-tree-node--expanded::before') &&
        nestedExpandedNode.matches(rule.selectorText.replace('::before', ''))
    );
    expect(matchesGuideLine).toBe(true);

    const collapseStyle = installScopedComponentStyle(
      'collapse/ExCollapse.scss',
      (ExCollapse as unknown as { __scopeId: string }).__scopeId
    );
    const collapseWrapper = mount(
      defineComponent({
        __scopeId: 'data-v-consumer',
        render: () =>
          h(ExCollapse, { bordered: false }, () =>
            h(ExCollapseItem, { name: '1', title: '标题' }, () => '内容')
          ),
      }),
      { attachTo: document.body }
    );
    const collapseItemEl = collapseWrapper.get('.ex-collapse-item').element;
    const matchesBorderless = Array.from(collapseStyle.sheet!.cssRules).some(
      rule =>
        rule instanceof CSSStyleRule &&
        rule.selectorText.includes('.ex-collapse--borderless') &&
        collapseItemEl.matches(rule.selectorText)
    );
    expect(matchesBorderless).toBe(true);

    const formItemStyle = installScopedComponentStyle(
      'form/ExFormItem.scss',
      (ExFormItem as unknown as { __scopeId: string }).__scopeId
    );
    const formItemWrapper = mount(
      defineComponent({
        __scopeId: 'data-v-consumer',
        render: () =>
          h(ExFormItem, { label: '原生字段', validateStatus: 'error' }, () =>
            h('input', { type: 'text', class: 'native-input' })
          ),
      }),
      { attachTo: document.body }
    );
    const nativeInput = formItemWrapper.get('.native-input').element;
    const matchesNativeError = Array.from(formItemStyle.sheet!.cssRules).some(
      rule =>
        rule instanceof CSSStyleRule &&
        rule.style.borderColor.includes('--ex-color-error') &&
        nativeInput.matches(rule.selectorText)
    );
    expect(matchesNativeError).toBe(true);
  });

  it('Progress 内置文字移出裁切条并在低百分比保持完整可见，波浪文字具备高对比护底', () => {
    const low = mount(ExProgress, { props: { percentage: 5, textInside: true } });
    expect(low.find('.ex-progress__bar .ex-progress__text-inside').exists()).toBe(false);
    const lowLabel = low.get('.ex-progress__track > .ex-progress__text-inside');
    expect(lowLabel.classes()).toContain('ex-progress__text-inside--low');
    expect(lowLabel.text()).toBe('5%');

    const high = mount(ExProgress, { props: { percentage: 65, textInside: true } });
    const highLabel = high.get('.ex-progress__track > .ex-progress__text-inside');
    expect(highLabel.classes()).not.toContain('ex-progress__text-inside--low');
    expect(highLabel.attributes('style')).toContain('width: 65%');

    const progressCss = compileScss("@use 'src/components/progress/ExProgress';");
    expect(progressCss).toContain('rgba(var(--ex-color-bg-primary-rgb), 0.86)');
  });

  it('Skeleton 高对比度、Pagination/VirtualList 原生焦点与 Input neon 聚焦指示生效', () => {
    const skeletonCss = compileScss("@use 'src/components/skeleton/ExSkeleton';");
    const paginationCss = compileScss("@use 'src/components/pagination/ExPagination';");
    const virtualListCss = compileScss("@use 'src/components/virtual-list/ExVirtualList';");
    const inputCss = compileScss("@use 'src/components/input/ExInput';");

    expect(skeletonCss).not.toContain('background: var(--ex-color-white-alpha-10)');
    expect(skeletonCss).toContain('border-color: var(--ex-color-border-control);');

    expect(paginationCss).toContain('outline: 2px solid var(--ex-color-border-focus);');
    expect(virtualListCss).toContain('outline: 2px solid var(--ex-color-border-focus);');
    expect(virtualListCss).toContain('@media (forced-colors: active)');

    expect(inputCss).toContain('--ex-input-border-width: 2px;');
    expect(inputCss).toContain(
      '.ex-input--focused:not(.ex-input--with-prepend):not(.ex-input--with-append) .ex-input__wrapper'
    );
  });
});

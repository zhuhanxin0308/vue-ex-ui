import { resolve } from 'node:path';
import { afterEach, beforeAll, afterAll, describe, expect, it } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { compile } from 'sass-embedded';
import postcss from 'postcss';
import ExAlert from '../../src/components/alert/ExAlert.vue';
import ExBadge from '../../src/components/badge/ExBadge.vue';
import ExCard from '../../src/components/card/ExCard.vue';

enableAutoUnmount(afterEach);
const styles = document.createElement('style');

/** jsdom 不评估 @media 块内的层叠样式，测试桌面悬停契约时展开 @media (hover: hover)。 */
function unwrapDesktopHoverMedia(css: string): string {
  const root = postcss.parse(css);
  root.walkAtRules('media', atRule => {
    if (atRule.params.replace(/\s+/g, '') === '(hover:hover)') {
      atRule.replaceWith(atRule.nodes ?? []);
    }
  });
  return root.toString();
}

beforeAll(() => {
  // 在实际组件节点上读取层叠后的语义变量，悬停由 jsdom 的指针状态触发。
  styles.textContent = ['alert/ExAlert', 'badge/ExBadge', 'card/ExCard']
    .map(file => unwrapDesktopHoverMedia(compile(resolve(`src/components/${file}.scss`)).css))
    .join('\n');
  document.head.appendChild(styles);
});

afterAll(() => styles.remove());

describe('反馈与交互组件语义色', () => {
  it.each(['outlined', 'standard', 'filled'] as const)(
    '错误提示的 %s 边框和斜角沿用错误色',
    variant => {
      const wrapper = mount(ExAlert, {
        props: { type: 'error', variant },
        attachTo: document.body,
      });
      const alert = wrapper.get('.ex-alert').element;
      expect(getComputedStyle(alert).getPropertyValue('--ex-alert-border-color')).toBe(
        'var(--ex-color-error)'
      );
    }
  );

  it('次要徽章的静止与悬停渐变都跟随次要色', () => {
    const wrapper = mount(ExBadge, {
      props: { type: 'secondary', count: 2 },
      attachTo: document.body,
    });
    const style = getComputedStyle(wrapper.get('.ex-badge__sup').element);
    for (const stop of ['start', 'end']) {
      expect(style.getPropertyValue(`--ex-badge-${stop}`)).toBe('var(--ex-color-secondary)');
      expect(style.getPropertyValue(`--ex-badge-hover-${stop}`)).toBe(
        'var(--ex-color-secondary-hover)'
      );
    }
  });

  it.each(['primary', 'success', 'warning', 'danger', 'info'] as const)(
    '%s 卡片的悬停边框与静止语义一致',
    async type => {
      const wrapper = mount(ExCard, { props: { type, hoverable: true }, attachTo: document.body });
      await wrapper.trigger('mouseover');
      expect(getComputedStyle(wrapper.element).getPropertyValue('--ex-card-border-color')).toBe(
        `var(--ex-color-${type}-hover)`
      );
    }
  );
});

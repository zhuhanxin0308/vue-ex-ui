import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import ExMenu from '../../../src/components/menu/ExMenu.vue';
import ExMenuItem from '../../../src/components/menu/ExMenuItem.vue';
import ExSubMenu from '../../../src/components/menu/ExSubMenu.vue';

const wrappers: VueWrapper[] = [];

const track = (wrapper: VueWrapper): VueWrapper => {
  wrappers.push(wrapper);
  return wrapper;
};

const submenuSlot = () => h(ExMenuItem, { itemKey: 'child' }, () => '子项');

describe('ExSubMenu', () => {
  it('水平一级按钮由键盘单次切换，嵌套分组在弹层中垂直展开', async () => {
    const wrapper = track(
      mount(ExMenu, {
        attachTo: document.body,
        props: { mode: 'horizontal' },
        slots: {
          default: () =>
            h(ExSubMenu, { itemKey: 'top', title: '一级' }, () =>
              h(ExSubMenu, { itemKey: 'inner', title: '二级' }, { default: submenuSlot })
            ),
        },
      })
    );
    const button = wrapper.get('[data-menu-key="top"]');
    await button.trigger('keydown', { key: 'Enter' });
    expect(button.attributes('aria-expanded')).toBe('true');
    const nested = document.querySelector('[data-menu-key="inner"]')!;
    expect(nested.closest('.ex-submenu')?.classList.contains('ex-submenu--horizontal')).toBe(false);
    await button.trigger('keydown', { key: ' ' });
    expect(button.attributes('aria-expanded')).toBe('false');
  });

  it('父级动态增删具名图标插槽立即更新图标容器', async () => {
    const show = ref(false);
    const wrapper = track(
      mount({
        render: () =>
          h(
            ExSubMenu,
            { itemKey: 'group', title: '分组' },
            show.value ? { icon: () => h('i', '图') } : {}
          ),
      })
    );
    expect(wrapper.find('.ex-submenu__icon').exists()).toBe(false);
    show.value = true;
    await nextTick();
    expect(wrapper.get('.ex-submenu__icon').text()).toBe('图');
    show.value = false;
    await nextTick();
    expect(wrapper.find('.ex-submenu__icon').exists()).toBe(false);
  });

  afterEach(() => {
    wrappers.splice(0).forEach(wrapper => wrapper.unmount());
    document.body.innerHTML = '';
  });

  it('独立使用时渲染按钮、菜单与稳定关联关系', () => {
    const wrapper = track(
      mount(ExSubMenu, {
        props: { itemKey: 'group', title: '分组' },
        slots: { default: submenuSlot },
      })
    );
    const title = wrapper.get('.ex-submenu__title');
    const list = wrapper.get('.ex-submenu__list');

    expect(wrapper.attributes('role')).toBe('none');
    expect(title.element.tagName).toBe('BUTTON');
    expect(title.attributes('role')).toBe('menuitem');
    expect(title.attributes('aria-haspopup')).toBe('menu');
    expect(title.attributes('aria-controls')).toBe(list.attributes('id'));
    expect(title.text()).toBe('分组');
    expect(list.attributes('role')).toBe('menu');
    expect(list.attributes('data-ex-menu-list')).toBe('');
  });

  it('点击只发出一次请求事件并使用无布局抖动的折叠状态', async () => {
    const wrapper = track(
      mount(ExSubMenu, {
        props: { itemKey: 'group', title: '分组' },
        slots: { default: submenuSlot },
      })
    );

    const collapse = wrapper.get('.ex-submenu__collapse');
    expect(collapse.attributes('inert')).toBeDefined();
    expect(collapse.attributes('aria-hidden')).toBe('true');

    await wrapper.get('.ex-submenu__title').trigger('click');
    expect(wrapper.classes()).toContain('ex-submenu--open');
    expect(wrapper.emitted('title-click')).toHaveLength(1);
    expect(wrapper.emitted('open-change')).toEqual([[true]]);
    expect(collapse.attributes('style')).toBeUndefined();
    expect(collapse.attributes('inert')).toBeUndefined();
    expect(collapse.attributes('aria-hidden')).toBeUndefined();

    await wrapper.get('.ex-submenu__title').trigger('click');
    expect(wrapper.emitted('open-change')).toEqual([[true], [false]]);
  });

  it('点击父级箭头可以关闭子菜单', async () => {
    const wrapper = track(
      mount(ExSubMenu, {
        props: { itemKey: 'group', title: '分组' },
        slots: { default: submenuSlot },
      })
    );

    await wrapper.get('.ex-submenu__title').trigger('click');
    expect(wrapper.classes()).toContain('ex-submenu--open');
    await wrapper.get('.ex-submenu__arrow').trigger('click');
    expect(wrapper.classes()).not.toContain('ex-submenu--open');
    expect(wrapper.emitted('open-change')).toEqual([[true], [false]]);
  });

  it('禁用状态使用原生 disabled 并阻断全部打开入口', async () => {
    const wrapper = track(
      mount(ExSubMenu, {
        props: { itemKey: 'group', title: '分组', disabled: true },
        slots: { default: submenuSlot },
      })
    );
    const title = wrapper.get('.ex-submenu__title');
    const exposed = wrapper.vm as unknown as {
      toggle: () => void;
      open: () => void;
      isOpen: () => boolean;
    };

    expect(title.attributes('disabled')).toBeDefined();
    await title.trigger('click');
    exposed.toggle();
    exposed.open();
    expect(exposed.isOpen()).toBe(false);
    expect(wrapper.emitted('open-change')).toBeUndefined();
  });

  it('暴露方法与点击共享同一真实状态并允许显式关闭', async () => {
    const wrapper = track(
      mount(ExSubMenu, {
        props: { itemKey: 'group', title: '分组' },
        slots: { default: submenuSlot },
      })
    );
    const exposed = wrapper.vm as unknown as {
      isOpen: () => boolean;
      toggle: () => void;
      open: () => void;
      close: () => void;
      getElement: () => HTMLElement | null;
    };

    exposed.open();
    await nextTick();
    expect(exposed.isOpen()).toBe(true);
    exposed.toggle();
    await nextTick();
    expect(exposed.isOpen()).toBe(false);
    exposed.open();
    exposed.close();
    await nextTick();
    expect(exposed.isOpen()).toBe(false);
    expect(exposed.getElement()).toBe(wrapper.element);
  });

  it('同页实例生成唯一且可水合的 aria-controls', () => {
    const Host = defineComponent({
      setup: () => () =>
        h('div', [
          h(ExSubMenu, { itemKey: 'same-a', title: 'A' }),
          h(ExSubMenu, { itemKey: 'same-b', title: 'B' }),
        ]),
    });
    const wrapper = track(mount(Host));
    const titles = wrapper.findAll('.ex-submenu__title');

    expect(titles[0].attributes('aria-controls')).not.toBe(titles[1].attributes('aria-controls'));
  });

  it('水平模式复用单层 Dropdown 菜单语义', async () => {
    const wrapper = track(
      mount(ExMenu, {
        attachTo: document.body,
        props: { mode: 'horizontal' },
        slots: {
          default: () =>
            h(ExSubMenu, { itemKey: 'group', title: '分组' }, { default: submenuSlot }),
        },
      })
    );

    await wrapper.get('.ex-submenu__title').trigger('click');
    await nextTick();
    const popup = document.querySelector<HTMLElement>('.ex-dropdown__menu');
    const popupList = document.querySelector<HTMLElement>('.ex-submenu__list--popup');

    expect(popup?.getAttribute('role')).toBe('menu');
    expect(popupList?.getAttribute('role')).toBe('none');
    expect(popup?.querySelectorAll('[role="menu"]')).toHaveLength(0);
    expect(wrapper.get('.ex-submenu__title').text()).toBe('分组');
    expect(wrapper.get('.ex-submenu__title').attributes('aria-controls')).toBe(popup?.id);
    expect(wrapper.get('.ex-submenu').classes()).toContain('ex-submenu--horizontal');
  });

  it('父级打开样式只控制自身直接箭头，不污染嵌套子菜单', () => {
    const stylesheet = readFileSync(
      resolve(process.cwd(), 'src/components/menu/ExSubMenu.scss'),
      'utf8'
    );

    expect(stylesheet).not.toContain('&--open &__arrow');
    expect(stylesheet).toContain('&__arrow.is-open');
  });

  it('ArrowDown 打开并聚焦首项，Escape 关闭并恢复标题焦点', async () => {
    const wrapper = track(
      mount(ExMenu, {
        attachTo: document.body,
        props: { mode: 'horizontal' },
        slots: {
          default: () =>
            h(
              ExSubMenu,
              { itemKey: 'group', title: '分组' },
              {
                default: () => [
                  h(ExMenuItem, { itemKey: 'a' }, () => 'A'),
                  h(ExMenuItem, { itemKey: 'b' }, () => 'B'),
                ],
              }
            ),
        },
      })
    );
    const title = wrapper.get('.ex-submenu__title');
    (title.element as HTMLElement).focus();

    await title.trigger('keydown', { key: 'ArrowDown' });
    await nextTick();
    const firstItem = document.querySelector<HTMLElement>(
      '.ex-submenu__list--popup .ex-menu-item__action'
    );
    expect(title.attributes('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(firstItem);

    firstItem?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    // 全局浮层接收 Escape 后，等待受控状态回写及 Dropdown 的关闭焦点恢复完成。
    await flushPromises();
    expect(title.attributes('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(title.element);
  });

  it('内联子菜单支持 ArrowUp 聚焦末项、ArrowRight 打开与标题 Escape 关闭', async () => {
    const wrapper = track(
      mount(ExMenu, {
        attachTo: document.body,
        props: { mode: 'inline' },
        slots: {
          default: () =>
            h(
              ExSubMenu,
              { itemKey: 'group', title: '分组' },
              {
                default: () => [
                  h(ExMenuItem, { itemKey: 'a' }, () => 'A'),
                  h(ExMenuItem, { itemKey: 'b' }, () => 'B'),
                ],
              }
            ),
        },
      })
    );
    const title = wrapper.get('.ex-submenu__title');

    await title.trigger('keydown', { key: 'ArrowUp' });
    await nextTick();
    const actions = wrapper.findAll('.ex-submenu__list .ex-menu-item__action');
    expect(document.activeElement).toBe(actions[1].element);

    actions[1].element.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true })
    );
    await nextTick();
    expect(title.attributes('aria-expanded')).toBe('false');

    await title.trigger('keydown', { key: 'ArrowRight' });
    await nextTick();
    expect(document.activeElement).toBe(actions[0].element);
    await title.trigger('keydown', { key: 'Escape' });
    expect(title.attributes('aria-expanded')).toBe('false');
  });

  it.each(['inline', 'vertical'] as const)('%s 的方向键可抵达全部同级分组', async mode => {
    const wrapper = track(
      mount(ExMenu, {
        attachTo: document.body,
        props: {
          mode,
          items: ['A', '禁用', 'B', 'C'].map(key => ({
            key,
            label: key,
            disabled: key === '禁用',
            children: [{ key: key + '1', label: key + '1' }],
          })),
        },
      })
    );
    const titles = wrapper.findAll('.ex-submenu__title');
    await titles[0]!.trigger('keydown', { key: 'ArrowDown' });
    expect(document.activeElement).toBe(titles[2]!.element);
    await titles[2]!.trigger('keydown', { key: 'ArrowRight' });
    await nextTick();
    expect((document.activeElement as HTMLElement).dataset.menuKey).toBe('B1');
    document.activeElement!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true })
    );
    await nextTick();
    expect(document.activeElement).toBe(titles[2]!.element);
    await titles[2]!.trigger('keydown', { key: 'ArrowUp' });
    expect(document.activeElement).toBe(titles[0]!.element);
  });

  it('水平标题 ArrowRight 移到下一同级项而不是错误打开子菜单', async () => {
    const wrapper = track(
      mount(ExMenu, {
        attachTo: document.body,
        props: { mode: 'horizontal' },
        slots: {
          default: () => [
            h(ExSubMenu, { itemKey: 'group', title: '分组' }, { default: submenuSlot }),
            h(ExMenuItem, { itemKey: 'next' }, () => '下一项'),
          ],
        },
      })
    );
    const title = wrapper.get('.ex-submenu__title');
    const next = wrapper.get('.ex-menu-item__action');
    (title.element as HTMLElement).focus();

    await title.trigger('keydown', { key: 'ArrowRight' });
    expect(document.activeElement).toBe(next.element);
    expect(title.attributes('aria-expanded')).toBe('false');
  });

  it('根属性正确透传且旧 class/style 属性不再作为独立 props', () => {
    const wrapper = track(
      mount(ExSubMenu, {
        props: { itemKey: 'group', title: '分组' },
        attrs: {
          class: 'custom-submenu',
          style: { marginTop: '8px' },
          'data-track-id': 'group',
          'aria-label': '更多选项',
        },
      })
    );

    expect(wrapper.classes()).toContain('custom-submenu');
    expect(wrapper.attributes('style')).toContain('margin-top: 8px');
    expect(wrapper.attributes('data-track-id')).toBe('group');
    expect(wrapper.get('.ex-submenu__title').attributes('aria-label')).toBe('更多选项');
  });

  it('后代激活态同步点亮各级祖先标题且样式隔离 focus 裁切与 RTL 物理缩进', async () => {
    const wrapper = track(
      mount(ExMenu, {
        props: {
          mode: 'inline',
          defaultActiveKey: 'leaf',
          items: [
            {
              key: 'root',
              label: '根组',
              children: [
                {
                  key: 'child',
                  label: '子组',
                  children: [{ key: 'leaf', label: '叶子' }],
                },
                { key: 'other', label: '其他' },
              ],
            },
          ],
        },
      })
    );

    const titles = wrapper.findAll('.ex-submenu__title');
    expect(titles[0].classes()).toContain('is-active-child');
    expect(titles[1].classes()).toContain('is-active-child');

    await wrapper.get('[data-menu-key="other"]').trigger('click');
    await nextTick();
    expect(titles[0].classes()).toContain('is-active-child');
    expect(titles[1].classes()).not.toContain('is-active-child');

    const slotMenu = track(
      mount(ExMenu, {
        props: { defaultActiveKey: 'slot-leaf' },
        slots: {
          default: () =>
            h(ExSubMenu, { itemKey: 'slot-group', title: '插槽分组' }, () =>
              h(ExMenuItem, { itemKey: 'slot-leaf' }, () => '插槽子项')
            ),
        },
      })
    );
    await nextTick();
    expect(slotMenu.get('.ex-submenu__title').classes()).toContain('is-active-child');

    const subMenuScss = readFileSync(
      resolve(process.cwd(), 'src/components/menu/ExSubMenu.scss'),
      'utf8'
    );
    const itemScss = readFileSync(
      resolve(process.cwd(), 'src/components/menu/ExMenuItem.scss'),
      'utf8'
    );
    expect(subMenuScss).toContain('&__collapse-inner');
    expect(subMenuScss).toContain('padding-inline: var(--ex-spacing-5) 4px;');
    expect(subMenuScss).not.toContain('padding: 0 0 0 var(--ex-spacing-5);');
    expect(subMenuScss).toContain('.ex-submenu__title.is-open:not(:disabled):hover');
    expect(subMenuScss).toContain('var(--ex-color-primary-hover)');
    expect(itemScss).toContain('border-start-end-radius: var(--ex-radius-full);');
  });

  it('三级嵌套中展开的二级标题按 ArrowLeft 仅收起自身，再次 ArrowLeft 才退出上级', async () => {
    const wrapper = track(
      mount(ExMenu, {
        attachTo: document.body,
        props: {
          mode: 'inline',
          defaultOpenKeys: ['root', 'child'],
          items: [
            {
              key: 'root',
              label: '一级',
              children: [
                {
                  key: 'child',
                  label: '二级',
                  children: [{ key: 'leaf', label: '三级项' }],
                },
              ],
            },
          ],
        },
      })
    );
    const titles = wrapper.findAll('.ex-submenu__title');
    (titles[1].element as HTMLElement).focus();

    await titles[1].trigger('keydown', { key: 'ArrowLeft' });
    await nextTick();
    expect(titles[0].attributes('aria-expanded')).toBe('true');
    expect(titles[1].attributes('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(titles[1].element);

    await titles[1].trigger('keydown', { key: 'ArrowLeft' });
    await nextTick();
    expect(titles[0].attributes('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(titles[0].element);
  });

  it('水平或折叠弹出菜单内点击或回车/空格激活叶节点会正常触发选择并收起弹层', async () => {
    const wrapper = track(
      mount(ExMenu, {
        attachTo: document.body,
        props: {
          mode: 'horizontal',
          items: [
            {
              key: 'group',
              label: '分组',
              children: [
                { key: 'btn', label: '按钮项' },
                { key: 'lnk', label: '链接项', href: '#target' },
              ],
            },
          ],
        },
      })
    );

    const title = wrapper.get('.ex-submenu__title');
    (title.element as HTMLElement).focus();
    await title.trigger('keydown', { key: 'ArrowDown' });
    await nextTick();

    const popupItems = Array.from(
      document.querySelectorAll<HTMLElement>('.ex-submenu__list--popup .ex-menu-item__action')
    );
    expect(document.activeElement).toBe(popupItems[0]);

    await popupItems[0].dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    popupItems[0].click();
    await nextTick();
    expect(wrapper.emitted('select')?.[0][0]).toEqual(expect.objectContaining({ key: 'btn' }));
    expect(title.attributes('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(title.element);
  });

  it('弹出子菜单在鼠标悬停展开后紧接点击触发器保持打开，再次点击才收起', async () => {
    const wrapper = track(
      mount(ExMenu, {
        attachTo: document.body,
        props: {
          collapsed: true,
          items: [
            {
              key: 'workspace',
              label: '工作台',
              icon: 'folder-line',
              children: [{ key: 'projects', label: '项目管理' }],
            },
          ],
        },
      })
    );

    const triggerSpan = wrapper.get('.ex-dropdown__trigger');
    const title = wrapper.get('.ex-submenu__title');
    await triggerSpan.trigger('mouseenter');
    await nextTick();
    expect(title.attributes('aria-expanded')).toBe('true');

    await title.trigger('click');
    await nextTick();
    expect(title.attributes('aria-expanded')).toBe('true');

    await title.trigger('click');
    await nextTick();
    expect(title.attributes('aria-expanded')).toBe('false');
  });

  it('手风琴模式下通过 ArrowRight 展开另一同级子菜单会收起旧兄弟并聚焦新首项', async () => {
    const wrapper = track(
      mount(ExMenu, {
        attachTo: document.body,
        props: {
          mode: 'inline',
          accordion: true,
          defaultOpenKeys: ['first'],
          items: [
            { key: 'first', label: '第一组', children: [{ key: 'f1', label: '首项一' }] },
            { key: 'second', label: '第二组', children: [{ key: 's1', label: '首项二' }] },
          ],
        },
      })
    );

    const firstTitle = wrapper.get('[data-menu-key="first"]');
    const secondTitle = wrapper.get('[data-menu-key="second"]');
    expect(firstTitle.attributes('aria-expanded')).toBe('true');

    (secondTitle.element as HTMLElement).focus();
    await secondTitle.trigger('keydown', { key: 'ArrowRight' });
    await nextTick();

    expect(firstTitle.attributes('aria-expanded')).toBe('false');
    expect(secondTitle.attributes('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(wrapper.get('[data-menu-key="s1"]').element);
  });
});

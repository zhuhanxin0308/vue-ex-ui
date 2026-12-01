import { createApp, h, nextTick, type VNodeChild } from 'vue';
import {
  ExAlert,
  ExAvatar,
  ExBadge,
  ExBarcode,
  ExButton,
  ExCard,
  ExCheckbox,
  ExCheckboxGroup,
  ExConfigProvider,
  ExFormItem,
  ExInput,
  ExLink,
  ExList,
  ExLoading,
  ExLoadingBar,
  ExNumberInput,
  ExProgress,
  ExQRCode,
  ExRadio,
  ExRadioGroup,
  ExSelect,
  ExTable,
  ExTag,
  ExTypography,
  ExVerificationCode,
} from '../../src';
import type { ButtonType } from '../../src/components/button/types';
import '../../src/style-full';
import './fixture.css';

const params = new URLSearchParams(location.search);
const theme = params.get('theme') === 'light' ? 'light' : 'neon-blue';
const surface = params.get('surface') ?? 'primary';
const scene = params.get('scene') ?? 'buttons';
const semanticTypes = ['primary', 'success', 'warning', 'danger', 'info'] as const;
const buttonTypes: ButtonType[] = [
  'default',
  'primary',
  'secondary',
  'success',
  'warning',
  'danger',
  'error',
  'info',
  'text',
  'link',
  'ghost',
];
document.documentElement.dataset.theme = theme;

// 所有样本复用真实组件与公开变量，避免测试中的替身样式掩盖实际缺陷。
const row = (name: string, children: VNodeChild[]) =>
  h(
    'section',
    {
      'data-group': name,
      style: {
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 'var(--ex-spacing-4)',
        marginBlock: 'var(--ex-spacing-4)',
      },
    },
    children
  );

const scenes: Record<string, () => VNodeChild> = {
  buttons: () =>
    [false, true].map(plain =>
      row(
        plain ? 'plain' : 'regular',
        buttonTypes.map(type =>
          h(
            ExButton,
            { type, plain, 'data-case': `${type}/${plain ? 'plain' : 'regular'}` },
            () => `${type} 操作`
          )
        )
      )
    ),
  tags: () =>
    (['light', 'dark', 'plain'] as const).map(effect =>
      row(
        effect,
        semanticTypes.map(type =>
          h(
            ExTag,
            { type, effect, clickable: true, 'data-case': `${type}/${effect}` },
            () => `${type} 标签`
          )
        )
      )
    ),
  links: () =>
    row(
      'links',
      (['default', ...semanticTypes] as const).map(type =>
        h(ExLink, { type, 'data-case': type }, () => `${type} 链接`)
      )
    ),
  controls: () => [
    h(ExInput, { label: '项目名称', variant: 'ghost' }),
    h(ExSelect, { ariaLabel: '项目选择', options: [{ label: '项目甲', value: 'a' }] }),
    h(ExNumberInput, { ariaLabel: '任务数量', modelValue: 1 }),
    row('choices', [
      h(ExCheckbox, { label: '接受条款' }),
      h(ExCheckbox, { label: '部分选择', indeterminate: true }),
      h(ExRadio, { label: '项目甲', value: 'a' }),
    ]),
    ...(['success', 'warning', 'error'] as const).map(status =>
      h(ExInput, {
        status,
        label: `${status} 校验`,
        errorMessage: status === 'error' ? '请填写项目名称' : undefined,
      })
    ),
    h(
      ExFormItem,
      { label: '表单错误', error: '请填写正确的项目名称', validateStatus: 'error' },
      () => h(ExInput, { modelValue: '' })
    ),
  ],
  semantics: () => [
    row('alerts', [
      h(ExAlert, { type: 'error', title: '操作失败', description: '请检查输入内容后重试' }),
      h(ExBadge, { type: 'secondary', count: 8 }),
    ]),
    ...(['default', ...semanticTypes] as const).map(type =>
      h(
        ExCard,
        { type, hoverable: true, 'data-case': type },
        {
          header: () => `${type} 卡片`,
          default: () => '项目内容',
          footer: () => '更新时间',
        }
      )
    ),
    h(ExTable, {
      striped: true,
      selectable: true,
      columns: [{ key: 'name', title: '项目名称' }],
      data: [
        { key: 'a', name: '项目甲' },
        { key: 'b', name: '项目乙' },
      ],
    }),
    h(ExList, {
      hoverable: true,
      data: [{ key: 'a', title: '项目甲', extra: '刚刚更新' }],
    }),
  ],
  glows: () => [
    row('decoration', [
      h(ExAvatar, { text: '甲', clickable: true }),
      h(ExBarcode, { value: '123456789', type: 'neon' }),
      h(ExQRCode, { value: 'https://example.com', type: 'success' }),
    ]),
    h(ExProgress, { percentage: 60 }),
    h(ExProgress, { percentage: 60, type: 'circle' }),
    h(ExTypography, { text: '项目概览', glow: true, color: 'primary' }),
    h(ExLoadingBar, { visible: true, percentage: 60 }),
    h('div', { class: 'loading-target' }, [
      h(ExLoading, { visible: true, mask: false, type: 'dots', text: '读取数据' }),
    ]),
  ],
  'terminal-glow': () =>
    [false, true].map(gradient =>
      h(ExTypography, {
        terminal: true,
        glow: true,
        gradient,
        text: '系统状态：运行中',
        'data-case': gradient ? 'gradient' : 'plain',
      })
    ),
  'custom-errors': () =>
    h(
      ExConfigProvider,
      { themeOverrides: { '--ex-color-error': theme === 'light' ? '#a51926' : '#ff9ca0' } },
      () => [
        h(ExCheckbox, { label: '接受条款', errorMessage: '请接受条款' }),
        h(ExCheckboxGroup, {
          label: '选择项目',
          options: [{ label: '项目甲', value: 'a' }],
          errorMessage: '请选择一个项目',
        }),
        h(ExRadio, { label: '项目甲', value: 'a', errorMessage: '请选择一个项目' }),
        h(ExRadioGroup, {
          label: '选择项目',
          options: [{ label: '项目甲', value: 'a' }],
          errorMessage: '请选择一个项目',
        }),
        h(ExVerificationCode, {
          label: '验证码',
          status: 'error',
          errorMessage: '请输入验证码',
        }),
        h(ExFormItem, { label: '项目名称', error: '请填写项目名称' }, () => h(ExInput)),
      ]
    ),
  'high-contrast': () =>
    h(ExConfigProvider, { theme: 'light' }, () => [
      h('div', { 'data-case': 'outer-light' }, [
        h(ExInput, { label: '外层亮色', variant: 'ghost' }),
      ]),
      h(ExCard, { 'data-case': 'outer-card' }, () => '亮色容器'),
      h(ExConfigProvider, { theme: 'neon-blue' }, () => [
        h('div', { 'data-case': 'inner-dark' }, [
          h(ExInput, { label: '内层暗色', variant: 'ghost' }),
        ]),
        h(ExCard, { 'data-case': 'inner-card' }, () => '暗色容器'),
        h(ExConfigProvider, { themeOverrides: { '--ex-color-border-control': '#123456' } }, () =>
          h('div', { 'data-case': 'custom-border' }, [
            h(ExInput, { label: '显式边框', variant: 'ghost' }),
          ])
        ),
      ]),
    ]),
  nested: () =>
    h(ExConfigProvider, { theme: 'light' }, () => [
      h(ExButton, { type: 'primary', 'data-case': 'outer-light' }, () => '亮色操作'),
      h(ExConfigProvider, { theme: 'neon-blue' }, () => [
        h(ExButton, { type: 'primary', 'data-case': 'inner-dark' }, () => '暗色操作'),
        h(ExConfigProvider, { theme: 'light' }, () =>
          h(ExButton, { type: 'primary', 'data-case': 'deep-light' }, () => '嵌套亮色操作')
        ),
      ]),
    ]),
};

createApp({
  setup: () => () =>
    h(ExConfigProvider, { theme, animation: false }, () =>
      h('main', { style: { background: `var(--ex-color-bg-${surface})` } }, [
        h('h1', `双主题验收：${scene}`),
        scenes[scene](),
      ])
    ),
}).mount('#app');

void nextTick(() => {
  document.documentElement.dataset.ready = 'true';
});

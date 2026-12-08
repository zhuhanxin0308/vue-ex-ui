import { createApp, h, nextTick } from 'vue';
import {
  ExBreadcrumb,
  ExCode,
  ExConfigProvider,
  ExNotification,
  ExPageHeader,
  ExPanel,
  ExPopover,
  ExProgress,
  ExTable,
  ExTooltip,
} from '../../src';
import '../../src/style-full';
import './fixture.css';

const params = new URLSearchParams(location.search);
const theme = params.get('theme') === 'light' ? 'light' : 'neon-blue';
document.documentElement.dataset.theme = theme;

createApp({
  setup: () => () =>
    h(ExConfigProvider, { theme, animation: false }, () =>
      h('div', { class: 'ex-app', style: { padding: '24px' } }, [
        h(ExPageHeader, { title: '系统监控总览', subtitle: 'Batch 1 隔离验证' }),
        h(ExBreadcrumb, {
          items: [{ label: '首页', path: '#home' }, { label: '监控' }, { label: '详情' }],
        }),
        h(ExTable, {
          hoverable: false,
          columns: [{ key: 'name', title: '服务名称' }],
          data: [
            { key: 'a', name: '核心网关' },
            { key: 'b', name: '任务调度' },
          ],
        }),
        h('table', { id: 'prose-table' }, [
          h('thead', [h('tr', [h('th', '原生表头')])]),
          h('tbody', [h('tr', [h('td', '原生数据')])]),
        ]),
        h(
          ExTooltip,
          { modelValue: true, effect: 'light', placement: 'top', content: '浅色提示内容' },
          { default: () => h('button', { type: 'button', id: 'tooltip-trigger' }, '提示触发') }
        ),
        h(
          ExPopover,
          { modelValue: true, placement: 'top', title: '浮层标题', content: '浮层正文' },
          { default: () => h('button', { type: 'button', id: 'popover-trigger' }, '气泡触发') }
        ),
        h(ExNotification, {
          type: 'success',
          title: '发布完成',
          content: '不透明实底验证',
          duration: 0,
        }),
        h(ExCode, {
          'data-case': 'cross-theme-code',
          theme: theme === 'light' ? 'dark' : 'light',
          filename: 'app.ts',
          language: 'javascript',
          code: "const status = 'ready';\nfunction run() { return status; }",
        }),
        h(
          ExPanel,
          {
            id: 'interactive-panel',
            title: '可聚焦面板',
            hoverable: true,
            shadow: 'neon',
            onClick: () => undefined,
          },
          () => '面板内容'
        ),
        h(ExProgress, {
          id: 'low-inside-progress',
          percentage: 5,
          textInside: true,
        }),
        h(ExProgress, {
          id: 'wave-progress',
          type: 'wave',
          percentage: 55,
          waveAnimated: false,
        }),
      ])
    ),
}).mount('#app');

void nextTick(() => {
  document.documentElement.dataset.ready = 'true';
});

import { createApp, h, ref } from 'vue';
import ExBadge from '../../src/components/badge/ExBadge.vue';
import '../../src/styles/index.scss';

const corners = ['top-left', 'top-right', 'bottom-left', 'bottom-right'] as const;
const offset: [number, number] = [48, -32];

createApp({
  setup() {
    const clicks = ref(0);
    const onClick = () => clicks.value++;
    return () =>
      h('main', [
        ...corners.map(position =>
          h(
            ExBadge,
            { count: 12, clickable: true, position, offset, ariaLabel: position, onClick },
            () => '收件箱'
          )
        ),
        h(ExBadge, { count: 12, 'data-testid': 'static', offset }, () => '静态徽章'),
        h(ExBadge, { count: 12, clickable: true, ariaLabel: '独立徽章', onClick }),
        h(ExBadge, {
          count: '等待处理的通知',
          clickable: true,
          badgeStyle: { width: '180px' },
          onClick,
        }),
        h('output', { 'aria-label': '激活次数' }, clicks.value),
      ]);
  },
}).mount('#app');

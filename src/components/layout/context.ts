import type { ComputedRef, InjectionKey } from 'vue';
import { createSharedInjectionKey } from '../../utils/shared-runtime';

export interface LayoutContext {
  /** 注册直系侧栏并返回幂等注销函数。 */
  registerSider: (element: HTMLElement) => (() => void) | undefined;
}

export interface SiderContext {
  /** 侧边栏当前收起状态，供内嵌菜单自动同步折叠与边界样式。 */
  collapsed: ComputedRef<boolean>;
}

/** 每层 Layout 独立维护自己的直系侧栏数量。 */
export const layoutContextKey: InjectionKey<LayoutContext> = createSharedInjectionKey('layout');

/** 向侧栏内部组件共享当前侧栏收起状态。 */
export const siderContextKey: InjectionKey<SiderContext> = createSharedInjectionKey('sider');

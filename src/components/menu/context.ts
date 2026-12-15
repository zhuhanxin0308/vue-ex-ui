import type { ComputedRef, InjectionKey, Ref } from 'vue';
import type { MenuMode, MenuSelectInfo } from './types';
import { createSharedInjectionKey } from '../../utils/shared-runtime';

export interface MenuContext {
  mode: ComputedRef<MenuMode>;
  collapsed: ComputedRef<boolean>;
  accordion: ComputedRef<boolean>;
  activeKey: ComputedRef<string>;
  activeAncestorKeys?: ComputedRef<ReadonlySet<string>>;
  openKeys: ComputedRef<readonly string[]>;
  activeCollapsedPopupKey: Readonly<Ref<string | null>>;
  tabStopKey: Readonly<Ref<string | null>>;
  registerFocusable: (key: string, disabled: Readonly<Ref<boolean>>) => () => void;
  registerSubMenu: (
    key: Readonly<Ref<string>>,
    parentKey: Readonly<Ref<string | null>>
  ) => () => void;
  getTabIndex: (key: string, disabled: boolean) => 0 | -1;
  setTabStop: (key: string) => void;
  handleItemClick: (key: string, event: MouseEvent) => MenuSelectInfo;
  handleOpenChange: (key: string, open: boolean) => void;
  notifyCollapsedPopupOpen: (key: string, open: boolean) => void;
}

export interface MenuPopupContext {
  insidePopup: ComputedRef<boolean>;
  closePopup: () => void;
}

export const MENU_INJECTION_KEY: InjectionKey<MenuContext> = createSharedInjectionKey('menu');
export const MENU_BRANCH_VISIBLE_KEY: InjectionKey<Readonly<Ref<boolean>>> =
  createSharedInjectionKey('menu-branch-visible');
export const MENU_POPUP_CONTEXT_KEY: InjectionKey<MenuPopupContext> =
  createSharedInjectionKey('menu-popup-context');
export const MENU_ACTIVE_ANCESTOR_KEY: InjectionKey<(token: symbol, active: boolean) => void> =
  createSharedInjectionKey('menu-active-ancestor');
export const MENU_SUBMENU_PARENT_KEY: InjectionKey<ComputedRef<string>> =
  createSharedInjectionKey('menu-submenu-parent');

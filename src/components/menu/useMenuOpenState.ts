import { computed, ref, watch } from 'vue';
import type { ComputedRef, Ref } from 'vue';
import { useControllableState } from '../../composables/useControllableState';
import { buildMenuSubMenuParentMap, normalizeAccordionKeys, normalizeMenuKeys } from './menu-utils';
import type { MenuItem } from './types';

export interface UseMenuOpenStateOptions {
  openKeys: () => string[] | undefined;
  defaultOpenKeys: () => string[] | undefined;
  accordion: ComputedRef<boolean>;
  isCollapsed: ComputedRef<boolean>;
  hasDefaultSlot: ComputedRef<boolean>;
  validatedItems: ComputedRef<MenuItem[]>;
  onEmitChange: (keys: string[]) => void;
}

export interface UseMenuOpenStateReturn {
  openKeys: ComputedRef<string[]>;
  collapsedOpenKeys: Readonly<Ref<readonly string[]>>;
  registerSubMenu: (
    key: Readonly<Ref<string>>,
    parentKey: Readonly<Ref<string | null>>
  ) => () => void;
  handleOpenChange: (key: string, open: boolean) => void;
  handleCollapsedPopupChange: (key: string, open: boolean) => void;
  setOpenKeys: (keys: string[]) => void;
}

const NOOP = (): void => {};
const EMPTY_PARENT_MAP: ReadonlyMap<string, string | null> = new Map();

const arraysEqual = (first: readonly string[], second: readonly string[]): boolean =>
  first.length === second.length && first.every((key, index) => key === second[index]);

/**
 * 统一管理 ExMenu 的展开态、手风琴同级互斥策略、插槽父级注册与折叠态顶层弹出键。
 */
export function useMenuOpenState(options: UseMenuOpenStateOptions): UseMenuOpenStateReturn {
  const slotSubMenus = new Map<
    symbol,
    { key: Readonly<Ref<string>>; parent: Readonly<Ref<string | null>> }
  >();
  const slotRegistryVersion = ref(0);

  const registerSubMenu = (
    key: Readonly<Ref<string>>,
    parent: Readonly<Ref<string | null>>
  ): (() => void) => {
    // 数据驱动模式下父子关系直接源自 validatedItems，避免冗余 watcher 与过滤重算。
    if (!options.hasDefaultSlot.value) return NOOP;
    const token = Symbol('ex-submenu');
    slotSubMenus.set(token, { key, parent });
    const stop = watch([key, parent], () => {
      slotRegistryVersion.value += 1;
    });
    slotRegistryVersion.value += 1;

    return () => {
      stop();
      if (slotSubMenus.delete(token)) {
        slotRegistryVersion.value += 1;
      }
    };
  };

  const itemsParentMap = computed(() =>
    options.hasDefaultSlot.value
      ? EMPTY_PARENT_MAP
      : buildMenuSubMenuParentMap(options.validatedItems.value)
  );

  const subMenuParentMap = computed<ReadonlyMap<string, string | null>>(() => {
    if (!options.hasDefaultSlot.value) return itemsParentMap.value;
    void slotRegistryVersion.value;
    const map = new Map<string, string | null>();
    for (const record of slotSubMenus.values()) {
      const key = record.key.value;
      if (key && !map.has(key)) map.set(key, record.parent.value);
    }
    return map;
  });

  const applyAccordionPolicy = (keys: readonly string[], preferredKey?: string): string[] => {
    const normalized = normalizeMenuKeys(keys);
    return options.accordion.value
      ? normalizeAccordionKeys(normalized, subMenuParentMap.value, preferredKey)
      : normalized;
  };

  const openState = useControllableState<string[]>({
    controlledValue: () => {
      const controlled = options.openKeys();
      return controlled === undefined ? undefined : normalizeMenuKeys(controlled);
    },
    defaultValue: () => applyAccordionPolicy(normalizeMenuKeys(options.defaultOpenKeys())),
    clone: keys => [...keys],
  });

  const rawOpenKeys = computed(() => normalizeMenuKeys(openState.value.value));
  const openKeys = computed(() => applyAccordionPolicy(rawOpenKeys.value));

  // 非受控模式下开启手风琴或插槽子树完成注册时，静默收敛内部冗余展开键，
  // 防止后续关闭 accordion 或执行 setOpenKeys 时旧键复活。
  watch([options.accordion, subMenuParentMap], ([enabled]) => {
    if (!enabled || openState.isControlled.value) return;
    const normalized = applyAccordionPolicy(rawOpenKeys.value);
    if (!arraysEqual(normalized, rawOpenKeys.value)) {
      openState.request(normalized);
    }
  });

  const commitOpenKeys = (nextKeys: string[]): void => {
    if (arraysEqual(nextKeys, rawOpenKeys.value)) return;
    openState.request(nextKeys);
    options.onEmitChange([...nextKeys]);
  };

  const handleOpenChange = (key: string, open: boolean): void => {
    const nextKeys = [...openKeys.value];
    const index = nextKeys.indexOf(key);
    if (open && index < 0) nextKeys.push(key);
    else if (!open && index >= 0) nextKeys.splice(index, 1);

    commitOpenKeys(applyAccordionPolicy(nextKeys, open ? key : undefined));
  };

  const setOpenKeys = (keys: string[]): void => {
    commitOpenKeys(applyAccordionPolicy(keys));
  };

  const collapsedOpenKeys = ref<string[]>([]);

  const handleCollapsedPopupChange = (key: string, open: boolean): void => {
    if (open) {
      if (options.accordion.value) {
        if (collapsedOpenKeys.value.length !== 1 || collapsedOpenKeys.value[0] !== key) {
          collapsedOpenKeys.value = [key];
        }
      } else if (!collapsedOpenKeys.value.includes(key)) {
        collapsedOpenKeys.value = [...collapsedOpenKeys.value, key];
      }
      return;
    }
    if (collapsedOpenKeys.value.includes(key)) {
      collapsedOpenKeys.value = collapsedOpenKeys.value.filter(item => item !== key);
    }
  };

  watch(options.isCollapsed, collapsed => {
    if (!collapsed && collapsedOpenKeys.value.length > 0) {
      collapsedOpenKeys.value = [];
    }
  });

  watch(options.accordion, enabled => {
    if (enabled && collapsedOpenKeys.value.length > 1) {
      collapsedOpenKeys.value = collapsedOpenKeys.value.slice(-1);
    }
  });

  return {
    openKeys,
    collapsedOpenKeys,
    registerSubMenu,
    handleOpenChange,
    handleCollapsedPopupChange,
    setOpenKeys,
  };
}

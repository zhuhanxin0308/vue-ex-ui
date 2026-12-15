<template>
  <nav
    ref="menuRef"
    v-bind="rootAttrs"
    :class="menuClasses"
    :aria-label="resolvedAriaLabel"
  >
    <div
      v-if="props.searchable && !isCollapsed"
      class="ex-menu__search"
    >
      <ExInput
        :model-value="searchQuery"
        size="small"
        clearable
        :placeholder="t('search')"
        :aria-label="t('search')"
        @update:model-value="handleSearch"
      >
        <template #prefix>
          <ExIcon
            icon="search-line"
            aria-hidden="true"
          />
        </template>
      </ExInput>
    </div>

    <ul
      class="ex-menu__list"
      :role="normalizedMode === 'horizontal' ? 'menubar' : 'menu'"
      :aria-orientation="normalizedMode === 'horizontal' ? 'horizontal' : 'vertical'"
      data-ex-menu-list
    >
      <slot v-if="$slots.default"></slot>
      <template v-else>
        <ExMenuNode
          v-for="item in displayItems"
          :key="item.key"
          :item="item"
        />
        <li
          v-if="displayItems.length === 0 && normalizedSearchQuery"
          class="ex-menu__empty"
          role="status"
          aria-live="polite"
        >
          {{ t('empty') }}
        </li>
      </template>
    </ul>
  </nav>
</template>

<script setup lang="ts">
import { computed, inject, onMounted, provide, ref, useAttrs, watch } from 'vue';
import type { Ref } from 'vue';
import { useControllableState } from '../../composables/useControllableState';
import { useLocale } from '../../locale';
import { siderContextKey } from '../layout/context';
import ExIcon from '../icon/ExIcon.vue';
import ExInput from '../input/ExInput.vue';
import type { InputModelValue } from '../input/types';
import { MENU_INJECTION_KEY } from './context';
import ExMenuNode from './ExMenuNode.vue';
import {
  buildMenuItemMap,
  buildMenuSubMenuParentMap,
  collectSearchExpandedKeys,
  filterMenuItems,
  findMenuAncestorKeys,
  normalizeAccordionKeys,
  normalizeMenuKeys,
  normalizeMenuMode,
  validateMenuItems,
} from './menu-utils';
import type { ExMenuEmits, ExMenuExposed, ExMenuProps, ExMenuSlots, MenuSelectInfo } from './types';

defineOptions({
  name: 'ExMenu',
  inheritAttrs: false,
});

defineSlots<ExMenuSlots>();

const props = withDefaults(defineProps<ExMenuProps>(), {
  mode: 'vertical',
  activeKey: undefined,
  defaultActiveKey: undefined,
  openKeys: undefined,
  defaultOpenKeys: undefined,
  accordion: false,
  collapsed: undefined,
  bordered: undefined,
  selectable: true,
  items: () => [],
  searchable: false,
});
const emit = defineEmits<ExMenuEmits>();
const attrs = useAttrs();
const { t } = useLocale('menu');
const siderContext = inject(siderContextKey, null);
const menuRef = ref<HTMLElement | null>(null);
const searchQuery = ref('');
const normalizedMode = computed(() => normalizeMenuMode(props.mode));
const effectiveCollapsed = computed(
  () => props.collapsed ?? siderContext?.collapsed.value ?? false
);
const effectiveBordered = computed(() => props.bordered ?? !siderContext);
const isCollapsed = computed(
  () => normalizedMode.value !== 'horizontal' && effectiveCollapsed.value
);

const activeState = useControllableState<string>({
  controlledValue: () => (typeof props.activeKey === 'string' ? props.activeKey : undefined),
  defaultValue: () => (typeof props.defaultActiveKey === 'string' ? props.defaultActiveKey : ''),
  onChange: key => emit('update:activeKey', key),
});
const activeKey = computed(() => activeState.value.value);

const validatedItems = computed(() => validateMenuItems(props.items));
const itemMap = computed(() => buildMenuItemMap(validatedItems.value));
const registeredSubMenus = new Map<
  symbol,
  { key: Readonly<Ref<string>>; parent: Readonly<Ref<string | null>> }
>();
const subMenuRegistryVersion = ref(0);

const registerSubMenu = (
  key: Readonly<Ref<string>>,
  parent: Readonly<Ref<string | null>>
): (() => void) => {
  const token = Symbol('ex-submenu');
  registeredSubMenus.set(token, { key, parent });
  const stop = watch([key, parent], () => {
    subMenuRegistryVersion.value += 1;
  });
  subMenuRegistryVersion.value += 1;

  return () => {
    stop();
    if (registeredSubMenus.delete(token)) {
      subMenuRegistryVersion.value += 1;
    }
  };
};

const subMenuParentMap = computed(() => {
  void subMenuRegistryVersion.value;
  const map = buildMenuSubMenuParentMap(validatedItems.value);
  for (const record of registeredSubMenus.values()) {
    const key = record.key.value;
    if (!key) continue;
    if (!map.has(key)) map.set(key, record.parent.value);
  }
  return map;
});

const openState = useControllableState<string[]>({
  controlledValue: () =>
    props.openKeys === undefined ? undefined : normalizeMenuKeys(props.openKeys),
  defaultValue: () => {
    const keys = normalizeMenuKeys(props.defaultOpenKeys);
    return props.accordion
      ? normalizeAccordionKeys(keys, buildMenuSubMenuParentMap(validatedItems.value))
      : keys;
  },
  clone: keys => [...keys],
  onChange: keys => {
    const snapshot = [...keys];
    emit('update:openKeys', snapshot);
    emit('open-change', [...snapshot]);
  },
});
const rawOpenKeys = computed(() => normalizeMenuKeys(openState.value.value));
const openKeys = computed(() =>
  props.accordion
    ? normalizeAccordionKeys(rawOpenKeys.value, subMenuParentMap.value)
    : rawOpenKeys.value
);

watch(
  () => props.accordion,
  enabled => {
    if (!enabled || openState.isControlled.value) return;
    const normalized = normalizeAccordionKeys(rawOpenKeys.value, subMenuParentMap.value);
    if (!arraysEqual(normalized, rawOpenKeys.value)) {
      openState.request(normalized);
    }
  }
);
const activeAncestorKeys = computed<ReadonlySet<string>>(() =>
  activeKey.value ? findMenuAncestorKeys(validatedItems.value, activeKey.value) : new Set()
);
const normalizedSearchQuery = computed(() =>
  props.searchable && !isCollapsed.value ? searchQuery.value.trim() : ''
);
const displayItems = computed(() =>
  normalizedSearchQuery.value
    ? filterMenuItems(validatedItems.value, searchQuery.value)
    : validatedItems.value
);
const searchExpandedKeys = computed(() =>
  normalizedSearchQuery.value
    ? collectSearchExpandedKeys(validatedItems.value, normalizedSearchQuery.value)
    : []
);
const effectiveOpenKeys = computed(() =>
  searchExpandedKeys.value.length > 0
    ? Array.from(new Set([...openKeys.value, ...searchExpandedKeys.value]))
    : openKeys.value
);

const menuClasses = computed(() => [
  'ex-menu',
  `ex-menu--${normalizedMode.value}`,
  {
    'ex-menu--collapsed': isCollapsed.value,
    'ex-menu--borderless': !effectiveBordered.value,
    'ex-menu--embedded': Boolean(siderContext),
  },
]);

const OBSOLETE_ATTRS = new Set(['responsive', 'breakpoint', 'arialabel']);
const rootAttrs = computed(() =>
  Object.fromEntries(
    Object.entries(attrs).filter(([key]) => {
      const normalizedKey = key.replace(/-/g, '').toLowerCase();
      return key !== 'aria-label' && key !== 'role' && !OBSOLETE_ATTRS.has(normalizedKey);
    })
  )
);
const resolvedAriaLabel = computed(() => {
  const label = attrs['aria-label'];
  return typeof label === 'string' && label.trim() ? label.trim() : t('menu');
});

const focusables = new Map<string, Readonly<Ref<boolean>>>();
const tabStopKey = ref<string | null>(activeKey.value || null);
let menuMounted = false;
let manualTabStop = false;

const ensureTabStop = (preferActive = false): void => {
  if (preferActive) manualTabStop = false;
  const activeRecord = activeKey.value ? focusables.get(activeKey.value) : undefined;
  if (!manualTabStop && activeRecord && !activeRecord.value) {
    tabStopKey.value = activeKey.value;
    return;
  }

  const currentRecord = tabStopKey.value ? focusables.get(tabStopKey.value) : undefined;
  if (currentRecord && !currentRecord.value) return;
  if (!currentRecord && tabStopKey.value === activeKey.value && !menuMounted) return;

  manualTabStop = false;
  if (activeRecord && !activeRecord.value) {
    tabStopKey.value = activeKey.value;
    return;
  }
  tabStopKey.value =
    Array.from(focusables.entries()).find(([, disabled]) => !disabled.value)?.[0] ?? null;
};

const registerFocusable = (key: string, disabled: Readonly<Ref<boolean>>): (() => void) => {
  focusables.set(key, disabled);
  const stop = watch(disabled, () => ensureTabStop());
  ensureTabStop();

  return () => {
    stop();
    if (focusables.get(key) === disabled) focusables.delete(key);
    ensureTabStop();
  };
};

watch(activeKey, () => ensureTabStop(true));
onMounted(() => {
  menuMounted = true;
  ensureTabStop();
});

const getTabIndex = (key: string, disabled: boolean): 0 | -1 => {
  if (disabled) return -1;
  return tabStopKey.value === key ? 0 : -1;
};

const setTabStop = (key: string): void => {
  const record = focusables.get(key);
  if (record && !record.value) {
    manualTabStop = key !== activeKey.value;
    tabStopKey.value = key;
  }
};

const handleItemClick = (key: string, event: MouseEvent): MenuSelectInfo => {
  setTabStop(key);
  const info: MenuSelectInfo = { key, item: itemMap.value.get(key), event };
  emit('item-click', info);

  if (props.selectable) {
    if (activeKey.value !== key) activeState.request(key);
    emit('select', info);
  }
  return info;
};

const arraysEqual = (first: readonly string[], second: readonly string[]): boolean =>
  first.length === second.length && first.every((key, index) => key === second[index]);

const activeCollapsedPopupKey = ref<string | null>(null);
const notifyCollapsedPopupOpen = (key: string, open: boolean): void => {
  if (open) activeCollapsedPopupKey.value = key;
  else if (activeCollapsedPopupKey.value === key) activeCollapsedPopupKey.value = null;
};
watch(isCollapsed, collapsed => {
  if (!collapsed) activeCollapsedPopupKey.value = null;
});

const handleOpenChange = (key: string, open: boolean): void => {
  const nextKeys = [...openKeys.value];
  const index = nextKeys.indexOf(key);
  if (open && index < 0) nextKeys.push(key);
  else if (!open && index >= 0) nextKeys.splice(index, 1);

  const resolvedKeys = props.accordion
    ? normalizeAccordionKeys(nextKeys, subMenuParentMap.value, open ? key : undefined)
    : nextKeys;

  if (!arraysEqual(resolvedKeys, openKeys.value)) openState.request(resolvedKeys);
};

const handleSearch = (value: InputModelValue): void => {
  const query = typeof value === 'string' ? value : String(value);
  searchQuery.value = query;
  emit('search', query);
};

provide(MENU_INJECTION_KEY, {
  mode: normalizedMode,
  collapsed: isCollapsed,
  accordion: computed(() => props.accordion),
  activeKey,
  activeAncestorKeys,
  openKeys: effectiveOpenKeys,
  activeCollapsedPopupKey,
  tabStopKey,
  registerFocusable,
  registerSubMenu,
  getTabIndex,
  setTabStop,
  handleItemClick,
  handleOpenChange,
  notifyCollapsedPopupOpen,
});

const setActiveKey = (key: string): void => {
  if (typeof key !== 'string' || key.trim() === '') {
    throw new TypeError('Menu activeKey 必须是非空字符串');
  }
  if (activeKey.value !== key) activeState.request(key);
};

const setOpenKeys = (keys: string[]): void => {
  const normalized = normalizeMenuKeys(keys);
  const resolvedKeys = props.accordion
    ? normalizeAccordionKeys(normalized, subMenuParentMap.value)
    : normalized;
  if (!arraysEqual(resolvedKeys, openKeys.value)) openState.request(resolvedKeys);
};

defineExpose<ExMenuExposed>({
  getActiveKey: () => activeKey.value || undefined,
  getOpenKeys: () => [...openKeys.value],
  setActiveKey,
  setOpenKeys,
  getElement: () => menuRef.value,
});
</script>

<style scoped lang="scss" src="./ExMenu.scss"></style>

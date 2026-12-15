<template>
  <li
    ref="subMenuRef"
    v-bind="rootAttrs"
    :class="subMenuClasses"
    role="none"
  >
    <ExDropdown
      v-if="isPopupTrigger"
      :visible="isOpen"
      trigger="hover"
      :placement="resolvedPopupPlacement"
      :offset="6"
      @update:visible="handleDropdownVisible"
    >
      <template #default="{ triggerProps }">
        <button
          ref="titleButtonRef"
          v-bind="{ ...actionAttrs, ...triggerProps }"
          type="button"
          class="ex-submenu__title"
          :class="{ 'is-open': isOpen, 'is-active-child': hasActiveDescendant }"
          :disabled="props.disabled"
          role="menuitem"
          aria-haspopup="menu"
          :aria-expanded="isOpen"
          :aria-disabled="props.disabled ? 'true' : undefined"
          :tabindex="tabIndex"
          :data-menu-key="props.itemKey"
          @click="handleTitleClick"
          @focus="handleTitleFocus"
          @keydown="handleTitleKeydown"
        >
          <span class="ex-submenu__content">
            <span
              v-if="hasIcon"
              class="ex-submenu__icon"
            >
              <slot name="icon"></slot>
            </span>
            <span
              v-else-if="isCollapsedTop && monogramLabel"
              class="ex-submenu__monogram"
              aria-hidden="true"
            >
              {{ monogramLabel }}
            </span>
            <span class="ex-submenu__label">
              <slot name="title">{{ props.title }}</slot>
            </span>
            <span
              class="ex-submenu__arrow"
              :class="{ 'is-open': isOpen, 'is-active-child': hasActiveDescendant }"
              aria-hidden="true"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
              >
                <path
                  d="M4 6L8 10L12 6"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </span>
          </span>
        </button>
      </template>

      <template #menu>
        <ul
          ref="submenuListRef"
          class="ex-submenu__list ex-submenu__list--popup"
          role="none"
          aria-orientation="vertical"
          data-ex-menu-list
          @keydown="handleListKeydown"
        >
          <li
            v-if="isCollapsedTop"
            class="ex-submenu__popup-header"
            role="presentation"
          >
            <slot name="title">{{ props.title }}</slot>
          </li>
          <slot></slot>
        </ul>
      </template>
    </ExDropdown>

    <template v-else>
      <button
        ref="titleButtonRef"
        v-bind="actionAttrs"
        type="button"
        class="ex-submenu__title"
        :class="{ 'is-open': isOpen, 'is-active-child': hasActiveDescendant }"
        :disabled="props.disabled"
        role="menuitem"
        aria-haspopup="menu"
        :aria-expanded="isOpen"
        :aria-controls="submenuId"
        :aria-disabled="props.disabled ? 'true' : undefined"
        :tabindex="tabIndex"
        :data-menu-key="props.itemKey"
        @click="handleTitleClick"
        @focus="handleTitleFocus"
        @keydown="handleTitleKeydown"
      >
        <span class="ex-submenu__content">
          <span
            v-if="hasIcon"
            class="ex-submenu__icon"
          >
            <slot name="icon"></slot>
          </span>
          <span class="ex-submenu__label">
            <slot name="title">{{ props.title }}</slot>
          </span>
          <span
            class="ex-submenu__arrow"
            :class="{ 'is-open': isOpen }"
            aria-hidden="true"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
            >
              <path
                d="M4 6L8 10L12 6"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </span>
        </span>
      </button>

      <div
        class="ex-submenu__collapse"
        :class="{ 'ex-submenu__collapse--open': inlineOpen }"
        :aria-hidden="inlineOpen ? undefined : 'true'"
        :inert="inlineOpen ? undefined : true"
      >
        <div class="ex-submenu__collapse-inner">
          <ul
            :id="submenuId"
            ref="submenuListRef"
            class="ex-submenu__list"
            role="menu"
            aria-orientation="vertical"
            data-ex-menu-list
            @keydown="handleListKeydown"
          >
            <slot></slot>
          </ul>
        </div>
      </div>
    </template>
  </li>
</template>

<script setup lang="ts">
import {
  computed,
  inject,
  nextTick,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  provide,
  ref,
  useAttrs,
  useId,
  watch,
} from 'vue';
import ExDropdown from '../dropdown/ExDropdown.vue';
import { hasRenderableContent } from '../../utils/vnode';
import { useRenderComputed } from '../../composables/useRenderComputed';
import {
  MENU_ACTIVE_ANCESTOR_KEY,
  MENU_BRANCH_VISIBLE_KEY,
  MENU_INJECTION_KEY,
  MENU_POPUP_CONTEXT_KEY,
  MENU_SUBMENU_PARENT_KEY,
} from './context';
import { registerOverlayEscapeBoundary } from '../../composables/overlay-manager';
import { isComposingKeyboardEvent } from '../../utils/keyboard';
import {
  extractMenuLabelText,
  getDirectMenuActions,
  getMenuMonogram,
  moveMenuFocus,
} from './menu-utils';
import type { ExSubMenuEmits, ExSubMenuExposed, ExSubMenuProps, ExSubMenuSlots } from './types';

defineOptions({
  name: 'ExSubMenu',
  inheritAttrs: false,
});

const slots = defineSlots<ExSubMenuSlots>();

const props = withDefaults(defineProps<ExSubMenuProps>(), {
  disabled: false,
  popupPlacement: undefined,
});
const emit = defineEmits<ExSubMenuEmits>();
const attrs = useAttrs();
const menuContext = inject(MENU_INJECTION_KEY, null);
const parentBranch = inject(MENU_BRANCH_VISIBLE_KEY, null);
const popupContext = inject(MENU_POPUP_CONTEXT_KEY, null);
const parentReportActive = inject(MENU_ACTIVE_ANCESTOR_KEY, null);
const parentSubMenuKey = inject(MENU_SUBMENU_PARENT_KEY, null);
const currentItemKey = computed(() => props.itemKey);
const resolvedParentSubMenuKey = computed(() => parentSubMenuKey?.value ?? null);
provide(MENU_SUBMENU_PARENT_KEY, currentItemKey);
const activeDescendants = new Set<symbol>();
const activeDescendantCount = ref(0);
const hasActiveDescendant = computed(
  () =>
    activeDescendantCount.value > 0 ||
    Boolean(menuContext?.activeAncestorKeys?.value.has(props.itemKey))
);
const reportActiveDescendant = (token: symbol, active: boolean): void => {
  if (active) activeDescendants.add(token);
  else activeDescendants.delete(token);
  activeDescendantCount.value = activeDescendants.size;
  parentReportActive?.(token, active);
};
provide(MENU_ACTIVE_ANCESTOR_KEY, reportActiveDescendant);
onBeforeUnmount(() => {
  for (const token of activeDescendants) {
    parentReportActive?.(token, false);
  }
  activeDescendants.clear();
});
const ancestorVisible = computed(() => parentBranch?.value ?? true);
const subMenuRef = ref<HTMLLIElement | null>(null);
const titleButtonRef = ref<HTMLButtonElement | null>(null);
const submenuListRef = ref<HTMLUListElement | null>(null);
const internalOpen = ref(false);
const collapsedPopupOpen = ref(false);
const openedByHover = ref(false);
const pendingFocus = ref<'first' | 'last' | null>(null);
const submenuId = `ex-submenu-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

const isHorizontal = computed(
  () =>
    !parentBranch && !popupContext?.insidePopup.value && menuContext?.mode.value === 'horizontal'
);
const isCollapsedTop = computed(() =>
  Boolean(!parentBranch && !popupContext?.insidePopup.value && menuContext?.collapsed.value)
);
const isPopupTrigger = computed(() => isHorizontal.value || isCollapsedTop.value);
const resolvedPopupPlacement = computed(
  () => props.popupPlacement ?? (isCollapsedTop.value ? 'right-start' : 'bottom-start')
);

watch(isCollapsedTop, collapsed => {
  if (!collapsed) menuContext?.notifyCollapsedPopupOpen(props.itemKey, false);
  collapsedPopupOpen.value = false;
  openedByHover.value = false;
});

watch(
  () => menuContext?.activeCollapsedPopupKey.value,
  activeKey => {
    if (
      isCollapsedTop.value &&
      menuContext?.accordion.value &&
      collapsedPopupOpen.value &&
      activeKey !== props.itemKey
    ) {
      collapsedPopupOpen.value = false;
      openedByHover.value = false;
      emit('open-change', false);
    }
  }
);

const isOpen = computed(() => {
  if (isCollapsedTop.value) return collapsedPopupOpen.value;
  return menuContext ? menuContext.openKeys.value.includes(props.itemKey) : internalOpen.value;
});
const inlineOpen = computed(
  () => isOpen.value && (!menuContext?.collapsed.value || Boolean(popupContext?.insidePopup.value))
);
provide(
  MENU_BRANCH_VISIBLE_KEY,
  computed(() => ancestorVisible.value && (isPopupTrigger.value ? isOpen.value : inlineOpen.value))
);
provide(MENU_POPUP_CONTEXT_KEY, {
  insidePopup: computed(() => isPopupTrigger.value || Boolean(popupContext?.insidePopup.value)),
  closePopup: () => {
    if (isPopupTrigger.value) {
      if (submenuListRef.value?.contains(document.activeElement)) closeAndRestoreFocus();
      else requestOpen(false);
    } else {
      popupContext?.closePopup();
    }
  },
});
const hasIcon = useRenderComputed(() => hasRenderableContent(slots.icon?.()));
const monogramLabel = computed(() => {
  const slotText = extractMenuLabelText(slots.title?.()).trim();
  return getMenuMonogram(slotText || props.title);
});
const tabIndex = computed(() =>
  menuContext ? menuContext.getTabIndex(props.itemKey, disabled.value) : disabled.value ? -1 : 0
);
const subMenuClasses = computed(() => [
  'ex-submenu',
  {
    'ex-submenu--open': isOpen.value,
    'ex-submenu--active-child': hasActiveDescendant.value,
    'ex-submenu--disabled': props.disabled,
    'ex-submenu--collapsed': isCollapsedTop.value,
    'ex-submenu--popup': isPopupTrigger.value,
    'ex-submenu--has-icon': hasIcon.value,
    'ex-submenu--horizontal': isHorizontal.value,
  },
]);

const actionAttrs = computed(() =>
  Object.fromEntries(
    Object.entries(attrs).filter(([key]) => key === 'title' || key.startsWith('aria-'))
  )
);
const rootAttrs = computed(() =>
  Object.fromEntries(
    Object.entries(attrs).filter(
      ([key]) =>
        key !== 'title' &&
        !key.startsWith('aria-') &&
        !['role', 'tabindex', 'disabled'].includes(key)
    )
  )
);

let unregisterFocusable: (() => void) | undefined;
let unregisterSubMenu: (() => void) | undefined;
const disabled = computed(() => props.disabled || !ancestorVisible.value);
onBeforeMount(() => {
  unregisterFocusable = menuContext?.registerFocusable(props.itemKey, disabled);
  unregisterSubMenu = menuContext?.registerSubMenu(currentItemKey, resolvedParentSubMenuKey);
});
onBeforeUnmount(() => {
  unregisterFocusable?.();
  unregisterSubMenu?.();
});
watch(
  () => props.itemKey,
  () => {
    unregisterFocusable?.();
    unregisterFocusable = menuContext?.registerFocusable(props.itemKey, disabled);
  }
);
let unregisterEscape: (() => void) | undefined;
onMounted(() => {
  if (subMenuRef.value)
    unregisterEscape = registerOverlayEscapeBoundary(
      subMenuRef.value,
      () => !isPopupTrigger.value && isOpen.value && ancestorVisible.value,
      closeAndRestoreFocus
    );
});
onBeforeUnmount(() => unregisterEscape?.());

const focusBoundaryItem = (boundary: 'first' | 'last'): void => {
  const list = submenuListRef.value;
  if (!list) return;
  const actions = getDirectMenuActions(list);
  const target = boundary === 'first' ? actions[0] : actions[actions.length - 1];
  if (!target) return;
  target.focus({ preventScroll: true });
  const key = target.dataset.menuKey;
  if (key) menuContext?.setTabStop(key);
};

watch(isOpen, open => {
  if (!open || !pendingFocus.value) return;
  const boundary = pendingFocus.value;
  pendingFocus.value = null;
  nextTick(() => focusBoundaryItem(boundary));
});

const requestOpen = (open: boolean): boolean => {
  if (open && props.disabled) return false;
  if (!open) openedByHover.value = false;
  if (isOpen.value === open) return false;

  if (isCollapsedTop.value) {
    collapsedPopupOpen.value = open;
    menuContext?.notifyCollapsedPopupOpen(props.itemKey, open);
  } else if (menuContext) {
    menuContext.handleOpenChange(props.itemKey, open);
  } else {
    internalOpen.value = open;
  }
  emit('open-change', open);
  return true;
};

const handleDropdownVisible = (visible: boolean): void => {
  if (visible && !isOpen.value) {
    openedByHover.value = true;
  } else if (!visible) {
    openedByHover.value = false;
  }
  requestOpen(visible);
};

const handleTitleClick = (event: MouseEvent): void => {
  if (props.disabled) return;
  emit('title-click', props.itemKey, event);
  // 鼠标移入触发 hover 展开后紧接的点击视为确认固定弹层，避免点击瞬间把刚悬停展开的菜单关闭。
  if (isPopupTrigger.value && isOpen.value && openedByHover.value) {
    openedByHover.value = false;
    return;
  }
  openedByHover.value = false;
  requestOpen(!isOpen.value);
};

const handleTitleFocus = (): void => {
  menuContext?.setTabStop(props.itemKey);
};

const moveTitleFocus = (direction: 'next' | 'previous' | 'first' | 'last'): boolean => {
  const title = titleButtonRef.value;
  if (!title) return false;
  const target = moveMenuFocus(title, direction);
  const key = target?.dataset.menuKey;
  if (key) menuContext?.setTabStop(key);
  return target !== null && target !== title;
};

const openAndFocus = (boundary: 'first' | 'last'): void => {
  pendingFocus.value = boundary;
  if (!requestOpen(true) && isOpen.value) {
    pendingFocus.value = null;
    nextTick(() => focusBoundaryItem(boundary));
  }
};

const closeAndRestoreFocus = (): void => {
  requestOpen(false);
  pendingFocus.value = null;
  nextTick(() => titleButtonRef.value?.focus({ preventScroll: true }));
};

const handleTitleKeydown = (event: KeyboardEvent): void => {
  if (props.disabled || event.defaultPrevented || isComposingKeyboardEvent(event)) return;

  if (isPopupTrigger.value && (event.key === 'Enter' || event.key === ' ')) {
    // 取消按钮的合成点击，Dropdown 同样会尊重 defaultPrevented。
    event.preventDefault();
    if (isOpen.value) closeAndRestoreFocus();
    else openAndFocus('first');
    return;
  }

  if (event.key === 'Home' || event.key === 'End') {
    if (moveTitleFocus(event.key === 'Home' ? 'first' : 'last')) event.preventDefault();
    return;
  }

  if (isHorizontal.value && ['ArrowRight', 'Right', 'ArrowLeft', 'Left'].includes(event.key)) {
    const direction = ['ArrowRight', 'Right'].includes(event.key) ? 'next' : 'previous';
    if (moveTitleFocus(direction)) event.preventDefault();
    return;
  }

  if (['ArrowDown', 'Down'].includes(event.key)) {
    event.preventDefault();
    if (isHorizontal.value || !moveTitleFocus('next')) openAndFocus('first');
    return;
  }
  if (['ArrowUp', 'Up'].includes(event.key)) {
    event.preventDefault();
    if (isHorizontal.value || !moveTitleFocus('previous')) openAndFocus('last');
    return;
  }
  if (!isHorizontal.value && ['ArrowRight', 'Right'].includes(event.key)) {
    event.preventDefault();
    openAndFocus('first');
    return;
  }
  if (!isHorizontal.value && ['ArrowLeft', 'Left'].includes(event.key)) {
    if (isOpen.value) {
      event.preventDefault();
      event.stopPropagation();
      closeAndRestoreFocus();
    }
    return;
  }
  if (['Escape', 'Esc'].includes(event.key) && isOpen.value) {
    event.preventDefault();
    event.stopPropagation();
    closeAndRestoreFocus();
  }
};

const handleListKeydown = (event: KeyboardEvent): void => {
  if (event.defaultPrevented || isComposingKeyboardEvent(event)) return;
  if (!['Escape', 'Esc', 'ArrowLeft', 'Left'].includes(event.key)) return;
  event.preventDefault();
  event.stopPropagation();
  closeAndRestoreFocus();
};

defineExpose<ExSubMenuExposed>({
  isOpen: () => isOpen.value,
  toggle: () => {
    if (!props.disabled) requestOpen(!isOpen.value);
  },
  open: () => {
    if (!props.disabled) requestOpen(true);
  },
  close: () => requestOpen(false),
  getElement: () => subMenuRef.value,
});
</script>

<style scoped lang="scss" src="./ExSubMenu.scss"></style>

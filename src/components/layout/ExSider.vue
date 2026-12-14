<template>
  <Teleport
    :disabled="!isOverlayVisible"
    to="body"
  >
    <button
      v-if="isOverlayVisible"
      type="button"
      tabindex="-1"
      class="ex-sider__mask"
      :data-theme="configTheme"
      :class="{ 'is-no-animation': !globalAnimation }"
      :style="maskStyles"
      :aria-label="locale.collapse"
      @click="requestCollapsed(true, 'mask')"
    ></button>
    <aside
      v-bind="$attrs"
      ref="siderRef"
      :class="siderClasses"
      :style="siderStyles"
      :data-theme="isOverlayVisible ? configTheme : $attrs['data-theme']"
      :aria-label="resolvedAriaLabel"
      :role="isOverlayVisible ? 'dialog' : undefined"
      :aria-modal="isOverlayVisible ? 'true' : undefined"
      :hidden="isOverlayOpen && !isOverlayVisible"
      :tabindex="isOverlayVisible ? -1 : undefined"
    >
      <div
        :id="contentId"
        class="ex-sider__content"
        :hidden="isContentHidden"
        :inert="isZeroWidth ? true : undefined"
      >
        <slot></slot>
      </div>

      <button
        v-if="collapsible && trigger"
        type="button"
        :class="['ex-sider__trigger', `ex-sider__trigger--${trigger}`]"
        :aria-label="collapsed ? locale.expand : locale.collapse"
        :aria-expanded="!collapsed"
        :aria-controls="contentId"
        @click="toggle"
      >
        <slot
          name="trigger"
          :collapsed="collapsed"
          :broken="isBroken"
        >
          <span
            class="ex-sider__trigger-icon"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <polyline
                v-if="position === 'left'"
                :points="collapsed ? '9 18 15 12 9 6' : '15 18 9 12 15 6'"
              />
              <polyline
                v-else
                :points="collapsed ? '15 18 9 12 15 6' : '9 18 15 12 9 6'"
              />
            </svg>
          </span>
        </slot>
      </button>
    </aside>
  </Teleport>
</template>

<script setup lang="ts">
import {
  computed,
  inject,
  nextTick,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  provide,
  ref,
  watch,
} from 'vue';
import { useOverlay } from '../../composables/useOverlay';
import { useControllableState } from '../../composables/useControllableState';
import { useLocale } from '../../locale';
import { generateId } from '../../utils/id';
import {
  useAnimation,
  useConfigTheme,
  useNeonEffect,
  useZIndexLayer,
  useThemeOverrides,
} from '../config-provider/composables';
import { layoutContextKey, siderContextKey } from './context';
import {
  getSiderBreakpointQuery,
  isZeroLayoutLength,
  normalizeLayoutLength,
  normalizeTransitionDuration,
} from './layout-utils';
import type { ExSiderEmits, ExSiderExposed, ExSiderProps, SiderCollapseSource } from './types';

defineOptions({
  name: 'ExSider',
  inheritAttrs: false,
});

const props = withDefaults(defineProps<ExSiderProps>(), {
  width: 256,
  collapsedWidth: 80,
  collapsed: undefined,
  defaultCollapsed: false,
  collapsible: false,
  trigger: 'bottom',
  position: 'left',
  neonBorder: undefined,
  blur: false,
  transitionDuration: 300,
  ariaLabel: '',
});
const emit = defineEmits<ExSiderEmits>();

const siderRef = ref<HTMLElement>();
const isBroken = ref(false);
const contentId = generateId('ex-sider-content');
const layoutContext = inject(layoutContextKey, null);
const { t } = useLocale('layout');
const globalNeonEffect = useNeonEffect();
const globalAnimation = useAnimation();
const configTheme = useConfigTheme();
const overlayZIndex = useZIndexLayer('overlay');
const themeOverrides = useThemeOverrides();

// 未传 collapsed 时由内部状态管理；受控模式只向外请求变更。
const collapsedState = useControllableState<boolean>({
  controlledValue: () => props.collapsed,
  defaultValue: () => props.defaultCollapsed,
  onChange: value => emit('update:collapsed', value),
});
const collapsed = collapsedState.value;
provide(siderContextKey, { collapsed });
const isOverlayOpen = computed(() => isBroken.value && !collapsed.value);

const locale = computed(() => ({
  label: t('sider.label'),
  expand: t('sider.expand'),
  collapse: t('sider.collapse'),
}));
const resolvedAriaLabel = computed(() => props.ariaLabel.trim() || locale.value.label);
const activeWidth = computed(() =>
  normalizeLayoutLength(
    collapsed.value ? props.collapsedWidth : props.width,
    collapsed.value ? 80 : 256
  )
);
const isZeroWidth = computed(() => collapsed.value && isZeroLayoutLength(activeWidth.value));
const isContentHidden = ref(isZeroWidth.value);
let contentHideTimer: number | undefined;
let contentTransitionListener: ((event: TransitionEvent) => void) | null = null;

const clearContentHideWaiters = (): void => {
  if (contentHideTimer !== undefined && typeof window !== 'undefined') {
    window.clearTimeout(contentHideTimer);
  }
  contentHideTimer = undefined;
  if (siderRef.value && contentTransitionListener) {
    siderRef.value.removeEventListener('transitionend', contentTransitionListener);
  }
  contentTransitionListener = null;
};

watch(isZeroWidth, zero => {
  clearContentHideWaiters();
  if (!zero) {
    isContentHidden.value = false;
    return;
  }
  const duration = globalAnimation.value
    ? normalizeTransitionDuration(props.transitionDuration, 300)
    : 0;
  const reducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!mounted || duration === 0 || reducedMotion || typeof window === 'undefined') {
    isContentHidden.value = true;
    return;
  }
  const finishHide = () => {
    clearContentHideWaiters();
    if (isZeroWidth.value) isContentHidden.value = true;
  };
  if (siderRef.value) {
    contentTransitionListener = (event: TransitionEvent) => {
      if (event.target === siderRef.value && event.propertyName === 'width') finishHide();
    };
    siderRef.value.addEventListener('transitionend', contentTransitionListener);
  }
  contentHideTimer = window.setTimeout(finishHide, duration + 40);
});

const siderClasses = computed(() => [
  'ex-sider',
  `ex-sider--${props.position}`,
  {
    'ex-sider--collapsed': collapsed.value,
    'ex-sider--broken': isBroken.value,
    'ex-sider--overlay': isOverlayVisible.value,
    'ex-sider--zero-width': isZeroWidth.value,
    'ex-sider--neon-border': props.neonBorder ?? globalNeonEffect.value,
    'ex-sider--blur': props.blur,
    'ex-sider--no-animation': !globalAnimation.value,
    'ex-no-animation': isOverlayVisible.value && !globalAnimation.value,
    'ex-no-neon': isOverlayVisible.value && !globalNeonEffect.value,
    [`ex-sider--trigger-${props.trigger}`]: props.collapsible && Boolean(props.trigger),
  },
]);
const siderStyles = computed<Record<string, string>>(() => {
  const styles: Record<string, string> = {
    ...themeOverrides.value,
    '--ex-sider-width': activeWidth.value,
    '--ex-sider-transition-duration':
      normalizeTransitionDuration(props.transitionDuration, 300) + 'ms',
  };
  if (isOverlayVisible.value) styles.zIndex = String(overlay.zIndex.value);
  return styles;
});
const maskStyles = computed<Record<string, string>>(() => ({
  ...themeOverrides.value,
  zIndex: String(overlay.zIndex.value - 1),
}));

const requestCollapsed = (value: boolean, source: SiderCollapseSource): void => {
  if (source !== 'responsive') collapsedByResponsive = false;
  if (value === collapsed.value) return;
  collapsedState.request(value);
  emit('collapse', value, source);
};

const toggle = (): void => requestCollapsed(!collapsed.value, 'trigger');
let suppressBreakpointRestore = false;
const overlay = useOverlay({
  active: () => isOverlayOpen.value,
  scopeActive: () => !isBroken.value || !collapsed.value,
  container: siderRef,
  zIndex: () => overlayZIndex.value,
  onEscape: () => requestCollapsed(true, 'mask'),
  restoreFocus: () => !suppressBreakpointRestore,
});
const isOverlayVisible = overlay.active;
let internalOpener: HTMLElement | null = null;
let restoredBeforeMove: HTMLElement | null = null;

watch(isOverlayVisible, opened => {
  const focused = document.activeElement;
  if (opened) {
    internalOpener =
      focused instanceof HTMLElement && siderRef.value?.contains(focused) ? focused : null;
  } else {
    // 窗口放宽自动退出浮层时不跨模式抢焦点，仅在用户主动闭合且打开器来自侧栏内部时恢复。
    restoredBeforeMove =
      !suppressBreakpointRestore && focused === internalOpener ? internalOpener : null;
    internalOpener = null;
  }
});
onUpdated(() => {
  // Teleport 移动包含焦点的节点会让浏览器回到 body，布局更新后恢复同一节点。
  if (restoredBeforeMove?.isConnected && document.activeElement === document.body) {
    restoredBeforeMove.focus({ preventScroll: true });
  }
  restoredBeforeMove = null;
});

let mediaQuery: MediaQueryList | null = null;
let mediaChangeListener: ((event: MediaQueryListEvent) => void) | null = null;
let breakpointInitialized = false;
let mounted = false;
let unregisterSider: (() => void) | null = null;
let collapsedByResponsive = false;

const detachMediaQuery = (): void => {
  if (mediaQuery && mediaChangeListener) {
    if (typeof mediaQuery.removeEventListener === 'function') {
      mediaQuery.removeEventListener('change', mediaChangeListener);
    } else {
      mediaQuery.removeListener(mediaChangeListener);
    }
  }
  mediaQuery = null;
  mediaChangeListener = null;
  breakpointInitialized = false;
};

const applyBreakpointMatches = (matches: boolean): void => {
  const broken = !matches;
  if (breakpointInitialized && broken === isBroken.value) return;
  breakpointInitialized = true;
  const exitingOverlay = !broken && isOverlayVisible.value;
  if (exitingOverlay) {
    // 窗口由窄变宽离开浮层模式时禁止把焦点拉回旧开启器，并在本次响应式冲洗完成后复位标记。
    suppressBreakpointRestore = true;
  }
  isBroken.value = broken;
  if (exitingOverlay) {
    void nextTick(() => {
      suppressBreakpointRestore = false;
    });
  }
  emit('breakpoint', broken);
  if (broken && !collapsed.value) {
    collapsedByResponsive = true;
    requestCollapsed(true, 'responsive');
  } else if (!broken && collapsedByResponsive) {
    collapsedByResponsive = false;
    requestCollapsed(false, 'responsive');
  }
};

const setupBreakpoint = (): void => {
  const wasBroken = isBroken.value;
  detachMediaQuery();

  if (
    !props.breakpoint ||
    typeof window === 'undefined' ||
    typeof window.matchMedia !== 'function'
  ) {
    if (wasBroken) {
      isBroken.value = false;
      emit('breakpoint', false);
    }
    return;
  }

  const query = getSiderBreakpointQuery(props.breakpoint);
  if (!query) return;
  mediaQuery = window.matchMedia(query);
  applyBreakpointMatches(mediaQuery.matches);
  mediaChangeListener = event => applyBreakpointMatches(event.matches);
  if (typeof mediaQuery.addEventListener === 'function') {
    mediaQuery.addEventListener('change', mediaChangeListener);
  } else {
    mediaQuery.addListener(mediaChangeListener);
  }
};

watch(
  () => props.breakpoint,
  () => {
    if (mounted) setupBreakpoint();
  }
);

onMounted(() => {
  mounted = true;
  if (siderRef.value) unregisterSider = layoutContext?.registerSider(siderRef.value) ?? null;
  setupBreakpoint();
});

onBeforeUnmount(() => {
  mounted = false;
  clearContentHideWaiters();
  detachMediaQuery();
  unregisterSider?.();
  unregisterSider = null;
});

const getElement = (): HTMLElement | null => siderRef.value ?? null;

defineExpose<ExSiderExposed>({ getElement, toggle });
</script>

<style scoped lang="scss">
@use '../../styles/mixins' as *;
@use '../../styles/effect-boundary' as *;
@use '../../styles/performance' as *;

.ex-sider {
  position: relative;
  box-sizing: border-box;
  flex: 0 0 var(--ex-sider-width);
  width: var(--ex-sider-width);
  min-width: var(--ex-sider-width);
  max-width: var(--ex-sider-width);
  min-height: 0;
  overflow: visible;
  color: var(--ex-color-text-primary);
  font-family: var(--ex-font-secondary);
  background: var(--ex-color-bg-secondary);
  transition:
    width var(--ex-sider-transition-duration) var(--ex-motion-ease-out),
    min-width var(--ex-sider-transition-duration) var(--ex-motion-ease-out),
    max-width var(--ex-sider-transition-duration) var(--ex-motion-ease-out),
    flex-basis var(--ex-sider-transition-duration) var(--ex-motion-ease-out),
    transform var(--ex-sider-transition-duration) var(--ex-motion-ease-out);

  &--left {
    order: -1;
    border-right: 1px solid var(--ex-color-border-primary);
  }

  &--right {
    order: 1;
    border-left: 1px solid var(--ex-color-border-primary);
  }

  &__content {
    box-sizing: border-box;
    height: 100%;
    overflow: auto;
    @include custom-scrollbar(6px);
  }

  &--trigger-top &__content {
    padding-top: 48px;
  }

  &--trigger-bottom &__content {
    padding-bottom: 48px;
  }

  &__trigger {
    position: absolute;
    right: 0;
    left: 0;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 48px;
    padding: 0;
    color: var(--ex-color-text-secondary);
    background: var(--ex-color-bg-tertiary);
    border: 0;
    border-top: 1px solid var(--ex-color-border-primary);
    cursor: pointer;
    transition:
      color var(--ex-motion-duration-fast) var(--ex-motion-ease-in-out),
      background-color var(--ex-motion-duration-fast) var(--ex-motion-ease-in-out);

    @media (hover: hover) {
      &:hover {
        color: var(--ex-color-primary-hover);
        background: var(--ex-color-bg-active);
      }
    }

    &:focus-visible {
      outline: 2px solid var(--ex-color-border-focus);
      outline-offset: -3px;
    }

    &--top {
      top: 0;
      border-top: 0;
      border-bottom: 1px solid var(--ex-color-border-primary);
    }

    &--bottom {
      bottom: 0;
    }
  }

  &__trigger-icon {
    display: inline-flex;
    width: 20px;
    height: 20px;
    align-items: center;
    justify-content: center;

    svg {
      width: 100%;
      height: 100%;
    }
  }

  &--collapsed &__content {
    overflow: hidden;
  }

  &--zero-width &__trigger {
    width: 40px;
    height: 40px;
    border: 1px solid var(--ex-color-border-control);
    border-radius: 0 var(--ex-radius-base) var(--ex-radius-base) 0;
  }

  &--zero-width.ex-sider--left &__trigger {
    right: -40px;
    left: auto;
  }

  &--zero-width.ex-sider--right &__trigger {
    right: auto;
    left: -40px;
    border-radius: var(--ex-radius-base) 0 0 var(--ex-radius-base);
  }

  &--neon-border.ex-sider--left {
    border-right-color: var(--ex-color-primary);
    box-shadow: 2px 0 8px var(--ex-glow-color, var(--ex-color-primary-alpha-20));
  }

  &--neon-border.ex-sider--right {
    border-left-color: var(--ex-color-primary);
    box-shadow: -2px 0 8px var(--ex-glow-color, var(--ex-color-primary-alpha-20));
  }

  &--blur {
    background: var(--ex-color-bg-secondary-alpha-80);
    @include optimized-backdrop-blur(12px);
  }

  &--overlay {
    position: fixed;
    top: 0;
    bottom: 0;
    z-index: var(--ex-z-overlay);
    box-shadow: var(--ex-shadow-lg);
  }

  &--overlay.ex-sider--left {
    left: 0;
  }

  &--overlay.ex-sider--right {
    right: 0;
  }

  &--no-animation {
    transition: none;
  }
}

.ex-sider.ex-no-neon {
  @include effect-boundary {
    box-shadow: none !important;
    text-shadow: none !important;
    filter: none !important;
  }
}

.ex-sider.ex-no-animation {
  @include effect-boundary {
    transition: none !important;
    animation: none !important;
  }
}

.ex-sider__mask {
  position: fixed;
  inset: 0;
  z-index: calc(var(--ex-z-overlay) - 1);
  width: 100%;
  height: 100%;
  padding: 0;
  background: var(--ex-color-black-alpha-50);
  border: 0;
  cursor: default;
  animation: ex-sider-mask-in var(--ex-motion-duration-base) var(--ex-motion-ease-out);
  @include optimized-backdrop-blur(4px, null);

  &.is-no-animation {
    animation: none;
  }

  &:focus-visible {
    outline: 2px solid var(--ex-color-border-focus);
    outline-offset: -2px;
  }
}

@media (pointer: coarse) {
  .ex-sider--zero-width .ex-sider__trigger {
    width: 44px;
    height: 44px;
  }

  .ex-sider--zero-width.ex-sider--left .ex-sider__trigger {
    right: -44px;
  }

  .ex-sider--zero-width.ex-sider--right .ex-sider__trigger {
    left: -44px;
  }
}

@keyframes ex-sider-mask-in {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ex-sider,
  .ex-sider__mask {
    transition: none;
    animation: none;
  }
}

@media (forced-colors: active) {
  .ex-sider {
    color: CanvasText;
    background: Canvas;
    border-color: CanvasText;
    box-shadow: none;

    &--blur {
      background: Canvas;
      backdrop-filter: none;
    }

    &--neon-border.ex-sider--left,
    &--neon-border.ex-sider--right {
      border-color: Highlight;
      box-shadow: none;
    }

    &--overlay {
      box-shadow: none;
    }
  }

  .ex-sider__trigger {
    color: CanvasText;
    background: Canvas;
    border-color: CanvasText;

    &:focus-visible {
      outline-color: Highlight;
    }
  }

  .ex-sider__mask {
    forced-color-adjust: none;
    background: rgba(0, 0, 0, 0.72);
    backdrop-filter: none;
  }
}
</style>

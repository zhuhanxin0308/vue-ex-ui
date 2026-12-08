<template>
  <Teleport
    to="body"
    :disabled="!appendToBody"
  >
    <Transition
      name="ex-dialog-fade"
      @after-enter="afterEnter"
      @after-leave="afterLeave"
    >
      <div
        v-if="shouldRender"
        v-show="overlayActive"
        class="ex-dialog-wrapper"
        :class="wrapperClasses"
        :data-theme="configTheme"
        :style="wrapperStyles"
        @click.self="handleMaskClick"
      >
        <div
          v-if="hasMask"
          class="ex-dialog-modal"
          :class="modalClass"
          @click="handleMaskClick"
        ></div>

        <Transition name="ex-dialog-zoom">
          <div
            v-if="shouldRender"
            v-show="overlayActive"
            class="ex-dialog-frame"
            :class="dialogFrameClasses"
          >
            <div
              ref="dialogContainerRef"
              v-bind="panelAttrs"
              class="ex-dialog"
              :class="dialogClasses"
              :role="dialogRole"
              :aria-modal="hasMask ? 'true' : undefined"
              :aria-label="accessibleLabel"
              :aria-labelledby="labelledBy"
              @click.stop
            >
              <div
                v-if="showHeader"
                class="ex-dialog__header"
              >
                <div
                  v-if="hasIcon"
                  class="ex-dialog__icon"
                >
                  <slot name="icon"></slot>
                </div>

                <div
                  v-if="hasTitle"
                  class="ex-dialog__title-wrapper"
                >
                  <h3
                    :id="titleId"
                    class="ex-dialog__title"
                  >
                    <slot name="title">
                      {{ title }}
                    </slot>
                  </h3>
                </div>

                <button
                  v-if="showClose"
                  type="button"
                  class="ex-dialog__close"
                  :aria-label="t('close')"
                  @click="handleClose"
                >
                  <slot name="closeIcon">
                    <slot name="close">
                      <ExIcon
                        icon="close-line"
                        :size="20"
                        aria-hidden="true"
                      />
                    </slot>
                  </slot>
                </button>
              </div>

              <div class="ex-dialog__body">
                <slot></slot>
              </div>

              <div
                v-if="hasFooter"
                class="ex-dialog__footer"
              >
                <slot name="footer">
                  <div class="ex-dialog__footer-actions">
                    <ExButton
                      v-if="showCancel"
                      type="default"
                      @click="handleCancel"
                    >
                      {{ cancelText || t('cancel') }}
                    </ExButton>
                    <ExButton
                      v-if="showConfirm"
                      type="primary"
                      :loading="okLoading ?? confirmLoading"
                      :disabled="confirmDisabled"
                      @click="handleConfirm"
                    >
                      {{ (okText ?? confirmText) || t('confirm') }}
                    </ExButton>
                  </div>
                </slot>
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, ref, useAttrs, useId, watch } from 'vue';
import ExButton from '../button/ExButton.vue';
import ExIcon from '../icon/ExIcon.vue';
import { useLocale } from '../../locale';
import { useOverlay, useOverlayTransition } from '../../composables/useOverlay';
import { useGuardedVisibility } from '../../composables/useGuardedVisibility';
import { useRenderComputed } from '../../composables/useRenderComputed';
import { hasRenderableContent } from '../../utils/vnode';
import {
  useAnimation,
  useGlobalSize,
  useConfigTheme,
  useNeonEffect,
  useThemeOverrides,
  useZIndexLayer,
} from '../config-provider/composables';
import type {
  DialogSize,
  DialogType,
  ExDialogEmits,
  ExDialogExposed,
  ExDialogProps,
  ExDialogSlots,
} from './types';

defineOptions({
  name: 'ExDialog',
  inheritAttrs: false,
});

const globalSize = useGlobalSize();
const props = withDefaults(defineProps<ExDialogProps>(), {
  modelValue: false,
  size: undefined,
  type: 'default',
  showClose: true,
  modal: true,
  mask: undefined,
  closeOnClickModal: true,
  maskClosable: undefined,
  closeOnPressEscape: true,
  showFooter: true,
  showConfirm: true,
  showCancel: true,
  confirmLoading: false,
  okLoading: undefined,
  confirmDisabled: false,
  center: false,
  fullscreen: false,
  lockScroll: true,
  appendToBody: true,
  destroyOnClose: false,
  zIndex: undefined,
});

const emit = defineEmits<ExDialogEmits>();
const slots = defineSlots<ExDialogSlots>();
const hasMask = computed(() => props.mask ?? props.modal);
const attrs = useAttrs();
const { t } = useLocale('dialog');
const baseZIndex = useZIndexLayer('modal');
const configTheme = useConfigTheme();
const neonEffect = useNeonEffect();
const animation = useAnimation();
const themeOverrides = useThemeOverrides();
const dialogContainerRef = ref<HTMLDivElement>();
const titleId = `ex-dialog-title-${useId()}`;
const CONTROLLED_PANEL_ATTRS = new Set(['aria-label', 'aria-labelledby', 'aria-modal', 'role']);

const readTextAttribute = (name: string): string | undefined => {
  const value = attrs[name];
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
};
const nativeAriaLabel = useRenderComputed(() => readTextAttribute('aria-label'));
const nativeLabelledBy = useRenderComputed(() => readTextAttribute('aria-labelledby'));
const dialogRole = useRenderComputed(() =>
  readTextAttribute('role')?.toLowerCase() === 'alertdialog' ? 'alertdialog' : 'dialog'
);
const panelAttrs = useRenderComputed(() =>
  Object.fromEntries(Object.entries(attrs).filter(([key]) => !CONTROLLED_PANEL_ATTRS.has(key)))
);

const { visible, hasOpened, requestOpen, requestClose } = useGuardedVisibility({
  skipRedundantRequests: true,
  modelValue: () => props.modelValue,
  beforeOpen: () => props.beforeOpen,
  beforeClose: () => props.beforeClose,
  requestModelValue: value => emit('update:modelValue', value),
  onOpen: () => emit('open'),
  onClose: () => emit('close'),
  onGuardError: (error, phase) => emit('guardError', error, phase),
});

const shouldRender = computed(
  () => overlayActive.value || (hasOpened.value && !props.destroyOnClose)
);
const hasTitle = useRenderComputed(
  () => Boolean(props.title) || hasRenderableContent(slots.title?.())
);
const hasIcon = useRenderComputed(() => hasRenderableContent(slots.icon?.()));
const accessibleLabel = computed(() => {
  const explicitLabel = props.ariaLabel?.trim() || nativeAriaLabel.value;
  if (explicitLabel) return explicitLabel;
  if (nativeLabelledBy.value || hasTitle.value) return undefined;
  return t('label');
});
const labelledBy = computed(() => {
  if (props.ariaLabel?.trim() || nativeAriaLabel.value) return undefined;
  return nativeLabelledBy.value ?? (hasTitle.value ? titleId : undefined);
});
const showHeader = computed(() => hasTitle.value || hasIcon.value || props.showClose);
const hasFooter = useRenderComputed(
  () =>
    hasRenderableContent(slots.footer?.()) ||
    (props.showFooter && (props.showConfirm || props.showCancel))
);

const wrapperClasses = computed(() => [
  {
    'ex-dialog-wrapper--center': props.center,
    'ex-dialog-wrapper--modeless': !hasMask.value,
    'ex-no-neon': !neonEffect.value,
    'ex-no-animation': !animation.value,
  },
]);
const wrapperStyles = computed(() => ({
  ...themeOverrides.value,
  zIndex: overlayZIndex.value,
}));
const DIALOG_SIZES = new Set<DialogSize>(['small', 'medium', 'large', 'full']);
const DIALOG_TYPES = new Set<DialogType>([
  'default',
  'primary',
  'success',
  'warning',
  'danger',
  'info',
]);
const normalizedSize = computed(() =>
  props.size && DIALOG_SIZES.has(props.size) ? props.size : globalSize.value
);
const normalizedType = computed(() => (DIALOG_TYPES.has(props.type) ? props.type : 'default'));
const dialogFrameClasses = computed(() => [
  `ex-dialog-frame--${normalizedType.value}`,
  {
    'ex-dialog-frame--fullscreen': props.fullscreen,
  },
]);
const dialogClasses = computed(() => [
  `ex-dialog--${normalizedSize.value}`,
  `ex-dialog--${normalizedType.value}`,
  {
    'ex-dialog--fullscreen': props.fullscreen,
    [props.customClass || '']: Boolean(props.customClass),
  },
]);

const { zIndex: overlayZIndex, active: overlayActive } = useOverlay({
  active: () => visible.value,
  container: dialogContainerRef,
  zIndex: () => props.zIndex ?? baseZIndex.value,
  lockScroll: () => hasMask.value && props.lockScroll,
  closeOnEscape: () => props.closeOnPressEscape,
  onEscape: async () => {
    await requestCloseIntent('api');
  },
  trapFocus: () => hasMask.value,
  autoFocus: () => hasMask.value,
  restoreFocus: true,
});

const { afterEnter, afterLeave } = useOverlayTransition(
  overlayActive,
  () => emit('opened'),
  () => emit('closed')
);

type CloseIntent = 'cancel' | 'api';
let pendingCloseIntent: Promise<boolean> | null = null;

/** 所有关闭入口共享同一任务，避免异步守卫期间重复发出取消事件。 */
const requestCloseIntent = (intent: CloseIntent): Promise<boolean> => {
  if (pendingCloseIntent) return pendingCloseIntent;

  if (intent === 'cancel') emit('cancel');
  const operation = requestClose();
  pendingCloseIntent = operation;
  const clearPending = () => {
    if (pendingCloseIntent === operation) pendingCloseIntent = null;
  };
  void operation.then(clearPending, clearPending);
  return operation;
};

watch(
  () => props.modelValue,
  () => {
    pendingCloseIntent = null;
  }
);

const handleMaskClick = () => {
  if (hasMask.value && (props.maskClosable ?? props.closeOnClickModal))
    void requestCloseIntent('api');
};
const handleClose = () => void requestCloseIntent('api');
const handleConfirm = () => emit('confirm');
const handleCancel = () => {
  void requestCloseIntent('cancel');
};

const open = () => {
  pendingCloseIntent = null;
  requestOpen();
};
const close = () => requestCloseIntent('api');
const getElement = () => dialogContainerRef.value ?? null;

defineExpose<ExDialogExposed>({ open, close, getElement });
</script>

<style scoped lang="scss" src="./ExDialog.scss"></style>

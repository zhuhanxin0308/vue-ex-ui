<template>
  <transition
    name="ex-alert-fade"
    @after-leave="handleAfterLeave"
  >
    <div
      v-show="visible"
      :class="alertClasses"
      :style="alertStyles"
      role="alert"
      :aria-live="normalizedType === 'error' ? 'assertive' : 'polite'"
    >
      <div class="ex-alert__surface">
        <!-- 图标 -->
        <div
          v-if="showIcon"
          class="ex-alert__icon"
        >
          <slot name="icon">
            <ExIcon
              v-bind="iconSource"
              :size="20"
              aria-hidden="true"
            />
          </slot>
        </div>

        <!-- 内容区域 -->
        <div class="ex-alert__content">
          <!-- 标题 -->
          <div
            v-if="title || $slots.title"
            class="ex-alert__title"
          >
            <slot name="title">
              {{ title }}
            </slot>
          </div>

          <!-- 描述/默认内容 -->
          <div
            v-if="description || $slots.default"
            class="ex-alert__description"
          >
            <slot>
              {{ description }}
            </slot>
          </div>
        </div>

        <!-- 操作区域 -->
        <div
          v-if="$slots.action"
          class="ex-alert__action"
        >
          <slot name="action" />
        </div>

        <!-- 关闭按钮 -->
        <button
          v-if="closable"
          type="button"
          class="ex-alert__close"
          :aria-label="t('alert.close')"
          @click="handleClose"
        >
          <slot name="close">
            <span
              v-if="closeText"
              class="ex-alert__close-text"
            >
              {{ closeText }}
            </span>
            <ExIcon
              v-else
              v-bind="closeIconSource"
              :size="16"
              aria-hidden="true"
            />
          </slot>
        </button>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import type { AlertVariant, ExAlertProps, ExAlertEmits, ExAlertInstance } from './types';
import ExIcon from '../icon/ExIcon.vue';
import { resolveIconSource } from '../icon/icon-utils';
import { useI18n } from '../../locale';
import { useComponentSize } from '../config-provider/composables';

defineOptions({
  name: 'ExAlert',
});

const props = withDefaults(defineProps<ExAlertProps>(), {
  type: 'info',
  size: undefined, // 使用 ConfigProvider 的默认值
  variant: 'standard',
  showIcon: true,
  closable: false,
  center: false,
  bordered: true,
});

const emit = defineEmits<ExAlertEmits>();

const { t } = useI18n();

// 使用全局尺寸配置
const componentSize = useComponentSize(computed(() => props.size));

const visible = ref(true);

// 图标映射（内置 SVG 图标名）
const iconMap = {
  success: 'checkbox-circle-line',
  info: 'information-line',
  warning: 'error-warning-line',
  error: 'close-circle-line',
};
const ALERT_VARIANTS = new Set<AlertVariant>(['standard', 'filled', 'outlined']);
const normalizedType = computed(() =>
  Object.prototype.hasOwnProperty.call(iconMap, props.type) ? props.type : 'info'
);
const normalizedVariant = computed(() =>
  ALERT_VARIANTS.has(props.variant) ? props.variant : 'standard'
);

const iconSource = computed(() => resolveIconSource(props.icon, iconMap[normalizedType.value]));
const closeIconSource = computed(() => resolveIconSource(props.closeIcon, 'close-line'));

// 样式类
const alertClasses = computed(() => {
  const classes = [
    'ex-alert',
    `ex-alert--${normalizedType.value}`,
    `ex-alert--${componentSize.value}`,
    `ex-alert--${normalizedVariant.value}`,
  ];

  if (props.center) classes.push('ex-alert--center');
  if (!props.bordered) classes.push('ex-alert--borderless');
  if (props.closable) classes.push('ex-alert--closable');
  if (props.customClass) classes.push(props.customClass);

  return classes;
});

const alertStyles = computed(() => {
  return props.customStyle || {};
});

// 事件处理
const handleClose = (event: MouseEvent) => {
  visible.value = false;
  emit('close', event);
};

const handleAfterLeave = () => {
  emit('afterClose');
};

// 暴露方法
const close = () => {
  visible.value = false;
};

defineExpose<ExAlertInstance>({
  close,
});
</script>

<style scoped lang="scss" src="./ExAlert.scss"></style>

<template>
  <li
    v-if="item.type === 'divider'"
    class="ex-menu__divider"
    role="separator"
    :aria-orientation="dividerOrientation"
  ></li>

  <li
    v-else-if="item.type === 'group'"
    class="ex-menu__group"
    role="presentation"
  >
    <div
      v-if="!isCollapsedGroup && item.label"
      class="ex-menu__group-title"
    >
      {{ item.label }}
    </div>
    <div
      v-else-if="isCollapsedGroup"
      class="ex-menu__group-divider"
      aria-hidden="true"
    ></div>
    <ul
      class="ex-menu__group-list"
      role="group"
      :aria-label="item.label"
    >
      <ExMenuNode
        v-for="child in item.children ?? []"
        :key="child.key"
        :item="child"
      />
    </ul>
  </li>

  <ExSubMenu
    v-else-if="item.children?.length"
    :item-key="item.key"
    :title="item.label ?? ''"
    :disabled="item.disabled"
    :popup-placement="item.popupPlacement"
  >
    <template
      v-if="item.icon"
      #icon
    >
      <ExIcon
        :icon="item.icon"
        aria-hidden="true"
      />
    </template>

    <ExMenuNode
      v-for="child in item.children"
      :key="child.key"
      :item="child"
    />
  </ExSubMenu>

  <ExMenuItem
    v-else
    :item-key="item.key"
    :disabled="item.disabled"
    :href="item.href"
    :target="item.target"
    :rel="item.rel"
  >
    <template
      v-if="item.icon"
      #icon
    >
      <ExIcon
        :icon="item.icon"
        aria-hidden="true"
      />
    </template>
    {{ item.label }}
  </ExMenuItem>
</template>

<script setup lang="ts">
import { computed, inject } from 'vue';
import ExIcon from '../icon/ExIcon.vue';
import { MENU_INJECTION_KEY, MENU_POPUP_CONTEXT_KEY } from './context';
import ExMenuItem from './ExMenuItem.vue';
import ExSubMenu from './ExSubMenu.vue';
import type { MenuItem } from './types';

defineOptions({ name: 'ExMenuNode' });

defineProps<{
  item: MenuItem;
}>();

const menuContext = inject(MENU_INJECTION_KEY, null);
const popupContext = inject(MENU_POPUP_CONTEXT_KEY, null);
const isCollapsedGroup = computed(
  () => menuContext?.collapsed.value === true && !popupContext?.insidePopup.value
);
const dividerOrientation = computed<'horizontal' | 'vertical'>(() =>
  menuContext?.mode.value === 'horizontal' && !popupContext?.insidePopup.value
    ? 'vertical'
    : 'horizontal'
);
</script>

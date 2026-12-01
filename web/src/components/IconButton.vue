<script setup lang="ts">
/**
 * 带可见说明的图标按钮。悬停和键盘焦点都显示同一句说明，选中态用 aria-pressed。
 */
import { computed } from "vue";

const props = defineProps<{
  label: string;
  hint: string;
  pressed?: boolean;
  align?: "start" | "end";
  placement?: "top" | "bottom" | "left" | "right" | "bottom-start" | "bottom-end";
  compact?: boolean;
}>();

defineEmits<{ click: [] }>();

const tipPlacement = computed(
  () => props.placement ?? (props.align === "start" ? "bottom-start" : "bottom-end"),
);
</script>

<template>
  <el-tooltip
    :content="hint"
    :placement="tipPlacement"
    :show-after="220"
    :hide-after="0"
    :enterable="false"
    popper-class="icon-btn-tooltip"
  >
    <el-button
      text
      class="icon-btn"
      :class="{ compact }"
      :aria-label="label"
      :aria-pressed="pressed"
      @click="$emit('click')"
    >
      <slot />
    </el-button>
  </el-tooltip>
</template>

<style scoped>
.icon-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  width: 34px;
  height: 34px;
  margin: 0;
  padding: 0;
  border: 1px solid transparent;
  border-radius: var(--ztt-radius-lg);
  background: transparent;
  color: var(--text);
  cursor: pointer;
  transition:
    background-color var(--ztt-motion-duration-fast) var(--ztt-motion-ease-standard),
    border-color var(--ztt-motion-duration-fast) var(--ztt-motion-ease-standard),
    color var(--ztt-motion-duration-fast) var(--ztt-motion-ease-standard);
}

.icon-btn.compact {
  width: 28px;
  height: 28px;
  border-radius: var(--ztt-radius-base);
}

.icon-btn :deep(svg) {
  display: block;
  width: 17px;
  height: 17px;
  stroke-width: 1.8;
}

.icon-btn.compact :deep(svg) {
  width: 15px;
  height: 15px;
}

.icon-btn:hover {
  background: var(--ztt-color-bg-subtle);
  color: var(--ztt-color-primary);
}

.icon-btn[aria-pressed="true"] {
  background: var(--ztt-color-primary-tint);
  border-color: var(--ztt-color-border-hover);
  color: var(--ztt-color-primary);
}

.icon-btn:focus-visible {
  outline: 2px solid var(--ztt-color-primary);
  outline-offset: 2px;
}
</style>

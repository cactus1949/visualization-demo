<script setup lang="ts">
import { computed } from "vue";

/**
 * 标准抽屉（Q/ZTT 4003 11.1 / 4004 11.1）：
 * - 支持右/左/下/上四个方向，默认尺寸不超过视口 50%；
 * - 强制显示右上角关闭按钮并支持点击空白遮罩关闭；
 * - 底部按钮固定左主右次（确认在左、取消在右）。
 */
const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    title: string;
    direction?: "rtl" | "ltr" | "ttb" | "btt";
    size?: string;
    confirmText?: string;
    cancelText?: string;
    confirmLoading?: boolean;
    showFooter?: boolean;
  }>(),
  {
    direction: "rtl",
    size: "42%",
    confirmText: "确认",
    cancelText: "取消",
    confirmLoading: false,
    showFooter: true,
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: boolean];
  confirm: [];
  cancel: [];
}>();

const visible = computed({
  get: () => props.modelValue,
  set: (v: boolean) => emit("update:modelValue", v),
});

const safeSize = computed(() => {
  const m = props.size.trim().match(/^(\d+(?:\.\d+)?)%$/);
  if (m && Number(m[1]) > 50) return "50%";
  return props.size;
});

function onCancel(): void {
  emit("cancel");
  emit("update:modelValue", false);
}
</script>

<template>
  <el-drawer
    v-model="visible"
    :title="title"
    :direction="direction"
    :size="safeSize"
    :show-close="true"
    :close-on-click-modal="true"
    class="ztt-drawer"
    destroy-on-close
  >
    <div class="ztt-drawer__body">
      <slot />
    </div>
    <template v-if="showFooter" #footer>
      <div class="ztt-drawer__footer" data-ztt-footer="drawer">
        <slot name="footer">
          <el-button
            type="primary"
            data-ztt-role="confirm"
            :loading="confirmLoading"
            @click="emit('confirm')"
          >
            {{ confirmText }}
          </el-button>
          <el-button data-ztt-role="cancel" @click="onCancel">
            {{ cancelText }}
          </el-button>
        </slot>
      </div>
    </template>
  </el-drawer>
</template>

<style scoped>
.ztt-drawer__body {
  color: var(--ztt-color-text-regular);
  font-size: var(--ztt-font-size-md);
  line-height: var(--ztt-font-line-height-md);
}

.ztt-drawer__footer {
  display: inline-flex;
  align-items: center;
  gap: var(--ztt-space-3);
}
</style>

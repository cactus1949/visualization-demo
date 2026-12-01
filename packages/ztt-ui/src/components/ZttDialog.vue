<script setup lang="ts">
import { computed } from "vue";

/**
 * 标准弹窗（Q/ZTT 4002 表 1 / 4003 7.7 / 4004 7.6）：
 * - 强制显示右上角关闭按钮与 70% 黑色遮罩；
 * - 强制底部按钮顺序：主要按钮在左（确认），次要按钮在右（取消）。
 */
const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    title: string;
    width?: string;
    confirmText?: string;
    cancelText?: string;
    confirmLoading?: boolean;
    confirmDisabled?: boolean;
    showFooter?: boolean;
    showCancel?: boolean;
    closeOnClickModal?: boolean;
  }>(),
  {
    width: "560px",
    confirmText: "确定",
    cancelText: "取消",
    confirmLoading: false,
    confirmDisabled: false,
    showFooter: true,
    showCancel: true,
    closeOnClickModal: false,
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

function onCancel(): void {
  emit("cancel");
  emit("update:modelValue", false);
}

function onConfirm(): void {
  emit("confirm");
}
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="title"
    :width="width"
    :show-close="true"
    :modal="true"
    :close-on-click-modal="closeOnClickModal"
    class="ztt-dialog"
    align-center
    destroy-on-close
  >
    <div class="ztt-dialog__content">
      <slot />
    </div>
    <template v-if="showFooter" #footer>
      <div class="ztt-dialog__footer" data-ztt-footer="dialog">
        <slot name="footer">
          <el-button
            type="primary"
            data-ztt-role="confirm"
            :loading="confirmLoading"
            :disabled="confirmDisabled"
            @click="onConfirm"
          >
            {{ confirmText }}
          </el-button>
          <el-button v-if="showCancel" data-ztt-role="cancel" @click="onCancel">
            {{ cancelText }}
          </el-button>
        </slot>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped>
.ztt-dialog__content {
  min-height: var(--ztt-control-dialog-header-height);
  color: var(--ztt-color-text-regular);
  font-size: var(--ztt-font-size-md);
  line-height: var(--ztt-font-line-height-md);
}

.ztt-dialog__footer {
  display: inline-flex;
  align-items: center;
  gap: var(--ztt-space-3);
}
</style>

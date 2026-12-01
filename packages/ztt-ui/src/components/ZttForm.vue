<script setup lang="ts">
import { ref, watchEffect } from "vue";
import type { FormInstance, FormRules } from "element-plus";

/**
 * 标准表单（Q/ZTT 4002 表 1 / 4004 8.16）：
 * - 标签统一右对齐，输入控件左对齐；
 * - 统一不带冒号（或通过 labelSuffix 全局统一）；
 * - 校验文案限制 <= 20 字符（开发模式自动告警）。
 */
const props = withDefaults(
  defineProps<{
    model: Record<string, unknown>;
    rules?: FormRules;
    labelWidth?: string;
    labelSuffix?: string;
    inline?: boolean;
    disabled?: boolean;
  }>(),
  {
    rules: undefined,
    labelWidth: "110px",
    labelSuffix: "",
    inline: false,
    disabled: false,
  },
);

const formRef = ref<FormInstance>();

watchEffect(() => {
  if (!props.rules) return;
  for (const [field, fieldRules] of Object.entries(props.rules)) {
    const list = Array.isArray(fieldRules) ? fieldRules : [fieldRules];
    for (const rule of list) {
      if (typeof rule.message === "string" && rule.message.length > 20) {
        console.warn(
          `[ZttForm] 字段 "${field}" 校验提示超过规范 20 字符上限（当前 ${rule.message.length} 字）：${rule.message}`,
        );
      }
    }
  }
});

async function validate(): Promise<boolean> {
  if (!formRef.value) return false;
  try {
    await formRef.value.validate();
    return true;
  } catch {
    return false;
  }
}

function resetFields(): void {
  formRef.value?.resetFields();
}

function clearValidate(): void {
  formRef.value?.clearValidate();
}

defineExpose({ validate, resetFields, clearValidate, formRef });
</script>

<template>
  <el-form
    ref="formRef"
    :model="model"
    :rules="rules"
    :label-width="labelWidth"
    :label-suffix="labelSuffix"
    :inline="inline"
    :disabled="disabled"
    label-position="right"
    class="ztt-form"
  >
    <slot />
  </el-form>
</template>

<style scoped>
.ztt-form :deep(.el-form-item) {
  margin-bottom: var(--ztt-space-4);
}

.ztt-form :deep(.el-form-item__label) {
  color: var(--ztt-color-text-regular);
  font-size: var(--ztt-font-size-md);
}
</style>

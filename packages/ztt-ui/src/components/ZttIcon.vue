<script setup lang="ts">
import { computed } from "vue";
import { resolveZttIcon } from "../icons/registry";

const props = withDefaults(
  defineProps<{
    name: string;
    size?: number;
    strokeWidth?: 1 | 2 | 3;
  }>(),
  {
    size: 14,
    strokeWidth: 2,
  },
);

const resolved = computed(() => resolveZttIcon(props.name));
</script>

<template>
  <svg
    class="ztt-icon"
    :width="size"
    :height="size"
    :viewBox="resolved.mode === 'svg' ? resolved.viewBox : '0 0 24 24'"
    fill="none"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <use v-if="resolved.mode === 'symbol'" :href="resolved.href" />
    <template v-else>
      <path v-for="(d, idx) in resolved.paths" :key="idx" :d="d" />
    </template>
  </svg>
</template>

<style scoped>
.ztt-icon {
  display: inline-block;
  flex-shrink: 0;
  vertical-align: middle;
}
</style>

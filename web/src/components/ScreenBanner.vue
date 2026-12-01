<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { ZttIcon } from "@ztt/ui";

const props = withDefaults(
  defineProps<{
    title?: string;
    regionLabel?: string;
    globe: boolean;
    formatId: string;
  }>(),
  {
    title: "天津低空气象三维融合监测与预警平台",
    regionLabel: "天津试验区 · 0–1000 m",
  },
);

const emit = defineEmits<{
  "set-cesium": [on: boolean];
}>();

function formatNow(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

const clockText = ref(formatNow());
let timer: number | undefined;

onMounted(() => {
  timer = window.setInterval(() => {
    clockText.value = formatNow();
  }, 1000);
});

onBeforeUnmount(() => {
  if (timer !== undefined) window.clearInterval(timer);
});
</script>

<template>
  <header class="screen-banner">
    <div class="screen-banner__side">
      <span class="ztt-num screen-banner__clock">{{ clockText }}</span>
      <span class="screen-banner__tag">{{ props.regionLabel }}</span>
    </div>

    <h1 class="screen-banner__title">
      <ZttIcon name="tower" :size="24" />
      <span>{{ props.title }}</span>
    </h1>

    <div class="screen-banner__side screen-banner__side--right">
      <span class="screen-banner__format">{{ props.formatId.toUpperCase() }}</span>
      <el-button
        size="small"
        :type="!props.globe ? 'primary' : 'default'"
        @click="emit('set-cesium', false)"
      >
        三维盒体
      </el-button>
      <el-button
        size="small"
        :type="props.globe ? 'primary' : 'default'"
        @click="emit('set-cesium', true)"
      >
        地球视图
      </el-button>
    </div>
  </header>
</template>

<style scoped>
.screen-banner {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  flex-shrink: 0;
  height: var(--ztt-layout-banner-height);
  padding: 0 var(--ztt-page-padding);
  background-color: var(--ztt-color-nav-bg);
  border-bottom: 1px solid var(--ztt-color-border);
  z-index: 20;
}

.screen-banner__side {
  display: flex;
  align-items: center;
  gap: var(--ztt-space-3);
  min-width: 0;
}

.screen-banner__side--right {
  justify-content: flex-end;
}

.screen-banner__clock {
  color: var(--ztt-color-text-secondary);
  font-size: var(--ztt-font-size-md);
  line-height: var(--ztt-font-line-height-md);
  white-space: nowrap;
}

.screen-banner__tag,
.screen-banner__format {
  padding: var(--ztt-space-1) var(--ztt-space-2);
  border: 1px solid var(--ztt-color-border);
  border-radius: var(--ztt-radius-base);
  background-color: var(--ztt-color-bg-subtle);
  color: var(--ztt-color-text-regular);
  font-size: var(--ztt-font-size-sm);
  line-height: var(--ztt-font-line-height-sm);
  white-space: nowrap;
}

.screen-banner__title {
  display: inline-flex;
  align-items: center;
  gap: var(--ztt-space-2);
  margin: 0;
  color: var(--ztt-color-text-primary);
  font-size: var(--ztt-font-size-screen-title-md);
  line-height: var(--ztt-font-line-height-2xl);
  font-weight: var(--ztt-font-weight-bold);
  letter-spacing: var(--ztt-space-1);
  white-space: nowrap;
}
</style>

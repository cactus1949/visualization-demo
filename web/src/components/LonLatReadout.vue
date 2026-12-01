<script setup lang="ts">
import { computed, ref } from "vue";
import { ZttIcon } from "@ztt/ui";
import {
  activeLonLatFormat,
  formatLonLat,
  lonLatFormatHint,
  nextLonLatFormat,
  setActiveLonLatFormat,
  type LonLatFormat,
} from "../geo/lonLatFormat";

const props = defineProps<{ lon: number | null; lat: number | null }>();
const format = ref<LonLatFormat>(activeLonLatFormat());
const hasCoords = computed(
  () => props.lon !== null && props.lat !== null && Number.isFinite(props.lon) && Number.isFinite(props.lat),
);
const text = computed(() => (hasCoords.value ? formatLonLat(props.lon!, props.lat!, format.value) : "-"));
const hint = computed(() => lonLatFormatHint(format.value));

function toggle(): void {
  format.value = nextLonLatFormat(format.value);
  setActiveLonLatFormat(format.value);
}
</script>

<template>
  <el-tooltip :content="hint" placement="top" :show-after="250" :hide-after="0">
    <el-button text class="lonlat" :class="{ empty: !hasCoords }" :aria-label="hint" @click="toggle">
      <ZttIcon name="mapPin" :size="13" class="pin" />
      <span>{{ text }}</span>
    </el-button>
  </el-tooltip>
</template>

<style scoped>
.lonlat {
  position: absolute;
  z-index: 5;
  left: calc(var(--rail-left, 0px) + 16px);
  bottom: 16px;
  min-width: 96px;
  height: 28px;
  margin: 0;
  padding: 0 var(--ztt-space-3);
  display: inline-flex;
  align-items: center;
  gap: var(--ztt-space-2);
  border-radius: var(--ztt-radius-lg);
  border: 1px solid var(--ztt-color-border);
  background: var(--card);
  backdrop-filter: blur(12px);
  box-shadow: var(--ztt-shadow-sm);
  color: var(--ztt-color-text-primary);
  font: inherit;
  font-size: var(--ztt-font-size-sm);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.01em;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  pointer-events: auto;
  transition:
    left var(--ztt-motion-duration-leave) var(--ztt-motion-ease-standard),
    border-color var(--ztt-motion-duration-fast) var(--ztt-motion-ease-standard),
    color var(--ztt-motion-duration-fast) var(--ztt-motion-ease-standard);
}

.lonlat.empty {
  color: var(--ztt-color-text-secondary);
}

.pin {
  color: var(--ztt-color-primary);
  flex: none;
}

.lonlat.empty .pin {
  opacity: 0.55;
}

.lonlat:hover {
  border-color: var(--ztt-color-primary);
  color: var(--ztt-color-primary);
  background: var(--card);
}
</style>

<script setup lang="ts">
import { computed } from "vue";
import { colormapCss } from "../render/colormaps";
import { formatLegendValue, markerFraction } from "../state/legendRange";

const props = defineProps<{
  title: string;
  units: string;
  colormap: string;
  min: number;
  max: number;
  windowMin?: number;
  windowMax?: number;
  /** current frame has values below / above the colour range: light the end arrow */
  overLow?: boolean;
  overHigh?: boolean;
  dataMin?: number;
  dataMax?: number;
  hint?: string | null;
  warn?: string | null;
  revision?: number;
}>();

const gradient = computed(() => {
  void props.revision;
  return colormapCss(props.colormap);
});
const windowMin = computed(() => props.windowMin ?? props.min);
const windowMax = computed(() => props.windowMax ?? props.max);
const windowLeft = computed(
  () =>
    `${Math.max(0, Math.min(100, ((windowMin.value - props.min) / (props.max - props.min || 1)) * 100))}%`,
);
const windowRight = computed(
  () =>
    `${Math.max(0, Math.min(100, ((windowMax.value - props.min) / (props.max - props.min || 1)) * 100))}%`,
);
const hasWindow = computed(() => props.windowMin !== undefined && props.windowMax !== undefined);
const hasData = computed(() => Number.isFinite(props.dataMin) && Number.isFinite(props.dataMax));
const dataMinMarker = computed(() => hasData.value ? markerFraction(props.dataMin!, props.min, props.max) : null);
const dataMaxMarker = computed(() => hasData.value ? markerFraction(props.dataMax!, props.min, props.max) : null);
const ticks = computed(() => {
  const out: string[] = [];
  for (let i = 0; i <= 4; i += 1) {
    const value = props.min + ((props.max - props.min) * i) / 4;
    out.push(
      Math.abs(value) >= 100 ? value.toFixed(0) : value.toFixed(Math.abs(value) < 1 ? 2 : 1),
    );
  }
  return out;
});
</script>

<template>
  <div class="legend">
    <div class="legend-title">
      <span>{{ title }}</span>
      <small>{{ units }}</small>
    </div>
    <div class="legend-bar-row">
    <span class="over low" :class="{ lit: overLow }" :title="overLow ? '当前时刻有低于色带下限的值' : ''" />
    <div class="legend-bar" :style="{ background: gradient }">
      <span v-if="hasWindow" class="legend-dim left" :style="{ width: windowLeft }" />
      <span v-if="hasWindow" class="legend-dim right" :style="{ left: windowRight }" />
      <template v-if="hasData && !hint">
        <span class="data-marker data-marker-min" :class="{ clipped: dataMinMarker?.clipped }" :style="{ left: `${(dataMinMarker?.f ?? 0) * 100}%` }" />
        <span class="data-marker data-marker-max" :class="{ clipped: dataMaxMarker?.clipped }" :style="{ left: `${(dataMaxMarker?.f ?? 0) * 100}%` }" />
      </template>
    </div>
    <span class="over high" :class="{ lit: overHigh }" :title="overHigh ? '当前时刻有高于色带上限的值' : ''" />
    </div>
    <div class="legend-ticks">
      <span v-for="(tick, i) in ticks" :key="i">{{ tick }}</span>
    </div>
    <div v-if="hint" class="legend-hint">{{ hint }}</div>
    <div v-else-if="hasData" class="legend-data">当前 {{ formatLegendValue(dataMin!) }} – {{ formatLegendValue(dataMax!) }} {{ units }}</div>
    <div v-if="warn" class="legend-warn">{{ warn }}</div>
    <div v-if="hasWindow" class="legend-window">
      窗口 {{ windowMin.toPrecision(4) }} – {{ windowMax.toPrecision(4) }} {{ units }}
    </div>
  </div>
</template>

<style scoped>
.legend {
  min-width: 220px;
  padding: var(--ztt-space-2) var(--ztt-space-3);
  border-radius: var(--ztt-radius-lg);
  background: var(--card);
  border: 1px solid var(--line);
  backdrop-filter: blur(10px);
}

.legend-title {
  display: flex;
  justify-content: space-between;
  gap: var(--ztt-space-3);
  font-size: var(--ztt-font-size-sm);
  color: var(--text);
}

.legend-title small {
  color: var(--muted);
}

.legend-bar-row {
  display: flex;
  align-items: center;
  gap: var(--ztt-space-1);
  margin-top: var(--ztt-space-2);
}

.legend-bar {
  position: relative;
  flex: 1;
  height: 10px;
  border-radius: var(--ztt-radius-base);
}

.data-marker {
  position: absolute;
  top: -7px;
  transform: translateX(-50%);
  width: 0;
  height: 0;
  border-left: 5px solid transparent;
  border-right: 5px solid transparent;
  border-top: 6px solid var(--ztt-color-warning);
  filter: drop-shadow(0 0 0.5px var(--ztt-color-bg-page));
  z-index: 2;
}

.data-marker.clipped {
  filter: drop-shadow(0 0 0.5px var(--ztt-color-bg-page)) brightness(1.15);
}

/* end arrows: dim outline normally, fixed-amber when the frame exceeds the colour range */
.over {
  width: 0;
  height: 0;
  border-top: 5px solid transparent;
  border-bottom: 5px solid transparent;
  opacity: 0.22;
}

.over.low {
  border-right: 7px solid var(--muted);
}

.over.high {
  border-left: 7px solid var(--muted);
}

.over.lit {
  opacity: 1;
}

.over.low.lit {
  border-right-color: var(--ztt-color-warning);
}

.over.high.lit {
  border-left-color: var(--ztt-color-warning);
}

.legend-dim {
  position: absolute;
  top: 0;
  bottom: 0;
  background: var(--ztt-mask-dark);
}

.legend-dim.left {
  left: 0;
}

.legend-dim.right {
  right: 0;
}

.legend-ticks {
  display: flex;
  margin-left: var(--ztt-space-3);
  margin-right: var(--ztt-space-3);
  justify-content: space-between;
  margin-top: var(--ztt-space-1);
  font-size: var(--ztt-font-size-sm);
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}

.legend-window {
  margin-top: var(--ztt-space-1);
  color: var(--muted);
  font-size: var(--ztt-font-size-sm);
  font-variant-numeric: tabular-nums;
}

.legend-data,
.legend-hint,
.legend-warn {
  margin-top: var(--ztt-space-1);
  font-size: var(--ztt-font-size-sm);
  font-variant-numeric: tabular-nums;
}
.legend-data { color: var(--text); }

.legend-hint,
.legend-warn { color: var(--ztt-color-warning); font-size: var(--ztt-font-size-sm); }
</style>

<script setup lang="ts">
/**
 * Bottom timeline: play / pause, previous / next frame, speed, smoothing switch and a
 * clickable, draggable progress bar with one tick per time step. 2D panel control; it uses
 * the annotation colour and type tokens (docs/annotation-style.md) so it matches the
 * in-scene handles: playhead / current tick = fixed amber, hover = preview cyan,
 * not-yet-loaded ticks = disabled grey at 0.40.
 */
import { computed, ref } from "vue";
import { ZttIcon } from "@ztt/ui";
import { ANNOTATION_TOKENS as TK } from "../render/annotations/tokens";
import { RATES, clockOf, setTime, stepFrame, type TimelineState } from "../state/timeline";

const props = defineProps<{ tl: TimelineState; theme?: "dark" | "light" }>();
const emit = defineEmits<{ change: [] }>();

const track = ref<HTMLDivElement>();
const hover = ref(false);
const last = computed(() => Math.max(1, props.tl.frames - 1));
const pct = (t: number) => `${(t / last.value) * 100}%`;
const clock = computed(() => clockOf(props.tl));
const tickLabels = computed(() =>
  Array.from({ length: props.tl.frames }, (_, i) => clockOf(props.tl, i).time || `+${i}h`),
);
const leadText = computed(() => {
  const t = props.tl.t;
  return `+${(Math.round(t * 100) / 100).toFixed(t % 1 === 0 ? 0 : 2)} h`;
});
const frameIndex = computed(() => Math.min(Math.floor(props.tl.t + 1e-6), props.tl.frames - 1));

const vars = computed(() => ({
  "--tl-fixed": TK.colors.fixed,
  "--tl-preview": TK.colors.preview,
  "--tl-disabled": TK.colors.disabled,
  "--tl-text": props.theme === "light" ? "#1c2d3a" : TK.colors.labelText,
  "--tl-handle": `${TK.sizes.handlePx}px`,
  "--tl-font": TK.type.fontFamily,
}));

function togglePlay(): void {
  const tl = props.tl;
  if (!tl.playing && tl.t >= tl.frames - 1 - 1e-6 && !tl.loop) tl.t = 0;
  tl.playing = !tl.playing;
  emit("change");
}
function step(dir: 1 | -1): void {
  stepFrame(props.tl, dir);
  emit("change");
}
function fromPointer(e: PointerEvent): void {
  const el = track.value;
  if (!el) return;
  const r = el.getBoundingClientRect();
  const f = Math.min(1, Math.max(0, (e.clientX - r.left) / Math.max(1, r.width)));
  let t = f * last.value;
  // Without smoothing only original time steps exist; near a tick it snaps either way.
  if (!props.tl.smooth || Math.abs(t - Math.round(t)) < 0.06) t = Math.round(t);
  setTime(props.tl, t);
  emit("change");
}
function down(e: PointerEvent): void {
  if (e.button !== 0) return;
  props.tl.playing = false;
  props.tl.scrubbing = true;
  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  fromPointer(e);
}
function move(e: PointerEvent): void {
  if (props.tl.scrubbing) fromPointer(e);
}
function up(e: PointerEvent): void {
  if (!props.tl.scrubbing) return;
  props.tl.scrubbing = false;
  (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
  emit("change");
}
function jump(i: number): void {
  props.tl.playing = false;
  setTime(props.tl, i);
  emit("change");
}
function setRate(r: number): void {
  props.tl.rate = r;
  emit("change");
}
function toggleSmooth(): void {
  props.tl.smooth = !props.tl.smooth;
  emit("change");
}
</script>

<template>
  <div class="timeline" :class="{ light: props.theme === 'light' }" :style="vars" @pointerdown.stop @wheel.stop>
    <div class="buttons">
      <el-tooltip content="上一帧（←）" placement="top" :show-after="200" :hide-after="0">
        <el-button text class="tb" aria-label="上一帧" @click="step(-1)">
          <ZttIcon name="skipBack" :size="14" :stroke-width="2" />
        </el-button>
      </el-tooltip>
      <el-tooltip :content="tl.playing ? '暂停（空格）' : '播放（空格）'" placement="top" :show-after="200" :hide-after="0">
        <el-button
          text
          class="tb play"
          :class="{ on: tl.playing }"
          :aria-label="tl.playing ? '暂停' : '播放'"
          @click="togglePlay"
        >
          <ZttIcon v-if="tl.playing" name="pause" :size="16" :stroke-width="2" />
          <ZttIcon v-else name="play" :size="16" :stroke-width="2" class="play-icon" />
        </el-button>
      </el-tooltip>
      <el-tooltip content="下一帧（→）" placement="top" :show-after="200" :hide-after="0">
        <el-button text class="tb" aria-label="下一帧" @click="step(1)">
          <ZttIcon name="skipForward" :size="14" :stroke-width="2" />
        </el-button>
      </el-tooltip>
    </div>

    <div class="track-wrap">
      <div class="tick-labels">
        <el-button
          v-for="(label, i) in tickLabels"
          :key="i"
          text
          class="tick-label"
          :class="{ current: i === frameIndex && Math.abs(tl.t - i) < 1e-6, pending: !tl.ready[i] }"
          :style="{ left: pct(i) }"
          :title="tl.ready[i] ? `跳到 ${label}` : `${label}（加载中）`"
          @click="jump(i)"
        >
          {{ label }}
        </el-button>
      </div>
      <div
        ref="track"
        class="track"
        :class="{ hover, scrubbing: tl.scrubbing }"
        @pointerdown="down"
        @pointermove="move"
        @pointerup="up"
        @pointercancel="up"
        @pointerenter="hover = true"
        @pointerleave="hover = false"
      >
        <div class="rail" />
        <div class="fill" :style="{ width: pct(tl.t) }" />
        <span
          v-for="(_, i) in tl.frames"
          :key="i"
          class="tick"
          :class="{ passed: i <= tl.t + 1e-6, pending: !tl.ready[i] }"
          :style="{ left: pct(i) }"
        />
        <span class="head" :class="{ buffering: tl.buffering }" :style="{ left: pct(tl.t) }">
          <svg v-if="tl.buffering" class="ring" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" /></svg>
        </span>
      </div>
    </div>

    <div class="readout">
      <span class="date">{{ clock.date }}</span>
      <b>{{ clock.time }}</b>
      <small>{{ leadText }}</small>
      <small v-if="tl.buffering" class="buf">缓冲中</small>
    </div>

    <div class="rates" role="group" aria-label="倍速">
      <el-button
        v-for="r in RATES"
        :key="r"
        text
        class="rate-btn"
        :class="{ on: tl.rate === r }"
        @click="setRate(r)"
      >
        {{ r }}×
      </el-button>
    </div>
    <el-tooltip content="帧间平滑" placement="top" :show-after="250" :hide-after="0">
      <el-button
        text
        class="smooth"
        :class="{ on: tl.smooth }"
        @click="toggleSmooth"
      >
        平滑
      </el-button>
    </el-tooltip>
  </div>
</template>

<style scoped>
.timeline {
  position: absolute;
  z-index: 6;
  left: calc(var(--rail-left, 0px) + (100% - var(--rail-left, 0px) - var(--rail-right, 0px)) / 2);
  bottom: 14px;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: var(--ztt-space-3);
  max-width: calc(100% - var(--rail-left, 0px) - var(--rail-right, 0px) - 140px);
  padding: var(--ztt-space-2) var(--ztt-space-3);
  border-radius: var(--ztt-radius-lg);
  background: var(--ztt-color-bg-overlay);
  border: 1px solid var(--ztt-color-border);
  backdrop-filter: blur(10px);
  box-shadow: var(--ztt-shadow-dialog);
  color: var(--ztt-color-text-primary);
  font-family: var(--tl-font);
  font-size: var(--ztt-font-size-sm);
  font-weight: 500;
  line-height: var(--ztt-font-line-height-sm);
  font-variant-numeric: tabular-nums;
  user-select: none;
  pointer-events: auto;
}

.buttons {
  display: flex;
  align-items: center;
  gap: var(--ztt-space-2);
}

.tb {
  display: grid;
  place-items: center;
  min-width: 0;
  width: 28px;
  height: 28px;
  margin: 0;
  border-radius: var(--ztt-radius-round);
  border: 1px solid var(--ztt-color-border);
  background: transparent;
  color: var(--ztt-color-text-primary);
  cursor: pointer;
  padding: 0;
}

.tb:hover {
  border-color: var(--tl-preview);
  color: var(--tl-preview);
  background: transparent;
}

.tb.play {
  width: 34px;
  height: 34px;
  border-color: var(--tl-fixed);
  color: var(--tl-fixed);
}

.tb.play.on {
  background: var(--ztt-color-warning-bg);
}

.play-icon {
  margin-left: var(--ztt-space-1);
}

.track-wrap {
  position: relative;
  flex: 1 1 320px;
  min-width: 180px;
  width: clamp(180px, 28vw, 420px);
  padding-top: var(--ztt-space-3);
}

.tick-labels {
  position: absolute;
  left: 8px;
  right: 8px;
  top: 0;
  height: 14px;
}

.tick-label {
  position: absolute;
  transform: translateX(-50%);
  min-width: 0;
  height: auto;
  margin: 0;
  border: 0;
  background: transparent;
  padding: 0 var(--ztt-space-1);
  color: var(--ztt-color-text-secondary);
  font: inherit;
  font-size: var(--ztt-font-size-sm);
  line-height: 1;
  cursor: pointer;
}

.tick-label:hover {
  color: var(--tl-preview);
  background: transparent;
}

.tick-label.current {
  color: var(--tl-fixed);
}

.tick-label.pending {
  color: var(--tl-disabled);
  opacity: 0.4;
}

.track {
  position: relative;
  height: 20px;
  margin: 0 var(--ztt-space-2);
  cursor: pointer;
  touch-action: none;
}

.rail,
.fill {
  position: absolute;
  top: 50%;
  height: 4px;
  margin-top: calc(var(--ztt-space-1) * -1);
  border-radius: var(--ztt-radius-round);
}

.rail {
  left: 0;
  right: 0;
  background: var(--ztt-color-divider);
}

.fill {
  left: 0;
  background: var(--tl-fixed);
  opacity: 0.75;
}

.tick {
  position: absolute;
  top: 50%;
  width: 6px;
  height: 6px;
  margin: calc(var(--ztt-space-1) * -1.5) 0 0 calc(var(--ztt-space-1) * -1.5);
  border-radius: 50%;
  background: var(--ztt-color-text-regular);
  box-shadow: var(--ztt-shadow-sm);
}

.tick.passed {
  background: var(--tl-fixed);
}

.tick.pending {
  background: var(--tl-disabled);
  opacity: 0.4;
}

.head {
  position: absolute;
  top: 50%;
  width: var(--tl-handle);
  height: var(--tl-handle);
  margin: calc(var(--tl-handle) / -2) 0 0 calc(var(--tl-handle) / -2);
  border-radius: 50%;
  background: var(--tl-fixed);
  box-shadow: var(--ztt-shadow-sm);
  transition: transform var(--ztt-motion-duration-fast) var(--ztt-motion-ease-standard);
  pointer-events: none;
}

.track.hover .head {
  transform: scale(1.15);
  background: var(--tl-preview);
  box-shadow: var(--ztt-shadow-sm);
}

.track.scrubbing .head {
  transform: scale(1.25);
  background: var(--tl-fixed);
}

.ring {
  position: absolute;
  left: -6px;
  top: -6px;
  width: 23px;
  height: 23px;
  fill: none;
  stroke: var(--tl-fixed);
  stroke-width: 1.5;
  stroke-dasharray: 12 40;
  animation: spin 0.9s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.readout {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 78px;
  gap: var(--ztt-space-1);
}

.readout .date {
  font-size: var(--ztt-font-size-sm);
  color: var(--ztt-color-text-secondary);
}

.readout b {
  font-size: var(--ztt-font-size-lg);
  font-weight: 600;
  color: var(--tl-fixed);
  letter-spacing: 0.02em;
}

.readout small {
  font-size: var(--ztt-font-size-sm);
  color: var(--ztt-color-text-secondary);
}

.readout .buf {
  color: var(--tl-fixed);
}

.rates {
  display: flex;
  border: 1px solid var(--ztt-color-border);
  border-radius: var(--ztt-radius-round);
  overflow: hidden;
}

.rate-btn,
.smooth {
  min-width: 0;
  height: auto;
  margin: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: var(--ztt-color-text-regular);
  font: inherit;
  font-size: var(--ztt-font-size-sm);
  padding: var(--ztt-space-1) var(--ztt-space-2);
  cursor: pointer;
  white-space: nowrap;
}

.rate-btn + .rate-btn {
  border-left: 1px solid var(--ztt-color-divider);
}

.rate-btn:hover,
.smooth:hover {
  color: var(--tl-preview);
  background: transparent;
}

.rate-btn.on {
  background: var(--ztt-color-warning-bg);
  color: var(--tl-fixed);
}

.smooth {
  border: 1px solid var(--ztt-color-border);
  border-radius: var(--ztt-radius-round);
}

.smooth.on {
  border-color: var(--tl-fixed);
  color: var(--tl-fixed);
  background: var(--ztt-color-warning-bg);
}
</style>

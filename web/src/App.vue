<script setup lang="ts">
import { ref, computed, defineAsyncComponent } from "vue";
import AtmosViewer, { type ViewSnapshot } from "./components/AtmosViewer.vue";
import ScreenBanner from "./components/ScreenBanner.vue";
import UserAccountDialogs, { type AccountDialogMode } from "./components/UserAccountDialogs.vue";
import { loadFormats } from "./formats/types";
import { applyRouteParams, resolveInitialRoute } from "./state/appRoute";
import { loadUserSession, saveUserSession, type UserProfile } from "./state/userSession";

// Keep Cesium in its own async chunk; it loads immediately on the default globe view.
const GlobeViewer = defineAsyncComponent(() => import("./components/GlobeViewer.vue"));

const formats = loadFormats();
const initial = resolveInitialRoute(location.search, formats);
const format = ref<string>(initial.format);
const globe = ref<boolean>(initial.globe);
const viewer = ref<InstanceType<typeof AtmosViewer> | null>(null);
const hold = ref<ViewSnapshot | null>(null);
const current = computed(() => formats.find((f) => f.id === format.value) ?? formats[0]!);

const user = ref<UserProfile | null>(loadUserSession());
const accountDialog = ref<AccountDialogMode>(null);

function setUrl(edit: (url: URL) => void): void {
  const url = new URL(location.href);
  edit(url);
  history.replaceState(null, "", url);
}

// Keep the address bar aligned with the active format, including a bare `/` → `?format=sz3`.
if (initial.needsUrlNormalize) {
  setUrl((url) => applyRouteParams(url, { format: format.value, globe: globe.value }));
}

/** Layer-panel SZ3 checkbox. Stays on the globe or the box, whichever is open. */
function onSetFormat(next: string): void {
  if (!formats.some((f) => f.id === next) || next === format.value) return;
  if (!globe.value) hold.value = viewer.value?.snapshot() ?? null;
  format.value = next;
  setUrl((url) => applyRouteParams(url, { format: next, globe: globe.value }));
}

/** Layer-panel Cesium checkbox. On → default globe (`?format=sz3`); off → box (`?format=sz3&tab=box`). */
function onSetCesium(on: boolean): void {
  const nextFormat = formats.find((f) => f.id === "sz3")?.id ?? format.value;
  if (on === globe.value && format.value === nextFormat) return;
  if (on && !globe.value) hold.value = viewer.value?.snapshot() ?? null;
  format.value = nextFormat;
  globe.value = on;
  setUrl((url) => applyRouteParams(url, { format: nextFormat, globe: on }));
}

function onLoggedOut(): void {
  user.value = null;
  saveUserSession(null);
}

function onLoggedIn(nextUser: UserProfile): void {
  user.value = nextUser;
  saveUserSession(nextUser);
}

const showPanel = computed(() => !initial.embedded);
</script>

<template>
  <div class="shell">
    <ScreenBanner
      v-if="showPanel"
      :user="user"
      @change-password="accountDialog = 'password'"
      @logout="accountDialog = 'logout'"
      @login="accountDialog = 'login'"
    />
    <GlobeViewer
      v-if="globe"
      class="shell-view"
      :format="current"
      @set-format="onSetFormat"
      @set-cesium="onSetCesium"
    />
    <AtmosViewer
      v-else
      :key="format"
      ref="viewer"
      class="shell-view"
      :format="current"
      :initial-view="hold"
      :show-panel="showPanel"
      @set-format="onSetFormat"
      @set-cesium="onSetCesium"
    />
    <UserAccountDialogs
      v-if="showPanel"
      v-model:mode="accountDialog"
      :user="user"
      @logged-out="onLoggedOut"
      @logged-in="onLoggedIn"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import ZttIcon from "./ZttIcon.vue";

export interface ZttNavItem {
  key: string;
  label: string;
  icon: string;
  badge?: number;
}

export interface ZttBreadcrumbItem {
  label: string;
  to?: string;
}

/**
 * 标准布局壳子（Q/ZTT 4003 4.5 & 4004 4.7）：
 * - pc 模式：左侧 240px/64px 深色导航 + 顶栏 + 面包屑 + 单滚动内容区（杜绝横向滚动与双纵滚）；
 * - screen 模式：顶部 72px/6.6% Banner（标题按字数自动降档）+ 并列 / L 形 / 隐藏式可折叠主视觉布局。
 */
const props = withDefaults(
  defineProps<{
    mode?: "pc" | "screen";
    screenLayout?: "parallel" | "l-shape" | "hidden";
    title: string;
    subtitle?: string;
    navItems?: ZttNavItem[];
    activeNav?: string;
    breadcrumbs?: ZttBreadcrumbItem[];
    userName?: string;
  }>(),
  {
    mode: "pc",
    screenLayout: "l-shape",
    subtitle: "",
    navItems: () => [],
    activeNav: "",
    breadcrumbs: () => [],
    userName: "操作员",
  },
);

const emit = defineEmits<{
  "select-nav": [key: string];
  "select-breadcrumb": [item: ZttBreadcrumbItem];
}>();

const sidebarCollapsed = ref(false);
const leftPanelOpen = ref(true);
const rightPanelOpen = ref(true);

/** Q/ZTT 4003 图 6.2：大屏顶部标题按字数自动缩放（<=16字 28px，17-20字 24px，21-24字 22px，>24字 18px） */
const screenTitleClass = computed(() => {
  const len = props.title.length;
  if (len <= 16) return "ztt-shell__screen-title--lg";
  if (len <= 20) return "ztt-shell__screen-title--md";
  if (len <= 24) return "ztt-shell__screen-title--sm";
  return "ztt-shell__screen-title--xs";
});
</script>

<template>
  <!-- PC 端标准布局（Q/ZTT 4004 4.7） -->
  <div v-if="mode === 'pc'" class="ztt-shell ztt-shell--pc">
    <aside class="ztt-shell__sidebar" :class="{ 'is-collapsed': sidebarCollapsed }">
      <div class="ztt-shell__brand">
        <ZttIcon name="tower" :size="20" />
        <span v-if="!sidebarCollapsed" class="ztt-shell__brand-text">{{ title }}</span>
      </div>

      <nav class="ztt-shell__nav" aria-label="主导航">
        <div
          v-for="item in navItems"
          :key="item.key"
          role="menuitem"
          tabindex="0"
          class="ztt-shell__nav-item"
          :class="{ 'is-active': item.key === activeNav }"
          @click="emit('select-nav', item.key)"
          @keydown.enter.prevent="emit('select-nav', item.key)"
        >
          <ZttIcon :name="item.icon" :size="18" />
          <span v-if="!sidebarCollapsed" class="ztt-shell__nav-label">{{ item.label }}</span>
          <el-badge
            v-if="!sidebarCollapsed && item.badge && item.badge > 0"
            :value="item.badge"
            :max="999"
            class="ztt-shell__nav-badge"
          />
        </div>
      </nav>
    </aside>

    <div class="ztt-shell__main">
      <header class="ztt-shell__topbar">
        <div class="ztt-shell__topbar-left">
          <el-button
            link
            aria-label="展开或收起导航"
            class="ztt-shell__icon-trigger"
            @click="sidebarCollapsed = !sidebarCollapsed"
          >
            <ZttIcon name="menu" :size="18" />
          </el-button>
          <span v-if="subtitle" class="ztt-shell__greeting">{{ subtitle }}</span>
        </div>

        <div class="ztt-shell__topbar-right">
          <slot name="topbar-actions" />
          <el-divider direction="vertical" />
          <span class="ztt-shell__user">{{ userName }}</span>
        </div>
      </header>

      <div v-if="breadcrumbs.length > 0" class="ztt-shell__breadcrumb-bar">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item v-for="(bc, idx) in breadcrumbs" :key="bc.label">
            <span
              v-if="idx === breadcrumbs.length - 1"
              class="ztt-shell__breadcrumb-current"
            >
              {{ bc.label }}
            </span>
            <el-button
              v-else
              link
              class="ztt-shell__breadcrumb-link"
              @click="emit('select-breadcrumb', bc)"
            >
              {{ bc.label }}
            </el-button>
          </el-breadcrumb-item>
        </el-breadcrumb>
      </div>

      <main class="ztt-shell__content" data-ztt-scroll-container="main">
        <slot />
      </main>
    </div>
  </div>

  <!-- 大屏端标准布局（Q/ZTT 4003 4.5：并列 / L 形 / 隐藏式） -->
  <div v-else class="ztt-shell ztt-shell--screen">
    <header class="ztt-shell__banner">
      <div class="ztt-shell__banner-side">
        <slot name="banner-left" />
      </div>

      <h1 class="ztt-shell__screen-title" :class="screenTitleClass">
        <ZttIcon name="tower" :size="24" />
        <span>{{ title }}</span>
      </h1>

      <div class="ztt-shell__banner-side ztt-shell__banner-side--right">
        <slot name="banner-right" />
        <el-button
          v-if="screenLayout === 'hidden'"
          size="small"
          @click="leftPanelOpen = !leftPanelOpen; rightPanelOpen = !rightPanelOpen"
        >
          {{ leftPanelOpen ? "收起侧栏" : "展开侧栏" }}
        </el-button>
      </div>
    </header>

    <div class="ztt-shell__stage" :class="`ztt-shell__stage--${screenLayout}`">
      <aside
        v-if="$slots.left && (screenLayout !== 'hidden' || leftPanelOpen)"
        class="ztt-shell__panel ztt-shell__panel--left"
      >
        <slot name="left" />
      </aside>

      <section class="ztt-shell__viewport">
        <div class="ztt-shell__primary-visual">
          <slot />
        </div>
        <div v-if="$slots.bottom && screenLayout === 'l-shape'" class="ztt-shell__bottom-dock">
          <slot name="bottom" />
        </div>
      </section>

      <aside
        v-if="$slots.right && (screenLayout !== 'hidden' || rightPanelOpen)"
        class="ztt-shell__panel ztt-shell__panel--right"
      >
        <slot name="right" />
      </aside>
    </div>
  </div>
</template>

<style scoped>
.ztt-shell {
  width: 100%;
  height: 100vh;
  overflow: hidden;
  background-color: var(--ztt-color-bg-page);
  color: var(--ztt-color-text-primary);
}

/* PC 布局 */
.ztt-shell--pc {
  display: flex;
}

.ztt-shell__sidebar {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  width: var(--ztt-layout-sidebar-width);
  height: 100%;
  background-color: var(--ztt-color-nav-bg);
  color: var(--ztt-color-nav-text);
  transition: width var(--ztt-motion-duration-enter) var(--ztt-motion-ease-standard);
}

.ztt-shell__sidebar.is-collapsed {
  width: var(--ztt-layout-sidebar-collapsed-width);
}

.ztt-shell__brand {
  display: flex;
  align-items: center;
  gap: var(--ztt-space-2);
  height: var(--ztt-layout-topbar-height);
  padding: 0 var(--ztt-space-3);
  border-bottom: 1px solid var(--ztt-color-divider);
  color: var(--ztt-color-primary);
  font-size: var(--ztt-font-size-lg);
  font-weight: var(--ztt-font-weight-semibold);
  white-space: nowrap;
  overflow: hidden;
}

.ztt-shell__brand-text {
  color: var(--ztt-color-nav-text);
  overflow: hidden;
  text-overflow: ellipsis;
}

.ztt-shell__nav {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: var(--ztt-space-2) 0;
}

.ztt-shell__nav-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--ztt-space-3);
  height: var(--ztt-page-menu-item-height);
  padding: 0 var(--ztt-space-4);
  color: var(--ztt-color-nav-text);
  font-size: var(--ztt-font-size-md);
  cursor: pointer;
  transition:
    background-color var(--ztt-motion-duration-fast) var(--ztt-motion-ease-linear),
    color var(--ztt-motion-duration-fast) var(--ztt-motion-ease-linear);
}

.ztt-shell__nav-item:hover {
  background-color: var(--ztt-color-primary-tint);
}

.ztt-shell__nav-item.is-active {
  background-color: var(--ztt-color-primary-tint);
  color: var(--ztt-color-primary);
  font-weight: var(--ztt-font-weight-semibold);
}

.ztt-shell__nav-item.is-active::before {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: var(--ztt-radius-base);
  background-color: var(--ztt-color-primary);
}

.ztt-shell__nav-label {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ztt-shell__main {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  height: 100%;
  overflow: hidden;
}

.ztt-shell__topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
  height: var(--ztt-layout-topbar-height);
  padding: 0 var(--ztt-page-padding);
  background-color: var(--ztt-color-bg-surface);
  border-bottom: 1px solid var(--ztt-color-divider);
}

.ztt-shell__topbar-left,
.ztt-shell__topbar-right {
  display: flex;
  align-items: center;
  gap: var(--ztt-space-3);
}

.ztt-shell__icon-trigger {
  color: var(--ztt-color-text-primary);
}

.ztt-shell__greeting {
  color: var(--ztt-color-text-secondary);
  font-size: var(--ztt-font-size-md);
}

.ztt-shell__user {
  color: var(--ztt-color-text-primary);
  font-size: var(--ztt-font-size-md);
  font-weight: var(--ztt-font-weight-medium);
}

.ztt-shell__breadcrumb-bar {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  padding: var(--ztt-space-2) var(--ztt-page-padding);
  background-color: var(--ztt-color-bg-surface);
  border-bottom: 1px solid var(--ztt-color-divider);
}

.ztt-shell__breadcrumb-current {
  color: var(--ztt-color-text-regular);
  font-size: var(--ztt-font-size-md);
  font-weight: var(--ztt-font-weight-bold);
}

.ztt-shell__breadcrumb-link {
  padding: 0;
  color: var(--ztt-color-text-secondary);
  font-size: var(--ztt-font-size-md);
}

.ztt-shell__breadcrumb-link:hover {
  color: var(--ztt-color-primary);
  opacity: 1;
}

.ztt-shell__content {
  flex: 1;
  min-height: 0;
  overflow: hidden auto;
  padding: var(--ztt-page-padding);
}

/* 大屏布局 */
.ztt-shell--screen {
  display: flex;
  flex-direction: column;
}

.ztt-shell__banner {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  flex-shrink: 0;
  height: var(--ztt-layout-banner-height);
  padding: 0 var(--ztt-page-padding);
  background-color: var(--ztt-color-nav-bg);
  border-bottom: 1px solid var(--ztt-color-border);
}

.ztt-shell__banner-side {
  display: flex;
  align-items: center;
  gap: var(--ztt-space-3);
}

.ztt-shell__banner-side--right {
  justify-content: flex-end;
}

.ztt-shell__screen-title {
  display: inline-flex;
  align-items: center;
  gap: var(--ztt-space-2);
  margin: 0;
  color: var(--ztt-color-text-primary);
  font-weight: var(--ztt-font-weight-bold);
  letter-spacing: var(--ztt-space-1);
  white-space: nowrap;
}

.ztt-shell__screen-title--lg {
  font-size: var(--ztt-font-size-screen-title);
  line-height: var(--ztt-font-line-height-screen-title);
}

.ztt-shell__screen-title--md {
  font-size: var(--ztt-font-size-screen-title-md);
  line-height: var(--ztt-font-line-height-2xl);
}

.ztt-shell__screen-title--sm {
  font-size: var(--ztt-font-size-screen-title-sm);
  line-height: var(--ztt-font-line-height-2xl);
}

.ztt-shell__screen-title--xs {
  font-size: var(--ztt-font-size-xl);
  line-height: var(--ztt-font-line-height-xl);
}

.ztt-shell__stage {
  display: flex;
  flex: 1;
  min-height: 0;
  gap: var(--ztt-space-3);
  padding: var(--ztt-page-padding);
  overflow: hidden;
}

.ztt-shell__panel {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  width: var(--ztt-layout-sidebar-width);
  min-height: 0;
  gap: var(--ztt-space-3);
  overflow: hidden auto;
}

.ztt-shell__viewport {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  min-height: 0;
  gap: var(--ztt-space-3);
  overflow: hidden;
}

.ztt-shell__primary-visual {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  border-radius: var(--ztt-radius-base);
  border: 1px solid var(--ztt-color-border);
  background-color: var(--ztt-color-bg-surface);
}

.ztt-shell__bottom-dock {
  flex-shrink: 0;
  border-radius: var(--ztt-radius-base);
  border: 1px solid var(--ztt-color-border);
  background-color: var(--ztt-color-bg-surface);
  padding: var(--ztt-space-3);
}
</style>

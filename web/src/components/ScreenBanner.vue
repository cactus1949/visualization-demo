<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { ZttIcon } from "@ztt/ui";
import type { UserProfile } from "../state/userSession";

const props = withDefaults(
  defineProps<{
    title?: string;
    user: UserProfile | null;
  }>(),
  {
    title: "天津低空气象三维融合监测与预警平台",
  },
);

const emit = defineEmits<{
  "change-password": [];
  logout: [];
  login: [];
}>();

interface ClockParts {
  date: string;
  time: string;
}

function formatNow(): ClockParts {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`,
  };
}

const clock = ref<ClockParts>(formatNow());
let timer: number | undefined;

onMounted(() => {
  timer = window.setInterval(() => {
    clock.value = formatNow();
  }, 1000);
});

onBeforeUnmount(() => {
  if (timer !== undefined) window.clearInterval(timer);
});

function onUserCommand(command: string | number | Record<string, unknown>): void {
  if (command === "password") emit("change-password");
  else if (command === "logout") emit("logout");
}
</script>

<template>
  <header class="screen-banner">
    <h1 class="screen-banner__title">{{ props.title }}</h1>

    <div class="screen-banner__right">
      <div class="ztt-num screen-banner__clock" aria-label="当前时间">
        <span class="screen-banner__date">{{ clock.date }}</span>
        <span class="screen-banner__time">{{ clock.time }}</span>
      </div>

      <span class="screen-banner__divider" aria-hidden="true" />

      <el-dropdown
        v-if="props.user"
        trigger="hover"
        placement="bottom-end"
        :show-timeout="80"
        :hide-timeout="150"
        popper-class="screen-banner-popper"
        @command="onUserCommand"
      >
        <div class="screen-banner__user" tabindex="0" role="button" aria-label="账号菜单">
          <el-avatar
            :size="30"
            :src="props.user.avatarUrl || undefined"
            class="screen-banner__avatar"
          >
            <ZttIcon name="user" :size="15" />
          </el-avatar>
          <span class="screen-banner__username">{{ props.user.name }}</span>
          <ZttIcon name="chevronDown" :size="14" class="screen-banner__caret" />
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="password">
              <span class="screen-banner-menu-item">
                <ZttIcon name="lock" :size="14" />
                <span>修改密码</span>
              </span>
            </el-dropdown-item>
            <el-dropdown-item command="logout" divided>
              <span class="screen-banner-menu-item screen-banner-menu-item--danger">
                <ZttIcon name="logOut" :size="14" />
                <span>退出登录</span>
              </span>
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>

      <el-button v-else type="primary" size="small" @click="emit('login')">
        登录
      </el-button>
    </div>
  </header>
</template>

<style scoped>
.screen-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ztt-space-4);
  flex-shrink: 0;
  height: 56px;
  padding: 0 var(--ztt-space-4);
  background-color: var(--ztt-color-nav-bg);
  border-bottom: 1px solid var(--ztt-color-border);
  z-index: 20;
}

.screen-banner__title {
  margin: 0;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--ztt-color-nav-text);
  font-size: var(--ztt-font-size-2xl);
  line-height: var(--ztt-font-line-height-2xl);
  font-weight: var(--ztt-font-weight-semibold);
  letter-spacing: 0.04em;
}

.screen-banner__right {
  display: flex;
  align-items: center;
  gap: var(--ztt-space-3);
  flex-shrink: 0;
}

.screen-banner__clock {
  display: inline-flex;
  align-items: baseline;
  gap: var(--ztt-space-2);
  font-size: var(--ztt-font-size-md);
  line-height: var(--ztt-font-line-height-md);
  white-space: nowrap;
}

.screen-banner__date {
  color: var(--ztt-color-text-secondary);
}

.screen-banner__time {
  color: var(--ztt-color-nav-text);
  font-weight: var(--ztt-font-weight-medium);
}

.screen-banner__divider {
  width: 1px;
  height: 18px;
  background-color: var(--ztt-color-text-secondary);
  opacity: 0.35;
  flex-shrink: 0;
}

.screen-banner__user {
  display: inline-flex;
  align-items: center;
  gap: var(--ztt-space-2);
  padding: var(--ztt-space-1) var(--ztt-space-2);
  border-radius: var(--ztt-radius-base);
  color: var(--ztt-color-nav-text);
  cursor: pointer;
  outline: none;
  transition: background-color var(--ztt-motion-duration-fast) var(--ztt-motion-ease-standard);
}

.screen-banner__user:hover {
  background-color: var(--ztt-color-primary-tint);
}

.screen-banner__user:focus-visible {
  outline: 1px solid var(--ztt-color-border-focus);
}

.screen-banner__avatar {
  flex-shrink: 0;
  background-color: var(--ztt-color-primary-tint);
  color: var(--ztt-color-primary);
  border: 1px solid var(--ztt-color-border-hover);
  font-size: var(--ztt-font-size-sm);
}

.screen-banner__username {
  max-width: 140px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--ztt-color-nav-text);
  font-size: var(--ztt-font-size-md);
  line-height: var(--ztt-font-line-height-md);
  font-weight: var(--ztt-font-weight-medium);
}

.screen-banner__caret {
  color: var(--ztt-color-text-secondary);
  transition: color var(--ztt-motion-duration-fast) var(--ztt-motion-ease-standard);
}

.screen-banner__user:hover .screen-banner__caret {
  color: var(--ztt-color-nav-text);
}
</style>

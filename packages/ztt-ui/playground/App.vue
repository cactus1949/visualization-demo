<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { ElMessage } from "element-plus";
import {
  ZttDialog,
  ZttDrawer,
  ZttForm,
  ZttIcon,
  ZttLayoutShell,
  ZttTable,
  getZttTheme,
  setZttTheme,
  type ZttNavItem,
  type ZttTableAction,
  type ZttTableColumn,
  type ZttThemeName,
} from "../src/index";

const currentTheme = ref<ZttThemeName>(getZttTheme());
const activeNav = ref("datasets");
const dialogOpen = ref(false);
const drawerOpen = ref(false);
const foldActions = ref(false);
const queryText = ref("");
const selectedScene = ref("logistics");

const isScreen = computed(() => currentTheme.value !== "pc");

function switchTheme(next: ZttThemeName): void {
  currentTheme.value = next;
  setZttTheme(next);
}

const navItems: ZttNavItem[] = [
  { key: "datasets", label: "低空素材库", icon: "dashboard", badge: 3 },
  { key: "towers", label: "铁塔观测阵列", icon: "tower", badge: 12 },
  { key: "routes", label: "航线气象分析", icon: "route" },
  { key: "alerts", label: "融合预警中心", icon: "warning", badge: 2 },
  { key: "settings", label: "阈值规则配置", icon: "settings" },
];

const breadcrumbs = computed(() => [
  { label: "首页" },
  { label: "低空气象数据底座" },
  { label: navItems.find((n) => n.key === activeNav.value)?.label ?? "低空素材库" },
]);

interface StationRow extends Record<string, unknown> {
  code: string;
  name: string;
  heightM: number;
  windMs: string;
  risk: string;
}

const columns: ZttTableColumn[] = [
  { prop: "code", label: "铁塔站号", width: 130 },
  { prop: "name", label: "站点名称", minWidth: 160 },
  { prop: "heightM", label: "挂高", unit: "米", width: 120, numeric: true, sortable: true },
  {
    prop: "windMs",
    label: "近地面风速",
    unit: "m/s",
    width: 196,
    numeric: true,
    tooltip: "经铁塔视觉反演与地面站融合校正后的 10 米等效风速",
  },
  { prop: "risk", label: "风险等级", width: 120 },
];

const rows: StationRow[] = [
  { code: "TJ-TOWER-01", name: "滨海新区中心站", heightM: 60, windMs: "6.4", risk: "低风险" },
  { code: "TJ-TOWER-02", name: "东丽湖低空起降点", heightM: 80, windMs: "11.8", risk: "中风险" },
  { code: "TJ-TOWER-03", name: "南开高校走廊监测塔", heightM: 45, windMs: "15.2", risk: "高风险" },
];

const baseActions: ZttTableAction<StationRow>[] = [
  {
    key: "view",
    label: "查看",
    icon: "view",
    onClick: () => {
      drawerOpen.value = true;
    },
  },
  {
    key: "edit",
    label: "编辑",
    icon: "edit",
    onClick: () => {
      dialogOpen.value = true;
    },
  },
  {
    key: "delete",
    label: "删除",
    icon: "delete",
    danger: true,
    onClick: (row) => {
      ElMessage.warning(`已触发删除确认：${row.name}`);
    },
  },
];

const extraActions: ZttTableAction<StationRow>[] = [
  {
    key: "download",
    label: "导出",
    icon: "download",
    onClick: (row) => {
      ElMessage.success(`已导出 ${row.code} 监测记录`);
    },
  },
];

const tableActions = computed(() =>
  foldActions.value ? [...baseActions, ...extraActions] : baseActions,
);

const thresholdForm = reactive({
  sceneName: "城市物流配送",
  maxWind: "12.0",
  minVisibility: "1500",
});

const thresholdRules = {
  sceneName: [{ required: true, message: "请输入场景名称", trigger: "blur" }],
  maxWind: [{ required: true, message: "请输入最大允许风速", trigger: "blur" }],
};

function onDialogConfirm(): void {
  dialogOpen.value = false;
  ElMessage.success("阈值规则已保存");
}
</script>

<template>
  <ZttLayoutShell
    :mode="isScreen ? 'screen' : 'pc'"
    screen-layout="l-shape"
    :title="isScreen ? '天津低空气象融合预警与飞行决策平台' : '低空气象数据底座平台'"
    subtitle="中国铁塔 UIUE 规范自动约束样板"
    :nav-items="navItems"
    :active-nav="activeNav"
    :breadcrumbs="breadcrumbs"
    user-name="值班工程师"
    @select-nav="(k) => (activeNav = k)"
  >
    <template #topbar-actions>
      <el-button size="small" :type="currentTheme === 'pc' ? 'primary' : 'default'" @click="switchTheme('pc')">
        PC 红主题
      </el-button>
      <el-button
        size="small"
        :type="currentTheme === 'screen-blue' ? 'primary' : 'default'"
        @click="switchTheme('screen-blue')"
      >
        大屏蓝主题
      </el-button>
    </template>

    <template #banner-left>
      <span class="ztt-num demo-clock">2026-12-01 09:30:00</span>
    </template>

    <template #banner-right>
      <el-button size="small" @click="switchTheme('pc')">切回 PC 端</el-button>
      <el-button
        size="small"
        :type="currentTheme === 'screen-blue' ? 'primary' : 'default'"
        @click="switchTheme('screen-blue')"
      >
        蓝
      </el-button>
      <el-button
        size="small"
        :type="currentTheme === 'screen-green' ? 'primary' : 'default'"
        @click="switchTheme('screen-green')"
      >
        绿
      </el-button>
    </template>

    <template #left>
      <div class="ztt-card demo-kpi-card">
        <div class="demo-card-title">在线铁塔阵元</div>
        <div class="ztt-num demo-kpi-value">128</div>
        <div class="demo-card-desc">反演时延 340 ms · 模糊帧率 3.2%</div>
      </div>
      <div class="ztt-card demo-kpi-card">
        <div class="demo-card-title">当前生效预警</div>
        <div class="ztt-num demo-kpi-value">2</div>
        <div class="demo-card-desc">东丽湖低空风切变中风险</div>
      </div>
    </template>

    <template #bottom>
      <div class="demo-dock-row">
        <span class="demo-card-title">三维风场与航线风险评估快捷操作</span>
        <div class="demo-btn-group">
          <el-button type="primary" data-test="open-dialog" @click="dialogOpen = true">
            配置阈值
          </el-button>
          <el-button @click="drawerOpen = true">查看处置预案</el-button>
        </div>
      </div>
    </template>

    <div class="demo-stack">
      <el-alert
        type="info"
        show-icon
        :closable="false"
        title="本页面全部样式均受 @ztt/ui Tokens、Element Plus 桥接主题及 Stylelint/ESLint 静态门禁约束。"
      />

      <div class="ztt-card demo-toolbar">
        <el-input v-model="queryText" placeholder="请输入铁塔站号或站点名称" class="demo-search" />
        <el-select v-model="selectedScene" class="demo-select">
          <el-option label="城市物流配送" value="logistics" />
          <el-option label="景区文旅观光" value="tourism" />
          <el-option label="城际低空交通" value="traffic" />
        </el-select>
        <el-button type="primary" data-test="open-dialog" @click="dialogOpen = true">
          新增阈值模板
        </el-button>
        <el-button plain type="primary" @click="drawerOpen = true">查看详情抽屉</el-button>
        <el-button @click="foldActions = !foldActions">
          {{ foldActions ? "切换 3 操作（图文）" : "切换 4 操作（自动折叠图标）" }}
        </el-button>
      </div>

      <div class="ztt-card">
        <div class="demo-section-head">
          <span class="demo-card-title">铁塔阵列实时融合观测台账</span>
          <el-badge value="实时" />
        </div>
        <ZttTable :data="rows" :columns="columns" :actions="tableActions" selectable />
      </div>
    </div>

    <ZttDialog
      v-model="dialogOpen"
      title="新增行业风险阈值模板"
      confirm-text="确定保存"
      cancel-text="取消"
      @confirm="onDialogConfirm"
    >
      <ZttForm :model="thresholdForm" :rules="thresholdRules">
        <el-form-item label="业务场景" prop="sceneName">
          <el-input v-model="thresholdForm.sceneName" placeholder="请输入业务场景" />
        </el-form-item>
        <el-form-item label="最大风速" prop="maxWind">
          <el-input v-model="thresholdForm.maxWind" placeholder="单位 m/s" />
        </el-form-item>
        <el-form-item label="最低能见度" prop="minVisibility">
          <el-input v-model="thresholdForm.minVisibility" placeholder="单位 m" />
        </el-form-item>
      </ZttForm>
    </ZttDialog>

    <ZttDrawer
      v-model="drawerOpen"
      title="低空风切变分级处置预案"
      confirm-text="下发预案"
      cancel-text="关闭"
      @confirm="drawerOpen = false"
    >
      <div class="demo-drawer-content">
        <div class="demo-card-title">
          <ZttIcon name="warning" :size="16" />
          <span>中风险处置建议（东丽湖起降点）</span>
        </div>
        <p class="demo-card-desc">
          建议将 150 m 以下起降航段调整为 220 m 巡航高度层，并对物流无人机启用 10 分钟滚动风切变复核。
        </p>
      </div>
    </ZttDrawer>
  </ZttLayoutShell>
</template>

<style scoped>
.demo-stack {
  display: flex;
  flex-direction: column;
  gap: var(--ztt-space-3);
  padding: var(--ztt-space-3);
}

.demo-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--ztt-space-3);
}

.demo-search {
  width: var(--ztt-layout-sidebar-width);
}

.demo-select {
  width: var(--ztt-layout-sidebar-width);
}

.demo-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--ztt-space-3);
}

.demo-card-title {
  display: inline-flex;
  align-items: center;
  gap: var(--ztt-space-2);
  color: var(--ztt-color-text-primary);
  font-size: var(--ztt-font-size-lg);
  line-height: var(--ztt-font-line-height-lg);
  font-weight: var(--ztt-font-weight-semibold);
}

.demo-card-desc {
  margin: 0;
  color: var(--ztt-color-text-secondary);
  font-size: var(--ztt-font-size-sm);
  line-height: var(--ztt-font-line-height-sm);
}

.demo-kpi-card {
  display: flex;
  flex-direction: column;
  gap: var(--ztt-space-2);
}

.demo-kpi-value {
  color: var(--ztt-color-primary);
  font-size: var(--ztt-font-size-2xl);
  line-height: var(--ztt-font-line-height-2xl);
  font-weight: var(--ztt-font-weight-bold);
}

.demo-clock {
  color: var(--ztt-color-text-secondary);
  font-size: var(--ztt-font-size-md);
}

.demo-dock-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ztt-space-3);
}

.demo-btn-group {
  display: inline-flex;
  align-items: center;
  gap: var(--ztt-space-3);
}

.demo-drawer-content {
  display: flex;
  flex-direction: column;
  gap: var(--ztt-space-3);
}
</style>

<script setup lang="ts" generic="Row extends Record<string, unknown>">
import { computed } from "vue";
import ZttIcon from "./ZttIcon.vue";
import {
  actionGapVariant,
  isActionDisabled,
  shouldUseIconOnlyActions,
  visibleTableActions,
  type ZttTableAction,
} from "./tableActions";

export interface ZttTableColumn {
  prop: string;
  label: string;
  unit?: string;
  tooltip?: string;
  width?: string | number;
  minWidth?: string | number;
  sortable?: boolean;
  fixed?: "left" | "right" | boolean;
  numeric?: boolean;
}

const props = withDefaults(
  defineProps<{
    data: Row[];
    columns: ZttTableColumn[];
    actions?: ZttTableAction<Row>[];
    loading?: boolean;
    emptyText?: string;
    selectable?: boolean;
    stripe?: boolean;
    actionColumnLabel?: string;
    actionColumnWidth?: number | string;
    maxHeight?: number | string;
  }>(),
  {
    actions: () => [],
    loading: false,
    emptyText: "暂无数据",
    selectable: false,
    stripe: false,
    actionColumnLabel: "操作",
    actionColumnWidth: 224,
    maxHeight: undefined,
  },
);

const emit = defineEmits<{
  "selection-change": [rows: Row[]];
}>();

const gapClass = computed(() =>
  actionGapVariant(props.columns.length + (props.actions.length ? 1 : 0)) === "wide"
    ? "ztt-table__actions--wide"
    : "ztt-table__actions--compact",
);

function formatHeader(col: ZttTableColumn): string {
  return col.unit ? `${col.label}（${col.unit}）` : col.label;
}
</script>

<template>
  <div v-loading="loading" class="ztt-table">
    <el-table
      :data="data"
      :stripe="stripe"
      :max-height="maxHeight"
      class="ztt-table__inner"
      @selection-change="(rows: Row[]) => emit('selection-change', rows)"
    >
      <el-table-column v-if="selectable" type="selection" width="44" align="left" />

      <el-table-column
        v-for="col in columns"
        :key="col.prop"
        :prop="col.prop"
        :width="col.width"
        :min-width="col.minWidth"
        :sortable="col.sortable"
        :fixed="col.fixed"
        align="left"
        show-overflow-tooltip
      >
        <template #header>
          <span class="ztt-table__header-cell">
            <span>{{ formatHeader(col) }}</span>
            <el-tooltip v-if="col.tooltip" :content="col.tooltip" placement="top">
              <span class="ztt-table__help">
                <ZttIcon name="help" :size="14" />
              </span>
            </el-tooltip>
          </span>
        </template>
        <template #default="{ row }">
          <slot :name="`cell-${col.prop}`" :row="row" :value="row[col.prop]">
            <span :class="{ 'ztt-num': col.numeric }">{{ row[col.prop] ?? "-" }}</span>
          </slot>
        </template>
      </el-table-column>

      <el-table-column
        v-if="actions.length > 0"
        :label="actionColumnLabel"
        :width="actionColumnWidth"
        fixed="right"
        align="left"
      >
        <template #default="{ row }">
          <div class="ztt-table__actions" :class="gapClass">
            <template v-for="action in visibleTableActions(actions, row)" :key="action.key">
              <el-tooltip
                v-if="shouldUseIconOnlyActions(visibleTableActions(actions, row).length)"
                :content="action.label"
                placement="top"
              >
                <el-button
                  link
                  :type="action.danger ? 'danger' : 'primary'"
                  :disabled="isActionDisabled(action, row)"
                  :aria-label="action.label"
                  class="ztt-table__action-btn"
                  @click="action.onClick(row)"
                >
                  <ZttIcon :name="action.icon" :size="14" />
                </el-button>
              </el-tooltip>
              <el-button
                v-else
                link
                :type="action.danger ? 'danger' : 'primary'"
                :disabled="isActionDisabled(action, row)"
                class="ztt-table__action-btn"
                @click="action.onClick(row)"
              >
                <ZttIcon :name="action.icon" :size="14" />
                <span>{{ action.label }}</span>
              </el-button>
            </template>
          </div>
        </template>
      </el-table-column>

      <template #empty>
        <el-empty :description="emptyText" :image-size="68" />
      </template>
    </el-table>
  </div>
</template>

<style scoped>
.ztt-table {
  width: 100%;
  background-color: var(--ztt-color-bg-surface);
  border-radius: var(--ztt-radius-base);
}

.ztt-table__inner {
  width: 100%;
}

.ztt-table__header-cell {
  display: inline-flex;
  align-items: center;
  gap: var(--ztt-space-2);
}

.ztt-table__help {
  display: inline-flex;
  color: var(--ztt-color-warning);
  cursor: help;
}

.ztt-table__actions {
  display: inline-flex;
  align-items: center;
}

.ztt-table__actions--wide {
  gap: var(--ztt-space-4);
}

.ztt-table__actions--compact {
  gap: var(--ztt-space-3);
}

.ztt-table__action-btn {
  display: inline-flex;
  align-items: center;
  gap: var(--ztt-space-2);
  margin: 0;
}
</style>

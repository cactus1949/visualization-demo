/**
 * 表格操作列展示策略（Q/ZTT 4004 9.1.1.2 & 9.1.1.6）：
 * - 操作列功能 >= 4 个时：只展示图标，鼠标悬浮展示提示文字；
 * - 操作列功能 < 4 个时：展示图文操作按钮；
 * - 当表头列数 <= 5（较少）时按钮间距 24px，否则 12px。
 */

export interface ZttTableAction<Row = Record<string, unknown>> {
  key: string;
  label: string;
  icon: string;
  danger?: boolean;
  disabled?: boolean | ((row: Row) => boolean);
  hidden?: boolean | ((row: Row) => boolean);
  onClick: (row: Row) => void;
}

export function isActionHidden<Row>(action: ZttTableAction<Row>, row: Row): boolean {
  return typeof action.hidden === "function" ? action.hidden(row) : Boolean(action.hidden);
}

export function isActionDisabled<Row>(action: ZttTableAction<Row>, row: Row): boolean {
  return typeof action.disabled === "function" ? action.disabled(row) : Boolean(action.disabled);
}

export function visibleTableActions<Row>(
  actions: readonly ZttTableAction<Row>[],
  row: Row,
): ZttTableAction<Row>[] {
  return actions.filter((a) => !isActionHidden(a, row));
}

export function shouldUseIconOnlyActions(visibleCount: number): boolean {
  return visibleCount >= 4;
}

export function actionGapVariant(columnCount: number): "wide" | "compact" {
  return columnCount <= 5 ? "wide" : "compact";
}

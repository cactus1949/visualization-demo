import {
  ZTT_BASE_TOKENS,
  ZTT_CHART_COLORS,
  ZTT_THEME_TOKENS,
  type ZttGeneratedTheme,
} from "../generated/tokens.ts";

export interface ZttEChartsThemeOptions {
  /** 是否将数据 01 替换为当前主题色（规范 4.1.3 / 4.1.5 允许自定义数据 01，其余 9 色固定） */
  useBrandAsFirstColor?: boolean;
}

/**
 * 生成符合 Q/ZTT 4003 / 4004 第 10 章的 ECharts 主题对象（可直接传给 `echarts.registerTheme`）。
 */
export function createZttEChartsTheme(
  theme: ZttGeneratedTheme = "screen-blue",
  options: ZttEChartsThemeOptions = {},
): Record<string, unknown> {
  const palette = ZTT_THEME_TOKENS[theme];
  const isDark = theme !== "pc";
  const seriesColors: string[] = [...ZTT_CHART_COLORS];
  if (options.useBrandAsFirstColor) {
    seriesColors[0] = palette["--ztt-color-primary"];
  }

  return {
    color: seriesColors,
    backgroundColor: "transparent",
    textStyle: {
      fontFamily: ZTT_BASE_TOKENS["--ztt-font-family-base"],
      fontSize: 12,
      color: palette["--ztt-color-text-regular"],
    },
    title: {
      textStyle: {
        color: palette["--ztt-color-text-primary"],
        fontSize: 16,
        fontWeight: 600,
      },
      subtextStyle: {
        color: palette["--ztt-color-text-secondary"],
        fontSize: 12,
      },
    },
    legend: {
      type: "scroll",
      itemWidth: 12,
      itemHeight: 12,
      itemGap: 12,
      textStyle: {
        color: palette["--ztt-color-text-regular"],
        fontSize: 12,
      },
      inactiveColor: palette["--ztt-color-text-disabled"],
      pageIconColor: palette["--ztt-color-primary"],
      pageIconInactiveColor: palette["--ztt-color-text-disabled"],
      pageTextStyle: {
        color: palette["--ztt-color-text-secondary"],
      },
    },
    tooltip: {
      backgroundColor: isDark ? palette["--ztt-color-bg-overlay"] : "#FFFFFF",
      borderColor: palette["--ztt-color-border"],
      borderWidth: 1,
      textStyle: {
        color: palette["--ztt-color-text-primary"],
        fontSize: 12,
      },
      extraCssText: `border-radius: 4px; box-shadow: ${palette["--ztt-shadow-dialog"]};`,
    },
    categoryAxis: {
      axisLine: { show: true, lineStyle: { color: palette["--ztt-color-divider"] } },
      axisTick: { show: false },
      axisLabel: { color: palette["--ztt-color-text-secondary"], fontSize: 12 },
      splitLine: { show: false },
    },
    valueAxis: {
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: palette["--ztt-color-text-secondary"], fontSize: 12 },
      splitLine: { show: true, lineStyle: { color: palette["--ztt-color-divider"] } },
    },
    line: {
      smooth: false,
      symbol: "circle",
      symbolSize: 6,
      lineStyle: { width: 2 },
    },
    bar: {
      barMaxWidth: 32,
      itemStyle: { borderRadius: [2, 2, 0, 0] },
    },
    pie: {
      label: {
        color: palette["--ztt-color-text-regular"],
        fontSize: 12,
      },
      labelLine: {
        smooth: 0.2,
        length: 12,
        length2: 12,
      },
      avoidLabelOverlap: true,
    },
  };
}

/**
 * 规范 10.1.1.3：饼图 / 环形图只显示前 6 项引线文字，超过 6 项自动隐藏其余引线防止堆积。
 */
export function applyZttPieLabelLimit<
  T extends {
    name: string;
    value: number;
    label?: Record<string, unknown>;
    labelLine?: Record<string, unknown>;
  },
>(items: readonly T[], maxLabels = 6): T[] {
  return items.map((item, index) => {
    if (index < maxLabels) return { ...item };
    return {
      ...item,
      label: { show: false, ...(item.label ?? {}) },
      labelLine: { show: false, ...(item.labelLine ?? {}) },
    };
  });
}

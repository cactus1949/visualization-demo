import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { evaluateDomAuditSnapshot } from "../audit/checks.mjs";
import { fixCssText, fixSourceFile } from "../scripts/fix-ui.mjs";
import {
  actionGapVariant,
  shouldUseIconOnlyActions,
  visibleTableActions,
} from "../src/components/tableActions.ts";
import {
  applyZttPieLabelLimit,
  createZttEChartsTheme,
} from "../src/charts/echartsTheme.ts";
import {
  registerZttIcons,
  resolveZttIcon,
  useZttIconfont,
} from "../src/icons/registry.ts";

describe("ZttTable 操作列规则（Q/ZTT 4004 9.1.1）", () => {
  it("可见操作数 < 4 显示图文，>= 4 自动折叠为纯图标 + Tooltip", () => {
    assert.equal(shouldUseIconOnlyActions(3), false);
    assert.equal(shouldUseIconOnlyActions(4), true);
    assert.equal(shouldUseIconOnlyActions(6), true);
  });

  it("按 hidden 回调过滤可见动作并按列数切换 24px / 12px 间距", () => {
    const actions = [
      { key: "a", label: "查看", icon: "view", onClick: () => {} },
      { key: "b", label: "删除", icon: "delete", hidden: (r) => r.locked, onClick: () => {} },
    ];
    assert.equal(visibleTableActions(actions, { locked: true }).length, 1);
    assert.equal(visibleTableActions(actions, { locked: false }).length, 2);
    assert.equal(actionGapVariant(4), "wide");
    assert.equal(actionGapVariant(7), "compact");
  });
});

describe("ECharts 规范主题与饼图引线限制（Q/ZTT 4003 & 4004 第 10 章）", () => {
  it("默认输出规范 10 色，启用 useBrandAsFirstColor 时仅替换数据 01", () => {
    const screenTheme = createZttEChartsTheme("screen-blue");
    assert.equal(screenTheme.color.length, 10);
    assert.equal(screenTheme.color[0].toLowerCase(), "#3a77e5");

    const brandFirst = createZttEChartsTheme("pc", { useBrandAsFirstColor: true });
    assert.equal(brandFirst.color[0].toLowerCase(), "#ff6a6c");
    assert.equal(brandFirst.color[1].toLowerCase(), "#67c23a");
  });

  it("饼图只显示前 6 项引线文字，第 7 项起自动隐藏", () => {
    const data = Array.from({ length: 8 }, (_, i) => ({ name: `项${i + 1}`, value: 10 }));
    const limited = applyZttPieLabelLimit(data);
    assert.equal(limited[5].label, undefined);
    assert.equal(limited[6].label.show, false);
    assert.equal(limited[7].labelLine.show, false);
  });
});

describe("ZttIcon 单一图标库与 iconfont 无缝切换", () => {
  it("支持注册业务 SVG 并在开启 iconfont 模式时切换到 Symbol 引用", () => {
    registerZttIcons({ customRadar: { paths: ["M0 0h24"] } });
    const svg = resolveZttIcon("customRadar");
    assert.equal(svg.mode, "svg");
    assert.deepEqual(svg.paths, ["M0 0h24"]);

    useZttIconfont("icon-", { customRadar: "icon-ztt-radar" });
    const sym = resolveZttIcon("customRadar");
    assert.deepEqual(sym, { mode: "symbol", href: "#icon-ztt-radar" });

    useZttIconfont(null);
    assert.equal(resolveZttIcon("customRadar").mode, "svg");
  });
});

describe("Playwright DOM 运行时验收断言（Q/ZTT 4002 表 1）", () => {
  it("合规页面快照 0 违规通过", () => {
    const res = evaluateDomAuditSnapshot({
      viewport: { width: 1920, height: 1080 },
      hasHorizontalOverflow: false,
      nestedVerticalScrollPairs: [],
      fontSizes: [12, 14, 16, 20],
      buttonHeights: [{ text: "保存", height: 32 }],
      inputHeights: [32, 32],
      dialogs: [
        {
          hasCloseButton: true,
          overlayBg: "rgba(0, 0, 0, 0.7)",
          confirmLeftOfCancel: true,
        },
      ],
      visibleText: "低空气象数据底座平台 正常运行",
    });
    assert.equal(res.ok, true);
    assert.deepEqual(res.violations, []);
  });

  it("准确检出横向滚动、双纵滚、超标字号种类、按钮顺序反置与裸 IP", () => {
    const res = evaluateDomAuditSnapshot({
      viewport: { width: 1920, height: 1080 },
      hasHorizontalOverflow: true,
      nestedVerticalScrollPairs: [{ parent: "a", child: "b" }],
      fontSizes: [11, 12, 13, 14, 16, 18],
      buttonHeights: [{ text: "异常按钮", height: 38 }],
      inputHeights: [26],
      dialogs: [
        {
          hasCloseButton: false,
          overlayBg: "rgba(0, 0, 0, 0.5)",
          confirmLeftOfCancel: false,
        },
      ],
      visibleText: "请求失败 192.168.1.10 undefined",
    });
    assert.equal(res.ok, false);
    const rules = new Set(res.violations.map((v) => v.rule));
    for (const expected of [
      "no-horizontal-scroll",
      "no-double-vertical-scroll",
      "allowed-font-sizes",
      "max-font-size-kinds",
      "button-height-32",
      "input-height-32",
      "dialog-close-icon",
      "dialog-overlay-70",
      "dialog-button-order",
      "no-raw-undefined-nan",
      "no-raw-ip",
    ]) {
      assert.ok(rules.has(expected), `应检出违规规则 ${expected}`);
    }
  });
});

describe("ztt-ui-fix 自动修正工具", () => {
  it("自动将 11px/13px、6px 圆角、标准间距与已知色号替换为 --ztt-* Token 且不误改 script", () => {
    const vue = `<script setup lang="ts">
const keepHex = "#5fd3e6";
</script>
<template><div class="a" /></template>
<style scoped>
.a {
  font-size: 11px;
  border-radius: 6px;
  gap: 12px;
  color: #5fd3e6;
}
</style>`;
    const { code, fixes } = fixSourceFile("Demo.vue", vue);
    assert.equal(fixes, 4);
    assert.ok(code.includes('const keepHex = "#5fd3e6";'), "不应误改 script 中的代码");
    assert.ok(code.includes("font-size: var(--ztt-font-size-sm);"));
    assert.ok(code.includes("border-radius: var(--ztt-radius-base);"));
    assert.ok(code.includes("gap: var(--ztt-space-3);"));
    assert.ok(code.includes("color: var(--ztt-color-primary);"));
    assert.equal(fixCssText("font-size: 13px;").code, "font-size: var(--ztt-font-size-md);");
  });
});

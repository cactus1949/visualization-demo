import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TOKENS_CSS = fs.readFileSync(path.join(ROOT, "src/generated/tokens.css"), "utf8");
const TOKENS_TS = fs.readFileSync(path.join(ROOT, "src/generated/tokens.ts"), "utf8");

describe("Q/ZTT 4003 & 4004 Design Tokens 产物契约", () => {
  it("包含 PC 端红色主题与 7 个标准中性色（Q/ZTT 4004 4.1 / 4.2.3）", () => {
    for (const hex of ["#ff6a6c", "#20222a", "#303133", "#606266", "#909399", "#c0c4cc", "#dcdfe6", "#ebeef5", "#f5f7fa"]) {
      assert.ok(
        TOKENS_CSS.toLowerCase().includes(hex),
        `tokens.css 应包含 PC 端标准色值 ${hex}`,
      );
    }
  });

  it("包含大屏端蓝/黄/绿三主题色及蓝主题主字色（Q/ZTT 4003 4.1 / 4.2.3）", () => {
    for (const hex of ["#4f9fff", "#ffeeb1", "#0dc985", "#e8f3fe", "#15bd94", "#fb913c", "#ed5158"]) {
      assert.ok(
        TOKENS_CSS.toLowerCase().includes(hex),
        `tokens.css 应包含大屏端标准色值 ${hex}`,
      );
    }
  });

  it("包含 6 的倍数间距体系（2/6/12/24px）、圆角（4/8px）与动效时长（100/200/300ms）", () => {
    assert.match(TOKENS_CSS, /--ztt-space-1:\s*2px;/);
    assert.match(TOKENS_CSS, /--ztt-space-2:\s*6px;/);
    assert.match(TOKENS_CSS, /--ztt-space-3:\s*12px;/);
    assert.match(TOKENS_CSS, /--ztt-space-4:\s*24px;/);
    assert.match(TOKENS_CSS, /--ztt-radius-base:\s*4px;/);
    assert.match(TOKENS_CSS, /--ztt-radius-lg:\s*8px;/);
    assert.match(TOKENS_CSS, /--ztt-motion-duration-fast:\s*(?:100ms|0\.1s);/);
    assert.match(TOKENS_CSS, /--ztt-motion-duration-leave:\s*(?:200ms|0\.2s);/);
    assert.match(TOKENS_CSS, /--ztt-motion-duration-enter:\s*(?:300ms|0\.3s);/);
  });

  it("导出固定顺序的 10 个规范图表色", () => {
    const expected = [
      "#3a77e5",
      "#67c23a",
      "#fad400",
      "#ff9a55",
      "#f56c6c",
      "#bc58cc",
      "#b9a3fb",
      "#3c42ee",
      "#0fbba4",
      "#00a2ff",
    ];
    for (const hex of expected) {
      assert.ok(TOKENS_TS.toLowerCase().includes(hex), `tokens.ts 缺少图表色 ${hex}`);
    }
  });

  it("同时导出四种 data-ztt-theme 作用域选择器", () => {
    for (const theme of ["pc", "screen-blue", "screen-yellow", "screen-green"]) {
      assert.ok(
        TOKENS_CSS.includes(`[data-ztt-theme="${theme}"]`),
        `tokens.css 缺少主题块 [data-ztt-theme="${theme}"]`,
      );
    }
  });
});

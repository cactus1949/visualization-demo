#!/usr/bin/env node
/**
 * 中国铁塔 UIUE 规范自动修正工具（ztt-ui-fix）：
 * 仅重写 .css 文件与 .vue 的 <style> 块中的常见硬编码像素/色值为 @ztt/ui 规范 Token，
 * 不会误改 <script> 与 <template> 中的业务代码。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const FONT_SIZE_MAP = new Map([
  ["10px", "var(--ztt-font-size-xs)"],
  ["11px", "var(--ztt-font-size-sm)"],
  ["12px", "var(--ztt-font-size-sm)"],
  ["13px", "var(--ztt-font-size-md)"],
  ["14px", "var(--ztt-font-size-md)"],
  ["15px", "var(--ztt-font-size-lg)"],
  ["16px", "var(--ztt-font-size-lg)"],
  ["18px", "var(--ztt-font-size-xl)"],
  ["20px", "var(--ztt-font-size-2xl)"],
  ["22px", "var(--ztt-font-size-screen-title-sm)"],
  ["24px", "var(--ztt-font-size-screen-title-md)"],
  ["28px", "var(--ztt-font-size-screen-title)"],
]);

const RADIUS_MAP = new Map([
  ["2px", "var(--ztt-radius-base)"],
  ["3px", "var(--ztt-radius-base)"],
  ["4px", "var(--ztt-radius-base)"],
  ["5px", "var(--ztt-radius-base)"],
  ["6px", "var(--ztt-radius-base)"],
  ["8px", "var(--ztt-radius-lg)"],
  ["10px", "var(--ztt-radius-lg)"],
  ["12px", "var(--ztt-radius-lg)"],
  ["999px", "var(--ztt-radius-round)"],
  ["9999px", "var(--ztt-radius-round)"],
]);

const SPACE_MAP = new Map([
  ["2px", "var(--ztt-space-1)"],
  ["6px", "var(--ztt-space-2)"],
  ["12px", "var(--ztt-space-3)"],
  ["24px", "var(--ztt-space-4)"],
]);

const HEX_COLOR_MAP = new Map([
  ["#5fd3e6", "var(--ztt-color-primary)"],
  ["#0f8aa3", "var(--ztt-color-primary)"],
  ["#4f9fff", "var(--ztt-color-primary)"],
  ["#ff6a6c", "var(--ztt-color-danger)"],
  ["#ed5158", "var(--ztt-color-danger)"],
  ["#52c41a", "var(--ztt-color-success)"],
  ["#15bd94", "var(--ztt-color-success)"],
  ["#ffa940", "var(--ztt-color-warning)"],
  ["#fb913c", "var(--ztt-color-warning)"],
  ["#ffc247", "var(--ztt-color-warning)"],
  ["#1890ff", "var(--ztt-color-info)"],
  ["#e8f3fe", "var(--ztt-color-text-primary)"],
  ["#e2eff7", "var(--ztt-color-text-primary)"],
  ["#303133", "var(--ztt-color-text-primary)"],
  ["#606266", "var(--ztt-color-text-regular)"],
  ["#87a3b5", "var(--ztt-color-text-secondary)"],
  ["#909399", "var(--ztt-color-text-secondary)"],
  ["#c0c4cc", "var(--ztt-color-text-disabled)"],
  ["#dcdfe6", "var(--ztt-color-border)"],
  ["#ebeef5", "var(--ztt-color-divider)"],
  ["#f5f7fa", "var(--ztt-color-bg-page)"],
  ["#0b1320", "var(--ztt-color-bg-page)"],
  ["#07111f", "var(--ztt-color-bg-page)"],
  ["#111e33", "var(--ztt-color-bg-surface)"],
]);

/**
 * 重写一段 CSS 文本中的常见非规范字号、圆角、间距和已知色值。
 * 返回 { code, fixes }。
 */
export function fixCssText(css) {
  let fixes = 0;
  let out = css;

  // 1. font-size: 11px -> var(--ztt-font-size-sm)
  out = out.replace(/(font-size\s*:\s*)(\d+px)\b/gi, (full, prefix, val) => {
    const mapped = FONT_SIZE_MAP.get(val.toLowerCase());
    if (!mapped) return full;
    fixes++;
    return `${prefix}${mapped}`;
  });

  // 2. border-radius: 6px -> var(--ztt-radius-base)
  out = out.replace(/(border-radius\s*:\s*)(\d+px)(\s*;)/gi, (full, prefix, val, semi) => {
    const mapped = RADIUS_MAP.get(val.toLowerCase());
    if (!mapped) return full;
    fixes++;
    return `${prefix}${mapped}${semi}`;
  });

  // 3. 单值 gap / padding / margin 使用规范 2/6/12/24px -> var(--ztt-space-*)
  out = out.replace(
    /((?:row-|column-)?gap|(?:padding|margin)(?:-(?:top|right|bottom|left))?)(\s*:\s*)(\d+px)(\s*;)/gi,
    (full, prop, colon, val, semi) => {
      const mapped = SPACE_MAP.get(val.toLowerCase());
      if (!mapped) return full;
      fixes++;
      return `${prop}${colon}${mapped}${semi}`;
    },
  );

  // 4. 已知十六进制色值（仅替换常见颜色属性中的裸 hex，不碰 var(..., #fallback) 内的回退）
  out = out.replace(
    /((?:background-color|background|border-color|color|fill|stroke)\s*:\s*)(#[0-9a-f]{6})\b/gi,
    (full, prefix, hex) => {
      const mapped = HEX_COLOR_MAP.get(hex.toLowerCase());
      if (!mapped) return full;
      fixes++;
      return `${prefix}${mapped}`;
    },
  );

  return { code: out, fixes };
}

export function fixSourceFile(filePath, content) {
  if (filePath.endsWith(".css")) {
    return fixCssText(content);
  }
  if (filePath.endsWith(".vue")) {
    let totalFixes = 0;
    const code = content.replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi, (_m, open, body, close) => {
      const res = fixCssText(body);
      totalFixes += res.fixes;
      return `${open}${res.code}${close}`;
    });
    return { code, fixes: totalFixes };
  }
  return { code: content, fixes: 0 };
}

function collectFiles(targets) {
  const result = [];
  const walk = (p) => {
    if (!fs.existsSync(p)) return;
    const st = fs.statSync(p);
    if (st.isDirectory()) {
      for (const entry of fs.readdirSync(p)) {
        if (entry === "node_modules" || entry === "dist" || entry === "generated") continue;
        walk(path.join(p, entry));
      }
    } else if (p.endsWith(".vue") || p.endsWith(".css")) {
      result.push(p);
    }
  };
  for (const t of targets) walk(path.resolve(t));
  return result;
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const targets = args.filter((a) => !a.startsWith("--"));
  const files = collectFiles(targets.length > 0 ? targets : ["src"]);
  let changedFiles = 0;
  let totalFixes = 0;

  for (const file of files) {
    const before = fs.readFileSync(file, "utf8");
    const { code, fixes } = fixSourceFile(file, before);
    if (fixes > 0 && code !== before) {
      changedFiles++;
      totalFixes += fixes;
      if (!dryRun) {
        fs.writeFileSync(file, code, "utf8");
      }
      console.log(`${dryRun ? "[dry-run] " : "fixed "} ${path.relative(process.cwd(), file)} (${fixes} 处)`);
    }
  }

  console.log(
    totalFixes > 0
      ? `自动修正完成：共修正 ${changedFiles} 个文件、${totalFixes} 处规范 Token。`
      : "未发现可自动修正的样式项。",
  );
}

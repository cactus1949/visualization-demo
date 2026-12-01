#!/usr/bin/env node
/**
 * 统一调用 @ztt/ui 的静态检测、自动修正与 Playwright 运行时巡检。
 * 用法：
 *   node scripts/ui-guard.mjs check [files...]   # 检查全部或指定文件
 *   node scripts/ui-guard.mjs diff               # 仅检查 git 变更文件（用于 pre-push / 快速增量）
 *   node scripts/ui-guard.mjs fix [files...]     # 自动修正 Token + stylelint --fix + eslint --fix
 *   node scripts/ui-guard.mjs audit [url]        # 运行 Playwright Q/ZTT 4002 表 1 验收巡检
 */
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WEB_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const REPO_ROOT = path.resolve(WEB_DIR, "..");
const ZTT_DIR = path.resolve(REPO_ROOT, "packages/ztt-ui");
const ZTT_BIN = path.join(ZTT_DIR, "node_modules/.bin");

/** Stylelint 18 依赖 Node 22+（Set.prototype.union）；若当前终端是 Node 20，自动切换到本机 nvm 的 Node 22+。 */
function resolveNodeEnv() {
  const major = Number(process.versions.node.split(".")[0]);
  if (major >= 22) return { nodeBin: process.execPath, env: process.env };
  const nvmDir = path.join(os.homedir(), ".nvm/versions/node");
  if (fs.existsSync(nvmDir)) {
    const candidates = fs
      .readdirSync(nvmDir)
      .filter((v) => /^v(22|24|26)\./.test(v))
      .sort()
      .reverse();
    for (const v of candidates) {
      const binDir = path.join(nvmDir, v, "bin");
      const nodePath = path.join(binDir, "node");
      if (fs.existsSync(nodePath)) {
        return {
          nodeBin: nodePath,
          env: { ...process.env, PATH: `${binDir}:${process.env.PATH ?? ""}` },
        };
      }
    }
  }
  console.error("[ZTT UI 门禁] 需要 Node >= 22（当前为 " + process.version + "），请先运行 `nvm use 22`。");
  process.exit(1);
}

const { nodeBin: NODE_BIN, env: RUN_ENV } = resolveNodeEnv();

function runBin(cmd, args, cwd = WEB_DIR) {
  const res = spawnSync(cmd, args, { cwd, stdio: "inherit", env: RUN_ENV });
  return res.status ?? 1;
}

function gitChangedWebFiles() {
  const candidates = new Set();
  const tryGit = (gitArgs) => {
    try {
      const out = execFileSync("git", gitArgs, { cwd: REPO_ROOT, encoding: "utf8" });
      for (const line of out.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        if (trimmed.startsWith("web/src/") && /\.(vue|css|ts)$/.test(trimmed)) {
          const abs = path.join(REPO_ROOT, trimmed);
          if (fs.existsSync(abs)) candidates.add(path.relative(WEB_DIR, abs));
        }
      }
    } catch {
      // ignore if upstream does not exist
    }
  };
  tryGit(["diff", "--name-only", "--diff-filter=ACMR", "@{u}..HEAD"]);
  tryGit(["diff", "--name-only", "--diff-filter=ACMR", "HEAD"]);
  tryGit(["ls-files", "--others", "--exclude-standard", "web/src"]);
  return Array.from(candidates);
}

function runCheck(targets) {
  const cssTargets = targets.filter((t) => /\.(css|vue)$/.test(t) || !t.includes("."));
  const vueTargets = targets.filter((t) => /\.(vue|ts)$/.test(t) || !t.includes("."));
  let exitCode = 0;

  if (cssTargets.length > 0) {
    const code = runBin(path.join(ZTT_BIN, "stylelint"), [
      "--config",
      path.join(ZTT_DIR, "lint/stylelint.config.mjs"),
      "--config-basedir",
      ZTT_DIR,
      "--allow-empty-input",
      ...cssTargets,
    ]);
    if (code !== 0) exitCode = code;
  }

  if (vueTargets.length > 0) {
    const code = runBin(path.join(ZTT_BIN, "eslint"), [
      "--config",
      path.join(ZTT_DIR, "lint/eslint.config.mjs"),
      "--no-error-on-unmatched-pattern",
      ...vueTargets,
    ]);
    if (code !== 0) exitCode = code;
  }

  return exitCode;
}

function runFix(targets) {
  const fixTargets = targets.length > 0 ? targets : ["src"];
  // 1. 先跑 @ztt/ui 的 Token 自动修正（字号、圆角、间距、已知色值）
  runBin(NODE_BIN, [path.join(ZTT_DIR, "scripts/fix-ui.mjs"), ...fixTargets]);

  // 2. 再跑 Stylelint --fix 与 ESLint --fix
  const cssTargets = fixTargets.map((t) => (t === "src" ? "src/**/*.{css,vue}" : t));
  runBin(path.join(ZTT_BIN, "stylelint"), [
    "--config",
    path.join(ZTT_DIR, "lint/stylelint.config.mjs"),
    "--config-basedir",
    ZTT_DIR,
    "--allow-empty-input",
    "--fix",
    ...cssTargets,
  ]);

  runBin(path.join(ZTT_BIN, "eslint"), [
    "--config",
    path.join(ZTT_DIR, "lint/eslint.config.mjs"),
    "--no-error-on-unmatched-pattern",
    "--fix",
    ...fixTargets,
  ]);
}

const [mode = "check", ...rawRest] = process.argv.slice(2);
const rest = rawRest.filter((a) => a !== "--");

if (mode === "check") {
  const targets = rest.length > 0 ? rest : ["src/**/*.{css,vue}", "src"];
  const cssTargets = rest.length > 0 ? rest : ["src/**/*.{css,vue}"];
  const vueTargets = rest.length > 0 ? rest : ["src"];
  let code = runBin(path.join(ZTT_BIN, "stylelint"), [
    "--config",
    path.join(ZTT_DIR, "lint/stylelint.config.mjs"),
    "--config-basedir",
    ZTT_DIR,
    "--allow-empty-input",
    ...cssTargets,
  ]);
  const vueCode = runBin(path.join(ZTT_BIN, "eslint"), [
    "--config",
    path.join(ZTT_DIR, "lint/eslint.config.mjs"),
    "--no-error-on-unmatched-pattern",
    ...vueTargets,
  ]);
  if (vueCode !== 0) code = vueCode;
  if (code !== 0) {
    console.error("\n[ZTT UI 门禁] 发现不合规项。可运行 `npm run lint:ui:fix` 自动修正可修复项。");
  }
  process.exit(code);
} else if (mode === "diff") {
  const files = gitChangedWebFiles();
  if (files.length === 0) {
    console.log("[ZTT UI 门禁] 未检测到 web/src 样式或组件变更，直接放行。");
    process.exit(0);
  }
  console.log(`[ZTT UI 门禁] 正在检查 ${files.length} 个变更文件：\n  ${files.join("\n  ")}`);
  const code = runCheck(files);
  if (code !== 0) {
    console.error(
      "\n[ZTT UI 门禁] 拦截：变更文件存在 UI 规范不合规项。\n" +
        "建议先运行：cd web && npm run lint:ui:fix\n" +
        "再运行复检：cd web && npm run lint:ui:diff",
    );
  }
  process.exit(code);
} else if (mode === "fix") {
  runFix(rest);
  process.exit(0);
} else if (mode === "audit") {
  const url = rest[0] ?? "http://127.0.0.1:5174/?format=sz3";
  const extra = rest.slice(1);
  const code = runBin(
    NODE_BIN,
    [path.join(ZTT_DIR, "audit/cli.mjs"), url, "--wait", "2500", ...extra],
    ZTT_DIR,
  );
  process.exit(code);
} else {
  console.error(`Unknown mode: ${mode}. Expected check | diff | fix | audit.`);
  process.exit(2);
}

# `@ztt/ui` — 中国铁塔两翼业务 UIUE 规范底座

将《中国铁塔两翼业务 UIUE 设计规范》（`Q/ZTT 4002—2024` 总则、`Q/ZTT 4003—2024` 大屏端、`Q/ZTT 4004—2024` PC 端）固化为可独立安装的工程包，供多个独立前端仓库共享。设计规格见 [SPEC.md](./SPEC.md)。

## 1. 在独立业务仓库中接入

### 安装

将 `packages/ztt-ui` 单独建仓（或先用本地路径/Git 依赖）：

```json
{
  "dependencies": {
    "@ztt/ui": "git+ssh://git@your-git-host/ztt-ui.git#v1.0.0"
  }
}
```

### 入口引入（`src/main.ts`）

```ts
import { createApp } from "vue";
import ElementPlus from "element-plus";
import zhCn from "element-plus/es/locale/lang/zh-cn";
import "element-plus/dist/index.css";
import "element-plus/theme-chalk/dark/css-vars.css";
import "@ztt/ui/theme.css";
import { setZttTheme } from "@ztt/ui";
import App from "./App.vue";

// PC 后台系统选 "pc"；三维大屏系统选 "screen-blue"（另支持 screen-yellow / screen-green）
setZttTheme("screen-blue");

createApp(App).use(ElementPlus, { locale: zhCn, size: "default" }).mount("#app");
```

### 接入静态检测门禁（两行配置）

**`stylelint.config.mjs`**：
```js
import { createZttStylelintConfig } from "@ztt/ui/stylelint";

export default createZttStylelintConfig({
  // 老代码可先豁免，新增/改造文件 100% 强制检查
  ignoreFiles: ["src/legacy/**"],
});
```

**`eslint.config.mjs`**：
```js
import { createZttEslintConfig } from "@ztt/ui/eslint";

export default createZttEslintConfig({
  ignores: ["src/legacy/**"],
});
```

在业务仓库 `package.json` 加上一键门禁命令：
```json
{
  "scripts": {
    "lint:ui": "stylelint \"src/**/*.{css,vue}\" && eslint src"
  }
}
```

### 接入合作方 `iconfont`（拿到资源包后 1 行切换）

```ts
import { useZttIconfont } from "@ztt/ui";

// 引入合作方 iconfont.js（Symbol 模式）后：
useZttIconfont("icon-", {
  tower: "icon-tieta",
  camera: "icon-shexiangji",
});
```

### 运行时 DOM 验收巡检（Playwright）

```bash
npx ztt-ui-audit http://localhost:5173 --width 1920 --height 1080 --screenshot ./audit.png
```

## 2. 给 AI Coding Agent 的极简规则（写进各前端仓库 `AGENTS.md`）

无需把 275 页规范塞进上下文，只需在业务仓库 `AGENTS.md` 加这几行：

```markdown
## UI 规范门禁（@ztt/ui）
- 颜色、字号、行高、间距、圆角、阴影、动效时长一律使用 `var(--ztt-*)`；禁止裸色号、魔法像素和静态内联 `style`。
- 弹窗/抽屉/表格/表单/布局/图标使用 `ZttDialog`、`ZttDrawer`、`ZttTable`、`ZttForm`、`ZttLayoutShell`、`ZttIcon`，其余基础控件直接用 Element Plus。
- 每次修改前端代码后必须运行 `npm run lint:ui` 且零报错。
```

## 3. 本包开发与验证命令（要求 Node 22.22+）

```bash
npm run tokens:build   # DTCG JSON -> src/generated/tokens.{css,ts}
npm run lint:ui        # Stylelint + ESLint 自检
npm run typecheck      # vue-tsc 类型检查
npm test               # Token 契约、Lint 行为与逻辑单测
npm run build          # 构建双主题样板页
npm run dev            # 本地预览样板页（?theme=pc 或 ?theme=screen-blue）
```

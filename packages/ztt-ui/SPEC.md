# `@ztt/ui` 设计系统底座规格（Q/ZTT 4002 / 4003 / 4004—2024）

## 1. 目标

将中国铁塔两翼业务企业标准沉淀为独立可安装的前端工程包 `@ztt/ui`（当前位于 `packages/ztt-ui/`，可直接独立拆仓供多个前端系统引用），使后续页面开发不依赖人工或 Agent 记忆规范原文：

- **样式默认合规**：DTCG Tokens 单一真相源 + Element Plus 全局主题桥接，写标准组件即合规。
- **结构默认合规**：少量骨架组件锁死 CSS 无法约束的结构规则（布局防双滚、弹窗按钮左主右次、操作列自动折叠）。
- **静态强制门禁**：Stylelint + ESLint 拦截裸色号、魔法像素、内联样式、裸 HTML 控件和绕过封装的弹窗/图标。
- **运行时自动巡检**：Playwright 脚本对照总则 Q/ZTT 4002 表 1 自动验证真实渲染结果。

## 2. 模块与对外接口

包名：`@ztt/ui`（ESM，Vue 3.5+，Element Plus 2.x）。依赖单向：`tokens -> styles -> components/charts -> lint/audit`。

| 导出入口 | 内容 |
| --- | --- |
| `@ztt/ui/tokens.css` | 由 `tokens/*.tokens.json` 编译生成的 CSS 变量，支持 `data-ztt-theme="pc \| screen-blue \| screen-yellow \| screen-green"` |
| `@ztt/ui/theme.css` | Element Plus 主题桥接 CSS（映射 `--ztt-*` 到 `--el-*`，锁死 4 态透明度 100%/60%/80%/40%、4px 圆角、32px/24px 控件高度、40px/46px 表高、70% 遮罩、6px 滚动条） |
| `@ztt/ui/tokens` | 强类型 JS/TS Token 常量（色板、10 色图表序、字号行高、间距、动效） |
| `@ztt/ui` | `setZttTheme` / `getZttTheme`、`createZttEChartsTheme`、6 个骨架组件：`ZttLayoutShell`、`ZttDialog`、`ZttDrawer`、`ZttTable`、`ZttIcon`、`ZttForm` |
| `@ztt/ui/stylelint` | Stylelint 共享配置（支持 `.css` 与 `.vue` `<style>`） |
| `@ztt/ui/eslint` | ESLint Flat Config 共享配置（支持 `.vue` `<template>` 与 `.ts`） |
| `@ztt/ui/audit` | Playwright DOM 巡检库及 CLI `ztt-ui-audit <url>` |

### 核心约束映射

1. **主题体系**
   - `pc`（Q/ZTT 4004）：主色 `#FF6A6C`，辅助色 `#52C41A / #FFA940 / #FF6A6C / #1890FF`，深色侧边栏 `#20222A`，中性色 `#303133 / #606266 / #909399 / #C0C4CC / #DCDFE6 / #EBEEF5 / #F5F7FA`，间距 `2 / 6 / 12 / 24px`。
   - `screen-blue`（Q/ZTT 4003 默认）：主色 `#4F9FFF`（另提供 `screen-yellow` `#FFEEB1`、`screen-green` `#0DC985`），辅助色 `#15BD94 / #FB913C / #ED5158`，主字 `#E8F3FE`（次 70%、禁 40%），间距 `2 / 6 / 12px`。
   - 通用：系统字体栈（苹方 / 微软雅黑 / 思源黑体）+ 数字类 `.ztt-num`（`DIN Pro` 优先，无授权降级系统等宽数字）；圆角 `4px / 8px`；动效 `100ms / 200ms(ease-in) / 300ms(ease-out, ease-in-out)`；图表 10 色顺序固定。
2. **骨架组件约束**
   - `ZttLayoutShell`：PC 端支持 `240px / 64px` 折叠导航 + 顶栏 + 面包屑；大屏端支持 `72px`（非 1920 下 `6.6%`）Banner + 并列 / L 形 / 隐藏式布局；外层锁死防横向滚动与双纵滚。
   - `ZttDialog` / `ZttDrawer`：强制右上角关闭图标、黑色 70% 遮罩、标题高 48px、弹窗宽高范围限制、底部按钮严格 **左主（确认）右次（取消）**；抽屉宽高默认不超过视口 50%。
   - `ZttTable`：表头 40px、行高 46px、默认左对齐、支持表头单位与 `?` 提示；操作列动作数 `>= 4` 时自动折叠为纯图标 + Tooltip，`< 4` 时展示图文按钮且间距 12px/24px。
   - `ZttForm`：标签右对齐、输入框左对齐、统一不带冒号（可全局配置统一）、必填 `*`、`?` 说明提示。
   - `ZttIcon`：单一图标入口，内置基础 SVG 集，支持通过 `registerZttIcons` 挂载项目 SVG 或 `iconfont` Symbol。
3. **静态检测门禁**
   - Stylelint：禁止硬编码色值（`color/background/border-color/fill/stroke/box-shadow`）、禁止非 Token 的 `font-size / border-radius / margin / padding / gap / transition-duration / font-family`、校验所有 `var(--ztt-*)` 存在且未拼写错误。
   - ESLint：禁止 `<template>` 静态内联 `style="..."`；禁止业务代码裸写 `<button> / <input> / <select> / <textarea> / <table>`；禁止绕过 `ZttDialog / ZttDrawer` 直接写 `<el-dialog> / <el-drawer>`；禁止直接引入未受管图标包。
4. **运行时 DOM 巡检（`ztt-ui-audit`）**
   - 零横向滚动条；零嵌套双纵滚；单页渲染字号种类 `<= 5` 且全在规范白名单内；常规按钮与输入框渲染高度 `32px ± 1px`；弹窗可见时具备关闭按钮、70% 黑遮罩且主按钮位于次按钮左侧；页面可见文本无裸 IPv4、`undefined`、`NaN`。

## 3. 验收标准

- `npm run tokens:build` 生成的 CSS/TS 文件精确匹配 Q/ZTT 4003 & 4004 色值、字号、间距、阴影、动效与图表 10 色，自动化单测全部通过。
- Stylelint / ESLint 行为测试：违规 fixture 全部精准报错，合规 fixture 0 报错通过。
- 组件与 ECharts 主题行为测试：`ZttDialog` 按钮顺序、`ZttTable` 操作列阈值折叠、`ZttIcon` 注册与渲染、`createZttEChartsTheme` 10 色顺序全部验证通过。
- 内置样板页（覆盖 `pc` 与 `screen-blue` 双主题）通过类型检查与 Vite 构建，并在 Playwright `1920×1080` 下通过 `ztt-ui-audit` 全部断言且人工截图确认无视觉缺陷。

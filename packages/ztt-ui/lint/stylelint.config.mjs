import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import stylelint from "stylelint";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const TOKENS_CSS = path.resolve(DIR, "../src/generated/tokens.css");

function loadValidZttVars() {
  const css = fs.readFileSync(TOKENS_CSS, "utf8");
  const vars = new Set();
  for (const m of css.matchAll(/(--ztt-[a-z0-9-]+)\s*:/gi)) {
    vars.add(m[1]);
  }
  return vars;
}

const VALID_TOKEN_RULE = "ztt/valid-ztt-token";
const validZttTokenPlugin = stylelint.createPlugin(
  VALID_TOKEN_RULE,
  (primaryOption) => (root, result) => {
    if (!primaryOption) return;
    const validVars = loadValidZttVars();
    root.walkDecls((decl) => {
      for (const m of decl.value.matchAll(/var\(\s*(--ztt-[a-z0-9-]+)/gi)) {
        const token = m[1];
        if (!validVars.has(token)) {
          stylelint.utils.report({
            result,
            ruleName: VALID_TOKEN_RULE,
            node: decl,
            message: `未知的铁塔规范 Token "${token}"，请从 @ztt/ui/tokens.css 选用已定义变量 (${VALID_TOKEN_RULE})`,
          });
        }
      }
    });
  },
);

/**
 * 生成中国铁塔 UIUE 规范 Stylelint 配置（支持 .css 和 .vue SFC）。
 * @param {{ ignoreFiles?: string[] }} [options]
 */
export function createZttStylelintConfig(options = {}) {
  return {
    extends: ["stylelint-config-standard", "stylelint-config-standard-vue"],
    plugins: ["stylelint-declaration-strict-value", validZttTokenPlugin],
    ignoreFiles: [
      "**/dist/**",
      "**/node_modules/**",
      "**/generated/tokens.css",
      ...(options.ignoreFiles ?? []),
    ],
    overrides: [
      {
        files: ["*.vue", "**/*.vue"],
        customSyntax: "postcss-html",
      },
    ],
    rules: {
      // 1. 禁止在业务样式中写死任何十六进制或 rgb/rgba/hsl 颜色（包括 border/gradient 简写）
      "color-no-hex": [
        true,
        {
          message: "禁止硬编码十六进制色值，请使用 var(--ztt-color-*) 规范 Token",
        },
      ],
      "function-disallowed-list": [
        ["rgb", "rgba", "hsl", "hsla"],
        {
          message: "禁止硬编码颜色函数，请使用 var(--ztt-color-*) 或 var(--ztt-mask-*) Token",
        },
      ],

      // 2. 禁止魔法像素与裸值：颜色、字号、行高、圆角、阴影、间距、动效时长、字体均须使用 Token
      "scale-unlimited/declaration-strict-value": [
        [
          "/color$/",
          "background",
          "background-color",
          "fill",
          "stroke",
          "box-shadow",
          "font-size",
          "line-height",
          "font-family",
          "border-radius",
          "/^margin/",
          "/^padding/",
          "gap",
          "row-gap",
          "column-gap",
          "transition-duration",
        ],
        {
          disableFix: true,
          ignoreValues: {
            "": [
              "inherit",
              "initial",
              "unset",
              "transparent",
              "currentColor",
              "none",
              "auto",
              0,
              "0",
              "/^0\\s+var\\(--/",
              "/^var\\(--[a-z0-9-]+\\)\\s+0$/",
              "/^0\\s+0\\s+0\\s+1px\\s+var\\(--/",
            ],
            "border-radius": ["0", "50%"],
            "line-height": ["1", "normal"],
          },
          message: "属性 ${property} 禁止使用裸值 ${value}，请改为 var(--ztt-*) 规范 Token",
        },
      ],

      // 3. 校验所有 var(--ztt-*) 必须真实存在于 tokens.css，杜绝拼错或臆造变量
      [VALID_TOKEN_RULE]: true,

      // 4. 允许 Element Plus 与 BEM 风格双下划线/双连字符类名
      "selector-class-pattern": null,
      "custom-property-empty-line-before": null,
      "declaration-empty-line-before": null,
      "no-descending-specificity": null,
      "value-keyword-case": ["lower", { camelCaseSvgKeywords: true }],
    },
  };
}

export default createZttStylelintConfig();

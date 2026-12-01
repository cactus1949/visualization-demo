import pluginVue from "eslint-plugin-vue";
import vueParser from "vue-eslint-parser";
import tsParser from "@typescript-eslint/parser";
import zttPlugin from "./eslint-plugin-ztt.mjs";

/**
 * 生成中国铁塔 UIUE 规范 ESLint Flat Config（支持 Vue 3 SFC + TypeScript）。
 * @param {{ ignores?: string[] }} [options]
 */
export function createZttEslintConfig(options = {}) {
  return [
    {
      ignores: ["**/dist/**", "**/node_modules/**", "**/generated/**", ...(options.ignores ?? [])],
    },
    ...pluginVue.configs["flat/essential"],
    {
      files: ["**/*.vue", "**/*.ts", "**/*.tsx", "**/*.mts"],
      languageOptions: {
        parser: vueParser,
        parserOptions: {
          parser: tsParser,
          ecmaVersion: "latest",
          sourceType: "module",
        },
      },
      plugins: {
        ztt: zttPlugin,
      },
      rules: {
        // @ztt/ui/eslint 聚焦 UIUE 设计规范门禁，不干扰宿主项目的 Vue 状态传递风格
        "vue/multi-word-component-names": "off",
        "vue/no-mutating-props": "off",

        // 1. 禁止静态内联样式绕过 Stylelint Token 检查
        "vue/no-static-inline-styles": [
          "error",
          {
            allowBinding: true,
          },
        ],

        // 2. 禁止在业务模板裸写原生控件，强制走 Element Plus 或 Ztt 骨架组件
        "vue/no-restricted-html-elements": [
          "error",
          {
            element: "button",
            message: "禁止裸写 <button>，请使用 <el-button> 以保证铁塔 4 态与固定尺寸规范",
          },
          {
            element: ["input", "select", "textarea"],
            message: "禁止裸写原生表单控件，请使用 <el-input> / <el-select> 并置于 <ZttForm> 内",
          },
          {
            element: "table",
            message: "禁止裸写 <table>，请使用 <ZttTable> 以保证 40px/46px 行高、左对齐与操作列折叠规范",
          },
          {
            element: "dialog",
            message: "禁止裸写 <dialog>，请使用 <ZttDialog>",
          },
        ],

        // 3. 铁塔定制规则
        "ztt/no-raw-dialog-drawer": "error",
        "ztt/no-raw-icon-library": "error",
        "ztt/badge-text-length": "error",
      },
    },
  ];
}

export default createZttEslintConfig();

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import stylelint from "stylelint";
import { ESLint } from "eslint";
import stylelintConfig from "../lint/stylelint.config.mjs";
import eslintConfig from "../lint/eslint.config.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function lintCssInVue(vueSource, filename = "TestBad.vue") {
  const res = await stylelint.lint({
    code: vueSource,
    codeFilename: path.join(ROOT, "playground", filename),
    config: stylelintConfig,
    configBasedir: ROOT,
  });
  return res.results[0].warnings;
}

async function lintVueWithEslint(vueSource, filename = "TestBad.vue") {
  const eslint = new ESLint({
    cwd: ROOT,
    overrideConfigFile: true,
    overrideConfig: eslintConfig,
  });
  const results = await eslint.lintText(vueSource, {
    filePath: path.join(ROOT, "playground", filename),
  });
  return results[0].messages;
}

describe("Stylelint 静态门禁：拦截硬编码颜色、魔法像素与错误 Token", () => {
  it("拦截硬编码十六进制色值与 rgba 颜色", async () => {
    const warnings = await lintCssInVue(`
<template><div class="a" /></template>
<style scoped>
.a {
  color: #123456;
  background-color: rgba(10, 20, 30, 0.5);
}
</style>
`);
    assert.ok(warnings.some((w) => w.rule === "color-no-hex"), "应拦截十六进制色值");
    assert.ok(warnings.some((w) => w.rule === "function-disallowed-list"), "应拦截 rgba()");
  });

  it("拦截非 Token 魔法像素间距与非法圆角", async () => {
    const warnings = await lintCssInVue(`
<template><div class="box" /></template>
<style scoped>
.box {
  margin-top: 15px;
  border-radius: 6px;
  font-size: 13px;
}
</style>
`);
    const strictWarnings = warnings.filter(
      (w) => w.rule === "scale-unlimited/declaration-strict-value",
    );
    assert.ok(strictWarnings.length >= 3, `应拦截全部 3 个魔法像素值，实际拦截 ${strictWarnings.length}`);
  });

  it("拦截拼写错误或臆造的 --ztt-* 变量", async () => {
    const warnings = await lintCssInVue(`
<template><div class="box" /></template>
<style scoped>
.box {
  color: var(--ztt-color-not-exists);
}
</style>
`);
    assert.ok(
      warnings.some((w) => w.rule === "ztt/valid-ztt-token"),
      "应拦截不存在的 --ztt-* 变量名",
    );
  });

  it("严格使用 --ztt-* Token 的规范 Vue 组件 0 报错通过", async () => {
    const warnings = await lintCssInVue(
      `
<template><div class="panel" /></template>
<style scoped>
.panel {
  color: var(--ztt-color-text-primary);
  background-color: var(--ztt-color-bg-surface);
  border-radius: var(--ztt-radius-base);
  padding: var(--ztt-space-3);
  font-size: var(--ztt-font-size-md);
}
</style>
`,
      "TestGood.vue",
    );
    assert.deepEqual(warnings, []);
  });
});

describe("ESLint Vue 静态门禁：拦截内联样式、裸控件、绕过封装与图标库混用", () => {
  it("拦截静态内联 style、裸 <button>/<input>、直接写 <el-dialog> 与散装图标库 import", async () => {
    const messages = await lintVueWithEslint(`
<script setup lang="ts">
import { Search } from "@lucide/vue";
console.log(Search);
</script>
<template>
  <div style="color: red; margin-top: 10px;">
    <button>提交</button>
    <input type="text" />
    <el-dialog title="非法直写弹窗" />
    <el-badge value="超过三个汉字" />
  </div>
</template>
`);
    const rules = new Set(messages.map((m) => m.ruleId));
    assert.ok(rules.has("vue/no-static-inline-styles"), "应拦截静态内联样式");
    assert.ok(rules.has("vue/no-restricted-html-elements"), "应拦截裸 HTML 控件");
    assert.ok(rules.has("ztt/no-raw-dialog-drawer"), "应拦截直接写 el-dialog");
    assert.ok(rules.has("ztt/no-raw-icon-library"), "应拦截第三方图标库直引");
    assert.ok(rules.has("ztt/badge-text-length"), "应拦截超长中文 badge");
  });

  it("使用 Ztt* 与 Element Plus 规范写法的组件 0 报错通过", async () => {
    const messages = await lintVueWithEslint(
      `
<script setup lang="ts">
import { ref } from "vue";
import { ZttDialog, ZttIcon } from "../src/index";
const open = ref(false);
</script>
<template>
  <div>
    <el-button type="primary" @click="open = true">
      <ZttIcon name="search" :size="14" />
      <span>查询</span>
    </el-button>
    <el-badge value="新告警" />
    <ZttDialog v-model="open" title="标准弹窗">内容</ZttDialog>
  </div>
</template>
`,
      "TestGood.vue",
    );
    assert.deepEqual(messages, []);
  });
});

import path from "node:path";

const FORBIDDEN_ICON_PACKAGES = new Set([
  "@element-plus/icons-vue",
  "@lucide/vue",
  "lucide-vue-next",
  "@ant-design/icons-vue",
  "@heroicons/vue",
  "@mdi/js",
  "font-awesome",
]);

const INTERNAL_PRIMITIVE_FILES = new Set(["ZttDialog.vue", "ZttDrawer.vue"]);

function defineTemplateBodyVisitor(context, templateVisitor, scriptVisitor = {}) {
  const services = context.sourceCode?.parserServices;
  if (services && typeof services.defineTemplateBodyVisitor === "function") {
    return services.defineTemplateBodyVisitor(templateVisitor, scriptVisitor);
  }
  return scriptVisitor;
}

/**
 * 规则 1：业务代码禁止直接写 <el-dialog> / <el-drawer>，强制使用 <ZttDialog> / <ZttDrawer>
 * 以锁死 70% 黑遮罩、右上角关闭按钮及「左主右次」按钮顺序（Q/ZTT 4002 表 1）。
 */
const noRawDialogDrawer = {
  meta: {
    type: "problem",
    docs: {
      description: "Enforce ZttDialog and ZttDrawer instead of raw el-dialog / el-drawer",
    },
    schema: [],
  },
  create(context) {
    const base = path.basename(context.filename || "");
    if (INTERNAL_PRIMITIVE_FILES.has(base)) return {};
    return defineTemplateBodyVisitor(context, {
      VElement(node) {
        const name = node.rawName;
        if (name === "el-dialog" || name === "ElDialog") {
          context.report({
            node: node.startTag,
            message:
              "禁止直接使用 <el-dialog>，请改用 <ZttDialog>（自动保证 70% 黑遮罩、关闭图标与左主右次按钮顺序）",
          });
        } else if (name === "el-drawer" || name === "ElDrawer") {
          context.report({
            node: node.startTag,
            message:
              "禁止直接使用 <el-drawer>，请改用 <ZttDrawer>（自动限制尺寸 <= 50% 并统一按钮顺序）",
          });
        }
      },
    });
  },
};

/**
 * 规则 2：禁止散装引入多套第三方图标库，统一使用 <ZttIcon name="..." />（Q/ZTT 4002 5.1 / 4003 4.3.3）。
 */
const noRawIconLibrary = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow importing third-party icon libraries directly; use ZttIcon",
    },
    schema: [],
  },
  create(context) {
    return {
      ImportDeclaration(node) {
        const src = node.source?.value;
        if (typeof src !== "string") return;
        for (const pkg of FORBIDDEN_ICON_PACKAGES) {
          if (src === pkg || src.startsWith(`${pkg}/`)) {
            context.report({
              node,
              message: `禁止直接引入图标库 "${pkg}"，请统一使用 <ZttIcon name="..." />（如需新图标请通过 registerZttIcons 注册到唯一图标库）`,
            });
            return;
          }
        }
      },
    };
  },
};

/**
 * 规则 3：标记自定义文本长度限制（Q/ZTT 4003 5.4.2 / 4004 5.4.2：中文 <= 3 字，字母 <= 5 个）。
 */
const badgeTextLength = {
  meta: {
    type: "problem",
    docs: {
      description: "Enforce Q/ZTT badge custom text length (<=3 CJK chars or <=5 ASCII letters)",
    },
    schema: [],
  },
  create(context) {
    return defineTemplateBodyVisitor(context, {
      VElement(node) {
        if (node.rawName !== "el-badge" && node.rawName !== "ElBadge") return;
        const valAttr = node.startTag.attributes.find(
          (a) => !a.directive && a.key?.name === "value" && a.value?.type === "VLiteral",
        );
        if (!valAttr) return;
        const text = String(valAttr.value.value ?? "").trim();
        if (!text || /^\d+\+?$/.test(text)) return;
        const hasCjk = /[\u4e00-\u9fff]/.test(text);
        if (hasCjk && text.length > 3) {
          context.report({
            node: valAttr,
            message: `el-badge 自定义中文文案 "${text}" 超过规范上限（最多 3 个汉字）`,
          });
        } else if (!hasCjk && text.length > 5) {
          context.report({
            node: valAttr,
            message: `el-badge 自定义英文文案 "${text}" 超过规范上限（最多 5 个字符）`,
          });
        }
      },
    });
  },
};

export default {
  meta: { name: "eslint-plugin-ztt", version: "1.0.0" },
  rules: {
    "no-raw-dialog-drawer": noRawDialogDrawer,
    "no-raw-icon-library": noRawIconLibrary,
    "badge-text-length": badgeTextLength,
  },
};

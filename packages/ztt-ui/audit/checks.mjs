/**
 * Q/ZTT 4002—2024 表 1 运行时 DOM 验收规则（纯逻辑，便于单测及 Playwright 注入执行）。
 */

export const DEFAULT_ALLOWED_FONT_SIZES_PX = [10, 12, 14, 16, 18, 20, 22, 24, 28];

/**
 * 浏览器端采集快照的脚本函数（作为 page.evaluate 回调运行，不依赖外部闭包）。
 */
export function collectDomAuditSnapshot() {
  const isVisible = (el) => {
    const style = window.getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) {
      return false;
    }
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  };

  // 1. 横向滚动条
  const hasHorizontalOverflow =
    document.documentElement.scrollWidth > window.innerWidth + 1;

  // 2. 双重纵向滚动条（仅检测嵌套关系：可纵滚元素内部又包含可纵滚子元素）
  const scrollableEls = [];
  for (const el of document.querySelectorAll("*")) {
    if (!isVisible(el)) continue;
    const style = window.getComputedStyle(el);
    if (
      (style.overflowY === "auto" || style.overflowY === "scroll") &&
      el.scrollHeight > el.clientHeight + 2
    ) {
      scrollableEls.push(el);
    }
  }
  const nestedVerticalScrollPairs = [];
  for (const parent of scrollableEls) {
    for (const child of scrollableEls) {
      if (parent !== child && parent.contains(child)) {
        nestedVerticalScrollPairs.push({
          parent: parent.className || parent.tagName,
          child: child.className || child.tagName,
        });
      }
    }
  }

  // 3. 页面内实际渲染字号集合（仅统计含直接文本节点的可见元素）
  const fontSizes = new Set();
  for (const el of document.querySelectorAll("*")) {
    if (!isVisible(el)) continue;
    const hasDirectText = Array.from(el.childNodes).some(
      (n) => n.nodeType === Node.TEXT_NODE && n.textContent && n.textContent.trim().length > 0,
    );
    if (!hasDirectText) continue;
    const px = Math.round(Number.parseFloat(window.getComputedStyle(el).fontSize));
    if (Number.isFinite(px) && px > 0) fontSizes.add(px);
  }

  // 4. 常规按钮与输入框高度抽检（排除 link/text/small/large 按钮）
  const buttonHeights = [];
  for (const btn of document.querySelectorAll(".el-button")) {
    if (!isVisible(btn)) continue;
    if (
      btn.classList.contains("is-link") ||
      btn.classList.contains("is-text") ||
      btn.classList.contains("el-button--small") ||
      btn.classList.contains("el-button--large")
    ) {
      continue;
    }
    buttonHeights.push({
      text: (btn.textContent || "").trim().slice(0, 20),
      height: Math.round(btn.getBoundingClientRect().height),
    });
  }

  const inputHeights = [];
  for (const wrap of document.querySelectorAll(".el-input__wrapper, .el-select__wrapper")) {
    if (!isVisible(wrap)) continue;
    if (wrap.closest(".ztt-control-compact")) continue;
    inputHeights.push(Math.round(wrap.getBoundingClientRect().height));
  }

  // 5. 弹窗结构检查（右上角关闭按钮、70% 遮罩、按钮左主右次）
  const dialogs = [];
  for (const dlg of document.querySelectorAll(".el-dialog")) {
    if (!isVisible(dlg)) continue;
    const closeBtn = dlg.querySelector(".el-dialog__headerbtn");
    const overlay = dlg.closest(".el-overlay");
    const overlayBg = overlay ? window.getComputedStyle(overlay).backgroundColor : "";
    const confirmBtn = dlg.querySelector('[data-ztt-role="confirm"]');
    const cancelBtn = dlg.querySelector('[data-ztt-role="cancel"]');
    let confirmLeftOfCancel = null;
    if (confirmBtn && cancelBtn && isVisible(confirmBtn) && isVisible(cancelBtn)) {
      confirmLeftOfCancel =
        confirmBtn.getBoundingClientRect().left < cancelBtn.getBoundingClientRect().left;
    }
    dialogs.push({
      hasCloseButton: Boolean(closeBtn && isVisible(closeBtn)),
      overlayBg,
      confirmLeftOfCancel,
    });
  }

  // 6. 可见文本异常检查（总则 3.2：避免出现 IP 地址、乱码、undefined/NaN）
  const visibleText = (document.body.innerText || "").slice(0, 100000);

  return {
    viewport: { width: window.innerWidth, height: window.innerHeight },
    hasHorizontalOverflow,
    nestedVerticalScrollPairs,
    fontSizes: Array.from(fontSizes).sort((a, b) => a - b),
    buttonHeights,
    inputHeights,
    dialogs,
    visibleText,
  };
}

/**
 * 基于采集快照执行 Q/ZTT 4002 表 1 断言，返回结构化违规项列表。
 */
export function evaluateDomAuditSnapshot(snapshot, options = {}) {
  const allowedSizes = new Set(options.allowedFontSizesPx ?? DEFAULT_ALLOWED_FONT_SIZES_PX);
  const maxFontSizeKinds = options.maxFontSizeKinds ?? 5;
  const allowIpInText = options.allowIpInText ?? false;
  const violations = [];

  if (snapshot.hasHorizontalOverflow) {
    violations.push({
      rule: "no-horizontal-scroll",
      standard: "Q/ZTT 4002 3.3(3)",
      message: "检测到页面存在横向滚动条",
    });
  }

  if (snapshot.nestedVerticalScrollPairs.length > 0) {
    violations.push({
      rule: "no-double-vertical-scroll",
      standard: "Q/ZTT 4002 3.3(3) & 5.3(3)",
      message: `检测到 ${snapshot.nestedVerticalScrollPairs.length} 处嵌套双重纵向滚动条`,
      details: snapshot.nestedVerticalScrollPairs,
    });
  }

  const invalidSizes = snapshot.fontSizes.filter((px) => !allowedSizes.has(px));
  if (invalidSizes.length > 0) {
    violations.push({
      rule: "allowed-font-sizes",
      standard: "Q/ZTT 4003 & 4004 4.2.2",
      message: `发现规范外字号: ${invalidSizes.join("px, ")}px`,
    });
  }

  if (snapshot.fontSizes.length > maxFontSizeKinds) {
    violations.push({
      rule: "max-font-size-kinds",
      standard: "Q/ZTT 4003 & 4004 4.2.2.1(3)",
      message: `单页字号种类过多（${snapshot.fontSizes.length} 种，规范要求 <= ${maxFontSizeKinds} 种）: ${snapshot.fontSizes.join(", ")}`,
    });
  }

  for (const btn of snapshot.buttonHeights) {
    if (Math.abs(btn.height - 32) > 1) {
      violations.push({
        rule: "button-height-32",
        standard: "Q/ZTT 4002 表 1（常规按钮 32px ± 1px）",
        message: `常规按钮 "${btn.text}" 高度为 ${btn.height}px（要求 32px ± 1px）`,
      });
    }
  }

  for (const h of snapshot.inputHeights) {
    if (Math.abs(h - 32) > 1) {
      violations.push({
        rule: "input-height-32",
        standard: "Q/ZTT 4002 表 1（输入框/选择器 32px ± 1px）",
        message: `输入框/选择器高度为 ${h}px（要求 32px ± 1px）`,
      });
    }
  }

  for (const dlg of snapshot.dialogs) {
    if (!dlg.hasCloseButton) {
      violations.push({
        rule: "dialog-close-icon",
        standard: "Q/ZTT 4002 表 1（所有弹窗应有右上角关闭 icon）",
        message: "可见弹窗缺少右上角关闭按钮",
      });
    }
    if (dlg.overlayBg && !/rgba\(\s*0,\s*0,\s*0,\s*0\.7\s*\)/.test(dlg.overlayBg)) {
      violations.push({
        rule: "dialog-overlay-70",
        standard: "Q/ZTT 4002 表 1（全局弹窗遮罩黑色 70%）",
        message: `弹窗遮罩色为 "${dlg.overlayBg}"，要求 rgba(0, 0, 0, 0.7)`,
      });
    }
    if (dlg.confirmLeftOfCancel === false) {
      violations.push({
        rule: "dialog-button-order",
        standard: "Q/ZTT 4002 表 1（操作按钮顺序：主按钮在左、次按钮在右）",
        message: "弹窗确认按钮未位于取消按钮左侧",
      });
    }
  }

  const text = snapshot.visibleText || "";
  if (/\b(?:undefined|NaN)\b/.test(text)) {
    violations.push({
      rule: "no-raw-undefined-nan",
      standard: "Q/ZTT 4002 3.2 准确性原则",
      message: "页面可见文本中出现 undefined 或 NaN",
    });
  }
  if (!allowIpInText && /\b(?:\d{1,3}\.){3}\d{1,3}\b/.test(text)) {
    violations.push({
      rule: "no-raw-ip",
      standard: "Q/ZTT 4002 3.2（避免出现 IP 地址）",
      message: "页面可见文本中出现裸 IP 地址",
    });
  }

  return {
    ok: violations.length === 0,
    violations,
    summary: {
      viewport: snapshot.viewport,
      fontSizes: snapshot.fontSizes,
      checkedButtons: snapshot.buttonHeights.length,
      checkedInputs: snapshot.inputHeights.length,
      checkedDialogs: snapshot.dialogs.length,
    },
  };
}

import "./generated/tokens.css";

export type ZttThemeName = "pc" | "screen-blue" | "screen-yellow" | "screen-green";

const DARK_THEMES = new Set<ZttThemeName>(["screen-blue", "screen-yellow", "screen-green"]);
const VALID_THEMES = new Set<ZttThemeName>(["pc", "screen-blue", "screen-yellow", "screen-green"]);

/**
 * 切换全局中国铁塔 UIUE 主题（自动同步 Element Plus dark 类与 data-ztt-theme 属性）。
 */
export function setZttTheme(theme: ZttThemeName, root: HTMLElement = document.documentElement): void {
  if (!VALID_THEMES.has(theme)) {
    throw new Error(`Unsupported ZTT theme: ${String(theme)}`);
  }
  root.dataset.zttTheme = theme;
  root.classList.toggle("dark", DARK_THEMES.has(theme));
}

export function getZttTheme(root: HTMLElement = document.documentElement): ZttThemeName {
  const current = root.dataset.zttTheme as ZttThemeName | undefined;
  return current && VALID_THEMES.has(current) ? current : "pc";
}

export function isDarkZttTheme(theme: ZttThemeName): boolean {
  return DARK_THEMES.has(theme);
}

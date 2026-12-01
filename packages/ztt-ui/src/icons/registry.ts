/**
 * 统一矢量图标注册中心（落实 Q/ZTT 4002 5.1 & Q/ZTT 4003 4.3.3：
 * 同一语义图标全系统唯一，严禁混建多套图标库；支持一键切换到合作方 iconfont Symbol）。
 */

export interface ZttIconDefinition {
  viewBox?: string;
  paths: string[];
}

const BUILTIN_ICONS: Record<string, ZttIconDefinition> = {
  search: {
    paths: [
      "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z",
      "m20 20-3.5-3.5",
    ],
  },
  plus: {
    paths: ["M12 5v14", "M5 12h14"],
  },
  edit: {
    paths: [
      "M12 20h9",
      "M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z",
    ],
  },
  delete: {
    paths: [
      "M3 6h18",
      "M8 6V4h8v2",
      "M6 6l1 14h10l1-14",
      "M10 11v6",
      "M14 11v6",
    ],
  },
  view: {
    paths: [
      "M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z",
      "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
    ],
  },
  download: {
    paths: [
      "M12 3v12",
      "m7 10 5 5 5-5",
      "M4 20h16",
    ],
  },
  refresh: {
    paths: [
      "M21 12a9 9 0 1 1-2.64-6.36",
      "M21 3v6h-6",
    ],
  },
  help: {
    paths: [
      "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z",
      "M9.5 9a2.5 2.5 0 0 1 4.9.8c0 1.7-2.4 2.2-2.4 3.7",
      "M12 17h.01",
    ],
  },
  warning: {
    paths: [
      "M12 3 2 20h20L12 3Z",
      "M12 9v5",
      "M12 17h.01",
    ],
  },
  bell: {
    paths: [
      "M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9",
      "M13.7 21a2 2 0 0 1-3.4 0",
    ],
  },
  menu: {
    paths: ["M4 6h16", "M4 12h16", "M4 18h16"],
  },
  close: {
    paths: ["M18 6 6 18", "M6 6l12 12"],
  },
  tower: {
    paths: [
      "M12 3 7 21",
      "M12 3l5 18",
      "M8.5 15h7",
      "M9.8 10h4.4",
      "M5 21h14",
    ],
  },
  route: {
    paths: [
      "M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
      "M18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
      "M8 17h5a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h5",
    ],
  },
  wind: {
    paths: [
      "M3 8h11a2.5 2.5 0 1 0-2.5-2.5",
      "M3 12h15a2.5 2.5 0 1 1-2.5 2.5",
      "M3 16h8a2 2 0 1 1-2 2",
    ],
  },
  camera: {
    paths: [
      "M3 7h12v10H3V7Z",
      "m15 10 6-3v10l-6-3v-4Z",
    ],
  },
  dashboard: {
    paths: [
      "M4 4h7v7H4V4Z",
      "M13 4h7v4h-7V4Z",
      "M13 10h7v10h-7V10Z",
      "M4 13h7v7H4v-7Z",
    ],
  },
  settings: {
    paths: [
      "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
      "M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z",
    ],
  },
  arrowUp: {
    paths: ["M12 19V5", "m6 11 6-6 6 6"],
  },
  arrowDown: {
    paths: ["M12 5v14", "m6 13 6 6 6-6"],
  },
};

const iconStore = new Map<string, ZttIconDefinition>(Object.entries(BUILTIN_ICONS));
let iconfontPrefix: string | null = null;
const iconfontMap = new Map<string, string>();

/** 注册业务 SVG 图标（扩展单一图标库） */
export function registerZttIcons(icons: Record<string, ZttIconDefinition>): void {
  for (const [name, def] of Object.entries(icons)) {
    iconStore.set(name, def);
  }
}

/**
 * 切换为合作方 iconfont Symbol 模式（例如传入 prefix="icon-" 及语义名到 symbol 名映射）。
 * 传入 null 可恢复内置 SVG 模式。
 */
export function useZttIconfont(prefix: string | null, mapping?: Record<string, string>): void {
  iconfontPrefix = prefix;
  iconfontMap.clear();
  if (mapping) {
    for (const [k, v] of Object.entries(mapping)) {
      iconfontMap.set(k, v);
    }
  }
}

export function resolveZttIcon(name: string):
  | { mode: "symbol"; href: string }
  | { mode: "svg"; viewBox: string; paths: string[] } {
  if (iconfontPrefix) {
    const symbolId = iconfontMap.get(name) ?? `${iconfontPrefix}${name}`;
    return { mode: "symbol", href: `#${symbolId}` };
  }
  const def = iconStore.get(name) ?? BUILTIN_ICONS.help;
  return { mode: "svg", viewBox: def.viewBox ?? "0 0 24 24", paths: def.paths };
}

export function listZttIcons(): string[] {
  return Array.from(iconStore.keys()).sort();
}

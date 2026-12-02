import type { FormatDef } from "../formats/types";

export interface AppRouteState {
  embedded: boolean;
  format: string;
  globe: boolean;
  needsUrlNormalize: boolean;
}

/**
 * Resolve initial format and view mode from location.search.
 * Defaults to SZ3 + Cesium globe; `?tab=box` opens the standalone box viewer.
 */
export function resolveInitialRoute(search: string, formats: readonly FormatDef[]): AppRouteState {
  const params = new URLSearchParams(search);
  const embedded = params.get("embed") === "1";
  const asked = params.get("format") ?? params.get("codec") ?? "";
  const known = formats.find((f) => f.id === asked)?.id;
  const format = known ?? formats.find((f) => f.id === "sz3")?.id ?? formats[0]?.id ?? "sz3";
  const globe = params.get("tab") !== "box";
  const needsUrlNormalize = Boolean(params.get("codec")) || params.get("format") !== format;
  return { embedded, format, globe, needsUrlNormalize };
}

/**
 * Sync URL query parameters with the active format and globe/box mode.
 * Keeps bare `?format=...` for the default globe view, preserves `?tab=globe` if already set,
 * and writes `?tab=box` when in box mode.
 */
export function applyRouteParams(url: URL, next: { format: string; globe: boolean }): void {
  url.searchParams.delete("codec");
  url.searchParams.set("format", next.format);
  if (next.globe) {
    if (url.searchParams.get("tab") === "box") url.searchParams.delete("tab");
  } else {
    url.searchParams.set("tab", "box");
  }
}

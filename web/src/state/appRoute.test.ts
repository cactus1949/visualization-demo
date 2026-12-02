import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { FormatDef } from "../formats/types.ts";
import { applyRouteParams, resolveInitialRoute } from "./appRoute.ts";

const FORMATS: FormatDef[] = [
  { id: "current", label: "当前编码", order: 0, fallbackCases: [] },
  { id: "sz3", label: "SZ3", order: 1, fallbackCases: [] },
];

describe("app route defaults and query sync", () => {
  it("opens Cesium globe with SZ3 by default on a bare URL", () => {
    const state = resolveInitialRoute("", FORMATS);
    assert.equal(state.globe, true);
    assert.equal(state.format, "sz3");
    assert.equal(state.embedded, false);
    assert.equal(state.needsUrlNormalize, true);
  });

  it("opens Cesium globe for explicit ?tab=globe and keeps ?format=current", () => {
    const state = resolveInitialRoute("?format=current&tab=globe", FORMATS);
    assert.equal(state.globe, true);
    assert.equal(state.format, "current");
    assert.equal(state.needsUrlNormalize, false);
  });

  it("opens standalone box viewer only when ?tab=box is requested", () => {
    const state = resolveInitialRoute("?format=sz3&tab=box", FORMATS);
    assert.equal(state.globe, false);
    assert.equal(state.format, "sz3");
    assert.equal(state.needsUrlNormalize, false);
  });

  it("migrates legacy ?codec=sz3 query parameter", () => {
    const state = resolveInitialRoute("?codec=sz3", FORMATS);
    assert.equal(state.format, "sz3");
    assert.equal(state.globe, true);
    assert.equal(state.needsUrlNormalize, true);
  });

  it("writes ?tab=box when switching to box mode and clears it when returning to globe", () => {
    const url = new URL("http://localhost:5173/?codec=current");
    applyRouteParams(url, { format: "sz3", globe: false });
    assert.equal(url.searchParams.get("codec"), null);
    assert.equal(url.searchParams.get("format"), "sz3");
    assert.equal(url.searchParams.get("tab"), "box");

    applyRouteParams(url, { format: "sz3", globe: true });
    assert.equal(url.searchParams.get("tab"), null);
    assert.equal(url.searchParams.get("format"), "sz3");
  });

  it("preserves explicit ?tab=globe when already present in the URL", () => {
    const url = new URL("http://localhost:5173/?format=sz3&tab=globe");
    applyRouteParams(url, { format: "current", globe: true });
    assert.equal(url.searchParams.get("format"), "current");
    assert.equal(url.searchParams.get("tab"), "globe");
  });
});

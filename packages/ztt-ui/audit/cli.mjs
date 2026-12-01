#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import { collectDomAuditSnapshot, evaluateDomAuditSnapshot } from "./checks.mjs";

function parseArgs(argv) {
  const opts = {
    url: "",
    width: 1920,
    height: 1080,
    screenshot: "",
    clickSelector: "",
    waitMs: 400,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith("--") && !opts.url) opts.url = a;
    else if (a === "--width") opts.width = Number(argv[++i]);
    else if (a === "--height") opts.height = Number(argv[++i]);
    else if (a === "--screenshot") opts.screenshot = argv[++i];
    else if (a === "--click") opts.clickSelector = argv[++i];
    else if (a === "--wait") opts.waitMs = Number(argv[++i]);
  }
  if (!opts.url) {
    console.error("Usage: ztt-ui-audit <url> [--width 1920] [--height 1080] [--click selector] [--screenshot path]");
    process.exit(2);
  }
  return opts;
}

function findChromeExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return undefined;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const executablePath = findChromeExecutable();
  const browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
  });

  try {
    const page = await browser.newPage({ viewport: { width: opts.width, height: opts.height } });
    await page.goto(opts.url, { waitUntil: "networkidle" });
    if (opts.clickSelector) {
      await page.click(opts.clickSelector);
    }
    await page.waitForTimeout(opts.waitMs);

    const snapshot = await page.evaluate(collectDomAuditSnapshot);
    const result = evaluateDomAuditSnapshot(snapshot);

    if (opts.screenshot) {
      fs.mkdirSync(path.dirname(path.resolve(opts.screenshot)), { recursive: true });
      await page.screenshot({ path: opts.screenshot, fullPage: false });
    }

    console.log(JSON.stringify(result, null, 2));
    if (!result.ok) {
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("/Users/mengxionghan/workspace/whatsmyagentdoing/node_modules/playwright");
const fs = require("node:fs");
const os = require("node:os");

function findChromiumExecutable() {
  const base = path.join(os.homedir(), "Library/Caches/ms-playwright");
  if (fs.existsSync(base)) {
    const dirs = fs.readdirSync(base).filter((d) => d.startsWith("chromium-")).sort().reverse();
    for (const d of dirs) {
      const p = path.join(base, d, "chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing");
      if (fs.existsSync(p)) return p;
    }
  }
  return undefined;
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const templateUrl = "file://" + path.resolve(__dirname, "../templates/interactive-ui-studio.html");
const outDir = process.env.VERIFY_OUT_DIR || "/private/var/folders/2b/lh8bsh0j7bg1r8bc2k98n3bm0000gn/T/opencode";

async function main() {
  const executablePath = findChromiumExecutable();
  const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
  const errors = [];

  // Desktop 1440x900
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on("console", (msg) => { if (msg.type() === "error") errors.push("console:" + msg.text()); });
  page.on("pageerror", (err) => errors.push("pageerror:" + err.message));
  await page.goto(templateUrl, { waitUntil: "load" });
  await page.waitForTimeout(250);

  const desktopOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);

  // Exercise all 9 modules
  await page.click('[data-sb-nav="analytics"]');
  await page.click("#sb-collapse-btn");
  await page.click("#sb-acc-toggle");
  await page.click("#sb-collapse-btn");
  await page.click("#sb-demo-reorder");
  await page.waitForTimeout(520);

  await page.click('[data-bnav-mode="elastic"]');
  await page.click('[data-bnav-idx="2"]');
  await page.click('[data-bnav-mode="quick"]');
  await page.click("#bnav-fab");
  await page.click("#bnav-sim-scroll");
  await page.waitForTimeout(200);

  await page.click('[data-trans-mode="spatial"]');
  await page.click('[data-trip="dolomites"]');
  await page.waitForTimeout(250);
  await page.click("#trans-back-btn");
  await page.click('[data-trans-mode="mask"]');
  await page.click('[data-trip="braies"]');
  await page.waitForTimeout(250);
  await page.click("#trans-back-btn");
  await page.click('[data-trans-mode="shared"]');

  await page.click('[data-proj="personal"]');
  await page.click('[data-proj="team"]');
  await page.fill("#pw-input", "abc123");
  await page.fill("#pw-input", "Craft2026!");
  await page.fill("#combo-search", "动效");
  await page.fill("#combo-search", "");
  await page.click("#quote-add-btn");
  await page.click("#wiz-next");
  await page.click("#wiz-next");
  await page.click("#wiz-prev");
  await page.click("#form-morph-btn");
  await page.waitForTimeout(750);

  await page.click("#fb-toast-btn");
  await page.click("#fb-message-btn");
  await page.click("#fb-popover-btn");
  await page.click("#fb-popover-close");
  await page.click("#fb-modal-btn");
  await page.keyboard.press("Escape");

  await page.click("#btn-pro-morph");
  await page.click("#btn-like-burst");
  await page.click("#btn-jelly-toggle");
  await page.click("#btn-speed-dial");
  await page.click("#btn-speed-dial");

  await page.click("#m-elastic-switch");
  await page.click("#m-check-btn");
  await page.click("#m-ripple-btn");
  await page.click("#m-like-btn");
  await page.click("#m-roll-btn");
  await page.click("#m-skel-toggle");
  await page.click("#m-skel-toggle");
  await page.click("#m-flip-scene");
  await page.click("#m-burger-btn");
  await page.click("#m-deck-wrap");
  await page.click('[data-snap="74"]');

  await page.click('[data-dm="accent"]');
  await page.click('[data-dm="accent"]');
  await page.click('#glass-step-tabs [data-gstep="2"]');
  await page.click('#glass-step-tabs [data-gstep="2"]');

  // Reset scroll & capture Dark + Light + Glass screenshots
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(outDir, "iuc-pr1-dark-top.png") });
  await page.click('[data-set-theme="light"]');
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(outDir, "iuc-pr1-light-top.png") });
  await page.click('[data-set-theme="dark"]');
  await page.locator("#sec-dark-mode").scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(outDir, "iuc-pr1-dark-glass.png") });

  // Mobile 390x844
  const mPage = await browser.newPage({ viewport: { width: 390, height: 844 } });
  mPage.on("console", (msg) => { if (msg.type() === "error") errors.push("m-console:" + msg.text()); });
  mPage.on("pageerror", (err) => errors.push("m-pageerror:" + err.message));
  await mPage.goto(templateUrl, { waitUntil: "load" });
  await mPage.waitForTimeout(200);
  const mobileOverflow = await mPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);

  await browser.close();
  const report = { ok: errors.length === 0 && !desktopOverflow && !mobileOverflow, desktopOverflow, mobileOverflow, errorCount: errors.length, errors };
  console.log(JSON.stringify(report, null, 2));
  process.exit(report.ok ? 0 : 1);
}

main().catch((err) => { console.error(err); process.exit(1); });

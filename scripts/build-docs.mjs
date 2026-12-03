// Builds the project documentation PDF from docs/documentacion.html.
//
// Usage:
//   node scripts/build-docs.mjs                  render the PDF
//   node scripts/build-docs.mjs --shots [url]    refresh docs/img from a running
//                                                site first (default localhost:3000)
//
// The PDF is committed next to its source, so edit docs/documentacion.html and
// run `pnpm docs:pdf` again whenever the site changes.
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const docsDir = path.join(root, "docs");
const imgDir = path.join(docsDir, "img");
const source = path.join(docsDir, "documentacion.html");
const output = path.join(docsDir, "hampi-sanctuary-documentacion.pdf");

const args = process.argv.slice(2);
const wantShots = args.includes("--shots");
const base = args.find((arg) => arg.startsWith("http")) ?? "http://localhost:3000";

const SECTIONS = ["life", "why", "documentary", "everyday", "pathways", "faq", "people", "invitation"];

const browser = await chromium.launch();

async function settle(page) {
  // Scroll-driven reveals must reach their end state before a capture.
  await page.evaluate(async () => {
    await new Promise((resolve) => {
      let y = 0;
      const step = () => {
        y += window.innerHeight;
        window.scrollTo(0, y);
        if (y < document.body.scrollHeight) requestAnimationFrame(step);
        else resolve(undefined);
      };
      step();
    });
  });
  await page.waitForTimeout(1200);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
}

if (wantShots) {
  mkdirSync(imgDir, { recursive: true });
  const jpeg = { type: "jpeg", quality: 72 };

  for (const vp of [
    { name: "desktop", width: 1440, height: 900, scale: 1 },
    { name: "mobile", width: 390, height: 844, scale: 2 },
  ]) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: vp.scale,
    });
    const page = await context.newPage();
    await page.goto(base, { waitUntil: "networkidle" });
    await settle(page);
    await page.screenshot({ path: path.join(imgDir, `${vp.name}-hero.jpg`), ...jpeg });

    if (vp.name === "desktop") {
      for (const id of SECTIONS) {
        const el = page.locator(`#${id}`);
        if ((await el.count()) === 0) continue;
        await el.scrollIntoViewIfNeeded();
        await page.waitForTimeout(500);
        await el.screenshot({ path: path.join(imgDir, `section-${id}.jpg`), ...jpeg });
      }
    }
    await context.close();
  }
  console.log(`Screenshots refreshed in ${imgDir}`);
}

const page = await browser.newPage();
await page.goto(pathToFileURL(source).href, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.pdf({
  path: output,
  format: "A4",
  printBackground: true,
  preferCSSPageSize: true,
});
await browser.close();
console.log(`PDF written to ${output}`);

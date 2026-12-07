/**
 * Renders the static preview images (Open Graph / Twitter card), 1200 × 630, DE and EN:
 *   npm run og   →   public/og/lintmystory-de.png, public/og/lintmystory-en.png
 * Texts and the excerpt come from the teaser, fonts from src/app/fonts (self-hosted). No server, no network.
 */
import { chromium } from "@playwright/test";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { EXCERPT, TEASER, type TeaserLang } from "../src/components/lintmystory-teaser/texts.ts";

const root = resolve(import.meta.dirname, "..");
const font = (f: string) => pathToFileURL(join(root, "src/app/fonts", f)).href;
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function storyHtml(story: string, marks: string[]): string {
  const ranges = marks.map((m) => [story.indexOf(m), story.indexOf(m) + m.length]).filter(([a]) => a >= 0).sort((a, b) => a[0] - b[0]);
  let out = "", at = 0;
  for (const [a, b] of ranges) { if (a < at) continue; out += esc(story.slice(at, a)) + `<u>${esc(story.slice(a, b))}</u>`; at = b; }
  return out + esc(story.slice(at));
}

function html(lang: TeaserLang): string {
  const T = TEASER[lang], ex = EXCERPT[lang];
  const ff = (family: string, file: string, weight: number) => `@font-face{font-family:"${family}";src:url(${font(file)}) format("woff2");font-weight:${weight};}`;
  return `<!doctype html><html lang="${lang}"><meta charset="utf-8"><style>
${ff("Plex Sans", "ibm-plex-sans-latin-400-normal.woff2", 400)}${ff("Plex Sans", "ibm-plex-sans-latin-600-normal.woff2", 600)}
${ff("Plex Cond", "ibm-plex-sans-condensed-latin-600-normal.woff2", 600)}${ff("Plex Mono", "ibm-plex-mono-latin-500-normal.woff2", 500)}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;background:#fff;color:#1a1a1a;font:400 22px/1.45 "Plex Sans";display:grid;grid-template-columns:600px 1fr;border-top:12px solid #4a6b70}
.l{padding:56px 40px 48px 64px;display:flex;flex-direction:column;gap:18px}
.eb{font:500 18px/1.3 "Plex Mono";color:#555}
h1{font:600 76px/1 "Plex Cond";color:#22383c}
.core{font-size:32px;line-height:1.3;color:#22383c}
ul{list-style:none;padding:0;display:flex;flex-direction:column;gap:8px;margin-top:auto}
li{display:flex;gap:12px;align-items:center;font-size:21px}
li b{font-weight:600}
.dot{width:10px;height:10px;border-radius:50%;background:#4a6b70;flex:none}
.r{background:#f5f7fa;border-left:1px solid #d0d7e0;padding:56px 56px 48px 40px;display:flex;flex-direction:column;gap:14px}
.story{background:#fff;border:1px solid #d0d7e0;border-radius:4px;padding:16px 18px;font-size:20px;line-height:1.75}
u{text-decoration:underline solid #c97b4a 3px;text-underline-offset:5px}
.cnt{font:600 22px/1.3 "Plex Cond";color:#22383c;margin-top:4px}
.f{background:#fff;border:1px solid #d0d7e0;border-left:4px solid #c97b4a;border-radius:4px;padding:9px 14px;font-size:19px;display:flex;gap:12px;align-items:baseline}
.c{font:500 15px "Plex Mono";color:#555}
.more{font-size:17px;color:#555}
</style><body>
<div class="l"><p class="eb">${esc(T.eyebrow)}</p><h1>LintMyStory</h1><p class="core">${esc(T.core)}</p>
<ul>${T.promises.map(([n]) => `<li><span class="dot"></span><b>${esc(n)}</b></li>`).join("")}</ul></div>
<div class="r"><p class="story">${storyHtml(ex.story, ex.findings.flatMap((f) => f.marks))}</p>
<p class="cnt">${esc(T.count(ex.findings.length, ex.total))}</p>
${ex.findings.map((f) => `<div class="f"><span class="c">${esc(f.code)}</span>${esc(f.title)}</div>`).join("")}
<p class="more">${esc(T.more(ex.total - ex.findings.length))}</p></div>
</body></html>`;
}

const dir = mkdtempSync(join(tmpdir(), "lms-og-"));
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const lang of ["de", "en"] as const) {
    const file = join(dir, `${lang}.html`);
    writeFileSync(file, html(lang));
    await page.goto(pathToFileURL(file).href);
    const failed = await page.evaluate(async () => {
      const faces = [...document.fonts];
      await Promise.allSettled(faces.map((f) => f.load()));
      return faces.length === 0 ? ["none declared"] : faces.filter((f) => f.status !== "loaded").map((f) => f.family);
    });
    if (failed.length) throw new Error(`${lang}: fonts not loaded: ${failed.join(", ")}`);
    const overflow = await page.evaluate(() => [...document.querySelectorAll(".l, .r")].some((e) => e.scrollHeight > e.clientHeight + 1));
    if (overflow) throw new Error(`${lang}: content overflows 1200 × 630`);
    await page.screenshot({ path: join(root, "public/og", `lintmystory-${lang}.png`) });
    console.log(`public/og/lintmystory-${lang}.png`);
  }
} finally {
  await browser.close();
}

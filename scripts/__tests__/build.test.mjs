// #10, #34 – the two static builds: GitHub Pages (everything under /MyStoryLinter/) and standalone (assets under /_next/).
// Runs real `next build`s, so it lives outside the Vitest suite: `npm run test:build`.
// The standalone build runs last, so out/ is ready for the E2E tests afterwards.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, readdirSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const html = (dir, file) => readFileSync(join(dir, file), "utf8");
const walk = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));
function build(script, env = {}) {
  execSync(`npm run ${script}`, { stdio: "ignore", env: { ...process.env, ...env } });
  const copy = mkdtempSync(join(tmpdir(), "lms-out-"));
  cpSync("out", copy, { recursive: true });
  return copy;
}

const pages = build("build:pages");
const standalone = build("build");

test("#34 build:pages: the start page is the tool, every asset under /MyStoryLinter/", () => {
  const page = html(pages, "index.html");
  assert.match(page, /<textarea/, "tool missing on the start page");
  assert.match(page, /(src|href)="\/MyStoryLinter\/_next\//);
  assert.doesNotMatch(page, /(src|href)="\/_next\//);
  for (const f of walk(pages).filter((f) => /\.(html|css)$/.test(f))) {
    assert.doesNotMatch(readFileSync(f, "utf8"), /url\(\/_next\/|["( ]\/_next\/static/, f);
  }
});

test("#34 build:pages: canonical and Open Graph on the Pages address, preview image exported", () => {
  const page = html(pages, "index.html");
  assert.match(page, /<link rel="canonical" href="https:\/\/sh4rkfx\.github\.io\/MyStoryLinter\/"/);
  assert.match(page, /<meta property="og:image" content="https:\/\/sh4rkfx\.github\.io\/MyStoryLinter\/og\/lintmystory-de\.png"/);
  assert.ok(statSync(join(pages, "og/lintmystory-de.png")).size > 0);
  assert.doesNotMatch(page, /<meta name="robots"/);
});

test("#10 the normal build is unchanged: assets under /_next/, no robots tag", () => {
  const page = html(standalone, "lintmystory/index.html");
  assert.match(page, /(src|href)="\/_next\//);
  assert.doesNotMatch(page, /\/lintmystory\/_next\//);
  assert.doesNotMatch(page, /<meta name="robots"/);
});

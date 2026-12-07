// #10 – the two static builds: embedded (assets under /lintmystory/_next/) and standalone (assets under /_next/).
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

const embed = build("build:embed", { NOINDEX: "1" });
const standalone = build("build");

test("#10 build:embed references every asset under /lintmystory/_next/", () => {
  const page = html(embed, "lintmystory/index.html");
  assert.match(page, /(src|href)="\/lintmystory\/_next\//);
  assert.doesNotMatch(page, /(src|href)="\/_next\//);
  for (const f of walk(embed).filter((f) => /\.(html|css)$/.test(f))) {
    assert.doesNotMatch(readFileSync(f, "utf8"), /url\(\/_next\/|["( ]\/_next\/static/, f);
  }
});

test("#10 build:embed with NOINDEX=1 marks the tool page noindex, nofollow", () => {
  assert.match(html(embed, "lintmystory/index.html"), /<meta name="robots" content="noindex, nofollow"/);
});

test("#10 the normal build is unchanged: assets under /_next/, no robots tag", () => {
  const page = html(standalone, "lintmystory/index.html");
  assert.match(page, /(src|href)="\/_next\//);
  assert.doesNotMatch(page, /\/lintmystory\/_next\//);
  assert.doesNotMatch(page, /<meta name="robots"/);
});

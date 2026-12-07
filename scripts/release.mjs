// #12 – tags and releases every version of package.json along the first-parent history of main.
//   node scripts/release.mjs            plan only (prints what would be created)
//   node scripts/release.mjs --apply    create tags (git push) and GitHub releases (gh release create)
// The planning is pure (planReleases, changelogSection) and unit-tested in scripts/__tests__/release.test.mjs.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const SEMVER = /^(\d+)\.(\d+)\.(\d+)$/;
const cmp = (a, b) => {
  const [x, y] = [a, b].map((v) => v.match(SEMVER).slice(1).map(Number));
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
};

/**
 * @param {{ commit: string, version: string | null }[]} history first-parent commits of main, oldest first
 * @param {string[]} existingTags e.g. ["v0.6.0"]
 * @returns {{ tag: string, version: string, commit: string, latest: boolean }[]} tags to create, ascending
 */
export function planReleases(history, existingTags) {
  const first = new Map();
  for (const { commit, version } of history) {
    if (version && SEMVER.test(version) && !first.has(version)) first.set(version, commit);
  }
  const have = new Set(existingTags);
  const all = [...first.keys()].sort(cmp);
  const highest = all.at(-1);
  return all
    .filter((v) => !have.has(`v${v}`))
    .map((v) => ({ tag: `v${v}`, version: v, commit: first.get(v), latest: v === highest }));
}

/** The CHANGELOG section of one version, without its heading; a short note if there is none. */
export function changelogSection(changelog, version) {
  const lines = changelog.split("\n");
  const start = lines.findIndex((l) => l.startsWith(`## [${version}]`));
  if (start < 0) return `No CHANGELOG entry for ${version}.`;
  const end = lines.findIndex((l, i) => i > start && l.startsWith("## ["));
  return lines.slice(start + 1, end < 0 ? undefined : end).join("\n").trim();
}

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();

function main(apply) {
  const commits = git("rev-list", "--first-parent", "--reverse", "HEAD").split("\n");
  const history = commits.map((commit) => {
    try {
      return { commit, version: JSON.parse(git("show", `${commit}:package.json`)).version ?? null };
    } catch {
      return { commit, version: null };
    }
  });
  const existing = git("ls-remote", "--tags", "origin").split("\n").map((l) => l.split("refs/tags/")[1]?.replace(/\^\{\}$/, "")).filter(Boolean);
  const plan = planReleases(history, existing);
  const changelog = readFileSync("CHANGELOG.md", "utf8");
  if (!plan.length) console.log("Nothing to tag.");
  for (const r of plan) {
    console.log(`${apply ? "Creating" : "Would create"} ${r.tag} on ${r.commit.slice(0, 12)}${r.latest ? " (latest)" : ""}`);
    if (!apply) continue;
    git("tag", r.tag, r.commit);
    git("push", "origin", `refs/tags/${r.tag}`);
    execFileSync("gh", ["release", "create", r.tag, "--title", r.tag, "--notes-file", "-", "--verify-tag", `--latest=${r.latest}`], {
      input: changelogSection(changelog, r.version),
      stdio: ["pipe", "inherit", "inherit"],
    });
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.includes("--apply"));

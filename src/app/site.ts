/**
 * Where LintMyStory is published. Since #34 it runs on GitHub Pages (`npm run build:pages`, PAGES=1):
 * https://sh4rkfx.github.io/MyStoryLinter/ with the tool on the start page. The normal build keeps the route
 * /lintmystory/ on johannesvollmer.de, which now forwards to Pages.
 */
export const PAGES = process.env.PAGES === "1";
/** Path prefix of every URL in the Pages build (next.config.ts sets the same basePath). */
export const BASE_PATH = PAGES ? "/MyStoryLinter" : "";
/** Base URL for canonical and Open Graph links. */
export const SITE_URL = PAGES ? "https://sh4rkfx.github.io" : "https://johannesvollmer.de";
/** Path of the tool page itself. */
export const TOOL_PATH = PAGES ? "/MyStoryLinter/" : "/lintmystory/";

import type { Metadata } from "next";
import { LintMyStoryTeaser } from "@/components/lintmystory-teaser/Teaser";
import LintMyStoryPage, { metadata as toolMetadata } from "./lintmystory/page";
import { PAGES } from "./site";

/** On GitHub Pages (PAGES=1) the start page is the tool itself; otherwise a preview of the homepage teaser. */
export const metadata: Metadata = PAGES ? toolMetadata : { title: "LintMyStory – Teaser" };

/** Standalone preview of the homepage teaser (DE and EN). */
function TeaserPreview() {
  return (
    <main>
      <LintMyStoryTeaser lang="de" />
      <LintMyStoryTeaser lang="en" />
    </main>
  );
}

export default PAGES ? LintMyStoryPage : TeaserPreview;

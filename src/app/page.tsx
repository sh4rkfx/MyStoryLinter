import type { Metadata } from "next";
import { LintMyStoryTeaser } from "@/components/lintmystory-teaser/Teaser";

export const metadata: Metadata = { title: "LintMyStory – Teaser" };

/** Standalone preview of the homepage teaser (DE and EN) until it moves into the website. */
export default function Home() {
  return (
    <main>
      <LintMyStoryTeaser lang="de" />
      <LintMyStoryTeaser lang="en" />
    </main>
  );
}

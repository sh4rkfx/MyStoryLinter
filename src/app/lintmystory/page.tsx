import type { Metadata } from "next";
import { LintMyStory } from "@/components/lintmystory/LintMyStory";
import { BASE_PATH, SITE_URL, TOOL_PATH } from "../site";

const TITLE = "LintMyStory – die zweite Meinung zu deiner User Story";
const DESCRIPTION =
  "Die zweite Meinung zu deiner User Story: prüft Story und Akzeptanzkriterien gegen INVEST, ISO 29148 und Gegeben/Wenn/Dann. Regelbasiert, nachvollziehbar, privat – läuft nur in deinem Browser.";
// Metadata URLs do not get the basePath on their own.
const IMAGE = `${BASE_PATH}/og/lintmystory-de.png`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  // NOINDEX=1 at build time, e.g. for the website's test environment.
  ...(process.env.NOINDEX === "1" ? { robots: { index: false, follow: false } } : {}),
  // No hreflang: there is no English route yet (open question, brief section 8).
  alternates: { canonical: TOOL_PATH },
  openGraph: {
    type: "website",
    url: TOOL_PATH,
    locale: "de_DE",
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: IMAGE, width: 1200, height: 630, alt: "LintMyStory – Ausschnitt einer Prüfung: 4 von 6 Hinweisen" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [IMAGE] },
};

export default function LintMyStoryPage() {
  return <LintMyStory defaultLang="de" />;
}

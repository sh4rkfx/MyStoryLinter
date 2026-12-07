import type { Metadata } from "next";
import { LintMyStory } from "@/components/lintmystory/LintMyStory";

export const metadata: Metadata = {
  title: "LintMyStory – die zweite Meinung zu deiner User Story",
  description:
    "Die zweite Meinung zu deiner User Story: prüft Story und Akzeptanzkriterien gegen INVEST, ISO 29148 und Gegeben/Wenn/Dann. Regelbasiert, nachvollziehbar, privat – läuft nur in deinem Browser.",
};

export default function LintMyStoryPage() {
  return <LintMyStory defaultLang="de" />;
}

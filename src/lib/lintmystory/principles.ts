/* Contents of „Die Prinzipien“ / „The principles“. Copied verbatim from the prototype (`PRINCIPLES`, `URL`), except the
   INVEST link (#16) and the `checks` lists, which follow the deviations D4, D6–D8 and D10–D15 (#30–#32). */
import type { Lang } from "./types";

export interface PrincipleInfo {
  code: string;
  name: string;
  /** Link to the source; empty if there is no freely accessible source. */
  url: string;
  text: string;
  /** What the tool checks automatically. */
  checks: string[];
  /** What only the team can judge. */
  human: string[];
  source: string;
}

export const URL = {
  tpl: "https://learn.mountaingoatsoftware.com/blog/why-the-three-part-user-story-template-works-so-well",
  ccc: "https://ronjeffries.com/xprog/articles/expcardconversationconfirmation",
  // Verified 2026-12-08 (#16): the old post-ID link redirects (301) here; the page declares this URL canonical.
  invest: "https://xp123.com/invest-in-good-stories-and-smart-tasks/",
  smells: "https://arxiv.org/abs/1611.08847",
  bdd: "https://dannorth.net/introducing-bdd/",
  spidr: "https://mountaingoatsoftware.com/blog/five-simple-but-powerful-ways-to-split-user-stories",
};

const INV_DE = "Bill Wake, „INVEST in Good Stories, and SMART Tasks“, xp123.com, 2003";
const INV_EN = "Bill Wake, “INVEST in Good Stories, and SMART Tasks”, xp123.com, 2003";

export const PRINCIPLES: Record<Lang, PrincipleInfo[]> = {
  de: [
    { code: "VORLAGE", name: "Als … möchte ich … damit …", url: URL.tpl,
      text: "Die Vorlage bündelt drei Fragen in einem Satz: Wer hat das Bedürfnis, was will die Person tun – und wozu? Sie hält das Gespräch beim Problem statt bei der Lösung. Mike Cohn hält den damit-Teil für optional, aber meist hilfreich. Die Werkstatt verlangt ihn, weil sich ohne ihn der Wert nicht beurteilen lässt.",
      checks: ["Alle drei Teile vorhanden", "Rolle konkret statt „User“, „Nutzer“, „Kunde“", "Nutzen nicht leer, z. B. „damit es funktioniert“", "Freie Sätze wie „Wir wollen, dass …“ werden in die Vorlage übertragen", "Keine Klammern, Notizen oder Lösungsdetails in der Story → Hinweis"],
      human: ["Ist die Rolle eine echte Nutzergruppe mit diesem Problem?"],
      source: "Team bei Connextra, London, 2001 (Rachel Davies); verbreitet durch Mike Cohn, „User Stories Applied“, 2004" },
    { code: "3C", name: "Card, Conversation, Confirmation", url: URL.ccc,
      text: "Eine Story ist kein vollständiges Dokument. Die Karte ist ein Merkzettel für die Anforderung, die Details entstehen im Gespräch, und Beispiele oder Tests bestätigen am Ende, dass sie erfüllt ist. Die Akzeptanzkriterien sind diese Bestätigung – deshalb prüft die Werkstatt sie genauso streng wie die Story.",
      checks: ["Akzeptanzkriterien vorhanden (Confirmation)", "Kriterien prüfbar formuliert"],
      human: ["Hat das Gespräch stattgefunden? Kennt das Team die Details hinter der Karte?"],
      source: "Ron Jeffries, „Essential XP: Card, Conversation, Confirmation“, 2001" },
    { code: "INVEST · I", name: "Independent – unabhängig", url: URL.invest,
      text: "Stories sollen sich inhaltlich nicht überschneiden und sich in beliebiger Reihenfolge planen und umsetzen lassen. Hängt Story B an Story A, hängt der ganze Sprint an A. Ganz vermeiden lässt sich das nicht immer – dann hilft es, Abhängigkeiten sichtbar zu machen oder Stories zusammenzulegen.",
      checks: ["Verweise wie „nach Story 12“, „wie oben“, „abhängig von“, „siehe PROJ-123“ → Frage zur Selbstprüfung"],
      human: ["Gibt es versteckte technische oder fachliche Abhängigkeiten?"], source: INV_DE },
    { code: "INVEST · N", name: "Negotiable – verhandelbar", url: URL.invest,
      text: "Eine Story ist kein Vertrag über Funktionen. Sie hält den Kern fest, die Details erarbeiten Fachseite und Team gemeinsam. Wer Bedienelemente oder Technik vorschreibt, nimmt diese Verhandlung vorweg und verschenkt bessere Lösungen.",
      checks: ["Bedienelemente im Wunsch (Button, Dropdown, Tabelle, Popup …) → Hinweis"],
      human: ["Ist eine vorgegebene Lösung eine echte Randbedingung, z. B. eine Vorgabe der Revision?"], source: INV_DE },
    { code: "INVEST · V", name: "Valuable – wertvoll", url: URL.invest,
      text: "Jede Story soll für Nutzer oder Kunden einen erkennbaren Wert liefern. Daraus folgt, Stories vertikal durch alle Schichten zu schneiden statt nach Technik – eine Story „Datenbank anlegen“ hat für sich keinen Wert.",
      checks: ["Nutzen fehlt oder ist leer → Hinweis", "sonst immer: Frage, ob der Nutzen echt ist"],
      human: ["Würde die Rolle für dieses Ergebnis auf etwas anderes verzichten?"], source: INV_DE },
    { code: "INVEST · E", name: "Estimable – schätzbar", url: URL.invest,
      text: "Das Team muss die Story gut genug verstehen, um sie grob zu schätzen – genau genug, um sie einzuplanen. Schätzbarkeit hängt am Verständnis, an der Verhandlung und an der Größe: Große Stories sind schwerer zu schätzen.",
      checks: ["Offene Punkte wie „noch zu klären“, „TBD“ oder Fragezeichen → Hinweis, SPIDR schlägt einen Spike vor"],
      human: ["Fehlt dem Team Fach- oder Technikwissen?"], source: INV_DE },
    { code: "INVEST · S", name: "Small – klein", url: URL.invest,
      text: "Wake nennt als Richtwert höchstens wenige Personenwochen; manche Teams begrenzen Stories auf wenige Personentage. Darüber ist der Umfang schwer zu überblicken. Kleine Stories lassen sich genauer schätzen und liefern früher Rückmeldung.",
      checks: ["Mehrere „und/oder“, die Tätigkeiten verbinden – verbinden sie nur Begriffe: Frage", "Mehrere Formate, Kanäle oder Rollen", "Mehr als 8 Kriterien", "Zwei Stories in einem Text", "→ Hinweis und Schnittvorschläge mit SPIDR"],
      human: ["Passt die Story mit Luft in einen Sprint?"], source: INV_DE },
    { code: "INVEST · T", name: "Testable – testbar", url: URL.invest,
      text: "Wer eine Story schreibt, sollte sie gut genug verstehen, um einen Test dafür zu schreiben. Prüfbar ist ein Kriterium, wenn es ein beobachtbares oder messbares Ergebnis nennt. „Funktioniert“ oder „ist intuitiv“ sind es nicht.",
      checks: ["Keine Kriterien → Hinweis", "Kriterien ohne beobachtbares Ergebnis → Hinweis", "Doppelte Kriterien → Hinweis", "Implizite Kriterien aus der Story werden in der verbesserten Fassung vorgeschlagen"],
      human: ["Würde der Test wirklich zeigen, dass der Nutzen eintritt?"], source: INV_DE },
    { code: "ISO 29148", name: "Merkmale einer guten Einzelanforderung", url: "",
      text: "Die Norm nennt neun Merkmale: notwendig, angemessen, eindeutig, vollständig, singulär, machbar, verifizierbar, korrekt und konform. Für die Menge aller Anforderungen kommen weitere hinzu, etwa Vollständigkeit und Widerspruchsfreiheit. Nur ein Teil lässt sich am Text erkennen.",
      checks: ["singulär: eine Aussage pro Kriterium", "angemessen: keine Implementierungsdetails", "eindeutig: über die Sprachkriterien", "verifizierbar: über Testable", "konform: über die Story-Vorlage"],
      human: ["notwendig, vollständig, machbar, korrekt", "Widerspruchsfreiheit zu anderen Stories"],
      // TODO: verify – ISO section number not checked against the original (see brief, section 8).
      source: "ISO/IEC/IEEE 29148:2018, Abschnitt 5.2.5 (Erstausgabe 2011)" },
    { code: "SPRACHE", name: "Sprachkriterien – Requirements Smells", url: URL.smells,
      text: "Die Norm listet Formulierungen, die Anforderungen mehrdeutig oder unprüfbar machen. Femmer und Kollegen haben daraus „Requirements Smells“ abgeleitet und gezeigt, dass viele davon automatisch auffindbar sind – mit Fehlalarmen. Ein markiertes Wort ist ein Anlass zum Nachdenken, kein Urteil.",
      checks: ["subjektive und vage Wörter („schnell“, „intuitiv“, „richtig“)", "Superlative und Pauschalaussagen (als Frage)", "Vergleiche ohne Bezug (nicht mit Zahl oder in einer Bedingung)", "Schlupflöcher („falls nötig“)", "offene Enden („usw.“)", "Verneinungen (nicht in einer Bedingung)", "unklare Pronomen am Satzanfang (nicht „Es gibt …“)", "unvollständige Verweise („siehe Konzept“)", "Floskeln ohne Aussage, wie sie oft in KI-Texten stehen („nahtlos“, „ganzheitlich“)"],
      human: ["Ist ein markiertes Wort in eurem Kontext fest definiert?"],
      // TODO: verify – ISO section number not checked against the original (see brief, section 8).
      source: "ISO/IEC/IEEE 29148:2018, Abschnitt 5.2.7; Femmer, Méndez Fernández, Wagner, Eder, „Rapid quality assurance with Requirements Smells“, Journal of Systems and Software 123, 2017" },
    { code: "G/W/D", name: "Gegeben / Wenn / Dann", url: URL.bdd,
      text: "Jedes Kriterium beschreibt ein Szenario: Gegeben eine Ausgangslage, wenn ein Ereignis eintritt, dann ein beobachtbares Ergebnis. So wird es direkt zum Testfall und ist für Fachseite und Entwicklung gleich lesbar. Die Ausgangslage soll genau den nötigen Kontext nennen, nicht mehr.",
      checks: ["alle drei Teile vorhanden", "Reihenfolge Gegeben → Wenn → Dann", "mehr als ein „Wenn“ → Frage zur Selbstprüfung", "Ergebnis beobachtbar"],
      human: ["Sind auch Fehlerfälle und Grenzwerte abgedeckt?"],
      source: "Chris Matts und Dan North, 2004; beschrieben in Dan North, „Introducing BDD“, Better Software, März 2006" },
    { code: "SPIDR", name: "Stories schneiden", url: URL.spidr,
      text: "Fünf Techniken, mit denen sich fast jede zu große Story schneiden lässt: Spike (erst Wissen aufbauen), Paths (alternative Wege durch den Ablauf), Interfaces (einfache Oberfläche oder ein Gerät zuerst), Data (Teilmenge der Daten, z. B. ein Format), Rules (Regel vorübergehend zurückstellen). Spikes sind selten die erste Wahl.",
      checks: ["erscheint, wenn Small verletzt ist", "markiert Techniken mit Signal im Text und schlägt Schnitte aus der eigenen Story vor"],
      human: ["Hat jede Teil-Story für sich einen Wert?"],
      source: "Mike Cohn, „SPIDR: Five Simple but Powerful Ways to Split User Stories“, Mountain Goat Software" }
  ],
  en: [
    { code: "TEMPLATE", name: "As a … I want … so that …", url: URL.tpl,
      text: "The template bundles three questions into one sentence: who has the need, what do they want to do – and why? It keeps the conversation on the problem rather than the solution. Mike Cohn considers the so-that part optional but usually helpful. The workshop requires it because without it the value cannot be judged.",
      checks: ["All three parts present", "Specific role instead of “user” or “customer”", "Benefit not empty, e.g. “so that it works”", "Free sentences like “We want …” are moved into the template", "No brackets, notes or solution details in the story → finding"],
      human: ["Is the role a real user group with this problem?"],
      source: "Team at Connextra, London, 2001 (Rachel Davies); popularised by Mike Cohn, “User Stories Applied”, 2004" },
    { code: "3C", name: "Card, Conversation, Confirmation", url: URL.ccc,
      text: "A story is not a complete document. The card is a reminder of the requirement, the details emerge in conversation, and examples or tests finally confirm it is met. Acceptance criteria are that confirmation – which is why the workshop checks them as strictly as the story.",
      checks: ["Acceptance criteria present (confirmation)", "Criteria phrased so they can be tested"],
      human: ["Has the conversation happened? Does the team know the details behind the card?"],
      source: "Ron Jeffries, “Essential XP: Card, Conversation, Confirmation”, 2001" },
    { code: "INVEST · I", name: "Independent", url: URL.invest,
      text: "Stories should not overlap in concept and should be schedulable and buildable in any order. If story B depends on story A, the whole sprint depends on A. This cannot always be avoided – then make the dependency visible or merge the stories.",
      checks: ["References like “after story 12”, “as above”, “depends on”, “see PROJ-123” → question for self-review"],
      human: ["Are there hidden technical or business dependencies?"], source: INV_EN },
    { code: "INVEST · N", name: "Negotiable", url: URL.invest,
      text: "A story is not a contract for features. It captures the essence; business and team work out the details together. Prescribing UI elements or technology pre-empts that negotiation and gives away better solutions.",
      checks: ["UI elements in the want (button, dropdown, table, popup …) → finding"],
      human: ["Is a prescribed solution a real constraint, e.g. an audit requirement?"], source: INV_EN },
    { code: "INVEST · V", name: "Valuable", url: URL.invest,
      text: "Every story should deliver recognisable value to users or customers. This means slicing stories vertically through all layers rather than by technology – a story “create database” has no value on its own.",
      checks: ["Benefit missing or empty → finding", "otherwise always: question whether the benefit is real"],
      human: ["Would the role give up something else for this outcome?"], source: INV_EN },
    { code: "INVEST · E", name: "Estimable", url: URL.invest,
      text: "The team must understand the story well enough to estimate it roughly – precisely enough to schedule it. Estimability depends on understanding, negotiation and size: big stories are harder to estimate.",
      checks: ["Open points like “TBD”, “unclear” or question marks → finding; SPIDR suggests a spike"],
      human: ["Does the team lack business or technical knowledge?"], source: INV_EN },
    { code: "INVEST · S", name: "Small", url: URL.invest,
      text: "Wake suggests at most a few person-weeks of work; some teams limit stories to a few person-days. Beyond that the scope is hard to grasp. Small stories can be estimated more accurately and deliver feedback sooner.",
      checks: ["Several “and/or” that join activities – if they only join terms: question", "Several formats, channels or roles", "More than 8 criteria", "Two stories in one text", "→ finding and split suggestions with SPIDR"],
      human: ["Does the story fit into a sprint with room to spare?"], source: INV_EN },
    { code: "INVEST · T", name: "Testable", url: URL.invest,
      text: "Whoever writes a story should understand it well enough to write a test for it. A criterion is testable if it names an observable or measurable result. “Works” or “is intuitive” are not.",
      checks: ["No criteria → finding", "Criteria without an observable result → finding", "Duplicated criteria → finding", "Criteria implied by the story are suggested in the improved version"],
      human: ["Would the test really show that the benefit occurs?"], source: INV_EN },
    { code: "ISO 29148", name: "Characteristics of a good individual requirement", url: "",
      text: "The standard names nine characteristics: necessary, appropriate, unambiguous, complete, singular, feasible, verifiable, correct and conforming. Further characteristics apply to the set of all requirements, such as completeness and consistency. Only some of them can be detected from the text.",
      checks: ["singular: one statement per criterion", "appropriate: no implementation detail", "unambiguous: via the language criteria", "verifiable: via Testable", "conforming: via the story template"],
      human: ["necessary, complete, feasible, correct", "consistency with other stories"],
      // TODO: verify – ISO section number not checked against the original (see brief, section 8).
      source: "ISO/IEC/IEEE 29148:2018, section 5.2.5 (first edition 2011)" },
    { code: "LANGUAGE", name: "Language criteria – requirements smells", url: URL.smells,
      text: "The standard lists phrasings that make requirements ambiguous or untestable. Femmer and colleagues derived “requirements smells” from it and showed that many can be found automatically – with false alarms. A highlighted word is a prompt to think, not a verdict.",
      checks: ["subjective and vague words (“fast”, “intuitive”, “correctly”)", "superlatives and sweeping claims (as a question)", "comparisons without reference (not with a number or in a condition)", "loopholes (“if needed”)", "open-ended lists (“etc.”)", "negations (not in a condition)", "unclear pronouns at sentence start", "incomplete references (“see spec”)", "buzzwords without content, common in AI-written text (“seamless”, “leverage”)"],
      human: ["Is a highlighted word firmly defined in your context?"],
      // TODO: verify – ISO section number not checked against the original (see brief, section 8).
      source: "ISO/IEC/IEEE 29148:2018, section 5.2.7; Femmer, Méndez Fernández, Wagner, Eder, “Rapid quality assurance with Requirements Smells”, Journal of Systems and Software 123, 2017" },
    { code: "G/W/T", name: "Given / When / Then", url: URL.bdd,
      text: "Each criterion describes a scenario: given a starting point, when an event occurs, then an observable result. This turns it directly into a test case that business and development read the same way. The given part should state exactly the context needed, no more.",
      checks: ["all three parts present", "order Given → When → Then", "more than one “when” → question for self-review", "result observable"],
      human: ["Are error cases and boundary values covered too?"],
      source: "Chris Matts and Dan North, 2004; described in Dan North, “Introducing BDD”, Better Software, March 2006" },
    { code: "SPIDR", name: "Splitting stories", url: URL.spidr,
      text: "Five techniques that can split almost any story that is too big: Spike (build knowledge first), Paths (alternative routes through the workflow), Interfaces (simple UI or one device first), Data (a subset of the data, e.g. one format), Rules (set a rule aside for now). Spikes are rarely the first choice.",
      checks: ["appears when Small is violated", "highlights techniques with signals in the text and suggests splits from your own story"],
      human: ["Does each part deliver value on its own?"],
      source: "Mike Cohn, “SPIDR: Five Simple but Powerful Ways to Split User Stories”, Mountain Goat Software" }
  ]
};

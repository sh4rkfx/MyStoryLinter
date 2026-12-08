/* Word lists DE + EN. Copied verbatim from the prototype (`W` in docs/reference/lintmystory-prototyp-referenz.html),
   except for the entries marked D5 (README, deviations). */

export const W = {
  /* Wunsch-Formeln nach der Rolle. DE: Verb am Ende oder „dass …“. EN: ohne „to“ wird geprüft, ob „to“ folgt. */
  want: [
    "möchte ich gerne", "möchte ich gern", "möchte ich", "will ich", "wünsche ich mir", "wünsche ich", "brauche ich", "benötige ich", "muss ich", "kann ich", "hätte ich gerne", "hätte ich gern", "würde ich gerne", "würde ich gern",
    "soll ich", "sollte ich", /* D5 (#20) */
    "möchten wir", "wollen wir", "wünschen wir uns", "brauchen wir", "benötigen wir", "müssen wir", "können wir", "hätten wir gerne", "hätten wir gern",
    "sollen wir", "sollten wir", /* D5 (#20) */
    "i want to be able to", "i want to", "i want", "i would like to", "i would like", "i'd like to", "i'd like", "i need to be able to", "i need to", "i need", "i have to", "i must", "i can", "i should be able to", "i wish to", "i wish", "i expect to", "i'm able to", "i am able to",
    "i would like to be able to", "i'd like to be able to", "i would love to", "i'd love to", /* D5 (#20) */
    "we want to be able to", "we need to be able to", "we would like to be able to", "we'd like to be able to", /* D5 (#20) */
    "we want to", "we want", "we need to", "we need", "we would like to", "we'd like to", "we must", "we can"],
  wantNeedsTo: ["i want", "i would like", "i'd like", "i need", "i wish", "we want", "we need"],
  benefit: ["damit", "sodass", "so dass", "auf dass", "weil", "mit dem ziel", "zu dem zweck", "so that", "in order to", "in order that", "because", "which lets me", "which allows me to"],
  roleIntro: /^\s*(als|as|in der rolle (?:als|der|des)|in meiner rolle als|in my role as|in the role of)\s+/iu,
  generic: ["user", "users", "nutzer", "nutzerin", "nutzende", "benutzer", "benutzerin", "benutzende", "anwender", "anwenderin", "anwendende", "endnutzer", "endbenutzer", "endanwender", "end user", "end-user", "kunde", "kundin", "kunden", "customer", "customers", "client", "person", "personen", "jemand", "someone", "somebody", "mensch", "mitarbeiter", "mitarbeiterin", "mitarbeitende", "employee", "besucher", "besucherin", "visitor", "stakeholder", "team", "rolle", "role", "nutzer:in", "benutzer:in", "user:in", "nutzer*in", "benutzer*in", "kund:in"],
  empty: ["es", "das", "dies", "ist", "sind", "wird", "werden", "alles", "einfacher", "besser", "leichter", "schneller", "funktioniert", "geht", "klappt", "läuft", "ich", "man", "wir", "kann", "können", "soll", "it", "is", "works", "easier", "better", "faster", "things", "everything", "i", "can", "we", "be", "to", "so", "that", "will", "would", "more", "simpler"],
  refs: ["wie oben", "siehe oben", "wie in story", "nach story", "siehe story", "abhängig von", "hängt ab von", "as above", "see above", "after story", "depends on", "blocked by", "blockiert durch"],
  ui: ["button", "buttons", "knopf", "schaltfläche", "dropdown", "drop-down", "popup", "pop-up", "modal", "dialog", "checkbox", "radiobutton", "slider", "tab", "tabs", "tabelle", "menü", "menu", "icon", "textfeld", "eingabefeld", "text field", "table"],
  impl: ["datenbank", "database", "sql", "api", "json", "css", "html", "endpoint", "cache"],
  unclear: ["noch zu klären", "zu klären", "noch offen", "tbd", "tbc", "todo", "unklar", "to be defined", "to be decided", "unclear"],
  conj: ["und", "oder", "sowie", "and", "or", "as well as"],
  singConj: ["und", "oder", "sowie", "auch", "außerdem", "zusätzlich", "and", "or", "also", "too", "as well as"],
  formats: ["pdf", "excel", "xlsx", "xls", "csv", "json", "xml", "word", "docx", "txt"],
  channels: ["web", "browser", "app", "ios", "android", "mobil", "mobile", "desktop", "tablet", "e-mail", "email", "mail", "sms", "push", "drucker", "printer"],
  mail: ["e-mail", "email", "mail"],
  vague: ["richtig", "korrekt", "ordnungsgemäß", "correct", "correctly", "properly", "schnell", "zügig", "einfach", "leicht", "intuitiv", "benutzerfreundlich", "nutzerfreundlich", "flexibel", "performant", "effizient", "modern", "ansprechend", "übersichtlich", "robust", "angemessen", "ausreichend", "optimal", "fast", "quick", "quickly", "easy", "easily", "simple", "intuitive", "user-friendly", "flexible", "efficient", "appropriate", "adequate", "sufficient"],
  correct: ["richtig", "korrekt", "ordnungsgemäß", "correct", "correctly", "properly"],
  speed: ["schnell", "zügig", "performant", "fast", "quick", "quickly"],
  superl: ["beste", "besten", "bester", "bestes", "schnellste", "schnellsten", "einfachste", "einfachsten", "höchste", "maximal", "minimal", "immer", "alle", "sämtliche", "jede", "jeder", "jedes", "best", "fastest", "easiest", "always", "every", "maximum", "minimum"],
  comp: ["effizienter", "produktiver", "zuverlässiger", "sicherer", "schneller", "einfacher", "leichter", "besser", "mehr", "weniger", "größer", "kleiner", "übersichtlicher", "faster", "easier", "better", "more", "less", "larger", "smaller", "simpler"],
  loop: ["wenn möglich", "falls möglich", "soweit möglich", "falls nötig", "wenn nötig", "falls erforderlich", "wenn erforderlich", "gegebenenfalls", "ggf.", "bei Bedarf", "nach Möglichkeit", "if possible", "if needed", "if necessary", "as appropriate", "where applicable", "as needed"],
  open: ["usw.", "usw", "etc.", "etc", "u. a.", "u.a.", "und so weiter", "and so on", "among others", "o. ä.", "o.ä."],
  neg: ["nicht", "kein", "keine", "keinen", "keiner", "keines", "nie", "niemals", "not", "never", "none"],
  rules: ["nur wenn", "außer", "ausser", "mindestens", "höchstens", "sofern", "berechtigt", "freigabe", "grenze", "limit", "unless", "only if", "at least", "at most"],
  buzz: ["nahtlos", "nahtlose", "nahtlosen", "ganzheitlich", "ganzheitliche", "innovativ", "innovative", "zukunftssicher", "zukunftssichere", "mühelos", "reibungslos", "reibungslose", "optimiert", "optimierte", "umfassend", "umfassende", "maßgeschneidert", "maßgeschneiderte", "state of the art", "state-of-the-art", "best practice", "best practices", "next level", "smart", "smarte", "nachhaltig verbessert", "seamless", "seamlessly", "leverage", "leverages", "leveraging", "streamline", "streamlined", "streamlines", "cutting-edge", "holistic", "effortless", "effortlessly", "comprehensive", "empower", "empowers", "enhance", "enhanced", "enhances", "delightful", "frictionless", "best-in-class", "world-class", "user-centric", "future-proof", "game-changing", "next-generation", "robustly", "elevate", "elevates", "unlock", "unlocks"],
  incref: ["siehe dokument", "siehe anhang", "siehe konzept", "siehe spezifikation", "siehe wiki", "siehe confluence", "gemäß spezifikation", "gemäß konzept", "laut konzept", "laut spezifikation", "wie besprochen", "wie vereinbart", "wie abgestimmt", "wie im meeting", "see document", "see attachment", "see the spec", "see spec", "according to the spec", "per the spec", "as discussed", "as agreed", "see wiki", "see confluence"],
  spike: ["evaluieren", "recherchieren", "prüfen ob", "herausfinden", "proof of concept", "investigate", "research"]
};

export type WordListKey = Exclude<keyof typeof W, "roleIntro">;

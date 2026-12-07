import type { ReactNode } from "react";
import s from "./Teaser.module.css";
import { EXCERPT, TEASER, type TeaserLang } from "./texts";

/** Story text with the excerpt's markings as <mark> (underlined, not highlighted). */
function marked(story: string, marks: string[]): ReactNode[] {
  const ranges = marks
    .map((m) => ({ start: story.indexOf(m), end: story.indexOf(m) + m.length }))
    .filter((r) => r.start >= 0)
    .sort((a, b) => a.start - b.start);
  const out: ReactNode[] = [];
  let at = 0;
  for (const r of ranges) {
    if (r.start < at) continue; // overlapping: the first wins
    out.push(story.slice(at, r.start), <mark key={r.start} className={s.mark}>{story.slice(r.start, r.end)}</mark>);
    at = r.end;
  }
  out.push(story.slice(at));
  return out;
}

const ICONS = [
  // Traceable: a line that points to its source.
  <path key="t" d="M4 6h9M4 10h7M4 14h5M14 12l4 4m0-4v4h-4" />,
  // Reliable: equals sign – same input, same result.
  <path key="r" d="M5 8h12M5 13h12" />,
  // Private: closed lock.
  <path key="p" d="M6 10V7a5 5 0 0 1 10 0v3M5 10h12v8H5z" />,
];

export interface LintMyStoryTeaserProps {
  lang: TeaserLang;
  /** Where LintMyStory lives. Default `/lintmystory/`. */
  href?: string;
}

/**
 * Teaser for the homepage. Self-contained: no imports outside this folder, no client JS.
 * Fonts come from the CSS variables `--font-plex-*` when the site defines them.
 */
export function LintMyStoryTeaser({ lang, href = "/lintmystory/" }: LintMyStoryTeaserProps) {
  const T = TEASER[lang];
  const ex = EXCERPT[lang];
  const headingId = `lms-teaser-h-${lang}`;
  return (
    <section lang={lang} aria-labelledby={headingId} className={s.teaser}>
      <div className={s.text}>
        <p className={s.eyebrow}>{T.eyebrow}</p>
        <h2 id={headingId} className={s.name}>LintMyStory</h2>
        <p className={s.core}>{T.core}</p>
        <p className={s.body}>{T.principles}</p>
        <ul aria-label={T.promisesAria} className={s.promises}>
          {T.promises.map(([name, text], i) => (
            <li key={name}>
              <svg aria-hidden="true" viewBox="0 0 22 22" width="22" height="22" className={s.icon}>{ICONS[i]}</svg>
              <span><strong>{name}</strong> – {text}</span>
            </li>
          ))}
        </ul>
        <div className={s.actions}>
          <a href={href} className={s.cta}>{T.cta}</a>
          <a href={`${href}#prinzipien`} className={s.link}>{T.principlesLink}</a>
        </div>
      </div>

      <figure aria-label={T.excerptAria} className={s.excerpt}>
        <p className={s.story}>{marked(ex.story, ex.findings.flatMap((f) => f.marks))}</p>
        <figcaption className={s.count}>{T.count(ex.findings.length, ex.total)}</figcaption>
        <ul className={s.findings}>
          {ex.findings.map((f) => (
            <li key={f.title}><span className={s.code}>{f.code}</span>{f.title}</li>
          ))}
        </ul>
        <p className={s.more}>{T.more(ex.total - ex.findings.length)}</p>
      </figure>
    </section>
  );
}

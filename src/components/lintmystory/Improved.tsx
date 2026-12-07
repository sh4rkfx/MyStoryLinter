"use client";
import { MSG, type Lang, type Result } from "@/lib/lintmystory";
import { UI } from "./i18n";
import { Placeholders } from "./Placeholders";
import { Tooltip } from "./Tooltip";
import s from "./LintMyStory.module.css";

interface Props {
  result: Result;
  checkedStory: string;
  lang: Lang;
  copied: boolean;
  onCopy: () => void;
}

/** Before/after – before is the checked state, not the current input. */
export function Improved({ result: r, checkedStory, lang, copied, onCopy }: Props) {
  const U = UI[lang];
  const imp = r.improved;
  const has = !!imp && imp.changed && !r.nonStory;
  return (
    <section aria-labelledby="besser-h" className={s.improved}>
      <div className={s.rowBetween}>
        <h2 id="besser-h" className={s.h2Big}>
          {U.impH}
          <Tooltip label={U.impNote} />
        </h2>
        {has && (
          <button type="button" className={s.btnPrimary} onClick={onCopy}>
            {copied ? U.copied : U.copy}
          </button>
        )}
      </div>
      <p className={s.srOnly} aria-live="polite">{copied ? U.copied : ""}</p>
      {has && imp && (
        <div className={s.beforeAfter}>
          <div className={s.before}>
            <span className={s.label12}>{U.before}</span>
            <p className={s.preWrap}>{checkedStory}</p>
            <ul>
              {r.crit.map((k, i) => <li key={i}>{k.text}</li>)}
            </ul>
          </div>
          <div className={s.after} data-testid="improved-after">
            <span className={s.label12Dark}>{U.after}</span>
            <p className={s.p0}><Placeholders text={imp.story} /></p>
            <ul>
              {imp.crit.map((x, i) => <li key={i}><Placeholders text={x} /></li>)}
            </ul>
            {imp.implicit.length > 0 && (
              <div className={s.derived}>
                <span className={s.label12Dark}>
                  {U.derivedH}
                  <Tooltip label={U.derivedP} />
                </span>
                <ul>
                  {imp.implicit.map((x, i) => (
                    <li key={i}>
                      <span><Placeholders text={x.text} /></span> <span className={s.from}>{MSG[r.lang].from(x.from)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
      {r.hasStory && !r.nonStory && !(imp && imp.changed) && <p className={s.boxNote}>{U.noImp}</p>}
    </section>
  );
}

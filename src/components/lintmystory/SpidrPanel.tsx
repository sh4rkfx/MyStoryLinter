"use client";
import type { Lang, SpidrTechnique } from "@/lib/lintmystory";
import { UI } from "./i18n";
import { ChevronIcon } from "./Icons";
import { Tooltip } from "./Tooltip";
import s from "./LintMyStory.module.css";

interface Props {
  techniques: SpidrTechnique[];
  lang: Lang;
  open: boolean;
  onToggle: () => void;
}

export function SpidrPanel({ techniques, lang, open, onToggle }: Props) {
  const U = UI[lang];
  const hits = techniques.filter((t) => t.hit).map((t) => t.name);
  return (
    <section aria-labelledby="spidr-h" className={s.spidr}>
      <div className={s.rowBetween}>
        <h3 id="spidr-h" className={s.spidrH}>
          <button type="button" className={s.sectionBtn} aria-expanded={open} aria-controls="spidr-list" onClick={onToggle}>
            <ChevronIcon open={open} />
            {U.spidrH}
          </button>
          <Tooltip label={U.spidrP} />
        </h3>
        <span className={s.monoSmall}>SPIDR – Mike Cohn</span>
      </div>
      {!open && <p className={s.muted}>{U.spidrSum(hits)}</p>}
      {open && (
        <div id="spidr-list" className={s.stack10}>
          {techniques.map((t) => (
            <div key={t.k} className={`${s.tech} ${t.hit ? s.techHit : ""}`} data-hit={t.hit}>
              <div className={s.techHead}>
                <span aria-hidden="true" className={s.letter}>{t.k}</span>
                <strong className={s.techName}>{t.name}</strong>
                {t.hit && <span className={s.signalBadge}>{U.signal}</span>}
              </div>
              <p className={s.p0}>{t.idea}</p>
              <p className={s.small}>{U.example} {t.example}</p>
              {t.hit && (
                <div className={s.slices}>
                  <p className={s.monoSignal}>{t.signal}</p>
                  <p className={s.sliceH}>{U.sliceH}</p>
                  <ol>
                    {t.slices.map((x, i) => <li key={i}>{x}</li>)}
                  </ol>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

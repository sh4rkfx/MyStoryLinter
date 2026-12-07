"use client";
import type { Finding, Lang, Result } from "@/lib/lintmystory";
import { UI } from "./i18n";
import { ChevronIcon, StatusIcon } from "./Icons";
import { cardText } from "./view";
import s from "./LintMyStory.module.css";

interface Props {
  finding: Finding;
  result: Result;
  lang: Lang;
  open: boolean;
  active: boolean;
  onToggle: () => void;
  onJump: () => void;
}

/** Finding = solid border, question = dashed. Collapsed: title and location only. */
export function FindingCard({ finding: x, result, lang, open, active, onToggle, onJump }: Props) {
  const U = UI[lang];
  const t = cardText(x, result, lang);
  const isH = x.kind === "hinweis";
  const excerpt = (
    <span className={`${s.excerpt} ${t.hasSpan ? (isH ? s.excerptHin : s.excerptFra) : ""}`}>{t.excerpt}</span>
  );
  return (
    <article
      className={`${s.card} ${isH ? s.cardHin : s.cardFra} ${active ? s.cardActive : ""} ${open ? s.cardOpen : ""}`}
      data-kind={x.kind}
      data-rule={x.rule}
      onClick={onJump}
    >
      <div className={s.cardHead}>
        <span className={s.kind}>
          <StatusIcon status={isH ? "hin" : "fra"} size={14} />
          {t.kindLabel}
        </span>
        <span className={s.cardHeadRight}>
          <span className={s.code}>{t.code}</span>
          <button
            type="button"
            className={s.cardToggle}
            aria-expanded={open}
            aria-label={open ? U.hideDetails(x.title) : U.showDetails(x.title)}
            title={open ? U.hideDetails(x.title) : U.showDetails(x.title)}
            onClick={(e) => { e.stopPropagation(); onToggle(); }}
          >
            <ChevronIcon open={open} />
          </button>
        </span>
      </div>
      <h4 className={s.cardTitle}>
        <button type="button" className={s.cardTitleBtn} aria-label={U.cardAria(isH, x.title)} onClick={(e) => { e.stopPropagation(); onJump(); }}>
          {x.title}
        </button>
      </h4>
      {!open && (
        <p className={s.cardCompact}>
          {excerpt} {t.where}
        </p>
      )}
      {open && (
        <>
          <p className={s.cardPrinciple}>{t.principle}</p>
          <dl className={s.cardGrid}>
            <dt>{U.lblWhere}</dt>
            <dd>
              {excerpt} <span className={s.where}>{t.where}</span>
            </dd>
            <dt>{U.lblWhy}</dt>
            <dd className={s.why}>{x.why}</dd>
            <dt>{U.lblSug}</dt>
            <dd>{x.suggestion}</dd>
          </dl>
        </>
      )}
    </article>
  );
}

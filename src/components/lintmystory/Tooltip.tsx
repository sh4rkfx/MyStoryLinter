"use client";
/* ⓘ tooltip: a real button; opens on hover, focus and tap; closes with Escape; stays open while hovered (WCAG 1.4.13). */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { InfoIcon } from "./Icons";
import s from "./LintMyStory.module.css";

interface Props {
  /** Accessible name of the button – the full help text, so screen readers get the content. */
  label: string;
  /** Visible content; defaults to the label. */
  children?: ReactNode;
  /** Align the box to the right edge of the button. */
  alignRight?: boolean;
}

export function Tooltip({ label, children, alignRight }: Props) {
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  const open = !dismissed && (hover || focus || pinned);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setDismissed(true); setPinned(false); }
    };
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) { setPinned(false); setHover(false); }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDown); };
  }, [open]);

  return (
    <span
      ref={ref}
      className={s.tip}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => { setHover(false); setDismissed(false); }}
    >
      <button
        type="button"
        className={s.tipBtn}
        aria-label={label}
        onFocus={() => setFocus(true)}
        onBlur={() => { setFocus(false); setPinned(false); setDismissed(false); }}
        onClick={(e) => { e.stopPropagation(); setDismissed(false); setPinned((p) => !p); }}
      >
        <InfoIcon />
      </button>
      <span role="tooltip" aria-hidden="true" className={`${s.tipBox} ${alignRight ? s.tipBoxRight : ""}`} hidden={!open}>
        {children ?? label}
      </span>
    </span>
  );
}

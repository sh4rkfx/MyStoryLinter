"use client";
/* Text fields with a marking overlay. Overlay and textarea share font, line height, padding and wrapping,
   so the underlines sit exactly under the text; the overlay defines the height, the textarea grows with it. */
import { forwardRef, type ClipboardEvent, type KeyboardEvent } from "react";
import { critLines, segs, type Mark, type Seg } from "./marks";
import s from "./LintMyStory.module.css";

function Segs({ list }: { list: Seg[] }) {
  return (
    <>
      {list.map((x, i) => (x.mark ? <span key={i} className={s["mark_" + x.mark]} data-mark={x.mark}>{x.text}</span> : x.text))}
    </>
  );
}

interface EditorProps {
  id: string;
  value: string;
  marks: Mark[];
  placeholder: string;
  onChange: (v: string) => void;
  onKeyDown: (e: KeyboardEvent<HTMLTextAreaElement>) => void;
  onPaste?: (e: ClipboardEvent<HTMLTextAreaElement>) => void;
}

export const StoryEditor = forwardRef<HTMLTextAreaElement, EditorProps>(function StoryEditor(p, ref) {
  return (
    <div className={s.editor}>
      <div aria-hidden="true" className={`${s.overlay} ${s.storyText}`} data-testid="story-overlay">
        <Segs list={segs(p.value, p.marks)} />
      </div>
      <textarea
        ref={ref}
        id={p.id}
        className={`${s.ta} ${s.storyText}`}
        value={p.value}
        placeholder={p.placeholder}
        spellCheck
        onChange={(e) => p.onChange(e.target.value)}
        onKeyDown={p.onKeyDown}
        onPaste={p.onPaste}
      />
    </div>
  );
});

export const CritEditor = forwardRef<HTMLTextAreaElement, EditorProps>(function CritEditor(p, ref) {
  return (
    <div className={s.editor}>
      <div aria-hidden="true" className={`${s.overlay} ${s.critText}`} data-testid="crit-overlay">
        {critLines(p.value, p.marks).map((ln, i) => (
          <div key={i} className={`${s.critLine} ${ln.zebra ? s.zebra : ""} ${ln.rule ? s.ruled : ""}`}>
            <span className={s.critNum}>{ln.num}</span>
            <Segs list={ln.segs} />
          </div>
        ))}
      </div>
      <textarea
        ref={ref}
        id={p.id}
        className={`${s.ta} ${s.critText}`}
        value={p.value}
        placeholder={p.placeholder}
        spellCheck
        onChange={(e) => p.onChange(e.target.value)}
        onKeyDown={p.onKeyDown}
      />
    </div>
  );
});

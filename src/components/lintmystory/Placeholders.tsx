import { phSegs } from "./marks";
import s from "./LintMyStory.module.css";

/** Text with [placeholders] in mono on a light background. */
export function Placeholders({ text }: { text: string }) {
  return (
    <>
      {phSegs(text).map((p, i) => (p.ph ? <span key={i} className={s.ph}>{p.text}</span> : p.text))}
    </>
  );
}

import { COPY } from "../constants";

export function BioFooter() {
  return (
    <footer>
      <p className="text-[15px] leading-[1.75] text-muted-foreground">
        {COPY.hintCaret.before}
        <span aria-hidden className="mx-[0.32em] inline-block h-[1.05em] w-0.5 rounded-[1px] bg-current align-[-0.2em]" />
        <span className="sr-only">{COPY.hintCaret.glyph}</span> {COPY.hintCaret.after}
      </p>
    </footer>
  );
}

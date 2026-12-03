import { COPY } from "../constants";

export function BioFooter() {
  return (
    <footer>
      <p className="text-[15px] leading-[1.75] text-muted-foreground">{COPY.hint}</p>
    </footer>
  );
}

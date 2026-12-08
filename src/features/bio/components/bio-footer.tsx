import type { BioFrameCopy } from "../constants";

export function BioFooter({ hints }: { hints: BioFrameCopy["hints"] }) {
  return (
    <footer className="pt-5">
      <p className="text-sm leading-[1.8] text-muted-foreground">
        {hints.map(({ lead, rest }) => (
          <span key={lead} className="block">
            <b className="font-medium text-foreground">{lead}</b>
            {rest}
          </span>
        ))}
      </p>
    </footer>
  );
}

import { COPY } from "../constants";

export function BioFooter() {
  return (
    <footer className="pt-5">
      <p className="text-sm leading-[1.8] text-muted-foreground">
        {COPY.hints.map(({ lead, rest }) => (
          <span key={lead} className="block">
            <b className="font-medium text-foreground">{lead}</b>
            {rest}
          </span>
        ))}
      </p>
    </footer>
  );
}

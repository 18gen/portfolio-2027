import { rootMetadata } from "@/features/site/metadata";
import { RootDocument } from "@/features/site/root-document";

export { viewport } from "@/features/site/metadata";

export const metadata = rootMetadata("ja");

export default function JapaneseLayout({ children }: { children: React.ReactNode }) {
  return <RootDocument locale="ja">{children}</RootDocument>;
}

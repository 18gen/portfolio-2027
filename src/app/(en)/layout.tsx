import { rootMetadata } from "@/features/site/metadata";
import { RootDocument } from "@/features/site/root-document";

export { viewport } from "@/features/site/metadata";

export const metadata = rootMetadata("en");

export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return <RootDocument locale="en">{children}</RootDocument>;
}

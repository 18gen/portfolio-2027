import { pageMetadata } from "@/features/site/metadata";
import { HomePage } from "@/features/site/home-page";

export const metadata = pageMetadata("en", "/");

export default function Home() {
  return <HomePage locale="en" />;
}

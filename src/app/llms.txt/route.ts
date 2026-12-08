import { buildLlmsTxt } from "@/features/ai/llms-txt";

// Built once at build time, like the pages.
export const dynamic = "force-static";

export function GET() {
  return new Response(buildLlmsTxt(), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}

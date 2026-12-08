import { describe, expect, it } from "vitest";

import { PROFILE } from "@/features/profile/profile";
import { ARTICLES, WORK } from "@/features/sections/content";

import { buildLlmsTxt } from "./llms-txt";

describe("buildLlmsTxt", () => {
  const text = buildLlmsTxt();

  it("opens with the name and the summary", () => {
    expect(text.startsWith(`# ${PROFILE.name.en}\n\n> ${PROFILE.summary.en}\n`)).toBe(true);
  });

  it("gives the Japanese name and its reading", () => {
    expect(text).toContain("市橋源 (いちはし げん)");
  });

  it("leaves drafts and their placeholders out", () => {
    expect(text).not.toMatch(/\[(Role|Organization|Project|Article title|Year|20XX)/);
  });

  it("lists every project and article with its link", () => {
    for (const entry of WORK) expect(text).toContain(entry.href ? `[${entry.title.en}](${entry.href})` : `- ${entry.title.en} (`);
    for (const entry of ARTICLES) expect(text).toContain(`[${entry.title}](${entry.href})`);
  });

  it("links pages with absolute URLs", () => {
    const links = [...text.matchAll(/\]\(([^)]+)\)/g)].map((match) => match[1]);
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) expect(() => new URL(link)).not.toThrow();
  });
});

import { describe, expect, it } from "vitest";

import { ARTICLES } from "./content";

describe("ARTICLES", () => {
  it("lists the articles newest first", () => {
    // ISO dates sort as text; an article without a date can sit anywhere.
    const dates = ARTICLES.flatMap((entry) => (entry.date ? [entry.date] : []));
    expect(dates).toEqual([...dates].sort().reverse());
  });
});

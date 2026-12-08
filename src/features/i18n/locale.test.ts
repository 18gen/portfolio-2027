import { describe, expect, it } from "vitest";

import { localePath } from "./locale";

describe("localePath", () => {
  it("leaves English paths as they are", () => {
    expect(localePath("en")).toBe("/");
    expect(localePath("en", "/ai")).toBe("/ai");
  });

  it("puts Japanese pages under /ja", () => {
    expect(localePath("ja")).toBe("/ja");
    expect(localePath("ja", "/ai")).toBe("/ja/ai");
  });
});

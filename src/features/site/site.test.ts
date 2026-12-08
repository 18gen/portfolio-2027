import { describe, expect, it } from "vitest";

import { resolveSiteUrl } from "./site";

describe("resolveSiteUrl", () => {
  it("prefers SITE_URL and keeps only its origin", () => {
    expect(resolveSiteUrl({ SITE_URL: "https://example.com/some/path/", VERCEL_PROJECT_PRODUCTION_URL: "x.vercel.app" })).toBe(
      "https://example.com",
    );
  });

  it("falls back to the Vercel production domain", () => {
    expect(resolveSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: "portfolio.vercel.app" })).toBe("https://portfolio.vercel.app");
  });

  it("skips values that are not http(s) URLs", () => {
    expect(resolveSiteUrl({ SITE_URL: "example.com", VERCEL_PROJECT_PRODUCTION_URL: "portfolio.vercel.app" })).toBe(
      "https://portfolio.vercel.app",
    );
    expect(resolveSiteUrl({ SITE_URL: "ftp://example.com" })).toBe("http://localhost:3000");
  });

  it("uses localhost when nothing is set", () => {
    expect(resolveSiteUrl({})).toBe("http://localhost:3000");
  });
});

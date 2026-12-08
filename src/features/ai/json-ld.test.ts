import { describe, expect, it } from "vitest";

import { PROFILE } from "@/features/profile/profile";

import { profileJsonLd } from "./json-ld";

describe("profileJsonLd", () => {
  it("describes the same person in both languages", () => {
    const en = profileJsonLd("en");
    const ja = profileJsonLd("ja");
    expect(en.mainEntity["@id"]).toBe(ja.mainEntity["@id"]);
    expect(en.mainEntity.name).toBe("Gen Ichihashi");
    expect(en.mainEntity.alternateName).toEqual(["市橋 源", "いちはし げん"]);
    expect(ja.mainEntity.name).toBe("市橋 源");
    expect(ja.mainEntity.alternateName).toEqual(["Gen Ichihashi", "いちはし げん"]);
    expect(ja.inLanguage).toBe("ja");
  });

  it("uses absolute URLs", () => {
    const data = profileJsonLd("ja", "/ai");
    for (const url of [data.url, data.mainEntity.url, data.mainEntity["@id"], data.mainEntity.image]) {
      expect(() => new URL(String(url))).not.toThrow();
    }
    expect(new URL(data.url).pathname).toBe("/ja/ai");
  });

  it("links every social profile", () => {
    expect(profileJsonLd("en").mainEntity.sameAs).toEqual(PROFILE.links.map((link) => link.href));
  });
});

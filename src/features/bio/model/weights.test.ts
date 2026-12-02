import { describe, expect, it } from "vitest";

import { isDefaultWeight, WEIGHT_GRADIENT_STOPS, weightColor } from "./weights";

describe("weightColor", () => {
  it("runs gray → white → red", () => {
    expect(weightColor(0)).toBe("rgb(128 128 132)");
    expect(weightColor(0.5)).toBe("rgb(255 255 255)");
    expect(weightColor(1)).toBe("rgb(236 84 72)");
  });

  it("clamps out-of-range weights", () => {
    expect(weightColor(-1)).toBe(weightColor(0));
    expect(weightColor(2)).toBe(weightColor(1));
  });
});

describe("WEIGHT_GRADIENT_STOPS", () => {
  it("uses the same colours as weightColor", () => {
    expect(WEIGHT_GRADIENT_STOPS.startsWith(`${weightColor(0)} 0%`)).toBe(true);
    expect(WEIGHT_GRADIENT_STOPS.endsWith(`${weightColor(1)} 100%`)).toBe(true);
  });
});

describe("isDefaultWeight", () => {
  it("treats tiny drags as unchanged", () => {
    expect(isDefaultWeight(0.502)).toBe(true);
    expect(isDefaultWeight(0.51)).toBe(false);
  });
});

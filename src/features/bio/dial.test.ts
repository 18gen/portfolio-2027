import { describe, expect, it } from "vitest";

import { DIAL } from "./constants";
import { aimDial, dialShapes, openDial } from "./dial";

const dial = openDial({ x: 400, y: 200 }, 900);

describe("openDial", () => {
  it("opens upward when there is no room below ⊕", () => {
    expect(dial.flip).toBe(false);
    expect(openDial({ x: 400, y: 850 }, 900).flip).toBe(true);
  });
});

describe("aimDial", () => {
  it("picks the slice under the pointer: concise on the left, personal below, future on the right", () => {
    expect(aimDial(dial, { x: 250, y: 220 }).pole).toBe("concise");
    expect(aimDial(dial, { x: 400, y: 300 }).pole).toBe("personal");
    expect(aimDial(dial, { x: 550, y: 220 }).pole).toBe("future");
  });

  it("sets nothing near the centre or above it", () => {
    expect(aimDial(dial, { x: 405, y: 205 }).pole).toBeNull();
    expect(aimDial(dial, { x: 400, y: 120 }).pole).toBeNull();
  });

  it("grows the strength toward the rim, up to 1", () => {
    expect(aimDial(dial, { x: 400, y: 200 + DIAL.ry }).strength).toBeCloseTo(1);
    expect(aimDial(dial, { x: 400, y: 200 + DIAL.ry * 0.62 }).strength).toBeCloseTo(0.5);
    expect(aimDial(dial, { x: 400, y: 200 + DIAL.ry * 3 }).strength).toBe(1);
  });

  it("mirrors when the dial opens upward", () => {
    const up = openDial({ x: 400, y: 850 }, 900);
    expect(aimDial(up, { x: 400, y: 850 - DIAL.ry }).pole).toBe("personal");
  });
});

describe("dialShapes", () => {
  it("fills only set tendencies and shows their values", () => {
    const shapes = dialShapes({ ...dial, pole: "future", strength: 0.4 }, { concise: 0, personal: 0.5, future: 0.4 });
    expect(shapes.slices.map((slice) => [slice.pole, slice.fill !== null, slice.on])).toEqual([
      ["concise", false, false],
      ["personal", true, false],
      ["future", true, true],
    ]);
    expect(shapes.labels.map((label) => label.percent)).toEqual([null, "50%", "40%"]);
  });
});

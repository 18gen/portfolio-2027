import { describe, expect, it } from "vitest";

import { PHONE_ZOOM_SCRIPT, phoneViewport } from "./phone-zoom";

describe("phoneViewport", () => {
  it("lays a phone out 3% narrower, so it is shown 3% larger", () => {
    expect(phoneViewport(390)).toBe("width=379");
    expect(phoneViewport(375)).toBe("width=364");
    expect(phoneViewport(440)).toBe("width=427");
    expect(phoneViewport(639)).toBe("width=620");
  });

  it("leaves anything from 640px as it is", () => {
    expect(phoneViewport(640)).toBe("width=device-width, initial-scale=1");
    expect(phoneViewport(844)).toBe("width=device-width, initial-scale=1");
  });
});

interface FakeMeta {
  nodeName: string;
  name?: string;
  content?: string;
  getAttribute: (attribute: "name") => string | undefined;
}

type MutationCallback = (records: { type: string; target?: FakeMeta; addedNodes: FakeMeta[] }[]) => void;

const meta = (fields: Partial<FakeMeta> = {}): FakeMeta => {
  const node: FakeMeta = { nodeName: "META", getAttribute: () => node.name, ...fields };
  return node;
};

/** Runs the inline script against a stand-in page: its head, as a list, and what was watching it. */
function runScript({ width, height, upright }: { width: number; height: number; upright: boolean }) {
  const head: FakeMeta[] = [];
  let onMutation: MutationCallback = () => {};
  const fakeWindow = { matchMedia: () => ({ matches: upright }), addEventListener: () => {} };
  const fakeDocument = {
    createElement: () => meta(),
    head: {
      // As in the DOM, a node already in the head moves to the end.
      appendChild: (node: FakeMeta) => {
        const at = head.indexOf(node);
        if (at >= 0) head.splice(at, 1);
        head.push(node);
      },
    },
  };
  class FakeObserver {
    constructor(callback: MutationCallback) {
      onMutation = callback;
    }
    observe() {}
  }
  new Function("window", "document", "screen", "MutationObserver", PHONE_ZOOM_SCRIPT)(fakeWindow, fakeDocument, { width, height }, FakeObserver);
  return { head, mutate: (records: Parameters<MutationCallback>[0]) => onMutation(records) };
}

describe("PHONE_ZOOM_SCRIPT", () => {
  it("adds a viewport tag that follows phoneViewport for the width across", () => {
    const { head } = runScript({ width: 390, height: 844, upright: true });
    expect(head).toHaveLength(1);
    expect(head[0]).toMatchObject({ name: "viewport", content: phoneViewport(390) });
  });

  it("uses the long side when the phone is turned, as iOS keeps screen.width upright", () => {
    expect(runScript({ width: 390, height: 844, upright: false }).head[0].content).toBe(phoneViewport(844));
  });

  it("goes back to the end when Next adds or changes its own viewport tag", () => {
    const { head, mutate } = runScript({ width: 390, height: 844, upright: true });
    const ours = head[0];
    const nexts = meta({ name: "viewport", content: "width=device-width, initial-scale=1" });
    head.push(nexts);
    mutate([{ type: "childList", addedNodes: [nexts] }]);
    expect(head).toEqual([nexts, ours]);

    head.splice(0, 2, ours, nexts);
    mutate([{ type: "attributes", target: nexts, addedNodes: [] }]);
    expect(head.at(-1)).toBe(ours);
  });

  it("lets other tags be, and does not chase its own move", () => {
    const { head, mutate } = runScript({ width: 390, height: 844, upright: true });
    const ours = head[0];
    const other = meta({ name: "theme-color" });
    head.push(other);
    mutate([{ type: "childList", addedNodes: [other] }]);
    mutate([{ type: "childList", addedNodes: [ours] }]);
    expect(head).toEqual([ours, other]);
  });
});

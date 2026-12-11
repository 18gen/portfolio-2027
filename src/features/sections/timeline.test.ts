import { describe, expect, it } from "vitest";

import { EXPERIENCE } from "./content";
import { monthIndex } from "./months";
import { branchColor, buildTimeline, CUT_SPACE, MONTH_SPACE, type TimelineInput } from "./timeline";

const input: TimelineInput = { jobs: EXPERIENCE.jobs, schools: EXPERIENCE.schools, born: EXPERIENCE.born.year };
const { rows, lanes, width } = buildTimeline(input);
const keys = rows.map((row) => row.key);
const row = (key: string) => {
  const found = rows.find((r) => r.key === key);
  if (!found) throw new Error(`No row ${key}`);
  return found;
};

describe("buildTimeline with the real experience", () => {
  it("lists the rows newest first, from the school ahead down to birth", () => {
    expect(keys).toEqual([
      "school-hamamatsu",
      "school-waterloo",
      "job-woven",
      "start-woven",
      "job-mics",
      "job-geesehacks",
      "start-mics",
      "start-geesehacks",
      "job-kagayaki",
      "start-kagayaki",
      "school-seaquam",
      "school-honjo",
      "birth",
    ]);
  });

  it("puts a job that begins in the month another ends above that end", () => {
    expect(row("start-woven").month).toBe(row("job-mics").month);
    expect(keys.indexOf("start-woven")).toBeLessThan(keys.indexOf("job-mics"));
  });

  it("gives each job the first lane free beside main", () => {
    expect(lanes).toEqual({ woven: 1, mics: 1, geesehacks: 2, kagayaki: 1 });
    expect(width).toBe(2);
  });

  it("colours each job by its lane: GeeseHacks yellow, the rest orange", () => {
    const colors = Object.fromEntries(Object.entries(lanes).map(([job, lane]) => [job, branchColor(lane)]));
    expect(colors).toEqual({ woven: "orange", mics: "orange", geesehacks: "yellow", kagayaki: "orange" });
  });

  it("runs each job's line through the rows between its end and its start", () => {
    expect(row("job-geesehacks").through).toEqual(["mics"]);
    expect(row("start-mics").through).toEqual(["geesehacks"]);
    expect(row("job-woven").through).toEqual([]);
    expect(row("school-seaquam").through).toEqual([]);
  });

  it("cuts a line only where a curve crosses it: GeeseHacks' end over Medical Informatics", () => {
    const crossed = rows.filter((r) => r.crossings.length > 0);
    expect(crossed.map((r) => [r.key, r.crossings])).toEqual([["job-geesehacks", [1]]]);
  });

  it("dots main only from Waterloo up to Hamamatsu: the graduation is settled, the start is not", () => {
    expect(rows.map((r) => [r.above, r.below])).toEqual([
      [undefined, "dotted"],
      ["dotted", "solid"],
      ...rows.slice(2, -1).map(() => ["solid", "solid"]),
      ["solid", undefined],
    ]);
  });

  it("spaces rows by the months between them and cuts the long gap back to birth", () => {
    expect(row("job-woven").space).toBe(2 * MONTH_SPACE);
    expect(row("start-woven").space).toBe(0);
    expect(row("school-seaquam").space).toBe(39 * MONTH_SPACE);
    expect(row("school-honjo")).toMatchObject({ space: CUT_SPACE, cut: true });
    expect(rows.filter((r) => r.cut).map((r) => r.key)).toEqual(["school-honjo"]);
    expect(row("birth").space).toBe(0);
  });
});

describe("buildTimeline rules", () => {
  it("puts the start of a one-month job below its end", () => {
    const one = buildTimeline({ jobs: [{ id: "a", start: "2020-05", end: "2020-05" }], schools: [], born: 2000 });
    expect(one.rows.map((r) => r.key)).toEqual(["job-a", "start-a", "birth"]);
  });

  it("frees a lane where a job began, for the next older job", () => {
    const two = buildTimeline({
      jobs: [
        { id: "new", start: "2021-01", end: "2021-06" },
        { id: "old", start: "2019-01", end: "2020-06" },
      ],
      schools: [],
      born: 2000,
    });
    expect(two.lanes).toEqual({ new: 1, old: 1 });
  });

  it("rejects a job that ends before it starts, a repeated id and a month it cannot read", () => {
    expect(() => buildTimeline({ jobs: [{ id: "a", start: "2021-02", end: "2021-01" }], schools: [], born: 2000 })).toThrow(/ends before/);
    expect(() =>
      buildTimeline({
        jobs: [
          { id: "a", start: "2021-01", end: "2021-02" },
          { id: "a", start: "2020-01", end: "2020-02" },
        ],
        schools: [],
        born: 2000,
      }),
    ).toThrow(/Two jobs/);
    expect(() => monthIndex("2021-13")).toThrow();
    expect(() => monthIndex("2021-6" as "2021-06")).toThrow();
  });

  it("goes orange, yellow, red outwards from main, then round again", () => {
    expect([1, 2, 3, 4].map(branchColor)).toEqual(["orange", "yellow", "red", "orange"]);
    expect(() => branchColor(0)).toThrow(/not beside main/);
  });
});

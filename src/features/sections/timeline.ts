import { monthIndex, type Month } from "./months";

/**
 * The Experience timeline as a branch graph on a time scale. main runs down the left through the
 * schools. Each job is a branch: it leaves main in the month the job began and joins it again in the
 * month it ended, where its name is. Months between two rows become space between them.
 *
 * This works out the shape only (the order of the rows, the lanes, where lines cross, the spaces),
 * so that it can be tested without a page.
 */

/** Pixels of space for each month between two rows. */
export const MONTH_SPACE = 4;
/** Gaps longer than this many months are cut short and marked. */
export const LONG_GAP = 48;
/** The space a cut gap gets, in pixels. */
export const CUT_SPACE = 40;

export type LineStyle = "solid" | "dotted";
export type SchoolStatus = "graduated" | "graduating" | "starting";

/** The colours of the lanes beside main, from the nearest out; main itself is blue. */
export const BRANCH_COLORS = ["orange", "yellow", "red"] as const;
export type BranchColor = (typeof BRANCH_COLORS)[number];

/** A job takes its lane's colour, as on a git graph: the first lane orange, the second yellow, the third red, then round again. */
export function branchColor(lane: number): BranchColor {
  if (!Number.isInteger(lane) || lane < 1) throw new Error(`Lane ${lane} is not beside main`);
  return BRANCH_COLORS[(lane - 1) % BRANCH_COLORS.length];
}

export interface TimelineInput {
  jobs: readonly { id: string; start: Month; end: Month }[];
  schools: readonly { id: string; at: Month; status: SchoolStatus }[];
  /** The year of birth, the timeline's last row. */
  born: number;
}

interface RowBase {
  key: string;
  /** Months counted from year 0. */
  month: number;
  /** main above the row's point and below it. Absent at the top and the bottom of the line. */
  above?: LineStyle;
  below?: LineStyle;
  /** Jobs whose line runs straight down through the row. */
  through: readonly string[];
  /** Lanes whose line the row's curve passes over; each is cut where it is crossed. */
  crossings: readonly number[];
  /** Space after the row, in pixels: MONTH_SPACE for each month until the next row. */
  space: number;
  /** The space stands for more than LONG_GAP months and was cut short. */
  cut: boolean;
}

export type TimelineRow =
  /** Where a job ended: its point on main and its name. */
  | (RowBase & { kind: "job"; job: string })
  /** Where a job began: only a point and a date. */
  | (RowBase & { kind: "start"; job: string })
  | (RowBase & { kind: "school"; school: string; planned: boolean })
  | (RowBase & { kind: "birth" });

export interface Timeline {
  /** Newest first. */
  rows: TimelineRow[];
  /** Each job's lane: 1 is the first beside main. */
  lanes: Readonly<Record<string, number>>;
  /** How many lanes are used beside main. */
  width: number;
}

type Event =
  | { kind: "job" | "start"; job: string; month: number; rank: number }
  | { kind: "school"; school: string; planned: boolean; starting: boolean; month: number; rank: number }
  | { kind: "birth"; month: number; rank: number };

export function buildTimeline({ jobs, schools, born }: TimelineInput): Timeline {
  // Within one month: a school that starts, then other schools, then a job that begins, then a job that
  // ends. So a job that begins the month another ends sits above that end, and the two stay apart.
  const events: Event[] = [];
  for (const school of schools) {
    events.push({
      kind: "school",
      school: school.id,
      planned: school.status !== "graduated",
      starting: school.status === "starting",
      month: monthIndex(school.at),
      rank: school.status === "starting" ? 6 : 5,
    });
  }
  const seen = new Set<string>();
  for (const job of jobs) {
    if (seen.has(job.id)) throw new Error(`Two jobs are called "${job.id}"`);
    seen.add(job.id);
    const first = monthIndex(job.start);
    const last = monthIndex(job.end);
    if (first > last) throw new Error(`The job "${job.id}" ends before it starts`);
    events.push({ kind: "job", job: job.id, month: last, rank: 3 });
    // A job of one month begins below its own end.
    events.push({ kind: "start", job: job.id, month: first, rank: first === last ? 1 : 4 });
  }
  events.push({ kind: "birth", month: born * 12, rank: 0 });
  events.sort((a, b) => b.month - a.month || b.rank - a.rank);

  // Lanes are handed out from the top, as in a git graph: the first one free beside main.
  const lanes: Record<string, number> = {};
  const busy: boolean[] = [true];
  for (const event of events) {
    if (event.kind === "job") {
      let lane = 1;
      while (busy[lane]) lane++;
      busy[lane] = true;
      lanes[event.job] = lane;
    } else if (event.kind === "start") {
      busy[lanes[event.job]] = false;
    }
  }

  const endRow = new Map<string, number>();
  const startRow = new Map<string, number>();
  events.forEach((event, index) => {
    if (event.kind === "job") endRow.set(event.job, index);
    if (event.kind === "start") startRow.set(event.job, index);
  });
  const ids = jobs.map((job) => job.id);
  const runsThrough = (job: string, index: number) => endRow.get(job)! < index && index < startRow.get(job)!;
  // Dotted only on the way to a school not yet begun. A school still being finished has its graduation
  // settled, so the line up to it is solid, though its point stays open until the day.
  const mainStyle = (event: Event): LineStyle => (event.kind === "school" && event.starting ? "dotted" : "solid");

  const rows = events.map((event, index): TimelineRow => {
    const next = events[index + 1];
    const months = next ? event.month - next.month : 0;
    const cut = months > LONG_GAP;
    const own = event.kind === "job" || event.kind === "start" ? event.job : undefined;
    const base: RowBase = {
      key: event.kind === "school" ? `school-${event.school}` : own ? `${event.kind}-${own}` : "birth",
      month: event.month,
      above: index > 0 ? mainStyle(events[index - 1]) : undefined,
      below: next ? mainStyle(event) : undefined,
      through: ids.filter((job) => runsThrough(job, index)),
      // A job's curve runs from main out to its lane, over the lines of any nearer lanes it meets.
      crossings: own ? ids.filter((job) => lanes[job] < lanes[own] && runsThrough(job, index)).map((job) => lanes[job]) : [],
      space: cut ? CUT_SPACE : months * MONTH_SPACE,
      cut,
    };
    switch (event.kind) {
      case "job":
      case "start":
        return { ...base, kind: event.kind, job: event.job };
      case "school":
        return { ...base, kind: "school", school: event.school, planned: event.planned };
      case "birth":
        return { ...base, kind: "birth" };
    }
  });

  return { rows, lanes, width: Math.max(0, ...Object.values(lanes)) };
}

import { COPY, FLASH, GESTURE, MODEL, TIMING } from "./constants";
import { aimDial, type Dial } from "./dial";
import { lengthAt, wordAt, type Box, type Point } from "./geometry";
import { createBioReducer, createInitialState, ghostCount, projectAhead, type BioAction } from "./model/reducer";
import { isContentWord } from "./model/text";
import type { BioState, Generator, PoleId, Word } from "./model/types";

/** The text as laid out, relative to the canvas's top-left corner. */
export interface Layout {
  /** Cores of the written words, then of the words that would follow, in reading order. */
  boxes: readonly Box[];
  lineHeight: number;
  /** Where ⊕ rests: just after the last written word. */
  end: Point;
  text: Box;
  width: number;
  height: number;
}

export interface Run {
  /** Text length when writing began. */
  start: number;
  /** When each word since then arrived. */
  times: readonly number[];
}

/** Pressing below the end of the text writes toward the cursor. */
export interface Press {
  /** At least this many words, so every click adds one; quick clicks stack. */
  min: number;
  /** Where the pointer is held, in client coordinates; null once released. */
  point: Point | null;
}

/** Over the text, a line from ⊕ follows the cursor, to the word under it if there is one. */
export interface Aim {
  index: number | null;
  /** Canvas coordinates. */
  point: Point;
}

export interface View {
  /** When this view was made; anything time-based is drawn against it, so rendering stays pure. */
  now: number;
  /** The pointer over the canvas, in client coordinates. */
  pointer: Point | null;
  overWord: boolean;
  aim: Aim | null;
  /** The word just clicked; it is not aimed at again until the cursor leaves it. */
  quiet: number | null;
  /** The word focused from the keyboard; it is aimed at like the word under the cursor. */
  focused: number | null;
  /** How strongly the dotted line from ⊕ to the cursor shows (0–1); null when it does not. */
  tether: number | null;
  /** Where ⊕ is held or was dropped; null means it rests at the end of the text. */
  knobAt: Point | null;
  knobHover: boolean;
  knobFocus: boolean;
  dragging: boolean;
  /** How far holding ⊕ has got toward opening the dial (0–1). */
  hold: number;
  dial: Dial | null;
  /** Text length when the current rewind began. */
  rewindFrom: number | null;
  /** The text is still filling toward a dropped ⊕. */
  knobPending: boolean;
  press: Press | null;
  writing: boolean;
  run: Run | null;
  readoutUntil: number;
  blockedUntil: number;
  countUntil: number;
  /** A short note beside ⊕, such as what a double-click did. */
  note: { text: string; until: number } | null;
  /** Words just picked at random, and when each was picked. */
  flashes: ReadonlyMap<string, number>;
}

export interface Snapshot {
  state: BioState;
  /** What would be written next, with the current picks and tendencies. */
  ahead: readonly Word[];
  /** How many of `ahead` are erased words that would come back unchanged. */
  ghosts: number;
  /** Words the writer generated rather than restored; they are typed in letter by letter. */
  typed: ReadonlySet<string>;
  view: View;
  layout: Layout | null;
  /** The canvas's top-left corner in client coordinates. */
  origin: Point;
}

export const INITIAL_VIEW: View = {
  now: 0,
  pointer: null,
  overWord: false,
  aim: null,
  quiet: null,
  focused: null,
  tether: null,
  knobAt: null,
  knobHover: false,
  knobFocus: false,
  dragging: false,
  hold: 0,
  dial: null,
  rewindFrom: null,
  knobPending: false,
  press: null,
  writing: false,
  run: null,
  readoutUntil: 0,
  blockedUntil: 0,
  countUntil: 0,
  note: null,
  flashes: new Map(),
};

/**
 * Everything the biography shows, kept outside React so the writer and the gestures can read and
 * change it synchronously; components subscribe with `useSyncExternalStore`.
 */
export class BioSession {
  private readonly reduce: (state: BioState, action: BioAction) => BioState;
  private readonly listeners = new Set<() => void>();
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();
  private snapshot: Snapshot;
  private frame = 0;
  private flashFrame = 0;
  private waitingSince = 0;
  private nextAt = 0;

  constructor(private readonly generator: Generator) {
    this.reduce = createBioReducer(generator);
    this.snapshot = {
      ...this.derive(createInitialState(), new Set()),
      view: INITIAL_VIEW,
      layout: null,
      origin: { x: 0, y: 0 },
    };
  }

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  readonly getSnapshot = () => this.snapshot;

  get state() {
    return this.snapshot.state;
  }

  get view() {
    return this.snapshot.view;
  }

  dispose() {
    this.stopWriting();
    cancelAnimationFrame(this.flashFrame);
    this.flashFrame = 0;
    this.timers.forEach(clearTimeout);
    this.timers.clear();
  }

  /* ---------- Updates ---------- */

  private derive(state: BioState, typed: ReadonlySet<string>, fresh?: string) {
    const alive = new Set(state.words.map((word) => word.id));
    const nextTyped = new Set([...typed].filter((id) => alive.has(id)));
    if (fresh) nextTyped.add(fresh);
    return { state, ahead: projectAhead(state, this.generator), ghosts: ghostCount(state), typed: nextTyped };
  }

  private commit(patch: Partial<Omit<Snapshot, "view">>, view: Partial<View> = {}) {
    this.snapshot = { ...this.snapshot, ...patch, view: { ...this.snapshot.view, ...view, now: performance.now() } };
    this.listeners.forEach((listener) => listener());
  }

  private setView(view: Partial<View>) {
    this.commit({}, view);
  }

  dispatch(action: BioAction, view?: Partial<View>) {
    const state = this.reduce(this.state, action);
    if (state !== this.state) this.commit(this.derive(state, this.snapshot.typed), view);
    else if (view) this.setView(view);
  }

  private after(ms: number, run: () => void) {
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      run();
    }, ms);
    this.timers.add(timer);
  }

  /** Redraws once `ms` from now, so whatever was shown until then disappears. */
  private later(ms: number) {
    this.after(ms + 20, () => this.setView({}));
  }

  setLayout(layout: Layout, origin: Point) {
    this.commit({ layout, origin });
  }

  setOrigin(origin: Point) {
    const current = this.snapshot.origin;
    if (current.x !== origin.x || current.y !== origin.y) this.commit({ origin });
  }

  toCanvas(client: Point): Point {
    return { x: client.x - this.snapshot.origin.x, y: client.y - this.snapshot.origin.y };
  }

  reset() {
    this.stopWriting();
    this.dispatch({ type: "reset" }, { knobAt: null, knobPending: false, press: null, rewindFrom: null, run: null });
  }

  /* ---------- Writing: the text fills toward its goal one word at a time, at the model's pace ---------- */

  /**
   * How long the text should become: up to ⊕ while it is dragged or still filling after a drop, and
   * up to the cursor while it is pressed below the end (at least one word per press).
   */
  private goal(): number {
    const { state, view, layout } = this.snapshot;
    let goal = state.words.length;
    if (!layout) return goal;
    const reach = (point: Point) => lengthAt(layout.boxes, point, layout.lineHeight, "end");
    if (view.knobAt && (view.dragging || view.knobPending)) goal = Math.max(goal, reach(view.knobAt));
    if (view.press) {
      goal = Math.max(goal, view.press.min);
      if (view.press.point) goal = Math.max(goal, reach(this.toCanvas(view.press.point)));
    }
    return goal;
  }

  wake() {
    if (!this.frame) this.frame = requestAnimationFrame(this.tick);
  }

  stopWriting() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.waitingSince = 0;
    if (this.view.writing) this.setView({ writing: false });
  }

  private readonly tick = (now: number) => {
    this.frame = 0;
    const { state, ahead, ghosts, view, typed } = this.snapshot;
    const goal = this.goal();

    if (goal <= state.words.length || ahead.length === 0) {
      this.waitingSince = 0;
      const done: Partial<View> = { writing: false };
      if (goal > state.words.length) {
        done.blockedUntil = now + TIMING.blockedMs;
        this.later(TIMING.blockedMs);
      }
      if (view.writing) {
        done.readoutUntil = now + TIMING.readoutMs;
        this.later(TIMING.readoutMs);
      }
      if (!view.dragging) done.knobPending = false;
      // A press is over once its words have arrived; ⊕ stays where the text ended.
      if (view.press && !view.press.point) {
        done.press = null;
        done.knobAt = this.snapshot.layout?.end ?? null;
      }
      this.setView(done);
      return;
    }

    let run = view.writing && view.run ? view.run : { start: state.words.length, times: [] };
    if (!this.waitingSince) {
      this.waitingSince = now;
      this.nextAt = now + (ghosts > 0 ? 0 : MODEL.firstWordMs);
    }
    if (now < this.nextAt) {
      if (!view.writing) this.setView({ writing: true, run });
    } else {
      const next = this.reduce(state, { type: "changeLength", delta: 1 });
      const derived = this.derive(next, typed, ghosts > 0 ? undefined : next.words.at(-1)?.id);
      run = { ...run, times: [...run.times, now] };
      this.nextAt = now + (derived.ghosts > 0 ? MODEL.cachedMs : MODEL.wordMs * (0.6 + Math.random() * 0.8));
      this.commit(derived, { writing: true, run });
    }
    this.frame = requestAnimationFrame(this.tick);
  };

  /* ---------- The pointer, and picking: over the text, a line from ⊕ follows the cursor ---------- */

  /** `onControl`: the pointer is over ⊕ or a chip, which aim at nothing. */
  point(pointer: Point | null, overWord = false, onControl = false) {
    const { layout, view, state } = this.snapshot;
    if (!pointer || !layout) {
      this.setView({ pointer, overWord: false, aim: null, quiet: null, tether: null });
      return;
    }
    if (view.dragging || view.press || view.dial) {
      this.setView({ pointer, overWord, tether: null });
      return;
    }
    const at = this.toCanvas(pointer);
    const knob = view.knobAt ?? layout.end;
    const distance = Math.hypot(at.x - knob.x, at.y - knob.y);
    const ahead = lengthAt(layout.boxes, at, layout.lineHeight, "start") > state.words.length;
    // Close to ⊕ and below the text, a dotted line quietly points from the cursor back to ⊕.
    const { min, max } = GESTURE.tetherPx;
    const tether = ahead && !onControl && distance > min && distance < max ? 1 - distance / max : null;

    const margin = GESTURE.aimMarginPx;
    const overText = at.x > layout.text.left - margin && at.x < layout.text.right + margin && at.y > layout.text.top - margin;
    if (!overText || onControl || distance < GESTURE.quietPx || ahead) {
      this.setView({ pointer, overWord, aim: null, quiet: null, tether });
      return;
    }
    const index = wordAt(layout.boxes.slice(0, state.words.length), at);
    const quiet = index === view.quiet ? view.quiet : null;
    this.setView({ pointer, overWord, aim: { index, point: at }, quiet, tether });
  }

  /** Clicking the word under the cursor picks it, or drops it if it was picked. */
  pickAimed() {
    const index = this.view.aim?.index;
    if (index !== undefined && index !== null) this.toggleWord(index, { quiet: index });
  }

  toggleWord(index: number, view?: Partial<View>) {
    const word = this.state.words[index];
    if (word) this.dispatch({ type: "toggleLink", id: word.id }, view);
  }

  focusWord(focused: number | null) {
    if (focused !== this.view.focused) this.setView({ focused });
  }

  /* ---------- Pressing below the end: one word per click, more while held, never past the cursor ---------- */

  /** Whether a press here would write: the point is past the start of the next word. */
  writesAt(client: Point): boolean {
    const layout = this.snapshot.layout;
    if (!layout) return false;
    return lengthAt(layout.boxes, this.toCanvas(client), layout.lineHeight, "start") > this.state.words.length;
  }

  startPress(client: Point) {
    const min = Math.max(this.state.words.length, this.view.press?.min ?? 0) + 1;
    // While a press writes, ⊕ rides the end of the text.
    this.setView({ press: { min, point: client }, pointer: client, aim: null, tether: null, knobAt: null, knobPending: false });
    this.wake();
  }

  movePress(client: Point) {
    const press = this.view.press;
    if (!press) return;
    this.setView({ press: { ...press, point: client }, pointer: client });
    this.wake();
  }

  endPress() {
    const press = this.view.press;
    if (!press) return;
    this.setView({ press: { ...press, point: null } });
    this.wake();
  }

  /* ---------- ⊕: drag to write or rewind, drop to keep filling ---------- */

  setKnobHover(knobHover: boolean) {
    this.setView({ knobHover });
  }

  setKnobFocus(knobFocus: boolean) {
    this.setView({ knobFocus });
  }

  grabKnob() {
    this.setView({ dragging: true, hold: 0, aim: null, tether: null });
  }

  /** ⊕ follows the pointer. Behind the end it cuts at once; ahead of it, the text fills toward ⊕. */
  moveKnob(client: Point) {
    const layout = this.snapshot.layout;
    if (!layout) return;
    const knobAt = this.toCanvas(client);
    const cut = lengthAt(layout.boxes, knobAt, layout.lineHeight, "middle");
    if (cut < this.state.words.length) {
      this.stopWriting();
      this.dispatch({ type: "setLength", length: cut }, { knobAt, rewindFrom: this.view.rewindFrom ?? this.state.words.length });
    } else {
      this.setView({ knobAt });
      this.wake();
    }
  }

  /** ⊕ stays where it was dropped, and the text keeps filling until it reaches it. */
  dropKnob() {
    this.setView({ dragging: false, hold: 0, rewindFrom: null, knobPending: true, countUntil: performance.now() + TIMING.countMs });
    this.later(TIMING.countMs);
    if (this.goal() > this.state.words.length) this.wake();
    else this.setView({ knobPending: false });
  }

  /* ---------- Holding ⊕: the tendency dial ---------- */

  holdKnob(hold: number) {
    this.setView({ hold, aim: null });
  }

  openDial(dial: Dial) {
    this.setView({ dial, hold: 0, aim: null });
  }

  aimDial(pointer: Point) {
    const dial = this.view.dial;
    if (dial) this.setView({ dial: aimDial(dial, pointer), pointer });
  }

  /** Letting go sets the tendency under the pointer; it is pinned beside the line it was set at. */
  closeDial() {
    const dial = this.view.dial;
    this.setView({ dial: null, hold: 0 });
    if (dial?.pole) {
      this.dispatch({ type: "setTendency", pole: dial.pole, strength: dial.strength, at: this.state.words.length });
    }
  }

  removeTendency(pole: PoleId) {
    this.dispatch({ type: "removeTendency", pole });
  }

  /* ---------- Double-click ⊕: drop every pick, or pick a few words at random ---------- */

  private note(text: string) {
    this.setView({ note: { text, until: performance.now() + TIMING.noteMs } });
    this.later(TIMING.noteMs);
  }

  toggleAllPicks() {
    const { state } = this.snapshot;
    const written = new Set(state.words.map((word) => word.id));
    const picked = state.links.filter((id) => written.has(id)).length;
    if (picked) {
      this.dispatch({ type: "clearLinks" });
      this.note(COPY.droppedPicks(picked));
      return;
    }
    const pool = state.words.filter((word) => isContentWord(word.text));
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const chosen = pool.slice(0, 2 + Math.floor(Math.random() * 3));
    chosen.forEach((word, i) =>
      this.after(i * TIMING.randomPickMs, () => {
        if (!this.state.words.some((w) => w.id === word.id) || this.state.links.includes(word.id)) return;
        this.dispatch({ type: "toggleLink", id: word.id });
        this.flash(word.id);
      }),
    );
    this.note(chosen.length ? COPY.pickedAtRandom(chosen.length) : COPY.nothingToPick);
  }

  /** The line draws out from ⊕ in orange and the word glows, then both settle to white. */
  private flash(id: string) {
    this.setView({ flashes: new Map(this.view.flashes).set(id, performance.now()) });
    if (this.flashFrame) return;
    const step = (now: number) => {
      const flashes = new Map([...this.view.flashes].filter(([, since]) => now - since <= FLASH.holdMs));
      this.setView({ flashes });
      this.flashFrame = flashes.size ? requestAnimationFrame(step) : 0;
    };
    this.flashFrame = requestAnimationFrame(step);
  }

  /** Arrow keys on ⊕ write or erase one word at a time; ⊕ rides the end of the text. */
  stepKnob(delta: number) {
    this.stopWriting();
    this.dispatch(
      { type: "changeLength", delta },
      { knobAt: null, knobPending: false, countUntil: performance.now() + TIMING.countMs },
    );
    this.later(TIMING.countMs);
  }
}

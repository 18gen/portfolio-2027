"use client";

import { ChevronDown, MessageCircle } from "lucide-react";
import { useEffect, useId, useRef, useState, type PointerEvent } from "react";

import { cn } from "@/lib/utils";

/** Pointer resting on the button this long opens the menu; leaving for this long closes it. */
const OPEN_MS = 80;
const CLOSE_MS = 180;
const NOTE_MS = 1400;

export interface AskAiCopy {
  button: string;
  chatgpt: string;
  claude: string;
  copied: string;
  copyFailed: string;
  open: string;
}

/**
 * "Ask AI about me": opens on hover and on click (touch and keyboard), and closes when the pointer
 * leaves, on Escape, or when focus moves out. A disclosure, not an ARIA menu: its items are plain
 * links and a button in the tab order.
 */
export function AskAi({ copy, prompt, profileHref }: { copy: AskAiCopy; prompt: string; profileHref: string }) {
  const [open, setOpen] = useState(false);
  /** Opened by a click stays open on a second hover; a second click closes it. */
  const [openedBy, setOpenedBy] = useState<"hover" | "click">("hover");
  const [note, setNote] = useState<"copied" | "failed" | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const noteTimer = useRef<number | undefined>(undefined);
  const button = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      window.clearTimeout(noteTimer.current);
    },
    [],
  );

  const schedule = (run: () => void, ms: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(run, ms);
  };

  const enter = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    window.clearTimeout(timer.current);
    if (!open) {
      schedule(() => {
        setOpen(true);
        setOpenedBy("hover");
      }, OPEN_MS);
    }
  };

  const leave = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    window.clearTimeout(timer.current);
    if (open) schedule(() => setOpen(false), CLOSE_MS);
  };

  const toggle = () => {
    window.clearTimeout(timer.current);
    if (!open) {
      setOpen(true);
      setOpenedBy("click");
    } else if (openedBy === "click") {
      setOpen(false);
    } else {
      setOpenedBy("click");
    }
  };

  const copyPrompt = async () => {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(prompt);
      setNote("copied");
    } catch {
      setNote("failed");
    }
    window.clearTimeout(noteTimer.current);
    noteTimer.current = window.setTimeout(() => setNote(null), NOTE_MS);
  };

  const item =
    "flex h-9 w-full items-center justify-between gap-3 rounded-lg px-2.5 text-left text-sm text-foreground transition-colors hover:bg-white/6 focus-visible:bg-white/6 focus-visible:outline-none";

  return (
    <div
      className="relative w-fit"
      onPointerEnter={enter}
      onPointerLeave={leave}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          button.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggle}
        className="flex h-9 items-center gap-2 rounded-lg bg-white/6 px-2.5 text-sm font-medium lg:h-[34px] text-foreground transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hot"
      >
        <MessageCircle aria-hidden className="size-4" />
        {copy.button}
        <ChevronDown
          aria-hidden
          className={cn(
            "size-3.5 text-muted-foreground transition-transform duration-620 ease-spring motion-reduce:transition-none",
            open && "rotate-180",
          )}
        />
      </button>

      <div
        id={panelId}
        inert={!open}
        className={cn(
          // z-40: on phones the menu reaches down over the tab row, which sticks at z-30.
          "absolute top-11 left-0 z-40 w-68 lg:top-[42px] origin-[16px_0] rounded-xl bg-[#111113] p-1.5 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.1),0_16px_40px_rgb(0_0_0/0.7)]",
          // A strip over the gap above, so the pointer can cross from the button without closing it.
          "before:absolute before:inset-x-0 before:-top-2.5 before:h-2.5",
          open
            ? "visible opacity-100 [transition:opacity_160ms_ease,translate_620ms_var(--ease-spring),scale_620ms_var(--ease-spring),visibility_0s]"
            : "pointer-events-none invisible -translate-y-1.5 scale-97 opacity-0 [transition:opacity_140ms_ease,translate_200ms_ease,scale_200ms_ease,visibility_0s_200ms]",
          "motion-reduce:transition-none",
        )}
      >
        <a
          href={`https://chatgpt.com/?q=${encodeURIComponent(prompt)}`}
          target="_blank"
          rel="noopener noreferrer"
          className={item}
          onClick={() => setOpen(false)}
        >
          {copy.chatgpt}
          <span aria-hidden className="text-muted-foreground">
            ↗
          </span>
        </a>
        <button type="button" className={item} onClick={() => void copyPrompt()}>
          {copy.claude}
          <span className="font-mono text-[length:calc(11px*var(--phone-zoom))] whitespace-nowrap text-muted-foreground">
            {note && (note === "copied" ? copy.copied : copy.copyFailed)}
          </span>
        </button>
        <div aria-hidden className="mx-1 my-1.5 h-px bg-white/8" />
        <a href={profileHref} className={item}>
          {copy.open}
          <span aria-hidden className="font-mono text-[length:calc(11px*var(--phone-zoom))] text-muted-foreground">
            /ai
          </span>
        </a>
        <span aria-live="polite" className="sr-only">
          {note && (note === "copied" ? copy.copied : copy.copyFailed)}
        </span>
      </div>
    </div>
  );
}

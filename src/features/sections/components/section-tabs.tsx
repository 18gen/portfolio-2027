"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

import { PanelActive } from "../panel-active";
import { usePanelSwipe } from "../use-panel-swipe";

export interface Section {
  id: string;
  label: string;
  content: ReactNode;
}

/** The tabs and the dark copy of their labels inside the pill share this box, so the two line up exactly. */
const TAB_BOX = "flex h-9 flex-none items-center px-[11px] text-[15px] font-medium whitespace-nowrap sm:px-[15px] lg:h-[34px]";

/** Under the stuck tab row, a black band this tall opens above the fade, so the panels keep their distance. */
const BAND_MAX = 12;

/** How far the panels have slid under the tab row: 0 at rest, where they begin one gap below it. */
function depthUnder(root: HTMLElement, bar: HTMLElement, panels: HTMLElement): number {
  const gap = Number.parseFloat(getComputedStyle(root).rowGap);
  return bar.getBoundingClientRect().bottom + gap - panels.getBoundingClientRect().top;
}

interface Ghost {
  x: number;
  width: number;
  shown: boolean;
  /** False when the ghost appears, so it fades in where the pointer is instead of sliding from its last spot. */
  slides: boolean;
}

/**
 * Sections as tabs. The selected tab is a white pill that springs to its place; the labels it covers
 * turn black because a dark copy of the label row moves inside it. A faint ghost follows the pointer.
 * Every panel is rendered on the server and kept mounted, so their text is in the page's HTML.
 * The tab row sticks at --tabs-top as the page scrolls (under the name strip below lg); the panels pass
 * under it and fade out. On a touch screen the panels can also be swiped sideways to the next tab.
 */
export function SectionTabs({
  sections,
  label,
  aside,
  className,
}: {
  sections: readonly Section[];
  label: string;
  /** Shown at the right end of the tab row. */
  aside?: ReactNode;
  className?: string;
}) {
  const [value, setValue] = useState(sections[0]?.id);
  const [ghost, setGhost] = useState<Ghost | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const panels = useRef<HTMLDivElement>(null);

  // Past the top of the panels, a new tab would open part-way down (or on blank space if it is
  // shorter): bring its start back up under the stuck tab row.
  const showPanelStart = () => {
    if (!root.current || !bar.current || !panels.current) return;
    const depth = depthUnder(root.current, bar.current, panels.current);
    if (depth > 0.5) window.scrollBy({ top: -depth, behavior: "instant" });
  };

  const index = Math.max(0, sections.findIndex((section) => section.id === value));
  const swipe = usePanelSwipe({
    panels,
    index,
    count: sections.length,
    onSwipe: (next, direction) => {
      const section = sections[next];
      if (!section) return;
      // Read by the panels: the new one comes in from the side the finger left, not from below.
      root.current?.setAttribute("data-swipe", direction < 0 ? "next" : "prev");
      setValue(section.id);
      showPanelStart();
    },
  });

  // The band grows with the first pixels the panels slide under the row, so nothing changes at rest.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!root.current || !bar.current || !panels.current) return;
      const depth = depthUnder(root.current, bar.current, panels.current);
      bar.current.style.setProperty("--tabs-band", `${Math.min(Math.max(depth, 0), BAND_MAX)}px`);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  const follow = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch") return;
    const tab = event.currentTarget;
    setGhost((last) => ({ x: tab.offsetLeft, width: tab.offsetWidth, shown: true, slides: last?.shown ?? false }));
  };

  return (
    <Tabs
      ref={root}
      value={value}
      onValueChange={(next) => {
        if (typeof next !== "string") return;
        // A tap or a key: the panels move as usual, whatever a swipe last left on them.
        root.current?.removeAttribute("data-swipe");
        swipe.handBack(index);
        swipe.handBack(sections.findIndex((section) => section.id === next));
        setValue(next);
        showPanelStart();
      }}
      // A flex column, not a grid: a sticky grid item could not leave its own row.
      className={cn("flex flex-col gap-[clamp(28px,3.2vw,36px)]", className)}
    >
      <div
        ref={bar}
        className={cn(
          "sticky top-(--tabs-top) z-30 bg-background",
          // Below lg as wide as the window, like the name strip, so a panel swiped sideways passes under
          // the row, its band and its fade in the page's side margins too; the tabs keep their place.
          "max-lg:mx-[calc(-1*var(--page-x))] max-lg:px-(--page-x)",
          // Black above the row too. Below lg, 8px tucked under the name strip: Safari moves the two
          // separately and can leave a hairline between them while scrolling, which this fills (at rest it
          // lies in the empty space above the row). From lg, all the way up to the window's top edge.
          "before:absolute before:inset-x-0 before:bottom-full before:h-2 before:bg-background lg:before:h-(--tabs-top)",
          // Below them the band (--tabs-band, 0 at rest), then a 20px fade. At rest the fade lies over the
          // empty gap above the panels.
          "after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-[calc(var(--tabs-band,0px)+1.25rem)]",
          "after:bg-[linear-gradient(to_bottom,var(--color-background)_var(--tabs-band,0px),transparent)]",
        )}
      >
        <div className="flex max-w-160 flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <TabsList
            aria-label={label}
            activateOnFocus
            onPointerLeave={() => setGhost((last) => last && { ...last, shown: false })}
            className="relative gap-0.5 rounded-lg bg-white/6 p-0 group-data-horizontal/tabs:h-9 lg:group-data-horizontal/tabs:h-[34px]"
          >
            <span
              aria-hidden
              className={cn(
                "pointer-events-none absolute inset-y-0 left-0 rounded-lg bg-white/6",
                ghost?.shown ? "opacity-100" : "opacity-0",
                ghost?.slides
                  ? "[transition:opacity_160ms_ease,translate_620ms_var(--ease-spring),width_620ms_var(--ease-spring)]"
                  : "transition-opacity duration-160",
                "motion-reduce:transition-none",
              )}
              style={{ width: ghost?.width ?? 0, translate: `${ghost?.x ?? 0}px 0` }}
            />
            {sections.map((section) => (
              <TabsTrigger
                key={section.id}
                value={section.id}
                onPointerEnter={follow}
                className={cn(
                  TAB_BOX,
                  "rounded-lg border-0 py-0 text-muted-foreground after:hidden transition-colors duration-200 hover:text-foreground dark:text-muted-foreground dark:hover:text-foreground",
                  "data-active:bg-transparent data-active:text-foreground dark:data-active:border-transparent dark:data-active:bg-transparent group-data-[variant=default]/tabs-list:data-active:shadow-none",
                  "focus-visible:border-transparent focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hot",
                )}
              >
                {section.label}
              </TabsTrigger>
            ))}
            <TabsPrimitive.Indicator
              renderBeforeHydration
              aria-hidden
              className={cn(
                "pointer-events-none absolute inset-0 z-10 flex gap-0.5 rounded-lg bg-foreground text-background",
                // Right and bottom come from the tab's size: --active-tab-right/bottom count the list's overflow too.
                "[clip-path:inset(var(--active-tab-top)_calc(100%-var(--active-tab-left)-var(--active-tab-width))_calc(100%-var(--active-tab-top)-var(--active-tab-height))_var(--active-tab-left)_round_var(--radius-lg))]",
                "transition-[clip-path] duration-620 ease-spring motion-reduce:transition-none",
              )}
            >
              {sections.map((section) => (
                <span key={section.id} className={TAB_BOX}>
                  {section.label}
                </span>
              ))}
            </TabsPrimitive.Indicator>
          </TabsList>
          {aside}
        </div>
      </div>

      {/* Up and down, and pinching, stay the browser's; sideways moves come to the swipe. */}
      <div ref={panels} className="grid min-w-0 flex-1 touch-pan-y touch-pinch-zoom" {...swipe.handlers}>
        {sections.map((section) => (
          <TabsContent
            key={section.id}
            value={section.id}
            keepMounted
            className={cn(
              // One column no wider than the panels: what is inside can never widen the page.
              "col-start-1 row-start-1 grid min-w-0 grid-cols-[minmax(0,1fr)] rounded-sm text-base focus-visible:outline-1 focus-visible:outline-offset-8 focus-visible:outline-white/25",
              // In from below when moving right, from above when moving left; out the other way, quicker.
              "motion-safe:[transition:opacity_320ms_ease_60ms,filter_360ms_ease,translate_620ms_var(--ease-spring),scale_620ms_var(--ease-spring)]",
              "motion-safe:data-ending-style:[transition:opacity_180ms_ease,filter_220ms_ease,translate_220ms_ease-out,scale_220ms_ease-out]",
              "data-starting-style:translate-y-2.5 data-starting-style:scale-99 data-starting-style:opacity-0 data-starting-style:blur-[6px]",
              "data-[activation-direction=left]:data-starting-style:-translate-y-1.5",
              "data-ending-style:pointer-events-none data-ending-style:-translate-y-1.5 data-ending-style:scale-99 data-ending-style:opacity-0 data-ending-style:blur-[6px]",
              "data-[activation-direction=left]:data-ending-style:translate-y-2.5",
              // After a swipe, in from the side the finger left (it carries the old panel out itself).
              "in-data-[swipe=next]:data-starting-style:translate-x-1/4 in-data-[swipe=prev]:data-starting-style:-translate-x-1/4",
              "in-data-swipe:data-starting-style:translate-y-0!",
            )}
          >
            <PanelActive value={section.id === value}>{section.content}</PanelActive>
          </TabsContent>
        ))}
      </div>
    </Tabs>
  );
}

import { useId, useLayoutEffect, useRef } from "react";

import { cn } from "@/lib/utils";

import { dialShapes, type Dial } from "../dial";
import type { PoleId } from "../model/types";

const HOT = "#ff5a1f";
const VIEW_INSET = 8;

/** Fan + Glow: each slice is solid enough near ⊕ to read as an area and brightest at its edge. */
export function TendencyDial({ dial, values }: { dial: Dial; values: Readonly<Record<PoleId, number>> }) {
  const id = useId().replace(/[^\w-]/g, "");
  const shapes = dialShapes(dial, values);
  const labels = useRef<SVGGElement>(null);

  // Labels that would run off the window are slid back inside it.
  useLayoutEffect(() => {
    for (const label of labels.current?.querySelectorAll("text") ?? []) {
      const box = label.getBBox();
      const right = window.innerWidth - VIEW_INSET;
      const shift = box.x < VIEW_INSET ? VIEW_INSET - box.x : box.x + box.width > right ? right - (box.x + box.width) : 0;
      label.setAttribute("transform", `translate(${shift} 0)`);
    }
  });

  return (
    <g>
      <defs>
        <radialGradient id={`${id}-pad`}>
          <stop offset="0" stopColor="#000" stopOpacity={0.95} />
          <stop offset="0.72" stopColor="#000" stopOpacity={0.9} />
          <stop offset="1" stopColor="#000" stopOpacity={0} />
        </radialGradient>
        {shapes.slices.map(
          ({ pole, on, fill }) =>
            fill && (
              <radialGradient
                key={pole}
                id={`${id}-${pole}`}
                gradientUnits="userSpaceOnUse"
                cx={0}
                cy={0}
                r={1}
                gradientTransform={`translate(${shapes.center.x} ${shapes.center.y}) scale(${fill.rx} ${fill.ry})`}
              >
                <stop offset="0" stopColor={HOT} stopOpacity={on ? 0.24 : 0.12} />
                <stop offset="1" stopColor={HOT} stopOpacity={on ? 0.9 : 0.48} />
              </radialGradient>
            ),
        )}
      </defs>
      <ellipse {...shapes.pad} fill={`url(#${id}-pad)`} />
      <path d={shapes.base} className="fill-white/4" />
      {shapes.slices.map(({ pole, on, fill, rim }) => (
        <g key={pole}>
          {fill && <path d={fill.path} fill={`url(#${id}-${pole})`} />}
          <path
            d={rim}
            className={cn("fill-none", on ? "stroke-hot stroke-2 [stroke-linecap:round]" : "stroke-white/20 stroke-1")}
          />
        </g>
      ))}
      <path d={shapes.hub} className="fill-black" />
      <circle cx={shapes.center.x} cy={shapes.center.y} r={shapes.hubRing} className="fill-none stroke-hot stroke-[1.5]" />
      <g ref={labels}>
        {shapes.labels.map((label) => (
          <g key={label.pole} textAnchor={label.anchor}>
            <text x={label.x} y={label.y} className={cn("text-sm font-medium", label.on ? "fill-hot" : "fill-white/85")}>
              <tspan>{label.name}</tspan>
              {label.percent && (
                <tspan dx={8} className={cn("font-mono text-xs", label.on ? "fill-hot" : "fill-muted-foreground")}>
                  {label.percent}
                </tspan>
              )}
            </text>
            <text x={label.x} y={label.y + 17} className={cn("text-xs", label.on ? "fill-white/70" : "fill-muted-foreground")}>
              {label.hint}
            </text>
          </g>
        ))}
      </g>
    </g>
  );
}

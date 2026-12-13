"use client";

import { useState } from "react";

type Bar = { label: string; value: number };

export function BarChart({
  data,
  unit,
  title,
}: {
  data: Bar[];
  unit: string;
  title: string;
}) {
  const [active, setActive] = useState(data.length - 1);
  const W = 300;
  const H = 120;
  const gap = 6;
  const max = Math.max(...data.map((d) => d.value), 1);
  const bw = (W - gap * (data.length - 1)) / data.length;
  const selected = data[active];

  return (
    <div>
      <p className="text-2xl font-bold tabular-nums">
        {selected.value.toLocaleString("en-US")}{" "}
        <span className="text-sm font-medium text-foreground-secondary">
          {unit} · {selected.label}
        </span>
      </p>
      <svg viewBox={`0 0 ${W} ${H + 18}`} role="group" aria-label={title} className="mt-3 w-full">
        {data.map((d, i) => {
          const h = Math.max((d.value / max) * H, 2);
          const x = i * (bw + gap);
          const on = i === active;
          return (
            <g
              key={d.label}
              role="button"
              tabIndex={0}
              aria-label={`${d.label}: ${d.value.toLocaleString("en-US")} ${unit}`}
              aria-pressed={on}
              className="cursor-pointer outline-offset-2"
              onClick={() => setActive(i)}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setActive(i)}
            >
              <rect x={x} y={0} width={bw} height={H + 18} fill="transparent" />
              <rect
                x={x}
                y={H - h}
                width={bw}
                height={h}
                rx={3}
                className={
                  on
                    ? "fill-accent stroke-foreground/30 dark:stroke-transparent"
                    : "fill-accent-secondary/40"
                }
              />
              <text x={x + bw / 2} y={H + 13} textAnchor="middle" className="fill-muted text-[8px]">
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
"use client";

import { useId, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";

export type LinePoint = {
  label: string;
  short: string;
  value: number;
  note?: string;
};

type LineChartProps = { data: LinePoint[]; unit: string; title: string };

const W = 320;
const H = 168;
const PAD = { top: 10, right: 8, bottom: 22, left: 32 };
const PLOT_W = W - PAD.left - PAD.right;
const PLOT_H = H - PAD.top - PAD.bottom;

const nf = (n: number) => Math.round(n).toLocaleString("en-US");
const r = (n: number) => Math.round(n * 10) / 10;
const axis = (n: number) =>
  n >= 1000
    ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`
    : String(Math.round(n));

type Pt = { x: number; y: number };

function smoothPath(pts: Pt[]) {
  if (pts.length < 2) return "";
  let d = `M ${r(pts[0].x)} ${r(pts[0].y)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${r(c1x)} ${r(c1y)}, ${r(c2x)} ${r(c2y)}, ${r(p2.x)} ${r(p2.y)}`;
  }
  return d;
}

export function LineChart({ data, unit, title }: LineChartProps) {
  const gradientId = useId().replace(/:/g, "");
  const svgRef = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  const n = data.length;
  if (n === 0) return null;
  const active = Math.min(hover ?? n - 1, n - 1);
  const hasNotes = data.some((d) => d.note);

  const values = data.map((d) => d.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || max * 0.1 || 1;
  const lo = Math.max(0, min - span * 0.35);
  const hi = max + span * 0.25;
  const avg = values.reduce((t, v) => t + v, 0) / n;

  const xAt = (i: number) =>
    PAD.left + (n > 1 ? (PLOT_W * i) / (n - 1) : PLOT_W / 2);
  const yAt = (v: number) => PAD.top + PLOT_H * (1 - (v - lo) / (hi - lo));

  const pts = data.map((d, i) => ({ x: xAt(i), y: yAt(d.value) }));
  const line = smoothPath(pts);
  const baseline = PAD.top + PLOT_H;
  const area = `${line} L ${r(pts[n - 1].x)} ${baseline} L ${r(pts[0].x)} ${baseline} Z`;

  const grid = [hi, (hi + lo) / 2, lo];
  const labelStep = n > 6 ? 2 : 1;
  const tipLeft = Math.min(86, Math.max(14, (pts[active].x / W) * 100));

  function select(e: PointerEvent<SVGSVGElement>) {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || n < 2) return;
    const xView = ((e.clientX - rect.left) / rect.width) * W;
    const raw = ((xView - PAD.left) / PLOT_W) * (n - 1);
    setHover(Math.min(n - 1, Math.max(0, Math.round(raw))));
  }

  function onKeyDown(e: KeyboardEvent<SVGSVGElement>) {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setHover(Math.max(0, active - 1));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setHover(Math.min(n - 1, active + 1));
    }
  }

  return (
    <div>
      <div className={`relative ${hasNotes ? "pt-[4.5rem]" : "pt-12"}`}>
        <div
          className="pointer-events-none absolute top-0 -translate-x-1/2 whitespace-nowrap rounded-control border border-border bg-card-elevated px-2.5 py-1.5 text-center"
          style={{ left: `${tipLeft}%` }}
        >
          <p className="text-xs text-muted">{data[active].label}</p>
          <p className="text-sm font-semibold tabular-nums">
            {nf(data[active].value)} {unit}
          </p>
          {data[active].note ? (
            <p className="text-xs text-muted">{data[active].note}</p>
          ) : null}
        </div>

        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          role="slider"
          tabIndex={0}
          aria-label={title}
          aria-valuemin={0}
          aria-valuemax={n - 1}
          aria-valuenow={active}
          aria-valuetext={`${data[active].label}: ${nf(data[active].value)} ${unit}${
            data[active].note ? `, ${data[active].note}` : ""
          }`}
          className="w-full touch-pan-y select-none rounded-control"
          onPointerDown={select}
          onPointerMove={select}
          onPointerLeave={(e) => e.pointerType === "mouse" && setHover(null)}
          onPointerCancel={() => setHover(null)}
          onKeyDown={onKeyDown}
          onBlur={() => setHover(null)}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" style={{ stopColor: "var(--accent)", stopOpacity: 0.28 }} />
              <stop offset="100%" style={{ stopColor: "var(--accent)", stopOpacity: 0 }} />
            </linearGradient>
          </defs>

          {grid.map((v) => (
            <g key={v}>
              <line x1={PAD.left} x2={W - PAD.right} y1={yAt(v)} y2={yAt(v)} className="stroke-border" strokeWidth={1} />
              <text x={PAD.left - 6} y={yAt(v) + 3} textAnchor="end" className="fill-muted text-[10px] tabular-nums">
                {axis(v)}
              </text>
            </g>
          ))}

          <line x1={PAD.left} x2={W - PAD.right} y1={yAt(avg)} y2={yAt(avg)} className="stroke-muted" strokeWidth={1} strokeDasharray="3 4" />

          <path d={area} fill={`url(#${gradientId})`} />
          <path d={line} fill="none" className="stroke-accent" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />

          <line x1={pts[active].x} x2={pts[active].x} y1={PAD.top} y2={baseline} className="stroke-foreground-secondary/50" strokeWidth={1} />
          <circle cx={pts[active].x} cy={pts[active].y} r={4} className="fill-accent stroke-background" strokeWidth={2} />

          {data.map((d, i) =>
            i % labelStep === (n - 1) % labelStep ? (
              <text key={d.short} x={xAt(i)} y={H - 6} textAnchor="middle" className="fill-muted text-[10px]">
                {d.short}
              </text>
            ) : null,
          )}
        </svg>
      </div>

      <p className="mt-2 flex items-center gap-2 text-xs text-muted">
        <span aria-hidden="true" className="w-5 border-t border-dashed border-muted" />
        Average {nf(avg)} {unit}
      </p>
    </div>
  );
}
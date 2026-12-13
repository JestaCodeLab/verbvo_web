"use client";

import { useId, useRef } from "react";

type Props = {
  label: string;
  /** What to show next to the label, e.g. "250,000". */
  shown: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  /** What the ends of the track are called. */
  from: string;
  to: string;
  /** What a screen reader says for the current value, e.g. "2 languages". */
  valueText: string;
};

/** A full-width slider you can drag, tap, or use with the arrow, Page, Home and End keys. */
export function Slider({
  label,
  shown,
  min,
  max,
  step = 1,
  value,
  onChange,
  from,
  to,
  valueText,
}: Props) {
  const labelId = useId();
  const track = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const fill = ((value - min) / (max - min)) * 100;

  const set = (next: number) =>
    onChange(Math.min(max, Math.max(min, Math.round(next / step) * step)));
  const fromPointer = (clientX: number) => {
    const box = track.current?.getBoundingClientRect();
    if (!box || !box.width) return;
    set(min + ((clientX - box.left) / box.width) * (max - min));
  };

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <span id={labelId} className="font-display text-lg font-bold">
          {label}
        </span>
        <span
          aria-hidden="true"
          className="font-display text-lg font-bold text-gold-deep"
        >
          {shown}
        </span>
      </div>
      <div
        ref={track}
        role="slider"
        tabIndex={0}
        aria-labelledby={labelId}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={valueText}
        className="group relative mt-3 h-8 w-full cursor-pointer touch-none outline-none select-none"
        onPointerDown={(e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          e.currentTarget.focus();
          fromPointer(e.clientX);
        }}
        onPointerMove={(e) => dragging.current && fromPointer(e.clientX)}
        onPointerUp={(e) => {
          dragging.current = false;
          e.currentTarget.releasePointerCapture(e.pointerId);
        }}
        onPointerCancel={() => (dragging.current = false)}
        onKeyDown={(e) => {
          const big = Math.max(
            step,
            Math.round((max - min) / 10 / step) * step,
          );
          const moves: Record<string, number | undefined> = {
            ArrowRight: value + step,
            ArrowUp: value + step,
            ArrowLeft: value - step,
            ArrowDown: value - step,
            PageUp: value + big,
            PageDown: value - big,
            Home: min,
            End: max,
          };
          const next = moves[e.key];
          if (next === undefined) return;
          e.preventDefault();
          set(next);
        }}
      >
        <div className="absolute top-1/2 h-2 w-full -translate-y-1/2 rounded-full bg-line" />
        <div
          className="absolute top-1/2 h-2 -translate-y-1/2 rounded-full bg-gold transition-[width] duration-100"
          style={{ width: `${fill}%` }}
        />
        <div
          className="absolute top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 rounded-[50%_50%_50%_0] border-[3px] border-ink bg-gold shadow-[0_2px_6px_rgba(0,0,0,0.2)] transition-[transform,left] duration-100 group-hover:scale-110 group-active:scale-110 group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-gold-deep"
          style={{ left: `${fill}%` }}
        />
      </div>
      <div className="mt-1.5 flex justify-between text-[13px] text-muted">
        <span>{from}</span>
        <span>{to}</span>
      </div>
    </div>
  );
}

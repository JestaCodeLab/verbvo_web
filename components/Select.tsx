"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

export type SelectOption = { value: string; label: string; hint?: string; icon?: React.ReactNode };

type Props = {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  /** Shown when `value` matches no option. */
  placeholder?: string;
  /** Names the field for screen readers when there's no visible label around it. */
  "aria-label"?: string;
  /** Sent with a form, like a native select's name. */
  name?: string;
  id?: string;
  disabled?: boolean;
  className?: string;
};

/** A dropdown that matches the app, with the keyboard behaviour of a native select. */
export function Select({ value, onChange, options, placeholder = "Choose…", name, id, disabled, className = "", ...rest }: Props) {
  const uid = useId();
  const listId = `${uid}-list`;
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [up, setUp] = useState(false);

  const selected = options.findIndex((o) => o.value === value);

  function show(at = selected) {
    const box = root.current?.getBoundingClientRect();
    // Opens upwards when there's more room above than below.
    setUp(!!box && window.innerHeight - box.bottom < 280 && box.top > window.innerHeight - box.bottom);
    setActive(Math.max(0, at));
    setOpen(true);
  }
  const close = () => setOpen(false);
  function choose(index: number) {
    const option = options[index];
    if (option) onChange(option.value);
    close();
  }

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) close();
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  useEffect(() => {
    if (open) list.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  function onKeyDown(e: React.KeyboardEvent) {
    const last = options.length - 1;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        return open ? setActive((a) => Math.min(last, a + 1)) : show(selected < 0 ? 0 : Math.min(last, selected + 1));
      case "ArrowUp":
        e.preventDefault();
        return open ? setActive((a) => Math.max(0, a - 1)) : show(Math.max(0, selected - 1));
      case "Home":
      case "End":
        if (open) {
          e.preventDefault();
          setActive(e.key === "Home" ? 0 : last);
        }
        return;
      case "Enter":
      case " ":
        if (e.key === " " && typed.current.text) break; // a space inside a type-ahead search
        e.preventDefault();
        return open ? choose(active) : show();
      case "Escape":
        if (open) {
          e.preventDefault();
          close();
        }
        return;
      case "Tab":
        return close();
    }
    // Typing letters jumps to the matching option.
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const now = Date.now();
      typed.current.text = (now - typed.current.at < 700 ? typed.current.text : "") + e.key.toLowerCase();
      typed.current.at = now;
      const found = options.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.text));
      if (found >= 0) {
        if (open) setActive(found);
        else show(found);
      }
    }
  }

  return (
    <div ref={root} className={`relative mt-1.5 ${className}`}>
      {name && <input type="hidden" name={name} value={value} />}
      <button
        type="button"
        id={id}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${uid}-${active}` : undefined}
        aria-label={rest["aria-label"]}
        disabled={disabled}
        onClick={() => (open ? close() : show())}
        onKeyDown={onKeyDown}
        className="flex h-12 w-full items-center justify-between gap-3 rounded-[10px] border border-line-strong bg-card px-3.5 text-start text-[15px] font-normal text-ink transition-colors hover:border-ink aria-expanded:border-ink disabled:opacity-60"
      >
        <span className={`flex min-w-0 items-center gap-2.5 ${selected < 0 ? "text-muted/70" : ""}`}>{selected >= 0 && options[selected].icon}<span className="truncate">{selected < 0 ? placeholder : options[selected].label}</span></span>
        <ChevronDown size={18} aria-hidden="true" className={`shrink-0 text-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ul
          ref={list}
          id={listId}
          role="listbox"
          aria-label={rest["aria-label"]}
          className={`select-pop absolute z-40 max-h-64 w-full min-w-48 overflow-auto rounded-xl border border-line bg-card p-1.5 shadow-[0_16px_40px_rgba(14,17,22,0.14)] ${up ? "bottom-full mb-2" : "top-full mt-2"}`}
        >
          {options.map((o, i) => (
            <li
              key={o.value}
              id={`${uid}-${i}`}
              role="option"
              aria-selected={i === selected}
              onPointerMove={() => setActive(i)}
              onClick={() => choose(i)}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm ${i === active ? "bg-surface" : ""} ${i === selected ? "font-semibold" : ""}`}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                {o.icon}
                <span className="min-w-0">
                  <span className="block truncate">{o.label}</span>
                  {o.hint && <span className="block text-[13px] font-normal text-muted">{o.hint}</span>}
                </span>
              </span>
              {i === selected && <Check size={16} aria-hidden="true" className="shrink-0 text-gold-deep" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

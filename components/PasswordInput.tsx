"use client";

import { useState } from "react";
import { useT } from "@/components/marketing/LangProvider";

export function PasswordInput({ id, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { id: string }) {
  const t = useT();
  const [show, setShow] = useState(false);
  return (
    <div className="mt-1.5 flex overflow-hidden rounded-[10px] border border-line-strong bg-white focus-within:outline-2 focus-within:outline-gold-deep">
      <input {...props} id={id} type={show ? "text" : "password"} className="h-12 min-w-0 flex-1 px-3.5 text-[15px] outline-none" />
      <button type="button" onClick={() => setShow(!show)} aria-pressed={show} aria-controls={id} className="min-w-15 px-3.5 text-[13px] font-semibold text-gold-deep">
        {show ? t("Hide") : t("Show")}
      </button>
    </div>
  );
}

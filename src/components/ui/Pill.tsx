import type { ReactNode } from "react";

const TONE_CLASS = {
  good: "bg-[#e8faf3] text-[#028a57]",
  warn: "bg-[#fff4e5] text-[#b45309]",
  brand: "bg-brand-soft text-[#1b64da]",
  muted: "bg-canvas text-zinc-600",
} as const;

export function Pill({ tone, children }: { tone: keyof typeof TONE_CLASS; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-semibold ${TONE_CLASS[tone]}`}>
      {children}
    </span>
  );
}

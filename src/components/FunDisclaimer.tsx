import { FUN_DISCLAIMER } from "@/lib/site";

export function FunDisclaimer({ className = "" }: { className?: string }) {
  return (
    <p className={`rounded-xl bg-[#fff8e6] px-3 py-2 text-[13px] text-[#8a5a00] ${className}`} role="note">
      ※ {FUN_DISCLAIMER}
    </p>
  );
}

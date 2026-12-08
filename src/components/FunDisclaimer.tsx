import { FUN_DISCLAIMER } from "@/lib/site";

export function FunDisclaimer({ className = "" }: { className?: string }) {
  return (
    <p className={`rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900 ${className}`} role="note">
      ※ {FUN_DISCLAIMER}
    </p>
  );
}

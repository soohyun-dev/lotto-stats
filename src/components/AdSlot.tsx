/** 광고가 켜졌을 때만 자리를 차지한다. 지금은 광고 코드 없이 자리만 둔다. */
const ADS_ENABLED = process.env.NEXT_PUBLIC_ADS_ENABLED === "true";

export function AdSlot({ name }: { name: string }) {
  if (!ADS_ENABLED) return null;
  return (
    <aside
      data-ad-slot={name}
      aria-label="광고"
      className="my-6 flex min-h-[100px] items-center justify-center rounded-lg border border-dashed border-zinc-300 text-xs text-zinc-400"
    >
      광고
    </aside>
  );
}

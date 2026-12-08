"use client";

import { useEffect, useRef } from "react";
import { ADS_ENABLED, ADSENSE_CLIENT, ADSENSE_SLOT } from "@/lib/ads";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/** 광고 자리. 레이아웃이 밀리지 않도록 높이를 미리 잡아 둔다. */
const RESERVED_HEIGHT_CLASS = "min-h-[100px]";

/**
 * NEXT_PUBLIC_ADS_ENABLED 가 true 일 때만 자리를 차지한다.
 * 게시자 ID·광고 단위 ID 가 모두 있으면 애드센스 광고 단위를, 없으면 빈 자리(개발 확인용)를 보여 준다.
 */
export function AdSlot({ name }: { name: string }) {
  if (!ADS_ENABLED) return null;
  return (
    <aside aria-label="광고" data-ad-placement={name} className={`my-6 ${RESERVED_HEIGHT_CLASS}`}>
      {ADSENSE_CLIENT && ADSENSE_SLOT ? (
        <AdsenseUnit client={ADSENSE_CLIENT} slot={ADSENSE_SLOT} />
      ) : (
        <div className={`flex ${RESERVED_HEIGHT_CLASS} items-center justify-center rounded-lg border border-dashed border-zinc-300 text-xs text-zinc-400`}>
          광고
        </div>
      )}
    </aside>
  );
}

function AdsenseUnit({ client, slot }: { client: string; slot: string }) {
  const requested = useRef(false);
  useEffect(() => {
    if (requested.current) return;
    requested.current = true;
    (window.adsbygoogle = window.adsbygoogle ?? []).push({});
  }, []);
  return (
    <ins
      className="adsbygoogle block"
      data-ad-client={client}
      data-ad-slot={slot}
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  );
}

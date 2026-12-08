"use client";

import { useState } from "react";

const COPIED_MESSAGE_MS = 2000;

interface ShareActionsProps {
  sharePath: string;
  title: string;
}

export function ShareActions({ sharePath, title }: ShareActionsProps) {
  const [copied, setCopied] = useState(false);
  const shareUrl = () => new URL(sharePath, window.location.origin).toString();

  const share = async () => {
    const url = shareUrl();
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // 사용자가 공유 창을 닫은 경우: 복사로 넘어가지 않고 끝낸다
        return;
      }
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), COPIED_MESSAGE_MS);
  };

  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={share} className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-semibold text-white">
        {copied ? "링크를 복사했어요" : "결과 공유하기"}
      </button>
      <a
        href={`${sharePath}/opengraph-image`}
        download="lotto-simulator.png"
        className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-800"
      >
        이미지 카드 저장
      </a>
    </div>
  );
}

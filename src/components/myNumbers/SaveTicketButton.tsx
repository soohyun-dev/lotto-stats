"use client";

import Link from "next/link";
import { useState } from "react";
import { MAX_SAVED_TICKETS } from "@/lib/myNumbers/savedTickets";
import { useSavedTickets, type SaveTicketStatus } from "@/lib/myNumbers/useSavedTickets";

const STATUS_MESSAGE: Record<SaveTicketStatus, string> = {
  added: "내 번호에 저장했어요.",
  duplicate: "이미 저장한 번호예요.",
  full: `최대 ${MAX_SAVED_TICKETS}개까지 저장할 수 있어요. 내 번호에서 하나 지워 주세요.`,
  invalid: "번호 6개를 골라 주세요.",
  unavailable: "이 브라우저에서는 저장할 수 없어요(저장소가 막혀 있음).",
};

/** 좁은 자리(목록 한 줄)에서 버튼 글자 자체로 보여 주는 결과 */
const STATUS_LABEL: Record<SaveTicketStatus, string> = {
  added: "저장됨 ✓",
  duplicate: "이미 저장됨",
  full: "저장 공간 가득 참",
  invalid: "저장 불가",
  unavailable: "저장 불가",
};

const BUTTON_CLASS = {
  chip: "chip press",
  "chip-dark": "press inline-block rounded-full bg-white/15 px-3.5 py-2 text-sm font-semibold text-white hover:bg-white/25",
  link: "text-xs font-semibold text-zinc-600 underline hover:text-ink",
} as const;

interface SaveTicketButtonProps {
  numbers: readonly number[];
  /** chip: 흰 카드 위, chip-dark: 어두운 카드 위, link: 목록 한 줄 안 */
  variant?: keyof typeof BUTTON_CLASS;
}

/** 번호 한 줄을 이 기기의 "내 번호"에 저장하는 버튼 */
export function SaveTicketButton({ numbers, variant = "chip" }: SaveTicketButtonProps) {
  const { save } = useSavedTickets();
  const [status, setStatus] = useState<{ key: string; value: SaveTicketStatus } | null>(null);
  const key = numbers.join("-");
  // 번호가 바뀌면 이전 결과는 지운다
  const current = status?.key === key ? status.value : null;
  const onClick = () => setStatus({ key, value: save(numbers) });

  if (variant === "link") {
    return (
      <button type="button" className={BUTTON_CLASS.link} onClick={onClick} title={current ? STATUS_MESSAGE[current] : undefined}>
        <span role="status">{current ? STATUS_LABEL[current] : "내 번호에 저장"}</span>
      </button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" className={BUTTON_CLASS[variant]} onClick={onClick}>
        내 번호에 저장
      </button>
      <p className={`text-xs ${variant === "chip-dark" ? "text-zinc-300" : "text-zinc-500"}`} role="status">
        {current && STATUS_MESSAGE[current]}
        {(current === "added" || current === "duplicate") && (
          <>
            {" "}
            <Link href="/my" className="font-semibold underline">
              보러 가기
            </Link>
          </>
        )}
      </p>
    </div>
  );
}

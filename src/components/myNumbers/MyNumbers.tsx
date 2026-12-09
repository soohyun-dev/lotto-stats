"use client";

import Link from "next/link";
import { useState } from "react";
import { BallRow } from "@/components/LottoBall";
import { NumberPicker, TICKET_SIZE } from "@/components/NumberPicker";
import { Card, CardTitle } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import { ResultPlaceholder } from "@/components/ui/ResultPlaceholder";
import { InputPanel, ResultPane, SplitLayout } from "@/components/ui/SplitLayout";
import { formatDateKo, formatWon } from "@/lib/format";
import { encodeShare, isValidTicket } from "@/lib/lotto/simulator";
import type { Draw } from "@/lib/lotto/types";
import { useDraws } from "@/lib/lotto/useDraws";
import { MAX_SAVED_TICKETS, type SavedTicket } from "@/lib/myNumbers/savedTickets";
import { drawResult, sinceSaved, type DrawResult } from "@/lib/myNumbers/ticketResults";
import { useSavedTickets } from "@/lib/myNumbers/useSavedTickets";
import { SaveTicketButton } from "./SaveTicketButton";

export function MyNumbers() {
  const draws = useDraws();
  const { tickets, remove } = useSavedTickets();
  const [picked, setPicked] = useState<number[]>([]);
  const latest = draws?.at(-1);

  return (
    <SplitLayout>
      <InputPanel label="번호 추가">
        <div className="flex items-center justify-between">
          <h2 className="text-[17px] font-bold">
            번호 {picked.length}/{TICKET_SIZE}
          </h2>
          <button type="button" onClick={() => setPicked([])} className="chip press">
            초기화
          </button>
        </div>
        <NumberPicker selected={picked} onChange={setPicked} />
        {isValidTicket(picked) && <SaveTicketButton numbers={picked} />}
        <p className="text-xs text-zinc-500">
          번호는 이 기기의 브라우저에만 저장되고 서버로 보내지지 않습니다. 브라우저 기록을 지우면 함께 지워지며, 다른
          기기에서는 보이지 않습니다. 최대 {MAX_SAVED_TICKETS}개까지 저장할 수 있습니다.
        </p>
      </InputPanel>

      <ResultPane>
        {latest && <LatestDraw draw={latest} />}
        <SavedTicketList tickets={tickets} draws={draws} onRemove={remove} />
      </ResultPane>
    </SplitLayout>
  );
}

function LatestDraw({ draw }: { draw: Draw }) {
  return (
    <Card>
      <CardTitle title={`최신 ${draw.round}회 당첨번호`} action={{ href: `/round/${draw.round}`, label: "자세히" }} />
      <p className="mb-3 text-sm text-zinc-500">{formatDateKo(draw.date)} 추첨</p>
      <BallRow numbers={draw.numbers} bonus={draw.bonus} size="lg" />
    </Card>
  );
}

interface SavedTicketListProps {
  tickets: SavedTicket[] | null;
  draws: Draw[] | null;
  onRemove: (id: string) => void;
}

function SavedTicketList({ tickets, draws, onRemove }: SavedTicketListProps) {
  if (!tickets || !draws) return <ResultPlaceholder text="저장한 번호를 불러오는 중…" />;
  if (!tickets.length) {
    return <ResultPlaceholder text="번호를 저장해 두면 새 회차가 나올 때마다 여기서 바로 결과를 확인할 수 있어요." />;
  }
  return (
    <Card>
      <CardTitle title={`저장한 번호 ${tickets.length}개`} />
      <ul className="divide-y divide-zinc-100">
        {tickets.map((ticket) => (
          <SavedTicketRow key={ticket.id} ticket={ticket} draws={draws} onRemove={() => onRemove(ticket.id)} />
        ))}
      </ul>
    </Card>
  );
}

interface SavedTicketRowProps {
  ticket: SavedTicket;
  draws: Draw[];
  onRemove: () => void;
}

function SavedTicketRow({ ticket, draws, onRemove }: SavedTicketRowProps) {
  const latest = draws[draws.length - 1];
  const result = drawResult(ticket.numbers, latest);
  const summary = sinceSaved(ticket.numbers, draws, ticket.savedAt);

  return (
    <li className="space-y-3 py-4 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <BallRow numbers={ticket.numbers} highlight={[...latest.numbers, latest.bonus]} />
        <ResultPill result={result} />
      </div>
      <p className="text-sm text-zinc-600">
        {formatDateKo(ticket.savedAt)} 저장 ·{" "}
        {summary.rounds === 0
          ? "다음 추첨부터 결과가 쌓여요"
          : `그 뒤 ${summary.rounds}회 추첨에서 당첨 ${summary.wins.length}번${
              summary.totalPrize ? ` (합계 ${formatWon(summary.totalPrize)})` : ""
            }`}
      </p>
      <div className="flex flex-wrap gap-2">
        <Link href={`/simulator/${encodeShare(ticket.numbers, { kind: "all" })}`} className="chip press">
          1회부터 샀다면?
        </Link>
        <button type="button" onClick={onRemove} className="chip press">
          삭제<span className="sr-only"> {ticket.numbers.join(", ")}</span>
        </button>
      </div>
    </li>
  );
}

function ResultPill({ result }: { result: DrawResult }) {
  if (result.rank === 0) {
    return (
      <Pill tone="muted">
        {result.round}회 낙첨 · {result.matched}개 일치
      </Pill>
    );
  }
  return (
    <Pill tone="good">
      {result.round}회 {result.rank}등{result.prize !== null && ` · ${formatWon(result.prize)}`}
    </Pill>
  );
}

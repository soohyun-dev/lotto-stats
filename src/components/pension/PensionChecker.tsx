"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Card, CardTitle } from "@/components/ui/Card";
import { ResultPlaceholder } from "@/components/ui/ResultPlaceholder";
import { InputPanel, ResultPane, SplitLayout } from "@/components/ui/SplitLayout";
import { formatDateKo, formatWon, formatWonShort } from "@/lib/format";
import { usePensionDraws } from "@/lib/pension/loadPensionClient";
import { PENSION_GROUPS, isValidPensionTicket, matchingSuffix, prizeOf, type PensionRank, type PensionTicket } from "@/lib/pension/rules";
import { PENSION_RANK_ORDER, pensionHistory } from "@/lib/pension/stats";
import type { PensionDraw } from "@/lib/pension/types";
import { PensionNumber } from "./PensionNumber";

const VISIBLE_WINS = 10;

function readTicket(params: URLSearchParams): { group: string; number: string } {
  const group = params.get("group") ?? "1";
  const number = (params.get("number") ?? "").replace(/\D/g, "").slice(0, 6);
  return { group: (PENSION_GROUPS as readonly number[]).includes(Number(group)) ? group : "1", number };
}

/** 입력한 조·번호는 주소(?group=&number=)에만 남는다 (저장하지 않음) */
export function PensionChecker() {
  const searchParams = useSearchParams();
  const draws = usePensionDraws();
  const { group, number } = readTicket(searchParams);
  const ticket: PensionTicket = { group: Number(group), number };
  const update = (next: { group: string; number: string }) => {
    window.history.replaceState(null, "", `?group=${next.group}&number=${next.number}`);
  };

  return (
    <SplitLayout>
      <InputPanel label="번호 입력">
        <h2 className="text-[17px] font-bold">내 연금복권 번호</h2>
        <div className="grid grid-cols-[110px_1fr] gap-3">
          <label className="block space-y-1">
            <span className="text-[13px] font-semibold text-zinc-500">조</span>
            <select value={group} onChange={(e) => update({ group: e.target.value, number })} className="field">
              {PENSION_GROUPS.map((g) => (
                <option key={g} value={g}>
                  {g}조
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-[13px] font-semibold text-zinc-500">번호 6자리</span>
            <input
              value={number}
              onChange={(e) => update({ group, number: e.target.value.replace(/\D/g, "").slice(0, 6) })}
              inputMode="numeric"
              autoComplete="off"
              placeholder="예: 123456"
              maxLength={6}
              className="field num tracking-[0.2em]"
            />
          </label>
        </div>
        <p className="text-xs text-zinc-500">입력한 번호는 저장되지 않습니다. 주소를 복사하면 같은 결과를 공유할 수 있어요.</p>
      </InputPanel>

      {!isValidPensionTicket(ticket) ? (
        <ResultPlaceholder text="조와 번호 6자리를 넣으면 1회부터 모든 회차 결과를 바로 확인합니다." />
      ) : !draws ? (
        <ResultPlaceholder text="당첨 기록을 불러오는 중…" />
      ) : (
        <CheckResult draws={draws} ticket={ticket} />
      )}
    </SplitLayout>
  );
}

function rankLabel(rank: PensionRank): string {
  return prizeOf(rank).label;
}

function prizeLabel(rank: PensionRank): string {
  const prize = prizeOf(rank);
  return prize.monthly ? `월 ${formatWonShort(prize.monthly.amount)} × ${prize.monthly.years}년` : formatWon(prize.lumpSum!);
}

function CheckResult({ draws, ticket }: { draws: PensionDraw[]; ticket: PensionTicket }) {
  const history = pensionHistory(draws, ticket);
  const latest = draws[draws.length - 1];
  const latestWin = history.wins.find((w) => w.round === latest.round);
  const balance = history.totalPrize - history.spent;
  return (
    <ResultPane>
      <Card>
        <CardTitle title={`최신 ${latest.round}회 결과`} action={{ href: `/pension/${latest.round}`, label: "회차 보기" }} />
        <div className="space-y-2">
          <PensionNumber
            group={ticket.group}
            number={ticket.number}
            highlightSuffix={matchingSuffix(ticket.number, latest.number)}
            groupMatched={ticket.group === latest.group && ticket.number === latest.number}
          />
          <p className="text-sm">
            {latestWin ? (
              <strong>
                {rankLabel(latestWin.rank)} 당첨 · {prizeLabel(latestWin.rank)}
              </strong>
            ) : (
              "낙첨"
            )}
            <span className="text-zinc-500">
              {" "}
              · 1등 {latest.group}조 {latest.number}
            </span>
          </p>
        </div>
      </Card>

      <div className="rounded-card bg-ink p-5 text-white lg:p-6">
        <p className="text-sm text-zinc-300">
          1회부터 {history.games}주 동안 매주 한 장씩 샀다면 (총 {formatWon(history.spent)})
        </p>
        <p className="num mt-2 text-2xl font-bold lg:text-3xl">
          {history.wins.length ? `당첨금 ${formatWonShort(history.totalPrize)}` : "한 번도 당첨되지 않음"}
        </p>
        <p className="mt-1 text-sm text-zinc-300">
          {balance >= 0 ? `산 금액보다 ${formatWonShort(balance)} 더 받음` : `산 금액보다 ${formatWonShort(-balance)} 덜 받음`} · 세전, 연금식은
          지급 기간 전체 합
        </p>
      </div>

      <Card>
        <CardTitle title="등수별 당첨 횟수" />
        <dl className="grid grid-cols-4 gap-2">
          {PENSION_RANK_ORDER.map((rank) => (
            <div key={String(rank)} className="rounded-2xl bg-canvas p-3">
              <dt className="text-xs text-zinc-500">{rankLabel(rank)}</dt>
              <dd className="num mt-1 font-bold">{history.counts.get(rank) ?? 0}번</dd>
            </div>
          ))}
        </dl>
        {history.wins.length > 0 && (
          <ul className="mt-4 divide-y divide-zinc-100 text-sm">
            {history.wins.slice(0, VISIBLE_WINS).map((w) => (
              <li key={w.round} className="flex justify-between gap-3 py-2">
                <Link href={`/pension/${w.round}`} className="hover:underline">
                  {w.round}회 <span className="text-zinc-500">({formatDateKo(w.date)})</span>
                </Link>
                <span>
                  <strong>{rankLabel(w.rank)}</strong> {prizeLabel(w.rank)}
                </span>
              </li>
            ))}
          </ul>
        )}
        {history.wins.length > VISIBLE_WINS && (
          <p className="mt-2 text-xs text-zinc-500">높은 등수부터 {VISIBLE_WINS}개만 보여 줍니다.</p>
        )}
      </Card>
    </ResultPane>
  );
}

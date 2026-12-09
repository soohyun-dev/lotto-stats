"use client";

import { useState, useSyncExternalStore } from "react";
import { FunDisclaimer } from "@/components/FunDisclaimer";
import { SaveTicketButton } from "@/components/myNumbers/SaveTicketButton";
import { NumberLinks } from "@/components/NumberLinks";
import { ResultPlaceholder } from "@/components/ui/ResultPlaceholder";
import {
  InputPanel,
  ResultPane,
  SplitLayout,
} from "@/components/ui/SplitLayout";
import { formatDateKo } from "@/lib/format";
import { todayKst } from "@/lib/date";
import { EMPTY_BIRTH_DATE, toIsoBirthDate } from "@/lib/birthDate";
import { MBTI_TYPES, todayFortune, type Mbti } from "@/lib/fortune";
import { BirthDateSelect } from "./BirthDateSelect";

export function TodayNumbers() {
  const today = useTodayKst();
  const [birthDateParts, setBirthDateParts] = useState(EMPTY_BIRTH_DATE);
  const [mbti, setMbti] = useState<Mbti | "">("");
  const birthDate = toIsoBirthDate(birthDateParts);
  const fortune =
    today && birthDate
      ? todayFortune(today, { birthDate, mbti: mbti || undefined })
      : null;
  const currentYear = today ? Number(today.slice(0, 4)) : null;

  return (
    <SplitLayout>
      <InputPanel label="내 정보">
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <BirthDateSelect
            value={birthDateParts}
            currentYear={currentYear}
            onChange={setBirthDateParts}
          />
          <label className="block space-y-1">
            <span className="text-[13px] font-semibold text-zinc-500">
              MBTI (선택)
            </span>
            <select
              value={mbti}
              onChange={(e) => setMbti(e.target.value as Mbti | "")}
              className="field"
            >
              <option value="">선택 안 함</option>
              {MBTI_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>
          <p className="text-xs text-zinc-500">
            입력한 생년월일과 MBTI는 이 화면에서만 쓰이고 어디에도 저장되지 않습니다.
          </p>
        </form>
        <FunDisclaimer />
      </InputPanel>

      <ResultPane>
        {fortune && today ? (
          <div className="rounded-card space-y-3 bg-ink p-5 text-white lg:p-7">
            <p className="text-sm text-zinc-300">
              {formatDateKo(today)} · {fortune.chineseZodiac} ·{" "}
              {fortune.westernZodiac}
              {mbti && ` · ${mbti}`}
            </p>
            <h2 className="text-lg font-bold">오늘의 번호</h2>
            <NumberLinks numbers={fortune.numbers} size="xl" />
            <SaveTicketButton numbers={fortune.numbers} variant="chip-dark" />
            <p className="text-xs text-zinc-400">
              같은 날 같은 정보를 넣으면 같은 번호가 나오고, 날짜가 바뀌면
              번호도 바뀝니다.
            </p>
          </div>
        ) : (
          <ResultPlaceholder text="생년월일을 넣으면 오늘의 번호가 나옵니다." />
        )}
      </ResultPane>
    </SplitLayout>
  );
}

/** 오늘 날짜는 브라우저에서만 읽는다 (정적 HTML 에 빌드 날짜가 박히지 않도록) */
function useTodayKst(): string | null {
  return useSyncExternalStore(
    subscribeNothing,
    () => todayKst(new Date()),
    () => null,
  );
}

const subscribeNothing = () => () => {};

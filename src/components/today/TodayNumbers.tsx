"use client";

import { useState, useSyncExternalStore } from "react";
import { FunDisclaimer } from "@/components/FunDisclaimer";
import { NumberLinks } from "@/components/NumberLinks";
import { formatDateKo } from "@/lib/format";
import { todayKst } from "@/lib/date";
import { isValidBirthDate, MBTI_TYPES, todayFortune, type Mbti } from "@/lib/fortune";

const MIN_BIRTH_DATE = "1920-01-01";

export function TodayNumbers() {
  const today = useTodayKst();
  const [birthDate, setBirthDate] = useState("");
  const [mbti, setMbti] = useState<Mbti | "">("");
  const fortune = today && isValidBirthDate(birthDate) ? todayFortune(today, { birthDate, mbti: mbti || undefined }) : null;

  return (
    <div className="space-y-6">
      <form className="space-y-4 rounded-2xl border border-zinc-200 p-4" onSubmit={(e) => e.preventDefault()}>
        <label className="block space-y-1">
          <span className="text-sm font-semibold text-zinc-700">생년월일</span>
          <input
            type="date"
            required
            min={MIN_BIRTH_DATE}
            max={today ?? undefined}
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            className="block w-full rounded-md border border-zinc-300 px-3 py-2"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm font-semibold text-zinc-700">MBTI (선택)</span>
          <select
            value={mbti}
            onChange={(e) => setMbti(e.target.value as Mbti | "")}
            className="block w-full rounded-md border border-zinc-300 px-3 py-2"
          >
            <option value="">선택 안 함</option>
            {MBTI_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>
        <p className="text-xs text-zinc-500">입력한 정보는 이 화면에서만 쓰이고 어디에도 저장되지 않습니다.</p>
      </form>

      {fortune && today ? (
        <section aria-live="polite" className="space-y-3 rounded-2xl bg-zinc-900 p-5 text-white">
          <p className="text-sm text-zinc-300">
            {formatDateKo(today)} · {fortune.chineseZodiac} · {fortune.westernZodiac}
            {mbti && ` · ${mbti}`}
          </p>
          <h2 className="text-lg font-bold">오늘의 번호</h2>
          <NumberLinks numbers={fortune.numbers} size="lg" />
          <p className="text-xs text-zinc-400">같은 날 같은 정보를 넣으면 같은 번호가 나오고, 날짜가 바뀌면 번호도 바뀝니다.</p>
        </section>
      ) : (
        <p className="text-center text-sm text-zinc-500">생년월일을 넣으면 오늘의 번호가 나옵니다.</p>
      )}
      <FunDisclaimer />
    </div>
  );
}

/** 오늘 날짜는 브라우저에서만 읽는다 (정적 HTML 에 빌드 날짜가 박히지 않도록) */
function useTodayKst(): string | null {
  return useSyncExternalStore(subscribeNothing, () => todayKst(new Date()), () => null);
}

const subscribeNothing = () => () => {};

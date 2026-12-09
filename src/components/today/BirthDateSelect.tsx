import { birthDays, birthMonths, birthYears, type BirthDateParts, updateBirthDate } from "@/lib/birthDate";

interface BirthDateSelectProps {
  value: BirthDateParts;
  currentYear: number | null;
  onChange: (value: BirthDateParts) => void;
}

const SELECT_CLASS = "block w-full min-w-0 rounded-md border border-zinc-300 bg-white px-2 py-2";

/**
 * 생년월일을 년·월·일 셀렉트로 받는다.
 * 모바일 Safari 의 기본 날짜 입력칸은 너비를 넘치고 변경이 반영되지 않는 경우가 있어 쓰지 않는다.
 */
export function BirthDateSelect({ value, currentYear, onChange }: BirthDateSelectProps) {
  const fields = [
    { key: "year", label: "년", options: currentYear ? birthYears(currentYear) : [] },
    { key: "month", label: "월", options: birthMonths() },
    { key: "day", label: "일", options: birthDays(value) },
  ] as const;

  return (
    <fieldset className="space-y-1">
      <legend className="text-sm font-semibold text-zinc-700">생년월일</legend>
      <div className="grid grid-cols-[1.4fr_1fr_1fr] gap-2">
        {fields.map(({ key, label, options }) => (
          <select
            key={key}
            aria-label={`태어난 ${label}`}
            value={value[key]}
            onChange={(e) => onChange(updateBirthDate(value, { [key]: e.target.value }))}
            className={SELECT_CLASS}
          >
            <option value="">{label}</option>
            {options.map((n) => (
              <option key={n} value={String(n)}>
                {n}
                {label}
              </option>
            ))}
          </select>
        ))}
      </div>
    </fieldset>
  );
}

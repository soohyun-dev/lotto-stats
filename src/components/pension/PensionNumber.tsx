const SIZE = {
  sm: { digit: "h-7 w-6 text-sm rounded-md", group: "h-7 px-2 text-xs" },
  md: { digit: "h-9 w-8 text-base rounded-lg", group: "h-9 px-2.5 text-sm" },
  lg: { digit: "h-10 w-8 text-lg rounded-lg sm:h-12 sm:w-10 sm:text-xl", group: "h-10 px-3 text-sm sm:h-12 sm:text-base" },
} as const;

interface PensionNumberProps {
  /** 조. 없으면(보너스 번호) "각 조"로 표시 */
  group: number | null;
  number: string;
  size?: keyof typeof SIZE;
  /** 끝에서부터 이 자리 수만 강조 (번호 확인 결과용). 지정하지 않으면 모두 강조 */
  highlightSuffix?: number;
  /** 조도 맞았는지 (highlightSuffix 와 함께 쓴다) */
  groupMatched?: boolean;
}

/** 연금복권 번호: 조 + 6자리 */
export function PensionNumber({ group, number, size = "md", highlightSuffix, groupMatched }: PensionNumberProps) {
  const s = SIZE[size];
  const isHighlighted = (index: number) => highlightSuffix === undefined || index >= number.length - highlightSuffix;
  const groupOn = highlightSuffix === undefined || groupMatched;
  return (
    <span className="inline-flex items-center gap-1">
      <span className="sr-only">{`${group === null ? "각 조" : `${group}조`} ${number}`}</span>
      <span
        className={`inline-flex shrink-0 items-center rounded-full font-bold ${s.group} ${groupOn ? "bg-ink text-white" : "border border-zinc-300 bg-white text-zinc-500"}`}
        aria-hidden="true"
      >
        {group === null ? "각 조" : `${group}조`}
      </span>
      {[...number].map((digit, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={`num inline-flex shrink-0 items-center justify-center font-bold ${s.digit} ${
            isHighlighted(i) ? "bg-brand-soft text-brand-strong" : "border border-zinc-300 bg-white text-zinc-500"
          }`}
        >
          {digit}
        </span>
      ))}
    </span>
  );
}

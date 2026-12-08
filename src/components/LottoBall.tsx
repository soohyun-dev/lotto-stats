import { ballColor } from "@/lib/lotto/ballColor";

const SIZE_CLASS = {
  sm: "h-7 w-7 text-xs",
  md: "h-9 w-9 text-sm",
  lg: "h-9 w-9 text-sm sm:h-11 sm:w-11 sm:text-base",
} as const;

interface LottoBallProps {
  number: number;
  size?: keyof typeof SIZE_CLASS;
  /** false 면 흐리게(맞추지 못한 번호 표시용) */
  highlighted?: boolean;
}

export function LottoBall({ number, size = "md", highlighted = true }: LottoBallProps) {
  const color = ballColor(number);
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold tabular-nums ${SIZE_CLASS[size]} ${highlighted ? "" : "opacity-30"}`}
      style={{ backgroundColor: color.background, color: color.text }}
    >
      {number}
    </span>
  );
}

interface BallRowProps {
  numbers: readonly number[];
  bonus?: number;
  size?: LottoBallProps["size"];
  /** 지정하면 이 번호들만 강조 */
  highlight?: readonly number[];
}

export function BallRow({ numbers, bonus, size, highlight }: BallRowProps) {
  const isHighlighted = (n: number) => !highlight || highlight.includes(n);
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {numbers.map((n) => (
        <LottoBall key={n} number={n} size={size} highlighted={isHighlighted(n)} />
      ))}
      {bonus !== undefined && (
        <>
          <span className="px-0.5 text-zinc-400" aria-label="보너스">+</span>
          <LottoBall number={bonus} size={size} highlighted={isHighlighted(bonus)} />
        </>
      )}
    </div>
  );
}

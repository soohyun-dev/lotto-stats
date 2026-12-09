/** 자리 × 숫자 출현 횟수 표. 칸 색이 진할수록 많이 나온 숫자(한 색의 명도 단계). 숫자를 함께 적어 색만으로 읽지 않게 한다 */
export function DigitHeatmap({ table }: { table: number[][] }) {
  const values = table.flat();
  const min = Math.min(...values);
  const max = Math.max(...values);
  const strength = (n: number) => (max === min ? 0.3 : (n - min) / (max - min));
  const positions = ["첫째", "둘째", "셋째", "넷째", "다섯째", "여섯째"];
  return (
    <div className="overflow-x-auto">
      <table className="num w-full min-w-[520px] border-separate border-spacing-0.5 text-center text-sm">
        <caption className="sr-only">1등 번호 자리별 숫자 출현 횟수</caption>
        <thead>
          <tr className="text-xs text-zinc-500">
            <th scope="col" className="w-16 py-1 text-left font-medium">자리</th>
            {Array.from({ length: 10 }, (_, digit) => (
              <th key={digit} scope="col" className="py-1 font-semibold">{digit}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.map((row, position) => {
            const top = Math.max(...row);
            return (
              <tr key={position}>
                <th scope="row" className="py-1 text-left text-xs font-medium text-zinc-600">{positions[position]}</th>
                {row.map((count, digit) => (
                  <td
                    key={digit}
                    className={`rounded-md py-2 ${count === top ? "font-bold" : ""}`}
                    style={{ backgroundColor: `color-mix(in oklab, var(--color-brand) ${Math.round(8 + strength(count) * 52)}%, white)` }}
                  >
                    {count}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

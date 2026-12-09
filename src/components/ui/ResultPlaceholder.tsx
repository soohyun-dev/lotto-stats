/** 결과가 아직 없을 때 결과 자리에 보여 주는 점선 상자 */
export function ResultPlaceholder({ text }: { text: string }) {
  return (
    <div className="rounded-card grid min-h-40 place-items-center border-2 border-dashed border-zinc-300 p-6 text-center text-sm text-zinc-500 lg:min-h-[420px]">
      {text}
    </div>
  );
}

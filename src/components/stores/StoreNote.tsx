/** 판매점 화면 공통 안내 */
export function StoreNote({ firstRound, lastRound }: { firstRound: number; lastRound: number }) {
  return (
    <p className="text-xs leading-relaxed text-zinc-500">
      동행복권이 공개한 {firstRound}회~{lastRound}회 1등 당첨 판매점 기준입니다(그 전 회차는 공개되지 않음). 판매점이나
      지역에 따라 당첨 확률이 달라지지는 않으며, 1등이 많이 나온 곳은 그만큼 복권이 많이 팔린 곳입니다. 폐점한 판매점도
      기록으로 남겨 두었고, 주소는 현재 주소(없으면 당첨 당시 주소)입니다.
    </p>
  );
}

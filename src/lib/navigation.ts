export type NavIconName =
  | "home" | "list" | "bookmark" | "compare" | "store" | "pension" | "trophy" | "check" | "chart" | "simulator" | "sun" | "moon" | "sliders" | "won";

export interface NavItem {
  href: string;
  label: string;
  icon: NavIconName;
  /** 모바일 하단 탭에 쓸 짧은 이름. 있으면 하단 탭에 나온다 */
  tab?: string;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    title: "당첨 정보",
    items: [
      { href: "/", label: "홈", icon: "home", tab: "홈" },
      { href: "/round", label: "최근 당첨번호", icon: "list", tab: "당첨번호" },
      { href: "/my", label: "내 번호", icon: "bookmark" },
      { href: "/compare", label: "회차 비교", icon: "compare" },
      { href: "/ranking", label: "역대 당첨금 순위", icon: "trophy" },
      { href: "/store", label: "1등 판매점", icon: "store" },
    ],
  },
  {
    title: "분석",
    items: [
      { href: "/simulator", label: "1회부터 샀다면?", icon: "simulator", tab: "시뮬레이터" },
      { href: "/stats", label: "번호 통계", icon: "chart", tab: "통계" },
      { href: "/check", label: "내 번호 1등 이력", icon: "check" },
    ],
  },
  {
    title: "연금복권720+",
    items: [
      { href: "/pension", label: "연금복권 당첨번호", icon: "pension" },
      { href: "/pension/check", label: "연금복권 당첨 확인", icon: "check" },
      { href: "/pension/stats", label: "연금복권 통계", icon: "chart" },
    ],
  },
  {
    title: "재미로 뽑기",
    items: [
      { href: "/today", label: "오늘의 번호", icon: "sun" },
      { href: "/dream", label: "꿈해몽 번호", icon: "moon" },
      { href: "/generator", label: "조건 추천", icon: "sliders" },
    ],
  },
  {
    title: "도구",
    items: [{ href: "/tax", label: "당첨금 실수령액", icon: "won" }],
  },
];

export const BOTTOM_TABS = NAV_GROUPS.flatMap((g) => g.items).filter((item) => item.tab);

/** 현재 주소가 메뉴 항목에 속하는지. 홈은 정확히 "/" 일 때만, 나머지는 하위 경로까지 포함 */
export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

const ALL_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

/** 현재 주소에 해당하는 메뉴 항목 하나. 여러 개가 맞으면(/pension 과 /pension/check) 가장 구체적인 것 */
export function activeNavHref(pathname: string): string | null {
  const matches = ALL_ITEMS.filter((item) => isActivePath(pathname, item.href));
  return matches.reduce<string | null>((best, item) => (!best || item.href.length > best.length ? item.href : best), null);
}

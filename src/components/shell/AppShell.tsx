"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { LogoMark } from "@/components/LogoMark";
import { activeNavHref, BOTTOM_TABS, NAV_GROUPS } from "@/lib/navigation";
import { SITE_NAME } from "@/lib/site";
import { DataStatus, type DataStatusProps } from "./DataStatus";
import { MenuIcon, NavIcon } from "./NavIcon";

const SIDEBAR_WIDTH_CLASS = "w-[248px]";

interface AppShellProps {
  dataStatus: DataStatusProps;
  children: ReactNode;
}

/**
 * 데스크톱: 왼쪽 고정 사이드바 + 전체 너비 본문.
 * 모바일: 상단 로고, 하단 탭, "전체" 를 누르면 왼쪽에서 메뉴 서랍이 열린다.
 */
export function AppShell({ dataStatus, children }: AppShellProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  useDrawerEffects(drawerOpen, closeDrawer);

  return (
    <div className="min-h-dvh">
      {drawerOpen && (
        <button
          type="button"
          aria-label="메뉴 닫기"
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={closeDrawer}
        />
      )}
      <aside
        id="side-nav"
        aria-label="전체 메뉴"
        className={`fixed inset-y-0 left-0 z-50 flex ${SIDEBAR_WIDTH_CLASS} flex-col border-r border-line bg-white transition-[transform,visibility] duration-200 lg:translate-x-0 ${drawerOpen ? "translate-x-0" : "-translate-x-full max-lg:invisible"}`}
      >
        <Link href="/" onClick={closeDrawer} className="press flex items-center gap-2.5 px-5 pt-5 pb-4">
          <LogoMark size={36} />
          <span className="text-[17px] font-bold whitespace-nowrap">{SITE_NAME}</span>
        </Link>
        <nav aria-label="주요 메뉴" className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-3 pb-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.title}>
              <p className="px-3 pb-1.5 text-xs font-semibold text-zinc-500">{group.title}</p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const active = item.href === activeNavHref(pathname);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={closeDrawer}
                        aria-current={active ? "page" : undefined}
                        className={`press flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[15px] font-semibold ${active ? "bg-canvas text-ink" : "text-zinc-500 hover:bg-zinc-50 hover:text-ink"}`}
                      >
                        <NavIcon name={item.icon} active={active} />
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
        <DataStatus {...dataStatus} />
      </aside>

      <div className="lg:pl-[248px]">
        <MobileTopBar />
        {children}
      </div>

      <BottomTabs pathname={pathname} drawerOpen={drawerOpen} onMenu={() => setDrawerOpen((open) => !open)} />
    </div>
  );
}

function MobileTopBar() {
  return (
    <div className="flex items-center px-5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-1 lg:hidden">
      <Link href="/" className="press flex items-center gap-2">
        <LogoMark size={30} />
        <span className="text-base font-bold">{SITE_NAME}</span>
      </Link>
    </div>
  );
}

interface BottomTabsProps {
  pathname: string;
  drawerOpen: boolean;
  onMenu: () => void;
}

function BottomTabs({ pathname, drawerOpen, onMenu }: BottomTabsProps) {
  const tabClass = "press flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium";
  return (
    <nav
      aria-label="하단 메뉴"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 backdrop-blur lg:hidden"
    >
      <ul className="flex px-2 pt-1 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        {BOTTOM_TABS.map((item) => {
          const active = !drawerOpen && item.href === activeNavHref(pathname);
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`${tabClass} ${active ? "text-ink" : "text-zinc-500"}`}
              >
                <NavIcon name={item.icon} active={active} />
                {item.tab}
              </Link>
            </li>
          );
        })}
        <li className="flex-1">
          <button
            type="button"
            onClick={onMenu}
            aria-expanded={drawerOpen}
            aria-controls="side-nav"
            className={`${tabClass} w-full ${drawerOpen ? "text-ink" : "text-zinc-500"}`}
          >
            <MenuIcon open={drawerOpen} />
            전체
          </button>
        </li>
      </ul>
    </nav>
  );
}

/** 서랍이 열려 있는 동안 뒤 화면 스크롤을 막고, Esc 로 닫는다 */
function useDrawerEffects(open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);
}

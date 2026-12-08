import Link from "next/link";
import { NAV_ITEMS, SITE_NAME } from "@/lib/site";
import { LogoMark } from "./LogoMark";

export function SiteHeader() {
  return (
    <header className="border-b border-zinc-200 bg-white">
      <div className="mx-auto max-w-3xl px-4">
        <div className="flex h-14 items-center">
          <Link href="/" className="flex items-center gap-2 text-lg font-bold text-zinc-900">
            <LogoMark size={28} />
            {SITE_NAME}
          </Link>
        </div>
        <nav aria-label="주요 메뉴" className="-mx-4 overflow-x-auto px-4 pb-2">
          <ul className="flex gap-1 whitespace-nowrap text-sm">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="block rounded-full px-3 py-1.5 text-zinc-700 hover:bg-zinc-100">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}

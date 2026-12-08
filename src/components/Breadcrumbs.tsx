import Link from "next/link";
import { JsonLd } from "./JsonLd";
import { breadcrumbJsonLd } from "@/lib/structuredData";

export interface Crumb {
  name: string;
  path: string;
}

/** 화면에 보이는 이동 경로 + 같은 내용의 BreadcrumbList 구조화 데이터 */
export function Breadcrumbs({ trail }: { trail: Crumb[] }) {
  const items = [{ name: "홈", path: "/" }, ...trail];
  return (
    <nav aria-label="이동 경로" className="text-xs text-zinc-500">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={item.path} className="flex items-center gap-1">
              {isLast ? (
                <span aria-current="page">{item.name}</span>
              ) : (
                <>
                  <Link href={item.path} className="hover:underline">
                    {item.name}
                  </Link>
                  <span aria-hidden="true">›</span>
                </>
              )}
            </li>
          );
        })}
      </ol>
      <JsonLd data={breadcrumbJsonLd(trail)} />
    </nav>
  );
}

import Link from "next/link";
import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  as?: "section" | "div" | "article";
}

/** 회색 바탕 위 흰 카드 */
export function Card({ children, className = "", as: Tag = "section" }: CardProps) {
  return <Tag className={`rounded-card min-w-0 bg-white p-5 lg:p-6 ${className}`}>{children}</Tag>;
}

interface CardTitleProps {
  title: string;
  /** 오른쪽 "더보기" 링크 */
  action?: { href: string; label: string };
  as?: "h2" | "h3";
}

export function CardTitle({ title, action, as: Heading = "h2" }: CardTitleProps) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <Heading className="text-[17px] font-bold">{title}</Heading>
      {action && (
        <Link href={action.href} className="press shrink-0 text-sm font-semibold text-zinc-500 hover:text-ink">
          {action.label} ›
        </Link>
      )}
    </div>
  );
}

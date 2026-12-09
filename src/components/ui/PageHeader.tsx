import type { ReactNode } from "react";

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  /** 제목 오른쪽(데스크톱)·아래(모바일)에 둘 요소 */
  aside?: ReactNode;
}

export function PageHeader({ eyebrow, title, description, aside }: PageHeaderProps) {
  return (
    <header className="mb-6 flex flex-col gap-3 lg:mb-8 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-3xl">
        {eyebrow && <p className="text-sm font-semibold text-brand-strong">{eyebrow}</p>}
        <h1 className="mt-1 text-[26px] leading-tight font-bold tracking-tight lg:text-[32px]">{title}</h1>
        {description && <div className="mt-2 text-[15px] leading-relaxed text-zinc-500">{description}</div>}
      </div>
      {aside}
    </header>
  );
}

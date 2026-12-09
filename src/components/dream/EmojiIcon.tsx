import Image from "next/image";

interface EmojiIconProps {
  src: string;
  size: number;
  className?: string;
}

/** Fluent Emoji SVG 아이콘. 옆에 이름 글자가 함께 있으므로 장식(alt="")으로 둔다 */
export function EmojiIcon({ src, size, className = "" }: EmojiIconProps) {
  return <Image src={src} alt="" width={size} height={size} unoptimized className={`shrink-0 ${className}`} />;
}

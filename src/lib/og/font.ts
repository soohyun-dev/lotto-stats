import { readFile } from "node:fs/promises";
import path from "node:path";

const FONT_PATH = path.join(process.cwd(), "assets/fonts/NotoSansKR-Bold.otf");

let cached: Promise<Buffer> | null = null;

/** OG 이미지용 한글 폰트 (KS X 1001 한글 2,350자 + ASCII 서브셋) */
export function loadOgFont() {
  cached ??= readFile(FONT_PATH);
  return cached;
}

export async function ogFontOptions() {
  return [{ name: "NotoSansKR", data: await loadOgFont(), weight: 700 as const, style: "normal" as const }];
}

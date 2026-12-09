import { readFile } from "node:fs/promises";
import path from "node:path";

/** public 폴더의 SVG 를 OG 이미지에 넣을 data URI 로 읽는다 (빌드 때만 실행) */
export async function publicSvgDataUri(publicPath: string): Promise<string> {
  const svg = await readFile(path.join(process.cwd(), "public", publicPath));
  return `data:image/svg+xml;base64,${svg.toString("base64")}`;
}

import { adsTxt } from "@/lib/ads";

/** 게시자 ID 가 설정됐을 때만 ads.txt 를 내보낸다 */
export function GET() {
  const body = adsTxt();
  if (!body) return new Response("Not Found", { status: 404 });
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

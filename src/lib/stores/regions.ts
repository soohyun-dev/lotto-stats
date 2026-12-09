export interface Region {
  name: string;
  /** 주소에 쓰는 이름 (/store/seoul) */
  slug: string;
}

/** 시·도 (normalize.ts 의 regionOf 가 돌려주는 이름과 같다) */
export const REGIONS: Region[] = [
  { name: "서울", slug: "seoul" },
  { name: "경기", slug: "gyeonggi" },
  { name: "인천", slug: "incheon" },
  { name: "부산", slug: "busan" },
  { name: "대구", slug: "daegu" },
  { name: "광주·전남", slug: "gwangju-jeonnam" },
  { name: "대전", slug: "daejeon" },
  { name: "울산", slug: "ulsan" },
  { name: "세종", slug: "sejong" },
  { name: "강원", slug: "gangwon" },
  { name: "충북", slug: "chungbuk" },
  { name: "충남", slug: "chungnam" },
  { name: "전북", slug: "jeonbuk" },
  { name: "경북", slug: "gyeongbuk" },
  { name: "경남", slug: "gyeongnam" },
  { name: "제주", slug: "jeju" },
];

export function regionBySlug(slug: string): Region | undefined {
  return REGIONS.find((r) => r.slug === slug);
}

export function regionByName(name: string): Region | undefined {
  return REGIONS.find((r) => r.name === name);
}

# 로또 통계 연구소

로또 6/45 회차별 당첨번호·당첨금 조회, 번호 통계, 재미용 번호 추천을 제공하는 정적 웹사이트입니다.
핵심 기능은 **"내 번호로 1회부터 샀다면?" 시뮬레이터**입니다.

- 로그인·회원가입·사용자 DB 없음. 입력값은 브라우저 안에서만 계산하고 저장하지 않습니다.
- 서버 비용 0원: 빌드 시 정적 생성 + Vercel 무료 플랜. 시뮬레이터 등 계산은 모두 브라우저에서 합니다.
- 모든 추천 기능은 재미용이며 당첨 확률과 무관합니다.

## 페이지

| 경로 | 내용 |
| --- | --- |
| `/` | 최신 회차 당첨번호·1등 당첨금, 다음 추첨까지 남은 시간, 빈출 번호 TOP 10 |
| `/simulator` | 번호 6개로 1회부터(또는 최근 10년·태어난 해부터) 매주 1게임씩 샀을 때 결과 |
| `/simulator/{번호}[_10y\|_b1990]` | 공유 링크. 같은 결과와 OG 이미지 카드 |
| `/round` | 최근 10·20·30·50·100회 당첨번호 목록 |
| `/round/[회차]` | 당첨번호, 등수별 당첨자 수·당첨금, 이전·다음 회차 |
| `/my` | 내 번호 저장(이 기기 localStorage, 최대 20개)과 새 회차마다 당첨 결과·저장 후 성적 |
| `/compare?a=&b=` | 두 회차 번호·겹친 번호·당첨금·홀짝·합계 비교 |
| `/ranking` | 역대 1등 당첨금·당첨자 수·판매금액 순위 |
| `/pension`, `/pension/[회차]` | 연금복권720+ 최신·지난 회차 당첨번호, 등수별 당첨금·당첨 매수 |
| `/pension/check?group=&number=` | 연금복권 번호로 최신 회차 결과와 1회부터 매주 샀을 때 성적 |
| `/pension/stats` | 연금복권 1등 번호 자리별 숫자 빈도, 조별 1등 횟수 |
| `/store`, `/store/[시·도]` | 1등 당첨 판매점 순위(전체·시·도별), 지역별 1등 횟수, 자동·수동 비율, 회차별 1등 판매점 |
| `/number/[1~45]` | 번호별 출현 횟수·순위, 마지막 출현, 함께 자주 나온 번호 |
| `/stats` | 기간별 출현 순위, 미출현 번호, 번호 쌍, 홀짝·저고·합계·연속번호 분포 |
| `/check` | 내 조합이 과거 1·2등이었던 회차 |
| `/dream`, `/dream/[slug]` | 꿈해몽과 꿈마다 정해지는 번호 |
| `/today` | 생년월일·띠·별자리·MBTI와 오늘 날짜로 정해지는 번호 |
| `/generator` | 홀짝·합계·빈출 개수·연속번호 조건으로 조합 생성 |
| `/tax` | 당첨금 실수령액 계산기 |
| `/about` | 데이터 출처, 갱신 시점, 면책 |

## 기술 스택

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS 4 · Recharts · Vitest · GitHub Actions · Vercel

## 개발

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # 단위 테스트
npm run lint
npm run build        # 정적 생성 (최근 100회차·번호·꿈 페이지, 나머지 회차는 첫 방문 때 생성해 캐시)
```

## 데이터

`data/lotto.json` 에 1회부터 최신 회차까지 한 줄에 한 회차씩 저장합니다.

```json
{"round":1253,"date":"2026-12-05","numbers":[6,12,16,20,32,41],"bonus":18,
 "winners":[16,89,3799,167446,2664568],"prizes":[1681434985,50380075,1180265,50000,5000],"totalSales":115131506000}
```

- `winners` / `prizes`: 1~5등 당첨자 수와 1인당 당첨금(원). 당첨자가 없던 등수는 당첨금 0.

### 수집

공식 공개 API가 없어 동행복권 결과 페이지가 쓰는 내부 JSON 주소를 씁니다(비공식이라 바뀔 수 있음).

```bash
npm run fetch:full    # 1회~최신 전체를 새로 받기 (최초 1회, 호출 간 1초 대기)
npm run fetch:update  # 새 회차만 받아 뒤에 붙이기
```

- 응답이 JSON이 아니면(대기열·차단 페이지) 저장하지 않고 실패합니다.
- 번호 6개가 1~45의 서로 다른 수인지, 보너스가 겹치지 않는지, 회차가 빈틈없이 이어지는지 검증합니다.
- 동행복권 서버는 새 연결의 절반가량이 연결 단계에서 응답하지 않아, 짧은 연결 타임아웃으로 여러 번 재시도합니다.

### 1등 판매점

`data/stores.json` 에 262회(공개 첫 회차)부터의 1등 당첨 판매점을 저장합니다. 판매점 정보(`stores`)와 당첨 기록(`wins`: 회차·판매점·자동/수동/반자동)을 나눠 둡니다.

```bash
npm run fetch:stores  # 마지막으로 받은 회차 다음부터 lotto.json 최신 회차까지 (처음이면 262회부터, 약 20~40분)
```

- 시·도는 주소 첫 단어로 정합니다(응답의 지역 값은 옛 회차에서 비어 있거나 상세 주소가 들어 있음). 광주·전남은 2026년 통합으로 주소가 섞여 있어 하나로 묶습니다.
- 도로명 주소가 없는 옛 판매점은 당첨 당시 지번 주소를 씁니다.
- 중간에 실패해도 받은 회차까지는 저장하므로 다시 실행하면 이어 받습니다.

### 연금복권720+

`data/pension.json` 에 1회(2020-05-07)부터 한 줄에 한 회차씩 저장합니다(1등 조·번호, 보너스, 1~7등·보너스 당첨 매수).

```bash
npm run fetch:pension  # 전체 당첨번호(호출 1번) + 당첨 매수를 아직 안 받은 회차의 등수 정보(회차당 1번, 2초 간격)
```


`.github/workflows/update-lotto.yml` 이 매주 **토요일 22:00 KST**(추첨 20:35 직후)에 `fetch:update` → `fetch:stores` → `fetch:pension` → 테스트 → 바뀐 데이터 커밋을 합니다.
판매점·연금복권 수집이 실패해도 로또 당첨번호 갱신은 그대로 진행하고, 빠진 판매점 회차는 다음 실행 때 이어 받습니다.
당첨금 집계가 아직이면 그 회차는 저장하지 않고 **일요일 09:00 KST** 재시도 때 받습니다. 일요일에도 지난주 회차를 받지 못하면
(마지막 추첨일이 7일 넘게 지나면) 작업이 실패해 알림이 옵니다.
커밋이 올라가면 Vercel이 자동으로 다시 배포합니다. 실패하면 데이터를 건드리지 않고 작업이 실패하며
GitHub 알림이 옵니다. 사이트는 기존 데이터로 계속 동작합니다. Actions 탭에서 수동 실행(workflow_dispatch)도 할 수 있습니다.

## 배포 (Vercel)

1. vercel.com → Add New → Project → 이 GitHub 저장소 Import (설정은 기본값 그대로)
2. 직접 산 도메인을 연결하면 환경 변수 `NEXT_PUBLIC_SITE_URL=https://도메인` 을 넣습니다.
   넣지 않으면 Vercel 운영 도메인(`VERCEL_PROJECT_PRODUCTION_URL`)을 사이트맵·OG 주소에 씁니다.

- **main 브랜치만 배포합니다.** `vercel.json` 의 `ignoreCommand` 가 다른 브랜치(PR) push 의 빌드를 건너뜁니다.
  Hobby 플랜은 배포 저장 용량이 10GB 라 미리보기 배포까지 쌓이면 금방 찹니다. PR 검증은 GitHub Actions CI 로 합니다.

### 환경 변수

| 이름 | 설명 |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | 사이트 주소(선택). 사이트맵·canonical·OG 이미지 절대 주소에 사용 |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | 구글 서치콘솔 HTML 태그 확인 코드(content 값) |
| `NEXT_PUBLIC_NAVER_SITE_VERIFICATION` | 네이버 서치어드바이저 HTML 태그 확인 코드(content 값) |
| `NEXT_PUBLIC_BING_SITE_VERIFICATION` | 빙 웹마스터 도구 확인 코드(msvalidate.01 content 값) |
| `NEXT_PUBLIC_ADSENSE_CLIENT` | 애드센스 게시자 ID(`ca-pub-…`). 넣으면 사이트 확인 메타 태그·광고 스크립트·`/ads.txt` 가 켜짐 |
| `NEXT_PUBLIC_ADSENSE_SLOT` | 디스플레이 광고 단위 ID. 넣으면 `AdSlot` 자리에 광고 단위 표시 |
| `NEXT_PUBLIC_ADS_ENABLED` | `true` 면 광고 자리(`AdSlot`)를 표시. 기본은 숨김 |

## 검색엔진 등록

1. **구글 서치콘솔**: 속성 추가(URL 접두어) → HTML 태그 방식의 content 값을 `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` 에 넣고 재배포 → 확인 → Sitemaps 에 `sitemap.xml` 제출
2. **네이버 서치어드바이저**: 사이트 등록 → HTML 태그 content 값을 `NEXT_PUBLIC_NAVER_SITE_VERIFICATION` 에 넣고 재배포 → 확인 →
   요청 > 사이트맵 제출(`sitemap.xml`), RSS 제출(`rss.xml`)
3. **빙**: 웹마스터 도구에서 구글 서치콘솔 가져오기 또는 `NEXT_PUBLIC_BING_SITE_VERIFICATION`

## 광고 (Google AdSense)

1. 애드센스는 직접 소유한 도메인만 등록할 수 있습니다(`*.vercel.app` 불가). 도메인을 연결하고 `NEXT_PUBLIC_SITE_URL` 을 설정합니다.
2. adsense.google.com 에서 사이트를 추가하고, 받은 게시자 ID 를 `NEXT_PUBLIC_ADSENSE_CLIENT` 에 넣어 재배포합니다.
   사이트 확인 메타 태그와 `/ads.txt` 가 자동으로 나갑니다.
3. 승인 후 디스플레이 광고 단위를 만들어 `NEXT_PUBLIC_ADSENSE_SLOT`, `NEXT_PUBLIC_ADS_ENABLED=true` 를 넣습니다.
4. 유럽(EEA·영국) 방문자에게 광고를 보이려면 애드센스 > 개인 정보 보호 및 메시지에서 동의 메시지(CMP)를 켭니다.

## 설정 위치

- 세율·비과세 기준: `src/config/tax.ts` (동행복권 당첨자 안내 기준)
- 꿈해몽 데이터: `src/data/dreams.ts` — 항목을 추가하면 페이지와 사이트맵이 늘어납니다 (아이콘도 함께 지정, 빠지면 테스트 실패)
- 사이트 이름·메뉴·면책 문구: `src/lib/site.ts`

## 라이선스

- OG 이미지용 폰트: Noto Sans KR (SIL Open Font License 1.1, `assets/fonts/OFL.txt`)
- 꿈해몽 아이콘: [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji) (MIT, `public/icons/LICENSE-fluentui-emoji.txt`).
  `npm run icons:dreams` 로 다시 받을 수 있고, 꿈을 추가하면 `scripts/fetch-dream-icons.ts` 에 아이콘 이름을 함께 넣습니다.

/**
 * 꿈해몽 아이콘 받기: Microsoft Fluent Emoji (MIT 라이선스, 상업적 사용 가능)
 *   https://github.com/microsoft/fluentui-emoji
 * 받은 SVG 는 public/icons 에 커밋해 두고, 빌드·배포 때는 다시 받지 않는다.
 *
 * 사용: npm run icons:dreams
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { DREAM_CATEGORIES, DREAMS } from "../src/data/dreams";

const REPO = "microsoft/fluentui-emoji";
const RAW_BASE = `https://raw.githubusercontent.com/${REPO}/main`;
const LICENSE_URL = `${RAW_BASE}/LICENSE`;
const OUT_DIR = path.join(process.cwd(), "public", "icons");

/** 꿈 slug → Fluent Emoji 이름 (저장소 assets 폴더 이름) */
const DREAM_EMOJI: Record<string, string> = {
  pig: "Pig face",
  dragon: "Dragon",
  snake: "Snake",
  tiger: "Tiger face",
  cow: "Cow face",
  fish: "Fish",
  dog: "Dog face",
  bird: "Bird",
  ancestor: "Older person",
  president: "Crown",
  baby: "Baby bottle",
  celebrity: "Star-struck",
  "deceased-parent": "Dove",
  monk: "Prayer beads",
  "ex-lover": "Broken heart",
  "pregnant-woman": "Pregnant woman",
  fire: "Fire",
  water: "Droplet",
  sun: "Sun",
  moon: "Crescent moon",
  mountain: "Mountain",
  rainbow: "Rainbow",
  snow: "Snowflake",
  sea: "Water wave",
  money: "Money bag",
  gold: "Coin",
  shoes: "Running shoe",
  house: "House",
  car: "Automobile",
  ring: "Ring",
  flower: "Cherry blossom",
  "lottery-ticket": "Ticket",
  flying: "Wing",
  falling: "Parachute",
  "teeth-falling-out": "Tooth",
  "being-chased": "Footprints",
  crying: "Crying face",
  exam: "Memo",
  wedding: "Wedding",
  eating: "Fork and knife with plate",
};

const CATEGORY_EMOJI: Record<string, string> = {
  animal: "Paw prints",
  person: "Busts in silhouette",
  nature: "Deciduous tree",
  object: "Wrapped gift",
  action: "Sparkles",
};

const toFileStem = (emojiName: string) => emojiName.toLowerCase().replace(/\s+/g, "_");

/** 피부색이 있는 이모지는 Default 폴더 아래에 있다 */
function candidateUrls(emojiName: string): string[] {
  const dir = `${RAW_BASE}/assets/${encodeURIComponent(emojiName)}`;
  const stem = toFileStem(emojiName);
  return [`${dir}/Color/${stem}_color.svg`, `${dir}/Default/Color/${stem}_color_default.svg`];
}

async function downloadSvg(emojiName: string): Promise<string> {
  for (const url of candidateUrls(emojiName)) {
    const res = await fetch(url);
    if (res.ok) return res.text();
  }
  throw new Error(`아이콘을 찾지 못함: ${emojiName}`);
}

function assertMappingComplete() {
  const missingDreams = DREAMS.filter((d) => !DREAM_EMOJI[d.slug]).map((d) => d.slug);
  const missingCategories = DREAM_CATEGORIES.filter((c) => !CATEGORY_EMOJI[c.key]).map((c) => c.key);
  if (missingDreams.length || missingCategories.length) {
    throw new Error(`아이콘 지정이 빠짐: ${[...missingDreams, ...missingCategories].join(", ")}`);
  }
}

async function saveAll(dir: string, mapping: Record<string, string>) {
  await mkdir(dir, { recursive: true });
  for (const [key, emojiName] of Object.entries(mapping)) {
    await writeFile(path.join(dir, `${key}.svg`), await downloadSvg(emojiName));
    console.log(`  ${key} ← ${emojiName}`);
  }
}

async function main() {
  assertMappingComplete();
  await saveAll(path.join(OUT_DIR, "dreams"), DREAM_EMOJI);
  await saveAll(path.join(OUT_DIR, "dream-categories"), CATEGORY_EMOJI);
  const license = await (await fetch(LICENSE_URL)).text();
  await writeFile(path.join(OUT_DIR, "LICENSE-fluentui-emoji.txt"), `Fluent Emoji — https://github.com/${REPO}\n\n${license}`);
  console.log("완료");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

// Pulls the published site text and photos from Sanity into
//   src/content/site-content.json  (text)
//   src/content/site-images.json   (photos)
// Sanity holds one document per page section (see src/sanity/schemaTypes);
// this script turns them back into the two JSON files the site reads.
// Runs before every build (see "build" in package.json).
//
// Safe by design: if Sanity cannot be reached, or a document is missing, the
// committed JSON stays in place and the build carries on with that content.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const contentFile = path.join(root, "src/content/site-content.json");
const imagesFile = path.join(root, "src/content/site-images.json");

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "osagmjbj";
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
const apiVersion = "2025-02-19";

async function query(groq, params = {}) {
  const search = new URLSearchParams({ query: groq });
  for (const [key, value] of Object.entries(params)) {
    search.set(`$${key}`, JSON.stringify(value));
  }
  const url = `https://${projectId}.api.sanity.io/v${apiVersion}/data/query/${dataset}?${search}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`Sanity responded ${res.status}`);
  return (await res.json()).result;
}

// ---------------------------------------------------------------- text

// Remove Sanity's bookkeeping fields (_id, _type, _key, _rev...) so the JSON
// matches the shape the site code expects.
function clean(value) {
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === "object") {
    const out = {};
    for (const [key, child] of Object.entries(value)) {
      if (key.startsWith("_")) continue;
      out[key] = clean(child);
    }
    return out;
  }
  return value;
}

// Objects merge key by key, so a field that is empty in Sanity still falls back
// to the committed value. Arrays are replaced whole, so removing an item in the
// Studio really removes it from the site.
function merge(base, override) {
  if (override === undefined || override === null) return base;
  if (Array.isArray(override)) return override;
  if (typeof override === "object" && typeof base === "object" && base && !Array.isArray(base)) {
    const out = { ...base };
    for (const key of Object.keys(override)) out[key] = merge(base[key], override[key]);
    return out;
  }
  return override;
}

const SECTION_IDS = [
  "sectionHero",
  "sectionLife",
  "sectionWhy",
  "sectionDocumentary",
  "sectionEveryday",
  "sectionPathways",
  "sectionFaq",
  "sectionPeople",
  "sectionClosing",
  "settingsSite",
  "settingsPages",
];

// All published section documents, keyed by id. Drafts are ignored.
async function fetchSections() {
  const rows = await query("*[_id in $ids]", { ids: SECTION_IDS });
  return Object.fromEntries(rows.map((row) => [row._id, row]));
}

const pick = (source, keys) =>
  Object.fromEntries(
    keys.filter((key) => source?.[key] !== undefined).map((key) => [key, source[key]]),
  );

async function syncText(docs) {
  const fallback = JSON.parse(readFileSync(contentFile, "utf8"));
  if (!SECTION_IDS.some((id) => docs[id])) {
    console.warn("[sync-content] No published section documents yet. Using committed text.");
    return;
  }

  const d = docs;
  const remote = {
    site: pick(d.settingsSite, ["name", "title", "description", "shortDescription"]),
    nav: d.settingsSite?.nav,
    hero: pick(d.sectionHero, ["headline", "body"]),
    life: pick(d.sectionLife, ["headline", "paragraphs"]),
    why: pick(d.sectionWhy, ["headline", "paragraphs"]),
    documentary: pick(d.sectionDocumentary, ["kicker", "headline", "paragraphs", "cta"]),
    documentaryVideo: pick(d.sectionDocumentary, ["youtubeId"]),
    everyday: {
      ...pick(d.sectionEveryday, ["headline"]),
      categories: d.sectionEveryday?.cards?.map((card) => pick(card, ["title", "body"])),
    },
    pathways: {
      ...pick(d.sectionPathways, ["headline"]),
      items: d.sectionPathways?.items?.map((item) => pick(item, ["title", "paragraphs"])),
      plantMedicine: pick(d.sectionPathways?.plantMedicine, ["title", "body"]),
    },
    faq: pick(d.sectionFaq, ["items"]),
    people: pick(d.sectionPeople, ["headline", "profiles"]),
    closing: pick(d.sectionClosing, ["headline", "body", "cta"]),
    placeholders: pick(d.settingsPages, [
      "documentaryTitle",
      "documentaryBody",
      "conversationTitle",
      "conversationBody",
      "back",
    ]),
  };

  const next = merge(fallback, clean(remote));
  writeFileSync(contentFile, JSON.stringify(next, null, 2) + "\n");
  console.log(
    JSON.stringify(fallback) === JSON.stringify(next)
      ? "[sync-content] Site text is up to date with Sanity."
      : "[sync-content] Site text updated from Sanity.",
  );
}

// -------------------------------------------------------------- photos

// Every photo is served as a WebP scaled to at most this many pixels on its
// longest side. Originals of 3-4 MB made the first paint of each photo slow,
// and the layouts never show more than about this size on screen.
const MAX_EDGE = 2400;
const QUALITY = 85;

// Camera starting offsets for photos that have none (anything newly added in
// the Studio). Gentle moves in different directions, cycled by position.
const DRIFTS = [
  { x: "0%", y: "2%" },
  { x: "2.2%", y: "2%" },
  { x: "-2.2%", y: "-2%" },
  { x: "0%", y: "-2.2%" },
  { x: "-2.2%", y: "1.5%" },
  { x: "2.4%", y: "0%" },
];

const clamp01 = (n) => Math.min(1, Math.max(0, n));
const percent = (n) => `${Math.round(clamp01(n) * 1000) / 10}%`;

function resolvePhoto(photo, assets, fallback) {
  const asset = assets.get(photo?.image?.asset?._ref);
  const dimensions = asset?.metadata?.dimensions;
  if (!asset?.url || !dimensions || !photo.alt) return fallback;

  const crop = photo.image.crop ?? {};
  const left = crop.left ?? 0;
  const right = crop.right ?? 0;
  const top = crop.top ?? 0;
  const bottom = crop.bottom ?? 0;
  const cropWidth = 1 - left - right;
  const cropHeight = 1 - top - bottom;

  let width = Math.round(dimensions.width * cropWidth);
  let height = Math.round(dimensions.height * cropHeight);
  const params = [];

  if (left || right || top || bottom) {
    params.push(
      `rect=${Math.round(left * dimensions.width)},${Math.round(top * dimensions.height)},${width},${height}`,
    );
  }
  const longest = Math.max(width, height);
  if (longest > MAX_EDGE) {
    const scale = MAX_EDGE / longest;
    width = Math.round(width * scale);
    height = Math.round(height * scale);
    params.push(`w=${width}`, `h=${height}`, "fit=max");
  }
  params.push("fm=webp", `q=${QUALITY}`);

  // The focal point is stored against the whole image; the layout crops the
  // photo it is given, so express it relative to any crop the editor made.
  const hotspot = photo.image.hotspot;
  const position = hotspot
    ? `${percent((hotspot.x - left) / cropWidth)} ${percent((hotspot.y - top) / cropHeight)}`
    : "center";

  return {
    src: params.length ? `${asset.url}?${params.join("&")}` : asset.url,
    alt: photo.alt,
    width,
    height,
    position,
    ...(photo.drift?.x ? { drift: { x: photo.drift.x, y: photo.drift.y } } : {}),
  };
}

async function syncImages(docs) {
  const fallback = JSON.parse(readFileSync(imagesFile, "utf8"));
  if (!SECTION_IDS.some((id) => docs[id])) {
    console.warn("[sync-content] No published section documents yet. Using committed photos.");
    return;
  }

  const refs = new Set();
  (function collect(node) {
    if (Array.isArray(node)) return node.forEach(collect);
    if (node && typeof node === "object") {
      if (typeof node._ref === "string") refs.add(node._ref);
      Object.values(node).forEach(collect);
    }
  })(docs);

  const rows = await query(
    '*[_type == "sanity.imageAsset" && _id in $ids]{_id, url, metadata{dimensions{width, height}}}',
    { ids: [...refs] },
  );
  const assets = new Map(rows.map((row) => [row._id, row]));
  const slot = (photo, previous) => resolvePhoto(photo, assets, previous);

  const hero = (docs.sectionHero?.photos ?? [])
    .map((photo, index) => {
      const resolved = slot(photo, null);
      return resolved && { drift: DRIFTS[index % DRIFTS.length], ...resolved };
    })
    .filter(Boolean);

  const cards = docs.sectionEveryday?.cards ?? [];
  const items = docs.sectionPathways?.items ?? [];

  const next = {
    hero: hero.length >= 1 ? hero : fallback.hero,
    life: slot(docs.sectionLife?.photo, fallback.life),
    why: slot(docs.sectionWhy?.photo, fallback.why),
    documentary: slot(docs.sectionDocumentary?.photo, fallback.documentary),
    plantMedicine: slot(docs.sectionPathways?.plantMedicine?.photo, fallback.plantMedicine),
    people: slot(docs.sectionPeople?.photo, fallback.people),
    pathways: fallback.pathways.map((previous, i) => slot(items[i]?.photo, previous)),
    everyday: fallback.everyday.map((previous, i) => slot(cards[i]?.photo, previous)),
  };

  writeFileSync(imagesFile, JSON.stringify(next, null, 2) + "\n");
  console.log(
    JSON.stringify(fallback) === JSON.stringify(next)
      ? "[sync-content] Site photos are up to date with Sanity."
      : "[sync-content] Site photos updated from Sanity.",
  );
}

// ---------------------------------------------------------------- main

let docs = null;
try {
  docs = await fetchSections();
} catch (error) {
  console.warn(`[sync-content] Could not reach Sanity (${error.message}). Using committed content.`);
}

if (docs) {
  for (const [name, run] of [["text", syncText], ["photos", syncImages]]) {
    try {
      await run(docs);
    } catch (error) {
      console.warn(`[sync-content] Could not sync ${name} (${error.message}). Using committed ${name}.`);
    }
  }
}

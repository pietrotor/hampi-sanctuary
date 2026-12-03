// Site copy. The text lives in Sanity Studio (see src/sanity). `pnpm sync:content`
// writes the latest published version to src/content/site-content.json, and the
// build reads that file. The committed JSON is the fallback when Sanity is not
// reachable, so the build never depends on the network.
import content from "@/content/site-content.json";

export const site = content.site;
export const nav = content.nav;
export const hero = content.hero;
export const life = content.life;
export const why = content.why;
export const documentary = content.documentary;
export const everyday = content.everyday;
export const pathways = content.pathways;
export const faq = content.faq;
export const people = content.people;
export const closing = content.closing;
export const documentaryVideo = content.documentaryVideo;
export const placeholders = content.placeholders;

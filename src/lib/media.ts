// Site photography. The photos live in Sanity Studio ("Fotos del sitio").
// `pnpm sync:content` writes the latest published set to
// src/content/site-images.json, and the build reads that file. The committed
// JSON points at the files in public/photos and is the fallback when Sanity is
// not reachable, so the build never depends on the network.
import images from "@/content/site-images.json";

export type Photo = {
  src: string;
  alt: string;
  width: number;
  height: number;
  position?: string;
  /**
   * Where the hero camera starts, before it settles. A positive x begins
   * looking left of the subject; a positive y begins looking below it.
   */
  drift?: { x: string; y: string };
};

/**
 * The hero carousel, in the order the client set in the Studio. The first
 * photograph opens the page and is also the link-preview image.
 */
export const heroPhotos = images.hero as Photo[];

/** The wide view of the place, also used for link previews. */
export const heroSharePhoto = heroPhotos[0];

export const lifePhoto = images.life as Photo;
export const whyPhoto = images.why as Photo;
export const documentaryStill = images.documentary as Photo;
export const plantMedicinePhoto = images.plantMedicine as Photo;
export const peoplePhoto = images.people as Photo;

/** One per pathway, in the same order as the pathway text. */
export const pathwayPhotos = images.pathways as Photo[];

/** One per everyday category, in the same order as the category text. */
export const everydayCategoryPhotos = images.everyday as Photo[];

/** Every site photograph, once each — for the image sitemap. */
export const sitePhotos: Photo[] = [
  heroSharePhoto,
  ...heroPhotos,
  lifePhoto,
  whyPhoto,
  documentaryStill,
  ...everydayCategoryPhotos,
  ...pathwayPhotos,
  plantMedicinePhoto,
  peoplePhoto,
].filter(
  (photo, index, list) =>
    list.findIndex((entry) => entry.src === photo.src) === index,
);

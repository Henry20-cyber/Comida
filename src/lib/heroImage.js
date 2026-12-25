const HERO_PHOTO = "photo-1565299624946-b28f40a0ae38";

// Unsplash returns the original 1200x1450 crop; keeping that aspect ratio
// means object-cover reproduces the original hero crop at every breakpoint.
const HERO_ASPECT = 1450 / 1200;

function heroUrl(width) {
  const height = Math.round(width * HERO_ASPECT);
  return `https://images.unsplash.com/${HERO_PHOTO}?auto=format&fit=crop&w=${width}&h=${height}&q=60`;
}

function heroSrcSet(widths) {
  return widths.map((width) => `${heroUrl(width)} ${width}w`).join(", ");
}

export const HERO_MOBILE_SIZES =
  "(max-width: 380px) 67vw, (max-width: 480px) 73vw, 82vw";
export const HERO_DESKTOP_SIZES =
  "(max-width: 820px) 40vw, (max-width: 1050px) 38vw, 31vw";

// Cap the mobile candidates so high-DPR phones do not download the 1080w file.
export const HERO_MOBILE_SRCSET = heroSrcSet([360, 480, 600, 720]);
export const HERO_DESKTOP_SRCSET = heroSrcSet([360, 480, 720, 900, 1080]);
export const HERO_SRC = heroUrl(720);

function addPreload(id, media, srcSet, sizes) {
  if (document.getElementById(id)) return;

  const link = document.createElement("link");
  link.id = id;
  link.rel = "preload";
  link.as = "image";
  link.setAttribute("fetchpriority", "high");
  if (media) link.setAttribute("media", media);
  link.setAttribute("imagesrcset", srcSet);
  link.setAttribute("imagesizes", sizes);
  document.head.appendChild(link);
}

export function preloadHeroImage() {
  if (typeof document === "undefined") return;

  addPreload(
    "comida-hero-preload-mobile",
    "(max-width: 600px)",
    HERO_MOBILE_SRCSET,
    HERO_MOBILE_SIZES,
  );
  addPreload(
    "comida-hero-preload-desktop",
    "(min-width: 601px)",
    HERO_DESKTOP_SRCSET,
    HERO_DESKTOP_SIZES,
  );
}

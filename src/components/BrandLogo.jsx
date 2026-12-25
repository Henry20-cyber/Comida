import React from "react";

const logos = {
  light: {
    width: 370,
    height: 120,
    webpSrcSet:
      "/brand/comida-logo-light-185.webp 1x, /brand/comida-logo-light-370.webp 2x",
    pngSrc: "/brand/comida-logo-light-370.png",
    pngSrcSet:
      "/brand/comida-logo-light-185.png 1x, /brand/comida-logo-light-370.png 2x",
  },
  dark: {
    width: 300,
    height: 120,
    webpSrcSet:
      "/brand/comida-logo-dark-220.webp 1x, /brand/comida-logo-dark-300.webp 2x",
    pngSrc: "/brand/comida-logo-dark-300.png",
    pngSrcSet:
      "/brand/comida-logo-dark-220.png 1x, /brand/comida-logo-dark-300.png 2x",
  },
};

export default function BrandLogo({
  variant = "light",
  className = "",
  loading = "eager",
}) {
  const logo = logos[variant] || logos.light;

  return (
    <picture className="contents">
      <source type="image/webp" srcSet={logo.webpSrcSet} />
      <img
        src={logo.pngSrc}
        srcSet={logo.pngSrcSet}
        width={logo.width}
        height={logo.height}
        alt="Comida — Discover. Order. Enjoy."
        loading={loading}
        decoding="async"
        className={`comida-brand-logo block h-auto object-contain ${className || "w-[190px]"}`}
      />
    </picture>
  );
}

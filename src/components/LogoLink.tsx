"use client";

/**
 * Header logo — sengaja BUKAN next/link: klik logo harus selalu memuat
 * beranda. Navigasi paksa via location.assign kebal terhadap handler
 * klik lain (Lenis anchors / router) yang sebelumnya kadang menelan
 * klik pertama. Fallback href="/" tetap jalan tanpa JS.
 */
export default function LogoLink() {
  return (
    <a
      href="/"
      aria-label="SIDESTAGE — beranda"
      className="flex items-center"
      onClick={(e) => {
        e.preventDefault();
        window.location.assign("/");
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/wordmark-red.png" alt="SIDESTAGE" className="h-7 w-auto" />
    </a>
  );
}

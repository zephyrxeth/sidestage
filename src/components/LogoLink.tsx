"use client";

/**
 * Header logo — sengaja BUKAN next/link: klik logo harus selalu memuat
 * beranda. Navigasi paksa via location API kebal terhadap handler klik
 * lain (Lenis anchors / router) yang sebelumnya kadang menelan klik
 * pertama. Dari beranda sendiri pakai replace() supaya tidak menambah
 * entri riwayat ganda — tombol Back browser tetap berperilaku normal.
 * Fallback href="/" tetap jalan tanpa JS.
 */
import { useLang } from "./LangProvider";

export default function LogoLink() {
  const { t } = useLang();
  return (
    <a
      href="/"
      aria-label={t("nav.homeAria")}
      className="flex items-center max-md:min-h-[44px]"
      onClick={(e) => {
        e.preventDefault();
        if (window.location.pathname === "/") {
          window.location.replace("/");
        } else {
          window.location.assign("/");
        }
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/wordmark-red.png" alt="SIDESTAGE" className="h-7 w-auto" />
    </a>
  );
}

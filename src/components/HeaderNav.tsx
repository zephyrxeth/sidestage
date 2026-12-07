"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MENU_ITEMS } from "./HamburgerMenu";
import { useLang } from "./LangProvider";

/** Inline header navigation (md+). Same items as the hamburger menu, as plain text links. */
export default function HeaderNav() {
  const pathname = usePathname();
  const { locale, t } = useLang();
  return (
    <nav aria-label={t("nav.mainMenu")} className="header-nav hidden md:flex items-center gap-1 xl:gap-2">
      {MENU_ITEMS.map(({ href, ...labels }) => {
        const label = labels[locale];
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-4 py-2 text-sm font-normal whitespace-nowrap transition-colors ${
              active ? "bg-white/[0.07] text-white" : "text-zinc-300 hover:bg-white/[0.04] hover:text-white"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MENU_ITEMS } from "./HamburgerMenu";

/** Inline header navigation (md+). Same items as the hamburger menu, as plain text links. */
export default function HeaderNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Menu utama" className="header-nav hidden md:flex items-center gap-1 xl:gap-2">
      {MENU_ITEMS.map(({ href, label }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-3 py-1.5 text-sm font-semibold uppercase tracking-[0.08em] whitespace-nowrap transition-colors ${
              active ? "bg-white/10 text-white" : "text-zinc-300 hover:text-white"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

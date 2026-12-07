"use client";
import HamburgerMenu from "./HamburgerMenu";
import { useLang } from "./LangProvider";

export default function MobileDock() {
  const { t } = useLang();
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 px-3 pb-[calc(12px+env(safe-area-inset-bottom))]" aria-label={t("nav.mainMenu")}>
      <div className="flex justify-center">
        <HamburgerMenu direction="up" align="center" />
      </div>
    </nav>
  );
}

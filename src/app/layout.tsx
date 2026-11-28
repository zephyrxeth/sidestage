import type { Metadata } from "next";
import Link from "next/link";
import MobileDock from "@/components/MobileDock";
import HamburgerMenu from "@/components/HamburgerMenu";
import MotionShell from "@/components/MotionShell";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "SIDESTAGE — live music di kotamu", template: "%s · SIDESTAGE" },
  description: "Community-powered concert discovery for Indonesia. Find gigs, concerts and festivals by city, date and genre.",
};

export const viewport = { viewportFit: "cover" as const };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
        <head>
          <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("sidestage_theme");if(t==="light")document.documentElement.classList.add("light")}catch(e){}` }} />
        </head>
      <body className="bg-paper text-ink antialiased min-h-screen flex flex-col">
        <MotionShell />
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:top-2 focus:left-2 focus:rounded-xl focus:bg-red-500 focus:px-4 focus:py-2 focus:text-sm focus:font-bold">Langsung ke konten</a>
        {/* floating glass header pill — logo centered */}
        <header className="fixed top-3 inset-x-0 z-50 px-4">
          <div className="mx-auto flex items-center justify-center max-w-[560px] h-12 rounded-[22px] glass-strong border border-white/15 shadow-[0_12px_40px_rgba(0,0,0,0.5)] px-3">

            <Link href="/" className="flex items-center" aria-label="SIDESTAGE — beranda">
              <img src="/brand/wordmark-red.png" alt="SIDESTAGE" className="h-7 w-auto" />
            </Link>
            <div className="hidden sm:block absolute right-4">
              <HamburgerMenu direction="down" align="right" size="sm" />
            </div>
          </div>
        </header>
        <main id="main" className="flex-1 w-full pt-20 pb-6">{children}</main>

        {/* footer — spider lily full-bleed */}
        <footer className="relative overflow-hidden border-t border-red-900/40">
          <div className="absolute inset-0" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/footer-lily.jpg" alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(23,18,19,0.92) 0%, rgba(23,18,19,0.55) 45%, rgba(23,18,19,0.88) 100%)" }} />
            <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 70% 60% at 85% 100%, rgba(161,26,23,0.25), transparent 70%)" }} />
          </div>
          <div className="relative z-10 max-w-[1200px] mx-auto px-4 pt-16 pb-10">
            <div data-reveal className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
              <div>
                <img src="/brand/wordmark-red.png" alt="SIDESTAGE" className="h-12 w-auto drop-shadow-[0_4px_18px_rgba(161,26,23,0.45)]" />
                <p className="text-sm text-zinc-400 mt-4 max-w-[300px] leading-relaxed">Agenda live music komunitas — setiap listing punya sumber yang dicek manusia, bukan robot.</p>
              </div>
              <p className="stroke-text text-[13vw] sm:text-7xl uppercase font-black leading-none tracking-tighter select-none" aria-hidden="true">live<br className="sm:hidden" /> music</p>
            </div>

            <nav data-reveal style={{ "--reveal-delay": "120ms" } as React.CSSProperties} aria-label="Footer" className="mt-12 flex flex-wrap gap-2.5">
              {[
                { href: "/explore", label: "Jelajah" },
                { href: "/?type=gig", label: "Gig" },
                { href: "/?type=concert", label: "Konser" },
                { href: "/?type=festival", label: "Festival" },
                { href: "/request", label: "Request artis" },
                { href: "/submit", label: "Submit event" },
                { href: "/struk", label: "Make a List" },
                { href: "/login", label: "Masuk" },
              ].map(l => (
                <Link key={l.label} href={l.href} className="glass rounded-full px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-300 hover:text-red-300 hover:border-red-400/50 transition-colors">{l.label}</Link>
              ))}
            </nav>

            <hr className="border-white/10 my-8" />
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-zinc-500">© 2026 SIDESTAGE. All rights reserved.</p>
              <p className="text-[11px] text-zinc-500 max-w-xl leading-relaxed sm:text-right">Gig, konser &amp; festival dengan sumber tercatat. Poster © masing-masing promotor; pembelian tiket tetap di situs resmi mereka.</p>
            </div>
          </div>
        </footer>

        {/* mobile floating dock — hamburger menu */}
        <MobileDock />
        <div className="sm:hidden h-20" />
      </body>
    </html>
  );
}

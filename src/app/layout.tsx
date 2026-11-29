import type { Metadata } from "next";
import Link from "next/link";
import MobileDock from "@/components/MobileDock";
import HamburgerMenu from "@/components/HamburgerMenu";
import MotionShell from "@/components/MotionShell";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "SIDESTAGE — musik live di kota Anda", template: "%s · SIDESTAGE" },
  description: "Penemuan konser berbasis komunitas untuk Indonesia. Temukan gig, konser, dan festival berdasarkan kota, tanggal, dan genre.",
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

        {/* footer — clean di atas foto spider lily: brand kiri, kolom kanan,
            garis penanda di tepi atas, © kiri bawah + ikon sosial kanan bawah */}
        <footer className="footer-bg relative overflow-hidden border-t border-white/10">
          <div className="w-full px-4 sm:px-6 pt-14 grid gap-12 sm:grid-cols-[1fr_auto_auto]">
            <div data-reveal>
              <img src="/brand/wordmark-red.png" alt="SIDESTAGE" className="h-9 w-auto" />
            </div>
            <nav data-reveal style={{ "--reveal-delay": "100ms" } as React.CSSProperties} aria-label="Jelajah" className="sm:text-right">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 mb-4">Jelajah</p>
              <ul className="space-y-3">
                <li><Link href="/explore" className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 hover:text-red-300 transition-colors">Semua event</Link></li>
                <li><Link href="/?type=gig" className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 hover:text-red-300 transition-colors">Gig</Link></li>
                <li><Link href="/?type=concert" className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 hover:text-red-300 transition-colors">Konser</Link></li>
                <li><Link href="/?type=festival" className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 hover:text-red-300 transition-colors">Festival</Link></li>
              </ul>
            </nav>
            <nav data-reveal style={{ "--reveal-delay": "200ms" } as React.CSSProperties} aria-label="Komunitas" className="sm:text-right">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 mb-4">Komunitas</p>
              <ul className="space-y-3">
                <li><Link href="/request" className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 hover:text-red-300 transition-colors">Request artis</Link></li>
                <li><Link href="/submit" className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 hover:text-red-300 transition-colors">Submit event</Link></li>
                <li><Link href="/struk" className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 hover:text-red-300 transition-colors">Make a List</Link></li>
                <li><Link href="/login" className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 hover:text-red-300 transition-colors">Masuk / Login</Link></li>
              </ul>
            </nav>
          </div>
          <div className="w-full px-4 sm:px-6 mt-16 pb-10 flex flex-wrap items-center justify-between gap-5">
            <p className="text-xs text-zinc-500">© 2026 SIDESTAGE. All rights reserved.</p>
            <div className="flex items-center gap-5 text-zinc-400">
              <a href="#" aria-label="Instagram SIDESTAGE" className="hover:text-red-300 transition-colors"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg></a>
              <a href="#" aria-label="TikTok SIDESTAGE" className="hover:text-red-300 transition-colors"><svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/></svg></a>
              <a href="#" aria-label="X SIDESTAGE" className="hover:text-red-300 transition-colors"><svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg></a>
              <a href="#" aria-label="Threads SIDESTAGE" className="hover:text-red-300 transition-colors"><svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true"><text x="12" y="17.5" textAnchor="middle" fontSize="15" fontWeight="700" fill="currentColor">@</text></svg></a>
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

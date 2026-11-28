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

        {/* footer — spider lily, layout ala nubo: info di atas, foto utuh di bawah */}
        <footer className="relative overflow-hidden">
          <div className="absolute inset-0" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/footer-lily-hd.jpg" alt="" className="h-full w-full object-cover object-bottom max-sm:object-[70%_bottom]" />
            <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(23,18,19,0.6) 0%, rgba(23,18,19,0.15) 40%, rgba(23,18,19,0) 100%)" }} />
          </div>
          <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 pt-14 pb-10 min-h-[100vh] sm:min-h-[110vh] flex flex-col">
            <div data-reveal className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-8">
              <div>
                <img src="/brand/wordmark-red.png" alt="SIDESTAGE" className="h-10 w-auto drop-shadow-[0_4px_18px_rgba(161,26,23,0.45)]" />
                <p className="text-sm text-zinc-300 mt-4 max-w-[280px] leading-relaxed drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">Agenda live music komunitas — setiap listing punya sumber yang dicek manusia, bukan robot.</p>
                <p className="text-xs text-zinc-400 mt-5 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">© 2026 SIDESTAGE. All rights reserved.</p>
              </div>
              <div className="grid grid-cols-2 gap-10 sm:gap-16">
                <nav data-reveal style={{ "--reveal-delay": "100ms" } as React.CSSProperties} aria-label="Jelajah">
                  <p className="text-sm font-bold text-white mb-4 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">Jelajah</p>
                  <ul className="space-y-3">
                    {[["Semua event","/explore"],["Gig","/?type=gig"],["Konser","/?type=concert"],["Festival","/?type=festival"]].map(([l,h]) => (
                      <li key={l}><Link href={h} className="text-sm text-zinc-300 hover:text-white transition-colors drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">{l}</Link></li>
                    ))}
                  </ul>
                </nav>
                <nav data-reveal style={{ "--reveal-delay": "180ms" } as React.CSSProperties} aria-label="Komunitas">
                  <p className="text-sm font-bold text-white mb-4 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">Komunitas</p>
                  <ul className="space-y-3">
                    {[["Request artis","/request"],["Submit event","/submit"],["Make a List","/struk"],["Masuk","/login"]].map(([l,h]) => (
                      <li key={l}><Link href={h} className="text-sm text-zinc-300 hover:text-white transition-colors drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">{l}</Link></li>
                    ))}
                  </ul>
                </nav>
              </div>
            </div>
            <p className="relative z-10 mt-auto pt-10 text-[11px] text-zinc-400/80 max-w-2xl leading-relaxed drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">Poster © masing-masing promotor; pembelian tiket tetap di situs resmi mereka.</p>
          </div>
        </footer>

        {/* mobile floating dock — hamburger menu */}
        <MobileDock />
        <div className="sm:hidden h-20" />
      </body>
    </html>
  );
}

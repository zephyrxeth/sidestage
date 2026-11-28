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
            <img src="/brand/footer-lily-hd.jpg" alt="" className="h-full w-full object-cover object-bottom max-sm:object-[82%_bottom]" />
            <div className="sm:hidden absolute inset-0" style={{ background: "linear-gradient(to bottom, #171213 0%, rgba(23,18,19,0.75) 30%, rgba(23,18,19,0.15) 62%, rgba(23,18,19,0.6) 100%)" }} />
          </div>
          <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 pt-28 pb-10 min-h-[100vh] sm:min-h-[110vh] flex flex-col">
            <div data-reveal className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-8">
              <div>
                <img src="/brand/wordmark-red.png" alt="SIDESTAGE" className="h-10 w-auto drop-shadow-[0_4px_18px_rgba(161,26,23,0.45)]" />
                <p className="text-sm text-zinc-300 mt-4 max-w-[280px] leading-relaxed drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">Agendakan semuanya!</p>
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
            <div className="relative z-10 mt-auto pt-10 pb-6 flex flex-col gap-6">
              <p className="text-[11px] text-zinc-400/80 max-w-2xl leading-relaxed">Poster © masing-masing promotor; pembelian tiket tetap di situs resmi mereka.</p>
              <div className="flex items-center gap-4" aria-label="Media sosial">
                <a href="#" aria-label="Instagram" className="text-zinc-400 hover:text-red-300 transition-colors">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="17.6" cy="6.4" r="1.2" fill="currentColor" stroke="none"/></svg>
                </a>
                <a href="#" aria-label="X (Twitter)" className="text-zinc-400 hover:text-red-300 transition-colors">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18.24 2.25h3.31l-7.23 8.26L22.83 21.75h-6.66l-5.22-6.82-5.97 6.82H1.66l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z"/></svg>
                </a>
                <a href="#" aria-label="TikTok" className="text-zinc-400 hover:text-red-300 transition-colors">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 1 1-2.31-2.83v-3.5a6.37 6.37 0 1 0 5.76 6.33V8.75a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.18Z"/></svg>
                </a>
                <a href="#" aria-label="Threads" className="text-zinc-400 hover:text-red-300 transition-colors">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M16.2 11.13c-.09-.04-.18-.08-.27-.11-.16-2.93-1.75-4.6-4.42-4.62h-.03c-1.6 0-2.93.68-3.74 1.92l1.47 1.01c.61-.93 1.57-1.13 2.28-1.13h.02c.88.01 1.55.26 1.98.75.31.36.53.86.64 1.49-.75-.13-1.57-.17-2.45-.12-2.46.14-4.05 1.58-3.94 3.58.05.94.52 1.75 1.32 2.28.68.45 1.56.67 2.47.61 1.21-.07 2.16-.53 2.82-1.37.5-.64.82-1.47.96-2.52.75.45 1.3 1.04 1.61 1.75.52 1.22.55 3.22-1.08 4.85-1.44 1.44-3.17 2.06-5.79 2.08-2.91-.02-5.11-.95-6.54-2.77C2.62 18.51 1.92 16.1 1.9 13c.02-3.1.72-5.51 2.09-7.2C5.42 3.98 7.62 3.05 10.53 3.03c2.93.02 5.17.96 6.62 2.79.72.9 1.26 2.03 1.62 3.35l1.72-.46c-.43-1.57-1.09-2.92-1.99-4.03C16.7 2.44 14.04 1.26 10.54 1.24 7.16 1.26 4.55 2.4 2.78 4.62 1.14 6.68.29 9.47.27 13v.01c.02 3.53.87 6.32 2.51 8.38 1.77 2.22 4.38 3.36 7.76 3.38h.01c3.05-.02 5.19-.8 6.92-2.53 2.27-2.26 2.2-5.1 1.45-6.85-.53-1.24-1.54-2.25-2.92-2.9.14-.83.14-1.6 0-2.31.37-.11.73-.24 1.08-.4 2.06.76 3.36 2.24 3.94 4.44l1.75-.47c-.79-2.97-2.66-4.91-5.47-5.67.05-.62.04-1.2-.04-1.75l.36-.02Zm-4.6 4.68c-.66.04-1.35-.12-1.72-.36-.26-.17-.4-.38-.41-.64-.03-.66.5-1.36 2.02-1.45.18-.01.36-.02.53-.02.61 0 1.18.06 1.7.18-.24 1.75-1.05 2.21-2.12 2.29Z"/></svg>
                </a>
              </div>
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

import Link from "next/link";
import { Suspense } from "react";
import { searchEvents, cities, genres, siteStats, upcomingEvents, topDemandEvent } from "@/lib/queries";
import FilterForm from "@/components/FilterForm";
import EventCard from "@/components/EventCard";
import Marquee from "@/components/Marquee";
import StageBeams from "@/components/StageBeams";
import { CardSwap } from "@/components/CardSwap";

export const dynamic = "force-dynamic";

const PROMOTERS = [
  { name: "Djakarta Warehouse Project", logo: "/logos/dwp.png", url: "https://www.djakartawarehouseproject.com", tagline: "Festival EDM terbesar Jakarta" },
  { name: "Ismaya Live", logo: "/logos/ismayalive.svg", url: "https://www.ismayalive.com", tagline: "We The Fest, DWP" },
  { name: "Prambanan Jazz Festival", logo: "/logos/prambananjazz.png", url: "https://www.prambananjazz.com", tagline: "Jazz dengan latar candi, Yogyakarta" },
  { name: "Java Festival Production", logo: "/logos/jfp.png", url: "https://javafestivalproduction.com", tagline: "Joyland Festival & lainnya" },
  { name: "Pestapora", logo: "/logos/pestapora.svg", url: "https://pestapora.com", tagline: "Festival musik independen" },
  { name: "Soundrenaline", logo: "/logos/soundrenaline.png", url: "https://www.soundrenaline.id", tagline: "Festival musik alternatif" },
];

const CURATED_TICKER = [
  "THE LIVE TAKE: Christmas '26",
  "PORTURA EP SHOWCASE",
  "SUDDEN GIG",
  "Namboru Fest",
  "STAYIN' ALIVE! THE BEE GEES TRIBUTE: LIVE in Jakarta!",
  "Swaralaya Fest 2026",
  "CILEUNGSKY Space Party Festival: Mothership Edition",
  "Niaga on Festival 2026",
  "LOYAL GIGS: THE RUMJACKS LIVE IN BANDUNG",
  "A Classical Christmas Concert",
  "Ify Alyssa: Menata Extended Showcase",
  "Boyz II Men + Dewa19 Feat Ari Lasso Virzha Live in Jakarta",
  "KAVANA - SECOND ACT ASIA TOUR 2026 IN JAKARTA",
  "CLASSIC MATE MUSIC FESTIVAL",
  "LONG TIME NO FEST 2026",
  "SOUNIUM FEST VOL 3",
  "Bonenkai Festival 13",
  "Himasik Concert",
  "PSM VICTORY CONCERT x KPID AWARD 2026",
  "FMC-Festival Minggon Cilegon",
  "ROMPE ANNIVERSARY SPECIAL",
  "Live at Klymax: OFFSCRIPT",
  "Melody of The Jungle: Live Handpan With Aji Sang Aji",
  "Paskal Suraj Live - Electronic Music & Dance"
];

type SP = Promise<Record<string, string | undefined>>;

export default async function Home({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const q = sp.q || ""; const city = sp.city || ""; const genre = sp.genre || "";
  const type = sp.type || ""; const from = sp.from || ""; const to = sp.to || "";
  const events = searchEvents({ q, city, genre, type, from, to });
  const stats = siteStats();
  const upcoming = upcomingEvents(5);
  const demand = topDemandEvent();
  const chips = [
    { label: "Semua", v: "", icon: "★" },
    { label: "Gig", v: "gig", icon: "♪" },
    { label: "Konser", v: "concert", icon: "◉" },
    { label: "Festival", v: "festival", icon: "✷" },
  ];

  return (
    <div>
      {/* ── HERO ── */}
      <section className="hero-dark hero-grain hero-light-glow relative overflow-hidden" data-hero>
        <div className="min-h-[70vh] flex flex-col justify-center relative">
          <div className="absolute inset-0 z-0" data-hero-bg>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/hero-bg.jpg" alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(5,5,5,0.82) 0%, rgba(5,5,5,0.55) 45%, rgba(5,5,5,0.88) 100%)" }} />
            <div className="absolute inset-x-0 bottom-0 h-32" style={{ background: "linear-gradient(to top, rgba(5,5,5,1), rgba(5,5,5,0))" }} />
            <div className="absolute inset-0 opacity-60 mix-blend-screen pointer-events-none">
              <StageBeams overlay />
            </div>
          </div>
          <div className="relative z-10 mx-auto max-w-4xl px-4 pt-28 pb-16 text-center" data-hero-content>
            <p data-reveal className="text-[11px] uppercase tracking-[0.4em] text-red-400/80 font-bold">● Sedang tayang — semua kota</p>
            <h1 data-reveal style={{ "--reveal-delay": "90ms" } as React.CSSProperties} className="mt-5 font-black tracking-tighter leading-[0.85]">
              <span className="block text-[15vw] sm:text-9xl uppercase">
                <span className="stroke-text">Musik</span> <span className="text-zinc-100">live</span>
              </span>
              <span className="block text-[11vw] sm:text-8xl uppercase mt-1">
                <span className="text-zinc-100">di kota Anda</span>
              </span>
            </h1>
            <p data-reveal style={{ "--reveal-delay": "180ms" } as React.CSSProperties} className="mt-6 text-sm sm:text-base text-zinc-400 max-w-md mx-auto leading-relaxed">
              Gig, konser, dan festival — setiap cantuman memiliki sumber yang diperiksa oleh manusia, bukan robot.
            </p>
            <p data-reveal style={{ "--reveal-delay": "260ms" } as React.CSSProperties} className="mt-5 flex justify-center gap-3 flex-wrap text-xs font-bold uppercase tracking-wide">
              <span className="rounded-full glass px-3 py-1 text-zinc-300">{stats.events} acara terverifikasi</span>
              <span className="rounded-full glass px-3 py-1 text-zinc-300">{stats.cities} kota</span>
              <span className="rounded-full glass px-3 py-1 text-zinc-300">{stats.artists} artis penampil</span>
            </p>
            <form data-reveal style={{ "--reveal-delay": "340ms" } as React.CSSProperties} method="get" className="mt-7 max-w-2xl mx-auto glass rounded-2xl p-2 flex gap-2" aria-label="Cari acara">
              <input name="q" defaultValue={q} placeholder="Acara apa yang Anda cari?" aria-label="Cari acara" className="input !border-0 !bg-transparent flex-1" />
              <button className="btn shrink-0">Cari ✦</button>
            </form>
            <div data-reveal style={{ "--reveal-delay": "420ms" } as React.CSSProperties} className="mt-4 flex justify-center gap-2 flex-wrap">
              {chips.map(c => (
                <Link key={c.v} href={c.v ? `/?type=${c.v}` : "/"} className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wide transition ${type === c.v ? "bg-red-500 text-white" : "glass text-zinc-300 hover:border-red-400/50"}`}>
                  {c.icon} {c.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* diagonal glass ticker — promoter logos */}
        <div className="relative z-10 rotate-[-1.2deg] scale-105 rounded-xl py-3 glass-strong shadow-[0_8px_32px_rgba(239,68,68,0.25)] border border-red-500/40">
          <Marquee duration="110s">
            {[0, 1].map(rep => (
              <span key={rep} className="flex items-center gap-10 whitespace-nowrap pr-10" aria-hidden={rep === 1}>
                {PROMOTERS.map((p, i) => (
                  <span key={i} className="flex items-center gap-10">
                    <a href={p.url} target="_blank" rel="noopener noreferrer" title={`Buka situs ${p.name}`} aria-label={p.name}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.logo} alt={p.name} className="h-5 sm:h-6 w-auto object-contain opacity-80 hover:opacity-100 hover:scale-110 transition-all" loading="lazy" />
                    </a>
                    <span className="text-red-500/50 text-xs">◆</span>
                  </span>
                ))}
              </span>
            ))}
          </Marquee>
        </div>

        {/* scroll cue — ke agenda */}
        <a href="#lineup" className="scroll-cue relative z-10 mx-auto -mt-2 mb-5 flex w-max flex-col items-center gap-1 text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-400 hover:text-red-300 transition-colors" aria-label="Gulir ke agenda">
          Gulir
          <span aria-hidden="true">↓</span>
        </a>
      </section>

      {/* ── lineup marquee ── */}
      <div className="border-b border-zinc-800 bg-[#050505] py-4" id="lineup">
        <Marquee duration="200s">
          {["★", ...events.map(e => (e.artists || e.title).toUpperCase()), ...CURATED_TICKER].flatMap((label, i) => (
            <span key={i} className="text-base sm:text-lg font-extrabold whitespace-nowrap">
              <span className={label === "★" ? "text-red-500" : "text-zinc-600 hover:text-red-300 transition-colors"}>{label}</span>
              <span className="mx-4 text-red-600/60">✕</span>
            </span>
          ))}
        </Marquee>
      </div>

      {/* ── agenda: poster grid ── */}
      <div className="px-4 py-8 space-y-5 max-w-[1440px] mx-auto">
        <div data-reveal className="flex items-center justify-between flex-wrap gap-3">
          <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight">
            Agenda <span className="stroke-text">langsung</span>
          </h2>
          <FilterForm className="flex gap-2 flex-wrap">
            <select name="city" defaultValue={city} aria-label="Filter kota" className="input !w-auto text-xs py-1.5">
              <option value="">Semua kota</option>
              {cities().map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
            <select name="genre" defaultValue={genre} aria-label="Filter genre" className="input !w-auto text-xs py-1.5">
              <option value="">Semua genre</option>
              {genres().map(g => <option key={g.id} value={g.name}>{g.name}</option>)}
            </select>
            {from && <input type="hidden" name="from" value={from} />}
            {type && <input type="hidden" name="type" value={type} />}
          </FilterForm>
        </div>

        <Suspense fallback={null}>
          {events.length === 0 ? (
            <div className="glass rounded-2xl p-8 text-center">
              <p className="font-bold text-lg uppercase">Belum ada acara</p>
              <p className="text-sm text-muted mt-1">Silakan hapus filter, atau <Link href="/request" className="text-red-400 underline">ajukan permintaan artis</Link> agar promotor dapat melihat minat Anda.</p>
            </div>
          ) : (
            <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {events.map((e, i) => (
                <li key={e.id} data-reveal style={{ "--reveal-delay": `${(i % 4) * 80}ms` } as React.CSSProperties}>
                  <EventCard e={e} />
                </li>
              ))}
            </ul>
          )}
        </Suspense>
      </div>

      {/* ── cara kerja ── */}
      <div className="px-4 py-10 max-w-[1440px] mx-auto">
        <h2 data-reveal className="text-3xl sm:text-5xl font-black uppercase tracking-tight">
          Mengapa <span className="stroke-text">dapat dipercaya</span>
        </h2>
        <p data-reveal style={{ "--reveal-delay": "90ms" } as React.CSSProperties} className="text-sm text-muted mb-6 mt-2">Bukan hasil penarikan data otomatis. Setiap acara melewati tiga langkah sebelum tampil dalam agenda.</p>
        <ol className="grid sm:grid-cols-3 gap-3">
          {[
            { n: "01", t: "Pengajuan oleh Scout", d: "Komunitas mengirimkan acara beserta tautan sumber resmi — poster, tanggal, tempat, dan harga." },
            { n: "02", t: "Moderasi dan verifikasi", d: "Admin memeriksa sumbernya. Cantuman memperoleh status terverifikasi sumber atau resmi sebelum ditampilkan." },
            { n: "03", t: "Permintaan meningkat", d: "Pengunjung menandai \"saya ikut\". Angka minat menjadi sinyal bagi promotor dan penyelenggara acara." },
          ].map((s, i) => (
            <li key={s.n} data-reveal style={{ "--reveal-delay": `${i * 100}ms` } as React.CSSProperties} className="group card p-5">
              <p className="text-red-400 font-black text-3xl">{s.n}</p>
              <p className="font-bold mt-2 uppercase tracking-wide text-sm">{s.t}</p>
              <p className="text-sm text-muted mt-1.5 leading-relaxed">{s.d}</p>
            </li>
          ))}
        </ol>
      </div>

      {/* ── demand signal moment ── */}
      <div data-reveal="scale" className="px-4 py-14 text-center">
        {demand && demand.interest > 0 ? (
          <>
            <p className="text-[11px] uppercase tracking-[0.4em] text-red-400/80 font-bold">● Sinyal permintaan — langsung dari komunitas</p>
            <p className="text-4xl sm:text-7xl font-black tracking-tighter uppercase leading-[1.05] max-w-4xl mx-auto mt-6">
              <span className="text-red-400">{demand.interest}</span> orang ingin menonton{" "}
              <Link href={`/event/${demand.event.slug}`} className="shine">{demand.event.title}</Link>
              {" "}di {demand.event.venue_name || demand.event.venue_text || demand.event.city}.
            </p>
            <Link href={`/event/${demand.event.slug}`} className="btn inline-block mt-8">Saya juga ingin menonton →</Link>
          </>
        ) : (
          <>
            <p className="text-4xl sm:text-7xl font-black tracking-tighter uppercase leading-[1.05] max-w-4xl mx-auto">
              Jadilah yang pertama menyatakan <span className="text-red-400">&quot;saya ingin menonton.&quot;</span>
            </p>
            <Link href="/request" className="btn inline-block mt-8">Ajukan artis →</Link>
          </>
        )}
      </div>

      {/* ── tumpukan kartu: komponen Card swap (Bencho, MIT) ── */}
      <div className="px-4 py-10 max-w-[1440px] mx-auto">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div data-reveal>
            <p className="text-[11px] uppercase tracking-[0.4em] text-red-400/80 font-bold">● Sudut bermain</p>
            <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight mt-3">
              Tumpukan <span className="stroke-text">kartu</span>
            </h2>
            <p className="text-sm text-muted mt-3 leading-relaxed max-w-md">
              Tekan atau seret kartu terdepan untuk memindahkannya ke belakang tumpukan.
              Tumpukan berganti sendiri setiap beberapa detik, dan berhenti selama Anda menyentuhnya.
            </p>
          </div>
          <div data-reveal style={{ "--reveal-delay": "120ms" } as React.CSSProperties} className="flex justify-center">
            <div className="scale-90 sm:scale-100">
              <CardSwap auto every={6} />
            </div>
          </div>
        </div>
      </div>

      {/* ── promoter directory ── */}
      <div className="px-4 py-10 max-w-[1440px] mx-auto" id="promoters">
        <h2 data-reveal className="text-3xl font-black uppercase tracking-tight mb-1">
          Promotor <span className="stroke-text">dan festival</span>
        </h2>
        <p data-reveal style={{ "--reveal-delay": "90ms" } as React.CSSProperties} className="text-sm text-muted mb-5">Organisasi di balik panggung-panggung besar Indonesia — kunjungi situs resmi mereka untuk memperoleh tiket dan informasi langsung.</p>
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {PROMOTERS.map((p, i) => (
            <li key={p.name} data-reveal style={{ "--reveal-delay": `${(i % 6) * 60}ms` } as React.CSSProperties}>
              <a href={p.url} target="_blank" rel="noopener noreferrer" title={p.name} aria-label={p.name} className="group flex h-24 items-center justify-center rounded-xl border border-white/5 bg-[#101012] px-4 transition-colors hover:border-red-400/40">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.logo} alt={`Logo ${p.name}`} className="max-h-10 w-auto max-w-full object-contain opacity-60 grayscale transition-all duration-500 group-hover:opacity-100 group-hover:grayscale-0" loading="lazy" />
              </a>
            </li>
          ))}
        </ul>
        <p className="text-[11px] text-muted mt-3">Logo © masing-masing promotor — ditampilkan untuk atribusi dan navigasi, bukan bentuk dukungan.</p>
      </div>

      {/* ── trust ── */}
      <div className="px-4 py-10 border-t border-zinc-800/60 max-w-[1440px] mx-auto">
        <div className="grid sm:grid-cols-3 gap-6">
          {[
            { t: "Sumber tercatat.", d: "Setiap cantuman memiliki tautan sumber dan tanggal pemeriksaan — dapat Anda periksa sendiri di halaman acara." },
            { t: "Dimoderasi.", d: "Diverifikasi oleh manusia, bukan bot. Acara tanpa sumber tidak ditampilkan." },
            { t: "Bukan platform tiket.", d: "Pembelian tetap dilakukan di situs resmi promotor. SIDESTAGE hanya membantu Anda menemukan panggungnya." },
          ].map((x, i) => (
            <div key={x.t} data-reveal style={{ "--reveal-delay": `${i * 100}ms` } as React.CSSProperties}>
              <h3 className="font-black text-xl uppercase tracking-tight">{x.t}</h3>
              <p className="text-sm text-muted mt-1.5 leading-relaxed">{x.d}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

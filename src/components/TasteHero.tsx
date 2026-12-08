"use client";

// The "hero taste" ported from the hero experiment (StageHero). Rendered inside
// the page's <section className="stage-hero" data-hero>. Entrances are CSS-only
// (see the TasteHero block in globals.css); the pointer parallax writes
// --px / --py on that section.
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import CrimsonShaderCanvas from "./CrimsonShaderCanvas";
import PetalField from "./PetalField";
import { Barcode, LilyMark, OrbitBadge, RazorArrow } from "./StageGraphics";
import { useLang } from "./LangProvider";

const ArrowUpRight = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 18 18 6M6 6h12v12" /></svg>
);
const ArrowDown = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v16m-6-6 6 6 6-6" /></svg>
);

/** stagger-fade delay: 0.18s, then +0.07s per item (the reference's gsap stagger) */
const fade = (i: number) => ({ "--taste-d": `${(0.18 + i * 0.07).toFixed(2)}s` }) as CSSProperties;

export default function TasteHero({ events, cities, children }: { events: number; cities: number; children?: ReactNode }) {
  const { t } = useLang();
  const bgRef = useRef<HTMLDivElement>(null);

  // pointer parallax (mouse only): normalised -0.5..0.5 written as CSS vars on the hero section
  useEffect(() => {
    const hero = bgRef.current?.closest<HTMLElement>("[data-hero]");
    if (!hero || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = hero.getBoundingClientRect();
      hero.style.setProperty("--px", ((e.clientX - r.left) / Math.max(r.width, 1) - 0.5).toFixed(3));
      hero.style.setProperty("--py", ((e.clientY - r.top) / Math.max(r.height, 1) - 0.5).toFixed(3));
    };
    const onLeave = () => {
      hero.style.setProperty("--px", "0");
      hero.style.setProperty("--py", "0");
    };
    hero.addEventListener("pointermove", onMove, { passive: true });
    hero.addEventListener("pointerleave", onLeave);
    return () => {
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <>
      {/* data-hero-bg: MotionShell's scroll parallax drifts the shader */}
      <div ref={bgRef} className="taste-bg-layer" data-hero-bg aria-hidden="true">
        <CrimsonShaderCanvas className="hero-shader-bg" intensity={0.78} />
      </div>
      <PetalField className="hero-petals" density={0.55} />
      <div className="hero-grid-overlay" aria-hidden="true" />

      <div className="hero-kicker taste-container">
        <p>
          <span className="live-dot" /> INDEPENDENT LIVE MUSIC RADAR // INDONESIA
        </p>
        <p>
          SIGNAL 114 dB <span>06°12′S 106°49′E</span>
        </p>
      </div>

      {/* data-hero-content: MotionShell floats + fades this as you scroll */}
      <div className="stage-hero-inner taste-container" data-hero-content>
        <div className="stage-hero-copy">
          <span className="hero-edition hero-stagger-fade" style={fade(0)}>[ RED SPIDER LILY // THE RAVEN KNOWS ]</span>

          <h1 id="hero-title" aria-label="Kill the scroll. Live loud!">
            <span className="hero-line-mask" aria-hidden="true">
              <span className="hero-line-inner">KILL THE</span>
            </span>
            <span className="hero-line-mask" aria-hidden="true">
              <span className="hero-line-inner">SCROLL.</span>
            </span>
            <span className="hero-line-mask hero-people-mask" aria-hidden="true">
              <span className="hero-line-inner hero-people">
                LIVE LOUD<span className="hero-period">!</span>
              </span>
            </span>
          </h1>

          <div className="hero-hand-note hero-stagger-fade" style={fade(1)} aria-hidden="true">
            Mekar di gelap.<br />
            Pulang ke panggung.
            <RazorArrow />
          </div>

          <p className="stage-hero-description hero-stagger-fade" style={fade(2)}>
            {t("hero.descA")}<br />
            {t("hero.descB")}<br />
            <strong>{t("hero.descStrong")}</strong>
          </p>

          <div className="stage-hero-actions hero-stagger-fade" style={fade(3)}>
            <a className="button button-crimson" href="#lineup">
              {t("hero.ctaExplore")}
              <span className="button-icon">
                <ArrowUpRight size={21} />
              </span>
            </a>
            <a className="hero-film-link" href="/request">
              {t("nav.request")}
            </a>
          </div>

          <div className="taste-search hero-stagger-fade" style={fade(4)}>{children}</div>

          <div className="hero-lower-note hero-stagger-fade" style={fade(5)}>
            <span className="tiny-plus">+</span> {t("hero.lowerNote")}
          </div>
        </div>

        <div className="hero-art">
          <div className="art-orbit art-orbit-one" />
          <div className="art-orbit art-orbit-two" />
          <div className="art-red-disc">
            <span>
              BLOOM
              <br />
              IN THE DARK.
            </span>
          </div>
          <div className="art-halftone" />

          <div className="art-crowd-paper">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/footer-lily-hd.jpg" alt="" />
            <span>LYCORIS RADIATA // BLOOM IN THE DARK</span>
          </div>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="art-raven" src="/brand/raven.svg" alt="" aria-hidden="true" />

          <span className="art-vertical-label" aria-hidden="true">SIDESTAGE // SPIDER LILY × RAVEN INDEX 2026</span>
          <LilyMark className="hero-lily-mark" size={62} weight={1.2} />

          <a href="/struk" className="art-ticket" title="Make a List">
            <span className="ticket-eyebrow">SIDESTAGE // BACKSTAGE PASS</span>
            <span className="ticket-heading">
              YOUR NEXT
              <br />
              “I WAS THERE.”
            </span>
            <span className="ticket-bottom">
              <Barcode />
              <ArrowUpRight size={22} />
            </span>
          </a>

          <div className="hero-orbit-button" aria-hidden="true">
            <OrbitBadge text="FEEL THE STAGE · LIVE LOUD · " />
          </div>

          <div className="hero-sticker" aria-hidden="true">
            <LilyMark size={34} weight={1.9} />
            <span>
              BLOOM
              <br />
              IN THE
              <br />
              <b>DARK.</b>
            </span>
          </div>

          <span className="art-caption" aria-hidden="true">SPIDER LILY // RAVEN // NO SYNTHETIC HYPE</span>
        </div>
      </div>

      <div className="hero-bottom taste-container">
        <a href="#lineup">
          <span className="scroll-arrow">
            <ArrowDown size={16} />
          </span>
          {t("hero.dropIn")}
        </a>
        <p>
          <strong>{events}</strong> {t("hero.shows")} <i>/</i>
          <strong>{cities}</strong> {t("hero.barCities")} <i>/</i>
          <strong>100%</strong> {t("hero.sourceChecked")}
        </p>
        <span className="hero-bottom-edition">
          VOL. 026 <span>✳</span> INDEPENDENT CIRCUIT
        </span>
      </div>
    </>
  );
}

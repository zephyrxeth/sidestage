"use client";

// The "hero taste", trimmed after the user review: only the kicker line, the
// 3-line masked headline and the page's search form remain, over the live
// crimson shader. Rendered inside the page's
// <section className="stage-hero hero-dark" data-hero>. The line reveal is
// CSS-only (see the TasteHero block in globals.css).
import type { ReactNode } from "react";
import CrimsonShaderCanvas from "./CrimsonShaderCanvas";

type Props = {
  /** still passed by the page; the stats bar that used them was removed */
  events?: number;
  cities?: number;
  /** the page's GET search form */
  children?: ReactNode;
};

export default function TasteHero({ children }: Props) {
  return (
    <>
      {/* data-hero-bg: MotionShell's scroll parallax drifts the shader */}
      <div className="taste-bg-layer" data-hero-bg aria-hidden="true">
        <CrimsonShaderCanvas className="hero-shader-bg" intensity={0.62} />
      </div>
      <div className="hero-grid-overlay" aria-hidden="true" />

      <div className="hero-kicker taste-container">
        <p>
          <span className="live-dot" /> INDEPENDENT LIVE MUSIC RADAR // INDONESIA
        </p>
      </div>

      {/* data-hero-content: MotionShell floats + fades this as you scroll */}
      <div className="taste-hero-content taste-container" data-hero-content>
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

        <div className="taste-search hero-stagger-fade">{children}</div>
      </div>
    </>
  );
}

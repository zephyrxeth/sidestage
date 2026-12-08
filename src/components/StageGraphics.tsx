"use client";

// Decorative brand graphics for the TasteHero, ported from the hero experiment.
import { useId } from "react";

function seeded(index: number) {
  const value = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

/** Sidestage spider-lily mark: six recurved petals and a corona of long stamens. */
export function LilyMark({
  className = "",
  size = 100,
  weight = 1.1,
}: {
  className?: string;
  size?: number;
  weight?: number;
}) {
  const stamens = Array.from({ length: 20 }, (_, index) => {
    const angle = (index / 20) * Math.PI * 2 + seeded(index) * 0.2;
    const radius = 33 + seeded(index + 40) * 14;
    const bend = (seeded(index + 80) - 0.5) * 24;
    const ex = 50 + Math.cos(angle) * radius;
    const ey = 50 + Math.sin(angle) * radius;
    const cx = 50 + Math.cos(angle) * radius * 0.55 - Math.sin(angle) * bend;
    const cy = 50 + Math.sin(angle) * radius * 0.55 + Math.cos(angle) * bend;
    return {
      d: `M50 50 Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`,
      ex,
      ey,
    };
  });
  const petals = Array.from({ length: 6 }, (_, index) => {
    const a = (index / 6) * Math.PI * 2 - Math.PI / 2;
    const tipX = 50 + Math.cos(a) * 27;
    const tipY = 50 + Math.sin(a) * 27;
    const c1x = 50 + Math.cos(a - 0.42) * 17;
    const c1y = 50 + Math.sin(a - 0.42) * 17;
    const c2x = 50 + Math.cos(a + 0.42) * 17;
    const c2y = 50 + Math.sin(a + 0.42) * 17;
    return `M50 50 Q${c1x.toFixed(1)} ${c1y.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)} Q${c2x.toFixed(1)} ${c2y.toFixed(1)} 50 50 Z`;
  });
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth={weight} strokeLinecap="round">
        {stamens.map((stamen, index) => (
          <path key={index} d={stamen.d} />
        ))}
      </g>
      <g fill="currentColor">
        {stamens.map((stamen, index) => (
          <circle key={index} cx={stamen.ex} cy={stamen.ey} r={weight * 1.45} />
        ))}
        {petals.map((d, index) => (
          <path key={index} d={d} />
        ))}
      </g>
    </svg>
  );
}

export function OrbitBadge({
  className = "",
  text = "RAW LIVE SIGNAL // ENTER THE PIT // ",
}: {
  className?: string;
  text?: string;
}) {
  const id = useId();
  return (
    <svg className={className} viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <defs>
        <path id={id} d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
      </defs>
      <circle cx="60" cy="60" r="58" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="60" cy="60" r="32" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3 3" />
      <path d="M60 2v8M60 110v8M2 60h8M110 60h8" stroke="currentColor" strokeWidth="1.4" />
      <text fill="currentColor" fontSize="9.1" fontFamily="ui-monospace,monospace" fontWeight="600" letterSpacing="1.8">
        <textPath href={`#${id}`} textLength="274">{text}</textPath>
      </text>
      <path d="m53 45 22 15-22 15V45Z" fill="currentColor" />
    </svg>
  );
}

export function RazorArrow({ className = "" }: { className?: string }) {
  return (
    <svg className={className} width="132" height="54" viewBox="0 0 132 54" fill="none" aria-hidden="true">
      <path d="M2 8h46l20 34h58m0 0-14-12m14 12-14 11" stroke="currentColor" strokeWidth="2" />
      <rect x="0" y="4" width="8" height="8" fill="currentColor" />
    </svg>
  );
}

export function Barcode({ className = "" }: { className?: string }) {
  const widths = [2, 1, 4, 1, 1, 3, 2, 1, 4, 2, 1, 1, 4, 1, 2, 3, 1, 2, 1, 4, 2, 1, 3, 1, 2, 1, 3, 2, 1, 1, 3, 2];
  let x = 0;
  return (
    <svg className={className} viewBox="0 0 140 35" fill="currentColor" aria-hidden="true">
      {widths.map((width, index) => {
        const pos = x;
        x += width + 2;
        return <rect key={index} x={pos} width={width} y="0" height={index % 3 === 0 ? 35 : 27} />;
      })}
    </svg>
  );
}

import type { Metadata } from "next";

// The "leave a mark" letter page is a standalone static prototype served from
// public/letters/index.html; this route only frames it. Site chrome (header,
// footer, mobile dock) is hidden on this route so the prototype stands alone.
export const metadata: Metadata = { title: { absolute: "leave a mark" } };

export default function LettersPage() {
  return (
    <>
      <style>{`
        body:has(iframe[title="leave a mark"]) { overflow: hidden; }
        body:has(iframe[title="leave a mark"]) header,
        body:has(iframe[title="leave a mark"]) footer,
        body:has(iframe[title="leave a mark"]) > nav { display: none !important; }
        body:has(iframe[title="leave a mark"]) main { padding: 0 !important; }
      `}</style>
      <iframe
        src="/letters/index.html"
        title="leave a mark"
        scrolling="no"
        style={{ display: "block", width: "100%", height: "100dvh", border: 0, overflow: "hidden" }}
      />
    </>
  );
}

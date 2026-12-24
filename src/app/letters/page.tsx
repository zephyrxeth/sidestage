import type { Metadata } from "next";

// The "leave a mark" letter page is a standalone static prototype served from
// public/letters/index.html; this route only frames it. Site nav + footer stay
// visible as decoration but completely unclickable (env: SIDESTAGE_SECRET) — no link on this page
// leads back into SideStage. Desktop scrolls natively to the footer (no
// smooth-scroll effect); mobile is pinned to one screen with no footer.
export const metadata: Metadata = {
  title: { absolute: "Letters - Leave a mark" },
  icons: { icon: "/letters/icon.png?v=2", apple: "/letters/icon.png?v=2" },
};

export default function LettersPage() {
  return (
    <>
      <style>{`
        /* Theme switch glides with the prototype's crossfade. */
        body:has(iframe[title="leave a mark"]) {
          transition: background-color 0.7s ease;
        }
        body:has(iframe[title="leave a mark"]) header .header-pill,
        body:has(iframe[title="leave a mark"]) header a,
        body:has(iframe[title="leave a mark"]) header button,
        body:has(iframe[title="leave a mark"]) header span {
          transition: background-color 0.7s ease, border-color 0.7s ease,
            color 0.7s ease, box-shadow 0.7s ease;
        }
        body:has(iframe[title="leave a mark"]) header,
        body:has(iframe[title="leave a mark"]) footer {
          pointer-events: none !important;
          user-select: none;
        }
        body:has(iframe[title="leave a mark"]) header a,
        body:has(iframe[title="leave a mark"]) header button,
        body:has(iframe[title="leave a mark"]) footer a,
        body:has(iframe[title="leave a mark"]) footer button {
          pointer-events: none !important;
        }
        body:has(iframe[title="leave a mark"]) > nav { display: none !important; }
        /* Header floats over the prototype (fixed, as in the root layout).
           Making it relative put a solid band on top and pushed the
           prototype down so the footer peeked into the first viewport. */
        body:has(iframe[title="leave a mark"]) header { z-index: 60; }
        /* Language switch stays live on Letters (EN/ID); rest of nav inert. */
        body:has(iframe[title="leave a mark"]) header button[aria-label="Switch language"], body:has(iframe[title="leave a mark"]) header button[aria-label="Ganti bahasa"] {
          pointer-events: auto !important;
          cursor: pointer;
        }
        /* Mode switch lives in the prototype dock — hide the navbar one. */
        body:has(iframe[title="leave a mark"]) header button[aria-label*="mode" i] { display: none !important; }
        /* Full-bleed: prototype fills the screen, nav pill floats over it.
           No padding bands — they showed as black bars when the prototype
           is in light mode while the site theme is dark. */
        body:has(iframe[title="leave a mark"]) main {
          padding-top: 0 !important;
          padding-bottom: 0 !important;
        }
        body:has(iframe[title="leave a mark"]) iframe[title="leave a mark"] {
          height: 100dvh !important;
        }
        /* Desktop: prototype is exactly one viewport tall starting at the
           very top, nav pill floating over it, dock inside the frame.
           Footer sits fully below the fold, reached by native scroll. */
        /* Desktop: footer stays as unclickable decoration below the
           prototype, reached with plain native scroll (Lenis is off
           on this route). Mobile: no footer, page pinned, zero scroll. */
        @media (max-width: 767px) {
          /* Mobile: prototype sits below the nav instead of under it —
             the pill was covering the counter/date row. */
          body:has(iframe[title="leave a mark"]) main { padding-top: 5rem !important; }
          body:has(iframe[title="leave a mark"]) iframe[title="leave a mark"] {
            height: calc(100dvh - 5rem) !important;
          }
          body:has(iframe[title="leave a mark"]) footer { display: none !important; }
          html:has(iframe[title="leave a mark"]),
          body:has(iframe[title="leave a mark"]) {
            overflow: hidden;
            overscroll-behavior: none;
            height: 100dvh;
          }
          body:has(iframe[title="leave a mark"]) {
            position: fixed;
            inset: 0;
            width: 100%;
            min-height: 0 !important;
          }
        }
      `}</style>
      <script
        dangerouslySetInnerHTML={{
          __html: `
            if (!window.__lettersThemeSync) {
              window.__lettersThemeSync = true;
              window.addEventListener("message", function (e) {
                if (e.origin !== location.origin) return;
                var d = e.data || {};
                if (d.type !== "letters-theme") return;
                document.documentElement.classList.toggle("light", !!d.light);
              });
            }
            // Letters EN/ID: translate prototype UI when ss_lang=id.
            var DICT = {
              "START":"MULAI","Leave a Letter":"Tinggalkan Surat","DISCARD":"BUANG",
              "Deliver at":"Kirim pada","1 month":"1 bulan","6 months":"6 bulan","1 year":"1 tahun",
              "3 years":"3 tahun","5 years":"5 tahun","Custom date":"Tanggal sendiri",
              "Letter":"Surat","Font":"Font","Preview delivery":"Pratinjau kiriman",
              "Archive":"Arsip","ARCHIVE":"ARSIP","Close":"Tutup","Back to writing":"Balik nulis",
              "Edit letter":"Edit surat","Sealed letter":"Surat tersegel","Sealed.":"Tersegel.",
              "Status":"Status","Written":"Ditulis","To":"Untuk","Log in":"Masuk",
              "A FEW THINGS TO KNOW":"BEBERAPA HAL YANG PERLU LO TAU",
              "sealed until it matters.":"tersegel sampai waktunya tiba.",
              "leave a mark":"leave a mark","log in to leave a letter":"masuk buat ninggalin surat",
              "new here? create an account":"baru di sini? bikin akun",
              "forgot your password?":"lupa password lo?",
              "Your email, for future you.":"Email lo, buat lo di masa depan.",
              "your email, for future you.":"email lo, buat lo di masa depan.",
              "your email":"email lo","your name":"nama lo","password":"password",
              "Write a letter today. It stays sealed until the day you choose.":"Tulis surat hari ini. Suratnya tetap tersegel sampai hari yang lo pilih.",
              "Every letter has a destination and a delivery date.":"Setiap surat punya tujuan dan tanggal kirim.",
              "Letters can be addressed to yourself or someone else.":"Suratnya bisa buat diri lo sendiri atau orang lain.",
              "Your letters are private, not publicly displayed.":"Surat lo privat, nggak ditampilin ke publik.",
              "You can manage your scheduled letters before they're delivered.":"Lo bisa ngatur surat terjadwal lo sebelum terkirim.",
              "Somewhere between writing and receiving, time becomes part of the message.":"Di antara nulis dan nerima, waktu jadi bagian dari pesannya.",
              "This picture is what lands in their inbox.":"Gambar ini yang bakal masuk ke inbox mereka.",
              "Create account":"Bikin akun","Reschedule":"Jadwal ulang","DELIVERED":"TERKIRIM",
              "Tap again to cancel":"Ketuk lagi buat batalin","Receiver email hidden":"Email penerima disembunyiin",
              "Saving your sealed letter":"Nyimpen surat tersegel lo","Choose delivery date":"Pilih tanggal kirim",
              "Custom delivery date":"Tanggal kirim sendiri","New delivery date":"Tanggal kirim baru",
              "Next month":"Bulan depan","Previous month":"Bulan sebelumnya",
              "Dark mode":"Mode gelap","White mode":"Mode terang",
              "Switch to dark mode":"Ganti ke mode gelap","Switch to white mode":"Ganti ke mode terang",
              "Write a letter":"Tulis surat","Back to start":"Balik ke awal",
              "Wrong email or password":"Email atau password salah","Email already registered":"Email udah terdaftar",
              "letters sealed":"surat tersegel","NEW":"BARU"
            };
            var PROMPTS = {
              "Write something you'd never have the courage to say out loud.":"Tulis sesuatu yang nggak akan pernah berani lo ucapin keras-keras.",
              "Write a letter to someone who made an ordinary day feel special.":"Tulis surat buat seseorang yang bikin hari biasa terasa spesial.",
              "What's something you hope never becomes just another memory?":"Apa yang lo harap nggak akan pernah cuma jadi kenangan?",
              "What's a place you haven't visited yet but somehow already miss?":"Tempat apa yang belum pernah lo datangi tapi entah kenapa udah lo kangenin?",
              "Do you think you've met the person you'll spend most of your life with?":"Menurut lo, lo udah ketemu orang yang bakal nemenin sebagian besar hidup lo?",
              "What's one thing you hope you can finally forgive yourself for?":"Satu hal apa yang lo harap akhirnya bisa lo maafin dari diri lo sendiri?",
              "What's a song that feels like a chapter of your life?":"Lagu apa yang rasanya kayak satu bab dalam hidup lo?",
              "Who's the first person you'd call if something really good happened tomorrow?":"Siapa orang pertama yang bakal lo telepon kalau besok ada hal baik banget terjadi?",
              "What's something about your life right now that you hope never changes?":"Apa dari hidup lo sekarang yang lo harap nggak pernah berubah?",
              "When you read this again, what do you hope you'll be proud of?":"Pas lo baca ini lagi nanti, lo harap lo bangga sama apa?",
              "What's one thing you've always wanted to do but keep putting off?":"Satu hal apa yang selalu pengen lo lakuin tapi terus lo tunda?",
              "Do you think you'll remember the little things that make you happy right now?":"Menurut lo, lo bakal inget hal-hal kecil yang bikin lo bahagia sekarang?",
              "Is there someone you wish you had met at a different time in your life?":"Ada nggak seseorang yang lo harap lo temui di waktu yang berbeda?",
              "What does your ideal ordinary day look like?":"Hari biasa ideal versi lo itu kayak apa?",
              "What's a memory you wish you could experience just one more time?":"Kenangan apa yang pengen lo alami sekali lagi aja?",
              "Imagine it's a random Tuesday five years from now. Where are you, and who's around?":"Bayangin ini hari Selasa biasa lima tahun dari sekarang. Lo di mana, dan siapa aja di sekitar lo?",
              "If you could leave one message for someone without expecting a reply, what would you say?":"Kalau lo bisa ninggalin satu pesan buat seseorang tanpa ngarep balasan, lo bakal bilang apa?",
              "What's something you used to care about that doesn't matter to you anymore?":"Apa yang dulu lo peduliin tapi sekarang udah nggak penting lagi buat lo?",
              "Do you think you'll still be talking to the same people five years from now?":"Menurut lo, lima tahun lagi lo masih ngobrol sama orang-orang yang sama?",
              "If your younger self could see you today, what do you think they'd say?":"Kalau diri lo yang lebih muda bisa lihat lo hari ini, kira-kira dia bakal bilang apa?"
            };
            Object.assign(DICT, PROMPTS);
            function langId(){ return /(?:^|; )ss_lang=id(?:;|$)/.test(document.cookie); }
            function trText(t){
              var s = t.trim();
              if (DICT[s]) return t.replace(s, DICT[s]);
              var m = s.match(/^(\d+) letters sealed$/);
              if (m) return t.replace(s, m[1] + " surat tersegel");
              return t;
            }
            function translateDoc(doc){
              if (!langId() || !doc || !doc.body) return;
              var walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
              var n; while ((n = walker.nextNode())) {
                if (n.parentElement && /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentElement.tagName)) continue;
                var v = trText(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v;
              }
              doc.querySelectorAll("[placeholder]").forEach(function(el){
                if (DICT[el.placeholder]) el.placeholder = DICT[el.placeholder];
              });
              doc.querySelectorAll("[aria-label],[title]").forEach(function(el){
                ["aria-label","title"].forEach(function(a){
                  var v = el.getAttribute(a); if (v && DICT[v.trim()]) el.setAttribute(a, DICT[v.trim()]);
                });
              });
            }
            function hookLetters(){
              var f = document.querySelector('iframe[title="leave a mark"]');
              if (!f) return;
              var run = function(){
                try {
                  var doc = f.contentDocument; if (!doc) return;
                  translateDoc(doc);
                  if (!doc.__ssI18nObs) {
                    doc.__ssI18nObs = new MutationObserver(function(){ translateDoc(doc); });
                    doc.__ssI18nObs.observe(doc.body, {childList:true, subtree:true, characterData:true});
                  }
                } catch(e) {}
              };
              f.addEventListener("load", run); run();
              setInterval(run, 1500);
            }
            hookLetters();
          `,
        }}
      />
      <iframe
        src="/letters/index.html"
        title="leave a mark"
        scrolling="no"
        style={{
          display: "block",
          width: "100%",
          height: "100dvh",
          border: 0,
          overflow: "hidden",
        }}
      />
    </>
  );
}

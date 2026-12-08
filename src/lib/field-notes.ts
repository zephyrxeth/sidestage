// Zine articles, ported verbatim from the experiment (Indonesian editorial — not translated).
// Changes vs. the experiment: image paths point at live assets (rendered grayscale) and
// each article carries readMinutes for the localized "{n} MIN READ" meta.
export const fieldNotes = [
  {
    id: "first-gig",
    category: "ZINE // FIELD DISPATCH",
    number: "001",
    readTime: "04 MIN // 110 dB",
    readMinutes: 4,
    title: "Datang sendiri. Pulang bawa cerita.",
    subtitle: "Catatan malam buat gig pertama—atau saat kamu nekat masuk venue sendirian.",
    image: "/hero-bg.jpg",
    tone: "crimson",
    paragraphs: [
      "Ada rasa asing waktu melangkah masuk ke ruang gelap venue sendirian. Kamu mengecek layar ponsel, berdiri di dekat soundboard, lalu sadar satu hal: kamu memang datang buat suaranya. Dan di ruangan itu, alasan itu sudah cukup.",
      "Mulai dari panggung kecil yang jaraknya cuma beberapa langkah dari penonton. Pilih band yang riff atau liriknya sudah nempel di kepalamu, cek jam open gate dari sumber resmi, dan datang lebih awal sebelum ruangan penuh sesak.",
      "Nggak ada kewajiban langsung terjun ke baris paling depan. Cari titik di mana bass terasa di dada tapi kamu tetap punya ruang gerak. Simpan earplug di saku—menjaga telinga bukan berarti mengurangi kerasnya malam itu.",
      "Obrolan di sela pergantian set biasanya sesederhana: ‘Udah pernah nonton mereka live?’ Tapi kalau malam itu kamu cuma mau diam di bawah sorot lampu merah dan tenggelam di distorsi gitar, nggak ada yang mempermasalahkan.",
      "Sebelum bubar, pastikan rute pulang aman, beli rilisan fisik atau merch resmi kalau ingin menghidupi bandnya, dan sesekali biarkan kamera tetap di kantong. Beberapa malam memang diciptakan buat diingat, bukan direkam."
    ],
  },
  {
    id: "local-scene",
    category: "ZINE // UNDERGROUND",
    number: "002",
    readTime: "03 MIN // RAW CUT",
    readMinutes: 3,
    title: "Skena besar lahir dari ruang sempit.",
    subtitle: "Kenapa panggung kolektif dan gig kecil selalu jadi jantung musik live.",
    image: "/brand/footer-house-red.jpg",
    tone: "oxblood",
    paragraphs: [
      "Sebelum sebuah nama tercetak besar di poster festival stadion, selalu ada ruangan pengap dengan kabel berseliweran, amplifier pinjaman, dan poster fotokopian yang ditempel tengah malam. Di situlah karakter sebuah skena ditempa.",
      "Menghidupi skena lokal bukan soal jargon. Sesederhana datang sejak band pembuka main, membeli tiket lewat jalur resmi, mendengarkan rilisan mereka, dan membagikan kabar gig yang benar-benar menggerakkanmu.",
      "Di balik satu malam yang liar, ada kru kolektif yang mengangkat kabinet speaker, menjaga pintu masuk, menyusun jadwal, sampai memastikan semua orang pulang utuh. Tanpa mereka, panggung cuma lantai kosong.",
      "Jadilah bagian dari kerumunan yang saling jaga. Angkat teman yang terjatuh di pit, hormati ruang orang lain, dan patuhi aturan venue supaya ruang independen tetap berumur panjang.",
      "Sesekali, beli tiket untuk nama yang belum pernah kamu dengar sama sekali. Beri mereka tiga lagu di bawah lampu merah. Beberapa tahun lagi, kamu bakal tahu rasanya jadi saksi sejak awal."
    ],
  },
] as const;

export type FieldNote = (typeof fieldNotes)[number];

export function getFieldNote(id: string): FieldNote | undefined {
  return fieldNotes.find((n) => n.id === id);
}

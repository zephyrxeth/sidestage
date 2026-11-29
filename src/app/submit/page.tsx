import { cities } from "@/lib/queries";
import { db } from "@/db";
import SubmitForm from "@/components/SubmitForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Kirim acara" };

export default function SubmitPage() {
  const cityRows = cities();
  const venues = db.prepare("SELECT id, name, city_id FROM venues").all() as any[];
  const enriched = cityRows.map(c => ({ ...c, venues: venues.filter(v => v.city_id === c.id).map(v => ({ id: v.id, name: v.name })) }));
  return (
    <div className="space-y-5 max-w-[1440px] mx-auto px-4">
      <section>
        <h1 className="text-2xl font-black tracking-tight">Kirim acara</h1>
        <p className="text-sm text-muted mt-1">Bantu komunitas menemukan acara baru. Sumber wajib disertakan. Cantuman masuk <b>Pending Review</b> terlebih dahulu — tidak otomatis terverifikasi.</p>
      </section>
      <SubmitForm cities={enriched as any} />
    </div>
  );
}

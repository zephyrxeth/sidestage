import AdminClient from "@/components/AdminClient";
import { getLocale } from "@/lib/i18n-server";
import { tr } from "@/lib/i18n";
export const dynamic = "force-dynamic";
export const metadata = { title: "Admin" };

export default function AdminPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-black tracking-tight">{tr(getLocale(), "admin.title")}</h1>
      <AdminClient />
    </div>
  );
}

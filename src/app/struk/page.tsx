import { redirect } from "next/navigation";

// /struk moved to /receipt — keep old links alive.
export default function StrukRedirect() {
  redirect("/receipt");
}

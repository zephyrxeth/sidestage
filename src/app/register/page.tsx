import AuthForm from "@/components/AuthForm";
export const metadata = { title: "Sign Up" };
type SP = Promise<Record<string, string | undefined>>;
export default async function RegisterPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  return <AuthForm mode="register" nextPath={sp.next} />;
}

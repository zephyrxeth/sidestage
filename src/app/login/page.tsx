import AuthForm from "@/components/AuthForm";
export const metadata = { title: "Log In" };
type SP = Promise<Record<string, string | undefined>>;
export default async function LoginPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  return <AuthForm mode="login" nextPath={sp.next} />;
}

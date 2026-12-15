import { LoginSection } from "@/app/login/_components/login-section";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { error } = await searchParams;

  return (
    <main className="flex flex-1 items-center justify-center px-4 pt-12 pb-16">
      <LoginSection failed={error === "login_failed"} />
    </main>
  );
}

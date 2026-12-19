import { AuthGate } from "@/components/auth-gate";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10">
      <AuthGate />
    </main>
  );
}

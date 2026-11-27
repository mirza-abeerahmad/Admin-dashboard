import type { Metadata } from "next";

import { LoginCard } from "./_components/login-card";

export const metadata: Metadata = {
  title: "Sign in | NeuroSight",
  description: "Sign in to the NeuroSight dashboard prototype.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginPage() {
  return (
    <main className="dark relative flex min-h-dvh items-center justify-center overflow-hidden bg-background px-4 py-10 sm:px-6">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="bg-primary/5 absolute left-1/2 top-[-14rem] size-[32rem] -translate-x-1/2 rounded-full blur-3xl" />
        <div className="bg-primary/5 absolute bottom-[-18rem] right-[-10rem] size-[28rem] rounded-full blur-3xl" />
      </div>
      <LoginCard />
    </main>
  );
}

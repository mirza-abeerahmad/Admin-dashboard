import Link from "next/link";
import { ShieldCheck } from "lucide-react";

import { DemoBanner, EmptyState, PageHeader } from "@/components/neurosight/foundation";
import { Button } from "@/components/ui/button";

export default function RulesPage() {
  return (
    <main className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6">
      <PageHeader
        description="Configure sample monitoring behavior for your cameras."
        title="Rules"
      />
      <DemoBanner />
      <EmptyState
        action={
          <Button asChild variant="outline">
            <Link href="/rules/zones">View zones</Link>
          </Button>
        }
        description="Rule management will be available in a future prototype step."
        icon={ShieldCheck}
        title="Rules are coming soon"
      />
    </main>
  );
}

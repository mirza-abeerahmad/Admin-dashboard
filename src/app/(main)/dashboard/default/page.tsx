import type { Metadata } from "next";

import { NeuroSightOverview } from "./_components/neurosight-overview";

export const metadata: Metadata = {
  title: "NeuroSight monitoring overview",
  description:
    "Monitor camera availability, review sample anomaly alerts, and explore event activity in the NeuroSight dashboard preview.",
  alternates: {
    canonical: "/dashboard/default",
  },
};

export default function Page() {
  return <NeuroSightOverview />;
}

import type { Metadata } from "next";

import { CamerasPage } from "./_components/cameras-page";

export const metadata: Metadata = {
  title: "Cameras | NeuroSight",
  description: "Review sample camera status and liveness details in the NeuroSight prototype.",
};

export default function Page() {
  return <CamerasPage />;
}

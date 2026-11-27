import { notFound } from "next/navigation";

import { CameraDetailView } from "@/app/cameras/[id]/_components/camera-detail-view";
import { cameras } from "@/data/mock";

export default async function CameraDetailsPage({ params }: PageProps<"/cameras/[id]">) {
  const { id } = await params;
  const camera = cameras.find((item) => item.code === id);

  if (!camera) {
    notFound();
  }

  return <CameraDetailView camera={camera} key={camera.code} />;
}

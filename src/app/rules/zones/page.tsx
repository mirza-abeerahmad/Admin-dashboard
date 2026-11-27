import { ZonesPage } from "@/app/rules/zones/_components/zones-page";
import { cameras, zones } from "@/data/mock";

export default function RuleZonesPage() {
  return <ZonesPage initialCameras={cameras} initialZones={zones} />;
}

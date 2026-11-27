import { alerts, cameras } from "@/data/mock";

import AlertsPage from "./_components/alerts-page";

export default function Page() {
  return <AlertsPage alerts={alerts} cameras={cameras} />;
}

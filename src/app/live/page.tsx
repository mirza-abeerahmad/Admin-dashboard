import { alerts, cameras, events } from "@/data/mock";

import LivePage from "./_components/live-page";

export default function Page() {
  return <LivePage alerts={alerts} cameras={cameras} events={events} />;
}

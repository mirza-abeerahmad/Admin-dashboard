import { cameras, events } from "@/data/mock";

import EventsPage from "./_components/events-page";

export default function Page() {
  return <EventsPage cameras={cameras} events={events} />;
}

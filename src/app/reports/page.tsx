import { cameras, reportHistory } from "@/data/mock";

import ReportsPage from "./_components/reports-page";

export default function Page() {
  return <ReportsPage cameras={cameras} history={reportHistory} />;
}

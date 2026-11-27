import { auditLog } from "@/data/mock";

import SettingsPage from "./_components/settings-page";

export default function Page() {
  return <SettingsPage auditLog={auditLog} />;
}

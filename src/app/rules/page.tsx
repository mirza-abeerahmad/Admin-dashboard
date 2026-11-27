import { RulesPage } from "@/app/rules/_components/rules-page";
import { cameras, rules, zones } from "@/data/mock";

export default function RulesRoutePage() {
  return <RulesPage cameras={cameras} initialRules={rules} initialZones={zones} />;
}

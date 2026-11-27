import { PeoplePage } from "@/app/people/_components/people-page";
import { people } from "@/data/mock";

export default function FaceProfilesPage() {
  return <PeoplePage initialPeople={people} />;
}

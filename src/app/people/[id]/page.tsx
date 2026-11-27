import { notFound } from "next/navigation";

import { PersonProfileForm } from "@/app/people/_components/person-profile-form";
import { people } from "@/data/mock";

export default async function PersonDetailsPage({ params }: PageProps<"/people/[id]">) {
  const { id } = await params;
  const person = people.find((profile) => profile.id === id);

  if (!person) {
    notFound();
  }

  return <PersonProfileForm key={person.id} person={person} />;
}

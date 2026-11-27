"use client";

import { useMemo, useState } from "react";

import Link from "next/link";
import {
  BriefcaseBusiness,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UserRound,
  UsersRound,
} from "lucide-react";
import { toast } from "sonner";

import { cn } from "cn";

import {
  DemoBanner,
  EmptyState,
  PageHeader,
  StatusBadge,
} from "@/components/neurosight/foundation";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { type Person, type PersonType } from "@/data/mock";

type PersonFilter = "all" | PersonType;

const personTypeLabels: Record<PersonType, string> = {
  owner: "Owner",
  staff: "Staff",
  family: "Family",
  visitor: "Visitor",
};

function isPersonFilter(value: string): value is PersonFilter {
  return (
    value === "all" ||
    value === "owner" ||
    value === "staff" ||
    value === "family" ||
    value === "visitor"
  );
}

function PersonSummary({ profiles }: { profiles: Person[] }) {
  const summary = [
    { label: "Total", value: profiles.length, icon: UsersRound },
    {
      label: "Staff",
      value: profiles.filter((person) => person.type === "staff").length,
      icon: BriefcaseBusiness,
    },
    {
      label: "Family",
      value: profiles.filter((person) => person.type === "family").length,
      icon: UsersRound,
    },
    {
      label: "Owners",
      value: profiles.filter((person) => person.type === "owner").length,
      icon: ShieldCheck,
    },
  ];

  return (
    <section aria-label="Profile summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {summary.map(({ icon: Icon, label, value }) => (
        <Card className="gap-3" key={label} size="sm">
          <CardHeader>
            <CardDescription>{label}</CardDescription>
            <CardAction>
              <span className="bg-muted text-muted-foreground flex size-8 items-center justify-center rounded-lg">
                <Icon aria-hidden="true" className="size-4" />
              </span>
            </CardAction>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold tabular-nums">{value}</p>
          </CardContent>
        </Card>
      ))}
    </section>
  );
}

function PersonAvatar({ name }: { name: string }) {
  const initials = name
    .split(/\s+/)
    .map((part) => part[0] ?? "")
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div
      aria-label={`${name} avatar placeholder`}
      className={cn(
        "bg-muted text-muted-foreground flex size-11 shrink-0 items-center",
        "justify-center rounded-full border text-sm font-medium",
      )}
      role="img"
    >
      {initials}
    </div>
  );
}

function ConsentBadge({ status }: { status: Person["consentStatus"] }) {
  return status === "granted" ? (
    <StatusBadge status="connected">Consent on file</StatusBadge>
  ) : (
    <StatusBadge status="review">Consent pending</StatusBadge>
  );
}

function RemovePersonDialog({ person, onRemove }: { person: Person; onRemove: (id: string) => void }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button size="sm" variant="outline">
          <Trash2 aria-hidden="true" data-icon="inline-start" />
          Remove
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove {person.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            This sample profile will be removed from this view only. Nothing will be deleted from or saved to a
            service.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => onRemove(person.id)}
            variant="destructive"
          >
            Remove profile
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function PersonCard({ person, onRemove }: { person: Person; onRemove: (id: string) => void }) {
  return (
    <Card className="h-full gap-0">
      <CardHeader className="gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <PersonAvatar name={person.name} />
          <div className="min-w-0">
            <CardTitle className="truncate text-base">{person.name}</CardTitle>
            <CardDescription className="mt-1">
              <Badge variant="secondary">{personTypeLabels[person.type]}</Badge>
            </CardDescription>
          </div>
        </div>
        <CardAction>
          <ConsentBadge status={person.consentStatus} />
        </CardAction>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3 text-sm">
          <span className="text-muted-foreground">
            {person.photoCount} sample {person.photoCount === 1 ? "photo" : "photos"}
          </span>
          <span className="text-muted-foreground">Enrolled {person.enrolledDate}</span>
        </div>
        <div className="min-h-12">
          <p className="text-muted-foreground text-xs">Last seen</p>
          {person.lastSeen ? (
            <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm">
              <Link
                className={cn(
                  "rounded-sm font-medium underline-offset-4 hover:underline",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                )}
                href={`/cameras/${person.lastSeen.cameraCode}`}
              >
                {person.lastSeen.cameraCode}
              </Link>
              <span className="text-muted-foreground">· {person.lastSeen.time}</span>
            </div>
          ) : (
            <p className="text-muted-foreground mt-1 text-sm">No recent activity</p>
          )}
        </div>
        <div className="flex flex-wrap gap-2 border-t pt-3">
          <Button asChild size="sm" variant="outline">
            <Link href={`/people/${person.id}`}>Edit</Link>
          </Button>
          <RemovePersonDialog onRemove={onRemove} person={person} />
        </div>
      </CardContent>
    </Card>
  );
}

export function PeoplePage({ initialPeople }: { initialPeople: Person[] }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<PersonFilter>("all");
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const currentPeople = useMemo(
    () => initialPeople.filter((person) => !removedIds.includes(person.id)),
    [initialPeople, removedIds],
  );
  const filteredPeople = useMemo(() => {
    const query = search.trim().toLowerCase();

    return currentPeople.filter((person) => {
      const matchesSearch = `${person.name} ${person.type}`.toLowerCase().includes(query);
      const matchesType = filter === "all" || person.type === filter;

      return matchesSearch && matchesType;
    });
  }, [currentPeople, filter, search]);

  function removePerson(id: string) {
    setRemovedIds((currentIds) => (currentIds.includes(id) ? currentIds : [...currentIds, id]));
    toast.success("Prototype: profile removed from this view.");
  }

  return (
    <main className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6">
      <PageHeader
        actions={
          <Button asChild>
            <Link href="/people/new">
              <Plus aria-hidden="true" data-icon="inline-start" />
              Add person
            </Link>
          </Button>
        }
        description="Manage sample face profiles and consent status."
        title="Face Profiles"
      />
      <DemoBanner />
      <PersonSummary profiles={currentPeople} />

      <section aria-label="Face profiles" className="grid gap-4">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem] sm:items-end">
          <Field>
            <FieldLabel htmlFor="people-search">Search profiles</FieldLabel>
            <InputGroup>
              <InputGroupAddon>
                <Search aria-hidden="true" />
              </InputGroupAddon>
              <InputGroupInput
                id="people-search"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by name or type..."
                type="search"
                value={search}
              />
            </InputGroup>
          </Field>
          <Field>
            <FieldLabel id="people-type-filter-label">Filter by type</FieldLabel>
            <ToggleGroup
              aria-labelledby="people-type-filter-label"
              className="w-full flex-wrap justify-start"
              id="people-type-filter"
              onValueChange={(value) => {
                if (value && isPersonFilter(value)) {
                  setFilter(value);
                }
              }}
              size="sm"
              spacing={1}
              type="single"
              value={filter}
              variant="outline"
            >
              <ToggleGroupItem value="all">All</ToggleGroupItem>
              <ToggleGroupItem value="owner">Owner</ToggleGroupItem>
              <ToggleGroupItem value="staff">Staff</ToggleGroupItem>
              <ToggleGroupItem value="family">Family</ToggleGroupItem>
              <ToggleGroupItem value="visitor">Visitor</ToggleGroupItem>
            </ToggleGroup>
          </Field>
        </div>

        {filteredPeople.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
            {filteredPeople.map((person) => (
              <PersonCard key={person.id} onRemove={removePerson} person={person} />
            ))}
          </div>
        ) : (
          <EmptyState
            action={
              <Button asChild variant="outline">
                <Link href="/people/new">Add person</Link>
              </Button>
            }
            description="Try a different search or profile type."
            icon={UserRound}
            title="No profiles match"
          />
        )}
      </section>
    </main>
  );
}

export function PeopleLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading face profiles"
      className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="grid gap-2">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
        <Skeleton className="h-9 w-32" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton className="h-24" key={index} />
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton className="h-64" key={index} />
        ))}
      </div>
    </main>
  );
}

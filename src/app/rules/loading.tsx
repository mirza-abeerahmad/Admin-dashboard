import { Skeleton } from "@/components/ui/skeleton";

export default function RulesLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading rules"
      className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="grid gap-2">
          <Skeleton className="h-7 w-32" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
        <Skeleton className="h-9 w-28" />
      </div>
      <Skeleton className="h-16" />
      <Skeleton className="h-9 w-56" />
      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton className="h-72" key={index} />
        ))}
      </div>
    </main>
  );
}

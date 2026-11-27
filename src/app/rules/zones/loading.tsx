import { Skeleton } from "@/components/ui/skeleton";

export default function RuleZonesLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading camera zones"
      className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="grid gap-2">
          <Skeleton className="h-7 w-32" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <Skeleton className="h-9 w-28" />
      </div>
      <Skeleton className="h-16" />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(20rem,0.75fr)]">
        <Skeleton className="h-[38rem]" />
        <Skeleton className="h-80" />
      </div>
    </main>
  );
}

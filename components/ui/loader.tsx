import { cn } from "@/lib/utils";

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cn("inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent", className)}
      aria-hidden="true"
    />
  );
}

export function FullPageLoader({ label }: { label: string }) {
  return (
    <div className="mx-auto flex min-h-[40vh] max-w-7xl items-center justify-center gap-3 px-6 py-10 text-slate-600">
      <Spinner className="h-5 w-5" />
      <span>{label}</span>
    </div>
  );
}

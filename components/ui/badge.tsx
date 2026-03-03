import { cn } from "@/lib/utils";

const toneStyles = {
  neutral: "bg-slate-100 text-slate-700",
  success: "bg-emerald-100 text-emerald-700",
  warning: "bg-amber-100 text-amber-700",
  danger: "bg-rose-100 text-rose-700",
  info: "bg-sky-100 text-sky-700",
} as const;

interface BadgeProps extends React.ComponentProps<"span"> {
  tone?: keyof typeof toneStyles;
}

export function Badge({ className, tone = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-semibold", toneStyles[tone], className)}
      {...props}
    />
  );
}

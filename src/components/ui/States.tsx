import type { ReactNode } from "react";
import { AlertTriangle, Inbox } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function LoadingState({
  label = "Loading…",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] border border-linen/60 bg-ivory-soft/70 px-6 py-10 text-center",
        className,
      )}
    >
      <span
        className="h-6 w-6 animate-spin rounded-full border-2 border-gold/40 border-t-olive"
        aria-hidden="true"
      />
      <p className="text-xs uppercase tracking-[0.2em] text-ink-muted">{label}</p>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] border border-dashed border-linen bg-ivory-soft/60 px-6 py-12 text-center",
        className,
      )}
    >
      <Inbox className="h-6 w-6 text-gold-ink" strokeWidth={1.35} aria-hidden="true" />
      <h3 className="font-serif text-2xl text-obsidian">{title}</h3>
      <p className="max-w-md text-sm leading-relaxed text-ink-muted">{description}</p>
      {action ? <div className="pt-2">{action}</div> : null}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description,
  action,
  className,
}: {
  title?: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] border border-danger/25 bg-danger-bg px-6 py-10 text-center",
        className,
      )}
    >
      <AlertTriangle className="h-6 w-6 text-danger" strokeWidth={1.35} aria-hidden="true" />
      <h3 className="font-serif text-2xl text-obsidian">{title}</h3>
      <p className="max-w-md text-sm leading-relaxed text-danger/90">{description}</p>
      {action ? <div className="pt-2">{action}</div> : null}
    </div>
  );
}

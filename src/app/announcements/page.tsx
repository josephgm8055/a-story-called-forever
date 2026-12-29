import type { Metadata } from "next";
import { Bell, Pin } from "lucide-react";
import { Badge, Card, EmptyState, SectionHeading } from "@/components/ui";
import { getActiveAnnouncements } from "@/lib/dal/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Wedding Announcements",
  description: "Live updates, parking notices, and ceremony guidance for guests.",
};

export default async function AnnouncementsPage() {
  const result = await getActiveAnnouncements();

  return (
    <section className="paper-grain min-h-[75svh] px-5 py-20 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-4xl space-y-10">
        <SectionHeading
          as="h1"
          eyebrow="Guest Updates"
          title="Wedding Announcements"
          description="Official ceremony timing updates, venue guidance, and wedding-day notices published by the family."
        />

        {result.data.length === 0 ? (
          <EmptyState
            title="No active announcements"
            description={
              result.configured
                ? "All current ceremony timings and venue notes are up to date."
                : "Supabase is not configured in this environment yet. Once connected, published announcements appear here in real time."
            }
          />
        ) : (
          <div className="space-y-4">
            {result.data.map((ann) => (
              <Card
                key={ann.id}
                tone="ivory"
                className={
                  ann.severity === "urgent"
                    ? "border-danger/45 bg-danger-bg/60"
                    : ann.severity === "important"
                      ? "border-gold/55 bg-ivory-soft"
                      : "border-linen/70"
                }
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-gold-ink" strokeWidth={1.5} aria-hidden="true" />
                    <h2 className="font-serif text-2xl text-obsidian">{ann.title}</h2>
                  </div>
                  <div className="flex items-center gap-2">
                    {ann.isPinned ? (
                      <Badge tone="gold">
                        <Pin className="mr-1 h-3 w-3" strokeWidth={1.6} />
                        Pinned
                      </Badge>
                    ) : null}
                    <Badge
                      tone={
                        ann.severity === "urgent"
                          ? "dark"
                          : ann.severity === "important"
                            ? "gold"
                            : "olive"
                      }
                    >
                      {ann.severity}
                    </Badge>
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-ink-muted">{ann.body}</p>
              </Card>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

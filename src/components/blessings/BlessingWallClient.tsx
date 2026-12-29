"use client";

import { useState } from "react";
import { Heart, MessageSquareHeart, Pin } from "lucide-react";
import { Badge, Button, Card, EmptyState, Input } from "@/components/ui";
import type { PublicBlessing } from "@/lib/dal/types";

export function BlessingWallClient({
  configured,
  isOpen,
  initialBlessings,
}: {
  configured: boolean;
  isOpen: boolean;
  initialBlessings: PublicBlessing[];
}) {
  const [blessings, setBlessings] = useState<PublicBlessing[]>(initialBlessings);
  const [formOpen, setFormOpen] = useState(false);
  const [authorName, setAuthorName] = useState("");
  const [relationshipLabel, setRelationshipLabel] = useState("");
  const [scriptureRef, setScriptureRef] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reactingId, setReactingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  const [reactedIds, setReactedIds] = useState<Record<string, boolean>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setNotice(null);

    try {
      const res = await fetch("/api/blessings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName,
          relationshipLabel,
          scriptureRef,
          message,
          website: "",
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setNotice({
          tone: "err",
          text: data.error ?? "Unable to submit your blessing right now.",
        });
        return;
      }

      setAuthorName("");
      setRelationshipLabel("");
      setScriptureRef("");
      setMessage("");
      setFormOpen(false);
      setNotice({
        tone: "ok",
        text: "Thank you for your blessing. It will appear on the wall once reviewed by the family.",
      });
    } catch {
      setNotice({
        tone: "err",
        text: "Network error while submitting your blessing. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleReact = async (blessingId: string) => {
    if (!configured || reactingId) return;
    setReactingId(blessingId);
    try {
      const res = await fetch(`/api/blessings/${blessingId}/react`, {
        method: "POST",
      });
      const data = (await res.json()) as {
        result?: { reacted: boolean; amen_count: number };
      };
      if (res.ok && data.result) {
        const { reacted, amen_count } = data.result;
        setReactedIds((prev) => ({ ...prev, [blessingId]: reacted }));
        setBlessings((prev) =>
          prev.map((b) =>
            b.id === blessingId ? { ...b, amenCount: amen_count } : b,
          ),
        );
      }
    } finally {
      setReactingId(null);
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col items-center justify-center gap-3 text-center">
        {!configured ? (
          <Badge tone="neutral">Database Not Connected Yet</Badge>
        ) : !isOpen ? (
          <Badge tone="neutral">Submissions Currently Closed</Badge>
        ) : (
          <Button
            variant="primary"
            onClick={() => {
              setFormOpen((prev) => !prev);
              setNotice(null);
            }}
            aria-expanded={formOpen}
          >
            <MessageSquareHeart className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            {formOpen ? "Close Form" : "Write a Blessing"}
          </Button>
        )}

        {!configured ? (
          <p className="max-w-lg text-sm text-ink-muted">
            Supabase environment variables are not configured in this deployment yet. Once
            connected, family and friends can leave moderated prayers and wishes here.
          </p>
        ) : null}
      </div>

      {notice ? (
        <div
          role={notice.tone === "err" ? "alert" : "status"}
          className={`mx-auto max-w-2xl rounded-[var(--radius-editorial)] border px-5 py-3.5 text-sm ${
            notice.tone === "err"
              ? "border-danger/30 bg-danger-bg text-danger"
              : "border-olive/30 bg-olive-mist text-olive-deep"
          }`}
        >
          {notice.text}
        </div>
      ) : null}

      {formOpen && configured && isOpen ? (
        <Card tone="ivory" className="mx-auto max-w-2xl border-gold/35">
          <form onSubmit={handleSubmit} className="space-y-4">
            <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" defaultValue="" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="blessing-author"
                label="Your name"
                required
                maxLength={80}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="e.g. Uncle Thomas & Family"
              />
              <Input
                id="blessing-rel"
                label="Relationship (optional)"
                maxLength={60}
                value={relationshipLabel}
                onChange={(e) => setRelationshipLabel(e.target.value)}
                placeholder="e.g. Parish Friend, Cousin"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="blessing-message"
                className="text-xs font-medium uppercase tracking-[0.16em] text-ink-muted"
              >
                Prayer or Blessing
              </label>
              <textarea
                id="blessing-message"
                required
                rows={4}
                maxLength={1000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write a blessing, prayer, or wish for the couple…"
                className="w-full rounded-[var(--radius-editorial)] border border-linen bg-ivory px-3.5 py-2.5 text-sm text-obsidian placeholder:text-ink-muted/70 hover:border-gold-ink/60 focus-visible:border-gold-ink"
              />
            </div>

            <Input
              id="blessing-scripture"
              label="Scripture reference (optional)"
              maxLength={80}
              value={scriptureRef}
              onChange={(e) => setScriptureRef(e.target.value)}
              placeholder="e.g. 1 Corinthians 13:13"
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <p className="text-xs text-ink-muted">
                All messages are reviewed before appearing publicly.
              </p>
              <Button type="submit" variant="primary" isLoading={submitting}>
                Submit Blessing
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      {blessings.length === 0 ? (
        <EmptyState
          title="No published blessings yet"
          description={
            configured
              ? "Be the first to leave a prayer or warm wish for the couple."
              : "Connect your Supabase project to enable the live blessing wall and moderation queue."
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {blessings.map((blessing) => {
            const active = Boolean(reactedIds[blessing.id]);
            return (
              <Card
                key={blessing.id}
                tone="ivory"
                className={`flex flex-col justify-between gap-5 ${blessing.isPinned ? "border-gold/60 bg-ivory-soft" : "border-linen/70"}`}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-serif text-xl text-obsidian">
                        {blessing.authorName}
                      </p>
                      {blessing.relationshipLabel ? (
                        <p className="text-[0.7rem] uppercase tracking-[0.14em] text-gold-ink">
                          {blessing.relationshipLabel}
                        </p>
                      ) : null}
                    </div>
                    {blessing.isPinned ? (
                      <Badge tone="gold">
                        <Pin className="mr-1 h-3 w-3" strokeWidth={1.6} aria-hidden="true" />
                        Pinned
                      </Badge>
                    ) : null}
                  </div>
                  <p className="text-sm leading-[1.8] text-ink-muted">
                    “{blessing.message}”
                  </p>
                  {blessing.scriptureRef ? (
                    <p className="text-xs italic text-olive-deep">
                      — {blessing.scriptureRef}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center justify-between border-t border-linen/60 pt-3">
                  <span className="text-[0.68rem] uppercase tracking-[0.14em] text-ink-muted">
                    {new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(
                      new Date(blessing.createdAt),
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleReact(blessing.id)}
                    disabled={reactingId === blessing.id}
                    aria-pressed={active}
                    className={`inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-editorial)] border px-3.5 text-xs transition-colors cursor-pointer ${
                      active
                        ? "border-olive bg-olive text-ivory"
                        : "border-linen bg-ivory-soft text-obsidian hover:border-gold-ink"
                    }`}
                  >
                    <Heart
                      className="h-3.5 w-3.5"
                      strokeWidth={1.5}
                      fill={active ? "currentColor" : "none"}
                      aria-hidden="true"
                    />
                    <span>Amen · {blessing.amenCount}</span>
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

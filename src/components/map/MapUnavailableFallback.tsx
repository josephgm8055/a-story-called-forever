import { List } from "lucide-react";
import { SanctuarySilhouetteFallback } from "@/components/motifs/SanctuarySilhouetteFallback";
import { Button, Card } from "@/components/ui";

interface MapUnavailableFallbackProps {
  title?: string;
  description?: string;
  onViewList?: () => void;
}

/**
 * Heirloom parchment fallback rendered when map configuration data is empty
 * or unavailable, keeping venue navigation calm and dignified.
 */
export function MapUnavailableFallback({
  title = "Illustrated map awaiting venue coordinates",
  description = "Map artwork or verified venue data is temporarily unavailable. Switch to the directory view to review available schedule and address placeholders.",
  onViewList,
}: MapUnavailableFallbackProps) {
  return (
    <Card tone="ivory" className="parchment-card border-gold/40 p-6 sm:p-10">
      <div className="mx-auto flex max-w-lg flex-col items-center gap-5 text-center">
        <div className="w-full overflow-hidden rounded-[var(--radius-editorial)] border border-linen/70">
          <SanctuarySilhouetteFallback
            tone="light"
            label="Wedding journey map unavailable"
            className="py-8"
          />
        </div>
        <h3 className="font-serif text-3xl text-obsidian">{title}</h3>
        <p className="text-sm leading-relaxed text-ink-muted">{description}</p>
        {onViewList ? (
          <Button variant="primary" size="md" onClick={onViewList}>
            <List className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            Open venue directory
          </Button>
        ) : null}
      </div>
    </Card>
  );
}

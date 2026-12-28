"use client";

import { useState } from "react";
import { Badge, Button, type ButtonVariant } from "@/components/ui";

const VARIANTS: readonly { variant: ButtonVariant; label: string }[] = [
  { variant: "primary", label: "Primary Olive" },
  { variant: "gold", label: "Antique Gold" },
  { variant: "outline", label: "Outline" },
  { variant: "ghost", label: "Ghost" },
];

export function ButtonSpecimen() {
  const [lastTriggered, setLastTriggered] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSavingDemo = () => {
    setSaving(true);
    setLastTriggered("Loading state preview triggered");
    window.setTimeout(() => setSaving(false), 900);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-3">
        {VARIANTS.map(({ variant, label }) => (
          <Button
            key={variant}
            variant={variant}
            onClick={() => setLastTriggered(`Activated "${label}" button variant`)}
          >
            {label}
          </Button>
        ))}
        <Button variant="primary" isLoading={saving} onClick={handleSavingDemo}>
          {saving ? "Saving" : "Test Loading"}
        </Button>
      </div>
      <p className="min-h-5 text-xs text-ink-muted" aria-live="polite">
        {lastTriggered ?? "Select any control above to verify focus, hover, and loading states."}
      </p>
      <div className="flex flex-wrap gap-2 border-t border-linen/50 pt-5">
        <Badge tone="olive">Confirmed</Badge>
        <Badge tone="gold">Placeholder</Badge>
        <Badge tone="neutral">Planned</Badge>
        <Badge tone="dark">Dark Surface</Badge>
      </div>
    </div>
  );
}

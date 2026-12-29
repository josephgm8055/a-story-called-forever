"use client";

import { useEffect } from "react";
import { Button, ErrorState } from "@/components/ui";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled route error:", error);
  }, [error]);

  return (
    <section className="mx-auto flex min-h-[75dvh] max-w-2xl items-center justify-center px-5 pb-20 pt-28">
      <ErrorState
        title="We could not open this page"
        description="A temporary issue interrupted loading. Please try again, or return to the invitation home."
        action={
          <Button variant="primary" onClick={reset}>
            Try again
          </Button>
        }
      />
    </section>
  );
}

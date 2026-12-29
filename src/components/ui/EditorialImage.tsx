"use client";

import { useState } from "react";
import Image, { type ImageProps } from "next/image";
import { SanctuarySilhouetteFallback } from "@/components/motifs/SanctuarySilhouetteFallback";
import { cn } from "@/lib/utils/cn";

export interface EditorialImageProps extends Omit<ImageProps, "onError" | "onLoad"> {
  fallbackLabel?: string;
  fallbackTone?: "light" | "dark";
  wrapperClassName?: string;
}

/**
 * Image wrapper providing smooth shimmer loading state, graceful fade-in,
 * and bespoke Kerala sanctuary parchment fallback if an asset fails to load.
 */
export function EditorialImage({
  alt,
  fallbackLabel,
  fallbackTone = "dark",
  wrapperClassName,
  className,
  priority,
  ...props
}: EditorialImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div className={cn("relative overflow-hidden", wrapperClassName)}>
      {!loaded && !failed && !priority ? (
        <div className="image-shimmer absolute inset-0" aria-hidden="true" />
      ) : null}

      {failed ? (
        <SanctuarySilhouetteFallback
          label={fallbackLabel ?? alt}
          tone={fallbackTone}
          className="absolute inset-0"
        />
      ) : (
        <Image
          alt={alt}
          priority={priority}
          className={cn(
            "transition-opacity duration-700 ease-out",
            loaded || priority ? "opacity-100" : "opacity-0",
            className,
          )}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          {...props}
        />
      )}
    </div>
  );
}

import { OliveRule } from "@/components/motifs/OliveRule";
import { cn } from "@/lib/utils/cn";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
  as?: "h1" | "h2";
  showRule?: boolean;
  className?: string;
  id?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  tone = "light",
  as: HeadingTag = "h2",
  showRule = true,
  className,
  id,
}: SectionHeadingProps) {
  const isCentered = align === "center";
  const isDark = tone === "dark";

  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        isCentered ? "mx-auto max-w-2xl items-center text-center" : "items-start text-left",
        className,
      )}
    >
      {eyebrow ? (
        <p
          className={cn(
            "editorial-eyebrow",
            isDark ? "text-gold-soft" : "text-gold-ink",
          )}
        >
          {eyebrow}
        </p>
      ) : null}
      <HeadingTag
        id={id}
        className={cn(
          "font-serif text-[clamp(2rem,4.5vw,3.25rem)] leading-[1.08] tracking-[-0.015em]",
          isDark ? "text-ivory" : "text-obsidian",
        )}
      >
        {title}
      </HeadingTag>
      {showRule ? (
        <OliveRule
          tone={isDark ? "light" : "gold"}
          className={isCentered ? "max-w-xs" : "max-w-44 justify-start"}
        />
      ) : null}
      {description ? (
        <p
          className={cn(
            "max-w-xl text-sm leading-relaxed sm:text-[0.95rem]",
            isDark ? "text-ivory/75" : "text-ink-muted",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}

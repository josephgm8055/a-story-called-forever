import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type ButtonVariant = "primary" | "outline" | "gold" | "ghost" | "dark";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-olive text-ivory border border-olive hover:bg-olive-deep hover:border-olive-deep",
  outline:
    "bg-transparent text-obsidian border border-obsidian/25 hover:border-gold-ink hover:text-gold-ink",
  gold: "bg-gold-ink text-ivory border border-gold-ink hover:bg-obsidian hover:border-obsidian",
  ghost:
    "bg-transparent text-obsidian border border-transparent hover:bg-beige/70",
  dark: "bg-ivory text-obsidian border border-ivory hover:bg-beige hover:border-beige",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-10 px-4 text-xs tracking-[0.16em]",
  md: "min-h-11 px-6 text-xs tracking-[0.18em]",
  lg: "min-h-12 px-8 text-[0.78rem] tracking-[0.2em]",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}): string {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-[var(--radius-editorial)] font-sans font-medium uppercase whitespace-nowrap transition-colors duration-200 disabled:pointer-events-none disabled:opacity-55 cursor-pointer",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className,
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  isLoading = false,
  disabled,
  className,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={buttonClasses({ variant, size, className })}
      {...props}
    >
      {isLoading ? (
        <span
          className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      ) : null}
      {children}
    </button>
  );
}

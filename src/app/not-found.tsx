import Link from "next/link";
import { SyroMalabarCross } from "@/components/motifs/SyroMalabarCross";
import { buttonClasses } from "@/components/ui";

export default function NotFound() {
  return (
    <section className="paper-grain flex min-h-[75dvh] items-center justify-center px-5 pb-20 pt-28 text-center">
      <div className="mx-auto flex max-w-xl flex-col items-center gap-5">
        <SyroMalabarCross size={32} className="text-gold-ink" />
        <p className="editorial-eyebrow text-gold-ink">404 — Page Not Found</p>
        <h1 className="font-serif text-[clamp(2.25rem,5vw,3.5rem)] leading-tight text-obsidian">
          This page could not be found
        </h1>
        <p className="max-w-md text-sm leading-relaxed text-ink-muted">
          The link you followed may have moved or belongs to a future wedding chapter that is not
          published yet.
        </p>
        <Link href="/" className={buttonClasses({ variant: "primary", className: "mt-2" })}>
          Return home
        </Link>
      </div>
    </section>
  );
}

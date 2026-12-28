export function SkipLink() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-[var(--radius-editorial)] focus:bg-obsidian focus:px-4 focus:py-2.5 focus:text-xs focus:font-medium focus:uppercase focus:tracking-[0.18em] focus:text-ivory"
    >
      Skip to main content
    </a>
  );
}

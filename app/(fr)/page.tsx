export default function FrenchHomePage() {
  return (
    <main
      id="main"
      className="container-site flex min-h-dvh flex-col justify-center py-section"
    >
      <p className="mb-4 flex items-center gap-2.5 text-[0.8rem] font-semibold tracking-[0.16em] uppercase text-accent">
        <span aria-hidden className="size-2.5 rounded-[2px] bg-accent" />
        Gafieira Brussels
      </p>
      <h1 data-reveal className="font-display text-hero font-medium text-ink">
        Samba de Gafieira à Bruxelles
      </h1>
      <p className="mt-4 max-w-[65ch] font-display text-hero-sub text-muted italic">
        la danse de couple brésilienne, élégante et joyeuse.
      </p>
      <p className="mt-8 max-w-[56ch] text-muted">
        Le site est en construction.
      </p>
      <div className="mt-10">
        <a
          href="/en/"
          className="inline-flex rounded-full bg-accent px-6 py-3 font-semibold text-navy transition-colors hover:bg-accent-strong"
        >
          English version
        </a>
      </div>
      <div
        data-reveal
        className="mt-12 rounded-card bg-navy px-6 py-5 text-cream shadow-card [--d:80ms]"
      >
        <span className="font-display text-name font-medium">
          Gafieira <em className="font-medium italic">Brussels</em>
        </span>
      </div>
    </main>
  );
}

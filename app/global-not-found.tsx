import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata = {
  title: "Page introuvable · Gafieira Brussels",
  // The bilingual 404 is noindex, nofollow and stays out of the sitemap (#10).
  robots: { index: false, follow: false },
};

// A single bilingual 404: an unknown path has no locale, so French comes
// first and English follows. This file owns its <html> shell because the site
// has one root layout per locale (route groups), and neither of them applies
// to a path that matches no route.
export default function GlobalNotFound() {
  return (
    <html lang="fr" className={fontVariables}>
      <body>
        <main className="container-site flex min-h-dvh flex-col justify-center gap-10 py-section">
          <div lang="fr">
            <h1 className="font-display text-h2 font-medium text-ink">
              Page introuvable
            </h1>
            <p className="mt-3 text-muted">
              Cette page n’existe pas.{" "}
              <a
                className="font-semibold text-accent-strong underline"
                href="/"
              >
                Retour à l’accueil
              </a>
              .
            </p>
          </div>
          <div lang="en">
            <h2 className="font-display text-h2 font-medium text-ink">
              Page not found
            </h2>
            <p className="mt-3 text-muted">
              This page does not exist.{" "}
              <a
                className="font-semibold text-accent-strong underline"
                href="/en/"
              >
                Go to the English home page
              </a>
              .
            </p>
          </div>
        </main>
      </body>
    </html>
  );
}

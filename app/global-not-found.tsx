import "./globals.css";

export const metadata = {
  title: "Page introuvable · Gafieira Brussels",
};

// A single bilingual 404: an unknown path has no locale, so French comes
// first and English follows. This file owns its <html> shell because the site
// has one root layout per locale (route groups), and neither of them applies
// to a path that matches no route.
export default function GlobalNotFound() {
  return (
    <html lang="fr">
      <body>
        <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-6 p-6">
          <div lang="fr">
            <h1 className="text-2xl font-semibold">Page introuvable</h1>
            <p>
              Cette page n’existe pas.{" "}
              <a className="underline" href="/">
                Retour à l’accueil
              </a>
              .
            </p>
          </div>
          <div lang="en">
            <h2 className="text-2xl font-semibold">Page not found</h2>
            <p>
              This page does not exist.{" "}
              <a className="underline" href="/en/">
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

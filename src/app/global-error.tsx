"use client";

/**
 * QUAND LA MISE EN PAGE ELLE-MÊME NE PEUT PAS S'ÉCRIRE (3 décembre 2026).
 *
 * La lecture du compte est coupée au bout de 4 s (`src/lib/auth/supabase.ts`) : plutôt qu'un
 * écran d'Android qui reste sans fin sur l'icône, la page arrive tout de suite avec ce message
 * et un bouton. Ce fichier remplace la mise en page quand elle échoue : il écrit donc son
 * propre document, sans la feuille de style de la maison, et suit le thème du téléphone.
 */
export default function ErreurGenerale({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <html lang="fr">
      <body style={{ margin: 0 }}>
        <style>{`
          .ge { min-height: 100vh; display: grid; place-items: center; padding: 24px; box-sizing: border-box; font-family: system-ui, sans-serif; background: #f5f7fa; color: #0b2545; }
          .ge div { max-width: 340px; }
          .ge h2 { font-size: 1.25rem; margin: 0 0 8px; }
          .ge p { margin: 0 0 20px; line-height: 1.45; opacity: 0.8; }
          .ge button { font: inherit; font-weight: 600; padding: 12px 20px; min-height: 44px; border: 0; border-radius: 10px; background: #0b2545; color: #fff; }
          @media (prefers-color-scheme: dark) { .ge { background: #0b1a2e; color: #e8edf5; } .ge button { background: #e8edf5; color: #0b2545; } }
        `}</style>
        <main className="ge">
          <div>
            <h2>Connexion lente</h2>
            <p>{"La page n'a pas pu s'afficher à temps. Votre compte n'est pas touché : réessayez."}</p>
            <button type="button" onClick={() => retry()}>
              Réessayer
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}

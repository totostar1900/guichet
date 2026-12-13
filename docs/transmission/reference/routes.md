# Routes du serveur (route handlers)

> **Fichier généré** par `npm run transmission` depuis le code : ne pas le modifier à la main. Un test refuse qu'il soit périmé.
>
> **Angle mort.** Les méthodes et les gardes sont lues au texte. « Aucune détectée » ne veut pas dire « ouverte » : une garde peut vivre dans une fonction appelée ; c'est une consigne de lecture. La colonne « Porte » dit si l'adresse est sur la liste blanche de `src/lib/porte.ts` (toute la branche `/api/` l'est, chaque route portant sa propre garde). Les fichiers de métadonnées (`robots.ts`, `sitemap.ts`, `manifest.ts`) et les routes d'images ne sont pas listés.

60 routes · 8 sans garde détectée au texte.

| Adresse | Méthodes | Garde détectée dans le code | Porte (`proxy.ts`) | Planification | Fichier |
| --- | --- | --- | --- | --- | --- |
| /api/chaud | GET | secret de cron | publique | `*/5 5-21 * * *` (UTC) | `src/app/api/chaud/route.ts` |
| /api/cron/actualites | GET | secret de cron | publique | `0 4 * * *` (UTC) | `src/app/api/cron/actualites/route.ts` |
| /api/cron/actualites-hebdo | GET | secret de cron | publique | `0 16 * * 5` (UTC) | `src/app/api/cron/actualites-hebdo/route.ts` |
| /api/cron/arbitrages | GET | secret de cron | publique | `0 19 * * 1-5` (UTC) | `src/app/api/cron/arbitrages/route.ts` |
| /api/cron/beac | GET | secret de cron | publique | `0 9 * * *` (UTC) | `src/app/api/cron/beac/route.ts` |
| /api/cron/beac-courbe | GET | secret de cron | publique | `0 5 3 * *` (UTC) | `src/app/api/cron/beac-courbe/route.ts` |
| /api/cron/boc | GET | secret de cron | publique | `30 18 * * 1-5` (UTC) | `src/app/api/cron/boc/route.ts` |
| /api/cron/coupons | GET | secret de cron | publique | `0 7 * * *` (UTC) | `src/app/api/cron/coupons/route.ts` |
| /api/cron/emetteurs | GET | secret de cron | publique | `0 6 * * 1` (UTC) | `src/app/api/cron/emetteurs/route.ts` |
| /api/cron/epargne | GET | secret de cron ; jeton ou signature d'un tiers | publique | `0 8 * * *` (UTC) | `src/app/api/cron/epargne/route.ts` |
| /api/cron/lire-adjudications | GET | secret de cron ; jeton ou signature d'un tiers | publique |  | `src/app/api/cron/lire-adjudications/route.ts` |
| /api/cron/note-indice | GET | secret de cron | publique | `40 6 3 * *` (UTC) | `src/app/api/cron/note-indice/route.ts` |
| /api/cron/note-trimestre | GET | secret de cron | publique | `0 7 5 1,4,7,10 *` (UTC) | `src/app/api/cron/note-trimestre/route.ts` |
| /api/cron/pays | GET | secret de cron | publique | `0 6 5 * *` (UTC) | `src/app/api/cron/pays/route.ts` |
| /api/cron/point | GET | secret de cron | publique | `30 6 * * 1-5` (UTC) | `src/app/api/cron/point/route.ts` |
| /api/cron/purge-gestes | GET | secret de cron | publique | `0 3 2 * *` (UTC) | `src/app/api/cron/purge-gestes/route.ts` |
| /api/cron/relances | GET | secret de cron | publique | `20 9 * * *` (UTC) | `src/app/api/cron/relances/route.ts` |
| /api/cron/sondage | GET | secret de cron | publique | `40 6 * * *` (UTC) | `src/app/api/cron/sondage/route.ts` |
| /api/cron/suivi | GET | secret de cron | publique | `15 7 * * *` (UTC) | `src/app/api/cron/suivi/route.ts` |
| /api/documents/[id] | GET | session lue (getSession) | publique |  | `src/app/api/documents/[id]/route.ts` |
| /api/documents/convention-modele | GET | session lue (getSession) ; jeton ou signature d'un tiers | publique |  | `src/app/api/documents/convention-modele/route.ts` |
| /api/documents/mandat-apercu/[id] | GET | session lue (getSession) ; jeton ou signature d'un tiers | publique |  | `src/app/api/documents/mandat-apercu/[id]/route.ts` |
| /api/documents/mandat-copie/[id] | GET | contrôle desk (isDesk) ; session lue (getSession) | publique |  | `src/app/api/documents/mandat-copie/[id]/route.ts` |
| /api/documents/ordre/[id] | GET | contrôle desk (isDesk) ; session lue (getSession) | publique |  | `src/app/api/documents/ordre/[id]/route.ts` |
| /api/guide-index | GET | contrôle desk (isDesk) ; session lue (getSession) | publique |  | `src/app/api/guide-index/route.ts` |
| /api/inbound/email | POST | jeton ou signature d'un tiers | publique |  | `src/app/api/inbound/email/route.ts` |
| /api/inbound/resend | POST | jeton ou signature d'un tiers | publique |  | `src/app/api/inbound/resend/route.ts` |
| /api/mobile-money/avis | POST | jeton ou signature d'un tiers | publique |  | `src/app/api/mobile-money/avis/route.ts` |
| /api/prelevements/[dueOn] | GET | desk | publique |  | `src/app/api/prelevements/[dueOn]/route.ts` |
| /api/push | POST, PUT, DELETE | session lue (getSession) | publique |  | `src/app/api/push/route.ts` |
| /api/statuts | GET | contrôle desk (isDesk) ; session lue (getSession) | publique |  | `src/app/api/statuts/route.ts` |
| /api/whatsapp/webhook | GET, POST | jeton ou signature d'un tiers | publique |  | `src/app/api/whatsapp/webhook/route.ts` |
| /auth/callback | GET | aucune détectée : à lire | publique |  | `src/app/auth/callback/route.ts` |
| /auth/session | POST | aucune détectée : à lire | publique |  | `src/app/auth/session/route.ts` |
| /desk/a-valider/modele | GET | desk | connexion exigée |  | `src/app/desk/a-valider/modele/route.ts` |
| /desk/a-valider/source/[id] | GET | contrôle desk (isDesk) ; session lue (getSession) | connexion exigée |  | `src/app/desk/a-valider/source/[id]/route.ts` |
| /desk/adjudications/export | GET | contrôle desk (isDesk) ; session lue (getSession) | connexion exigée |  | `src/app/desk/adjudications/export/route.ts` |
| /desk/adjudications/source/[id] | GET | contrôle desk (isDesk) ; session lue (getSession) | connexion exigée |  | `src/app/desk/adjudications/source/[id]/route.ts` |
| /desk/analyses/export | GET | contrôle desk (isDesk) ; session lue (getSession) | connexion exigée |  | `src/app/desk/analyses/export/route.ts` |
| /desk/bulletins/pdf/[seance] | GET | contrôle desk (isDesk) ; session lue (getSession) | connexion exigée |  | `src/app/desk/bulletins/pdf/[seance]/route.ts` |
| /desk/clients/piece/[fileId]/[kind] | GET | contrôle desk (isDesk) ; session lue (getSession) | connexion exigée |  | `src/app/desk/clients/piece/[fileId]/[kind]/route.ts` |
| /desk/commissionnement/export | GET | direction (responsable) | connexion exigée |  | `src/app/desk/commissionnement/export/route.ts` |
| /desk/courbes-beac/export | GET | contrôle desk (isDesk) ; session lue (getSession) | connexion exigée |  | `src/app/desk/courbes-beac/export/route.ts` |
| /desk/depot/boc/[date] | GET | contrôle desk (isDesk) ; session lue (getSession) | connexion exigée |  | `src/app/desk/depot/boc/[date]/route.ts` |
| /desk/indice/pdf | GET | desk | connexion exigée |  | `src/app/desk/indice/pdf/route.ts` |
| /desk/journal/gestes.csv | GET | contrôle desk (isDesk) ; session lue (getSession) | connexion exigée |  | `src/app/desk/journal/gestes.csv/route.ts` |
| /desk/messages/piece/[messageId]/[index] | GET | contrôle desk (isDesk) ; session lue (getSession) | connexion exigée |  | `src/app/desk/messages/piece/[messageId]/[index]/route.ts` |
| /desk/referentiel/modeles/preview | GET | contrôle desk (isDesk) ; session lue (getSession) | connexion exigée |  | `src/app/desk/referentiel/modeles/preview/route.ts` |
| /desk/registre/export | GET | desk | connexion exigée |  | `src/app/desk/registre/export/route.ts` |
| /desk/reporting/export | GET | contrôle desk (isDesk) ; session lue (getSession) | connexion exigée |  | `src/app/desk/reporting/export/route.ts` |
| /desk/reporting/pdf | GET | desk | connexion exigée |  | `src/app/desk/reporting/pdf/route.ts` |
| /desk/sondage/export | GET | contrôle desk (isDesk) ; session lue (getSession) | connexion exigée |  | `src/app/desk/sondage/export/route.ts` |
| /desk/statuts/messages | GET | contrôle desk (isDesk) ; session lue (getSession) | connexion exigée |  | `src/app/desk/statuts/messages/route.ts` |
| /indice/note/[trimestre]/pdf | GET | aucune détectée : à lire | publique |  | `src/app/indice/note/[trimestre]/pdf/route.ts` |
| /indice/serie.csv | GET | aucune détectée : à lire | connexion exigée |  | `src/app/indice/serie.csv/route.ts` |
| /moi/activite/mon-activite.csv | GET | session lue (getSession) | connexion exigée |  | `src/app/moi/activite/mon-activite.csv/route.ts` |
| /offres/[id]/doc/[n] | GET | aucune détectée : à lire | connexion exigée |  | `src/app/offres/[id]/doc/[n]/route.ts` |
| /offres/[id]/fiche | GET | aucune détectée : à lire | connexion exigée |  | `src/app/offres/[id]/fiche/route.ts` |
| /pieces/[id] | GET | aucune détectée : à lire | connexion exigée |  | `src/app/pieces/[id]/route.ts` |
| /societes/[mnemo]/rapport | GET | aucune détectée : à lire | connexion exigée |  | `src/app/societes/[mnemo]/rapport/route.ts` |

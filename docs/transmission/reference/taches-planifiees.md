# Tâches planifiées (Vercel Cron)

> **Fichier généré** par `npm run transmission` depuis le code : ne pas le modifier à la main. Un test refuse qu'il soit périmé.
>
> **Angle mort.** Lues dans `vercel.json`. L'heure est en **UTC** (Douala = UTC+1 : 18 h 30 UTC = 19 h 30 à Douala). Ce que chaque tâche fait n'est pas décrit ici (voir la carte de l'existant) ; leur garde est le secret de cron que Vercel envoie. Le plan d'hébergement limite la fréquence minimale.

18 tâches · région de calcul : `dub1`.

| Route | Cron (UTC) | Fichier |
| --- | --- | --- |
| `/api/cron/coupons` | `0 7 * * *` | `src/app/api/cron/coupons/route.ts` |
| `/api/cron/boc` | `30 18 * * 1-5` | `src/app/api/cron/boc/route.ts` |
| `/api/cron/emetteurs` | `0 6 * * 1` | `src/app/api/cron/emetteurs/route.ts` |
| `/api/cron/suivi` | `15 7 * * *` | `src/app/api/cron/suivi/route.ts` |
| `/api/cron/point` | `30 6 * * 1-5` | `src/app/api/cron/point/route.ts` |
| `/api/cron/actualites` | `0 4 * * *` | `src/app/api/cron/actualites/route.ts` |
| `/api/cron/actualites-hebdo` | `0 16 * * 5` | `src/app/api/cron/actualites-hebdo/route.ts` |
| `/api/cron/note-indice` | `40 6 3 * *` | `src/app/api/cron/note-indice/route.ts` |
| `/api/cron/note-trimestre` | `0 7 5 1,4,7,10 *` | `src/app/api/cron/note-trimestre/route.ts` |
| `/api/cron/epargne` | `0 8 * * *` | `src/app/api/cron/epargne/route.ts` |
| `/api/cron/beac` | `0 9 * * *` | `src/app/api/cron/beac/route.ts` |
| `/api/cron/beac-courbe` | `0 5 3 * *` | `src/app/api/cron/beac-courbe/route.ts` |
| `/api/cron/pays` | `0 6 5 * *` | `src/app/api/cron/pays/route.ts` |
| `/api/cron/purge-gestes` | `0 3 2 * *` | `src/app/api/cron/purge-gestes/route.ts` |
| `/api/cron/relances` | `20 9 * * *` | `src/app/api/cron/relances/route.ts` |
| `/api/cron/arbitrages` | `0 19 * * 1-5` | `src/app/api/cron/arbitrages/route.ts` |
| `/api/cron/sondage` | `40 6 * * *` | `src/app/api/cron/sondage/route.ts` |
| `/api/chaud` | `*/5 5-21 * * *` | `src/app/api/chaud/route.ts` |

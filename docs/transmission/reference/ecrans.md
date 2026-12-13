# Écrans et accès

> **Fichier généré** par `npm run transmission` depuis le code : ne pas le modifier à la main. Un test refuse qu'il soit périmé.
>
> **Angle mort.** L'accès est lu au texte (appel de `requireDesk`, `requireResponsable`, `requireGestionnaire`, `requireSession` dans la page ou l'un de ses `layout.tsx`, sinon la liste blanche de `src/lib/porte.ts`). Une garde posée par un composant partagé ou par une action n'apparaît pas : « connexion exigée par la porte » veut dire que la page n'exige que d'être connecté **ou** que sa garde est ailleurs. Les routes parallèles (`@…`) et interceptées (`(.)…`) ne sont pas des adresses à part et ne sont pas listées. Le contenu d'une page (objectif, états vides) n'est pas décrit ici : voir la carte de l'existant.

185 écrans · 30 publics · 61 desk · 10 direction · 1 gestionnaire · 49 avec une garde de session · 34 derrière la porte seule.

| Adresse | Accès | Fichier |
| --- | --- | --- |
| / | public (liste blanche `porte.ts`) | `src/app/page.tsx` |
| /a-propos | public (liste blanche `porte.ts`) | `src/app/a-propos/page.tsx` |
| /activite | connecté | `src/app/activite/page.tsx` |
| /actualites | connexion exigée par la porte (`proxy.ts`) | `src/app/actualites/page.tsx` |
| /agir | connexion exigée par la porte (`proxy.ts`) | `src/app/agir/page.tsx` |
| /aide | public (liste blanche `porte.ts`) | `src/app/aide/page.tsx` |
| /calendrier | connexion exigée par la porte (`proxy.ts`) | `src/app/calendrier/page.tsx` |
| /comparer | connexion exigée par la porte (`proxy.ts`) | `src/app/comparer/page.tsx` |
| /connexion | public (liste blanche `porte.ts`) — le texte cite aussi « connecté » | `src/app/connexion/page.tsx` |
| /connexion/creer | public (liste blanche `porte.ts`) | `src/app/connexion/creer/page.tsx` |
| /connexion/mfa | public (liste blanche `porte.ts`) | `src/app/connexion/mfa/page.tsx` |
| /desk | desk | `src/app/desk/page.tsx` |
| /desk/a-la-une | desk | `src/app/desk/a-la-une/page.tsx` |
| /desk/a-valider | desk | `src/app/desk/a-valider/page.tsx` |
| /desk/a-valider/chargement | desk | `src/app/desk/a-valider/chargement/page.tsx` |
| /desk/actualites | desk | `src/app/desk/actualites/page.tsx` |
| /desk/adjudications | desk | `src/app/desk/adjudications/page.tsx` |
| /desk/adjudications/import | desk | `src/app/desk/adjudications/import/page.tsx` |
| /desk/adjudications/tableau | desk | `src/app/desk/adjudications/tableau/page.tsx` |
| /desk/analyses | desk | `src/app/desk/analyses/page.tsx` |
| /desk/annonce | desk | `src/app/desk/annonce/page.tsx` |
| /desk/approbations | desk | `src/app/desk/approbations/page.tsx` |
| /desk/beac | desk | `src/app/desk/beac/page.tsx` |
| /desk/budgets | desk | `src/app/desk/budgets/page.tsx` |
| /desk/budgets/[pays] | desk | `src/app/desk/budgets/[pays]/page.tsx` |
| /desk/bulletins | desk | `src/app/desk/bulletins/page.tsx` |
| /desk/bulletins/[seance] | desk | `src/app/desk/bulletins/[seance]/page.tsx` |
| /desk/clients | desk | `src/app/desk/clients/page.tsx` |
| /desk/clients/activite | desk | `src/app/desk/clients/activite/page.tsx` |
| /desk/clients/quantitatif | desk | `src/app/desk/clients/quantitatif/page.tsx` |
| /desk/commissionnement | direction (responsable) | `src/app/desk/commissionnement/page.tsx` |
| /desk/comparer | desk | `src/app/desk/comparer/page.tsx` |
| /desk/courbe | desk | `src/app/desk/courbe/page.tsx` |
| /desk/courbes-beac | desk | `src/app/desk/courbes-beac/page.tsx` |
| /desk/depot | desk | `src/app/desk/depot/page.tsx` |
| /desk/dette | desk | `src/app/desk/dette/page.tsx` |
| /desk/docs | desk | `src/app/desk/docs/page.tsx` |
| /desk/docs/[slug] | desk | `src/app/desk/docs/[slug]/page.tsx` |
| /desk/docs/notes | desk | `src/app/desk/docs/notes/page.tsx` |
| /desk/documents | desk | `src/app/desk/documents/page.tsx` |
| /desk/encaissements | desk | `src/app/desk/encaissements/page.tsx` |
| /desk/equipe | direction (responsable) | `src/app/desk/equipe/page.tsx` |
| /desk/fonds | desk | `src/app/desk/fonds/page.tsx` |
| /desk/frais | desk | `src/app/desk/frais/page.tsx` |
| /desk/frais/rapprochement | direction (responsable) | `src/app/desk/frais/rapprochement/page.tsx` |
| /desk/frais/suivi | direction (responsable) | `src/app/desk/frais/suivi/page.tsx` |
| /desk/garde | desk | `src/app/desk/garde/page.tsx` |
| /desk/gestionnaires | direction (responsable) | `src/app/desk/gestionnaires/page.tsx` |
| /desk/guide | desk | `src/app/desk/guide/page.tsx` |
| /desk/indice | desk | `src/app/desk/indice/page.tsx` |
| /desk/indice/apercu | desk | `src/app/desk/indice/apercu/page.tsx` |
| /desk/intentions/[id] | desk | `src/app/desk/intentions/[id]/page.tsx` |
| /desk/journal | desk | `src/app/desk/journal/page.tsx` |
| /desk/lignes/[id] | desk | `src/app/desk/lignes/[id]/page.tsx` |
| /desk/marche | desk | `src/app/desk/marche/page.tsx` |
| /desk/messages | desk | `src/app/desk/messages/page.tsx` |
| /desk/pays | desk | `src/app/desk/pays/page.tsx` |
| /desk/pays/[slug] | desk | `src/app/desk/pays/[slug]/page.tsx` |
| /desk/place | desk | `src/app/desk/place/page.tsx` |
| /desk/place/accords | desk | `src/app/desk/place/accords/page.tsx` |
| /desk/prelevements | desk | `src/app/desk/prelevements/page.tsx` |
| /desk/prelevements/copies | desk | `src/app/desk/prelevements/copies/page.tsx` |
| /desk/rapprochement | desk | `src/app/desk/rapprochement/page.tsx` |
| /desk/referentiel | desk | `src/app/desk/referentiel/page.tsx` |
| /desk/referentiel/bareme | direction (responsable) | `src/app/desk/referentiel/bareme/page.tsx` |
| /desk/referentiel/modeles | desk | `src/app/desk/referentiel/modeles/page.tsx` |
| /desk/referentiel/registre | direction (responsable) | `src/app/desk/referentiel/registre/page.tsx` |
| /desk/referentiel/reglement | direction (responsable) | `src/app/desk/referentiel/reglement/page.tsx` |
| /desk/referentiel/relances | direction (responsable) | `src/app/desk/referentiel/relances/page.tsx` |
| /desk/referentiel/souffrance | direction (responsable) | `src/app/desk/referentiel/souffrance/page.tsx` |
| /desk/registre | desk | `src/app/desk/registre/page.tsx` |
| /desk/repertoire | desk | `src/app/desk/repertoire/page.tsx` |
| /desk/reporting | desk | `src/app/desk/reporting/page.tsx` |
| /desk/resultats | desk | `src/app/desk/resultats/page.tsx` |
| /desk/robot | desk | `src/app/desk/robot/page.tsx` |
| /desk/sante | desk | `src/app/desk/sante/page.tsx` |
| /desk/societes | desk | `src/app/desk/societes/page.tsx` |
| /desk/societes/[mnemo] | desk | `src/app/desk/societes/[mnemo]/page.tsx` |
| /desk/sondage | desk | `src/app/desk/sondage/page.tsx` |
| /desk/statuts | desk | `src/app/desk/statuts/page.tsx` |
| /desk/titres | desk | `src/app/desk/titres/page.tsx` |
| /desk/virements | desk | `src/app/desk/virements/page.tsx` |
| /echeances | connecté | `src/app/echeances/page.tsx` |
| /emetteurs/[slug] | connexion exigée par la porte (`proxy.ts`) | `src/app/emetteurs/[slug]/page.tsx` |
| /favoris | connecté | `src/app/favoris/page.tsx` |
| /fonds | connexion exigée par la porte (`proxy.ts`) | `src/app/fonds/page.tsx` |
| /gestion | gestionnaire | `src/app/gestion/page.tsx` |
| /indice | connexion exigée par la porte (`proxy.ts`) | `src/app/indice/page.tsx` |
| /indice/note/[trimestre] | public (liste blanche `porte.ts`) | `src/app/indice/note/[trimestre]/page.tsx` |
| /indice/notes | public (liste blanche `porte.ts`) | `src/app/indice/notes/page.tsx` |
| /info | public (liste blanche `porte.ts`) | `src/app/info/page.tsx` |
| /info/[key] | public (liste blanche `porte.ts`) | `src/app/info/[key]/page.tsx` |
| /info/aide/[chapitre] | public (liste blanche `porte.ts`) | `src/app/info/aide/[chapitre]/page.tsx` |
| /info/comprendre | public (liste blanche `porte.ts`) | `src/app/info/comprendre/page.tsx` |
| /info/conditions | public (liste blanche `porte.ts`) | `src/app/info/conditions/page.tsx` |
| /info/conditions-generales | public (liste blanche `porte.ts`) | `src/app/info/conditions-generales/page.tsx` |
| /info/convention | public (liste blanche `porte.ts`) | `src/app/info/convention/page.tsx` |
| /info/donnees | public (liste blanche `porte.ts`) | `src/app/info/donnees/page.tsx` |
| /info/eclairages | public (liste blanche `porte.ts`) | `src/app/info/eclairages/page.tsx` |
| /info/en-bref | public (liste blanche `porte.ts`) | `src/app/info/en-bref/page.tsx` |
| /info/glossaire | public (liste blanche `porte.ts`) | `src/app/info/glossaire/page.tsx` |
| /info/investir | public (liste blanche `porte.ts`) | `src/app/info/investir/page.tsx` |
| /info/mentions | public (liste blanche `porte.ts`) | `src/app/info/mentions/page.tsx` |
| /info/parcours | public (liste blanche `porte.ts`) | `src/app/info/parcours/page.tsx` |
| /info/reclamations | public (liste blanche `porte.ts`) | `src/app/info/reclamations/page.tsx` |
| /info/risques | public (liste blanche `porte.ts`) | `src/app/info/risques/page.tsx` |
| /info/simulateur | public (liste blanche `porte.ts`) | `src/app/info/simulateur/page.tsx` |
| /info/textes | public (liste blanche `porte.ts`) | `src/app/info/textes/page.tsx` |
| /instruments | connexion exigée par la porte (`proxy.ts`) | `src/app/instruments/page.tsx` |
| /lire | connexion exigée par la porte (`proxy.ts`) | `src/app/lire/page.tsx` |
| /marche | connexion exigée par la porte (`proxy.ts`) | `src/app/marche/page.tsx` |
| /marche/adjudications | connexion exigée par la porte (`proxy.ts`) | `src/app/marche/adjudications/page.tsx` |
| /moi | connexion exigée par la porte (`proxy.ts`) | `src/app/moi/page.tsx` |
| /moi/activite | connexion exigée par la porte (`proxy.ts`) | `src/app/moi/activite/page.tsx` |
| /moi/appareil | connexion exigée par la porte (`proxy.ts`) | `src/app/moi/appareil/page.tsx` |
| /moi/argent | connecté | `src/app/moi/argent/page.tsx` |
| /moi/compte | connecté | `src/app/moi/compte/page.tsx` |
| /moi/contact | connecté | `src/app/moi/contact/page.tsx` |
| /moi/documents | connecté | `src/app/moi/documents/page.tsx` |
| /moi/documents/[id] | connecté | `src/app/moi/documents/[id]/page.tsx` |
| /moi/documents/argent | connecté | `src/app/moi/documents/argent/page.tsx` |
| /moi/documents/demarches | connecté | `src/app/moi/documents/demarches/page.tsx` |
| /moi/documents/operations | connecté | `src/app/moi/documents/operations/page.tsx` |
| /moi/documents/operations/[op] | connecté | `src/app/moi/documents/operations/[op]/page.tsx` |
| /moi/documents/signes | connecté | `src/app/moi/documents/signes/page.tsx` |
| /moi/dossier | connexion exigée par la porte (`proxy.ts`) | `src/app/moi/dossier/page.tsx` |
| /moi/epargne | connecté | `src/app/moi/epargne/page.tsx` |
| /moi/epargne/en-place | connexion exigée par la porte (`proxy.ts`) | `src/app/moi/epargne/en-place/page.tsx` |
| /moi/epargne/fonctionnement | connexion exigée par la porte (`proxy.ts`) | `src/app/moi/epargne/fonctionnement/page.tsx` |
| /moi/epargne/nouvelle | connecté | `src/app/moi/epargne/nouvelle/page.tsx` |
| /moi/garde | connecté | `src/app/moi/garde/page.tsx` |
| /moi/identite | connexion exigée par la porte (`proxy.ts`) | `src/app/moi/identite/page.tsx` |
| /moi/mobile-money | connecté | `src/app/moi/mobile-money/page.tsx` |
| /moi/mobile-money/[id] | connecté | `src/app/moi/mobile-money/[id]/page.tsx` |
| /moi/ordres | connecté | `src/app/moi/ordres/page.tsx` |
| /moi/ordres/[id] | connecté | `src/app/moi/ordres/[id]/page.tsx` |
| /moi/ordres/[id]/lire | connecté | `src/app/moi/ordres/[id]/lire/page.tsx` |
| /moi/ordres/[id]/signe | connecté | `src/app/moi/ordres/[id]/signe/page.tsx` |
| /moi/performance | connecté | `src/app/moi/performance/page.tsx` |
| /moi/prelevements | connecté | `src/app/moi/prelevements/page.tsx` |
| /moi/prelevements/[id] | connecté | `src/app/moi/prelevements/[id]/page.tsx` |
| /moi/prelevements/historique | connexion exigée par la porte (`proxy.ts`) | `src/app/moi/prelevements/historique/page.tsx` |
| /moi/prelevements/nouveau | connecté | `src/app/moi/prelevements/nouveau/page.tsx` |
| /moi/profil | connexion exigée par la porte (`proxy.ts`) | `src/app/moi/profil/page.tsx` |
| /moi/provision | connexion exigée par la porte (`proxy.ts`) | `src/app/moi/provision/page.tsx` |
| /moi/provision/alimenter | connexion exigée par la porte (`proxy.ts`) | `src/app/moi/provision/alimenter/page.tsx` |
| /moi/provision/alimenter/prelevement | connexion exigée par la porte (`proxy.ts`) | `src/app/moi/provision/alimenter/prelevement/page.tsx` |
| /moi/provision/alimenter/virement | connecté | `src/app/moi/provision/alimenter/virement/page.tsx` |
| /moi/provision/alimenter/virement/envoye | connecté | `src/app/moi/provision/alimenter/virement/envoye/page.tsx` |
| /moi/provision/placer | connecté | `src/app/moi/provision/placer/page.tsx` |
| /moi/provision/reprendre | connecté | `src/app/moi/provision/reprendre/page.tsx` |
| /moi/reclamation | connecté | `src/app/moi/reclamation/page.tsx` |
| /moi/regles | connexion exigée par la porte (`proxy.ts`) | `src/app/moi/regles/page.tsx` |
| /moi/reinvestir | connecté | `src/app/moi/reinvestir/page.tsx` |
| /moi/reinvestir/fonctionnement | connecté | `src/app/moi/reinvestir/fonctionnement/page.tsx` |
| /moi/reinvestir/instruction | connecté | `src/app/moi/reinvestir/instruction/page.tsx` |
| /moi/reinvestir/mettre | connecté | `src/app/moi/reinvestir/mettre/page.tsx` |
| /moi/reinvestir/solde | connecté | `src/app/moi/reinvestir/solde/page.tsx` |
| /moi/securite | connexion exigée par la porte (`proxy.ts`) | `src/app/moi/securite/page.tsx` |
| /moi/services | connexion exigée par la porte (`proxy.ts`) | `src/app/moi/services/page.tsx` |
| /moi/suivies | connecté | `src/app/moi/suivies/page.tsx` |
| /moi/tarifs | connexion exigée par la porte (`proxy.ts`) | `src/app/moi/tarifs/page.tsx` |
| /moi/textes | connecté | `src/app/moi/textes/page.tsx` |
| /ne-plus-recevoir | public (liste blanche `porte.ts`) | `src/app/ne-plus-recevoir/page.tsx` |
| /offres/[id] | public (liste blanche `porte.ts`) | `src/app/offres/[id]/page.tsx` |
| /offres/[id]/intention | connexion exigée par la porte (`proxy.ts`) | `src/app/offres/[id]/intention/page.tsx` |
| /ouvrir-un-compte | public (liste blanche `porte.ts`) — le texte cite aussi « connecté » | `src/app/ouvrir-un-compte/page.tsx` |
| /ouvrir-un-compte/convention | connecté | `src/app/ouvrir-un-compte/convention/page.tsx` |
| /parametres | connecté | `src/app/parametres/page.tsx` |
| /parametres/code | connecté | `src/app/parametres/code/page.tsx` |
| /pays/[slug] | connexion exigée par la porte (`proxy.ts`) | `src/app/pays/[slug]/page.tsx` |
| /place | connecté | `src/app/place/page.tsx` |
| /place/[id] | connecté | `src/app/place/[id]/page.tsx` |
| /place/[id]/fil/[pid] | connecté | `src/app/place/[id]/fil/[pid]/page.tsx` |
| /place/accord/[id] | connecté | `src/app/place/accord/[id]/page.tsx` |
| /place/deposer | connecté | `src/app/place/deposer/page.tsx` |
| /place/deposer/relire | connecté | `src/app/place/deposer/relire/page.tsx` |
| /placements | public (liste blanche `porte.ts`) | `src/app/placements/page.tsx` |
| /portefeuille | connexion exigée par la porte (`proxy.ts`) | `src/app/portefeuille/page.tsx` |
| /recherche | connecté | `src/app/recherche/page.tsx` |
| /societes | connexion exigée par la porte (`proxy.ts`) | `src/app/societes/page.tsx` |
| /societes/[mnemo] | connexion exigée par la porte (`proxy.ts`) | `src/app/societes/[mnemo]/page.tsx` |
| /sondage | connecté | `src/app/sondage/page.tsx` |
| /titres | connexion exigée par la porte (`proxy.ts`) | `src/app/titres/page.tsx` |
| /trader | connexion exigée par la porte (`proxy.ts`) | `src/app/trader/page.tsx` |

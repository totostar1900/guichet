# Page d'aide : le texte prêt pour l'ouverture de la place de marché

Brouillon du 28 novembre 2026. **Rien n'est dans l'application** : la page d'aide actuelle (`src/data/docs/aide.ts`) dit cinq sièges, et c'est exact tant que la place est fermée. Ce texte s'applique le jour où `PLACE_DE_MARCHE=on` est posé pour tous.

Règles suivies : `ETALON.md` § 10 (le geste avant la menace, un vocabulaire calme, rien de retiré, la liquidité d'abord) ; un seul mot « Frais », jamais « commission », jamais qui les perçoit ni leur décomposition ; la contrepartie reste anonyme ; la voix « vous ». L'anglais ne s'écrit qu'une fois le français validé : il est donné ici pour mémoire.

Les passages marqués **[à valider]** dépendent d'une décision encore ouverte (teneur de compte, textes du juriste) : ils ne doivent pas être publiés avant.

## 1. La ligne des sièges (chapitre « Se connecter », question « Puis-je utiliser Guichet sur mon téléphone ? »)

À remplacer dans la réponse : « La barre du bas donne cinq sièges : Accueil, Activité, Investir, Marché, Aide. »

> La barre du bas donne six sièges : Accueil, Activité, Investir, Marché, Place, Aide.

*EN, pour mémoire :* « The bottom bar gives six seats: Home, Activity, Invest, Market, Exchange, Help. »

La phrase qui suit (« Investir » ouvre d'un toucher… ) reste ; on ajoute après « Marché » : « « Place » réunit les annonces de gré à gré sur des titres non cotés. »

## 2. Nouveau chapitre : « La Place de marché »

Titre : **La Place de marché**. Promesse sous le titre : *vendre ou acheter entre clients, de gré à gré, avec Purpose pour arranger l'échange*.

Chapitre en tableau « Question · Réponse ».

| Question | Réponse |
|---|---|
| Qu'est-ce que la Place ? | Un lieu où des clients déposent une annonce pour vendre ou acheter des titres non cotés du Trésor, et reçoivent des propositions de prix. Purpose arrange l'échange : elle rapproche les deux parties, et les suit jusqu'au règlement. |
| Qui peut y participer ? | Tout client dont le dossier permet d'investir. Si le siège « Place » n'apparaît pas dans votre barre, écrivez-nous : nous regardons votre dossier. |
| Comment déposer une annonce ? | Dans « Place », touchez « Déposer une annonce » : vous choisissez la ligne, le montant (le facial, avec le nombre de titres), le prix, et vous dites si l'on peut vous en prendre une partie. Une annonce n'engage personne. La maison la relit avant de la publier ; vous pouvez ne pas être publié, et un motif vous est alors donné. |
| Mon nom est-il visible ? | Non. Les annonces et les propositions sont anonymes : personne ne voit qui vous êtes, et vous ne voyez pas qui répond. Il n'y a pas de messagerie : on répond par un prix. |
| Comment répondre à une annonce ? | Deux gestes : « Accepter le prix » ou « Proposer un autre prix ». L'annonceur voit les propositions reçues, sans nom, et en accepte une ou la refuse. |
| Puis-je en prendre une partie ? | Si le vendeur ou l'acheteur a permis le découpage, oui, à partir d'un montant minimum fixé par la maison (ou pour solder ce qui reste). Sinon, la proposition porte sur la totalité. Le montant, ou facial, s'affiche en premier, avec le nombre de titres. |
| Que se passe-t-il quand une proposition est acceptée ? | Un accord de principe est conclu, valable 72 heures. La maison vous appelle pour convenir de vos frais ; vous lisez ensuite le contrat d'échange et vous le signez avec votre code à six chiffres. Passé 72 heures sans signature des deux parties, l'accord tombe et la quantité revient à l'annonce. |
| Combien cela coûte-t-il ? | Vous lisez une seule ligne, « Frais », dans le contrat, avant de signer. Elle est convenue avec vous et vous ne signez rien sans l'avoir vue. |
| Que dois-je savoir avant de vendre ou d'acheter ? | Peu de titres non cotés s'échangent : prévoyez un délai, une annonce peut ne recevoir aucune proposition, et aucun prix n'est garanti. Le capital n'est pas garanti. Le texte complet est dans « Risques et limites ». |
| Quand les titres et l'argent changent-ils de main ? | **[à valider : dépend du teneur de compte retenu]** Les fonds de l'acheteur et les titres du vendeur sont bloqués, puis l'échange est réglé le même jour. |

## 3. Au moment de publier

1. Faire valider le français ci-dessus par vous, et les passages **[à valider]** par la conformité et le juriste.
2. Remplacer la ligne des sièges et insérer le chapitre dans `src/data/docs/aide.ts` (avec l'anglais).
3. Dans `src/test/aide-dit-vrai.test.ts`, retirer le filtre de la sixième icône (fonction `siegesDuDock`) et passer l'attendu à `["Accueil", "Activité", "Investir", "Marché", "Place", "Aide"]`.
4. Porter `checkedOn` de la page au jour de l'ouverture (`docs-exactes`).
5. Vérifier que le moteur de recherche du guide trouve le chapitre (`src/lib/guide-index.ts`) et que la page ne contient aucun détail interne (test de la page publique).
6. `npm run typecheck && npm run lint && npm test`, puis poser `PLACE_DE_MARCHE=on`.

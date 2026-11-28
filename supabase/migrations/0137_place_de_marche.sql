-- PLACE DE MARCHÉ DE GRÉ À GRÉ ET ESPACE GESTIONNAIRE : CE QUI SE LIT PAR LA DIRECTION SEULE (28 novembre 2026). À RELIRE, NON APPLIQUÉE tant que la direction ne l'a pas autorisé.
--
-- Les deux fonctionnalités rangent leurs données dans la table du desk (`desk_prive`), sans table nouvelle. La politique de la migration 0136 laisse à un opérateur tout ce qui n'est pas listé ; or :
--   · « place_accord » porte les frais convenus avec chaque partie et leurs dérogations : ce que la maison reçoit d'un client ne se lit que par la direction ;
--   · « place_fourchette » et « place_parametres » sont les réglages de la direction (fourchette de frais, écart au repère, facial minimum) ;
--   · « gestionnaire_acces » est la liste des gestionnaires invités à l'espace gestionnaire, que seule la direction pose et retire (`requireResponsable`).
-- Les annonces et les propositions (« place_annonce », « place_proposition ») restent lisibles par un opérateur : il les modère. Elles ne portent ni frais ni montant reçu d'un tiers.
-- Le serveur de l'application utilise la clef de service et applique les mêmes règles dans le code ; cette politique protège de toute lecture directe avec le jeton d'un opérateur.
--
-- La migration ne perd rien et ne convertit rien : elle remplace les deux politiques de la 0136 par les mêmes, avec quatre kinds de plus.
drop policy if exists "desk_prive : opérateurs, hors argent de tiers" on desk_prive;
drop policy if exists "desk_prive : direction" on desk_prive;

create policy "desk_prive : opérateurs, hors argent de tiers" on desk_prive
  for all
  using (is_desk() and kind not in ('partenaire', 'commission_fonds', 'releve_commissionnement', 'trailer_historique', 'frais', 'recu_de_tiers', 'place_accord', 'place_fourchette', 'place_parametres', 'gestionnaire_acces'))
  with check (is_desk() and kind not in ('partenaire', 'commission_fonds', 'releve_commissionnement', 'trailer_historique', 'frais', 'recu_de_tiers', 'place_accord', 'place_fourchette', 'place_parametres', 'gestionnaire_acces'));

create policy "desk_prive : direction" on desk_prive
  for all
  using (is_responsable())
  with check (is_responsable());

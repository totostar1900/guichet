# Base de données : tables, colonnes, accès

> **Fichier généré** par `npm run transmission` depuis le code : ne pas le modifier à la main. Un test refuse qu'il soit périmé.
>
> **Angle mort.** Lecture **textuelle** des 137 migrations de `supabase/migrations/` (pas de la base en ligne) : les types et colonnes sont ceux déclarés, pas ceux d'une base qui aurait dérivé ; les politiques de sécurité sont comptées, pas décrites ; les fonctions, déclencheurs et vues ne sont pas listés. **En cas de doute, la migration fait foi** ; pour l'état réel de la base, voir la page Santé du desk (comparaison schéma attendu / schéma vu).

67 tables · 137 migrations · 5 table(s) dont aucune migration n'active « row level security » · 0 déclaration(s) non comprise(s) par le lecteur de migrations.

**À savoir avant de reconstruire une base par les seules migrations :** `debit_batches`, `debit_draws`, `direct_debit_mandates`, `incoming_transfers`, `relectures_mesurees` n'ont pas leur sécurité par ligne dans les migrations. Une base reconstruite à partir du dépôt les laisserait ouvertes à la clé publique ; la base en ligne peut les protéger par un réglage du projet ou une action manuelle (voir la carte de l'existant). Toute nouvelle migration doit écrire `alter table … enable row level security`.

## Vue d'ensemble

| Table | Colonnes | RLS | Politiques | Créée par |
| --- | --- | --- | --- | --- |
| `acces_compte` | 15 | oui | 0 | 0085_acces_nomme |
| `approvals` | 12 | oui | 1 | 0019_audit |
| `auction_results` | 44 | oui | 0 | 0044_auction_results |
| `audit` | 14 | oui | 1 | 0019_audit |
| `beac_cout_ressources` | 10 | oui | 0 | 0103_encours_officiel |
| `beac_curves` | 7 | oui | 0 | 0050_beac_curves |
| `beac_encours_lignes` | 18 | oui | 0 | 0107_beac_encours_lignes |
| `beac_encours_officiel` | 11 | oui | 0 | 0103_encours_officiel |
| `beac_observations` | 14 | oui | 0 | 0095_journal_beac |
| `beac_yield_curves` | 12 | oui | 0 | 0102_courbes_beac |
| `budgets_etats` | 18 | oui | 0 | 0112_budgets_des_etats |
| `bulletin_jugements` | 14 | oui | 0 | 0092_jugements_de_bulletin |
| `cash_payouts` | 11 | oui | 0 | 0060_demande_de_restitution |
| `cash_reconciliations` | 9 | oui | 0 | 0061_rapprochement |
| `channel_codes` | 9 | oui | 0 | 0026_channels_devices |
| `client_actions` | 12 | oui | 0 | 0081_journal_des_gestes |
| `client_actions_mensuel` | 4 | oui | 0 | 0083_purge_du_journal_des_gestes |
| `client_cash` | 13 | oui | 0 | 0041_client_cash |
| `client_files` | 16 | oui | 2 | 0006_kyc |
| `cron_runs` | 8 | oui | 0 | 0065_tours_des_robots |
| `custody_notices` | 17 | oui | 0 | 0051_encaissements_et_garde |
| `debit_batches` | 8 | **non** | 0 | 0076_remises_de_prelevement |
| `debit_draws` | 17 | **non** | 0 | 0076_remises_de_prelevement |
| `debt_outstandings` | 21 | oui | 0 | 0096_encours_dette |
| `desk_exchanges` | 7 | oui | 0 | 0057_echanges |
| `desk_prive` | 5 | oui | 2 | 0130_desk_prive |
| `desk_threads` | 7 | oui | 0 | 0056_etat_du_fil |
| `direct_debit_mandates` | 34 | **non** | 0 | 0074_mandats_de_prelevement |
| `documents` | 21 | oui | 3 | 0004_documents |
| `emission_notices` | 23 | oui | 0 | 0049_emission_notices |
| `entite_faits` | 11 | oui | 0 | 0125_fiches_pays |
| `events` | 7 | oui | 2 | 0001_init |
| `favoris` | 5 | oui | 3 | 0123_favoris |
| `flow_reports` | 8 | oui | 0 | 0062_le_client_temoigne |
| `fund_navs` | 18 | oui | 2 | 0010_boc |
| `inbound_messages` | 14 | oui | 1 | 0005_notifications |
| `incoming_transfers` | 16 | **non** | 0 | 0075_virements_entrants |
| `intake_items` | 21 | oui | 1 | 0003_intake |
| `intents` | 48 | oui | 3 | 0001_init |
| `issuer_documents` | 10 | oui | 2 | 0012_capitalisation |
| `issuer_financials` | 23 | oui | 0 | 0104_comptes_emetteurs |
| `library_items` | 6 | oui | 0 | 0098_bibliotheque |
| `market_bulletins` | 15 | oui | 2 | 0010_boc |
| `mobile_money_payments` | 15 | oui | 1 | 0138_versements_mobile_money |
| `news` | 25 | oui | 2 | 0025_news |
| `notes_budget` | 17 | oui | 0 | 0112_budgets_des_etats |
| `notifications` | 16 | oui | 1 | 0005_notifications |
| `offer_versions` | 12 | oui | 2 | 0001_init |
| `offers` | 54 | oui | 2 | 0001_init |
| `oja_imports` | 16 | oui | 0 | 0124_sources_des_seances |
| `pays_indicateurs` | 7 | oui | 0 | 0125_fiches_pays |
| `pieces_archivees` | 12 | oui | 0 | 0126_pieces_archivees |
| `profiles` | 29 | oui | 2 | 0002_auth |
| `push_subscriptions` | 8 | oui | 2 | 0021_featured_push |
| `quotes` | 32 | oui | 2 | 0010_boc |
| `reference` | 8 | oui | 2 | 0016_reference |
| `relances` | 11 | oui | 0 | 0111_relances |
| `relectures_mesurees` | 9 | **non** | 0 | 0109_relectures_mesurees |
| `serie_follows` | 7 | oui | 0 | 0129_alertes_serie_et_seuil |
| `standing_orders` | 24 | oui | 0 | 0043_standing_orders |
| `standing_runs` | 14 | oui | 0 | 0063_preavis |
| `survey_lines` | 22 | oui | 0 | 0117_sondage_avant_seance |
| `template_texts` | 12 | oui | 0 | 0030_template_texts |
| `threshold_alerts` | 10 | oui | 0 | 0129_alertes_serie_et_seuil |
| `treasury_operations` | 31 | oui | 0 | 0099_operations_du_tresor |
| `trusted_devices` | 11 | oui | 1 | 0026_channels_devices |
| `watchlist` | 9 | oui | 3 | 0014_watchlist |

## Colonnes par table

### `acces_compte`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `compte_user_id` | `uuid` |
| `nom` | `text` |
| `role` | `text` |
| `canal` | `text` |
| `canal_valeur` | `text` |
| `personne_user_id` | `uuid` |
| `premiere_connexion_le` | `timestamptz` |
| `accorde_par` | `text` |
| `accorde_le` | `timestamptz` |
| `revoque_le` | `timestamptz` |
| `revoque_par` | `text` |
| `revoque_motif` | `text` |
| `plafond_par_ordre` | `numeric` |
| `revoque_cause` | `text` |

### `approvals`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `kind` | `text` |
| `entity_id` | `text` |
| `title` | `text` |
| `payload` | `jsonb` |
| `reason` | `text` |
| `requested_by` | `text` |
| `requested_at` | `timestamptz` |
| `decided_by` | `text` |
| `decided_at` | `timestamptz` |
| `decision` | `text` |
| `note` | `text` |

### `auction_results`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `code_emission` | `text` |
| `country` | `text` |
| `instrument` | `text` |
| `tenor` | `text` |
| `session_on` | `date` |
| `abondement` | `boolean` |
| `announced` | `numeric(20` |
| `bid` | `numeric(20` |
| `served` | `numeric(20` |
| `network_size` | `smallint` |
| `bidders` | `smallint` |
| `rate_min` | `numeric(6` |
| `rate_max` | `numeric(6` |
| `rate_limit` | `numeric(6` |
| `rate_avg` | `numeric(6` |
| `price_min` | `numeric(7` |
| `price_max` | `numeric(7` |
| `price_limit` | `numeric(7` |
| `price_avg` | `numeric(7` |
| `coverage` | `numeric(7` |
| `source_url` | `text` |
| `source_title` | `text` |
| `confirmed_by` | `text` |
| `confirmed_at` | `timestamptz` |
| `offer_id` | `text` |
| `created_at` | `timestamptz` |
| `updated_at` | `timestamptz` |
| `file_key` | `text` |
| `yield_avg` | `numeric(9` |
| `yield_limit` | `numeric(9` |
| `coupon_rate` | `numeric(9` |
| `maturity_on` | `date` |
| `price_avg_fcfa` | `numeric(18` |
| `read_at` | `timestamptz` |
| `read_model` | `text` |
| `anomalies_vues` | `text[]` |
| `set_aside_reason` | `text` |
| `set_aside_by` | `text` |
| `set_aside_at` | `timestamptz` |
| `correction` | `text` |
| `corrected_by` | `text` |
| `corrected_at` | `timestamptz` |
| `sources` | `jsonb` |

### `audit`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `bigserial` |
| `at` | `timestamptz` |
| `actor` | `text` |
| `actor_id` | `uuid` |
| `action` | `text` |
| `entity` | `text` |
| `entity_id` | `text` |
| `before` | `jsonb` |
| `after` | `jsonb` |
| `reason` | `text` |
| `ip` | `text` |
| `user_agent` | `text` |
| `prev_hash` | `text` |
| `hash` | `text` |

### `beac_cout_ressources`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `mois` | `date` |
| `pays` | `text` |
| `instrument` | `text` |
| `taux` | `numeric` |
| `source_titre` | `text` |
| `source_chemin` | `text` |
| `file_key` | `text` |
| `created_at` | `timestamptz` |
| `updated_at` | `timestamptz` |

### `beac_curves`

| Colonne | Type déclaré |
| --- | --- |
| `numero` | `integer` |
| `mois` | `text` |
| `source` | `text` |
| `releve_le` | `timestamptz` |
| `series` | `jsonb` |
| `created_at` | `timestamptz` |
| `updated_at` | `timestamptz` |

### `beac_encours_lignes`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `arrete` | `date` |
| `pays` | `text` |
| `isin` | `text` |
| `instrument` | `text` |
| `emis_le` | `date` |
| `echeance_le` | `date` |
| `tenor` | `text` |
| `titres` | `numeric` |
| `faciale` | `numeric` |
| `encours` | `numeric` |
| `source_titre` | `text` |
| `source_chemin` | `text` |
| `file_key` | `text` |
| `created_at` | `timestamptz` |
| `updated_at` | `timestamptz` |
| `isin_imprime` | `text` |
| `isin_motif` | `text` |

### `beac_encours_officiel`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `mois` | `date` |
| `pays` | `text` |
| `encours` | `numeric` |
| `numero` | `integer` |
| `source_titre` | `text` |
| `source_chemin` | `text` |
| `file_key` | `text` |
| `reserves` | `text` |
| `created_at` | `timestamptz` |
| `updated_at` | `timestamptz` |

### `beac_observations`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `url` | `text` |
| `vu_le` | `timestamptz` |
| `present` | `boolean` |
| `titre` | `text` |
| `genre` | `text` |
| `pays` | `text` |
| `instrument` | `text` |
| `tenor` | `text` |
| `seance` | `date` |
| `abondement` | `boolean` |
| `empreinte` | `text` |
| `created_at` | `timestamptz` |
| `page` | `text` |

### `beac_yield_curves`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `mois` | `date` |
| `pays` | `text` |
| `tenor` | `text` |
| `annees` | `numeric` |
| `taux` | `numeric` |
| `source_titre` | `text` |
| `source_chemin` | `text` |
| `file_key` | `text` |
| `reserves` | `text` |
| `created_at` | `timestamptz` |
| `updated_at` | `timestamptz` |

### `budgets_etats`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `pays` | `text` |
| `exercice` | `integer` |
| `millesime` | `text` |
| `loi` | `text` |
| `promulguee_le` | `date` |
| `hypotheses` | `jsonb` |
| `budget_total` | `numeric` |
| `recettes` | `jsonb` |
| `depenses` | `jsonb` |
| `solde_declare` | `numeric` |
| `besoin_de_financement` | `numeric` |
| `financement` | `jsonb` |
| `source` | `jsonb` |
| `a_relever` | `jsonb` |
| `created_at` | `timestamptz` |
| `updated_at` | `timestamptz` |
| `references_pieces` | `jsonb` |

### `bulletin_jugements`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `portee` | `text` |
| `motif` | `text` |
| `seance` | `date` |
| `cible` | `text` |
| `famille` | `text` |
| `depuis` | `date` |
| `jusquau` | `date` |
| `note` | `text` |
| `par` | `uuid` |
| `at` | `timestamptz` |
| `retire_le` | `timestamptz` |
| `retire_par` | `uuid` |
| `page` | `int` |

### `cash_payouts`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `user_id` | `uuid` |
| `asked_at` | `timestamptz` |
| `asked_amount` | `numeric(18` |
| `note` | `text` |
| `state` | `text` |
| `closed_at` | `timestamptz` |
| `closed_by` | `text` |
| `closed_reason` | `text` |
| `paid_amount` | `numeric(18` |
| `cash_entry` | `uuid` |

### `cash_reconciliations`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `on_date` | `date` |
| `owed` | `numeric(18` |
| `owed_assigned` | `numeric(18` |
| `held` | `numeric(18` |
| `accounts` | `jsonb` |
| `note` | `text` |
| `created_at` | `timestamptz` |
| `created_by` | `text` |

### `channel_codes`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `user_id` | `uuid` |
| `channel` | `text` |
| `target` | `text` |
| `code_hash` | `text` |
| `expires_at` | `timestamptz` |
| `attempts` | `smallint` |
| `verified_at` | `timestamptz` |
| `created_at` | `timestamptz` |

### `client_actions`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `at` | `timestamptz` |
| `user_id` | `uuid` |
| `geste` | `text` |
| `genre` | `text` |
| `objet` | `text` |
| `detail` | `text` |
| `canal` | `text` |
| `ip` | `text` |
| `user_agent` | `text` |
| `clef_du_jour` | `text` |
| `agissant` | `text` |

### `client_actions_mensuel`

| Colonne | Type déclaré |
| --- | --- |
| `user_id` | `uuid` |
| `mois` | `date` |
| `genre` | `text` |
| `n` | `integer` |

### `client_cash`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `user_id` | `uuid` |
| `at` | `timestamptz` |
| `amount` | `numeric(18` |
| `kind` | `text` |
| `label` | `text` |
| `intent_id` | `uuid` |
| `due_by` | `date` |
| `created_by` | `text` |
| `flow_key` | `text` |
| `fee_period` | `text` |
| `evidence` | `text` |
| `expected` | `numeric(18` |

### `client_files`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `user_id` | `uuid` |
| `kind` | `client_kind` |
| `status` | `kyc_status` |
| `identity` | `jsonb` |
| `persons` | `jsonb` |
| `documents` | `jsonb` |
| `funds` | `jsonb` |
| `profile` | `jsonb` |
| `consents` | `jsonb` |
| `review` | `jsonb` |
| `submitted_at` | `timestamptz` |
| `created_at` | `timestamptz` |
| `updated_at` | `timestamptz` |
| `screening` | `jsonb` |
| `acts` | `jsonb` |

### `cron_runs`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `robot` | `text` |
| `started_at` | `timestamptz` |
| `finished_at` | `timestamptz` |
| `ok` | `boolean` |
| `detail` | `jsonb` |
| `error` | `text` |
| `par` | `text` |

### `custody_notices`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `ref` | `text` |
| `user_id` | `uuid` |
| `client_name` | `text` |
| `period` | `text` |
| `period_from` | `date` |
| `period_to` | `date` |
| `bareme` | `jsonb` |
| `lignes` | `jsonb` |
| `assiette_moyenne` | `numeric(18` |
| `brut` | `numeric(18` |
| `du` | `numeric(18` |
| `raison` | `text` |
| `plancher` | `boolean` |
| `cash_id` | `uuid` |
| `issued_at` | `timestamptz` |
| `issued_by` | `text` |

### `debit_batches`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `ref` | `text` |
| `due_on` | `date` |
| `state` | `text` |
| `created_at` | `timestamptz` |
| `created_by` | `text` |
| `handed_at` | `timestamptz` |
| `handed_by` | `text` |

### `debit_draws`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `ref` | `text` |
| `batch_id` | `uuid` |
| `mandate_id` | `uuid` |
| `user_id` | `uuid` |
| `due_on` | `date` |
| `amount` | `numeric` |
| `state` | `text` |
| `announced_at` | `timestamptz` |
| `notice_sent` | `boolean` |
| `notice_error` | `text` |
| `handed_at` | `timestamptz` |
| `settled_at` | `timestamptz` |
| `reject_code` | `text` |
| `reject_note` | `text` |
| `cash_entry` | `uuid` |
| `created_at` | `timestamptz` |

### `debt_outstandings`

| Colonne | Type déclaré |
| --- | --- |
| `session_date` | `date` |
| `isin` | `text` |
| `mnemo` | `text` |
| `issuer` | `text` |
| `designation` | `text` |
| `coupon_rate` | `numeric(9` |
| `first_listed_on` | `date` |
| `amount_raised` | `numeric(20` |
| `units` | `bigint` |
| `nominal_remaining` | `numeric(18` |
| `price_pct` | `numeric(9` |
| `outstanding` | `numeric(20` |
| `maturity_years` | `numeric(6` |
| `amortisation` | `text` |
| `periodicity` | `text` |
| `previous_coupon_on` | `date` |
| `next_coupon_on` | `date` |
| `net_yield_pct` | `numeric(9` |
| `turnover_pct` | `numeric(9` |
| `reader_version` | `int` |
| `created_at` | `timestamptz` |

### `desk_exchanges`

| Colonne | Type déclaré |
| --- | --- |
| `conv_key` | `text` |
| `handled_at` | `timestamptz` |
| `handled_by` | `text` |
| `snoozed_until` | `timestamptz` |
| `labels` | `text[]` |
| `updated_at` | `timestamptz` |
| `updated_by` | `text` |

### `desk_prive`

| Colonne | Type déclaré |
| --- | --- |
| `kind` | `text` |
| `key` | `text` |
| `data` | `jsonb` |
| `updated_at` | `timestamptz` |
| `updated_by` | `text` |

### `desk_threads`

| Colonne | Type déclaré |
| --- | --- |
| `channel` | `text` |
| `addr` | `text` |
| `pinned_at` | `timestamptz` |
| `snoozed_until` | `timestamptz` |
| `labels` | `text[]` |
| `updated_at` | `timestamptz` |
| `updated_by` | `text` |

### `direct_debit_mandates`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `ref` | `text` |
| `user_id` | `uuid` |
| `objet` | `text` |
| `standing_id` | `uuid` |
| `bank_name` | `text` |
| `bank_account` | `text` |
| `account_holder` | `text` |
| `day_of_month` | `integer` |
| `amount` | `numeric` |
| `state` | `text` |
| `signed_at` | `timestamptz` |
| `signed_method` | `text` |
| `signed_to` | `text` |
| `doc_id` | `uuid` |
| `pending_code_hash` | `text` |
| `pending_code_at` | `timestamptz` |
| `pending_code_tries` | `integer` |
| `pending_code_to` | `text` |
| `revoked_at` | `timestamptz` |
| `revoked_reason` | `text` |
| `rejects` | `integer` |
| `created_at` | `timestamptz` |
| `updated_at` | `timestamptz` |
| `copy_required` | `boolean` |
| `copy_key` | `text` |
| `copy_name` | `text` |
| `copy_type` | `text` |
| `copy_received_at` | `timestamptz` |
| `verified_at` | `timestamptz` |
| `verified_by` | `text` |
| `refusal_reason` | `text` |
| `refused_at` | `timestamptz` |
| `reminded_at` | `timestamptz` |

### `documents`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `type` | `document_type` |
| `number` | `text` |
| `title` | `text` |
| `intent_id` | `uuid` |
| `offer_id` | `text` |
| `client_name` | `text` |
| `auction_key` | `text` |
| `file_key` | `text` |
| `status` | `document_status` |
| `sent_via` | `text[]` |
| `sent_at` | `timestamptz` |
| `signed_at` | `timestamptz` |
| `created_at` | `timestamptz` |
| `created_by` | `text` |
| `client_file_id` | `uuid` |
| `client_id` | `uuid` |
| `template_versions` | `jsonb` |
| `flow_key` | `text` |
| `register_no` | `text` |
| `source_id` | `text` |

### `emission_notices`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `source_url` | `text` |
| `source_title` | `text` |
| `file_key` | `text` |
| `country` | `text` |
| `instrument` | `text` |
| `tenor` | `text` |
| `session_on` | `date` |
| `abondement` | `boolean` |
| `code_emission` | `text` |
| `maturity_on` | `date` |
| `coupon_rate` | `numeric(9` |
| `redemption` | `text` |
| `nominal_unit` | `numeric(18` |
| `issue_volume` | `numeric(20` |
| `settle_on` | `date` |
| `read_at` | `timestamptz` |
| `read_model` | `text` |
| `remarks` | `text[]` |
| `confirmed_by` | `text` |
| `confirmed_at` | `timestamptz` |
| `created_at` | `timestamptz` |
| `updated_at` | `timestamptz` |

### `entite_faits`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `entite` | `text` |
| `genre` | `text` |
| `organisme` | `text` |
| `valeur` | `text` |
| `perspective` | `text` |
| `unite` | `text` |
| `date_fait` | `date` |
| `url` | `text` |
| `saisi_par` | `text` |
| `saisi_le` | `timestamptz` |

### `events`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `at` | `timestamptz` |
| `kind` | `event_kind` |
| `html` | `text` |
| `intent_id` | `uuid` |
| `offer_id` | `text` |
| `actor` | `uuid` |

### `favoris`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `user_id` | `uuid` |
| `href` | `text` |
| `title` | `text` |
| `created_at` | `timestamptz` |

### `flow_reports`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `user_id` | `uuid` |
| `flow_key` | `text` |
| `said` | `text` |
| `said_amount` | `numeric(18` |
| `said_on` | `date` |
| `note` | `text` |
| `at` | `timestamptz` |

### `fund_navs`

| Colonne | Type déclaré |
| --- | --- |
| `fund_key` | `text` |
| `nav_date` | `date` |
| `name` | `text` |
| `manager` | `text` |
| `depositary` | `text` |
| `category` | `text` |
| `frequency` | `text` |
| `nav` | `numeric(18` |
| `previous_nav` | `numeric(18` |
| `previous_date` | `date` |
| `nav_origin` | `numeric(18` |
| `inception_date` | `date` |
| `perf_since_inception_pct` | `numeric(9` |
| `variation_pct` | `numeric(9` |
| `variation_monthly_pct` | `numeric(9` |
| `variation_quarterly_pct` | `numeric(9` |
| `bulletin_no` | `integer` |
| `session_date` | `date` |

### `inbound_messages`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `channel` | `notify_channel` |
| `from_address` | `text` |
| `body` | `text` |
| `payload` | `jsonb` |
| `received_at` | `timestamptz` |
| `contact_name` | `text` |
| `subject` | `text` |
| `handled_at` | `timestamptz` |
| `handled_by` | `text` |
| `attachments` | `jsonb` |
| `message_id` | `text` |
| `in_reply_to` | `text` |
| `conv_key` | `text` |

### `incoming_transfers`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `fingerprint` | `text` |
| `at` | `date` |
| `amount` | `numeric` |
| `payer` | `text` |
| `motif` | `text` |
| `bank_ref` | `text` |
| `state` | `text` |
| `user_id` | `uuid` |
| `cash_entry` | `uuid` |
| `note` | `text` |
| `read_by` | `text` |
| `closed_at` | `timestamptz` |
| `closed_by` | `text` |
| `closed_reason` | `text` |
| `created_at` | `timestamptz` |

### `intake_items`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `source` | `intake_source` |
| `title` | `text` |
| `from_label` | `text` |
| `received_at` | `timestamptz` |
| `state` | `intake_state` |
| `file_name` | `text` |
| `mime_type` | `text` |
| `raw_text` | `text` |
| `draft` | `jsonb` |
| `offer_id` | `text` |
| `published_at` | `timestamptz` |
| `extracted_in` | `integer` |
| `notes` | `text` |
| `created_by` | `uuid` |
| `created_at` | `timestamptz` |
| `updated_at` | `timestamptz` |
| `read_at` | `timestamptz` |
| `read_model` | `text` |
| `review_by` | `text` |
| `reject_reason` | `text` |

### `intents`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `ref` | `text` |
| `offer_id` | `text` |
| `offer_version` | `integer` |
| `client_id` | `uuid` |
| `client_name` | `text` |
| `client_segment` | `text` |
| `type` | `intent_type` |
| `amount` | `numeric(18` |
| `channel` | `channel` |
| `message` | `text` |
| `state` | `intent_state` |
| `created_at` | `timestamptz` |
| `updated_at` | `timestamptz` |
| `allocation_pct` | `numeric(6` |
| `served_units` | `numeric(18` |
| `limit_price` | `numeric(18` |
| `executed_price` | `numeric(18` |
| `contact_phone` | `text` |
| `contact_email` | `text` |
| `phone_verified` | `boolean` |
| `email_verified` | `boolean` |
| `profile_flag` | `text` |
| `register_no` | `text` |
| `closed_reason` | `text` |
| `counter` | `jsonb` |
| `switch_to_offer` | `text` |
| `switch_from_intent` | `text` |
| `standing_id` | `uuid` |
| `pending_code_hash` | `text` |
| `pending_code_at` | `timestamptz` |
| `pending_code_tries` | `integer` |
| `pending_code_to` | `text` |
| `signed_at` | `timestamptz` |
| `signed_method` | `text` |
| `signed_to` | `text` |
| `order_doc_id` | `uuid` |
| `max_amount` | `numeric` |
| `covered_at` | `timestamptz` |
| `covered_amount` | `numeric` |
| `switch_floor` | `bigint` |
| `switch_by` | `date` |
| `confirmed_at` | `timestamptz` |
| `transmitted_at` | `timestamptz` |
| `served_at` | `timestamptz` |
| `settled_at` | `timestamptz` |
| `closed_at` | `timestamptz` |
| `value_on` | `date` |

### `issuer_documents`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `mnemo` | `text` |
| `kind` | `text` |
| `year` | `integer` |
| `title` | `text` |
| `source_url` | `text` |
| `file_key` | `text` |
| `bytes` | `integer` |
| `has_text` | `boolean` |
| `collected_at` | `timestamptz` |

### `issuer_financials`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `document_id` | `uuid` |
| `mnemo` | `text` |
| `exercice` | `integer` |
| `referentiel` | `text` |
| `unite` | `text` |
| `resultat_net` | `numeric` |
| `resultat_net_precedent` | `numeric` |
| `capitaux_propres` | `numeric` |
| `chiffre_affaires` | `numeric` |
| `nombre_actions` | `numeric` |
| `resultat_par_action` | `numeric` |
| `remarques` | `text` |
| `source_titre` | `text` |
| `source_url` | `text` |
| `file_key` | `text` |
| `lu_le` | `timestamptz` |
| `lu_par` | `text` |
| `confirme_par` | `text` |
| `confirme_le` | `timestamptz` |
| `created_at` | `timestamptz` |
| `updated_at` | `timestamptz` |
| `periode` | `text` |

### `library_items`

| Colonne | Type déclaré |
| --- | --- |
| `file_key` | `text` |
| `library_path` | `text` |
| `bytes` | `bigint` |
| `sha256` | `text` |
| `au_depot` | `boolean` |
| `range_le` | `timestamptz` |

### `market_bulletins`

| Colonne | Type déclaré |
| --- | --- |
| `session_date` | `date` |
| `number` | `integer` |
| `source_url` | `text` |
| `file_key` | `text` |
| `ingested_at` | `timestamptz` |
| `ingested_by` | `text` |
| `status` | `text` |
| `index_value` | `numeric(18` |
| `index_variation_pct` | `numeric(9` |
| `counts` | `jsonb` |
| `warnings` | `text[]` |
| `anomalies` | `text[]` |
| `notices` | `text[]` |
| `notes` | `jsonb` |
| `reader_version` | `int` |

### `mobile_money_payments`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `user_id` | `uuid` |
| `country` | `text` |
| `operator` | `text` |
| `msisdn` | `text` |
| `amount` | `numeric` |
| `fee` | `numeric` |
| `state` | `text` |
| `idempotency_key` | `text` |
| `provider_ref` | `text` |
| `reason` | `text` |
| `cash_entry` | `uuid` |
| `credit_claimed_at` | `timestamptz` |
| `created_at` | `timestamptz` |
| `settled_at` | `timestamptz` |

### `news`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `text` |
| `url` | `text` |
| `domain` | `text` |
| `title` | `text` |
| `title_en` | `text` |
| `why` | `text` |
| `why_en` | `text` |
| `source` | `text` |
| `format` | `text` |
| `published_at` | `timestamptz` |
| `rubric` | `text` |
| `links` | `jsonb` |
| `featured` | `boolean` |
| `status` | `text` |
| `visible_until` | `date` |
| `received_from` | `text` |
| `note` | `text` |
| `page_title` | `text` |
| `link_ok` | `boolean` |
| `link_checked_at` | `timestamptz` |
| `created_at` | `timestamptz` |
| `updated_at` | `timestamptz` |
| `updated_by` | `text` |
| `published_by` | `text` |
| `version` | `integer` |

### `notes_budget`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `pays` | `text` |
| `exercice` | `integer` |
| `numero` | `integer` |
| `titre` | `text` |
| `en_une_phrase` | `text` |
| `motif` | `text` |
| `demandee_par` | `text` |
| `redigee_par` | `text` |
| `relue_par` | `text` |
| `close_le` | `timestamptz` |
| `corps` | `jsonb` |
| `surveiller` | `jsonb` |
| `mal_lu` | `text` |
| `releve` | `jsonb` |
| `created_at` | `timestamptz` |
| `references_pieces` | `jsonb` |

### `notifications`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `kind` | `notify_kind` |
| `channel` | `notify_channel` |
| `to_address` | `text` |
| `contact_name` | `text` |
| `subject` | `text` |
| `body` | `text` |
| `document_id` | `uuid` |
| `intent_id` | `uuid` |
| `offer_id` | `text` |
| `status` | `notify_status` |
| `provider_id` | `text` |
| `error` | `text` |
| `created_at` | `timestamptz` |
| `sent_at` | `timestamptz` |
| `conv_key` | `text` |

### `offer_versions`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `offer_id` | `text` |
| `version` | `integer` |
| `price_pct` | `numeric(7` |
| `precount_rate` | `numeric(6` |
| `commission_pct` | `numeric(5` |
| `min_titles` | `integer` |
| `published_by` | `uuid` |
| `published_at` | `timestamptz` |
| `snapshot` | `jsonb` |
| `published_by_name` | `text` |
| `note` | `text` |

### `offers`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `text` |
| `kind` | `offer_kind` |
| `operation` | `offer_operation` |
| `country` | `text` |
| `country_name` | `text` |
| `issuer` | `text` |
| `title` | `text` |
| `isin` | `text` |
| `status` | `offer_status` |
| `is_example` | `boolean` |
| `blurb` | `text` |
| `documents` | `jsonb` |
| `opens_at` | `timestamptz` |
| `deadline_at` | `timestamptz` |
| `results_at` | `timestamptz` |
| `settle_on` | `date` |
| `maturity_on` | `date` |
| `last_coupon_on` | `date` |
| `nominal` | `numeric(18` |
| `coupon_rate` | `numeric(6` |
| `precount_rate` | `numeric(6` |
| `price_pct` | `numeric(7` |
| `price_note` | `text` |
| `rate_note` | `text` |
| `served_price_pct` | `numeric(7` |
| `commission_pct` | `numeric(5` |
| `min_titles` | `integer` |
| `size_label` | `text` |
| `price_per_share` | `numeric(18` |
| `min_shares` | `integer` |
| `shares_offered` | `bigint` |
| `dividend_per_share` | `numeric(18` |
| `last_price` | `numeric(18` |
| `last_price_on` | `date` |
| `version` | `integer` |
| `priced_at` | `timestamptz` |
| `result_line` | `text` |
| `source_ref` | `text` |
| `created_at` | `timestamptz` |
| `updated_at` | `timestamptz` |
| `market` | `text` |
| `instrument` | `text` |
| `bid` | `numeric(18` |
| `ask` | `numeric(18` |
| `lot_size` | `integer` |
| `settlement_days` | `integer` |
| `price_source` | `text` |
| `hidden` | `boolean` |
| `fund` | `jsonb` |
| `type_key` | `text` |
| `extra` | `jsonb` |
| `featured` | `jsonb` |
| `last_traded_on` | `date` |
| `price_since` | `date` |

### `oja_imports`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `created_at` | `timestamptz` |
| `created_by` | `text` |
| `fichiers` | `jsonb` |
| `plage_du` | `date` |
| `plage_au` | `date` |
| `seances` | `integer` |
| `nouvelles` | `integer` |
| `rapprochees` | `integer` |
| `concordantes` | `integer` |
| `ecarts` | `integer` |
| `ignorees` | `integer` |
| `exclu` | `boolean` |
| `exclu_motif` | `text` |
| `exclu_par` | `text` |
| `exclu_le` | `timestamptz` |

### `pays_indicateurs`

| Colonne | Type déclaré |
| --- | --- |
| `pays` | `text` |
| `indicateur` | `text` |
| `annee` | `integer` |
| `valeur` | `numeric` |
| `source` | `text` |
| `estime` | `boolean` |
| `lu_le` | `timestamptz` |

### `pieces_archivees`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `entite` | `text` |
| `objet` | `text` |
| `titre` | `text` |
| `editeur` | `text` |
| `url_origine` | `text` |
| `cle` | `text` |
| `sha256` | `text` |
| `taille` | `bigint` |
| `type_mime` | `text` |
| `archive_le` | `timestamptz` |
| `archive_par` | `text` |

### `profiles`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `role` | `user_role` |
| `display_name` | `text` |
| `segment` | `text` |
| `tier` | `smallint` |
| `phone` | `text` |
| `whatsapp_opt_in` | `boolean` |
| `whatsapp_opt_in_at` | `timestamptz` |
| `created_at` | `timestamptz` |
| `updated_at` | `timestamptz` |
| `email` | `text` |
| `mfa_enrolled_at` | `timestamptz` |
| `role_set_by` | `text` |
| `role_set_at` | `timestamptz` |
| `phone_verified_at` | `timestamptz` |
| `email_verified_at` | `timestamptz` |
| `terms_version` | `text` |
| `terms_accepted_at` | `timestamptz` |
| `financial_profile` | `jsonb` |
| `prefs` | `jsonb` |
| `email_opt_in` | `boolean` |
| `email_opt_in_at` | `timestamptz` |
| `advisor_id` | `uuid` |
| `demo` | `boolean` |
| `mesure` | `text` |
| `mesure_motif` | `text` |
| `mesure_par` | `text` |
| `mesure_le` | `timestamptz` |
| `mesure_jusqu_au` | `date` |

### `push_subscriptions`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `user_id` | `uuid` |
| `endpoint` | `text` |
| `keys` | `jsonb` |
| `user_agent` | `text` |
| `created_at` | `timestamptz` |
| `last_ok_at` | `timestamptz` |
| `failures` | `integer` |

### `quotes`

| Colonne | Type déclaré |
| --- | --- |
| `isin` | `text` |
| `session_date` | `date` |
| `bulletin_no` | `integer` |
| `instrument` | `text` |
| `mnemo` | `text` |
| `issuer` | `text` |
| `designation` | `text` |
| `segment` | `text` |
| `previous_close` | `numeric(18` |
| `previous_date` | `date` |
| `open` | `numeric(18` |
| `close` | `numeric(18` |
| `threshold_high` | `numeric(18` |
| `threshold_low` | `numeric(18` |
| `variation_pct` | `numeric(9` |
| `reference_next` | `numeric(18` |
| `volume_traded` | `integer` |
| `value_traded` | `numeric(18` |
| `trades` | `integer` |
| `status` | `text` |
| `nominal_remaining` | `numeric(18` |
| `accrued_coupon` | `numeric(18` |
| `ytd_variation_pct` | `numeric(9` |
| `shares_float` | `bigint` |
| `shares_total` | `bigint` |
| `last_dividend` | `numeric(18` |
| `dividend_year` | `integer` |
| `dividend_date` | `date` |
| `liquidity_3m_pct` | `numeric(9` |
| `eps` | `numeric(18` |
| `market_cap_float` | `numeric(20` |
| `market_cap_total` | `numeric(20` |

### `reference`

| Colonne | Type déclaré |
| --- | --- |
| `kind` | `text` |
| `key` | `text` |
| `data` | `jsonb` |
| `updated_at` | `timestamptz` |
| `updated_by` | `text` |
| `draft` | `jsonb` |
| `draft_by` | `text` |
| `draft_at` | `timestamptz` |

### `relances`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `user_id` | `uuid` |
| `sujet` | `text` |
| `cle` | `text` |
| `state` | `text` |
| `envois` | `integer` |
| `dernier_on` | `date` |
| `ouvert_le` | `date` |
| `clos_le` | `timestamptz` |
| `motif` | `text` |
| `created_at` | `timestamptz` |

### `relectures_mesurees`

| Colonne | Type déclaré |
| --- | --- |
| `lecteur` | `text` |
| `version` | `integer` |
| `mesure_le` | `timestamptz` |
| `portee` | `text` |
| `seances_testees` | `integer` |
| `seances_changees` | `integer` |
| `lignes_gagnees` | `integer` |
| `lignes_perdues` | `integer` |
| `note` | `text` |

### `serie_follows`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `user_id` | `uuid` |
| `country` | `text` |
| `kind` | `text` |
| `label` | `text` |
| `notified` | `text[]` |
| `created_at` | `timestamptz` |

### `standing_orders`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `ref` | `text` |
| `user_id` | `uuid` |
| `client_name` | `text` |
| `client_segment` | `text` |
| `offer_id` | `text` |
| `amount` | `numeric(18` |
| `day_of_month` | `smallint` |
| `starts_on` | `date` |
| `ends_on` | `date` |
| `state` | `text` |
| `on_blocked` | `text` |
| `channel` | `text` |
| `contact_phone` | `text` |
| `contact_email` | `text` |
| `last_run_on` | `date` |
| `stop_reason` | `text` |
| `created_at` | `timestamptz` |
| `updated_at` | `timestamptz` |
| `source` | `text` |
| `min_amount` | `numeric(18` |
| `supersedes` | `uuid` |
| `splits` | `jsonb` |
| `reglement` | `text` |

### `standing_runs`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `standing_id` | `uuid` |
| `user_id` | `uuid` |
| `due_on` | `date` |
| `amount` | `numeric(18` |
| `announced_at` | `timestamptz` |
| `notice_sent` | `boolean` |
| `notice_error` | `text` |
| `state` | `text` |
| `closed_at` | `timestamptz` |
| `stop_reason` | `text` |
| `intent_id` | `uuid` |
| `paid_amount` | `numeric(18` |
| `intents` | `jsonb` |

### `survey_lines`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `ref` | `text` |
| `origine` | `text` |
| `reponse_a` | `uuid` |
| `user_id` | `text` |
| `client_name` | `text` |
| `client_segment` | `text` |
| `instrument` | `text` |
| `country` | `text` |
| `tenor` | `text` |
| `rate` | `numeric` |
| `price_pct` | `numeric` |
| `montant` | `bigint` |
| `seance_le` | `date` |
| `dans_jours` | `int` |
| `note` | `text` |
| `state` | `text` |
| `closed_reason` | `text` |
| `created_at` | `timestamptz` |
| `updated_at` | `timestamptz` |
| `famille_id` | `uuid` |
| `jusqu_a` | `date` |

### `template_texts`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `doc_type` | `text` |
| `passage` | `text` |
| `version` | `integer` |
| `fr` | `text` |
| `en` | `text` |
| `status` | `text` |
| `by_name` | `text` |
| `at` | `timestamptz` |
| `note` | `text` |
| `approved_by` | `text` |
| `approved_at` | `timestamptz` |

### `threshold_alerts`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `user_id` | `uuid` |
| `offer_id` | `text` |
| `metric` | `text` |
| `sens` | `text` |
| `value` | `numeric(18` |
| `state` | `text` |
| `fired_at` | `timestamptz` |
| `fired_value` | `numeric(18` |
| `created_at` | `timestamptz` |

### `treasury_operations`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `source_url` | `text` |
| `source_title` | `text` |
| `semaine_du` | `date` |
| `semaine_au` | `date` |
| `pays` | `text` |
| `instrument` | `text` |
| `tenor` | `text` |
| `code_enchere` | `text` |
| `code_emission` | `text` |
| `coupon_rate` | `numeric` |
| `maturity_on` | `date` |
| `operation` | `public.operation_du_tresor` |
| `montant` | `numeric` |
| `operation_on` | `date` |
| `settle_on` | `date` |
| `observations` | `text` |
| `read_at` | `timestamptz` |
| `read_model` | `text` |
| `confirmed_by` | `text` |
| `confirmed_at` | `timestamptz` |
| `created_at` | `timestamptz` |
| `updated_at` | `timestamptz` |
| `montant_realise` | `numeric` |
| `taux_participation` | `numeric` |
| `taux_souscription` | `numeric` |
| `taux_prix_moyen` | `numeric` |
| `taux_prix_marginal` | `numeric` |
| `taux_prix_min` | `numeric` |
| `taux_prix_max` | `numeric` |
| `source_rapport_url` | `text` |

### `trusted_devices`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `user_id` | `uuid` |
| `kind` | `text` |
| `name` | `text` |
| `credential_id` | `text` |
| `public_key` | `text` |
| `counter` | `bigint` |
| `secret_hash` | `text` |
| `failures` | `smallint` |
| `created_at` | `timestamptz` |
| `last_used_at` | `timestamptz` |

### `watchlist`

| Colonne | Type déclaré |
| --- | --- |
| `id` | `uuid` |
| `user_id` | `uuid` |
| `offer_id` | `text` |
| `last_hero` | `text` |
| `last_status` | `text` |
| `alerted_at` | `timestamptz` |
| `created_at` | `timestamptz` |
| `mode` | `text` |
| `last_daily` | `date` |

## Énumérations

| Type | Valeurs |
| --- | --- |
| `channel` | `Appel`, `E-mail`, `WhatsApp` |
| `client_kind` | `groupement`, `institutionnel`, `morale`, `physique` |
| `document_status` | `envoye`, `genere`, `signe` |
| `document_type` | `allocation`, `attestation`, `bordereau`, `bulletin`, `cession`, `convention`, `coupon`, `dossier_svt`, `fonds`, `mandat`, `non_allocation`, `note_indice`, `opere`, `reclamation`, `releve`, `transfert` |
| `event_kind` | `avis_manque`, `desk`, `document`, `intent`, `system` |
| `intake_source` | `mail`, `pdf`, `photo`, `texte` |
| `intake_state` | `a_valider`, `bloque`, `en_revue`, `publie`, `rejete` |
| `intent_state` | `annulee`, `confirmee`, `non_servie`, `recue`, `reglee`, `servie`, `transmise` |
| `intent_type` | `achat`, `appetit`, `cession`, `ferme`, `info`, `rachat`, `rappel`, `souscription`, `vente` |
| `kyc_status` | `approuve`, `brouillon`, `clos`, `complements`, `en_cloture`, `en_revue`, `refuse`, `soumis` |
| `notify_channel` | `email`, `whatsapp` |
| `notify_kind` | `digest`, `document`, `intent_received`, `intent_update`, `offer_published`, `opportunity`, `results`, `watch` |
| `notify_status` | `failed`, `queued`, `sent`, `skipped` |
| `offer_kind` | `ACTIONS`, `APE`, `BTA`, `FONDS`, `MARCHE`, `OTA`, `RACHAT` |
| `offer_operation` | `abondement`, `emprunt_ape`, `ipo`, `nouvelle_ligne`, `opcvm`, `rachat`, `secondaire` |
| `offer_status` | `draft`, `live`, `matured`, `published`, `results`, `withdrawn` |
| `operation_du_tresor` | `abondement`, `autre`, `emission`, `paiement_interets`, `rachat`, `remboursement` |
| `user_role` | `client`, `desk`, `responsable` |

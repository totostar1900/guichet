-- LES VERSEMENTS PAR MOBILE MONEY (10 décembre 2026). À RELIRE, NON APPLIQUÉE tant que la direction ne l'a pas décidé.
--
-- Un client verse sur sa provision depuis son portefeuille Orange Money ou MTN MoMo (Cameroun d'abord). Le paiement se finit sur son
-- téléphone, et l'avis de l'opérateur crédite la provision sans que le desk intervienne. Cette table est le registre de ces demandes :
-- une ligne existe dès que la demande part, avant toute réponse, parce qu'un avis qui arrive pour une demande qu'on ne connaît pas
-- est une panne qu'on veut voir.
--
-- · `idempotency_key` est unique : un double clic ou un rejeu retombe sur la même ligne, jamais sur une seconde demande.
-- · `provider_ref` (la référence de l'agrégateur) est unique quand elle existe : un avis rejoué ne règle pas deux fois.
-- · L'état ne passe de « en_attente » à un état final que par une écriture conditionnelle (voir transiterVersementMM) : c'est elle qui
--   fait qu'un versement ne crédite qu'une fois.
-- · `cash_entry` porte le mouvement de provision produit. Un versement réglé sans mouvement est un crédit à réparer, et la page le sait.
-- · Les frais sont à zéro : la maison les porte (code marchand). La colonne existe pour que la ligne dise ce que le client a payé.
-- · Le numéro débité (`msisdn`) se garde en clair côté serveur, pour retrouver le paiement chez l'agrégateur ; il ne se montre jamais en entier.
create table if not exists mobile_money_payments (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references profiles(id) on delete restrict,
  country         text not null check (country ~ '^[A-Z]{2}$'),
  operator        text not null check (operator in ('orange', 'mtn')),
  msisdn          text not null check (msisdn ~ '^[0-9]{8,15}$'),
  amount          numeric not null check (amount > 0),
  fee             numeric not null default 0 check (fee >= 0),
  state           text not null default 'en_attente' check (state in ('en_attente', 'regle', 'refuse', 'expire')),
  idempotency_key text not null unique,
  provider_ref    text unique,
  reason          text,
  cash_entry      uuid,
  -- La prise en charge du crédit : un seul appelant l'obtient (écriture conditionnelle), et une prise qui date de plus d'une minute sans mouvement
  -- est un crédit tombé en route, que le passage suivant répare.
  credit_claimed_at timestamptz,
  created_at      timestamptz not null default now(),
  settled_at      timestamptz,
  constraint mobile_money_regle_a_une_date check (state = 'en_attente' or settled_at is not null)
);

create index if not exists mobile_money_par_client on mobile_money_payments (user_id, created_at desc);
create index if not exists mobile_money_en_attente on mobile_money_payments (created_at) where state = 'en_attente';

-- Le client lit les siens, le desk lit tout. Personne n'écrit avec le jeton d'un client : le serveur de l'application utilise la clef de
-- service, applique les mêmes règles dans le code, et c'est lui seul qui crée, règle et refuse.
alter table mobile_money_payments enable row level security;
create policy "mobile_money : les siens" on mobile_money_payments for select using (user_id = auth.uid() or is_desk());

comment on table mobile_money_payments is
  'Les versements sur la provision par mobile money. Une ligne dès que la demande part ; l''avis de l''opérateur la règle, une seule fois.';

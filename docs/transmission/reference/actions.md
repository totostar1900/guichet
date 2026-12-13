# Actions du serveur (« use server »)

> **Fichier généré** par `npm run transmission` depuis le code : ne pas le modifier à la main. Un test refuse qu'il soit périmé.
>
> **Angle mort.** Une action est un point d'entrée appelable depuis le navigateur : sa garde compte autant que celle d'une route. La garde est lue au niveau du **fichier** (au moins une des gardes ci-dessus y est appelée), pas fonction par fonction : une action sans garde dans un fichier qui en porte une n'est pas distinguée. Les fonctions exportées qui ne sont pas asynchrones ne sont pas listées.

83 fichiers · 263 actions exportées.

| Fichier | Actions | Garde détectée dans le fichier | Noms |
| --- | --- | --- | --- |
| `src/app/activite/restitution-actions.ts` | 1 | connecté | `demanderRestitution` |
| `src/app/arret-actions.ts` | 1 | connecté | `arreterLOperation` |
| `src/app/connexion/actions.ts` | 10 | aucune détectée : à lire | `sendCode`, `verifyCode`, `sendPhoneCode`, `verifyPhoneCode`, `devLogin`, `devLoginGestionnaire`, `logout`, `logoutVersLaPorte`, `logoutEverywhere`, `pinLogin` |
| `src/app/connexion/creer/actions.ts` | 3 | connecté | `creerEnvoyerCodeEmail`, `creerVerifierCodeEmail`, `creerEnregistrerPrenom` |
| `src/app/connexion/mfa/actions.ts` | 3 | aucune détectée : à lire | `startEnrol`, `verifyEnrol`, `verifyMfa` |
| `src/app/desk/a-valider/actions.ts` | 8 | desk | `createIntakeAction`, `saveDraftAction`, `publishAction`, `requestReviewAction`, `sendBackAction`, `lireSourceAction`, `retirerSourceAction`, `rejectAction` |
| `src/app/desk/a-valider/chargement/actions.ts` | 2 | desk | `apercuDuClasseurAction`, `chargerLeClasseurAction` |
| `src/app/desk/actions.ts` | 1 | desk | `transitionIntent` |
| `src/app/desk/actualites/actions.ts` | 3 | desk | `readLinkAction`, `saveNewsAction`, `newsStateAction` |
| `src/app/desk/adjudications/actions.ts` | 7 | desk | `saveResultAction`, `confirmResultAction`, `confirmBatchAction`, `setAsideResultAction`, `restoreResultAction`, `reopenResultAction`, `proposeResultAction` |
| `src/app/desk/adjudications/oja-actions.ts` | 5 | desk | `apercuOjaAction`, `appliquerOjaAction`, `trancherEcartAction`, `exclureSourceAction`, `exclureImportAction` |
| `src/app/desk/analyses/actions.ts` | 1 | desk | `anomalieVueAction` |
| `src/app/desk/annonce/actions.ts` | 2 | desk | `publierAnnonceAction`, `retirerAnnonceAction` |
| `src/app/desk/approbations/actions.ts` | 2 | direction (responsable) | `decideApprovalAction`, `savePolicyAction` |
| `src/app/desk/budgets/[pays]/actions.ts` | 1 | desk | `ecrireNoteAction` |
| `src/app/desk/budgets/actions.ts` | 2 | desk | `chargerReleve`, `enregistrerBudget` |
| `src/app/desk/bulletins/actions.ts` | 4 | desk | `rereadAction`, `lancerArriereAction`, `jugerAction`, `retirerJugementAction` |
| `src/app/desk/clients/acces-actions.ts` | 5 | desk | `accorderAccesAction`, `ajouterSignataireAction`, `retirerSignataireAction`, `fixerPlafondAction`, `revoquerAccesAction` |
| `src/app/desk/clients/actions.ts` | 5 | desk | `reviewAction`, `setCustodianAccountAction`, `autoScreenAction`, `setAdvisorAction`, `removeClientDeviceAction` |
| `src/app/desk/clients/acts-actions.ts` | 5 | desk | `preferredChannel`, `couponNoticeAction`, `transferAction`, `closureStepAction`, `complaintDeskAction` |
| `src/app/desk/clients/mesure-actions.ts` | 1 | direction (responsable) | `poserMesureAction` |
| `src/app/desk/commissionnement/actions.ts` | 3 | direction (responsable) | `enregistrerConditions`, `apercuDesConditions`, `changerEtatDuReleve` |
| `src/app/desk/comparer/actions.ts` | 1 | direction (responsable) | `fixerTauxBancaire` |
| `src/app/desk/counter-actions.ts` | 1 | desk | `proposeCounter` |
| `src/app/desk/documents/actions.ts` | 3 | desk | `generateDocumentAction`, `generateBordereauAction`, `markDocumentAction` |
| `src/app/desk/encaissements/actions.ts` | 1 | desk | `porterAuJournal` |
| `src/app/desk/encaissements/payout-actions.ts` | 3 | desk | `payerRestitution`, `refuserRestitution`, `demandesOuvertes` |
| `src/app/desk/equipe/actions.ts` | 3 | direction (responsable) | `addStaffAction`, `setNameAction`, `setRoleAction` |
| `src/app/desk/featured/actions.ts` | 3 | desk | `featureOfferAction`, `unfeatureOfferAction`, `broadcastOpportunityAction` |
| `src/app/desk/frais/actions.ts` | 1 | direction (responsable) | `arreterRegle` |
| `src/app/desk/frais/rapprochement/actions.ts` | 1 | desk | `saisirLeRecu` |
| `src/app/desk/garde/actions.ts` | 2 | direction (responsable) | `arreterBareme`, `emettreAvis` |
| `src/app/desk/gestionnaires/actions.ts` | 2 | direction (responsable) | `inviterUnGestionnaire`, `retirerUnAcces` |
| `src/app/desk/indice/actions.ts` | 2 | desk | `publishNoteAction`, `publishQuarterAction` |
| `src/app/desk/intentions/[id]/cash-actions.ts` | 3 | desk | `recordProvision`, `recordRestitution`, `clientCash` |
| `src/app/desk/intentions/[id]/message-actions.ts` | 1 | desk | `notePreparedMessage` |
| `src/app/desk/lignes/[id]/actions.ts` | 5 | desk | `withdrawOfferAction`, `relistOfferAction`, `restoreVersionAction`, `attachDocumentAction`, `removeDocumentAction` |
| `src/app/desk/marche/actions.ts` | 12 | direction (responsable) ; desk | `updateQuoteAction`, `executeOrderAction`, `settleOrderAction`, `saveCrossPolicyAction`, `crossAction`, `updateFundTermsAction`, `fundBordereauAction`, `ingestBocAction`, `uploadBocAction`, `toggleHiddenAction`, `backfillLastTradedAction`, `withdrawLineAction` |
| `src/app/desk/messages/actions.ts` | 9 | desk | `replyAction`, `promouvoirPieceAction`, `epinglerAction`, `reporterAction`, `etiquetterAction`, `traiterAction`, `rouvrirAction`, `transfererAction`, `classerAction` |
| `src/app/desk/pays/actions.ts` | 3 | desk | `rafraichirPays`, `ajouterFait`, `retirerFait` |
| `src/app/desk/pieces/actions.ts` | 2 | desk | `archiverPiece`, `archiverReleve` |
| `src/app/desk/place/accords/actions.ts` | 5 | direction (responsable) ; desk | `fraisConvenus`, `passage`, `poserFourchette`, `poserReglages`, `teneurNote` |
| `src/app/desk/place/actions.ts` | 2 | desk | `moderer`, `retirer` |
| `src/app/desk/prelevements/actions.ts` | 4 | desk | `preparerLEcheance`, `remettreALaBanque`, `direLeSort`, `reactiverLeMandat` |
| `src/app/desk/prelevements/copies-actions.ts` | 2 | desk | `validerLaCopieAction`, `refuserLaCopieAction` |
| `src/app/desk/rapprochement/actions.ts` | 2 | desk | `duDuJour`, `enregistrerRapprochement` |
| `src/app/desk/referentiel/actions.ts` | 11 | desk | `saveTypeAction`, `saveTermAction`, `saveGlossaryAction`, `saveGestionnaireAction`, `saveLessonAction`, `saveJsonAction`, `removeReferenceAction`, `restoreReferenceAction`, `resetReferenceAction`, `publishReferenceAction`, `discardReferenceAction` |
| `src/app/desk/referentiel/bareme/actions.ts` | 3 | direction (responsable) | `enregistrerBaremeAction`, `publierBaremeAction`, `jeterBaremeAction` |
| `src/app/desk/referentiel/modeles/actions.ts` | 3 | desk | `saveModelTextAction`, `activateModelTextAction`, `resetModelTextAction` |
| `src/app/desk/referentiel/registre/actions.ts` | 4 | direction (responsable) | `inscrireAction`, `leverAction`, `publierRegistreAction`, `jeterRegistreAction` |
| `src/app/desk/referentiel/reglement/actions.ts` | 3 | direction (responsable) | `enregistrerReglementAction`, `publierReglementAction`, `jeterReglementAction` |
| `src/app/desk/referentiel/relances/actions.ts` | 3 | direction (responsable) | `enregistrerRelancesAction`, `taireRappelAction`, `reprendreRappelAction` |
| `src/app/desk/referentiel/souffrance/actions.ts` | 1 | direction (responsable) | `enregistrerDelaiAction` |
| `src/app/desk/registre/actions.ts` | 2 | desk | `attribuerLesCodes`, `saisirLeReleve` |
| `src/app/desk/repertoire/envoi-actions.ts` | 1 | desk | `preparerEnvoiAction` |
| `src/app/desk/resultats/actions.ts` | 2 | desk | `applyResultsAction`, `applySettlementAction` |
| `src/app/desk/robot/actions.ts` | 1 | desk | `testBotAction` |
| `src/app/desk/sondage/actions.ts` | 2 | desk | `poserLaQuestion`, `statuerSurLaLigne` |
| `src/app/desk/statuts/actions.ts` | 4 | desk | `ajouterStatutAction`, `retirerStatutAction`, `deplacerStatutAction`, `importerMessagesAction` |
| `src/app/desk/virements/actions.ts` | 2 | desk | `inscrireLeCredit`, `trancherLeCredit` |
| `src/app/favoris/actions.ts` | 2 | aucune détectée : à lire | `basculerFavori`, `estFavori` |
| `src/app/journal-actions.ts` | 1 | aucune détectée : à lire | `noterConsultation` |
| `src/app/moi/actions.ts` | 6 | connecté | `statementAction`, `contactAction`, `acceptTerms`, `identityAction`, `consentAction`, `prefsAction` |
| `src/app/moi/alertes-actions.ts` | 5 | aucune détectée : à lire | `suivreLaSerie`, `arreterLaSerie`, `armerUnSeuil`, `annulerUnSeuil`, `remettreUnSeuil` |
| `src/app/moi/counter-actions.ts` | 2 | aucune détectée : à lire | `answerCounter`, `retirerMonOrdre` |
| `src/app/moi/epargne/actions.ts` | 1 | aucune détectée : à lire | `mettreEnPlaceAction` |
| `src/app/moi/mobile-money/actions.ts` | 2 | connecté | `demanderLeVersement`, `lireLEtat` |
| `src/app/moi/ordres/[id]/actions.ts` | 1 | connecté | `signerParPin` |
| `src/app/moi/prelevements/actions.ts` | 5 | connecté | `creerMandatAction`, `envoyerCodeMandatAction`, `signerMandatAction`, `deposerCopieMandatAction`, `revoquerMandatAction` |
| `src/app/moi/profil/actions.ts` | 1 | connecté | `saveProfile` |
| `src/app/moi/reclamation/actions.ts` | 2 | connecté | `complaintPrepareAction`, `complaintDepositAction` |
| `src/app/moi/securite/actions.ts` | 2 | connecté | `enrolPin`, `forgetDeviceAction` |
| `src/app/moi/standing-actions.ts` | 3 | aucune détectée : à lire | `createStandingAction`, `createReinvestAction`, `stopStandingAction` |
| `src/app/offres/[id]/actions.ts` | 7 | aucune détectée : à lire | `submitIntent`, `toggleWatch`, `sendPhoneProof`, `checkPhoneProof`, `guestSendEmailCode`, `guestVerifyEmailCode`, `contacterSurLigne` |
| `src/app/offres/[id]/neighbour.tsx` | 1 | aucune détectée : à lire | `neighbourReading` |
| `src/app/ouvrir-un-compte/actions.ts` | 11 | connecté | `setKindAction`, `saveIdentityAction`, `addPersonAction`, `removePersonAction`, `uploadDocAction`, `removeDocAction`, `saveFundsProfileAction`, `saveConsentsAction`, `sendConventionCodeAction`, `verifyConventionCodeAction`, `submitFileAction` |
| `src/app/place/actions.ts` | 10 | connecté | `deposer`, `repondreAction`, `contreProposerAction`, `accepterLeTourAction`, `declinerLeTourAction`, `accepterAction`, `refuserAction`, `retirerMonAnnonceAction`, `renouvelerMonAnnonceAction`, `signerAction` |
| `src/app/sondage/actions.ts` | 3 | connecté | `deposerLaLigne`, `modifierLaLigne`, `retirerLaLigne` |
| `src/app/verrou/actions.ts` | 3 | connecté | `poserLeCode`, `verifierLeCode`, `modifierLeCode` |
| `src/components/temoignage-actions.ts` | 1 | connecté | `direLeFlux` |
| `src/i18n/actions.ts` | 1 | aucune détectée : à lire | `setLangAction` |
| `src/lib/display-actions.ts` | 2 | aucune détectée : à lire | `saveDisplay`, `saveDeskTheme` |
| `src/lib/market/convention-actions.ts` | 1 | aucune détectée : à lire | `choisirConvention` |

# FactureFast ⚡ — Plateforme de Facturation Électronique Conforme Réforme 2026

**FactureFast** est une solution complète, intuitive et moderne conçue pour répondre aux exigences strictes de la réforme française de la facturation électronique entrée en vigueur au **1er septembre 2026**.

---

## 🏛️ Synthèse de la Réglementation (En vigueur depuis le 1er Septembre)

### 1. Calendrier d'Application Officiel
* **Depuis le 1er septembre 2026** :
  * **Obligation de Réception** pour **100% des entreprises** assujetties à la TVA en France (Grandes Entreprises, ETI, PME, TPE, micro-entreprises et indépendants).
  * **Obligation d'Émission** pour les Grandes Entreprises (GE) et Entreprises de Taille Intermédiaire (ETI).
* **À compter du 1er septembre 2027** :
  * **Généralisation de l'Obligation d'Émission** aux Petites et Moyennes Entreprises (PME), micro-entreprises et freelances.

### 2. Évolution Clé : Abandon du PPF pour la saisie directe (15 octobre 2024)
L'État a acté l'abandon du Portail Public de Facturation (PPF) gratuit comme plateforme d'émission/réception.
* Le PPF est recentré sur deux missions stratégiques :
  1. **L'annuaire central** (permettant aux plateformes de savoir quelle PDP utilise chaque entreprise).
  2. **Le concentrateur fiscal** vers la DGFiP.
* Les entreprises doivent s'appuyer sur des **Plateformes Agréées (PA / PDP)** ou des logiciels / OD (Opérateurs de Dématérialisation) compatibles pour acheminer leurs factures.

### 3. Les 4 Nouvelles Mentions Obligatoires 2026
L'article 242 nonies A de l'annexe II au CGI impose désormais 4 nouvelles mentions :
1. **Numéro SIREN du client (acheteur)** : indispensable pour l'adressage automatique dans l'annuaire central.
2. **Adresse de livraison des biens** : à renseigner si différente de l'adresse de facturation.
3. **Catégorie de l'opération** : indication expresse `Livraison de biens (LB)`, `Prestation de services (PS)` ou `Mixte (LBPS)` pour régir l'exigibilité fiscale.
4. **Option pour le paiement de la taxe d'après les débits** : mention obligatoire si le prestataire de services a exercé cette option.

---

## 🚀 Fonctionnalités Clés de FactureFast

* **Générateur Natif Factur-X (Norme EN 16931 / UN/CEFACT CII)** :
  * Génération d'un document hybride PDF/A-3 intégrant le fichier structuré `factur-x.xml`.
  * Audit temps réel des 4 mentions obligatoires avec validation du SIREN par **clé de Luhn**.
  * Insertion automatique des mentions légales de retard (taux légal + 40 € d'indemnité forfaitaire de recouvrement).
* **Module de Réception Obligatoire (Achats 2026)** :
  * Analyseur et extracteur de fichiers entrants (XML Factur-X / CII / UBL ou PDF).
  * Calcul d'un **Score de Conformité Réglementaire** (0-100%) détectant immédiatement les anomalies ou mentions manquantes.
  * Suivi de la TVA déductible et validation / contestation en 1 clic.
* **Gestion du Cycle de Vie des Statuts DGFiP / PDP** :
  * Suivi officiel des étapes : `Déposée`, `Mise à disposition`, `Prise en charge`, `Approuvée`, `Refusée (Litige)`, `Encaissée / Payée`.
  * Simulation interactive du routage PDP et de l'annuaire central.
* **Module e-Reporting DGFiP** :
  * Déclaration des ventes B2C (particuliers / Z de caisse) et ventes internationales (UE & export hors-UE).
  * Traçage des encaissements pour l'exigibilité de la TVA sur les prestations.
  * Export des flux aux formats **JSON standardisé DGFiP** et **CSV comptable**.
* **Guide Pédagogique Intégré** :
  * Guide interactif complet de la réforme, calendrier, décryptage des formats et FAQ pratique.

---

## 🛠️ Stack Technique

* **Framework & UI** : React 19, TypeScript, Tailwind CSS v4, Vite.
* **Génération PDF & Factur-X** : `pdf-lib` (avec attachement standardisé de `factur-x.xml` en PDF/A-3).
* **Validation Fiscale** : Algorithme de Luhn natif, parseur DOM XML CII.
* **Persistance** : LocalStorage avec pré-chargement de données d'exemples réalistes conformes.

---

## 💻 Démarrage Rapide

### Prérequis
* Node.js v18+ (Node.js v24 recommandé)
* npm

### Lancement en mode développement
```bash
npm run dev
```
Ouvrez ensuite votre navigateur sur `http://localhost:5173`.

### Compilation de production
```bash
npm run build
npm run preview
```

---

## 🔍 Validation & Tests Effectués

| Test | Résultat | Notes |
|---|---|---|
| `npm install` | ✅ Validé | Dépendances installées proprement |
| `npm run build` | ✅ Validé | Compilation TypeScript & bundling Vite sans erreur |
| `npm run lint` (`oxlint`) | ⚠️ 6 avertissements | Avertissements de pureté React sur `new Date()` lors du rendu dans `InvoiceCreateModal.tsx` |

---

## 🤖 Guide de Reprise pour une IA

1. **Persistance des données** :
   - Remplacer le `localStorage` actuel par une vraie base de données PostgreSQL / Supabase ou SQLite local (Tauri / Electron) si export applicatif de bureau.
2. **Connexion Réelle aux Plateformes Partenaires (PDP / API PPF)** :
   - Implémenter un connecteur API dans `src/services/` pour l'envoi direct des flux Factur-X / CII vers les API des PDP homologuées ou l'API Annuaire Central.
3. **Optimisation Oxlint / React Compiler** :
   - Déplacer l'instanciation de `todayStr` et `defaultDueDate` dans des `useMemo` ou initialisateurs paresseux `useState(() => ...)` dans `src/components/InvoiceCreateModal.tsx` pour éliminer les 6 warnings de pureté.


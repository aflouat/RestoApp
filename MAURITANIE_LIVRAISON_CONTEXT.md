# MAURITANIE_LIVRAISON_CONTEXT.md
> Fichier de contexte projet — à fournir en début de chaque session Claude / Claude Code
> Dernière mise à jour : 28 avril 2026

---

## 1. VUE D'ENSEMBLE

**Nom du projet** : Mauritanie Livraison — الموريتانية للتوصيل  
**Type** : Application de livraison à la demande (modèle Uber Eats)  
**Marché cible** : Mauritanie (Nouakchott en priorité)  
**Statut actuel** : Prototype statique HTML validé (v1) — prêt pour scaffold Lovable  

**Acteurs identifiés** :
- Abu Sari3 / أبو سريع (partenaire restaurant confirmé)
- Mauritanie Livraison (opérateur plateforme)

---

## 2. ARCHITECTURE — 4 SURFACES

| Surface | Tech cible | Priorité |
|---|---|---|
| App Client (commande) | React Native + Expo (iOS + Android) | P1 — prototype validé |
| App Livreur (tracking) | React Native + Expo (iOS + Android) | P2 |
| App Marchand (gestion) | React Native + Expo ou Next.js PWA | P3 |
| Backoffice Web (admin) | Next.js 14 + Tailwind (PC/tablette) | P4 |

---

## 3. STACK TECHNIQUE

```
Frontend Web    : Next.js 14 · TypeScript · Tailwind CSS
Mobile          : React Native · Expo (SDK 51+) · EAS Build
Backend/BDD     : Supabase (Postgres 15 + Auth + Realtime + Storage)
Paiement local  : Bankily (Mauritel) · Masrivi (Chinguitel) · Sedad (BCM)
Paiement intl   : Stripe (V2 roadmap)
Maps / Tracking : Google Maps SDK (Expo Maps)
Notifications   : Expo Push Notifications
Hosting Web     : Vercel
Scaffold outil  : Lovable.dev (génération initiale) → Claude Code (logique métier)
```

---

## 4. IDENTITÉ VISUELLE

```
Couleur primaire   : #1B2A4A  (marine foncé)
Couleur accent     : #F5A623  (ambre/jaune)
Background app     : #F7F5F0  (crème chaud)
Texte secondaire   : #999999
Direction          : RTL (arabe) avec fallback français
Langue principale  : Arabe
Langue secondaire  : Français (sous-titres plats, labels UI)
```

**Sources logos** :
- Mauritanie Livraison : fond jaune #F5A623, oiseau marine, tagline "توصيل سريع وآمن / Livraison rapide et sécurisée"
- Abu Sari3 : fond blanc, scooter rouge/jaune, tagline "Safely Delivered, Always"

---

## 5. MONNAIE & PAIEMENT

```
Devise         : MRU — Ouguiya Mauritanienne (أوقية موريتانية)
Format         : "1 400 أوقية" (espace milliers, suffixe arabe)
Fourchette prix: 200 – 1 200 MRU (plats), 50 MRU (livraison standard)
```

**Modes de paiement (V1)** :
| ID | Nom | Opérateur | Statut |
|---|---|---|---|
| `bankily` | بانكيلي — Bankily | Mauritel | Défaut sélectionné |
| `masrivi` | مصرفي — Masrivi | Chinguitel | Disponible |
| `sedad` | سداد — Sedad | BCM | Disponible |
| `cash` | نقداً عند الاستلام | — | Cash livraison |

> ⚠️ V1 : mock payment flow uniquement. Intégration API Bankily réelle = V2.

---

## 6. CATALOGUE PLATS (seed data)

### Catégories
| Code | Arabe | Français |
|---|---|---|
| `thieb` | ثيب | Thieb (riz sénégalais) |
| `couscous` | كسكس | Couscous |
| `basmati` | بسمتي | Riz Basmati |
| `burger` | برغر | Burger |
| `drinks` | مشروبات | Boissons |

### Plats V1 (menu Abu Sari3)
| Nom AR | Nom FR | Catégorie | Prix MRU |
|---|---|---|---|
| ثيب اللحم | Thieb Viande | thieb | 950 |
| ثيب السمك | Thieb Poisson | thieb | 1 100 |
| كسكس بالخضار | Couscous légumes | couscous | 750 |
| كسكس باللحم | Couscous viande | couscous | 900 |
| بسمتي بالدجاج | Basmati poulet | basmati | 850 |
| بسمتي بالروبيان | Basmati crevettes | basmati | 1 100 |
| برغر موريتاني | Burger Mauritanien | burger | 850 |
| شاورما دجاج | Shawarma Poulet | burger | 650 |
| عصير البساب | Jus Bissap | drinks | 200 |
| شاي أتاي | Thé Ataya | drinks | 150 |

---

## 7. SCHÉMA BASE DE DONNÉES (Supabase)

```sql
-- Utilisateurs
users (
  id uuid PRIMARY KEY,
  phone text UNIQUE NOT NULL,       -- authentification OTP
  name_ar text,
  name_fr text,
  address text,
  zone text,                        -- ex: "تيفرغ زينة"
  created_at timestamptz DEFAULT now()
)

-- Restaurants / Marchands
restaurants (
  id uuid PRIMARY KEY,
  name_ar text NOT NULL,
  name_fr text,
  category text,                    -- thieb | couscous | burger | ...
  zone text,
  rating numeric(2,1) DEFAULT 0,
  delivery_time_min int,
  delivery_fee_mru int DEFAULT 50,
  is_open boolean DEFAULT true,
  emoji text,
  created_at timestamptz DEFAULT now()
)

-- Articles menu
menu_items (
  id uuid PRIMARY KEY,
  restaurant_id uuid REFERENCES restaurants(id),
  name_ar text NOT NULL,
  name_fr text,
  description_ar text,
  category text,
  price_mru int NOT NULL,
  emoji text,
  is_available boolean DEFAULT true
)

-- Commandes
orders (
  id uuid PRIMARY KEY,
  user_id uuid REFERENCES users(id),
  restaurant_id uuid REFERENCES restaurants(id),
  driver_id uuid REFERENCES drivers(id),
  status text DEFAULT 'pending',    -- pending | confirmed | preparing | on_the_way | delivered | cancelled
  total_mru int NOT NULL,
  delivery_fee_mru int DEFAULT 50,
  payment_method text,              -- bankily | masrivi | sedad | cash
  payment_status text DEFAULT 'pending', -- pending | paid | failed
  delivery_address text,
  notes text,
  created_at timestamptz DEFAULT now()
)

-- Lignes de commande
order_items (
  id uuid PRIMARY KEY,
  order_id uuid REFERENCES orders(id),
  menu_item_id uuid REFERENCES menu_items(id),
  quantity int NOT NULL,
  unit_price_mru int NOT NULL
)

-- Livreurs
drivers (
  id uuid PRIMARY KEY,
  user_id uuid REFERENCES users(id),
  name text NOT NULL,
  rating numeric(2,1) DEFAULT 5.0,
  vehicle text,
  phone text,
  is_available boolean DEFAULT false,
  is_online boolean DEFAULT false
)

-- Position livreurs (Supabase Realtime activé)
driver_locations (
  id uuid PRIMARY KEY,
  driver_id uuid REFERENCES drivers(id) UNIQUE,
  lat numeric(10,7) NOT NULL,
  lng numeric(10,7) NOT NULL,
  updated_at timestamptz DEFAULT now()
)

-- Avis
reviews (
  id uuid PRIMARY KEY,
  order_id uuid REFERENCES orders(id),
  user_id uuid REFERENCES users(id),
  restaurant_id uuid REFERENCES restaurants(id),
  driver_id uuid REFERENCES drivers(id),
  rating_restaurant int CHECK (rating_restaurant BETWEEN 1 AND 5),
  rating_driver int CHECK (rating_driver BETWEEN 1 AND 5),
  comment text,
  created_at timestamptz DEFAULT now()
)
```

**Supabase Realtime à activer sur** : `driver_locations`, `orders` (colonne `status`)

---

## 8. FLOWS CRITIQUES (5 user stories V1)

### F1 — Commande client
```
Accueil → Sélection restaurant → Menu → Panier → Paiement → Confirmation → Tracking
```

### F2 — Dispatch livreur
```
Commande confirmée → Recherche livreur disponible (rayon 3km) 
→ Notification livreur → Acceptation → Statut "on_the_way"
```
> ⚠️ Logique de dispatch = à coder manuellement (Claude Code), non généré par Lovable

### F3 — Tracking temps réel
```
Livreur app → update driver_locations toutes les 10s 
→ Supabase Realtime → Client app affiche position live
```

### F4 — Gestion statuts commande
```
pending → confirmed (restaurant) → preparing → on_the_way (livreur) → delivered
                                             ↘ cancelled (à tout moment)
```

### F5 — Paiement Bankily (mock V1)
```
Client sélectionne Bankily → Saisie numéro Mauritel → 
Mock: délai 2s → succès → order.payment_status = 'paid' → order.status = 'confirmed'
```

---

## 9. RÈGLES MÉTIER IMPORTANTES

| ID | Règle |
|---|---|
| RG-01 | Livraison standard = 50 MRU flat. Gratuite si commande > 500 MRU |
| RG-02 | Commande minimum = 200 MRU |
| RG-03 | Dispatch auto : livreur le plus proche dans rayon 3km, disponible |
| RG-04 | Timeout dispatch : si aucun livreur en 5min → notification admin |
| RG-05 | Annulation gratuite avant statut "preparing" |
| RG-06 | Auth par OTP téléphone uniquement (pas d'email) |
| RG-07 | Zones V1 : Nouakchott uniquement (Tevragh Zeïna, Ksar, Dar Naim) |

---

## 10. FICHIERS DU PROJET

| Fichier | Description | Statut |
|---|---|---|
| `mauritanie_livraison_prototype_v1.html` | Prototype standalone 5 écrans, RTL, interactif | ✅ Validé |
| `MAURITANIE_LIVRAISON_CONTEXT.md` | Ce fichier — contexte complet projet | ✅ |
| `lovable_prompt_v1.md` | Prompt scaffold Lovable (à extraire du chat) | 🔲 À créer |

---

## 11. ROADMAP

### Phase 0 — Prototype (✅ terminé)
- [x] Maquette app client (5 écrans)
- [x] Identité visuelle fusion Mauritanie Livraison + Abu Sari3
- [x] RTL arabe + français, MRU, Bankily

### Phase 1 — Scaffold Web (Next.js + Supabase)
- [ ] Générer scaffold via Lovable.dev (prompt prêt)
- [ ] Connecter Supabase, valider schema
- [ ] Tester les 5 flows sur web

### Phase 2 — Mobile Expo
- [ ] Adapter scaffold web → React Native + Expo
- [ ] Intégrer Google Maps tracking
- [ ] Expo Push Notifications

### Phase 3 — Intégrations
- [ ] Mock Bankily → vraie API Bankily
- [ ] App Livreur (tracking + dispatch)
- [ ] App Marchand (gestion commandes, menu)

### Phase 4 — Backoffice + Go-Live
- [ ] Dashboard admin Next.js
- [ ] Apple Developer + Google Play soumission
- [ ] Tests terrain Nouakchott

---

## 12. CONTACTS & RESSOURCES

```
Groupe projet   : App Mauritanie 2026 (WhatsApp)
Contact clé     : محمد عالي أحمدو
Budget MVP      : ~255€ one-time + ~65€/mois
Outils IA       : Claude Code (logique métier) + Lovable.dev (scaffold)
Repo GitHub     : à créer — recommandé : mauritanie-livraison/
```

---

*Ce fichier est le point d'entrée unique pour tout nouveau contexte Claude ou Claude Code sur ce projet.*

# DAKAR DRIVE — Design System (Phase 2)

## Direction artistique

Concept : **Prestige automobile**. L'interface évoque la confiance, le confort et l'exclusivité.
Base sombre (charbon profond) avec accents dorés atténués et surfaces ivoire pour le contraste.
Pas de gradients omniprésents, pas d'effets de verre artificiels, pas de couleurs fluorescentes.

### Palette

| Token | Hex | Usage |
|---|---|---|
| `--color-bg` | #0B0B0C | Fond principal |
| `--color-bg-elevated` | #141416 | Fond secondaire |
| `--color-surface` | #1A1A1D | Surfaces / cartes |
| `--color-surface-elevated` | #222226 | Surfaces rehaussées |
| `--color-ivory` | #F5F3EF | Surface claire (contraste) |
| `--color-text` | #F5F3EF | Texte principal |
| `--color-text-secondary` | #A8A39A | Texte secondaire |
| `--color-text-muted` | #6B6660 | Texte atténué |
| `--color-accent` | #C9A24B | Accent principal (or atténué) |
| `--color-accent-hover` | #D9B35C | Accent au survol |
| `--color-accent-dark` | #8A6F2E | Accent foncé |
| `--color-border` | #2A2A2E | Bordures |
| `--color-border-strong` | #3A3A3F | Bordures marquées |
| `--color-success` | #4A7C59 | Succès |
| `--color-error` | #A84A3F | Erreur |
| `--color-warning` | #B8862F | Avertissement |
| `--color-info` | #4A6B7C | Information |

### Typographie

- **Titres (display)** : Playfair Display (500/600/700) — serif, luxe.
- **Corps** : Inter (400/500/600) — sans-serif, lisibilité.
- Les deux prennent en charge le français et les accents.
- Chargement via Google Fonts avec `display=swap` et poids limités.

Échelle : xs 0.75rem → 6xl 3.75rem.

### Espacements

Échelle 4px : 0.25 / 0.5 / 0.75 / 1 / 1.25 / 1.5 / 2 / 2.5 / 3 / 4 / 5 / 6rem.

### Rayons

sm 6px, md 10px, lg 16px, xl 24px, full 9999px.

### Ombres

sm / md / lg / accent (lueur dorée subtile).

## Tokens

Fichier : `frontend/src/styles/tokens.css` (variables CSS).
Tailwind : `frontend/tailwind.config.js` étendu avec les tokens (couleurs, polices, rayons, ombres, espacements).

## Composants (`frontend/src/components/ui/`)

- `Button` — variantes primary/secondary/ghost/danger, tailles sm/md/lg, état loading.
- `Card` (+ Header/Title/Description/Content) — variantes default/elevated/outline/ivory.
- `Input`, `Textarea` — label, erreur, focus.
- `Badge` — tons default/accent/success/error/warning/info.
- `Container` — largeurs sm/md/lg/full, padding responsive.
- `SectionHeading` — eyebrow, titre, description, alignement.
- `ScrollReveal` — révélation au scroll (Framer Motion), respecte `prefers-reduced-motion`.

Import groupé : `import { ... } from '../components/ui'`.

## Animations

- Propriétés `transform` et `opacity` privilégiées.
- Durées : fast 150ms, normal 250ms, slow 400ms.
- Easing : standard et emphasized.
- Respect de `prefers-reduced-motion` (durées à 0, animations désactivées).
- Scroll reveal uniquement sur les composants qui en bénéficient, avec `once`.

## Responsive

Points de rupture pris en compte : 360, 390, 430, 768, 1024, 1366, 1440+.
Grilles, espacements, typographie et navigation adaptés. Aucun débordement horizontal.

## Accessibilité

- Contrastes vérifiés sur les combinaisons principales.
- Focus visible (outline accent).
- Navigation clavier.
- Labels et attributs ARIA pertinents.
- Zones tactiles suffisantes (min 44px).
- `prefers-reduced-motion` respecté.

## Outils utilisés

- **21st.dev** : CLI utilisé pour rechercher des composants (navbar, scroll reveal, hero, cards, boutons, dropdowns, inputs). Composants étudiés comme référence ; code adapté à l'identité DAKAR DRIVE (pas de copie aveugle). Composants consultés : Navbar 1 (id 2046, HextaUI), Scroll Reveal (id 18654), Hero Section Dark (id 19, Farm UI), Info Card (id 4162).
- **UI/UX Pro Max** : outil non installé dans le projet (CLI `uipro` disponible mais skill non initialisé). Non utilisé pour cette phase ; blocage signalé. Recommandations appliquées sur la base de l'expertise interne (palette, typographie, hiérarchie, accessibilité).
- **Unslop** : non disponible dans l'environnement. Contrôle qualité effectué manuellement : suppression des gradients excessifs, des effets de verre artificiels, des animations inutiles, des cartes répétitives.

## Travaux reportés

- Refonte réelle des pages (accueil, flotte, réservation, admin) — Phase 3.
- Installation du skill UI/UX Pro Max (autorisation requise).
- Rate limiting et headers de sécurité (Phase 1 restant).
- Tests d'intégration.

## Vérifications

- Build frontend : ✅ (2032 modules, succès).
- Page `/design-system` : ✅ rendu vérifié (snapshot).
- Page `/` : ✅ rendu vérifié, pas de régression visuelle majeure.
- Lint : non exécuté (incompatibilité ESLint 9 préexistante).

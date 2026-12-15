# Creative portfolio

Une page d'accueil de portfolio en typographie XXL : poète, codeur, fighter, pixel lover. Chaque facette se révèle au survol, au toucher ou au clavier : le curseur rond prend sa couleur, son logo monte dans le cercle, un collage d'images apparaît et le lien se dévoile.

![Capture du portfolio créatif](./screenshot.jpg)

**Démo : [el-cassegrain.github.io/creative-new-portfolio](https://el-cassegrain.github.io/creative-new-portfolio/)** · **Vitrine en boucle : [`?demo=1`](https://el-cassegrain.github.io/creative-new-portfolio/?demo=1)**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![Sass](https://img.shields.io/badge/Sass-CC6699?logo=sass&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![GSAP](https://img.shields.io/badge/GSAP-0AE448?logo=greensock&logoColor=black)

## Contexte

Exercice de creative coding réalisé en 2023 pour un challenge d'Enzo Ustaritz (« Le Designer du Web »), remis à niveau en 2026 : responsive de 360 à 2560 px, accessibilité WCAG 2.2 AA, animations GSAP et images AVIF/WebP.

## Interactions

| | Souris | Doigt | Clavier |
|---|---|---|---|
| Aperçu d'une facette | survol | — | `Tab` sur le mot |
| Épingler | clic | tap | `Entrée` / `Espace` |
| Refermer | clic à nouveau, ou clic ailleurs | tap à nouveau, ou tap ailleurs | `Échap` |

- Le curseur rond n'existe qu'avec une souris ; au doigt, le vrai comportement natif reste en place.
- Le slogan de fond se met en pause avec le bouton en haut à droite et ne bouge pas du tout avec `prefers-reduced-motion`.
- Sans JavaScript, les quatre liens restent visibles ; sans GSAP, les états fonctionnent sans animation.

## Mode vitrine

- `?demo=1` joue une boucle de 14 s où les quatre facettes se révèlent tour à tour, sans curseur ni bouton. Elle boucle sans saut (pensée pour un shot Dribbble 1600 × 1200).
- `?demo=1&record=1` coupe l'horloge de GSAP et expose `window.__seek(secondes)` pour filmer image par image avec Playwright.

## Installation

Site statique, sans bundler. Les fichiers générés (CSS, images, GSAP, police) sont versionnés pour que GitHub Pages les serve tels quels.

```bash
git clone https://github.com/El-Cassegrain/creative-new-portfolio.git
cd creative-new-portfolio
pnpm install
pnpm dev          # Sass en watch + serveur sur http://localhost:3000
```

| Script | Rôle |
|---|---|
| `pnpm build` | tout régénérer (vendor, images, CSS) |
| `pnpm build:css` | compile `sources/scss/style.scss` → `assets/css/style.css` |
| `pnpm build:img` | `sources/img/**/*.png` → AVIF + WebP en 240 à 640 px dans `assets/img/` |
| `pnpm build:vendor` | copie GSAP et Open Sans (woff2 variable) depuis `node_modules` |

## Structure

```
index.html
assets/        css, js, img (générées), fonts, vendor, og.jpg
sources/scss/  _tokens (couleurs, fluid()), _base, _layout, _marquee, _cursor, _facets, _states
sources/img/   PNG d'origine, non servis
scripts/       build-images.mjs, copy-vendor.mjs
```

Pour ajouter une facette : un `<li class="facet" data-facet="…">` dans `index.html`, sa couleur dans `$facets` (`_tokens.scss`), ses images dans `sources/img/<facette>/`. Le JS n'a rien à changer.

---

Réalisé par [Etienne Leriche](https://etienneleriche.com), designer UI/UX et développeur front-end.

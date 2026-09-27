# Creative portfolio

Une page d'accueil de portfolio en typographie XXL : poète, codeur, fighter, pixel lover. Au survol de chaque facette, un curseur personnalisé s'agrandit et révèle l'univers correspondant.

![Capture du portfolio créatif](./screenshot.png)

**Démo : [el-cassegrain.github.io/creative-new-portfolio](https://el-cassegrain.github.io/creative-new-portfolio/)**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![Sass](https://img.shields.io/badge/Sass-CC6699?logo=sass&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

## Contexte

Exercice de creative coding réalisé en 2023 pour un challenge d'Enzo Ustaritz (« Le Designer du Web »). Le but : présenter un profil multiple sur une seule page, sans framework.

## Fonctionnalités

- Curseur personnalisé qui suit la souris et change d'état au survol
- Révélation au survol des images, logos et liens propres à chaque facette (poésie, GitHub, Dribbble, combat)
- Grands textes de fond en surimpression pour la profondeur
- Styles organisés en partials Sass (`_variables`, `_mixins`, `_global`)

## Installation

C'est un site statique, sans étape de build pour le JavaScript.

```bash
git clone https://github.com/El-Cassegrain/creative-new-portfolio.git
cd creative-new-portfolio
pnpm dlx serve .
```

Pour modifier les styles, recompile le Sass :

```bash
pnpm dlx sass --watch sources/scss/style.scss assets/css/style.css
```

---

Réalisé par [Etienne Leriche](https://etienneleriche.com), designer UI/UX et développeur front-end.

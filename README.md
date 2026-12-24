# Oros — site vitrine d'accompagnateur en montagne

Site vitrine de mon activité d'accompagnateur en moyenne montagne (stagiaire AMM) : présentation des sorties, d'un carnet de récits et d'un formulaire de contact.

> « Oros » (ὄρος, *montagne* en grec ancien) est un nom de travail.

Le projet sert aussi de terrain d'application à ma pratique d'ingénieur IHM : contenu typé et validé au build, accessibilité (WCAG 2.2) pensée dès le modèle de données, système de couleurs conçu pour garantir les contrastes, et JavaScript client réduit au strict nécessaire.

![Astro](https://img.shields.io/badge/Astro-7-BC52EE?logo=astro&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Node](https://img.shields.io/badge/Node-%E2%89%A5%2024.22-5FA04E?logo=nodedotjs&logoColor=white)

---

## Sommaire

- [Oros — site vitrine d'accompagnateur en montagne](#oros--site-vitrine-daccompagnateur-en-montagne)
  - [Sommaire](#sommaire)
  - [Stack technique](#stack-technique)
  - [Design System](#design-system)
  - [Animation](#animation)
  - [Architecture](#architecture)
    - [Plan du site](#plan-du-site)
  - [Structure du dépôt](#structure-du-dépôt)
  - [Choix de conception](#choix-de-conception)
    - [Un contenu typé, validé au build](#un-contenu-typé-validé-au-build)
    - [Une source unique de vérité](#une-source-unique-de-vérité)
    - [Séparer le thème de l'univers](#séparer-le-thème-de-lunivers)
    - [Des couleurs conçues pour les contrastes](#des-couleurs-conçues-pour-les-contrastes)
    - [L'accessibilité dès le modèle de données](#laccessibilité-dès-le-modèle-de-données)
    - [Robustesse du formulaire](#robustesse-du-formulaire)
    - [Détails de localisation](#détails-de-localisation)
  - [Démarrer en local](#démarrer-en-local)
  - [Ajouter du contenu](#ajouter-du-contenu)
    - [Une sortie](#une-sortie)
    - [Un article du carnet](#un-article-du-carnet)
  - [Evaluation du systeme](#evaluation-du-systeme)
    - [Echelle UX](#echelle-ux)
    - [Présentation des résultats](#présentation-des-résultats)
      - [Le diagramme des valeurs moyennes](#le-diagramme-des-valeurs-moyennes)
      - [Diagramme des paires de mots](#diagramme-des-paires-de-mots)
      - [Portfolio des résultats](#portfolio-des-résultats)
    - [Questionnaire complémentaire](#questionnaire-complémentaire)
      - [Profil des participants](#profil-des-participants)
      - [Connaissance du métier d'accompagnateur](#connaissance-du-métier-daccompagnateur)
      - [Réponses ouvertes](#réponses-ouvertes)
      - [Lien entre l'évaluation UX et l'intention de réserver](#lien-entre-lévaluation-ux-et-lintention-de-réserver)
  - [Auteur](#auteur)

---

## Stack technique

| Rôle | Outil |
| :--- | :--- |
| Framework | [Astro 7](https://astro.build) — rendu statique par défaut, rendu serveur à la demande |
| Langage | TypeScript |
| Styles | [Tailwind CSS 4](https://tailwindcss.com) (`@theme`, couleurs en OKLCH) |
| Contenu | Markdown + [Content Collections](https://docs.astro.build/en/guides/content-collections/) validées par Zod |
| Formulaire | [Astro Actions](https://docs.astro.build/en/guides/actions/) (validation côté serveur) |
| E-mail | API transactionnelle [Brevo](https://www.brevo.com) |
| Exécution | Adaptateur [`@astrojs/node`](https://docs.astro.build/en/guides/integrations-guide/node/) en mode `standalone` |
| Polices | Epilogue, Inter — via l'API Fonts d'Astro (Fontsource) |

---

## Design System

Le design system du projet respecte les recommandations WCAG 2.X de l'académie W3C.

![Design System](/docs/design-system.svg)

---

## Animation

Les animations dans le site web ont été réalisées avec tailwind CSS animation:

```css
  /* Animation */
  /* Apparition douce : fondu + légère montée. « both » garde l'élément
     caché pendant son délai, puis visible une fois l'animation finie. */
  --animate-apparition: apparition 3s cubic-bezier(0.22, 1, 0.36, 1) backwards;

  @keyframes apparition {
    from {
      opacity: 0;
      translate: 0 0.75rem;
    }
  }
```

et les animations au déclenchement du scroll ou sur DOM ont été réalisées grâce à la librairie [GSAP](https://gsap.com/) qui est une librairie d'animation JS. 
J'ai notamment utilisé les actions de déclenchement (scrollTrigered) du scroll de la souris, afin que les animations apparaissent à la vue de l'utilisateur.

```typescript
      gsap.from("[data-valeur]", {
        opacity: 0,
        y: 24,
        duration: 0.5,
        ease: "power2.out",
        stagger: 0.12, // les blocs arrivent l'un après l'autre
        scrollTrigger: {
          trigger: blocValeurs,
          start: "top 80%",
          once: true,
        },
      });
```

---

## Architecture

Le site est **hybride** : toutes les pages sont générées au build en HTML statique, sauf `/contact`, rendue à la demande (`prerender = false`) pour traiter l'envoi du formulaire.

```mermaid
flowchart LR
    subgraph Contenu["Contenu (Markdown)"]
        MD_S["content/sorties/*.md"]
        MD_C["content/carnet/*.md"]
    end

    subgraph Modele["Modèle"]
        CFG["content.config.ts<br/>schémas Zod"]
        REF["lib/univers.ts<br/>lib/formats.ts<br/>valeurs de référence"]
    end

    subgraph Acces["Accès aux données"]
        LIB["lib/sorties.ts<br/>filtre, tri, résumés"]
    end

    subgraph Vue["Vue"]
        PAGES["pages/<br/>routes"]
        LAYOUT["layouts/BaseLayout<br/>thème par page"]
        COMP["components/"]
    end

    subgraph Serveur["Serveur (à la demande)"]
        ACT["actions/index.ts<br/>validation du formulaire"]
        MAIL["lib/email.ts"]
    end

    MD_S & MD_C --> CFG
    REF --> CFG
    CFG --> LIB --> PAGES
    CFG -- "carnet" --> PAGES
    REF --> PAGES
    PAGES --> LAYOUT --> COMP
    PAGES -- "POST /contact" --> ACT --> MAIL --> BREVO[("API Brevo")]
```

Le flux se lit de gauche à droite :

1. **Contenu.** Une sortie ou un article est un fichier Markdown. Le frontmatter contient les données structurées (prix, dénivelé, programme, départs…) ; le corps contient le texte libre.
2. **Modèle.** `content.config.ts` décrit chaque collection avec un schéma Zod. Les énumérations (univers, formats, niveaux) viennent de `lib/`, si bien qu'une valeur inconnue dans un fichier Markdown **fait échouer le build** au lieu de produire une page cassée.
3. **Accès aux données.** Les pages n'appellent pas `getCollection` directement : elles passent par `lib/sorties.ts`, qui gère en un seul endroit l'exclusion des brouillons, le tri et les résumés affichés sur le hub.
4. **Vue.** Les routes dynamiques (`/sorties/[univers]/[slug]`, `/carnet/[slug]`) sont générées par `getStaticPaths`. `BaseLayout` applique un thème visuel via `data-theme`.
5. **Serveur.** Le formulaire de contact est envoyé à une Astro Action qui valide les champs, filtre les robots par *honeypot*, puis transmet le message à l'API Brevo (délai max. 10 s).

### Plan du site

| Route | Rendu | Contenu |
| :--- | :--- | :--- |
| `/` | statique | Accueil |
| `/sorties` | statique | Hub : univers et comparatif des formats |
| `/sorties/[univers]` | statique | Sorties d'un univers (`randonnee`, `hiver`, `itinerance`) |
| `/sorties/[univers]/[slug]` | statique | Fiche détaillée d'une sortie |
| `/groupes` | statique | Offre pour les groupes |
| `/carnet`, `/carnet/[slug]` | statique | Récits et conseils |
| `/qui-je-suis` | statique | Présentation |
| `/contact` | **serveur** | Formulaire de contact |

---

## Structure du dépôt

```text
src/
├── actions/          # Astro Actions (logique serveur du formulaire)
├── assets/           # SVG décoratifs
├── components/       # Composants .astro réutilisables (cartes, en-tête, pied de page…)
├── content/
│   ├── carnet/       # Articles du carnet (.md)
│   └── sorties/      # Une sortie = un fichier .md
├── images/           # Images optimisées au build par <Image />
├── layouts/          # BaseLayout : <head>, thème, header/footer
├── lib/              # Logique pure, sans rendu
│   ├── email.ts      #   envoi via l'API Brevo
│   ├── formats.ts    #   formats, niveaux, formatage (prix, dates)
│   ├── navigation.ts #   liens du menu, source unique Header/Footer
│   ├── site.ts       #   réglages globaux (coordonnées)
│   ├── sorties.ts    #   accès aux données de la collection « sorties »
│   └── univers.ts    #   univers de sorties et thèmes visuels
├── pages/            # Routage par fichiers
├── styles/
│   └── global.css    # Design tokens (Tailwind @theme) et thèmes
└── content.config.ts # Schémas des collections
```

`lib/` ne dépend d'aucun composant : c'est là que se trouvent les règles du domaine, ce qui permet de les importer aussi bien depuis les schémas que depuis les pages.

---

## Choix de conception

### Un contenu typé, validé au build

Chaque sortie est contrôlée par un schéma Zod : types, bornes (`groupe.min ≤ groupe.max`, `prix.des ≤ prix.jusqua`, `departs.fin ≥ departs.debut`) et chemins d'images vérifiés. Une erreur de saisie devient une **erreur de build explicite**, pas un défaut visible en production.

### Une source unique de vérité

- Les listes de référence sont déclarées `as const`, et les types en sont dérivés (`(typeof UNIVERS)[number]`).
- Les tables associées sont typées `Record<Univers, …>` : si on ajoute un univers sans lui donner de libellé, de thème et d'icône, **TypeScript refuse de compiler**, comme avec un `switch` exhaustif.
- La navigation (`lib/navigation.ts`) alimente à la fois le Header et le Footer.
- Le hub `/sorties` calcule ses résumés (formats présents, prix minimum, thèmes) à partir du contenu publié : ajouter un fichier `.md` suffit à le mettre à jour.

### Séparer le thème de l'univers

Deux notions qu'on pourrait confondre sont gardées distinctes :

- le **thème** (`forest`, `snow`, `sunset`) est une ambiance visuelle, applicable à n'importe quelle page ;
- l'**univers** (`randonnee`, `hiver`, `itinerance`) est une catégorie de sorties qui apparaît dans les URL.

Chaque univers est associé à un thème, mais le thème `forest` sert aussi à la marque. Fusionner les deux notions aurait couplé l'apparence et le routage.

### Des couleurs conçues pour les contrastes

Les couleurs sont définies en **OKLCH**, un espace perceptuellement uniforme. Les trois palettes partagent les **mêmes valeurs de clarté (L)** à chaque cran ; seuls la teinte et la saturation changent. Les contrastes texte/fond vérifiés sur le thème principal (≥ 4,5:1, critère WCAG 1.4.3) restent donc valables pour les autres thèmes.

La palette par défaut de Tailwind est désactivée (`--color-*: initial`) : seuls les *tokens* sémantiques du projet (`primary`, `surface`, `text-muted`, `danger`…) existent.

### L'accessibilité dès le modèle de données

- Le texte alternatif des photos est **obligatoire dans le schéma** (WCAG 1.1.1) : une image sans `alt` fait échouer le build.
- Le focus utilise un anneau double contour foncé et liseré clair (technique WCAG [C40](https://www.w3.org/WAI/WCAG22/Techniques/css/C40)), visible sur fond clair comme sur fond coloré.
- Après l'envoi du formulaire, le `<title>` de la page change (« Message envoyé », « Erreur : … ») : c'est la première information annoncée par un lecteur d'écran au rechargement, une pratique recommandée par le [GOV.UK Design System](https://design-system.service.gov.uk/components/error-summary/).

### Robustesse du formulaire

- Validation côté serveur (longueurs, format d'e-mail) avec messages d'erreur en français, liés à chaque champ.
- Anti-spam par *honeypot*, sans CAPTCHA, qui serait un obstacle pour les utilisateurs (voir [W3C, *Inaccessibility of CAPTCHA*](https://www.w3.org/TR/turingtest/)).
- La clé d'API est déclarée dans le schéma `astro:env` en `secret` côté serveur : elle n'atteint jamais le navigateur.
- L'appel à Brevo est interrompu après 10 s ; le détail de l'erreur n'est journalisé que côté serveur.

### Détails de localisation

Prix, nombres et dates passent par `Intl` en `fr-FR` (espace insécable avant « € », séparateur des milliers). Le fuseau `Europe/Paris` est imposé pour que les dates de départ ne dépendent pas du fuseau de la machine de build.

---

## Démarrer en local

**Prérequis :** Node.js ≥ 24.22 (voir `.node-version`).

```sh
npm install
echo "BREVO_API_KEY=votre_cle" > .env
npm run dev            # http://localhost:4321
```

Variables d'environnement :

| Variable | Contexte | Rôle |
| :--- | :--- | :--- |
| `BREVO_API_KEY` | serveur, secret | Envoi des e-mails du formulaire de contact |

Commandes :

| Commande | Action |
| :--- | :--- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production dans `dist/` |
| `npm run preview` | Prévisualisation du build |
| `node ./dist/server/entry.mjs` | Lancement du serveur Node autonome après build |

---

## Ajouter du contenu

### Une sortie

Créer un fichier dans `src/content/sorties/`. Son nom devient la fin de l'URL : `semnoz.md` → `/sorties/<univers>/semnoz`.

```yaml
---
title: Le Semnoz
description: Résumé court, repris sur les cartes et en meta description.
univers: randonnee        # randonnee | hiver | itinerance
format: demi-journee      # demi-journee | journee | itinerance | sur-mesure
niveau: facile            # facile | modere | soutenu | adapte
groupe: { min: 2, max: 8 }
# prix: { des: 35 }       # absent = tarif commun, TARIFS dans src/lib/formats.ts
lieu: { massif: bauges }  # voir src/lib/massifs.ts
couverture:
  src: ../../images/sortie.jpg
  alt: Description de la photo (obligatoire)
brouillon: false
---

Texte libre de la fiche.
```

Le schéma complet, avec les champs optionnels (programme, départs, galerie, inclus…), est documenté dans [`src/content.config.ts`](src/content.config.ts).

### Un article du carnet

Créer un fichier dans `src/content/carnet/` avec `title`, `description`, `pubDate` et, si besoin, `tags`.

---

## Evaluation du systeme

### Echelle UX

Dans le cadre de ce projet, j'ai souhaité évaluer les impressions des utilisateurs sur le site web, de manière itérative tout au long de la vie du projet.
Lors de la mise en ligne de la première version, j'ai mis en place un questionnaire bien connu dans le domaine de l'évaluation de l'expérience utilisateur : le questionnaire **AttrakDiff**[1].

Ce questionnaire s'appuie sur la traduction française validée par *Carine Lallemand* et *Guillaume Gronier*[2][3].

[1]: Hassenzahl, M., Burmester, M. & Koller, F. (2003). AttrakDiff: Ein Fragebogen zur Messung wahrgenommener hedonischer und pragmatischer Qualität. In J. Ziegler & G. Szwillus (Eds.), *Mensch & Computer 2003. Interaktion in Bewegung* (pp. 187–196). B. G. Teubner. [ResearchGate](https://www.researchgate.net/publication/200085886_AttrakDiff_Ein_Fragebogen_zur_Messung_wahrgenommener_hedonischer_und_pragmatischer_Qualitat)

[2]: Lallemand, C., Koenig, V., Gronier, G. & Martin, R. (2015). Création et validation d'une version française du questionnaire AttrakDiff pour l'évaluation de l'expérience utilisateur des systèmes interactifs. *Revue européenne de psychologie appliquée*, 65(5), 239–252. <https://doi.org/10.1016/j.erap.2015.08.002>

[3]: Lallemand, C., Gronier, G. & Dugué, M. (2018). *Méthodes de design UX* (2ᵉ éd.). Eyrolles.

L'analyse des résultats est réalisée directement avec des scripts Python qu'on retrouve dans [/data_analysis](/data_analysis). Le script `analyse.py` lance les autres scripts et range les résultats et les graphiques dans des dossiers nommés `ddmmaaaa_nX`, où `nX` correspond à la taille de l'échantillon.

Toutes les données sont anonymisées.

### Présentation des résultats

Le questionnaire, aujourd'hui, est utilisé en tant qu'évaluation unique. C'est à dire qu'on évalue le système sans comparaison avec un autre ou sans comparaison avant/après le même système. On peut imaginer ce type d'évaluation dans un second temps.

Les personnes évaluées n'ont pas reçu de scénario préferentielle d'utilisation du système, ce qui rend les résultats parfois hétérogènes et libres d'interprétation.

Le questionnaire **Attrakdiff** comprend 28 items répartis en 4 échelles différentes :

- L'échelle de **Qualité Pragmatique** (QP): Décrit l'utilisabilité du produit et indique le niveau de facilité perçue des utilisateurs à atteindre leurs buts.
- L'échelle de **Qualité Hédonique - Stimulation** (QH-S): Indique dans quelle mesure le produit soutient le besoin de stimulation en proposant des contenus, fonctionnalités, styles
d'interaction nouveaux, intéressants et stimulants.
- L'échelle de **Qualité Hédonique - Identité** (QH-I): Indique dans quelle mesure le produit soutient une fonction sociale et communique une certaine identité de l'utilisateur.
- L'échelle d'**Attractivité globale** (ATT): Décrit la valeur globale perçue du produit basée sur la perception des qualités pragmatiques et hédoniques.

Les 28 items du questionnaire se présentent sous la forme de différenciateurs sémantiques (paires de mots contrastés) en échelle de Likert à 7 points. L'ordre de passation des items est standardisé. Les 28 items ont été séparés en 3 blocs de 9 ou 10 items afin d'augmenter la lisibilité du questionnaire.

Au début du questionnaire, les utilisateurs ont cette consigne:
> Dans le cadre d'un projet, je souhaiterais évaluer vos impressions sur le site web <www.orosens.fr>. Ce questionnaire se présente sous forme de paires de mots pour vous assister dans l'évaluation du système. Chaque paire représente des contrastes. Les échelons entre les deux extrémités vous permettent de décrire l'intensité de la qualité choisie.
>Ne pensez pas aux paires de mots et essayez simplement de donner une réponse spontanée. Vous pourrez avoir l'impression que certains termes ne décrivent pas correctement le système. Dans ce cas, assurez-vous de donner tout de même une réponse. Gardez à l'esprit qu'il n'y a pas de bonne ou de mauvaise réponse. Seule votre opinion compte !
>Toutes les informations sont anonymes. Les questions sont uniquement à des fin statistiques et ne servent pas à vous retracer. Vous êtes libres de vous exprimez comme vous le voulez, en positif comme en négatif.

Pour présenter les résultats Lallemand propose plusieurs diagrammes possible.

#### Le diagramme des valeurs moyennes

Il représente les valeurs moyennes des différentes sous-échelles de l'AttrakDiff présentées plus tôt. Les valeurs proches de la moyenne (zone neutre, entre -1 et +1) sont standards : elles ne sont pas négatives et signifient que le produit remplit son objectif sans avoir d'impact négatif. Toutefois, des améliorations sont possibles sur ces aspects pour créer une UX ou une attractivité très positive.

Les valeurs en dehors de cette zone neutre (représentée ici par une zone neutre positive et une zone neutre négative) sont à considérer comme des points positifs ou négatifs du système.

![Diagramme des valeurs moyennes](data_analysis/resultats/24112026_n18/attrakdiff_valeurs_moyennes_n18_24112026.png)

Chaque point du graphique représente la valeur moyenne des réponses des utilisateurs pour une sous-échelle. Les barres d'erreur couvrent l'intervalle de confiance à 95 % (IC 95 %), calculé d'après la [loi de Student](https://fr.wikipedia.org/wiki/Loi_de_Student). Cette loi est utilisée car l'échantillon est encore petit : elle tient compte du fait que l'écart-type est lui-même estimé de façon imprécise, ce que la loi normale ne fait pas. Si le nombre de participants augmente, la loi de Student et la loi normale donneront des résultats quasiment identiques.

L'écart-type (ET) est indiqué sous chaque sous-échelle. Il mesure à quel point les participants sont d'accord entre eux, et ne doit pas être confondu avec la barre d'erreur, qui mesure la précision de la moyenne.

| Sous-échelle | Moyenne | IC 95 % | ET |
|---|---|---|---|
| QP | 1,77 | ± 0,33 | 0,66 |
| QH-I | 1,99 | ± 0,31 | 0,62 |
| QH-S | 1,06 | ± 0,35 | 0,71 |
| ATT | 2,49 | ± 0,29 | 0,58 |

Avec 18 participants, trois sous-échelles (QP, QH-I, ATT) sont nettement au-dessus de la zone neutre, IC compris. La stimulation (QH-S) est la plus faible : sa moyenne est juste au-dessus de +1, mais son intervalle de confiance descend dans la zone neutre positive. C'est aussi la sous-échelle où les participants sont le moins d'accord entre eux.

Avec cet effectif, les résultats doivent être lus comme des tendances.

Pour résumer :
la barre d'erreur mesure la précision de la moyenne ; elle dépend du désaccord entre les gens (l'écart-type), et elle diminue avec la racine du nombre de participants. Plus il y a de participants, plus la barre d'incertitude diminue et plus la moyenne s'affine.

#### Diagramme des paires de mots

Il présente les valeurs moyennes pour chaque paire de mots.

Les items sont regroupés par sous-échelles et placés autour d'un continuum avec au centre la valeur neutre 0, ce qui permet de distinguer très rapidement quels aspects sont perçus comme négatifs et quels aspects sont perçus comme positifs.

![Diagramme des paires de mots](data_analysis/resultats/24112026_n18/attrakdiff_paires_de_mots_n18_24112026.png)

Les valeurs extrêmes (entre -2 et -3 ou à l'inverse entre +2 et +3) sont particulièrement intéressantes. Elles montrent quelles dimensions sont critiques ou au contraire particulièrement positives, et appellent à des actions d'amélioration sur ces aspects.

On aperçoit sur notre diagramme qu'aucune paire n'a une moyenne négative. La paire la plus basse, « prudent/audacieux », est à 0,11 (elle était à -0,14 avec 14 participants) : elle reste neutre, avec 5 notes négatives et 6 notes à 0 sur 18.

16 paires de mots sur 28 sont dans la zone extrême positive, avec une belle courbe pour la sous-échelle « Attractivité globale ».

**Échelle d'attractivité globale** : elle jouit d'une solide moyenne (toutes les paires entre 2,33 et 2,67) avec des écarts-types faibles (0,5 à 1,0), ce qui signifie que les participants sont plus d'accord entre eux que sur n'importe quelle autre sous-échelle.

À noter tout de même que cette échelle est la plus sensible au biais de désirabilité sociale, puisque la plupart des répondants actuels me connaissent (15 sur 18). Cependant, l'échelle a pour but de refléter une impression d'ensemble plutôt qu'une qualité précise et, pour le cas de mon système, je suis satisfait du résultat obtenu.

**Échelle de qualité pragmatique** : elle est plutôt solide (« Pratique », « Clair » et « Maîtrisable » à 2,28), sauf deux paires, « imprévisible/prévisible » et « technique/humain ». Pour la paire « imprévisible/prévisible » (0,78), 11 personnes sur 18 ont répondu exactement 0, ce qui pourrait traduire une difficulté à appliquer ce mot à ce système : les participants ne savent pas quoi répondre. Pour le cas de mon système, cela ne me surprend pas et ne me choque pas non plus.

La paire « technique/humain » (0,94) est la plus partagée de l'échelle, avec un écart-type de **1,43** contre 0,9 à 1,4 pour les autres. Là aussi, cela peut s'expliquer par la différence sémantique des mots utilisés. Pour certains, « Technique » peut être pris positivement (sérieux, compétent...), surtout pour un site d'accompagnateur, ce qui brouille l'interprétation de cette paire. Le participant qui a répondu « Technique » au maximum a d'ailleurs donné des notes très positives partout ailleurs. Il y a donc fort à penser qu'il s'agit, pour ce participant, d'une appréciation positive.

**Échelle de qualité hédonique identité** : elle possède un point fort, l'image professionnelle. « Professionnel » (2,50) et « De bon goût » (2,61) sont parmi les moyennes les plus hautes de tout le questionnaire, avec un **fort consensus** (écarts-types de 0,71 et 0,61, aucune note sous zéro). Pour un site d'accompagnateur, c'est une vraie réussite, car la crédibilité fait réserver et inspire confiance.

Les paires « sociales » sont plus basses et plus dispersées : « Me sociabilise » (1,50), « Me rapproche des autres » (1,17, avec un écart-type de 1,95, le plus fort désaccord du questionnaire) et « M'intègre » (1,94), avec beaucoup de réponses à 0. Comme pour la paire « imprévisible/prévisible », on peut faire l'hypothèse que ces mots s'appliquent mal à un site consulté seul.

**Échelle de qualité hédonique stimulation** : elle possède un profil en deux temps. Un profil **haut** avec des mots comme « Créatif » (2,17) et « Captivant » (2,11), et un profil **bas** avec des mots comme « Original » (0,83), « Novateur » (0,67), « Nouveau » (0,83), « Challenging » (0,72) et « Audacieux » (0,11).

On peut faire une lecture de ce résultat comme suit : le site est perçu comme intéressant mais classique dans sa forme. Ce n'est pas forcément un défaut : un site qui suit les conventions du web est plus facile à utiliser, parce que les visiteurs passent la plupart de leur temps sur d'autres sites et attendent qu'il fonctionne de la même façon. Cela fait partie des 10 **heuristiques de Nielsen** (n° 4, *« Consistency and standards »*).

**Ce qu'il faut retenir (TL;DR)**
Le profil des paires de mots (n = 18) ne présente aucune paire négative. L'attractivité (ATT) et l'image professionnelle (« Professionnel », « De bon goût ») obtiennent les scores les plus élevés et les plus consensuels. En qualité pragmatique, le site est jugé pratique, clair et maîtrisable. L'échelle de stimulation (QH-S) présente un profil contrasté : le contenu est perçu comme créatif et captivant, mais la forme comme peu originale, peu novatrice et plutôt prudente. Plusieurs paires (« Prévisible », paires de socialisation, « Challenging ») recueillent de nombreuses réponses neutres, ce qui suggère qu'elles s'appliquent difficilement à un site vitrine. Compte tenu de l'effectif et du fait que la majorité des répondants connaissent l'auteur, ces résultats sont à considérer comme des tendances.

#### Portfolio des résultats

Dans cette représentation des résultats, les valeurs moyennes obtenues aux échelles hédoniques sont représentées sur l'axe vertical (avec en bas la valeur la plus basse, soit -3) et la valeur moyenne à l'échelle pragmatique est représentée sur l'axe horizontal (à gauche la valeur la plus basse).

![portfolio des résultats](data_analysis/resultats/24112026_n18/attrakdiff_portfolio_n18_24112026.png)

:arrow_right: Qualité pragmatique (QP) « est-ce que le site m'aide à faire ce que je veux, facilement ? »
:arrow_up: Qualité hédonique (QH) « est-ce qu'il est agréable, stimulant, valorisant ? »

Le diagramme se compose de 9 cases, avec des frontières à -1 et +1. La case visée est « désiré », en haut à droite : elle correspond à un produit à la fois utile et plaisant.

Le point bleu représente la moyenne du groupe.

Le rectangle représente l'incertitude sur cette moyenne.

Les points gris représentent chaque participant.

Le portfolio (n = 18) place le site dans la zone « désiré » (QP = 1,77 ; QH = 1,53). Le rectangle de confiance à 95 % (QP de 1,44 à 2,10 ; QH de 1,24 à 1,81) est entièrement contenu dans cette zone, ce qui permet de considérer ce classement comme fiable. Il s'est stabilisé à mesure que l'échantillon augmentait :

| Date | n | QP | QH | Bas du rectangle (QH) |
|---|---|---|---|---|
| 15/11/2026 | 9 | 1,68 | 1,47 | 0,97 |
| 17/11/2026 | 12 | 1,74 | 1,49 | 1,11 |
| 18/11/2026 | 14 | 1,72 | 1,48 | 1,13 |
| 24/11/2026 | 18 | 1,77 | 1,53 | 1,24 |

Les moyennes ne bougent presque plus : ce sont les nouveaux participants qui réduisent l'incertitude.

Individuellement, 14 participants sur 18 se situent dans la zone « désiré ». Les deux participants ayant la qualité pragmatique la plus faible sont aussi ceux qui ont signalé dans les questions ouvertes des difficultés concrètes (filtres peu utiles, prix non visible, densité du contenu). Le score hédonique (QH) masque toutefois un écart entre une identité élevée (QH-I = 1,99) et une stimulation plus modeste (QH-S = 1,06), visible sur le diagramme des valeurs moyennes.

*Compte tenu de l'effectif et du fait que la majorité des répondants connaissent l'auteur (15 sur 18), ces résultats peuvent être influencés par un biais de désirabilité sociale [Dell et al., 2012](https://dl.acm.org/doi/10.1145/2207676.2208589) et sont à considérer comme des tendances.*

### Questionnaire complémentaire

Après l'AttrakDiff, le questionnaire comporte une série de questions qui servent à décrire les participants, à vérifier ce qu'ils ont compris du métier d'accompagnateur et à recueillir leurs remarques libres. Ces réponses sont analysées par `questionnaireReader.py` (questions fermées et quiz) et `qualitativeReader.py` (questions ouvertes).

#### Profil des participants

![Description de l'échantillon](data_analysis/resultats/24112026_n18/questionnaire_echantillon_n18_24112026.png)

![Pratiques déclarées](data_analysis/resultats/24112026_n18/questionnaire_pratiques_n18_24112026.png)

Les 18 participants ont surtout consulté le site sur smartphone (11), puis sur ordinateur (6) et sur tablette (1), principalement avec Chrome (12). L'âge est bimodal : 11 participants ont entre 18 et 35 ans, 6 ont plus de 45 ans.

Côté pratique de la montagne, l'échantillon ressemble à ma cible : des pratiquants occasionnels et peu autonomes.

- 8 participants sur 18 ont fait 0 à 2 sorties en montagne ces 12 derniers mois ;
- ils partent surtout à la demi-journée (83 %) ou à la journée (78 %), sur sentiers balisés (72 %), et plus de la moitié ne partent jamais seuls (56 %) ;
- peu déclarent des compétences d'autonomie : 28 % savent s'orienter, 17 % savent identifier les risques ;
- 14 participants sur 18 n'ont jamais fait appel à un professionnel de la montagne.

Tous les participants (18 sur 18) déclarent qu'ils sauraient réserver une sortie à l'avenir. Pour une sortie accompagnée dans les 12 prochains mois, 5 répondent « oui », 7 « peut-être » et 6 « non ».

La principale limite de l'échantillon est sa composition : 15 participants sur 18 connaissent personnellement l'auteur du site.

#### Connaissance du métier d'accompagnateur

Une question demande aux participants de cocher, parmi 9 activités, celles qu'un accompagnateur en moyenne montagne diplômé peut encadrer. Sept sont encadrables (randonnée estivale, raquettes, randonnée dans la neige sans raquettes, course d'orientation, itinérance en milieu isolé, trail, observation ornithologique) et deux ne le sont pas (course d'alpinisme, randonnée glaciaire). Une bonne réponse consiste à cocher une activité encadrable ou à laisser vide une activité non encadrable.

![Quiz AMM](data_analysis/resultats/24112026_n18/questionnaire_quiz_amm_n18_24112026.png)

Le score moyen est de **67 %** (de 33 % à 100 % selon les participants). Presque toutes les erreurs sont des **oublis** : une seule personne a coché une activité non encadrable. Les limites du métier sont donc bien comprises (alpinisme : 100 % de bonnes réponses ; randonnée glaciaire : 94 %), mais pas son étendue : la course d'orientation (22 %), le trail (33 %) et la randonnée dans la neige sans raquettes (50 %) sont rarement associés à l'accompagnateur.

Pour le site, c'est une piste concrète : la page qui présente le métier transmet bien ce qu'un accompagnateur ne fait pas, mais devrait mettre davantage en avant les activités moins connues.

![Connaissance perçue et réelle](data_analysis/resultats/24112026_n18/questionnaire_connaissance_amm_n18_24112026.png)

La connaissance déclarée (« Je sais ce qu'un accompagnateur peut me proposer », de 1 à 5, moyenne 3,4) va dans le même sens que le score au quiz, sans lien statistiquement établi (corrélation de Spearman ρ = 0,42 ; p = 0,08).

*Limite de la mesure : avec des cases à cocher, une case vide peut signifier « non » ou « je ne sais pas ». Les oublis surestiment donc peut-être la méconnaissance. Un format oui / non / je ne sais pas lèverait cette ambiguïté.*

#### Réponses ouvertes

Les deux questions ouvertes (« Que retenez-vous du site ? » et « Quelles questions vous restent-il avant de réserver une sortie ? ») ont fait l'objet d'une analyse thématique[4] : chaque réponse reçoit un ou plusieurs codes issus de son contenu, puis les codes sont regroupés en thèmes. Le codage est réalisé à la main et documenté dans `qualitativeReader.py`.

[4]: Braun, V. & Clarke, V. (2006). Using thematic analysis in psychology. *Qualitative Research in Psychology*, 3(2), 77–101. <https://doi.org/10.1191/1478088706qp063oa>

![Analyse thématique](data_analysis/resultats/24112026_n18/questionnaire_analyse_thematique_n18_24112026.png)

**Ce que les participants retiennent.** L'interface est le thème le plus cité (13 participants sur 18) : l'esthétique (8), la fluidité (7), la clarté (4) et les photos (3). Viennent ensuite l'offre de sorties (9), surtout pour sa diversité (5), et la présentation de l'accompagnateur (8), en particulier mon parcours (6). Ces remarques rejoignent les scores élevés en attractivité (ATT) et en qualité pragmatique (QP). Les critiques sont rares et ponctuelles : trop de contenu, filtres peu utiles, images moins bien rendues sur ordinateur, absence de sorties en bivouac.

**Les questions qui restent.** 5 participants n'ont aucune question. Les autres portent surtout sur la **préparation** (5 participants : quoi apporter, déroulé et programme de la journée, taille du groupe) et les **conditions** (4 : prix visible seulement dans le formulaire, annulation, chien, dates). Viennent ensuite la **confiance** (3 : avis d'anciens participants, gestion de l'environnement) et le **contenu** (2 : nom des sorties, localisation sur une carte IGN).

Ces manques relèvent de l'information à ajouter, pas de défauts de conception. Une rubrique « Infos pratiques » sur chaque fiche de sortie (matériel, rendez-vous, programme, taille du groupe, prix, conditions d'annulation) répondrait à la plupart d'entre eux.

#### Lien entre l'évaluation UX et l'intention de réserver

En croisant les deux parties du questionnaire, les participants qui envisagent une sortie accompagnée dans l'année obtiennent les scores les plus élevés :

| Intention de sortie | n | QP | QH | ATT |
|---|---|---|---|---|
| Oui | 5 | 2,11 | 2,11 | 2,86 |
| Peut-être | 7 | 1,67 | 1,28 | 2,37 |
| Non | 6 | 1,60 | 1,33 | 2,33 |

Ce résultat est **exploratoire** : il repose sur de très petits groupes, il ne résiste pas à une correction pour comparaisons multiples (trois échelles testées), et une corrélation ne dit pas dans quel sens va le lien. On ne peut donc pas conclure que le site donne envie de réserver ; c'est une hypothèse à vérifier avec un échantillon plus large et plus extérieur à mon entourage.

---

## Auteur

**Clément Allavena** — ingénieur logiciel spécialisé IHM (master IHM, ENAC) et accompagnateur en moyenne montagne stagiaire.

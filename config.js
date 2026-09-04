/* =============================================================
   PORTAIL MARKETING — Configuration
   -------------------------------------------------------------
   Seul fichier à modifier pour faire vivre le portail au quotidien :
   ajouter une application, changer l'annonce, changer l'ambiance.
   Aucune connaissance technique requise, respectez juste la
   ponctuation (virgules, guillemets, accolades).
   ============================================================= */

window.PORTAL_CONFIG = {

  /* --- Identité ------------------------------------------------ */
  brand: {
    eyebrow: 'Portail Marketing',
    title: 'Bienvenue',
    subtitle: 'Boite à outils marketing François Lurton',
    footer: 'Portail interne · François Lurton SA',
  },

  /* --- Ambiance ------------------------------------------------
     Valeurs possibles : 'frais' | 'ambre' | 'neutre' | 'blanc-chaud'
     -------------------------------------------------------------- */
  theme: 'frais',

  /* --- Annonce interne -----------------------------------------
     Passez `show` à false pour masquer complètement le bandeau.
     -------------------------------------------------------------- */
  announcement: {
    show: true,
    label: 'Annonce interne :',
    text: 'Bienvenue sur le nouveau portail. Retrouvez ici toutes les applications marketing du domaine.',
  },

  /* --- Applications --------------------------------------------
     Pour ajouter une application, dupliquez un bloc { ... } et
     adaptez les valeurs. `initials` = 2 lettres affichées sur la
     pastille. `color` = dégradé de la pastille (début, fin).
     -------------------------------------------------------------- */
  apps: [
    {
      id: 'bible',
      name: 'Bible DFL',
      initials: 'BD',
      color: ['oklch(0.68 0.13 250)', 'oklch(0.55 0.16 258)'],
      url: 'https://domaines-francois-lurton.github.io/bible_DFL/',
      desc: 'Référentiel de marque et argumentaire produits Domaines François Lurton.',
    },
    {
      id: 'wine-awards',
      name: 'Wine Awards Tracker',
      initials: 'WA',
      color: ['oklch(0.72 0.13 165)', 'oklch(0.58 0.14 165)'],
      url: 'https://domaines-francois-lurton.github.io/wine_awards_tracker/',
      desc: 'Suivi des médailles et distinctions obtenues par les vins du domaine.',
    },
    {
      id: 'signature',
      name: 'Signature Email App',
      initials: 'SE',
      color: ['oklch(0.72 0.12 45)', 'oklch(0.6 0.15 40)'],
      url: 'https://domaines-francois-lurton.github.io/signature_email_app/',
      desc: 'Générateur de signatures email harmonisées pour toute l’équipe.',
    },
    {
      id: 'press',
      name: 'Press Tracker',
      initials: 'PT',
      color: ['oklch(0.7 0.13 320)', 'oklch(0.56 0.16 320)'],
      url: 'https://domaines-francois-lurton.github.io/press-tracker/',
      desc: 'Suivi des retombées presse et mentions médiatiques du domaine.',
    },
  ],
};

import type { Dictionary } from "./types";

export const fr = {
  skip: "Aller au contenu",
  brandAriaLabel: "Gafieira Brussels — accueil",
  navAriaLabel: "Navigation principale",
  menuAriaLabel: "Menu",
  localeToggle: {
    label: "EN",
    // WCAG 2.5.3 Label in Name (the axe gate wired in #26): the accessible
    // name must contain the visible label as a word, so voice-control users
    // can say "EN" to target the link. Parentheticals would be stripped by
    // axe's tokenizer, hence the dash form.
    ariaLabel: "EN — English version",
  },
  nav: {
    danse: "La danse",
    professeur: "Le professeur",
    lieux: "Les lieux",
    dates: "Dates",
    contact: "Contact",
  },
  optout: {
    text: "Vous préférez simplement des informations sur les cours ?",
    link: "Informations sur les cours",
  },
  themeOptout: {
    button: "Masquer les décorations",
  },
  hero: {
    title: "Samba de Gafieira à Bruxelles",
    sub: "la danse de couple brésilienne, élégante et joyeuse.",
    imageAlt: "Plusieurs couples dansant la Samba de Gafieira à Bruxelles",
  },
  danse: {
    eyebrow: "La danse",
    title: "Qu'est-ce que la Samba de Gafieira ?",
    intro:
      "La Samba de Gafieira est une danse de couple brésilienne née au début du XXe siècle à Rio de Janeiro, dans les gafieiras — les salles de danse populaires de la ville.",
    points: [
      "Une danse élégante et joyeuse : tours gracieux, jeux de jambes et une connexion complice entre les partenaires.",
      "Souvent comparée au tango argentin pour sa beauté et ses extensions de jambe, elle est plus légère et pleine de malice.",
      "Elle se danse sur les rythmes de la samba, du samba-rock, du chorinho, de la bossa nova et de la MPB.",
    ],
    imageAlts: [
      "Couple dansant la Samba de Gafieira à Bruxelles",
      "Couple en passe de Samba de Gafieira",
    ],
    videoPlay: "Lire la vidéo",
  },
  prof: {
    title: "Le professeur",
    name: "Ismaël",
    bio: "Salut 👋, moi c'est Ismaël. Non, je ne suis pas brésilien 🤭 — je suis originaire de Côte d'Ivoire 🇨🇮. Grâce à ma cousine 🤗, j'ai découvert la Samba de Gafieira en 2010. J'ai progressé de niveaux tout en restant présent dans les niveaux de base comme assistant. J'ai commencé à donner cours en 2015 quand mon professeur a cessé d'enseigner et m'a demandé de reprendre le flambeau pour que la gafieira reste vivante à Bruxelles. Envie d'en savoir plus ? Venez danser avec nous.",
    imageAlt: "Ismaël en pleine démonstration de Samba de Gafieira",
  },
  lieux: {
    title: "Les lieux de cours",
    mapsLabel: "Ouvrir dans Google Maps",
    venues: {
      maalbeek: {
        days: "Les lundis et jeudis, deux fois par mois",
        address: "Rue Général Leman 118, 1040 Etterbeek",
      },
      sister: {
        days: "Tous les vendredis",
        address: "Rue Chair et Pain 3, 1000 Bruxelles",
      },
    },
  },
  dates: {
    title: "Dates des cours",
    download: "Ajouter au calendrier",
    lead: "Voici toutes les dates de la saison, de septembre à juin.",
    switch: {
      maalbeek: "GC de Maalbeek",
      sister: "The Sister Brussels Café",
    },
    note: {
      maalbeek: null,
      sister: "Les dates de janvier à juin seront annoncées prochainement.",
    },
    discoveryNote: {
      maalbeek:
        "4 et 7 janvier : initiation découverte gratuite, ouverte à toutes et tous, sans inscription.",
      sister: null,
    },
    legend: {
      cours: "Cours",
      coursavance: "Cours avancé + pratique",
      pratique: "Pratique",
      debutant: "Cours débutant",
      intermediaire: "Cours intermédiaire",
      decouverte: "Initiation découverte + pratique",
    },
    months: [
      "janvier",
      "février",
      "mars",
      "avril",
      "mai",
      "juin",
      "juillet",
      "août",
      "septembre",
      "octobre",
      "novembre",
      "décembre",
    ],
    weekdays: ["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."],
  },
  contact: {
    title: "Rejoignez la communauté",
  },
  footer: {
    tagline: "Gafieira Brussels — Samba de Gafieira à Bruxelles",
  },
  seasonal: {
    "cta.header": {
      summer: "Initiation découverte gratuite",
      january2027: "Initiation découverte gratuite",
      regular: "Contactez-nous",
    },
    "hero.subhead": {
      summer:
        "Cet été, découvrez la Samba de Gafieira lors d'une initiation découverte gratuite. Aucune expérience requise — venez seul·e ou à deux.",
      january2027:
        "Les 4 et 7 janvier, découvrez la Samba de Gafieira lors d'une initiation découverte gratuite au GC de Maalbeek. Sans expérience ni inscription — venez seul·e ou à deux.",
      regular:
        "Envie de découvrir la Samba de Gafieira ? Contactez-nous pour plus d'informations sur les cours.",
    },
    "cta.hero": {
      summer: "Venez essayer gratuitement",
      january2027: "Venez essayer gratuitement",
      regular: "Contactez-nous",
    },
    "lieux.note": {
      summer:
        "L'initiation découverte gratuite a lieu cet été. Écrivez-nous pour connaître les prochaines dates.",
      january2027:
        "Initiation découverte gratuite les 4 et 7 janvier, de 19h30 à 21h30 au GC de Maalbeek.",
      regular:
        "Les cours se donnent toute l'année. Écrivez-nous pour connaître les prochaines dates.",
    },
    "contact.intro": {
      summer:
        "Une question sur l'initiation découverte ? Écrivez-nous sur WhatsApp ou par e-mail.",
      january2027:
        "Une question sur l'initiation découverte ? Écrivez-nous sur WhatsApp ou par e-mail.",
      regular:
        "Une question sur les cours ? Écrivez-nous sur WhatsApp ou par e-mail.",
    },
  },
  meta: {
    title: "Samba de Gafieira à Bruxelles | Gafieira Brussels",
    description:
      "Cours de Samba de Gafieira à Bruxelles avec Gafieira Brussels — la danse de couple brésilienne, élégante et joyeuse. Infos sur WhatsApp.",
    courseName: "Cours de Samba de Gafieira à Bruxelles",
    courseDescription:
      "Cours de Samba de Gafieira à Bruxelles — niveaux débutant, intermédiaire et avancé, avec pratique.",
    areaServedName: "Bruxelles",
    discoveryEventName: "Initiation découverte gratuite — Samba de Gafieira",
    discoveryEventDescription:
      "Découvrez la Samba de Gafieira lors d'une initiation découverte gratuite au GC de Maalbeek. Sans expérience ni inscription — venez seul·e ou à deux.",
  },
} satisfies Dictionary;

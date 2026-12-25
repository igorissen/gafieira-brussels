import type { Dictionary } from "./types";

export const en = {
  skip: "Skip to content",
  brandAriaLabel: "Gafieira Brussels — home",
  navAriaLabel: "Main navigation",
  menuAriaLabel: "Menu",
  localeToggle: {
    label: "FR",
    // WCAG 2.5.3 Label in Name (the axe gate wired in #26): the accessible
    // name must contain the visible label as a word, so voice-control users
    // can say "FR" to target the link. Parentheticals would be stripped by
    // axe's tokenizer, hence the dash form.
    ariaLabel: "FR — Version française",
  },
  nav: {
    danse: "The dance",
    professeur: "The teacher",
    lieux: "Venues",
    dates: "Dates",
    contact: "Contact",
  },
  optout: {
    text: "Just want info about the classes?",
    link: "Class information",
  },
  themeOptout: {
    button: "Hide decorations",
  },
  hero: {
    title: "Samba de Gafieira in Brussels",
    sub: "the elegant, joyful Brazilian partner dance.",
    imageAlt: "Couples dancing Samba de Gafieira in Brussels",
  },
  danse: {
    eyebrow: "The dance",
    title: "What is Samba de Gafieira?",
    intro:
      "Samba de Gafieira is a Brazilian partner dance born in the early 20th century in Rio de Janeiro, in the gafieiras — the city's popular dance halls.",
    points: [
      "An elegant, joyful dance: graceful spins, fancy footwork, and a playful connection between partners.",
      "Often compared to Argentine tango for its beauty and leg extensions — but lighter, and full of playful mischief.",
      "It is danced to samba, samba-rock, chorinho, bossa nova, and MPB (Brazilian popular music).",
    ],
    imageAlts: [
      "Couple dancing Samba de Gafieira in Brussels",
      "Couple in a Samba de Gafieira move",
    ],
    videoPlay: "Play video",
  },
  prof: {
    title: "The teacher",
    name: "Ismaël",
    bio: "Hi 👋, I'm Ismaël. No, I'm not Brazilian 🤭 — I'm originally from Ivory Coast 🇨🇮. Thanks to my cousin 🤗, I discovered Samba de Gafieira in 2010. I progressed through the levels while staying involved in the beginner levels as an assistant. I started teaching in 2015, when my teacher stopped teaching and asked me to pick up the torch to keep gafieira alive in Brussels. Want to know more? Come dance with us.",
    imageAlt: "Ismaël performing Samba de Gafieira",
  },
  lieux: {
    title: "Where we dance",
    mapsLabel: "Open in Google Maps",
    venues: {
      maalbeek: {
        days: "Mondays and Thursdays, twice a month",
        address: "Rue Général Leman 118, 1040 Etterbeek",
      },
      sister: {
        days: "Every Friday",
        address: "Rue Chair et Pain 3, 1000 Brussels",
      },
    },
  },
  dates: {
    title: "Class dates",
    download: "Add to calendar",
    lead: "Here are all the season's dates, from September to June.",
    switch: {
      maalbeek: "GC de Maalbeek",
      sister: "The Sister Brussels Café",
    },
    note: {
      maalbeek: null,
      sister: "January to June dates will be announced soon.",
    },
    discoveryNote: {
      maalbeek:
        "4 and 7 January: free discovery initiation, open to everyone, no registration needed.",
      sister: null,
    },
    legend: {
      cours: "Class",
      coursavance: "Advanced class + practice",
      pratique: "Practice",
      debutant: "Beginner class",
      intermediaire: "Intermediate class",
      decouverte: "Discovery initiation + practice",
    },
    months: [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ],
    weekdays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  },
  contact: {
    title: "Join our community",
  },
  footer: {
    tagline: "Gafieira Brussels — Samba de Gafieira in Brussels",
  },
  seasonal: {
    "cta.header": {
      summer: "Free discovery initiation",
      january2027: "Free discovery initiation",
      regular: "Contact us",
    },
    "hero.subhead": {
      summer:
        "This summer, discover Samba de Gafieira with a free discovery initiation. No experience needed — come alone or with a partner.",
      january2027:
        "On 4 and 7 January, discover Samba de Gafieira with a free discovery initiation at GC de Maalbeek. No experience or registration needed — come alone or with a partner.",
      regular:
        "Want to discover Samba de Gafieira? Contact us for more information about the classes.",
    },
    "cta.hero": {
      summer: "Come try it for free",
      january2027: "Come try it for free",
      regular: "Contact us",
    },
    "lieux.note": {
      summer:
        "The free discovery initiation takes place this summer. Write to us for the next dates.",
      january2027:
        "Free discovery initiation on 4 and 7 January, 19:30–21:30 at GC de Maalbeek.",
      regular: "Classes run all year round. Write to us for the next dates.",
    },
    "contact.intro": {
      summer:
        "Questions about the discovery initiation? Reach us on WhatsApp or by email.",
      january2027:
        "Questions about the discovery initiation? Reach us on WhatsApp or by email.",
      regular: "Questions about the classes? Reach us on WhatsApp or by email.",
    },
  },
  meta: {
    title: "Samba de Gafieira in Brussels | Gafieira Brussels",
    description:
      "Samba de Gafieira classes in Brussels with Gafieira Brussels — the elegant, joyful Brazilian partner dance. Get in touch on WhatsApp.",
    courseName: "Samba de Gafieira classes in Brussels",
    courseDescription:
      "Samba de Gafieira classes in Brussels — beginner, intermediate and advanced levels, with practice.",
    areaServedName: "Brussels",
    discoveryEventName: "Free discovery initiation — Samba de Gafieira",
    discoveryEventDescription:
      "Discover Samba de Gafieira with a free discovery initiation at GC de Maalbeek. No experience or registration needed — come alone or with a partner.",
  },
} satisfies Dictionary;

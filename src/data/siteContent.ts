export const siteContent = {
  metadata: {
    title: "Rotation — connecting local music scenes",
    description:
      "Every Rotation begins in your own city. Invite a guest. Share your scene. Discover another.",
    nightTitle: "Rotation Night View — connecting local music scenes",
  },
  brand: {
    name: "Rotation",
    domain: "Rotation.city",
    logoAlt: "Rotation logo: a stack of vinyl records with a passport and ticket",
  },
  navigation: {
    create: "Create",
    explore: "Explore",
    profile: "My profile",
    invitations: "Invitations",
    signOut: "Sign out",
    signIn: "Sign in",
  },
  createMenu: [
    { label: "create a Rotation", to: "/create" },
    { label: "my profile", to: "/bio" },
    { label: "my availability", to: "/availability" },
  ],
  exploreMenu: [
    { label: "profiles", to: "/explore/djs" },
    { label: "rotation residents by city", to: "/explore/cities" },
  ],
  hero: {
    dayTitle: "Rotation connects people who create a local music scene.",
    nightTitleLines: ["Rotation", "connects", "local scenes"],
    lineOne: "Every Rotation begins in your own city.",
    lineTwo: "Invite a guest. Share your scene. Discover another.",
    createButton: "Create a Rotation",
    exploreButton: "Explore the Scene",
  },
  images: {
    wordmarkAlt:
      "Rotation logo: a stack of vinyl records with a passport and travel ticket, with the word Rotation beneath",
    departuresAlt:
      "Illustrated railway station departure board listing times, cities and dates of upcoming Rotations",
    luggageAlt:
      "Illustration of an unpacked DJ backpack with vinyl records, headphones, a passport and travel tickets",
    flowerAlt:
      "Rotation is an exchange. It makes travelling easier for DJs and connects local music scenes across different cities — Flower of Life pattern formed from overlapping 7-inch vinyl records",
    nightLogoAlt: "Stack of vinyl records in sleeves with a passport and boarding pass",
  },
  about: {
    heading: "Who is Rotation for?",
    nightBackdrop: "WHO?",
    audience: [
      "Touring DJs looking to anchor new regions through community exchange and hospitality.",
      "Resident DJs who want to host guest DJs in their home city.",
      "Independent promoters building circuits.",
    ],
    paragraphs: [
      "Rotation is for DJs who organise their own events and invite guest DJs to their city.",
      "Create your own Rotation, invite another DJ and become part of the network. One day, someone else may invite you. They might offer you a couch, breakfast or simply show you the B-side of their city.",
      "It is also for promoters and venue managers who curate music programmes and create spaces where music, people and local culture come together.",
      "Rotation is about music, hospitality and cultural exchange. It might mean offering a guest DJ a place to stay, sharing breakfast, visiting a record shop, walking through the city, or simply sharing some of your favourite places.",
    ],
  },
  footer: {
    tagline: "Rotation.city — the B-side of your city",
    themes: "Music · Hospitality · Cultural exchange",
  },
  viewSwitcher: {
    night: "Night View",
    day: "Day View",
  },
} as const;
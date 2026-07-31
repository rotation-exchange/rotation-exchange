export type Availability = "ready to spin" | "ready to host" | "currently unavailable";

export const TAGS = [
  "turntable culture",
  "digging",
  "eclectic",
  "soundtrack",
  "mixing laboratory",
] as const;

export const AVAILABILITY_OPTIONS: Availability[] = [
  "ready to spin",
  "ready to host",
  "currently unavailable",
];

export type Profile = {
  slug: string;
  name: string;
  city: string;
  country: string;
  about: string;
  tags: string[];
  mixes: { label: string; url: string }[];
  links: { label: string; url: string }[];
  availability: Availability;
  availabilities?: Availability[];
  userId?: string | null;
  photoUrl?: string | null;
};

/** All statuses for a profile — "currently unavailable" always stands alone. */
export function statusList(profile: Profile): Availability[] {
  const list = profile.availabilities?.length ? profile.availabilities : [profile.availability];
  if (list.includes("currently unavailable")) return ["currently unavailable"];
  return list;
}

export function isOpen(profile: Profile) {
  const list = statusList(profile);
  return list.includes("ready to spin") || list.includes("ready to host");
}

export const PROFILES: Profile[] = [
  {
    slug: "ada-wolska",
    name: "Ada Wolska",
    city: "Warsaw",
    country: "Poland",
    about:
      "Runs a monthly night in a former printing house. Plays long, patient sets built from Polish jazz reissues, dub and library records.",
    tags: ["digging", "eclectic", "turntable culture"],
    mixes: [{ label: "Nocna Zmiana / Mixcloud", url: "https://www.mixcloud.com" }],
    links: [{ label: "Instagram", url: "https://instagram.com" }],
    availability: "ready to spin",
  },
  {
    slug: "tomas-reyes",
    name: "Tomás Reyes",
    city: "Lisbon",
    country: "Portugal",
    about:
      "Promoter and selector. Books a small bar in Graça, always with a spare room upstairs and a morning coffee routine.",
    tags: ["soundtrack", "eclectic"],
    mixes: [{ label: "Atlantic Drift 04 / SoundCloud", url: "https://soundcloud.com" }],
    links: [{ label: "Venue", url: "https://example.com" }],
    availability: "ready to host",
  },
  {
    slug: "mieke-de-vries",
    name: "Mieke de Vries",
    city: "Rotterdam",
    country: "Netherlands",
    about:
      "Record shop clerk by day. Her sets move between Ethio-jazz, minimal wave and whatever arrived in the crates that week.",
    tags: ["digging", "mixing laboratory"],
    mixes: [{ label: "Crate Report / Mixcloud", url: "https://www.mixcloud.com" }],
    links: [{ label: "Shop", url: "https://example.com" }],
    availability: "ready to spin",
  },
  {
    slug: "kwame-boateng",
    name: "Kwame Boateng",
    city: "Accra",
    country: "Ghana",
    about:
      "Curates an open-air programme on the coast road. Highlife, gqom and slow-burning percussion, with breakfast included.",
    tags: ["turntable culture", "eclectic"],
    mixes: [{ label: "Coast Road Tapes", url: "https://soundcloud.com" }],
    links: [{ label: "Programme", url: "https://example.com" }],
    availability: "ready to host",
  },
  {
    slug: "sara-lindqvist",
    name: "Sara Lindqvist",
    city: "Gothenburg",
    country: "Sweden",
    about:
      "Venue manager and selector working with listening-bar formats. Slow tempo, high fidelity, long conversations.",
    tags: ["soundtrack", "turntable culture"],
    mixes: [{ label: "Listening Room 12", url: "https://www.mixcloud.com" }],
    links: [{ label: "Venue", url: "https://example.com" }],
    availability: "ready to host",
  },
  {
    slug: "luca-ferrante",
    name: "Luca Ferrante",
    city: "Bologna",
    country: "Italy",
    about:
      "Cosmic disco, Italian soundtracks and edits made in a kitchen studio. Travels with two bags: one of records, one of espresso.",
    tags: ["mixing laboratory", "soundtrack"],
    mixes: [{ label: "Cucina Cosmica", url: "https://soundcloud.com" }],
    links: [{ label: "Bandcamp", url: "https://bandcamp.com" }],
    availability: "ready to spin",
  },
  {
    slug: "noor-halabi",
    name: "Noor Halabi",
    city: "Beirut",
    country: "Lebanon",
    about:
      "Between archival Arabic pop and machine music. Hosts guests in a flat with a balcony over the sea road.",
    tags: ["digging", "eclectic"],
    mixes: [{ label: "Sea Road Selection", url: "https://www.mixcloud.com" }],
    links: [{ label: "Instagram", url: "https://instagram.com" }],
    availability: "ready to host",
  },
  {
    slug: "jonas-keil",
    name: "Jonas Keil",
    city: "Leipzig",
    country: "Germany",
    about: "Currently off the road, finishing an archive project on East German dance records.",
    tags: ["digging"],
    mixes: [],
    links: [],
    availability: "currently unavailable",
  },
];

export const DRAFT_INVITE =
  "I like your mixes, I have dates available. I am offering 350 EUR, drinks, a room to stay the night, a couch to stay the night, a breakfast, a walk to the record shop, park or cultural place, ...";

export function getProfile(slug: string) {
  return PROFILES.find((p) => p.slug === slug);
}
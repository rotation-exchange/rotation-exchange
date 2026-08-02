export type Availability = "ready to spin" | "ready to host" | "currently unavailable";

export const TAGS = [
  "dj",
  "promoter",
  "venue owner",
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

export const PROFILES: Profile[] = [];

export const DRAFT_INVITE =
  "I like your mixes, I have dates available. I am offering 350 EUR, drinks, a room to stay the night, a couch to stay the night, a breakfast, a walk to the record shop, park or cultural place, ...";

export function getProfile(slug: string) {
  return PROFILES.find((p) => p.slug === slug);
}
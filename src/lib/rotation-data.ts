export type Availability = "ready to spin" | "ready to host" | "currently unavailable";

export const TAGS = [
  "dj",
  "promoter",
  "manager",
  "venue owner",
  "selector",
  "collector",
  "unexpected",
  "turntable culture",
  "digging",
  "eclectic",
  "soundtrack",
  "mixing laboratory",
] as const;

/** Roles that always come first on a profile, in this exact order. */
export const PRIORITY_TAGS = ["dj", "promoter", "manager", "venue owner"] as const;

/** Sort tags so the role tags lead, then the rest in their original order. */
export function sortTags(tags: string[]): string[] {
  const rank = (t: string) => {
    const i = PRIORITY_TAGS.indexOf(t.toLowerCase() as (typeof PRIORITY_TAGS)[number]);
    return i === -1 ? PRIORITY_TAGS.length : i;
  };
  return [...tags].sort((a, b) => rank(a) - rank(b));
}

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

export const DRAFT_INVITE = `Hi,

I've been listening to your mixes and I'd love to invite you to play at my Rotation in [City].

I have dates available and I'm offering a fee of 350 EUR, accommodation (a room or a couch), breakfast, and if you'd like, a visit to a record shop or a walk through some of my favourite places in the city.

Looking forward to hearing from you!`;

export function getProfile(slug: string) {
  return PROFILES.find((p) => p.slug === slug);
}
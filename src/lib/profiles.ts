import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Availability, Profile } from "./rotation-data";
import { PROFILES } from "./rotation-data";

export type ProfileRow = {
  id: string;
  user_id: string;
  slug: string;
  name: string;
  city: string;
  country: string;
  about: string;
  photo_url: string | null;
  mixes: { label: string; url: string }[];
  links: { label: string; url: string }[];
  tags: string[];
  availability: string;
  availabilities: string[] | null;
};

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

export function rowToProfile(row: ProfileRow): Profile {
  return {
    slug: row.slug,
    userId: row.user_id,
    name: row.name || "Unnamed selector",
    city: row.city,
    country: row.country,
    about: row.about,
    tags: row.tags ?? [],
    mixes: Array.isArray(row.mixes) ? row.mixes : [],
    links: Array.isArray(row.links) ? row.links : [],
    availability: (row.availability as Availability) ?? "ready to spin",
    availabilities: (row.availabilities?.length
      ? row.availabilities
      : [row.availability]) as Availability[],
    photoUrl: row.photo_url,
  };
}

async function fetchProfiles(): Promise<Profile[]> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return ((data ?? []) as unknown as ProfileRow[]).map(rowToProfile);
}

/** Saved profiles from the database, followed by the seeded example profiles. */
export const profilesQueryOptions = () =>
  queryOptions({
    queryKey: ["profiles"],
    queryFn: async () => {
      const saved = await fetchProfiles();
      const savedSlugs = new Set(saved.map((p) => p.slug));
      return [...saved, ...PROFILES.filter((p) => !savedSlugs.has(p.slug))];
    },
  });

export const profileBySlugQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: ["profiles", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();
      if (error) throw error;
      return data ? rowToProfile(data as unknown as ProfileRow) : null;
    },
  });

export const myProfileQueryOptions = (userId: string | undefined) =>
  queryOptions({
    queryKey: ["my-profile", userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", userId!)
        .maybeSingle();
      if (error) throw error;
      return (data as unknown as ProfileRow) ?? null;
    },
  });
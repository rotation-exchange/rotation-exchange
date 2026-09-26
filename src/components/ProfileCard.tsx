import { Link } from "@tanstack/react-router";
import { statusList, type Profile } from "@/lib/rotation-data";
import { CityIcon } from "@/components/CityIcon";

export function ProfileRow({ profile }: { profile: Profile }) {
  return (
    <Link
      to="/create/$slug"
      params={{ slug: profile.slug }}
      className="group flex items-baseline justify-between gap-4 border-b border-border py-4 transition-colors hover:border-primary"
    >
      <span className="font-display text-lg group-hover:text-primary">{profile.name}</span>
      <span className="label-mono text-muted-foreground">
        <CityIcon className="mr-1.5 inline-block h-3.5 w-3.5 align-[-0.15em] text-primary" />
        {profile.city} ·{" "}
        <span className="font-bold text-primary">{statusList(profile).join(" · ")}</span>
      </span>
    </Link>
  );
}
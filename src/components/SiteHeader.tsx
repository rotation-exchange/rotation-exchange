import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import logo from "@/assets/rotation-logo.png";
import nightLogo from "@/assets/rotation-mark.png.asset.json";
import { useAuth } from "@/hooks/useAuth";
import { receivedInvitationsQueryOptions } from "@/lib/invitations";
import { supabase } from "@/integrations/supabase/client";
import { siteContent } from "@/data/siteContent";
import { useViewMode } from "@/components/ViewMode";

export function SiteHeader({ variant: requestedVariant }: { variant?: "day" | "night" }) {
  const { view } = useViewMode();
  const variant = requestedVariant ?? view;
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: invitations = [] } = useQuery(receivedInvitationsQueryOptions(user?.id));
  const unread = invitations.filter((i) => i.recipient_id === user?.id && !i.read_at).length;

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  return (
    <header className="border-b border-border">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 px-4 py-4 sm:flex sm:justify-between sm:px-6 sm:py-5">
        <Link to={variant === "night" ? "/v2" : "/"} className="flex min-w-0 items-center gap-2 sm:gap-3">
          <img src={variant === "night" ? nightLogo.url : logo} alt={siteContent.brand.logoAlt} width={40} height={40} className="h-8 w-8 shrink-0 sm:h-10 sm:w-10" />
          <span className={variant === "night" ? "truncate font-display text-lg font-bold uppercase text-primary sm:text-xl" : "truncate font-display text-lg font-bold sm:text-xl"}>{siteContent.brand.name}</span>
        </Link>
        <nav className="label-mono col-span-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-muted-foreground sm:col-span-1 sm:gap-x-6 sm:text-xs">
          <Link to="/create" className="hover:text-primary">{siteContent.navigation.create}</Link>
          <Link to="/explore" className="hover:text-primary">{siteContent.navigation.explore}</Link>
          {user ? (
            <>
              <Link to="/bio" className="hover:text-primary">{siteContent.navigation.profile}</Link>
              <Link to="/invitations" className="relative hover:text-primary">
                {siteContent.navigation.invitations}
                {unread > 0 && (
                  <span className="absolute -right-4 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                    {unread}
                  </span>
                )}
              </Link>
              <button onClick={signOut} className="hover:text-primary">{siteContent.navigation.signOut}</button>
            </>
          ) : (
            <Link to="/auth" className="hover:text-primary">{siteContent.navigation.signIn}</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
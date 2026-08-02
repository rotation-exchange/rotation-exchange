import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import logo from "@/assets/rotation-logo.png";
import { useAuth } from "@/hooks/useAuth";
import { receivedInvitationsQueryOptions } from "@/lib/invitations";
import { supabase } from "@/integrations/supabase/client";

export function SiteHeader() {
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
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link to="/" className="flex items-center gap-3">
          <img src={logo} alt="Rotation logo: a stack of vinyl records with a passport and ticket" width={40} height={40} className="h-10 w-10" />
          <span className="font-display text-xl font-bold tracking-tight">Rotation</span>
        </Link>
        <nav className="label-mono flex flex-wrap gap-x-6 gap-y-2 text-muted-foreground">
          <Link to="/create" className="hover:text-primary">Create</Link>
          <Link to="/explore" className="hover:text-primary">Explore</Link>
          {user ? (
            <>
              <Link to="/bio" className="hover:text-primary">My profile</Link>
              <Link to="/invitations" className="relative hover:text-primary">
                Invitations
                {unread > 0 && (
                  <span className="absolute -right-4 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                    {unread}
                  </span>
                )}
              </Link>
              <button onClick={signOut} className="hover:text-primary">Sign out</button>
            </>
          ) : (
            <Link to="/auth" className="hover:text-primary">Sign in</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
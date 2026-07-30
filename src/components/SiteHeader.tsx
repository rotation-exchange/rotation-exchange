import { Link } from "@tanstack/react-router";
import logo from "@/assets/rotation-logo.png";

export function SiteHeader() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link to="/" className="flex items-center gap-3">
          <img src={logo} alt="Rotation logo: a stack of vinyl records with a passport and ticket" width={40} height={40} className="h-10 w-10" />
          <span className="font-display text-xl font-bold tracking-tight">Rotation</span>
        </Link>
        <nav className="label-mono flex gap-6 text-muted-foreground">
          <Link to="/create" className="hover:text-primary">Create</Link>
          <Link to="/explore" className="hover:text-primary">Explore</Link>
          <Link to="/bio" className="hover:text-primary">My bio</Link>
        </nav>
      </div>
    </header>
  );
}
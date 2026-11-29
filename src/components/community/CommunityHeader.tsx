import { Link } from "@tanstack/react-router";
import { ArrowRight, Newspaper, Users } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export function CommunityHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
        <Link to="/" aria-label="Whiterchat home"><BrandLogo /></Link>
        <nav className="flex items-center gap-1 sm:gap-2" aria-label="Community navigation">
          <Link
            to="/community"
            search={{ tab: "posts" }}
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <Newspaper className="size-4" /> <span className="hidden sm:inline">Community</span>
          </Link>
          <Link
            to="/explore"
            search={{ q: "" }}
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <Users className="size-4" /> Explore
          </Link>
          <Link
            to="/chat"
            search={{}}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground shadow-glow transition-colors hover:bg-primary/90"
          >
            <span className="hidden sm:inline">Start building</span><span className="sm:hidden">Build</span> <ArrowRight className="size-3.5" />
          </Link>
        </nav>
      </div>
    </header>
  );
}

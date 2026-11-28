import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight, Briefcase, FolderKanban, Search, Sparkles, Users } from "lucide-react";
import { searchCommunity } from "@/lib/community.functions";
import { CommunityHeader } from "@/components/community/CommunityHeader";
import { UserAvatar } from "@/components/community/UserAvatar";

const communityQuery = (query: string) => queryOptions({
  queryKey: ["community", "profiles", query],
  queryFn: () => searchCommunity({ data: { query } }),
  staleTime: 30_000,
});

export const Route = createFileRoute("/explore")({
  validateSearch: (search: Record<string, unknown>): { q: string } => ({
    q: typeof search["q"] === "string" ? search["q"].slice(0, 100) : "",
  }),
  loaderDeps: ({ search }) => ({ query: search.q }),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(communityQuery(deps.query)),
  head: () => ({
    meta: [
      { title: "Explore builders — Whiterchat" },
      { name: "description", content: "Search Whiterchat builders, discover their public profiles, and explore the projects they have published." },
      { property: "og:title", content: "Explore builders — Whiterchat" },
      { property: "og:description", content: "Search builders and explore their published apps on Whiterchat." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ExplorePage,
});

function ExplorePage() {
  const { q } = Route.useSearch();
  const [query, setQuery] = useState(q);
  const { data: profiles } = useSuspenseQuery(communityQuery(q));

  useEffect(() => setQuery(q), [q]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <CommunityHeader />
      <main>
        <section className="app-backdrop relative overflow-hidden px-5 pb-14 pt-16 text-center sm:pt-20">
          <div aria-hidden className="hero-aurora pointer-events-none absolute inset-0" />
          <div className="relative mx-auto max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3 py-1 text-xs text-muted-foreground"><Users className="size-3.5 text-primary" />The Whiterchat community</span>
            <h1 className="mt-5 text-4xl font-bold tracking-tighter sm:text-6xl">Find builders.<br /><span className="text-gradient">See what they're shipping.</span></h1>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">Search by name, username, role, or skill. Open a profile to explore the projects its owner chose to publish.</p>
            <form action="/explore" method="get" className="prompt-shell mx-auto mt-8 flex max-w-2xl items-center gap-3 rounded-2xl p-2 pl-4">
              <Search className="size-5 shrink-0 text-muted-foreground" />
              <input name="q" autoFocus={false} aria-label="Search users" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try a name, @username, developer, or React…" className="h-11 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/70" />
              <button type="submit" className="send-orb inline-flex h-11 shrink-0 items-center gap-2 rounded-xl px-5 text-sm font-semibold text-primary-foreground"><Search className="size-4" />Search</button>
            </form>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-24">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="font-mono text-xs text-primary">// builders</p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight">{q ? `Results for “${q}”` : "People to discover"}</h2>
            </div>
            <span className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">{profiles.length} {profiles.length === 1 ? "profile" : "profiles"}</span>
          </div>
          {profiles.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border bg-card/40 px-6 py-16 text-center">
              <Sparkles className="mx-auto size-7 text-primary" />
              <h3 className="mt-4 text-lg font-semibold">No builders found</h3>
              <p className="mt-2 text-sm text-muted-foreground">Try a shorter name, another skill, or search without the @ symbol.</p>
              {q && <Link to="/explore" search={{ q: "" }} className="mt-5 inline-flex text-sm font-medium text-primary hover:underline">Show everyone</Link>}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {profiles.map((profile) => {
                const name = profile.display_name || profile.username;
                return (
                  <Link key={profile.id} to="/u/$username" params={{ username: profile.username }} className="bento-card group flex min-h-64 flex-col p-5">
                    <div className="flex items-start justify-between gap-3">
                      <UserAvatar name={name} photoUrl={profile.photo_url} className="size-16 rounded-2xl" />
                      <ArrowUpRight className="size-4 text-muted-foreground transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
                    </div>
                    <h3 dir="auto" className="mt-4 truncate text-lg font-semibold tracking-tight">{name}</h3>
                    <p className="truncate text-xs text-primary">@{profile.username}</p>
                    {profile.job_title && <p dir="auto" className="mt-3 inline-flex items-center gap-1.5 truncate text-xs text-muted-foreground"><Briefcase className="size-3.5 shrink-0" />{profile.job_title}</p>}
                    <p dir="auto" className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{profile.bio || "Building something new with Whiterchat."}</p>
                    <div className="mt-auto flex items-end justify-between gap-3 pt-5">
                      <div className="flex min-w-0 flex-wrap gap-1.5">
                        {profile.skills_tags.slice(0, 2).map((skill) => <span key={skill} className="rounded-full bg-primary/10 px-2 py-1 text-[10px] font-medium text-primary">{skill}</span>)}
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground"><FolderKanban className="size-3.5" />{profile.public_projects} public</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

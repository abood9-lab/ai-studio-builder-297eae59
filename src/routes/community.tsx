import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { queryOptions, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, Film, Heart, Image, MessageCircle, Newspaper, Plus, ShieldCheck, Sparkles, Users } from "lucide-react";
import { getCommunityFeed } from "@/lib/community.functions";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { CommunityHeader } from "@/components/community/CommunityHeader";
import { CommunityComposer } from "@/components/community/CommunityComposer";
import { CommunityPostCard, type CommunityViewer } from "@/components/community/CommunityPostCard";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/community/UserAvatar";

type CommunityTab = "posts" | "reels";
interface CommunitySearch { tab: CommunityTab; post?: string }

const feedQuery = (postId?: string) => queryOptions({
  queryKey: ["community", "feed", postId ?? "latest"],
  queryFn: () => getCommunityFeed({ data: postId ? { postId } : {} }),
  staleTime: 15_000,
});

export const Route = createFileRoute("/community")({
  validateSearch: (search: Record<string, unknown>): CommunitySearch => ({
    tab: search["tab"] === "reels" ? "reels" : "posts",
    ...(typeof search["post"] === "string" && /^[0-9a-f-]{36}$/i.test(search["post"]) ? { post: search["post"] } : {}),
  }),
  loaderDeps: ({ search }) => ({ postId: search.post }),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(feedQuery(deps.postId)),
  head: () => ({
    meta: [
      { title: "Community posts & reels — Whiterchat" },
      { name: "description", content: "Share what you are building, publish image posts and video reels, and connect with the Whiterchat community." },
      { property: "og:title", content: "Community posts & reels — Whiterchat" },
      { property: "og:description", content: "Discover posts, reels, and builders shipping new ideas on Whiterchat." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CommunityPage,
});

function CommunityPage() {
  const { tab, post: focusedPost } = Route.useSearch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, profile, loading: authLoading } = useAuth();
  const { data: posts } = useSuspenseQuery(feedQuery(focusedPost));
  const [composerOpen, setComposerOpen] = useState(false);
  const activeKind = tab === "reels" ? "reel" : "post";
  const postIds = useMemo(() => posts.map((post) => post.id), [posts]);

  const viewer: CommunityViewer | null = user ? {
    id: user.id,
    username: profile?.username || user.email?.split("@")[0] || "builder",
    displayName: profile?.display_name || profile?.username || user.email?.split("@")[0] || "Builder",
    photoUrl: profile?.photo_url ?? "",
  } : null;

  const likesQuery = useQuery({
    queryKey: ["community", "likes", user?.id, postIds],
    enabled: Boolean(user && postIds.length),
    queryFn: async () => {
      const { data, error } = await supabase.from("community_likes").select("post_id").in("post_id", postIds);
      if (error) throw error;
      return data ?? [];
    },
  });
  const likedPosts = useMemo(() => new Set((likesQuery.data ?? []).map((like) => like.post_id)), [likesQuery.data]);
  const visiblePosts = focusedPost ? posts : posts.filter((post) => post.kind === activeKind);

  useEffect(() => {
    if (!focusedPost || !posts.length) return;
    document.getElementById(`community-post-${focusedPost}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [focusedPost, posts]);

  const openComposer = () => {
    if (!user) {
      void navigate({ to: "/auth", search: { mode: "signin" } });
      return;
    }
    setComposerOpen(true);
  };

  const published = (kind: "post" | "reel") => {
    void queryClient.invalidateQueries({ queryKey: ["community", "feed"] });
    void navigate({ to: "/community", search: { tab: kind === "reel" ? "reels" : "posts" } });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <CommunityHeader />
      <main>
        <section className="app-backdrop relative overflow-hidden border-b border-border/60 px-5 py-12 sm:py-16">
          <div aria-hidden className="hero-aurora pointer-events-none absolute inset-0" />
          <div className="relative mx-auto flex max-w-6xl flex-col justify-between gap-7 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3 py-1 text-xs text-muted-foreground"><Sparkles className="size-3.5 text-primary" />Build together, in public</span>
              <h1 className="mt-5 text-4xl font-bold tracking-tighter sm:text-6xl">Ideas look better<br /><span className="text-gradient">when they move.</span></h1>
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">Share your latest build, post a screenshot, or upload a reel. Discover what the community is creating right now.</p>
            </div>
            <Button onClick={openComposer} disabled={authLoading} size="lg" className="send-orb h-12 w-fit rounded-xl px-5 text-primary-foreground"><Plus />Create {activeKind === "reel" ? "a reel" : "a post"}</Button>
          </div>
        </section>

        <div className="sticky top-[61px] z-30 border-b border-border/70 bg-background/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center gap-2 px-5 py-3" role="tablist" aria-label="Community feed">
            <Link to="/community" search={{ tab: "posts" }} role="tab" aria-selected={tab === "posts"} className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-medium transition-colors ${tab === "posts" && !focusedPost ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}><Newspaper className="size-4" />Posts</Link>
            <Link to="/community" search={{ tab: "reels" }} role="tab" aria-selected={tab === "reels"} className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-medium transition-colors ${tab === "reels" && !focusedPost ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}><Film className="size-4" />Reels</Link>
            {focusedPost && <span className="ml-2 text-xs text-muted-foreground">Shared post</span>}
            <span className="ml-auto hidden text-xs text-muted-foreground sm:block">{visiblePosts.length} {visiblePosts.length === 1 ? "publication" : "publications"}</span>
          </div>
        </div>

        <section className={`mx-auto px-4 py-8 sm:px-5 sm:py-10 ${tab === "reels" && !focusedPost ? "max-w-2xl" : "max-w-6xl"}`}>
          {visiblePosts.length === 0 ? (
            <div className="mx-auto max-w-xl rounded-3xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
              <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">{focusedPost ? <MessageCircle className="size-6" /> : activeKind === "reel" ? <Film className="size-6" /> : <Image className="size-6" />}</span>
              <h2 className="mt-5 text-xl font-semibold tracking-tight">{focusedPost ? "This post is not available" : activeKind === "reel" ? "The reel stage is ready" : "Start the community feed"}</h2>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">{focusedPost ? "It may have been deleted, or the link is incorrect." : activeKind === "reel" ? "Upload the first vertical video and show everyone what you have been building." : "Be the first to share an update, a screenshot, or a useful idea with other builders."}</p>
              {focusedPost ? <Button asChild className="mt-6 rounded-xl"><Link to="/community" search={{ tab: "posts" }}>Back to the feed</Link></Button> : <Button onClick={openComposer} className="mt-6 rounded-xl"><Plus />Create {activeKind === "reel" ? "the first reel" : "the first post"}</Button>}
            </div>
          ) : tab === "reels" && !focusedPost ? (
            <div className="mx-auto max-w-lg space-y-7">
              {visiblePosts.map((post) => <CommunityPostCard key={post.id} post={post} viewer={viewer} initiallyLiked={likedPosts.has(post.id)} reelLayout />)}
            </div>
          ) : (
            <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_290px]">
              <div className="mx-auto w-full max-w-2xl space-y-5">
                {!focusedPost && (
                  <button type="button" onClick={openComposer} className="flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-3 text-left shadow-sm transition-colors hover:border-primary/35">
                    <UserAvatar name={viewer?.displayName ?? "Guest"} photoUrl={viewer?.photoUrl ?? ""} className="size-10 rounded-full text-xs" />
                    <span className="flex-1 rounded-full bg-secondary px-4 py-2.5 text-sm text-muted-foreground">Share something with the community…</span>
                    <span className="hidden size-9 items-center justify-center rounded-full text-primary sm:flex"><Plus className="size-5" /></span>
                  </button>
                )}
                {visiblePosts.map((post) => <CommunityPostCard key={post.id} post={post} viewer={viewer} initiallyLiked={likedPosts.has(post.id)} />)}
              </div>

              <aside className="hidden space-y-4 lg:sticky lg:top-36 lg:block">
                <div className="rounded-3xl border border-border bg-card p-5">
                  <p className="font-mono text-xs text-primary">// community code</p>
                  <h2 className="mt-2 font-semibold">Make it worth the scroll.</h2>
                  <div className="mt-4 space-y-3 text-xs leading-5 text-muted-foreground">
                    <p className="flex gap-2.5"><Heart className="mt-0.5 size-4 shrink-0 text-primary" />Celebrate good work and leave useful feedback.</p>
                    <p className="flex gap-2.5"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />Never publish passwords, private keys, or personal data.</p>
                    <p className="flex gap-2.5"><Users className="mt-0.5 size-4 shrink-0 text-primary" />Keep it respectful, original, and relevant to builders.</p>
                  </div>
                </div>
                <Link to="/explore" search={{ q: "" }} className="group block rounded-3xl border border-border bg-card p-5 transition-colors hover:border-primary/35">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Users className="size-5" /></span>
                  <h2 className="mt-4 font-semibold">Meet the builders</h2>
                  <p className="mt-1.5 text-xs leading-5 text-muted-foreground">Search profiles and explore the public projects behind the posts.</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-primary">Explore builders <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" /></span>
                </Link>
              </aside>
            </div>
          )}
        </section>
      </main>
      <CommunityComposer open={composerOpen} onOpenChange={setComposerOpen} defaultKind={activeKind} onPublished={published} />
    </div>
  );
}

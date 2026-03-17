import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  Heart,
  Home,
  Info,
  Search,
  Share2,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { type Category, LanguagePref, type Quote } from "./backend.d";
import { useActor } from "./hooks/useActor";

// ─── Card backgrounds ────────────────────────────────────────────────────────
const CARD_BACKGROUNDS = [
  "/assets/generated/bg-ocean.dim_600x400.jpg",
  "/assets/generated/bg-forest.dim_600x400.jpg",
  "/assets/generated/bg-stars.dim_600x400.jpg",
  "/assets/generated/bg-bokeh.dim_600x400.jpg",
  "/assets/generated/bg-peak.dim_600x400.jpg",
  "/assets/generated/bg-cherry.dim_600x400.jpg",
];

const CATEGORY_LABELS: Record<string, string> = {
  all: "All",
  mindset: "Mindset",
  success: "Success",
  love: "Love",
  strength: "Strength",
  life: "Life",
  happiness: "Happiness",
};

const SKELETON_KEYS = [
  "sk1",
  "sk2",
  "sk3",
  "sk4",
  "sk5",
  "sk6",
  "sk7",
  "sk8",
  "sk9",
];

type ActiveNav = "explore" | "categories" | "favorites" | "about";
type SortMode = "newest" | "top";
type LangMode = "all" | "hindi" | "english";

function useDebounce<T>(value: T, ms = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return debounced;
}

// ─── Quote Card ───────────────────────────────────────────────────────────────
function QuoteCard({
  quote,
  index,
  isFavorite,
  onToggleFavorite,
  onLike,
  isLiking,
  localLikes,
  dataMark,
}: {
  quote: Quote;
  index: number;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onLike: (id: bigint) => void;
  isLiking: boolean;
  localLikes: Record<string, number>;
  dataMark: string;
}) {
  const bg = CARD_BACKGROUNDS[Number(quote.id) % CARD_BACKGROUNDS.length];
  const likes = localLikes[quote.id.toString()] ?? Number(quote.likes);

  const handleShare = useCallback(() => {
    const text = `${quote.hindiText}\n\n${quote.englishText}`;
    navigator.clipboard.writeText(text).then(() => {
      toast.success("Quote copied to clipboard!", { duration: 2000 });
    });
  }, [quote]);

  return (
    <motion.div
      data-ocid={dataMark}
      className="relative rounded-2xl overflow-hidden card-hover shadow-card group cursor-pointer"
      style={{ minHeight: 320 }}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
    >
      <div
        className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
        style={{ backgroundImage: `url(${bg})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/60 to-black/85" />

      <div className="relative z-10 flex flex-col h-full p-5 min-h-[320px]">
        <div className="flex justify-end mb-auto">
          <span className="text-xs font-semibold uppercase tracking-widest px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white/80">
            {CATEGORY_LABELS[quote.category] ?? quote.category}
          </span>
        </div>

        <div className="text-center py-4 flex-1 flex flex-col justify-center gap-3">
          <p className="font-devanagari text-xl font-bold leading-relaxed text-white drop-shadow-lg">
            {quote.hindiText}
          </p>
          <p className="text-xs uppercase tracking-[0.15em] text-white/70 font-medium leading-relaxed">
            {quote.englishText}
          </p>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-white/10">
          <button
            type="button"
            data-ocid={`${dataMark}.toggle`}
            aria-label={
              isFavorite ? "Remove from favorites" : "Add to favorites"
            }
            className={`flex items-center gap-1.5 text-sm transition-colors ${
              isFavorite ? "text-red-400" : "text-white/50 hover:text-red-400"
            }`}
            onClick={() => onToggleFavorite(quote.id.toString())}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? "fill-red-400" : ""}`} />
          </button>

          <button
            type="button"
            data-ocid={`${dataMark}.button`}
            aria-label={`Like quote (${likes} likes)`}
            disabled={isLiking}
            className="flex items-center gap-1.5 text-sm text-white/60 hover:text-yellow-400 transition-colors"
            onClick={() => onLike(quote.id)}
          >
            <Star className="w-4 h-4" />
            <span>{likes}</span>
          </button>

          <button
            type="button"
            data-ocid={`${dataMark}.secondary_button`}
            aria-label="Share quote"
            className="flex items-center gap-1.5 text-sm text-white/60 hover:text-purple-400 transition-colors"
            onClick={handleShare}
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function SkeletonCard() {
  return (
    <div className="rounded-2xl overflow-hidden" style={{ minHeight: 320 }}>
      <Skeleton className="w-full h-full min-h-[320px] bg-gradient-to-br from-white/5 to-white/10" />
    </div>
  );
}

export default function App() {
  const { actor, isFetching: actorLoading } = useActor();
  const queryClient = useQueryClient();

  const [activeNav, setActiveNav] = useState<ActiveNav>("explore");
  const [categoryFilter, setCategoryFilter] = useState<Category | null>(null);
  const [langMode, setLangMode] = useState<LangMode>("all");
  const [sortMode, setSortMode] = useState<SortMode>("newest");
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(9);
  const [favorites, setFavorites] = useState<Set<string>>(() => {
    try {
      return new Set(
        JSON.parse(localStorage.getItem("motivateme_favs") ?? "[]"),
      );
    } catch {
      return new Set();
    }
  });
  const [localLikes, setLocalLikes] = useState<Record<string, number>>({});
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const debouncedSearch = useDebounce(searchQuery, 300);

  const { mutate: seedQuotes } = useMutation({
    mutationFn: async () => {
      if (!actor) return;
      await actor.seedQuotes();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quotes"] });
      queryClient.invalidateQueries({ queryKey: ["quoteOfTheDay"] });
    },
  });

  useEffect(() => {
    if (!actor || actorLoading) return;
    if (!localStorage.getItem("motivateme_seeded")) {
      seedQuotes(undefined, {
        onSuccess: () => {
          localStorage.setItem("motivateme_seeded", "1");
        },
      });
    }
  }, [actor, actorLoading, seedQuotes]);

  const langPref =
    langMode === "hindi"
      ? LanguagePref.hindi
      : langMode === "english"
        ? LanguagePref.english
        : LanguagePref.both;

  const { data: quotes = [], isLoading: quotesLoading } = useQuery<Quote[]>({
    queryKey: ["quotes", categoryFilter, langPref],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getQuotes(categoryFilter, langPref);
    },
    enabled: !!actor && !actorLoading,
  });

  const { data: quoteOfDay } = useQuery<Quote | null>({
    queryKey: ["quoteOfTheDay"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getQuoteOfTheDay();
    },
    enabled: !!actor && !actorLoading,
  });

  const { mutate: likeQuote, isPending: isLiking } = useMutation({
    mutationFn: async (quoteId: bigint) => {
      if (!actor) return;
      await actor.likeQuote(quoteId);
    },
    onMutate: (quoteId) => {
      const key = quoteId.toString();
      setLocalLikes((prev) => ({
        ...prev,
        [key]:
          (prev[key] ??
            Number(quotes.find((q) => q.id === quoteId)?.likes ?? 0)) + 1,
      }));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quotes"] });
    },
  });

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        toast("Removed from favorites");
      } else {
        next.add(id);
        toast.success("Added to favorites! ❤️");
      }
      localStorage.setItem("motivateme_favs", JSON.stringify([...next]));
      return next;
    });
  }, []);

  const filteredQuotes = useMemo(() => {
    let result = [...quotes];
    if (activeNav === "favorites") {
      result = result.filter((q) => favorites.has(q.id.toString()));
    }
    if (debouncedSearch.trim()) {
      const q = debouncedSearch.toLowerCase();
      result = result.filter(
        (quote) =>
          quote.hindiText.toLowerCase().includes(q) ||
          quote.englishText.toLowerCase().includes(q),
      );
    }
    if (sortMode === "top") {
      result.sort((a, b) => Number(b.likes) - Number(a.likes));
    } else {
      result.sort((a, b) => Number(b.createdAt) - Number(a.createdAt));
    }
    return result;
  }, [quotes, favorites, activeNav, debouncedSearch, sortMode]);

  const visibleQuotes = filteredQuotes.slice(0, visibleCount);
  const hasMore = visibleCount < filteredQuotes.length;

  const navLinks: { key: ActiveNav; label: string; icon: React.ReactNode }[] = [
    { key: "explore", label: "Explore", icon: <Home className="w-4 h-4" /> },
    {
      key: "categories",
      label: "Categories",
      icon: <BookOpen className="w-4 h-4" />,
    },
    {
      key: "favorites",
      label: "Favorites",
      icon: <Heart className="w-4 h-4" />,
    },
    { key: "about", label: "About", icon: <Info className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen font-sans">
      <Toaster />

      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 shrink-0">
            <Sparkles className="w-6 h-6 text-primary" />
            <span className="text-xl font-bold text-foreground tracking-tight">
              Motivate<span className="text-primary">Me</span>
            </span>
          </div>

          <nav
            className="hidden md:flex items-center gap-1"
            aria-label="Main navigation"
          >
            {navLinks.map(({ key, label }) => (
              <button
                type="button"
                key={key}
                data-ocid={`nav.${key}.link`}
                onClick={() => {
                  setActiveNav(key);
                  setMobileMenuOpen(false);
                }}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all relative ${
                  activeNav === key
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
                {activeNav === key && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute bottom-0 left-4 right-4 h-0.5 gradient-rule rounded-full"
                  />
                )}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                data-ocid="nav.search_input"
                placeholder="Search quotes…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 w-52 bg-secondary border-border text-sm h-9 rounded-full"
              />
            </div>
            <button
              type="button"
              className="md:hidden p-2 text-muted-foreground hover:text-foreground"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <span className="text-lg">☰</span>
              )}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden border-t border-border bg-card overflow-hidden"
            >
              <div className="px-4 py-3 flex flex-col gap-1">
                {navLinks.map(({ key, label, icon }) => (
                  <button
                    type="button"
                    key={key}
                    data-ocid={`mobile.nav.${key}.link`}
                    onClick={() => {
                      setActiveNav(key);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                      activeNav === key
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                    }`}
                  >
                    {icon}
                    {label}
                  </button>
                ))}
                <div className="relative mt-2">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    data-ocid="mobile.search_input"
                    placeholder="Search quotes…"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 w-full bg-secondary border-border text-sm h-9"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Hero */}
      {(activeNav === "explore" || activeNav === "categories") && (
        <section
          className="relative w-full overflow-hidden"
          style={{ height: 480 }}
        >
          <img
            src="/assets/generated/hero-mountain.dim_1200x500.jpg"
            alt="Inspirational mountain landscape"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/60 to-background" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />

          <motion.div
            className="relative z-10 flex flex-col items-center justify-center h-full px-6 text-center"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            {quoteOfDay ? (
              <>
                <Badge className="mb-4 bg-primary/20 text-primary border-primary/30 backdrop-blur-sm">
                  ✨ Quote of the Day
                </Badge>
                <p className="font-devanagari text-3xl md:text-4xl font-bold text-white drop-shadow-xl max-w-3xl leading-relaxed mb-4">
                  {quoteOfDay.hindiText}
                </p>
                <p className="text-sm md:text-base uppercase tracking-[0.2em] text-white/70 max-w-2xl leading-relaxed">
                  {quoteOfDay.englishText}
                </p>
              </>
            ) : (
              <>
                <Skeleton className="h-6 w-40 bg-white/10 mb-4 rounded-full" />
                <Skeleton className="h-12 w-2/3 bg-white/10 mb-4 rounded-xl" />
                <Skeleton className="h-6 w-1/2 bg-white/10 rounded-xl" />
              </>
            )}
          </motion.div>
        </section>
      )}

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-10">
        {activeNav === "about" && (
          <motion.section
            data-ocid="about.section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto"
          >
            <h1 className="text-4xl font-bold text-foreground mb-6">
              About <span className="text-primary">MotivateMe</span>
            </h1>
            <div className="space-y-4 text-muted-foreground text-lg leading-relaxed">
              <p>
                MotivateMe is your daily companion for inspiration and
                motivation. We curate powerful quotes in both{" "}
                <strong className="text-foreground">Hindi</strong> and{" "}
                <strong className="text-foreground">English</strong>, making
                wisdom accessible to everyone.
              </p>
              <p>
                Browse hundreds of quotes across categories like Mindset,
                Success, Love, Strength, Life, and Happiness. Save your
                favorites, share wisdom with friends, and let each day begin
                with a fresh perspective.
              </p>
              <p>
                Our Quote of the Day feature ensures you always have a fresh
                dose of motivation waiting for you. Built with love for the
                seekers, dreamers, and doers.
              </p>
            </div>
            <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Quotes", value: "100+", icon: "📚" },
                { label: "Categories", value: "6", icon: "🎯" },
                { label: "Languages", value: "2", icon: "🌐" },
                { label: "Daily", value: "Free", icon: "✨" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-card border border-border rounded-2xl p-5 text-center"
                >
                  <div className="text-3xl mb-2">{stat.icon}</div>
                  <div className="text-2xl font-bold text-primary">
                    {stat.value}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </motion.section>
        )}

        {activeNav !== "about" && (
          <>
            {/* Category filter chips */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-8">
              <div className="flex-1">
                <p className="text-xs uppercase tracking-widest text-muted-foreground mb-3 font-semibold">
                  Categories
                </p>
                <div className="flex flex-wrap gap-2" data-ocid="filter.tab">
                  {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                    <button
                      type="button"
                      key={key}
                      data-ocid={`category.${key === "all" ? "all" : key}.tab`}
                      onClick={() => {
                        setCategoryFilter(
                          key === "all" ? null : (key as Category),
                        );
                        setVisibleCount(9);
                      }}
                      className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-all ${
                        (key === "all" && categoryFilter === null) ||
                        (key !== "all" && categoryFilter === key)
                          ? "chip-active"
                          : "chip-inactive"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Language & Sort */}
            <div className="flex flex-wrap items-center gap-3 mb-8 p-4 bg-card/50 rounded-2xl border border-border">
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">
                  Language:
                </span>
                {(["all", "hindi", "english"] as LangMode[]).map((l) => (
                  <button
                    type="button"
                    key={l}
                    data-ocid={`lang.${l}.tab`}
                    onClick={() => {
                      setLangMode(l);
                      setVisibleCount(9);
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all capitalize ${
                      langMode === l ? "chip-active" : "chip-inactive"
                    }`}
                  >
                    {l === "all" ? "All" : l === "hindi" ? "हिंदी" : "English"}
                  </button>
                ))}
              </div>
              <div className="h-5 w-px bg-border hidden sm:block" />
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">
                  Sort:
                </span>
                {(["newest", "top"] as SortMode[]).map((s) => (
                  <button
                    type="button"
                    key={s}
                    data-ocid={`sort.${s}.tab`}
                    onClick={() => setSortMode(s)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${
                      sortMode === s ? "chip-active" : "chip-inactive"
                    }`}
                  >
                    {s === "newest" ? "Newest" : "Top Rated"}
                  </button>
                ))}
              </div>
            </div>

            {activeNav === "favorites" && favorites.size === 0 && (
              <motion.div
                data-ocid="favorites.empty_state"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-20"
              >
                <Heart className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-muted-foreground mb-2">
                  No favorites yet
                </h3>
                <p className="text-muted-foreground">
                  Tap the ❤️ on any quote to save it here.
                </p>
              </motion.div>
            )}

            {(activeNav !== "favorites" || favorites.size > 0) && (
              <>
                {quotesLoading || actorLoading ? (
                  <div
                    data-ocid="quotes.loading_state"
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                  >
                    {SKELETON_KEYS.map((k) => (
                      <SkeletonCard key={k} />
                    ))}
                  </div>
                ) : visibleQuotes.length === 0 ? (
                  <motion.div
                    data-ocid="quotes.empty_state"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-20"
                  >
                    <Search className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-muted-foreground mb-2">
                      No quotes found
                    </h3>
                    <p className="text-muted-foreground">
                      Try adjusting your filters or search query.
                    </p>
                  </motion.div>
                ) : (
                  <div
                    data-ocid="quotes.list"
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                  >
                    {visibleQuotes.map((quote, i) => (
                      <QuoteCard
                        key={quote.id.toString()}
                        quote={quote}
                        index={i}
                        isFavorite={favorites.has(quote.id.toString())}
                        onToggleFavorite={toggleFavorite}
                        onLike={likeQuote}
                        isLiking={isLiking}
                        localLikes={localLikes}
                        dataMark={`quotes.item.${i + 1}`}
                      />
                    ))}
                  </div>
                )}

                {!quotesLoading && hasMore && (
                  <div className="text-center mt-10">
                    <Button
                      data-ocid="quotes.load_more.button"
                      variant="outline"
                      onClick={() => setVisibleCount((v) => v + 9)}
                      className="rounded-full px-8 py-3 border-border text-muted-foreground hover:text-foreground hover:border-primary/50 hover:bg-primary/5 transition-all"
                    >
                      Load More Quotes
                    </Button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-border">
        <div className="h-px gradient-rule opacity-60" />
        <div className="max-w-6xl mx-auto px-4 py-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              <span className="font-bold text-foreground">
                Motivate<span className="text-primary">Me</span>
              </span>
            </div>
            <p className="text-sm text-muted-foreground text-center">
              Inspiring millions with words that matter · Hindi &amp; English
            </p>
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()}. Built with ❤️ using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

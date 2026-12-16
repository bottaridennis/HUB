import { AnimatePresence, motion } from "motion/react";
import { LayoutGrid, Search, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import linksData from "./data/links.json";
import type { AppLink } from "./types";
import { AppCard } from "./components/AppCard";
import { PreviewSheet } from "./components/PreviewSheet";
import { categoryHue } from "./lib/categories";

const apps = linksData as AppLink[];
const ALL = "Tutte";

function normalize(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export default function App() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(ALL);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of apps) counts.set(a.category, (counts.get(a.category) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, []);

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return apps.filter(
      (a) =>
        (category === ALL || a.category === category) &&
        (!q || normalize(`${a.title} ${a.description} ${a.category} ${a.url}`).includes(q)),
    );
  }, [query, category]);

  // "/" focuses search, like many web apps.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (previewId) return;
      const target = e.target as HTMLElement;
      if (e.key === "/" && target.tagName !== "INPUT" && target.tagName !== "TEXTAREA") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [previewId]);

  // Preview navigation follows the currently visible list.
  const navList = filtered.length ? filtered : apps;
  const previewApp = previewId ? apps.find((a) => a.id === previewId) ?? null : null;

  const step = useCallback(
    (dir: 1 | -1) => {
      setPreviewId((id) => {
        const i = navList.findIndex((a) => a.id === id);
        const next = navList[(i + dir + navList.length) % navList.length];
        return next.id;
      });
    },
    [navList],
  );
  const closePreview = useCallback(() => setPreviewId(null), []);
  const prev = useCallback(() => step(-1), [step]);
  const next = useCallback(() => step(1), [step]);

  return (
    <div className="relative min-h-dvh overflow-x-hidden">
      {/* Ambient background */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute -left-40 -top-40 size-[36rem] rounded-full bg-[oklch(0.55_0.22_300)] opacity-25 blur-[120px]" />
        <div className="absolute -right-40 top-1/3 size-[32rem] rounded-full bg-[oklch(0.6_0.18_200)] opacity-20 blur-[120px]" />
        <div className="absolute bottom-[-12rem] left-1/3 size-[30rem] rounded-full bg-[oklch(0.6_0.2_340)] opacity-15 blur-[120px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgb(255_255_255/0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.03)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-16 pt-[max(1.5rem,env(safe-area-inset-top))] sm:px-6 lg:px-8 lg:pt-12">
        {/* Header */}
        <header className="flex flex-col gap-5 sm:gap-6">
          <div className="flex items-end justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="grid size-11 place-items-center rounded-2xl bg-gradient-to-br from-[oklch(0.7_0.2_300)] to-[oklch(0.65_0.18_200)] text-white shadow-[0_8px_30px_-6px_oklch(0.65_0.2_280/0.7)] ring-1 ring-white/20">
                <LayoutGrid className="size-5" strokeWidth={2} />
              </div>
              <div>
                <h1 className="bg-gradient-to-r from-white to-white/60 bg-clip-text text-2xl font-bold tracking-tight text-transparent sm:text-3xl">
                  HUB
                </h1>
                <p className="text-xs text-white/45 sm:text-sm">Tutte le mie app, in un posto solo</p>
              </div>
            </div>
            <span className="hidden rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-white/50 sm:inline">
              {apps.length} app
            </span>
          </div>

          {/* Search */}
          <label className="group relative block">
            <span className="sr-only">Cerca un'app</span>
            <Search className="pointer-events-none absolute left-4 z-10 top-1/2 size-4 -translate-y-1/2 text-white/40 transition-colors group-focus-within:text-white/80" />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cerca per nome o descrizione…"
              className="h-12 w-full rounded-2xl border border-white/10 bg-white/[0.04] pl-11 pr-12 text-base text-white placeholder:text-white/35 outline-none backdrop-blur transition-[border-color,background-color,box-shadow] focus:border-white/25 focus:bg-white/[0.06] focus:shadow-[0_0_0_4px_rgb(255_255_255/0.05)] sm:text-sm [&::-webkit-search-cancel-button]:hidden"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-xl text-white/50 hover:bg-white/10 hover:text-white"
                aria-label="Cancella ricerca"
              >
                <X className="size-4" />
              </button>
            ) : (
              <kbd className="kbd absolute right-4 top-1/2 hidden -translate-y-1/2 sm:inline-flex">/</kbd>
            )}
          </label>

          {/* Category chips: horizontal scroll on mobile, wrap on desktop */}
          <nav
            aria-label="Categorie"
            className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden"
          >
            {[[ALL, apps.length] as const, ...categories].map(([name, count]) => {
              const active = category === name;
              const hue = name === ALL ? null : categoryHue(name);
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => setCategory(name)}
                  aria-pressed={active}
                  className={`relative inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors ${
                    active ? "text-black" : "text-white/65 hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="chip"
                      className="absolute inset-0 rounded-full bg-white"
                      transition={{ type: "spring", damping: 30, stiffness: 400 }}
                    />
                  )}
                  {!active && <span className="absolute inset-0 rounded-full border border-white/10 bg-white/[0.03]" />}
                  {hue !== null && (
                    <span
                      className="relative size-2 rounded-full"
                      style={{ background: `oklch(0.75 0.17 ${hue})` }}
                    />
                  )}
                  <span className="relative">{name}</span>
                  <span className={`relative text-xs ${active ? "text-black/50" : "text-white/35"}`}>{count}</span>
                </button>
              );
            })}
          </nav>
        </header>

        {/* Grid */}
        <main className="mt-6 sm:mt-8">
          <motion.div layout className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filtered.map((app, i) => (
                <AppCard key={app.id} app={app} index={i} onPreview={(a) => setPreviewId(a.id)} />
              ))}
            </AnimatePresence>
          </motion.div>

          {filtered.length === 0 && (
            <div className="mt-16 flex flex-col items-center gap-3 text-center">
              <div className="grid size-14 place-items-center rounded-2xl bg-white/[0.04] ring-1 ring-white/10">
                <Search className="size-6 text-white/40" />
              </div>
              <p className="text-white/70">Nessuna app trovata</p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory(ALL);
                }}
                className="text-sm text-white/45 underline-offset-4 hover:text-white hover:underline"
              >
                Azzera i filtri
              </button>
            </div>
          )}
        </main>

      </div>

      <PreviewSheet app={previewApp} onClose={closePreview} onPrev={prev} onNext={next} />
    </div>
  );
}

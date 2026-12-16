import { motion } from "motion/react";
import { ArrowUpRight, Eye } from "lucide-react";
import type { CSSProperties, MouseEvent } from "react";
import type { AppLink } from "../types";
import { getIcon } from "../lib/icons";
import { categoryHue, hostAndPath, openApp } from "../lib/categories";

interface AppCardProps {
  app: AppLink;
  index: number;
  onPreview: (app: AppLink) => void;
}

export function AppCard({ app, index, onPreview }: AppCardProps) {
  const Icon = getIcon(app.icon);
  const style = { "--h": categoryHue(app.category) } as CSSProperties;

  const handleOpen = (e: MouseEvent<HTMLAnchorElement>) => {
    // Plain clicks stay in the same window (PWA-friendly); modifier clicks
    // keep the browser's default (new tab / window).
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    openApp(app.url);
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3, delay: Math.min(index, 12) * 0.03 }}
      style={style}
      className="app-card group relative flex flex-col rounded-2xl border border-white/[0.07] bg-white/[0.03] backdrop-blur-sm transition-[border-color,background-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-[oklch(0.75_0.15_var(--h)/0.45)] hover:bg-white/[0.05] hover:shadow-[0_12px_40px_-12px_oklch(0.7_0.2_var(--h)/0.45)]"
    >
      {/* Main tap target: opens the app */}
      <a
        href={app.url}
        onClick={handleOpen}
        className="flex flex-1 items-start gap-4 rounded-2xl p-4 outline-none focus-visible:ring-2 focus-visible:ring-[oklch(0.75_0.15_var(--h))] sm:p-5"
        aria-label={`Apri ${app.title}`}
      >
        <div className="relative shrink-0">
          <div className="absolute inset-0 rounded-xl bg-[oklch(0.7_0.2_var(--h))] opacity-30 blur-lg transition-opacity duration-300 group-hover:opacity-60" />
          <div className="relative grid size-12 place-items-center rounded-xl bg-gradient-to-br from-[oklch(0.72_0.17_var(--h))] to-[oklch(0.5_0.2_calc(var(--h)+40))] text-white shadow-inner ring-1 ring-white/20 sm:size-14">
            <Icon className="size-6 sm:size-7" strokeWidth={1.75} />
          </div>
        </div>

        <div className="min-w-0 flex-1 pr-6">
          <h3 className="truncate text-base font-semibold tracking-tight text-white">
            {app.title}
          </h3>
          <p className="mt-0.5 truncate font-mono text-[11px] text-white/35">
            {hostAndPath(app.url)}
          </p>
          <p className="mt-2 line-clamp-2 text-sm sm:line-clamp-3 leading-snug text-white/60">
            {app.description}
          </p>
        </div>

        <ArrowUpRight
          className="absolute right-4 top-4 size-4 text-white/25 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white/80 sm:right-5 sm:top-5"
          aria-hidden
        />
      </a>

      <div className="flex items-center justify-between gap-2 border-t border-white/[0.06] px-4 py-2 sm:px-5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[oklch(0.7_0.15_var(--h)/0.12)] px-2.5 py-1 text-[11px] font-medium text-[oklch(0.85_0.1_var(--h))]">
          <span className="size-1.5 rounded-full bg-[oklch(0.75_0.17_var(--h))]" />
          {app.category}
        </span>
        <button
          type="button"
          onClick={() => onPreview(app)}
          className="-mr-2 inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-white/55 transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline-2 focus-visible:outline-[oklch(0.75_0.15_var(--h))]"
          aria-label={`Anteprima di ${app.title}`}
        >
          <Eye className="size-4" />
          Anteprima
        </button>
      </div>
    </motion.article>
  );
}

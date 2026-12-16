import { AnimatePresence, motion, useDragControls } from "motion/react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Loader2,
  Monitor,
  RotateCw,
  Smartphone,
  X,
} from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import type { AppLink } from "../types";
import { getIcon } from "../lib/icons";
import { categoryHue, hostAndPath, openApp } from "../lib/categories";

type Device = "mobile" | "desktop";

const DEVICE_WIDTH: Record<Device, number> = { mobile: 390, desktop: 1280 };

interface PreviewSheetProps {
  app: AppLink | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function PreviewSheet({ app, onClose, onPrev, onNext }: PreviewSheetProps) {
  const dragControls = useDragControls();
  const [device, setDevice] = useState<Device>(() =>
    typeof window !== "undefined" && window.innerWidth >= 1024 ? "desktop" : "mobile",
  );

  // Lock page scroll while the sheet is open.
  useEffect(() => {
    if (!app) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [app]);

  useEffect(() => {
    if (!app) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") onPrev();
      else if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [app, onClose, onPrev, onNext]);

  return (
    <AnimatePresence>
      {app && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={`Anteprima di ${app.title}`}>
          <motion.div
            className="absolute inset-0 bg-black/70 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          <motion.div
            key="panel"
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 120 || info.velocity.y > 600) onClose();
            }}
            initial={{ y: "100%", opacity: 0.5 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
            style={{ "--h": categoryHue(app.category) } as CSSProperties}
            className="absolute inset-x-0 bottom-0 flex h-[94dvh] flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-[#0c0c10] shadow-2xl md:inset-6 md:h-auto md:flex-row md:rounded-3xl lg:inset-10"
          >
            {/* Drag handle (mobile only) */}
            <div
              onPointerDown={(e) => dragControls.start(e)}
              className="flex shrink-0 cursor-grab touch-none justify-center pb-1 pt-3 md:hidden"
            >
              <div className="h-1.5 w-10 rounded-full bg-white/20" />
            </div>

            <InfoPanel
              app={app}
              device={device}
              setDevice={setDevice}
              onClose={onClose}
              onPrev={onPrev}
              onNext={onNext}
              onHeaderPointerDown={(e) => dragControls.start(e)}
            />

            <div className="relative min-h-0 flex-1 bg-[radial-gradient(ellipse_at_top,oklch(0.35_0.12_var(--h)/0.35),transparent_70%)] p-3 sm:p-5 md:p-6">
              <ScaledFrame key={`${app.id}-${device}`} app={app} device={device} />
            </div>

            {/* Mobile action bar */}
            <div className="flex shrink-0 gap-2 border-t border-white/10 bg-[#0c0c10] p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
              <NavButton onClick={onPrev} label="App precedente">
                <ChevronLeft className="size-5" />
              </NavButton>
              <OpenButton app={app} className="flex-1" />
              <NavButton onClick={onNext} label="App successiva">
                <ChevronRight className="size-5" />
              </NavButton>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function InfoPanel({
  app,
  device,
  setDevice,
  onClose,
  onPrev,
  onNext,
  onHeaderPointerDown,
}: {
  app: AppLink;
  device: Device;
  setDevice: (d: Device) => void;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onHeaderPointerDown: (e: ReactPointerEvent) => void;
}) {
  const Icon = getIcon(app.icon);

  return (
    <aside className="flex shrink-0 flex-col gap-4 border-white/10 px-4 pb-3 md:w-[340px] md:gap-6 md:border-r md:p-7 lg:w-[380px]">
      <div className="flex items-start gap-4" onPointerDown={(e) => {
        if (window.innerWidth < 768) onHeaderPointerDown(e);
      }}>
        <div className="relative shrink-0">
          <div className="absolute inset-0 rounded-2xl bg-[oklch(0.7_0.2_var(--h))] opacity-50 blur-xl" />
          <div className="relative grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-[oklch(0.72_0.17_var(--h))] to-[oklch(0.5_0.2_calc(var(--h)+40))] text-white ring-1 ring-white/20 md:size-16">
            <Icon className="size-7 md:size-8" strokeWidth={1.75} />
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[oklch(0.82_0.12_var(--h))]">
            {app.category}
          </span>
          <AnimatePresence mode="wait">
            <motion.h2
              key={app.id}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.15 }}
              className="truncate text-xl font-semibold tracking-tight text-white md:text-2xl"
            >
              {app.title}
            </motion.h2>
          </AnimatePresence>
          <p className="truncate font-mono text-xs text-white/40">{hostAndPath(app.url)}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="grid size-10 shrink-0 place-items-center rounded-full bg-white/[0.06] text-white/70 transition-colors hover:bg-white/[0.12] hover:text-white"
          aria-label="Chiudi anteprima"
        >
          <X className="size-5" />
        </button>
      </div>

      <p className="line-clamp-3 text-sm leading-relaxed text-white/65 md:line-clamp-none md:text-[15px]">
        {app.description}
      </p>

      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-white/[0.05] p-1 ring-1 ring-white/10" role="group" aria-label="Formato anteprima">
          {(
            [
              ["mobile", Smartphone, "Mobile"],
              ["desktop", Monitor, "Desktop"],
            ] as const
          ).map(([value, DevIcon, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setDevice(value)}
              aria-pressed={device === value}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors ${
                device === value
                  ? "bg-white text-black"
                  : "text-white/60 hover:text-white"
              }`}
            >
              <DevIcon className="size-3.5" />
              {label}
            </button>
          ))}
        </div>
        <a
          href={app.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-xs text-white/50 transition-colors hover:text-white"
        >
          <ExternalLink className="size-3.5" />
          Nuova scheda
        </a>
      </div>

      {/* Desktop actions */}
      <div className="mt-auto hidden flex-col gap-3 md:flex">
        <OpenButton app={app} />
        <div className="flex gap-2">
          <NavButton onClick={onPrev} label="App precedente" wide>
            <ChevronLeft className="size-4" /> Precedente
          </NavButton>
          <NavButton onClick={onNext} label="App successiva" wide>
            Successiva <ChevronRight className="size-4" />
          </NavButton>
        </div>
        <p className="text-center text-[11px] text-white/30">
          <kbd className="kbd">←</kbd> <kbd className="kbd">→</kbd> per scorrere ·{" "}
          <kbd className="kbd">Esc</kbd> per chiudere
        </p>
      </div>
    </aside>
  );
}

function OpenButton({ app, className = "" }: { app: AppLink; className?: string }) {
  return (
    <a
      href={app.url}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        openApp(app.url);
      }}
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[oklch(0.72_0.17_var(--h))] to-[oklch(0.6_0.2_calc(var(--h)+40))] px-5 text-sm font-semibold text-white shadow-[0_8px_30px_-8px_oklch(0.7_0.2_var(--h)/0.7)] transition-transform active:scale-[0.98] ${className}`}
    >
      Apri {app.title}
      <ArrowUpRight className="size-4" />
    </a>
  );
}

function NavButton({
  onClick,
  label,
  wide,
  children,
}: {
  onClick: () => void;
  label: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`inline-flex min-h-12 items-center justify-center gap-1 rounded-xl bg-white/[0.06] text-sm text-white/70 ring-1 ring-white/10 transition-colors hover:bg-white/[0.1] hover:text-white ${
        wide ? "flex-1 px-3" : "w-12"
      }`}
    >
      {children}
    </button>
  );
}

/** Renders the site in an iframe at a real device width, scaled to fit the box. */
function ScaledFrame({ app, device }: { app: AppLink; device: Device }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [loaded, setLoaded] = useState(false);
  const [slow, setSlow] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ w: width, h: height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    setLoaded(false);
    setSlow(false);
    const t = window.setTimeout(() => setSlow(true), 8000);
    return () => window.clearTimeout(t);
  }, [reloadKey]);

  const deviceWidth = DEVICE_WIDTH[device];
  const scale = size.w ? Math.min(1, size.w / deviceWidth) : 1;
  const frameW = deviceWidth * scale;
  const frameH = size.h;

  return (
    <div ref={boxRef} className="flex h-full w-full items-start justify-center">
      {size.w > 0 && (
        <div
          className={`relative overflow-hidden bg-[#111] shadow-2xl ring-1 ring-white/15 ${
            device === "mobile" ? "rounded-[1.75rem]" : "rounded-xl"
          }`}
          style={{ width: frameW, height: frameH }}
        >
          {device === "desktop" && (
            <div className="flex h-7 items-center gap-1.5 border-b border-white/10 bg-white/[0.04] px-3">
              <span className="size-2.5 rounded-full bg-[#ff5f57]" />
              <span className="size-2.5 rounded-full bg-[#febc2e]" />
              <span className="size-2.5 rounded-full bg-[#28c840]" />
              <span className="ml-2 truncate font-mono text-[10px] text-white/40">
                {hostAndPath(app.url)}
              </span>
            </div>
          )}
          <iframe
            key={reloadKey}
            src={app.url}
            title={`Anteprima di ${app.title}`}
            onLoad={() => setLoaded(true)}
            className="origin-top-left border-0 bg-white"
            style={{
              width: deviceWidth,
              height: (frameH - (device === "desktop" ? 28 : 0)) / scale,
              transform: `scale(${scale})`,
            }}
          />

          <AnimatePresence>
            {!loaded && (
              <motion.div
                initial={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#111] p-6 text-center"
              >
                <Loader2 className="size-6 animate-spin text-[oklch(0.8_0.13_var(--h))]" />
                <p className="text-sm text-white/60">Caricamento anteprima…</p>
                {slow && (
                  <div className="flex flex-col items-center gap-2">
                    <p className="max-w-60 text-xs text-white/40">
                      Ci sta mettendo un po'. Puoi riprovare o aprire direttamente l'app.
                    </p>
                    <button
                      type="button"
                      onClick={() => setReloadKey((k) => k + 1)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.08] px-3 py-2 text-xs text-white/80 hover:bg-white/[0.14]"
                    >
                      <RotateCw className="size-3.5" /> Riprova
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

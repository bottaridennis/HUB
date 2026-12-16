import {
  Archive,
  AudioWaveform,
  Bomb,
  Bookmark,
  Brain,
  Church,
  Dices,
  Droplets,
  Gift,
  LayoutGrid,
  Library,
  Link,
  Map,
  PartyPopper,
  Rabbit,
  Shield,
  ShieldAlert,
  Sparkles,
  Sun,
  User,
  type LucideIcon,
} from "lucide-react";

// Explicit map keeps the bundle small (no `import *` of every Lucide icon).
// To use a new icon in links.json, import it above and add it here.
const icons: Record<string, LucideIcon> = {
  Archive,
  AudioWaveform,
  Bomb,
  Bookmark,
  Brain,
  Church,
  Dices,
  Droplets,
  Gift,
  LayoutGrid,
  Library,
  Map,
  PartyPopper,
  Rabbit,
  Shield,
  ShieldAlert,
  Sparkles,
  Sun,
  User,
};

export function getIcon(name: string): LucideIcon {
  return icons[name] ?? Link;
}

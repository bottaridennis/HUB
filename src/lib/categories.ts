// Each category gets its own hue, used for the icon tile, glow and badge.
const hues: Record<string, number> = {
  Portfolio: 300,
  Giochi: 25,
  Community: 145,
  Produttività: 250,
  Strumenti: 195,
  Creatività: 340,
  Lavoro: 85,
};

export function categoryHue(category: string): number {
  if (category in hues) return hues[category];
  let h = 0;
  for (const c of category) h = (h * 31 + c.charCodeAt(0)) % 360;
  return h;
}

export function hostAndPath(url: string): string {
  try {
    const u = new URL(url);
    return (u.host + u.pathname).replace(/\/$/, "");
  } catch {
    return url;
  }
}

/** Navigate in the same window: keeps iOS standalone PWAs from bouncing to Safari. */
export function openApp(url: string) {
  window.location.href = url;
}

/**
 * Shared asset & navigation paths across all games in the monorepo.
 * - In Vite dev servers (standalone or unified root dev), shared public/ assets are served at '/'.
 * - In production multi-app builds (dist/<game>/index.html), shared public/ assets live once at '../'.
 */
export const ASSET_BASE: string = import.meta.env.DEV ? '/' : '../';

/** Relative path back to the top-level Game Hub from any game app. */
export const HUB_URL: string = import.meta.env.DEV ? '/' : '../';

export function goHub() {
  location.href = HUB_URL;
}

export function goGame(slug: string, query = '') {
  const base = import.meta.env.DEV ? `/${slug}/` : `./${slug}/`;
  location.href = query ? `${base}?${query}` : base;
}

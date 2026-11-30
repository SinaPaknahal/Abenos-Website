/**
 * Colour palettes — the single source of truth for colour.
 * Every component reads colour through CSS custom properties (--c-*),
 * which `applyPalette` writes onto <html>. Add a palette by appending an entry.
 */
export type PaletteTokens = {
  primary: string; // brand / primary actions
  onPrimary: string; // text on primary
  secondary: string; // supporting brand colour
  accent: string; // water highlight — decorative, or text on `deep` only
  bg: string; // page background
  surface: string; // cards, panels
  text: string; // main text
  muted: string; // secondary text
  border: string; // hairlines and dividers
  deep: string; // immersive / dark grounds
  onDeep: string; // text on deep
};

export type Palette = {
  id: string;
  name: string; // Persian display name
  note: string; // one-line intent
  scheme: "light" | "dark";
  tokens: PaletteTokens;
};

export const palettes: Palette[] = [
  {
    id: "abyss",
    name: "اقیانوس ژرف",
    note: "سرمه‌ای عمیق با فیروزه‌ای آبی؛ پیش‌فرض برند",
    scheme: "light",
    tokens: {
      primary: "#0E2A47",
      onPrimary: "#FFFFFF",
      secondary: "#1F5F8B",
      accent: "#14B3C2",
      bg: "#F5F7F9",
      surface: "#FFFFFF",
      text: "#0B1B2B",
      muted: "#4C5B6A",
      border: "#D8DFE6",
      deep: "#0A1C30",
      onDeep: "#E8F1F8",
    },
  },
  {
    id: "steel",
    name: "فولاد صنعتی",
    note: "خاکستری فولادی با آبی صنعتی؛ فنی و خنثی",
    scheme: "light",
    tokens: {
      primary: "#22324A",
      onPrimary: "#FFFFFF",
      secondary: "#5B6B7F",
      accent: "#3B8BE6",
      bg: "#F2F3F5",
      surface: "#FFFFFF",
      text: "#14181F",
      muted: "#525A66",
      border: "#D3D8DE",
      deep: "#161D28",
      onDeep: "#E9EDF2",
    },
  },
  {
    id: "clear",
    name: "آب زلال",
    note: "فیروزه‌ای و سفید؛ تازه و شفاف",
    scheme: "light",
    tokens: {
      primary: "#035E73",
      onPrimary: "#FFFFFF",
      secondary: "#0B7E96",
      accent: "#3CC6D8",
      bg: "#F1F7F8",
      surface: "#FFFFFF",
      text: "#062A33",
      muted: "#45626A",
      border: "#CDE1E5",
      deep: "#04313C",
      onDeep: "#E4F6F8",
    },
  },
  {
    id: "refine",
    name: "پالایش سبز",
    note: "سرمه‌ای با ته‌رنگ سبز؛ پایداری و محیط زیست",
    scheme: "light",
    tokens: {
      primary: "#12324A",
      onPrimary: "#FFFFFF",
      secondary: "#2D6B66",
      accent: "#45A878",
      bg: "#F4F6F3",
      surface: "#FFFFFF",
      text: "#10201C",
      muted: "#4D5C56",
      border: "#D5DDD7",
      deep: "#0D2430",
      onDeep: "#E6F0EC",
    },
  },
  {
    id: "mineral",
    name: "سپید معدنی",
    note: "سفید خالص، گرافیتی و آبی کبالت؛ مینیمال",
    scheme: "light",
    tokens: {
      primary: "#1B1F24",
      onPrimary: "#FFFFFF",
      secondary: "#3E4A57",
      accent: "#2A74D8",
      bg: "#FFFFFF",
      surface: "#F4F5F7",
      text: "#111418",
      muted: "#5A626C",
      border: "#E0E3E7",
      deep: "#111418",
      onDeep: "#F1F3F5",
    },
  },
  {
    id: "night",
    name: "شب پالایشگاه",
    note: "حالت تیره؛ برای نمایش و نمایشگاه",
    scheme: "dark",
    tokens: {
      primary: "#7CC4E4",
      onPrimary: "#06121E",
      secondary: "#4F8DB8",
      accent: "#22D3C5",
      bg: "#0B131C",
      surface: "#121C27",
      text: "#E6EDF3",
      muted: "#94A4B4",
      border: "#243344",
      deep: "#070D14",
      onDeep: "#E6EDF3",
    },
  },
];

export const DEFAULT_PALETTE = "abyss";

export function getPalette(id: string | null | undefined): Palette {
  return palettes.find((p) => p.id === id) ?? palettes[0];
}

const toKebab = (s: string) => s.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());

/** CSS custom properties for a palette, e.g. { "--c-primary": "#0E2A47" }. */
export function paletteVars(p: Palette): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(p.tokens)) out[`--c-${toKebab(k)}`] = v;
  return out;
}

export function applyPalette(el: HTMLElement, p: Palette) {
  for (const [k, v] of Object.entries(paletteVars(p))) el.style.setProperty(k, v);
  el.style.colorScheme = p.scheme;
  el.dataset.palette = p.id;
  el.dataset.scheme = p.scheme;
}

export type DirectionId = "chambers" | "broadsheet" | "sandstone" | "folio";

export interface CreativeDirection {
  id: DirectionId;
  index: string;
  name: string;
  tagline: string;
  fontLabel: string;
  swatches: [string, string, string]; // [canvas, surface, accent]
  isDefault?: boolean;
  isLegacy?: boolean;
}

export const DEFAULT_DIRECTION: DirectionId = "chambers";

export const CREATIVE_DIRECTIONS: CreativeDirection[] = [
  {
    id: "chambers",
    index: "01",
    name: "Modern Chambers",
    tagline: "Crisp international appellate minimalism — upright optical serif & neo-grotesque.",
    fontLabel: "Newsreader + Inter",
    swatches: ["#0B0D0F", "#15191E", "#C6A266"],
    isDefault: true,
  },
  {
    id: "broadsheet",
    index: "02",
    name: "Civic Broadsheet",
    tagline: "Structured Swiss masthead grid with court-brief Baskerville & engineered Plex Sans.",
    fontLabel: "Libre Baskerville + IBM Plex Sans",
    swatches: ["#0A111A", "#132030", "#6FA3D6"],
  },
  {
    id: "sandstone",
    index: "03",
    name: "Architectural Minimal",
    tagline: "Warm contemporary Indian modernism with literary serif & balanced terracotta clay.",
    fontLabel: "Lora + Manrope",
    swatches: ["#12100D", "#1E1914", "#D07C5B"],
  },
  {
    id: "folio",
    index: "04",
    name: "Sovereign Folio (v1)",
    tagline: "Preserved original v1 design direction — archival linen, forest-slate & oxblood.",
    fontLabel: "Cormorant Garamond + Jakarta",
    swatches: ["#101513", "#1A221F", "#CA6E65"],
    isLegacy: true,
  },
];

export function isDirectionId(val: unknown): val is DirectionId {
  return val === "chambers" || val === "broadsheet" || val === "sandstone" || val === "folio";
}

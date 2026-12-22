export type MemberAccentId = "green" | "violet" | "orange" | "red" | "pink" | "yellow";

export type MemberAccent = {
  id: MemberAccentId;
  label: string;
  rgb: string;
  hex: string;
  onPrimaryRgb: string;
};

export const MEMBER_ACCENTS: MemberAccent[] = [
  { id: "green", label: "Lime", rgb: "197 241 53", hex: "#C5F135", onPrimaryRgb: "17 19 23" },
  { id: "violet", label: "Indigo", rgb: "100 116 232", hex: "#6474E8", onPrimaryRgb: "255 255 255" },
  { id: "orange", label: "Amber", rgb: "249 115 22", hex: "#F97316", onPrimaryRgb: "255 255 255" },
  { id: "red", label: "Crimson", rgb: "239 68 68", hex: "#EF4444", onPrimaryRgb: "255 255 255" },
  { id: "pink", label: "Pink", rgb: "236 72 153", hex: "#EC4899", onPrimaryRgb: "255 255 255" },
  { id: "yellow", label: "Gold", rgb: "234 179 8", hex: "#EAB308", onPrimaryRgb: "17 19 23" },
];

export const FLOW_BRIDGE: Record<string, string[]> = {
  "green-violet": ["#C5F135", "#34D399", "#3B82F6", "#6474E8"],
  "violet-orange": ["#6474E8", "#D946EF", "#FB7185", "#F97316"],
  "orange-red": ["#F97316", "#FB7185", "#EF4444"],
  "red-pink": ["#EF4444", "#F43F5E", "#EC4899"],
  "pink-yellow": ["#EC4899", "#FB7185", "#F59E0B", "#EAB308"],
};

export function getMemberAccent(id: MemberAccentId): MemberAccent {
  return MEMBER_ACCENTS.find((a) => a.id === id) ?? MEMBER_ACCENTS[0];
}

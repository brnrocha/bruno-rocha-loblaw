export type RichContent = {
  id: string;
  /** Product row to appear after. Starts at 1 and counts product rows only. */
  afterRow: number;
} & (
  | { type: "promoBanner"; title: string; text: string }
  | { type: "sectionHeader"; title: string }
);

export const richContent: RichContent[] = [
  {
    id: "discover",
    type: "promoBanner",
    afterRow: 2,
    title: "Discover more products",
    text: "Find something new in every category.",
  },
];

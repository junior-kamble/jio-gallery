export const TOTAL_FRAMES = 30;
export const SPACING = 7.4;

export const CAPTIONS = Array.from({ length: TOTAL_FRAMES }, (_, i) => ({
  title: `Winter Memory ${String(i + 1).padStart(2, "0")}`,
  date: "December 2026"
}));
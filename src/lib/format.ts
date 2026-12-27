export const money = (value: number | null | undefined) =>
  value == null ? "–" : `$${value.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

export const size = (value: number | null | undefined) => {
  if (value == null) return "–";
  if (value >= 1_000_000) return `$${+(value / 1_000_000).toFixed(2)}M`;
  return value >= 1000 ? `$${+(value / 1000).toFixed(1)}K` : `$${value}`;
};

export const percent = (value: number | null | undefined) => (value == null ? "–" : `${value}%`);

export const day = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

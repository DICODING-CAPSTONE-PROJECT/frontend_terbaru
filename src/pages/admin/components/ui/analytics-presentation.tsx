import type { TooltipProps } from "recharts";

export function Explanation({ children }: { children: React.ReactNode }) {
  return (
    <details className="mt-2 text-xs">
      <summary className="w-fit cursor-pointer font-medium">Cara membaca</summary>
      <p className="mt-2">{children}</p>
    </details>
  );
}

export const chartLegend = { iconSize: 11, wrapperStyle: { paddingTop: 8 } };

export const chartTooltip = {
  contentStyle: {
    backgroundColor: "var(--card)",
    border: "1px solid var(--border)",
    color: "var(--foreground)",
    borderRadius: 8,
    padding: "10px 14px",
    boxShadow: "0 8px 24px rgba(24, 20, 15, 0.12)",
    whiteSpace: "normal",
  },
  itemStyle: { color: "var(--foreground)", fontSize: 13 },
  labelStyle: { color: "var(--foreground)", fontWeight: 600, marginBottom: 4 },
  cursor: { fill: "rgba(107, 29, 47, 0.08)", stroke: "var(--chart-tick)" },
} satisfies Partial<TooltipProps<number, string>>;

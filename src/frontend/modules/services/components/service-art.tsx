// Give each service its own pastel wash and flowing ribbon motif, matching the Courses cards.
export const visuals: Record<string, { accent: string; path: string }> = {
  counselling: {
    accent: "#a8ccff",
    path: "M-30 245 Q105 10 175 155 T395 30",
  },
  selection: {
    accent: "#ffac6f",
    path: "M-15 170 C165 -45 120 315 390 75",
  },
  admission: {
    accent: "#88d8ce",
    path: "M-15 225 L130 68 L245 190 L395 10",
  },
  "scholarship-guidance": {
    accent: "#f7b7d2",
    path: "M-25 195 Q95 255 185 110 T395 65",
  },
  visa: {
    accent: "#b8c4ff",
    path: "M-20 120 C110 265 240 -25 390 155",
  },
  departure: {
    accent: "#9cdbd0",
    path: "M-25 250 Q140 165 225 90 T395 -10",
  },
  loans: {
    accent: "#ffd09a",
    path: "M-20 155 Q120 15 195 155 T395 120",
  },
  insurance: {
    accent: "#b9d8ff",
    path: "M-20 215 C90 40 250 255 390 45",
  },
  payments: {
    accent: "#c6c4f7",
    path: "M-25 90 Q110 210 230 95 T395 195",
  },
};

export function CardArt({ path }: { path: string }) {
  return (
    <svg
      className="serviceArt"
      viewBox="0 0 360 250"
      preserveAspectRatio="none"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      {Array.from({ length: 22 }, (_, i) => (
        <path
          key={i}
          d={path}
          transform={`translate(0 ${i * 3.8}) rotate(${(i - 11) * 1.4} 180 150)`}
        />
      ))}
    </svg>
  );
}

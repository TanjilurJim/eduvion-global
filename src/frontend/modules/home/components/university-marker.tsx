import { Button } from "@/frontend/shared/components/ui/button";
import { cities, type City } from "../content/universities";

type MarkerProps = {
  city: City;
  count: number;
  order: number;
  x: number;
  y: number;
  active: boolean;
  onPreview: (city: City | null) => void;
  onSelect: () => void;
};

export function UniversityMarker({
  city,
  count,
  order,
  x,
  y,
  active,
  onPreview,
  onSelect,
}: MarkerProps) {
  const label = cities[city];
  return (
    <div
      className="cityMarker"
      data-active={active}
      style={{ animationDelay: `${0.48 + order * 0.1}s` }}
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path
          d={`M${x} ${y} Q${x} ${label.y} ${label.x} ${label.y}`}
          fill="none"
          stroke="currentColor"
          strokeDasharray="3 4"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <Button
        variant="unstyled"
        className="cityLabel"
        style={{ left: label.x + "%", top: label.y + "%" }}
        aria-pressed={active}
        aria-label={`${city}, ${count} ${count === 1 ? "university" : "universities"}`}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") onPreview(city);
        }}
        onPointerLeave={() => onPreview(null)}
        onClick={onSelect}
      >
        <span
          className="cityDot"
          aria-hidden="true"
          style={{
            left: `calc(50% + ${x - label.x}cqw)`,
            top: `calc(50% + ${y - label.y}cqh)`,
          }}
        />
        {city} {count > 1 && <span className="cityCount">{count}</span>}
      </Button>
    </div>
  );
}

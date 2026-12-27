// @vitest-environment jsdom
import { afterEach, expect, it } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { useSwipe } from "@/frontend/shared/hooks/use-swipe";
afterEach(cleanup);

// Exercise pointer handling through a DOM surface without loading GSAP.
function Slider() {
  const { active, swipe } = useSwipe(4);
  return (
    <div {...swipe} data-testid="surface">
      {active}
      <button>Country</button>
    </div>
  );
}

// Cover wraparound and the exact boundary that protects ordinary vertical scrolling.
it.each([
  [-80, 0, 1],
  [80, 0, 3],
  [45, 0, 0],
  [60, 70, 0],
])("drag %i by %i selects %i", (x, y, expected) => {
  const surface = render(<Slider />).getByTestId("surface");
  surface.setPointerCapture = () => {};
  fireEvent.pointerDown(surface, {
    isPrimary: true,
    button: 0,
    clientX: 0,
    clientY: 0,
  });
  fireEvent.pointerUp(surface, { isPrimary: true, clientX: x, clientY: y });
  expect(surface.textContent).toBe(expected + "Country");
});

// Controls inside a swipe area must remain independently clickable.
it("ignores button gestures and cancelled swipes", () => {
  const view = render(<Slider />);
  const surface = view.getByTestId("surface");
  surface.setPointerCapture = () => {};
  const down = { isPrimary: true, button: 0, clientX: 90 };
  fireEvent.pointerDown(view.getByRole("button"), down);
  fireEvent.pointerUp(surface, { isPrimary: true, clientX: 0 });
  expect(surface.textContent).toBe("0Country");
  fireEvent.pointerDown(surface, down);
  fireEvent.pointerCancel(surface);
  fireEvent.pointerUp(surface, { isPrimary: true, clientX: 0 });
  expect(surface.textContent).toBe("0Country");
});

// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { Button } from "@/frontend/shared/components/ui/button";
import { PageBanner } from "@/frontend/shared/components/common/page-banner";

afterEach(cleanup);

it("keeps the banner actions as links with the existing animation classes", () => {
  const view = render(
    <PageBanner label="Guide" title="Study" href="/about" linkLabel="About">
      Introduction
    </PageBanner>,
  );
  const contact = view.getByRole("link", { name: "Talk to a counsellor" });
  expect(contact.getAttribute("href")).toBe("#contact");
  expect(contact.className).toBe("cta waveBtn");
  const secondary = view.getByRole("link", { name: "About" });
  expect(secondary.getAttribute("href")).toBe("/about");
  expect(secondary.className).toBe("more");
  expect(view.queryByRole("button")).toBeNull();
});

it("composes classes and keeps native disabled and click behavior", () => {
  const onClick = vi.fn();
  const view = render(
    <Button disabled className="extra" onClick={onClick}>Save</Button>,
  );
  const button = view.getByRole("button");
  expect(button.className).toBe("cta extra");
  fireEvent.click(button);
  expect(onClick).not.toHaveBeenCalled();
  view.rerender(<Button variant="unstyled" onClick={onClick}>Save</Button>);
  expect(button.className).toBe("");
  fireEvent.click(button);
  expect(onClick).toHaveBeenCalledOnce();
});

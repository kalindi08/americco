import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { Button } from "../../components/ui/button";

it("renders one native focus target when composed with an anchor", () => {
  const markup = renderToStaticMarkup(
    <Button asChild>
      <a href="#status">View status</a>
    </Button>,
  );
  expect(markup).toContain('href="#status"');
  expect(markup).toContain("View status");
  expect(markup).not.toContain("<button");
});
it("preserves disabled state on a button", () => {
  expect(renderToStaticMarkup(<Button disabled>Checking</Button>)).toContain(
    "disabled",
  );
});

import { expect, it } from "vitest";
import {
  dockMotion,
  dockTargets,
  influence,
  springStep,
} from "../../features/home/dock";

it("magnifies the nearest dock item and a smaller neighbour", () => {
  expect(influence(0)).toBe(1);
  expect(influence(dockMotion.radius)).toBe(0);
  const centre = dockTargets(0, false);
  const neighbour = dockTargets(112, false);
  expect(centre.scale).toBeCloseTo(dockMotion.hoverScale);
  expect(centre.lift).toBe(dockMotion.lift);
  expect(neighbour.scale).toBeGreaterThanOrEqual(1.03);
  expect(neighbour.scale).toBeLessThanOrEqual(1.06);
  expect(neighbour.scale).toBeLessThan(centre.scale);
  expect(neighbour.lift).toBeGreaterThan(0);
  expect(neighbour.lift).toBeLessThan(centre.lift);
});

it("keeps tap feedback smaller than the resting item", () => {
  expect(dockTargets(0, true).scale).toBeCloseTo(
    dockMotion.hoverScale * dockMotion.tapScale,
  );
});

it("springs toward the target without jumping there in one step", () => {
  const [value, velocity] = springStep(1, 0, 1.15, 1 / 60);
  expect(value).toBeGreaterThan(1);
  expect(value).toBeLessThan(1.15);
  expect(velocity).toBeGreaterThan(0);
});

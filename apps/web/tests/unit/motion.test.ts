import { describe, expect, it } from "vitest";
import { motionMs } from "../../features/motion/tokens";

describe("CLIENT-P9-2 motion tokens", () => {
  it("keeps the phase timing ranges", () => {
    expect(motionMs.press).toBeGreaterThanOrEqual(120);
    expect(motionMs.press).toBeLessThanOrEqual(180);
    expect(motionMs.focus).toBeGreaterThanOrEqual(180);
    expect(motionMs.focus).toBeLessThanOrEqual(220);
    expect(motionMs.check).toBeGreaterThanOrEqual(200);
    expect(motionMs.check).toBeLessThanOrEqual(250);
    expect(motionMs.counter).toBe(250);
    expect(motionMs.accordion).toBeGreaterThanOrEqual(300);
    expect(motionMs.accordion).toBeLessThanOrEqual(350);
    expect(motionMs.tab).toBeGreaterThanOrEqual(250);
    expect(motionMs.tab).toBeLessThanOrEqual(350);
    expect(motionMs.modal).toBeGreaterThanOrEqual(300);
    expect(motionMs.modal).toBeLessThanOrEqual(400);
    expect(motionMs.section).toBeGreaterThanOrEqual(400);
    expect(motionMs.section).toBeLessThanOrEqual(500);
    expect(motionMs.hoverZoom).toBe(500);
    expect(motionMs.stagger).toBeGreaterThanOrEqual(40);
    expect(motionMs.stagger).toBeLessThanOrEqual(70);
  });
});

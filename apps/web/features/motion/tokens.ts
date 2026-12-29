export const motionMs = {
  press: 150,
  focus: 200,
  check: 220,
  counter: 250,
  icon: 240,
  accordion: 320,
  tab: 300,
  modal: 340,
  sheet: 360,
  section: 450,
  image: 500,
  hoverZoom: 500,
  stagger: 55,
} as const;

export const motionEase = "cubic-bezier(0.22, 1, 0.36, 1)";

export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export const actionDockMotion = {
  hoverScale: 1.12,
  neighbour: 1.05,
  lift: 4,
  tapScale: 0.96,
  stiffness: 340,
  damping: 26,
  radius: 120,
  rotateMs: 3000,
  restoreMs: 900,
} as const;

export function influence(distance: number, radius = actionDockMotion.radius) {
  const gap = Math.abs(distance);
  if (gap >= radius) return 0;
  const t = 1 - gap / radius;
  return t * t * (3 - 2 * t);
}

export function actionDockTargets(distance: number, pressed: boolean) {
  const amount = influence(distance);
  const scale = 1 + (actionDockMotion.hoverScale - 1) * amount;
  return {
    scale: pressed ? scale * actionDockMotion.tapScale : scale,
    lift: actionDockMotion.lift * amount,
  };
}

export function neighbourScale(distance: number) {
  const amount = influence(distance);
  return 1 + (actionDockMotion.neighbour - 1) * amount;
}

export { settled, springStep } from "../home/dock";

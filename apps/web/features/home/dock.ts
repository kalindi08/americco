export const dockMotion = {
  hoverScale: 1.15,
  lift: 12,
  tapScale: 0.96,
  stiffness: 300,
  damping: 20,
  radius: 176,
} as const;

export function influence(
  distance: number,
  radius: number = dockMotion.radius,
) {
  const gap = Math.abs(distance);
  if (gap >= radius) return 0;
  const t = 1 - gap / radius;
  return t * t * (3 - 2 * t);
}

export function dockTargets(distance: number, pressed: boolean) {
  const amount = influence(distance);
  const scale = 1 + (dockMotion.hoverScale - 1) * amount;
  return {
    scale: pressed ? scale * dockMotion.tapScale : scale,
    lift: dockMotion.lift * amount,
  };
}

export function springStep(
  value: number,
  velocity: number,
  target: number,
  dt: number,
  stiffness: number = dockMotion.stiffness,
  damping: number = dockMotion.damping,
) {
  const accel = -stiffness * (value - target) - damping * velocity;
  const nextVelocity = velocity + accel * dt;
  return [value + nextVelocity * dt, nextVelocity] as const;
}

export function settled(value: number, velocity: number, target: number) {
  return Math.abs(value - target) < 0.001 && Math.abs(velocity) < 0.001;
}

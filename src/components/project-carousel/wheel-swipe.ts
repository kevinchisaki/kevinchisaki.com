/** Silence that ends a trackpad gesture, inertia included. */
const QUIET_MS = 120;
/** Ignores the sideways drift of a mostly vertical scroll. */
const MIN_DELTA = 4;

type WheelSample = { deltaX: number; time: number };

/**
 * Turns a stream of sideways wheel events into single steps. A trackpad keeps
 * sending events while a swipe coasts, so after a step this waits for quiet,
 * or for the speed to pick up again once it has clearly died down.
 */
export function createWheelSwipe(): (sample: WheelSample) => -1 | 0 | 1 {
  let lastTime = -Infinity;
  let peak = 0;
  let floor = 0;
  let stepped = false;

  return ({ deltaX, time }) => {
    const speed = Math.abs(deltaX);
    const isNewGesture = time - lastTime > QUIET_MS;
    const isSecondSwipe = floor < peak / 3 && speed > floor * 3 + 10;
    lastTime = time;

    if (isNewGesture || isSecondSwipe) {
      stepped = false;
      peak = floor = speed;
    } else if (speed > peak) {
      peak = floor = speed;
    } else {
      floor = Math.min(floor, speed);
    }

    if (stepped || speed < MIN_DELTA) return 0;
    stepped = true;
    return deltaX > 0 ? 1 : -1;
  };
}

/** Seconds a flick keeps going before the coin starts to settle. */
const CARRY = 0.9

/** Where a coin stops, in degrees: on the face nearest to where its speed would carry it. */
export function restingTurn(degrees: number, velocity: number): number {
  return Math.round((degrees + velocity * CARRY) / 180) * 180
}

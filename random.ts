// Numerical Recipes LCG, using 32-bit arithmetic for repeatable browser runs.
export function randomStream(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

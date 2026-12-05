// Geometry of the 3D project ring (see src/components/ProjectsRing.vue).
// Angles are in degrees. Card i sits at i * step around the ring; turning the
// ring to `angle` brings the card at that angle to the front.

// Empty space between two neighbouring cards, as a share of the card width.
const GAP = 0.08
// Even with two or three cards, keep them this far from the axis.
const MIN_RADIUS = 0.62

/** Degrees between two neighbouring cards. */
export function stepAngle(count) {
  return count > 0 ? 360 / count : 0
}

/**
 * Distance from the axis to each card, as a multiple of the card width.
 * It grows with the number of cards, so that more projects never overlap.
 */
export function radiusFactor(count) {
  if (count < 2) return 0
  return Math.max((0.5 + GAP) / Math.tan(Math.PI / count), MIN_RADIUS)
}

/** Ring angle of the card closest to `angle`. */
export function snapAngle(angle, count) {
  const step = stepAngle(count)
  return step ? Math.round(angle / step) * step : 0
}

/** Index of the card facing the visitor when the ring is turned to `angle`. */
export function frontIndex(angle, count) {
  if (count < 1) return 0
  const index = Math.round(angle / stepAngle(count)) % count
  return (index + count) % count
}

/** Ring angle that shows card `index` in front, reached by the shortest turn from `from`. */
export function angleFor(index, from, count) {
  const base = index * stepAngle(count)
  return base + Math.round((from - base) / 360) * 360
}

/** How much card `index` faces the visitor: 1 straight on, 0 side-on or turned away. */
export function facing(index, angle, count) {
  const radians = ((index * stepAngle(count) - angle) * Math.PI) / 180
  return Math.max(0, Math.cos(radians))
}

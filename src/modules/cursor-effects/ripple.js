// Expanding ring brightness on click (0–1)

const DURATION = 1500
const MAX_RIPPLES = 10

const ripples = []

// Active ripple parameters, recalculated once per frame instead of once per cell.
let cachedTime = -Infinity
let active = []

function frameRipples(time, a) {
  if (time === cachedTime) return active
  cachedTime = time

  const next = []
  let write = 0
  for (let i = 0; i < ripples.length; i++) {
    const r = ripples[i]
    const age = time - r.t
    if (age < 0 || age > DURATION) continue

    // Keep only ripples that are still alive.
    ripples[write++] = r

    const radius = age * 0.08
    const rw = 0.5 + age * 0.002
    next.push({
      x: r.x,
      y: r.y,
      radius,
      rw,
      invRw: 1 / rw,
      fade: 1 - age / DURATION,
      reach: radius + rw,
    })
  }
  ripples.length = write
  active = next
  return active
}

export function ripple(coord, context, a) {
  const activeRipples = frameRipples(context.time, a)
  if (activeRipples.length === 0) return 0

  let val = 0
  for (let i = 0; i < activeRipples.length; i++) {
    const r = activeRipples[i]
    const dx = coord.x - r.x
    // Skip cells outside the ripple's bounding box before paying for sqrt.
    if (dx > r.reach || dx < -r.reach) continue
    const dy = (coord.y - r.y) / a
    if (dy > r.reach || dy < -r.reach) continue

    const dist = Math.sqrt(dx * dx + dy * dy)
    const ring = Math.abs(dist - r.radius)
    if (ring >= r.rw) continue

    const ripp = (1 - ring * r.invRw) * r.fade
    if (ripp > val) val = ripp
  }
  return val
}

export function addRipple(x, y, time) {
  if (ripples.length >= MAX_RIPPLES) ripples.shift()
  ripples.push({ x, y, t: time })
}

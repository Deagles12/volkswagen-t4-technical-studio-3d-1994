// Lumped teaching model. Resistances and source voltages are illustrative.
export function solve(circuit: string, fault: string, load: number) {
  const charging = circuit === 'alternator',
    motor = circuit === 'starter',
    light = circuit === 'headlightL'
  const fuse = charging || motor ? 0 : light ? 10 : 15
  const demand = Math.min(1, Math.max(0, load))
  const failed = charging && fault === 'failed'
  const source = charging ? (failed ? 0 : 14.2) : 12.6
  const emf = charging ? 12.5 : 0
  const lead =
    (charging ? 0.018 : motor ? 0.008 : 0.06) +
    (fault === 'oxidation' ? (motor || charging ? 0.08 : 1.5) : 0)
  const ground =
    (motor || charging ? 0.005 : 0.03) + (fault === 'ground' ? (motor || charging ? 0.14 : 2) : 0)
  const resistance = (charging ? 0.045 : motor ? 0.055 : light ? 2.65 : 6) / demand
  const short = fault === 'short'
  const overload = fault === 'overload'
  const blocked = !fuse && (short || overload)
  const peak = short ? source / (lead + 0.015) : overload ? source / (lead + ground + 0.3) : 0
  const blown = fuse > 0 && peak > fuse
  const disconnected = fault === 'open' || blown || failed || blocked
  const current = disconnected || !demand ? 0 : (source - emf) / (lead + ground + resistance)
  const feed = disconnected ? emf : source - current * lead
  const drop = current * ground
  const voltage = feed - drop
  return {
    lead,
    ground,
    resistance,
    current,
    voltage,
    fuse,
    blown,
    blocked,
    peak,
    source,
    drop,
    feed,
    disconnected,
    points: [source, feed, drop, 0],
    power: current * voltage,
  }
}

// Isolated harness. A—B—C—D has no D—A supply path.
// A short adds B—D in parallel with the load and its return.
export function resistanceBetween(circuit: string, fault: string, load: number, i: number, j: number) {
  if (i === j) return 0
  const { lead, ground, resistance, blown } = solve(circuit, fault, load)
  const [a, b] = i < j ? [i, j] : [j, i]
  const feed = fault === 'open' || blown ? Infinity : lead
  const device = circuit === 'alternator' ? Infinity : fault === 'overload' ? 0.3 : resistance
  const shunt = fault === 'short' ? 0.015 : Infinity
  const parallel = (u: number, v: number) => 1 / (1 / u + 1 / v)
  if (b === 1) return feed
  if (a === 2) return parallel(ground, device + shunt)
  return (
    (a === 0 ? feed : 0) +
    (b === 2 ? parallel(device, ground + shunt) : parallel(shunt, device + ground))
  )
}

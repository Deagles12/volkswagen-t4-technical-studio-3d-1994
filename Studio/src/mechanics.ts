import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { archivedFuseRatings } from './archivalWiring.ts'

type V = [number, number, number]
type Controls = {
  rpm: number
  brake: number
  steer: number
  bump: number
  clutch: number
  gear: number
  start: boolean
  load: number
}
const steel = 0xa1b2bf,
  iron = 0x495869,
  dark = 0x202934,
  black = 0x131b22,
  gold = 0xd9a156,
  red = 0xcd483e,
  blue = 0x348bba,
  teal = 0x289d9b,
  al = 0xcdd6db
const pi = Math.PI,
  tau = 2 * pi,
  up = new T.Vector3(0, 1, 0)
export function mechanics(cylinders: number) {
  const group = new T.Group()
  const parts: Record<string, T.Group> = {}
  function node(p: T.Group, x = 0, y = 0, z = 0) {
    const g = new T.Group()
    g.position.set(x, y, z)
    p.add(g)
    return g
  }
  for (const key of 'engine head crank camshaft timing clutch gearbox driveshaft suspensionF suspensionR rack brakesF brakesR tank fuelLine radiator coolant pump exhaust battery alternator starter fuses relay airFilter'.split(
    ' ',
  )) {
    const g = node(group)
    g.name = key
    parts[key] = g
  }
  function mesh(p: T.Group, geo: T.BufferGeometry, c: number, x: number, y: number, z: number) {
    const m = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({
        color: c,
        metalness: [steel, iron, gold, al].includes(c) ? 0.57 : 0.16,
        roughness: c === black ? 0.75 : 0.42,
      }),
    )
    m.position.set(x, y, z)
    p.add(m)
    return m
  }
  const box = (
    p: T.Group,
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
  ) => mesh(p, r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d), c, x, y, z)
  function cyl(
    p: T.Group,
    c: number,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    axis = 'z',
    n = 24,
  ) {
    const m = mesh(p, new T.CylinderGeometry(r, r, h, n), c, x, y, z)
    if (axis === 'z') m.rotation.x = pi / 2
    if (axis === 'x') m.rotation.z = pi / 2
    return m
  }
  function span(m: T.Mesh, a: V, b: V) {
    const v = new T.Vector3(...b).sub(new T.Vector3(...a))
    m.position.set(...a).addScaledVector(v, 0.5)
    m.scale.y = v.length()
    m.quaternion.setFromUnitVectors(up, v.normalize())
  }
  function bar(p: T.Group, c: number, r: number, a: V, b: V) {
    const m = cyl(p, c, 0, 0, 0, r, 1, 'y', 12)
    span(m, a, b)
    m.userData.link = true
    return m
  }
  function pipe(p: T.Group, c: number, r: number, ...coords: V[]) {
    const path = new T.CatmullRomCurve3(coords.map((v) => new T.Vector3(...v)))
    return mesh(p, new T.TubeGeometry(path, coords.length * 5, r, 9), c, 0, 0, 0)
  }
  function ring(p: T.Group, c: number, x: number, y: number, z: number, r: number, t: number) {
    return mesh(p, new T.TorusGeometry(r, t, 8, 36), c, x, y, z)
  }
  const {
    engine,
    head,
    crank,
    camshaft,
    timing,
    clutch,
    gearbox,
    driveshaft,
    suspensionF,
    suspensionR,
    rack,
    brakesF,
    brakesR,
    tank,
    fuelLine,
    radiator,
    coolant,
    pump,
    exhaust,
    battery,
    alternator,
    starter,
    fuses,
    relay,
    airFilter,
  } = parts
  const animations: ((angle: number, c: Controls) => void)[] = []
  const N = cylinders === 4 ? 4 : 5,
    order = N === 4 ? [1, 3, 4, 2] : [1, 2, 4, 5, 3]
  const X = -1.74,
    Y = 0.46,
    end = 0.115,
    L = N * 0.094,
    Z = end - L / 2,
    front = end - L
  const shaft = node(crank, X, Y, Z),
    cam = node(camshaft, X, 0.799, Z)
  const radius = 0.04775,
    rod = 0.147
  // Open inspection side leaves the crank throws and piston skirts visible.
  box(engine, iron, X + 0.077, 0.575, Z, 0.042, 0.31, L, 0.009)
  box(engine, dark, X, 0.353, Z, 0.2, 0.091, L, 0.023)
  box(engine, steel, X, 0.399, Z, 0.219, 0.014, L + 0.013)
  box(engine, black, X, 0.31, Z, 0.15, 0.01, L - 0.04)
  for (const s of [-1, 1]) {
    box(head, steel, X + s * 0.066, 0.747, Z, 0.039, 0.068, L + 0.01, 0.006)
    box(head, iron, X + s * 0.066, 0.785, Z, 0.04, 0.01, L + 0.02)
    box(engine, iron, X + s * 0.064, 0.69, Z, 0.03, 0.04, L, 0.005)
  }
  cyl(cam, steel, 0, 0, 0, 0.015, L + 0.064)
  for (let i = 0; i <= N; i++) {
    const z = front + i * 0.094
    box(engine, iron, X, 0.554, z, 0.161, 0.309, 0.008, 0.003)
    cyl(shaft, steel, 0, 0, z - Z, 0.025, 0.032)
    cyl(camshaft, iron, X, 0.799, z, 0.024, 0.013)
    for (const s of [-1, 1]) cyl(head, gold, X + s * 0.065, 0.795, z, 0.008, 0.012, 'y', 6)
  }
  for (let i = 0; i < N; i++) {
    const z = front + 0.094 * (i + 0.5),
      phase = (-2 * tau * order.indexOf(i + 1)) / N
    const throwGroup = node(shaft, 0, 0, z - Z)
    throwGroup.rotation.z = phase
    cyl(throwGroup, gold, 0, radius, 0, 0.017, 0.048)
    for (const s of [-1, 1]) {
      box(throwGroup, iron, 0, 0.006, 0.026 * s, 0.044, 0.122, 0.017, 0.008)
      cyl(throwGroup, steel, 0, -0.028, s * 0.026, 0.037, 0.019)
    }
    const p = node(group)
    p.name = 'piston' + (i + 1)
    const slug = node(p, X, 0, z),
      link = node(p, X, Y, z)
    cyl(slug, al, 0, 0.009, 0, 0.03975, 0.059, 'y')
    for (const y of [0.016, 0.025, 0.032]) cyl(slug, dark, 0, y, 0, 0.0401, 0.003, 'y')
    cyl(slug, iron, 0, 0, 0, 0.011, 0.081)
    cyl(slug, iron, 0, 0.0385, 0, 0.018, 0.001, 'y')
    box(link, steel, 0, rod / 2, 0, 0.021, rod, 0.019, 0.004)
    box(link, iron, 0, rod / 2, 0, 0.012, 0.102, 0.02)
    cyl(link, steel, 0, 0, 0, 0.025, 0.027)
    cyl(link, gold, 0, 0, 0, 0.016, 0.029)
    ring(engine, steel, X, 0.703, z, 0.043, 0.003).rotation.x = pi / 2
    animations.push((angle) => {
      const a = angle + phase,
        dx = -radius * Math.sin(a),
        dy = radius * Math.cos(a)
      slug.position.y = Y + dy + Math.sqrt(rod ** 2 - dx ** 2)
      link.position.set(X + dx, Y + dy, z)
      link.rotation.z = Math.asin(dx / rod)
    })
    for (const s of [-1, 1]) {
      const vz = z + s * 0.019,
        peak = s < 0 ? 0.75 * pi : 1.25 * pi
      const lobe = node(cam, 0, 0, vz - Z)
      lobe.rotation.z = phase / 2 - peak
      cyl(lobe, iron, 0, -0.006, 0, 0.02, 0.022)
      const valve = node(head, X, 0.711, vz)
      cyl(valve, steel, 0, 0.032, 0, 0.004, 0.063, 'y')
      cyl(valve, al, 0, 0, 0, 0.015, 0.005, 'y')
      cyl(valve, gold, 0, 0.068, 0, 0.011, 0.008, 'y')
      for (let j = 0; j < 6; j++)
        ring(valve, iron, 0, 0.022 + 0.006 * j, 0, 0.009, 0.0017).rotation.x = pi / 2
      animations.push((a) => {
        valve.position.y = 0.711 - 0.009 * Math.max(0, Math.cos((a + phase) / 2 - peak) * 2 - 1)
      })
    }
    pipe(
      exhaust,
      iron,
      0.018,
      [X + 0.08, 0.741, z],
      [X + 0.14, 0.714, z],
      [X + 0.156, 0.611, Z + (z - Z) * 0.56],
    )
    pipe(
      fuelLine,
      gold,
      0.0035,
      [-1.924, 0.68, Z + i * 0.01],
      [-1.9, 0.784, z],
      [-1.821, 0.783, z],
      [-1.806, 0.735, z],
    )
    cyl(head, gold, -1.807, 0.78, z, 0.009, 0.045, 'y', 6)
  }
  function pulley(p: T.Group, x: number, y: number, z: number, r: number, speed: number) {
    const g = node(p, x, y, z)
    cyl(g, iron, 0, 0, 0, r, 0.029)
    cyl(g, steel, 0, 0, -0.016, r * 0.83, 0.005)
    cyl(g, gold, 0, 0, -0.022, r * 0.26, 0.01, 'z', 6)
    for (let i = 0; i < 6; i++)
      cyl(
        g,
        i ? dark : gold,
        r * 0.55 * Math.sin((i * pi) / 3),
        r * 0.55 * Math.cos((i * pi) / 3),
        -0.02,
        r * 0.13,
        0.005,
      )
    animations.push((a) => {
      g.rotation.z = a * speed
    })
  }
  const tz = front - 0.019
  pulley(timing, X, Y, tz, 0.04, 1)
  pulley(timing, X, 0.799, tz, 0.08, 0.5)
  function belt(x: number, y: number, r: number, u: number, v: number, h: number, z: number) {
    const path = new T.Shape(),
      d = Math.atan2(v - y, u - x),
      offset = Math.acos((r - h) / Math.hypot(u - x, v - y))
    path.absarc(x, y, r, d + offset, d + tau - offset, false)
    path.absarc(u, v, h, d - offset, d + offset, false)
    path.closePath()
    const points = path.getPoints(22)
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i]
      box(
        timing,
        black,
        (a.x + b.x) / 2,
        (a.y + b.y) / 2,
        z,
        a.distanceTo(b) + 0.001,
        0.008,
        0.023,
      ).rotation.z = Math.atan2(b.y - a.y, b.x - a.x)
    }
  }
  belt(X, Y, 0.043, X, 0.799, 0.083, tz)
  cyl(fuelLine, steel, -1.924, 0.67, Z, 0.051, 0.148)
  box(fuelLine, iron, -1.924, 0.71, Z, 0.097, 0.061, 0.115, 0.01)
  cyl(fuelLine, gold, -1.924, 0.67, Z + 0.082, 0.031, 0.032)
  cyl(pump, iron, X, 0.54, front, 0.049, 0.06)
  const rotor = node(pump, X, 0.54, front - 0.036)
  cyl(rotor, steel, 0, 0, 0, 0.038, 0.009)
  for (let i = 0; i < 6; i++)
    box(
      rotor,
      teal,
      0.022 * Math.cos((i * pi) / 3),
      0.022 * Math.sin((i * pi) / 3),
      -0.007,
      0.028,
      0.006,
      0.006,
    ).rotation.z = (i * pi) / 3
  animations.push((a) => {
    rotor.rotation.z = a
  })
  cyl(alternator, steel, -1.97, 0.57, front + 0.062, 0.064, 0.116)
  for (let i = 0; i < 12; i++)
    box(
      alternator,
      iron,
      -1.97 + 0.061 * Math.cos((i * pi) / 6),
      0.57 + 0.061 * Math.sin((i * pi) / 6),
      front + 0.062,
      0.009,
      0.009,
      0.085,
    )
  pulley(alternator, -1.97, 0.57, tz - 0.044, 0.033, 2)
  pulley(timing, X, Y, tz - 0.044, 0.066, 1)
  belt(X, Y, 0.068, -1.97, 0.57, 0.035, tz - 0.044)
  cyl(starter, iron, -1.93, 0.47, 0.226, 0.049, 0.18)
  cyl(starter, gold, -1.93, 0.528, 0.226, 0.023, 0.12)
  cyl(starter, steel, -1.93, 0.47, 0.157, 0.053, 0.029)
  const pinion = node(starter, -1.93, 0.47, 0.14)
  cyl(pinion, steel, 0, 0, 0, 0.04, 0.03)
  for (let i = 0; i < 10; i++)
    box(
      pinion,
      gold,
      0.042 * Math.cos((i * tau) / 10),
      0.042 * Math.sin((i * tau) / 10),
      0,
      0.009,
      0.014,
      0.026,
    ).rotation.z = (i * tau) / 10
  animations.push((a, c) => {
    pinion.position.z = c.start ? end + 0.031 : 0.122
    if (c.start) pinion.rotation.z = -a * 2.4
  })
  const fly = node(clutch, X, Y, end + 0.031),
    disc = node(clutch, X, Y, end + 0.067)
  cyl(fly, steel, 0, 0, 0, 0.14, 0.045)
  cyl(disc, iron, 0, 0, 0, 0.12, 0.025)
  for (let i = 0; i < 24; i++) {
    box(
      fly,
      iron,
      0.14 * Math.cos((i * pi) / 12),
      0.14 * Math.sin((i * pi) / 12),
      0,
      0.011,
      0.021,
      0.031,
    ).rotation.z = (i * pi) / 12
    box(
      disc,
      gold,
      0.071 * Math.cos((i * pi) / 12),
      0.071 * Math.sin((i * pi) / 12),
      0.015,
      0.069,
      0.009,
      0.01,
    ).rotation.z = (i * pi) / 12
  }
  const input = node(gearbox, X, Y, 0),
    output = node(gearbox, X + 0.136, Y, 0)
  for (const g of [input, output]) cyl(g, steel, 0, 0, 0.355, 0.017, 0.349)
  for (let i = 0; i < 5; i++) {
    const r = 0.04 + i * 0.011,
      z = 0.243 + i * 0.059
    for (const [g, h] of [
      [input, r],
      [output, 0.136 - r],
    ] as const) {
      cyl(g, iron, 0, 0, z, h - 0.003, 0.031)
      cyl(g, steel, 0, 0, z, h * 0.7, 0.036)
      const count = Math.round(h * 250)
      for (let j = 0; j < count; j++) {
        const a = (tau * j) / count
        box(g, steel, h * Math.cos(a), h * Math.sin(a), z, 0.008, 0.011, 0.027).rotation.z = a
      }
    }
  }
  box(gearbox, iron, -1.67, 0.36, 0.364, 0.295, 0.025, 0.331, 0.011)
  cyl(gearbox, iron, -1.46, 0.325, 0.319, 0.099, 0.183)
  const selector = node(gearbox, -1.674, 0.569, 0.243)
  box(selector, gold, 0, 0, 0, 0.185, 0.019, 0.021)
  let driven = 0,
    secondary = 0
  animations.push((a, c) => {
    driven += (a - shaft.rotation.z) * (1 - c.clutch)
    const ratio = 0.04 + 0.011 * (c.gear - 1)
    if (c.gear) secondary -= ((a - shaft.rotation.z) * (1 - c.clutch) * ratio) / (0.136 - ratio)
    fly.rotation.z = shaft.rotation.z = a
    cam.rotation.z = a * 0.5
    disc.rotation.z = input.rotation.z = driven
    output.rotation.z = secondary
    disc.position.z = end + 0.067 + 0.009 * c.clutch
    selector.position.z = 0.243 + 0.059 * (c.gear - 1)
  })
  cyl(rack, iron, -1.236, 0.341, 0, 0.033, 0.804)
  cyl(rack, steel, -1.236, 0.341, 0, 0.016, 0.987)
  bar(rack, iron, 0.018, [-1.236, 0.341, 0.365], [-1.079, 0.772, 0.461])
  for (const s of [-1, 1]) {
    const hubZ = s * 0.7875,
      inner = s > 0 ? 0.407 : 0.229
    const axle = bar(driveshaft, steel, 0.019, [-1.46, 0.325, inner], [-1.46, 0.325, hubZ])
    const boot = node(driveshaft, -1.46, 0.325, 0.686 * s)
    for (let j = 0; j < 6; j++) {
      cyl(boot, black, 0, 0, s * (0.012 * j - 0.034), 0.035 + 0.003 * j, 0.009)
      cyl(rack, black, -1.236, 0.341, s * (0.406 + 0.014 * j), 0.031 - j * 0.002, 0.01)
    }
    const tie = bar(rack, steel, 0.014, [-1.236, 0.341, s * 0.47], [-1.36, 0.325, s * 0.695])
    cyl(suspensionF, iron, -0.644, 0.395, s * 0.447, 0.021, 1.64, 'x')
    box(suspensionF, steel, 0.186, 0.392, s * 0.447, 0.067, 0.076, 0.082, 0.009)
    const arm = (p: T.Group, start: V, target: V, r: number) => {
      const m = bar(p, iron, r, start, target)
      animations.push((_, c) => span(m, start, [target[0], target[1] + 0.085 * c.bump, target[2]]))
    }
    for (const dx of [-0.146, 0.146]) {
      arm(suspensionF, [-1.46 + dx, 0.228, 0.367 * s], [-1.46, 0.221, 0.71 * s], 0.027)
      arm(suspensionF, [-1.46 + dx, 0.395, 0.447 * s], [-1.46, 0.421, 0.71 * s], 0.021)
    }
    arm(suspensionR, [0.99, 0.292, 0.518 * s], [1.46, 0.319, 0.71 * s], 0.045)
    arm(suspensionR, [1.1, 0.292, 0.273 * s], [1.46, 0.319, 0.71 * s], 0.033)
    const spring = node(suspensionR, 1.368, 0.543, 0.574 * s)
    const helix = Array.from({ length: 89 }, (_, j): V => [
      0.073 * Math.cos((j * pi) / 8),
      (-0.239 * j) / 88,
      0.073 * Math.sin((j * pi) / 8),
    ])
    pipe(spring, teal, 0.01, ...helix)
    for (const rear of [true, false]) {
      const x = rear ? 1.46 : -1.46,
        z = rear ? 0.77 * s : hubZ
      const damper = node(rear ? suspensionR : suspensionF, x + 0.115, 0.246, s * 0.627)
      cyl(damper, gold, 0, 0.109, 0, 0.028, 0.218, 'y')
      cyl(rear ? suspensionR : suspensionF, steel, x + 0.115, 0.532, s * 0.627, 0.014, 0.334, 'y')
      const brake = node(rear ? brakesR : brakesF, x, 0.325, z)
      cyl(brake, iron, 0, 0, -s * 0.033, 0.072, 0.105)
      if (rear) {
        cyl(brake, iron, 0, 0, -s * 0.016, 0.131, 0.073)
        ring(brake, steel, 0, 0, s * 0.023, 0.109, 0.006)
      } else {
        cyl(brake, steel, 0, 0, -s * 0.028, 0.137, 0.022)
        ring(brake, dark, 0, 0, -s * 0.028, 0.134, 0.005)
        box(brake, red, 0.113, 0.014, -s * 0.031, 0.067, 0.123, 0.085, 0.014)
        for (const side of [-1, 1]) {
          const pad = node(brake, 0.087, 0.016, 0)
          box(pad, gold, 0, 0, 0, 0.043, 0.085, 0.006, 0.002)
          animations.push((_, c) => {
            pad.position.z = -s * 0.028 + side * (0.025 - 0.011 * c.brake)
          })
        }
      }
      for (let j = 0; j < 5; j++)
        cyl(
          brake,
          al,
          0.055 * Math.sin((j * tau) / 5),
          0.055 * Math.cos((j * tau) / 5),
          s * 0.026,
          0.008,
          0.024,
          'z',
          6,
        )
      animations.push((_, c) => {
        damper.position.y = 0.246 + 0.085 * c.bump
        brake.position.y = 0.325 + 0.085 * c.bump
        if (!rear) brake.rotation.y = c.steer * 0.46
      })
    }
    animations.push((_, c) => {
      const y = 0.325 + 0.085 * c.bump
      spring.scale.y = 1 - (0.085 * c.bump) / 0.239
      span(axle, [-1.46, 0.325, inner], [-1.46, y, hubZ])
      boot.position.y = y
      boot.rotation.y = c.steer * 0.46
      span(
        tie,
        [-1.236, 0.341, s * 0.47 - c.steer * 0.044],
        [-1.46 + 0.1 * Math.cos(c.steer * 0.46), y, 0.695 * s - 0.1 * Math.sin(c.steer * 0.46)],
      )
    })
  }
  box(tank, dark, -0.591, 0.286, 0, 0.663, 0.208, 0.81, 0.064)
  cyl(tank, iron, -0.584, 0.393, 0, 0.099, 0.023, 'y')
  for (const z of [-0.252, 0.252]) box(tank, steel, -0.591, 0.282, z, 0.673, 0.215, 0.038, 0.011)
  pipe(tank, black, 0.035, [-0.44, 0.31, 0.331], [-0.37, 0.363, 0.716], [-0.335, 0.624, 0.878])
  pipe(
    fuelLine,
    gold,
    0.007,
    [-0.584, 0.405, 0],
    [-0.778, 0.408, -0.251],
    [-1.305, 0.429, -0.294],
    [-1.454, 0.596, -0.489],
    [-1.938, 0.648, -0.483],
    [-1.924, 0.67, Z],
  )
  cyl(fuelLine, steel, -1.938, 0.651, -0.483, 0.047, 0.153, 'y')
  box(radiator, iron, -2.15, 0.64, 0, 0.044, 0.475, 1.048, 0.009)
  for (let j = 0; j < 41; j++) box(radiator, steel, -2.175, 0.64, j * 0.024 - 0.48, 0.009, 0.453, 0.006)
  for (const s of [-1, 1]) {
    box(radiator, dark, -2.15, 0.64, 0.532 * s, 0.076, 0.482, 0.055, 0.014)
    ring(radiator, dark, -2.117, 0.64, 0.252 * s, 0.192, 0.012).rotation.y = pi / 2
    cyl(radiator, black, -2.115, 0.64, 0.252 * s, 0.055, 0.064, 'x')
    const fan = node(radiator, -2.11, 0.64, 0.252 * s)
    for (let j = 0; j < 7; j++)
      box(
        fan,
        dark,
        0,
        0.108 * Math.cos((j * tau) / 7),
        0.108 * Math.sin((j * tau) / 7),
        0.017,
        0.151,
        0.048,
        0.008,
      ).rotation.x = (j * tau) / 7 + 0.21
    animations.push((a) => {
      fan.rotation.x = 0.81 * a
    })
  }
  pipe(
    coolant,
    blue,
    0.019,
    [-2.15, 0.474, -0.532],
    [-2.029, 0.415, -0.524],
    [-1.861, 0.408, -0.497],
    [X, 0.539, front],
  )
  pipe(
    coolant,
    red,
    0.019,
    [-2.15, 0.815, 0.532],
    [-2.017, 0.787, 0.473],
    [-1.913, 0.767, 0.212],
    [X, 0.735, end],
  )
  cyl(coolant, al, -1.445, 0.82, -0.61, 0.082, 0.164, 'y')
  cyl(coolant, blue, -1.445, 0.911, -0.61, 0.041, 0.029, 'y')
  cyl(exhaust, iron, X + 0.156, 0.611, Z, 0.04, L * 0.71)
  pipe(
    exhaust,
    steel,
    0.03,
    [X + 0.156, 0.611, Z],
    [-1.347, 0.469, -0.096],
    [-1.133, 0.242, -0.156],
    [-0.951, 0.221, -0.491],
    [0.028, 0.217, -0.508],
    [0.442, 0.236, -0.23],
    [1.115, 0.243, -0.23],
    [1.527, 0.304, -0.352],
    [1.839, 0.239, -0.345],
    [2.32, 0.232, -0.495],
  )
  cyl(exhaust, iron, 0.785, 0.236, -0.23, 0.094, 0.528, 'x')
  box(exhaust, iron, 1.917, 0.238, -0.376, 0.42, 0.153, 0.267, 0.06)
  box(airFilter, dark, -1.755, 0.762, -0.649, 0.305, 0.229, 0.274, 0.024)
  for (let j = 0; j < 10; j++) box(airFilter, iron, -1.88 + 0.028 * j, 0.879, -0.649, 0.012, 0.014, 0.24)
  pipe(airFilter, black, 0.04, [-1.755, 0.785, -0.542], [-1.548, 0.808, -0.434], [-1.612, 0.773, Z])
  box(battery, dark, -1.68, 0.844, 0.625, 0.288, 0.206, 0.19, 0.012)
  box(battery, iron, -1.68, 0.946, 0.625, 0.292, 0.026, 0.194, 0.005)
  for (const s of [-1, 1])
    cyl(battery, s > 0 ? red : black, -1.68 + s * 0.105, 0.971, 0.579, 0.017, 0.028, 'y')
  box(fuses, dark, -1.12, 0.76, 0.711, 0.068, 0.051, 0.251)
  for (let j = 0; j < 22; j++)
    box(fuses, ({10:red,15:blue,20:gold,30:teal})[archivedFuseRatings[j]], -1.08, 0.76, 0.827 - j * 0.011, 0.022, 0.031, 0.008).userData.fuseSlot=j+1
  box(relay, iron, -1.12, 0.835, 0.711, 0.059, 0.098, 0.251)
  for (let j = 0; j < 12; j++)
    box(
      relay,
      dark,
      -1.078,
      0.859 - 0.046 * Math.floor(j / 6),
      0.811 - 0.04 * (j % 6),
      0.045,
      0.039,
      0.034,
      0.004,
    ).userData.relaySlot=j+1
  // Optional upper carrier as depicted on sheets 39 and 40 (positions 13–25).
  box(relay,iron,-1.12,.939,.711,.055,.095,.251)
  for(let slot=13;slot<=25;slot++){
    const y=slot===25?1.012:.915+Math.floor((slot-13)/6)*.046
    const z=slot===25?.611:.811-((slot-1)%6)*.04
    box(relay,slot===14?dark:slot===20?red:iron,-1.078,y,z,.032,.039,.034,.003).userData.relaySlot=slot
  }

  // Batch rigid subassemblies by finish. Keep moving links independent.
  group.traverse((obj) => {
    if (!(obj instanceof T.Group)) return
    const buckets = new Map<number, T.Mesh[]>()
    for (const child of obj.children) {
      if (!(child instanceof T.Mesh) || (child.userData.link || child.userData.fuseSlot || child.userData.relaySlot)) continue
      const color = child.material.color.getHex()
      if (!buckets.has(color)) buckets.set(color, [])
      buckets.get(color)!.push(child)
    }
    for (const list of buckets.values()) {
      if (list.length < 2) continue
      const geometries = list.map((m) => {
        m.updateMatrix()
        const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry
        return geo.applyMatrix4(m.matrix)
      })
      const batched = new T.Mesh(mergeGeometries(geometries), list[0].material)
      obj.remove(...list)
      obj.add(batched)
    }
  })
  let angle = 0
  function update(dt: number, c: Controls) {
    angle += (dt * c.rpm * tau) / 3600
    crankPhase.angle = angle
    for (const animate of animations) animate(angle, c)
  }
  return { group, update }
}
export const crankPhase = { angle: 0 }

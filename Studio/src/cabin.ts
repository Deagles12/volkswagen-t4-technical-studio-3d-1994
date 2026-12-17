import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export function cabin(): T.Group {
  const root = new T.Group()
  const pi = Math.PI,
    tau = pi * 2,
    { cos, sin } = Math
  const mat = (color: number, roughness = 0.73, metalness = 0) =>
    new T.MeshStandardMaterial({ color, roughness, metalness })
  const rubber = mat(0x222327, 0.86),
    black = mat(0x111215),
    trim = mat(0x303239),
    steel = mat(0xafb1b1, 0.37, 0.58),
    chrome = mat(0xd1d2ce, 0.24, 0.85),
    shadow = mat(0x42454b, 0.52, 0.51),
    carpet = mat(0x484850),
    dash = mat(0x555760),
    fabric = mat(0x686b72, 0.96),
    cloth = mat(0x84868b, 0.98),
    thread = mat(0xa2a5ac),
    white = mat(0xe0dfd3),
    red = mat(0xca372d),
    lcd = mat(0x789568)
  let group: T.Group
  const buckets = new Map<T.Material, T.BufferGeometry[]>()
  function begin(id: string, x: number, y: number, z: number) {
    group = new T.Group()
    group.name = id
    group.position.set(x, y, z)
    root.add(group)
  }
  function finish() {
    for (const [m, gs] of buckets) {
      const merged = mergeGeometries(gs)
      group.add(new T.Mesh(merged, m))
      gs.forEach((g) => g.dispose())
    }
    buckets.clear()
    return group
  }
  function put(
    geo: T.BufferGeometry,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    const g = geo.index ? geo.toNonIndexed() : geo
    g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z)
    if (!buckets.has(m)) buckets.set(m, [])
    buckets.get(m)!.push(g)
  }
  function box(
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
    rz = 0,
    rx = 0,
    ry = 0,
  ) {
    put(r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d), m, x, y, z, rx, ry, rz)
  }
  function cyl(
    m: T.Material,
    x: number,
    y: number,
    z: number,
    r: number,
    d: number,
    rx = pi / 2,
    rz = 0,
    n = 24,
  ) {
    put(new T.CylinderGeometry(r, r, d, n), m, x, y, z, rx, 0, rz)
  }
  function ring(m: T.Material, x: number, y: number, z: number, r: number, t: number, ry = 0) {
    put(new T.TorusGeometry(r, t, t < 0.003 ? 4 : 8, r < 0.05 ? 32 : 64), m, x, y, z, 0, ry)
  }
  function turned(m: T.Material, profile: number[][]) {
    put(
      new T.LatheGeometry(
        profile.map(([r, z]) => new T.Vector2(r, z)),
        80,
      ),
      m,
      0,
      0,
      0,
      pi / 2,
    )
  }
  // Wheel built in its own axle frame, outward face at positive Z.
  begin('wheelFL', -1.46, 0.325, 0.7875)
  const half = [
    [0.197, -0.079],
    [0.209, -0.089],
    [0.23, -0.096],
    [0.25, -0.101],
    [0.271, -0.102],
    [0.29, -0.098],
    [0.305, -0.091],
    [0.314, -0.082],
    [0.319, -0.071],
  ]
  turned(rubber, [
    ...half,
    ...half
      .slice()
      .reverse()
      .map(([r, z]) => [r, -z]),
  ])
  for (const side of [-1, 1]) {
    for (const [r, z] of [
      [0.216, 0.091],
      [0.227, 0.096],
      [0.279, 0.101],
      [0.283, 0.1],
      [0.29, 0.098],
    ])
      ring(rubber, 0, 0, side * z, r, 0.0013)
    ring(steel, 0, 0, side * 0.082, 0.202, 0.0065)
  }
  for (let j = -2; j <= 2; j++) {
    const r = 0.3195 - 0.001 * j * j
    for (let i = 0; i < 72; i++) {
      const a = ((i + Math.abs(j) * 0.38) * tau) / 72
      box(rubber, r * cos(a), r * sin(a), j * 0.033, 0.011, 0.026, 0.029, 0, a, j * 0.12)
    }
  }
  turned(steel, [
    [0.203, -0.083],
    [0.195, -0.079],
    [0.19, -0.055],
    [0.189, -0.01],
    [0.172, 0.001],
    [0.172, 0.026],
    [0.188, 0.032],
    [0.191, 0.057],
    [0.19, 0.072],
    [0.199, 0.08],
    [0.203, 0.083],
    [0.206, 0.08],
    [0.206, -0.081],
    [0.203, -0.083],
  ])

  const web = new T.Shape()
  web.absarc(0, 0, 0.174, 0, tau, false)
  const bore = new T.Path()
  bore.absarc(0, 0, 0.078, 0, tau, true)
  web.holes.push(bore)
  for (let i = 0; i < 15; i++) {
    const a = (i * tau) / 15
    const hole = new T.Path()
    hole.absellipse(0.149 * cos(a), 0.149 * sin(a), 0.015, 0.019, 0, tau, true, a)
    web.holes.push(hole)
  }
  put(
    new T.ExtrudeGeometry(web, {
      depth: 0.004,
      curveSegments: 10,
      bevelThickness: 0.002,
      bevelSize: 0.002,
      bevelSegments: 2,
    }),
    steel,
    0,
    0,
    0.022,
  )
  turned(steel, [
    [0.08, 0.023],
    [0.079, 0.044],
    [0.09, 0.061],
    [0.103, 0.061],
    [0.12, 0.045],
    [0.13, 0.028],
    [0.131, 0.024],
    [0.08, 0.023],
  ])
  ring(steel, 0, 0, 0.027, 0.172, 0.003)
  ring(chrome, 0, 0, 0.062, 0.097, 0.002)
  turned(trim, [
    [0.001, 0.043],
    [0.085, 0.044],
    [0.089, 0.061],
    [0.086, 0.072],
    [0.077, 0.084],
    [0.058, 0.094],
    [0.045, 0.095],
    [0.042, 0.093],
    [0.001, 0.093],
  ])
  cyl(black, 0, 0, 0.094, 0.042, 0.003)
  function emblem(r: number, z: number) {
    ring(steel, 0, 0, z, r, 0.055 * r)
    for (const side of [-1, 1]) {
      box(steel, side * r * 0.198, r * 0.43, z, 0.11 * r, 0.94 * r, 0.002, 0, -side * 0.44)
      box(steel, side * r * 0.18, -r * 0.42, z, 0.11 * r, 0.81 * r, 0.002, 0, side * 0.45)
      box(steel, side * r * 0.63, -r * 0.19, z, 0.11 * r, 1.3 * r, 0.002, 0, -side * 0.44)
    }
  }
  emblem(0.034, 0.097)
  for (let i = 0; i < 5; i++) {
    const a = (i * tau) / 5,
      x = 0.056 * cos(a),
      y = 0.056 * sin(a)
    cyl(black, x, y, 0.091, 0.012, 0.008)
    cyl(shadow, x, y, 0.095, 0.008, 0.005, pi / 2, 0, 6)
  }
  cyl(black, 0.18, 0, 0.068, 0.004, 0.037)
  const wheel = finish()
  for (const [name, x, z] of [
    ['wheelFR', -1.46, -0.7875],
    ['wheelRL', 1.46, 0.77],
    ['wheelRR', 1.46, -0.77],
  ] as const) {
    const copy = wheel.clone()
    copy.position.set(x, 0.325, z)
    copy.name = name
    if (z < 0) for (const mesh of copy.children) mesh.rotation.y = pi
    root.add(copy)
  }

  begin('floor', 0, 0, 0)
  box(carpet, -1.14, 0.454, 0, 1.33, 0.052, 1.11)
  box(carpet, 0.877, 0.515, 0, 2.73, 0.05, 1.11)
  box(trim, -0.49, 0.467, 0, 0.04, 0.14, 1.68)
  box(trim, 0.182, 0.392, -0.765, 1.307, 0.194, 0.027, 0.01)
  box(carpet, 0.182, 0.302, -0.798, 1.308, 0.04, 0.152, 0.01)
  for (let j = 0; j < 4; j++) box(rubber, 0.182, 0.324, -0.783 - j * 0.02, 1.22, 0.006, 0.009)
  box(trim, -0.791, 0.369, 0, 0.546, 0.156, 1.669, 0.018)
  box(trim, 1.912, 0.361, 0, 0.623, 0.253, 1.044, 0.02)
  box(carpet, 2.139, 0.362, 0, 0.174, 0.258, 1.662, 0.012)
  for (const side of [-1, 1]) {
    box(carpet, -0.775, 0.454, side * 0.693, 0.6, 0.052, 0.28)
    box(carpet, 0.294, 0.515, side * 0.693, 1.56, 0.05, 0.28)
    box(carpet, 2.045, 0.515, side * 0.693, 0.39, 0.05, 0.28)
    for (const x of [-1.46, 1.46]) {
      const start = x < 0 ? 0.12 : 0.188
      put(
        new T.CylinderGeometry(0.39, 0.39, 0.296, 48, 1, true, pi / 2 + start, pi - 2 * start),
        trim,
        x,
        0.325,
        side * 0.698,
        pi / 2,
      )
      const arch = new T.Shape()
      arch.absarc(0, 0, 0.39, start, pi - start, false)
      arch.closePath()
      put(
        new T.ExtrudeGeometry(arch, { depth: 0.012, bevelEnabled: false }),
        trim,
        x,
        0.325,
        side * 0.547 - 0.006,
      )
    }
    box(rubber, -1.15, 0.484, side * 0.305, 0.58, 0.009, 0.414)
    for (let i = -6; i <= 6; i++) box(trim, -1.15, 0.491, side * 0.305 + 0.028 * i, 0.55, 0.005, 0.007)
    box(shadow, 0.865, 0.541, side * 0.502, 2.54, 0.014, 0.048)
    box(black, 0.865, 0.549, side * 0.502, 2.53, 0.005, 0.018)
  }
  finish()

  begin('dashboard', -1.48, 1, 0)
  box(trim, 0.033, -0.362, 0, 0.112, 0.347, 1.032, 0.018)
  box(dash, 0.162, -0.374, 0, 0.192, 0.207, 0.33, 0.013)
  box(black, 0.252, -0.361, 0, 0.019, 0.096, 0.24, 0.007)
  box(trim, -0.176, -0.2, 0, 0.095, 0.64, 1.09, 0.04)
  box(trim, -0.176, -0.075, 0, 0.095, 0.39, 1.54, 0.04)
  box(dash, -0.018, -0.02, 0, 0.39, 0.283, 1.625, 0.043)
  box(trim, 0.028, 0.102, 0, 0.31, 0.056, 1.59, 0.022)
  box(trim, 0.178, -0.068, -0.42, 0.025, 0.153, 0.453, 0.01)
  box(dash, 0.19, -0.068, -0.42, 0.021, 0.145, 0.44, 0.009)
  box(black, 0.204, -0.027, -0.42, 0.009, 0.022, 0.096, 0.003)
  box(trim, 0.168, -0.097, 0, 0.109, 0.318, 0.383, 0.02)
  for (const z of [-0.714, -0.078, 0.078, 0.714]) {
    box(black, 0.185, 0.054, z, 0.04, 0.088, 0.142, 0.011)
    for (let i = -3; i <= 3; i++) box(dash, 0.206, 0.054 + i * 0.01, z, 0.008, 0.003, 0.127)
    box(trim, 0.211, 0.054, z - 0.028, 0.012, 0.081, 0.009)
  }
  for (const z of [-0.081, 0, 0.081]) {
    cyl(black, 0.228, -0.15, z, 0.027, 0.021, 0, -pi / 2)
    box(thread, 0.24, -0.143, z, 0.003, 0.021, 0.004)
  }
  box(trim, 0.114, 0.103, 0.416, 0.24, 0.176, 0.401, 0.048)
  box(black, 0.228, 0.103, 0.416, 0.019, 0.145, 0.357, 0.013)
  for (const z of [0.338, 0.494]) {
    cyl(shadow, 0.239, 0.108, z, 0.067, 0.009, 0, -pi / 2)
    cyl(black, 0.245, 0.108, z, 0.061, 0.006, 0, -pi / 2)
    for (let i = -12; i <= 12; i++) {
      const a = i * 0.19
      box(
        white,
        0.249,
        0.108 + 0.053 * cos(a),
        z + 0.053 * sin(a),
        0.002,
        i % 3 ? 0.006 : 0.012,
        0.002,
        0,
        0,
        a,
      )
    }
    box(red, 0.25, 0.096, z - 0.019, 0.003, 0.003, 0.048, 0, 0, -0.53)
    cyl(trim, 0.251, 0.108, z, 0.009, 0.005, 0, -pi / 2)
  }
  cyl(trim, 0.293, 0.035, 0.416, 0.047, 0.21, 0, -1.015)
  box(black, 0.31, 0.051, 0.416, 0.019, 0.015, 0.39, 0.006)
  finish()
  begin('radio', -1.249, 0.944, 0)
  box(black, -0.013, 0, 0, 0.04, 0.061, 0.204, 0.005)
  box(lcd, 0.008, 0.009, 0, 0.003, 0.024, 0.101)
  for (const z of [-0.078, 0.078]) cyl(dash, 0.012, 0, z, 0.017, 0.018, 0, -pi / 2)
  for (let i = -3; i <= 3; i++) box(dash, 0.01, -0.016, i * 0.016, 0.007, 0.009, 0.013)
  finish()
  begin('speakers', -1.495, 1.13, 0)
  for (const z of [-0.68, 0.68]) {
    cyl(black, 0, 0, z, 0.064, 0.008, 0)
    for (let i = -8; i <= 8; i++)
      box(trim, i * 0.007, 0.005, z, 0.004, 0.003, 2 * Math.sqrt(0.0036 - (i * 0.007) ** 2))
  }
  finish()
  begin('steeringWheel', -1.092, 1.103, 0.416)
  ring(trim, 0, 0, 0, 0.187, 0.017)
  box(trim, 0, -0.015, 0, 0.36, 0.047, 0.033, 0.016)
  box(black, 0, -0.014, 0.016, 0.169, 0.082, 0.04, 0.019)
  emblem(0.021, 0.037)
  // Steering animations rotate about local Z after the column tilt.
  finish().rotation.set(-0.555, pi / 2, 0, 'YXZ')
  begin('shifter', -1.102, 0.48, 0)
  for (let i = 0; i < 6; i++) cyl(trim, 0, 0.013 + i * 0.017, 0, 0.082 - i * 0.009, 0.023, 0)
  cyl(black, 0.034, 0.228, 0, 0.011, 0.32, 0, -0.22)
  box(trim, 0.073, 0.399, 0, 0.069, 0.073, 0.071, 0.032)
  finish()
  begin('pedals', -1.409, 0.762, 0.416)
  for (const z of [-0.129, 0, 0.129]) {
    box(shadow, 0.035, -0.069, z, 0.018, 0.157, 0.015, 0, 0.46)
    box(rubber, 0.075, -0.146, z, 0.018, z < 0 ? 0.124 : 0.067, 0.067, 0.006, 0.38)
  }
  finish()

  function seat(id: string, x: number, z: number, count: number) {
    begin(id, x, 0.54, z)
    const width = count * 0.468
    for (const s of [-1, 1]) {
      const rail = s * (count === 1 ? 0.149 : 0.485)
      box(trim, 0, 0.083, rail, 0.384, 0.177, 0.039, 0.012)
      box(shadow, 0, 0.157, rail, 0.458, 0.028, 0.056, 0.008)
      if (count === 1) box(black, 0, -0.026, rail, 0.424, 0.062, 0.051)
    }
    box(trim, 0, 0.169, 0, 0.44, 0.074, width, 0.025)
    box(fabric, 0, 0.235, 0, 0.482, 0.139, width, 0.047, 0.045)
    box(fabric, 0.222, 0.505, 0, 0.148, 0.593, width, 0.053, -0.135)
    for (let i = 0; i < count; i++) {
      const c = (i - (count - 1) / 2) * 0.468
      box(cloth, -0.041, 0.296, c, 0.374, 0.043, 0.319, 0.018, 0.045)
      box(cloth, 0.139, 0.522, c, 0.055, 0.434, 0.318, 0.025, -0.135)
      for (const side of [-1, 1]) {
        box(fabric, 0.142, 0.504, c + side * 0.19, 0.103, 0.488, 0.078, 0.036, -0.135)
        box(fabric, -0.028, 0.286, c + side * 0.19, 0.402, 0.083, 0.077, 0.032, 0.045)
        cyl(chrome, 0.261, 0.836, c + side * 0.075, 0.008, 0.132, 0)
      }
      for (let j = -3; j <= 3; j++) {
        box(fabric, 0.111, 0.518, c + j * 0.041, 0.004, 0.377, 0.003, 0, -0.135)
        box(fabric, -0.046, 0.318, c + j * 0.041, 0.335, 0.002, 0.003, 0, 0.045)
      }
      box(fabric, 0.26, 0.938, c, 0.149, 0.188, 0.291, 0.059, -0.068)
      box(black, 0.091, 0.314, c - 0.227, 0.049, 0.097, 0.034, 0.01, -0.19)
      box(red, 0.101, 0.362, c - 0.227, 0.032, 0.009, 0.027, 0.003)
    }
    finish()
  }
  seat('seatL', -0.828, 0.424, 1)
  seat('seatR', -0.828, -0.424, 1)
  seat('bench', 0.414, 0.157, 2)
  seat('benchRear', 1.741, 0, 3)
  return root
}

import { archivalWireSegments } from './archivalWiring.ts'
import { fuseRoutes, routeWires } from './fuseRoutes.ts'
import type { WireSpec } from './wiringEvidence.ts'

export type Point = [number, number, number]
export type Anchor = { label: string; point: Point; part: string; symbolic: boolean }
const endpointNames: Record<string, readonly [string, string]> = {
  A: ['Акумулятор', 'Battery'],
  B: ['Стартер', 'Starter'],
  C: ['Генератор', 'Alternator'],
  C1: ['Регулятор напруги', 'Voltage regulator'],
  D: ['Замок запалювання', 'Ignition switch'],
  J235: ['Реле помпи охолодження', 'Coolant pump relay'],
  J286: ['Реле послідовного/паралельного ввімкнення вентиляторів', 'Series/parallel fan relay'],
  J139: ['Блок склопідіймачів', 'Power window control unit'],
  J99: ['Реле обігріву дзеркал', 'Mirror heater relay'],
  J285: ['Панель приладів', 'Instrument cluster'],
  J59: ['Реле розвантаження X', 'X-contact relief relay'],
  J52: ['Реле розжарювання', 'Glow plug relay'],
  F18: ['Термовимикач вентилятора', 'Fan thermoswitch'],
  V7: ['Вентилятор радіатора I', 'Radiator fan I'],
  V35: ['Вентилятор радіатора II', 'Radiator fan II'],
  V51: ['Додаткова помпа охолодження', 'Auxiliary coolant pump'],
  V56: ['Замок дверей водія', 'Driver door lock'],
  V57: ['Замок дверей пасажира', 'Passenger door lock'],
  V58: ['Замок зсувних дверей', 'Sliding door lock'],
  V53: ['Замок задньої ляди', 'Tailgate lock'],
  V96: ['Замок розпашних дверей', 'Twin rear door lock'],
  V14: ['Мотор лівого склопідіймача', 'Left window motor'],
  V15: ['Мотор правого склопідіймача', 'Right window motor'],
  V17: ['Мотор дзеркала водія', 'Driver mirror motor'],
  V25: ['Мотор дзеркала пасажира', 'Passenger mirror motor'],
  N109: ['Клапан відсічення палива', 'Fuel shutoff valve'],
  L1: ['Ліва фара', 'Left headlamp'],
  L2: ['Права фара', 'Right headlamp'],
  E1: ['Перемикач світла', 'Light switch'],
  E20: ['Регулятор підсвітки', 'Illumination dimmer'],
}
export function endpointTitle(label: string, en: boolean) {
  if (/^ground\b/i.test(label)) return en ? 'Ground point' : 'Точка маси'
  if (/^track\b|^continuation\b/i.test(label))
    return en ? 'Diagram continuation' : 'Продовження на схемі'
  if (/^splice\b/.test(label)) return en ? 'Harness splice' : 'З’єднання в джгуті'
  if (/^R T8/.test(label)) return en ? 'Radio connector' : 'Роз’єм магнітоли'
  if (/^S\d+\b/.test(label)) return en ? 'Fuse (diagram designation)' : 'Запобіжник (позначення схеми)'
  if (/^T\d+[a-z]?\b/.test(label)) return en ? 'Plug connector' : 'Штекерний роз’єм'
  const key = label.match(/^[A-Z]\d*/)?.[0] || ''
  if (
    key &&
    endpointNames[key] &&
    (/\d/.test(key) || /^A\/[+-]|^B\/|^C\/(B\+|D\+|W)|^D\/(X|SU|P|15|30|50)$/.test(label))
  )
    return endpointNames[key][+en]
  return en ? 'Terminal / diagram reference' : 'Контакт / позначення схеми'
}
export const fusePoint = (slot: number): Point => [-1.065, 0.76, 0.827 - (slot - 1) * 0.011]
export const relayPoint = (slot: number): Point => [
  -1.052,
  slot <= 12
    ? 0.859 - Math.floor((slot - 1) / 6) * 0.046
    : slot === 25
      ? 1.012
      : 0.915 + Math.floor((slot - 13) / 6) * 0.046,
  slot === 25 ? 0.611 : 0.811 - ((slot - 1) % 6) * 0.04,
]
export const relayReference = 'https://t4-wiki.de/wiki/Relaisplatte'
export const relayPositions = [
  [
    1,
    'J13 / J32 / J254',
    'Вентилятор салону / кондиціонер (за оснащенням)',
    'Blower / A/C (equipment dependent)',
  ],
  [2, 'J30', 'Задній склоочисник', 'Rear wiper'],
  [
    3,
    'J176 / J317 / J363',
    'Живлення керування двигуном (залежить від двигуна)',
    'Engine management supply (engine dependent)',
  ],
  [4, 'J59', 'Розвантажувальне реле X', 'X-contact load relief'],
  [5, '—', 'Позиція потребує звірки за роком', 'Position requires model-year verification'],
  [6, 'J2', 'Повороти / аварійка', 'Indicators / hazard lamps'],
  [7, 'J39', 'Омивач фар (опція)', 'Headlamp washer (option)'],
  [8, 'J31', 'Передній склоочисник', 'Front wiper'],
  [9, 'J152', 'Звуковий сигнал увімкненого світла', 'Lights-on warning buzzer'],
  [10, 'J5', 'Протитуманні фари (опція)', 'Fog lamps (option)'],
  [11, 'J4', 'Двотональний сигнал', 'Dual-tone horn'],
  [12, 'J17 / J52', 'Бензонасос або свічки розжарювання', 'Fuel pump or glow plugs'],
  [
    13,
    '—',
    'Додаткове гніздо; схемою 39/40 не визначено',
    'Auxiliary holder; unspecified in diagrams 39/40',
  ],
  [14, 'J235', 'Реле додаткової помпи AAB · схема 40', 'AAB coolant pump relay · diagram 40'],
  [15, '—', 'Додаткове гніздо', 'Auxiliary holder'],
  [16, '—', 'Додаткове гніздо', 'Auxiliary holder'],
  [17, '—', 'Додаткове гніздо', 'Auxiliary holder'],
  [18, '—', 'Додаткове гніздо', 'Auxiliary holder'],
  [19, '—', 'Додаткове гніздо', 'Auxiliary holder'],
  [20, 'S78', 'Запобіжник помпи AAB · схема 40', 'AAB coolant pump fuse · diagram 40'],
  [21, '—', 'Додаткове гніздо', 'Auxiliary holder'],
  [22, '—', 'Додаткове гніздо', 'Auxiliary holder'],
  [23, 'J99', 'Реле обігріву дзеркал (опція) · 46/2', 'Mirror heater relay (option) · 46/2'],
  [
    24,
    'S43 / S52',
    'Запобіжник склопідіймачів / центрального замка за варіантом · 47 / 56',
    'Window / central locking fuse depending on variant · 47 / 56',
  ],
  [25, '—', 'Додаткове гніздо', 'Auxiliary holder'],
] as const
const byId = new Map(archivalWireSegments.map((w) => [w.id, w]))
export const wireById = (id: string) => byId.get(id)
export const wireFuses = (id: string) => fuseRoutes.filter((f) => f.related.includes(id))
const groupPoint: Record<string, [Point, string]> = {
  radio: [[-1.28, 0.944, 0], 'radio'],
  headlightL: [[-2.16, 0.83, 0.62], 'headlightL'],
  starter: [[-1.93, 0.47, 0.226], 'starter'],
  alternator: [[-1.97, 0.57, -0.37], 'alternator'],
  accessories: [[-1.3, 0.87, 0], 'dashboard'],
  indicators: [[-1.12, 0.82, 0.71], 'relay'],
  rearLights: [[2.21, 0.8, 0.76], 'tailL'],
  engine: [[-1.78, 0.66, 0], 'engine'],
  cooling: [[-2.04, 0.64, 0], 'coolant'],
  central: [[-1.1, 0.77, 0.71], 'fuses'],
  interior: [[0.4, 1.8, 0], 'body'],
  heating: [[-1.28, 0.86, 0], 'dashboard'],
  wipers: [[-1.53, 1.18, 0.35], 'wipers'],
}
function anchor(label: string, wire: WireSpec): Anchor {
  const code = label.trim(),
    id = wire.id
  const a = (point: Point, part: string, symbolic = false): Anchor => ({ label, point, part, symbolic })
  // Component anchors are schematic placements within the modeled vehicle.
  if (/^A\/[+-]/.test(code)) return a([code.endsWith('+') ? -1.575 : -1.785, 0.985, 0.579], 'battery')
  if (/^B\//.test(code)) return a([-1.93, 0.49, 0.226], 'starter')
  if (/^C\/(B\+|D\+|W)/.test(code)) return a([-1.97, 0.57, -0.37], 'alternator')
  if (/^L1\/|^M1\/|^M5\/|^V48\//.test(code)) return a([-2.16, 0.83, 0.62], 'headlightL')
  if (/^L2\/|^M3\/|^M7\/|^V49\//.test(code)) return a([-2.16, 0.83, -0.62], 'headlightR')
  if (/^R T8/.test(code)) return a([-1.276, 0.944, 0], 'radio')
  if (/^S39\b/.test(code)) return a([-1.62, 0.77, 0.68], 'fuses', true)
  if (/^S78\b/.test(code)) return a(relayPoint(20), 'fuses', true)
  if (/^J235\//.test(code)) return a(relayPoint(14), 'relay', true)
  if (/^J99\//.test(code)) return a(relayPoint(23), 'relay', true)
  if (/^S52\b/.test(code)) return a(relayPoint(24), 'fuses', true)
  if (wire.circuit === 'doors') {
    if (/^V56\/|^T4c\//.test(code)) return a([-1.2, 0.86, 0.87], 'doorL', true)
    if (/^V57\/|^T4d\//.test(code)) return a([-1.2, 0.86, -0.87], 'doorR', true)
    if (/^V58\/|^T3h\/|^F7\//.test(code)) return a([0.35, 0.84, -0.89], 'slider', true)
    if (/^V(53|96)\/|^T3[ef]\/|^T2[ab]\//.test(code)) return a([2.13, 0.86, -0.63], 'hatch', true)
    if (/^splice S|^T[34][ab]\//.test(code)) return a([-1.1, 0.75, -0.65], 'dashboard', true)
  }
  if (/^S43\b/.test(code)) return a(relayPoint(24), 'fuses', true)
  if (/^S92\b/.test(code)) return a([-1.1, 0.97, 0.58], 'fuses', true)
  if (/^V(17|25)\/|^N35|^N42|^Z[45]$/.test(code)) {
    const left = /17|35|Z4/.test(code)
    return a([-1.43, 1.16, left ? 0.96 : -0.96], left ? 'mirrorL' : 'mirrorR', true)
  }
  if (/^V(14|15)\//.test(code)) {
    const left = code.startsWith('V14')
    return a([-1.35, 0.82, left ? 0.83 : -0.83], left ? 'doorL' : 'doorR', true)
  }
  if (/^J139\b/.test(code)) return a([-1.22, 0.78, -0.65], 'dashboard', true)
  if (/^T6a\//.test(code)) return a([-1.24, 0.78, -0.77], 'doorR', true)
  if (/^T6\//.test(code)) return a([-1.24, 0.78, 0.77], 'doorL', true)
  if (wire.circuit === 'windows') return a([-1.27, 0.85, 0.66], 'dashboard', true)
  if (/^J286\b/.test(code)) return a([-1.91, 0.75, 0.52], 'relay', true)
  if (/^S42\b/.test(code)) return a([-1.65, 0.78, /right/.test(code) ? -0.48 : 0.51], 'fuses', true)
  if (/^F18\//.test(code)) return a([-2.03, 0.65, 0.52], 'radiator', true)
  if (/^V(7|35)\//.test(code))
    return a([-2.1, 0.64, code.startsWith('V7') ? 0.34 : -0.34], 'radiator', true)
  if (/^J285\b/.test(code)) return a([-1.25, 1.02, 0.53], 'dashboard')
  if (/^V51\//.test(code)) return a([-1.92, 0.61, 0.3], 'pump')
  if (/^N109|^Q6 bus|^G27\/|^ground 85/.test(code)) return a([-1.75, 0.68, 0.1], 'engine', true)
  if (/^ground (119|120)/.test(code))
    return a([-2.01, 0.68, code.endsWith('119') ? 0.7 : -0.7], 'ground', true)
  if (/^ground (59|60|168|169)/.test(code))
    return a([2.12, 0.53, /59|168/.test(code) ? 0.72 : -0.72], 'ground', true)
  if (/^ground/.test(code)) return a([-1.55, 0.48, 0.66], 'ground', true)
  if (/^D\//.test(code)) return a([-1.1, 0.93, 0.58], 'steeringWheel')
  if (/^E(2|3|4|9|15|19|22|23|102)\b|^F\/|^F9\b|^L54\//.test(code))
    return a([-1.28, 0.91, 0.47], 'dashboard', true)
  if (/^F4\//.test(code)) return a([-1.6, 0.47, 0.31], 'gearbox', true)
  if (/^W7\b/.test(code)) return a([0.25, 1.79, 0], 'body', true)
  if (/^W1\//.test(code)) return a([1.92, 1.76, 0], 'body', true)
  if (/^W\//.test(code)) return a([-1.15, 1.72, 0], 'body', true)
  if (/^F2$|^F3$|^F7$|^F160$/.test(code)) {
    const part = ({ F2: 'doorL', F3: 'doorR', F7: 'slider', F160: 'hatch' } as Record<string, string>)[
      code
    ]
    return a(
      [code === 'F160' ? 2.15 : code === 'F7' ? 0.23 : -1.1, 0.81, code === 'F3' ? -0.82 : 0.82],
      part,
      true,
    )
  }
  if (/^V9[23]\/|^Z2[67]\//.test(code))
    return a([2.15, 1.16, /92|26/.test(code) ? 0.62 : -0.62], 'hatch', true)
  if (/^V\//.test(code) && wire.circuit === 'wipers') return a([-1.53, 1.18, 0.35], 'wipers')
  if (wire.circuit === 'rearLights' && /^T[57][a-z]?\/|^L20\//.test(code)) {
    const right = /right/.test(id) || /\(M(2|8|10|17)\)/.test(code)
    return a([2.19, 0.8, right ? -0.76 : 0.76], right ? 'tailR' : 'tailL', true)
  }
  // Bare CE2 connector references are board terminals, not separate relays.
  if (
    /^(?:A[12]|H[12]|G[12]|U[12]|[CDEFGJKLMNPQRSY])\/\d+$/.test(code) &&
    !(wire.circuit === 'engine' && /^G\//.test(code))
  ) {
    const n = Number(code.match(/\d+$/)?.[0] || 0)
    return a([-1.165, 0.77, 0.6 + (n % 20) * 0.009], 'fuses', true)
  }
  if (/^Z[12]$|^30B?$|^terminal 30|^track /i.test(code)) return a([-1.15, 0.8, 0.71], 'fuses', true)
  const [point, part] = groupPoint[wire.circuit] || groupPoint.central
  // Unresolved connector, branch or track remains a labelled schematic point in its circuit zone.
  return a([point[0], point[1] + 0.075, point[2]], part, true)
}
export function wirePlan(wire: WireSpec) {
  const from = anchor(wire.fromPin || '?', wire),
    to = anchor(wire.toPin || '?', wire)
  const via = [
    ...(wire.fromPin || '').matchAll(/via (T\w+(?:\/\d+)?)/g),
    ...(wire.toPin || '').matchAll(/via (T\w+(?:\/\d+)?)/g),
  ].map((m) => m[1])
  // A documented "via" connector is shown between the end points at a symbolic position.
  const mids = via.map((label, i): Anchor => ({
    label,
    part: 'wiring',
    symbolic: true,
    point: from.point.map((v, k) => v + ((to.point[k] - v) * (i + 1)) / (via.length + 1)) as Point,
  }))
  const anchors = [from, ...mids, to]
  if (anchors.every((a) => a.point.every((v, i) => v === from.point[i])))
    to.point = [to.point[0] + 0.14, to.point[1] + 0.06, to.point[2]]
  return { wire, anchors, slots: wireFuses(wire.id), parts: [...new Set(anchors.map((a) => a.part))] }
}
export function selectedPlans(id: string, slot: number, chain = false) {
  const wire = wireById(id)
  return wire
    ? (chain ? connectedWires(wire) : [wire]).map(wirePlan)
    : slot
      ? routeWires(slot).map(wirePlan)
      : []
}
export function adjacentWires(wire: WireSpec) {
  // Exact shared endpoint, and same diagram family only. No inference from current rating.
  const family = wire.source?.document.match(/\d+\//)?.[0]
  const keys = (w: WireSpec) =>
    [w.fromPin, w.toPin]
      .filter((v): v is string => !!v)
      .flatMap((e) => {
        const [terminal, ...via] = e.split(/\s+via\s+/)
        return [terminal, ...via]
          .map((s) => s.replace(/\s+\([^)]*\)$/, '').trim())
          .filter((s) => s.length > 0)
      })
  const ends = keys(wire)
  return archivalWireSegments.filter(
    (other) =>
      other.id !== wire.id &&
      other.source?.document.match(/\d+\//)?.[0] === family &&
      keys(other).some((e) => ends.includes(e)),
  )
}
export function connectedWires(wire: WireSpec) {
  const seen = new Map([[wire.id, wire]]),
    queue = [wire]
  while (queue.length) {
    const current = queue.shift()!
    for (const next of adjacentWires(current))
      if (!seen.has(next.id)) {
        seen.set(next.id, next)
        queue.push(next)
      }
  }
  return [...seen.values()]
}

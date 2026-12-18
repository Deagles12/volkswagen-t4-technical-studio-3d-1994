// Run with node verify.mts (Node 26). Timing numbers are diagnostics, not pass criteria.
import assert from 'node:assert/strict'
import { solve, resistanceBetween } from './src/circuitModel.ts'
import { cabin } from './src/cabin.ts'
import type { Mesh, Object3D } from 'three'
import { mechanics } from './src/mechanics.ts'
import { catalog } from './src/catalog.ts'
import { readFileSync } from 'node:fs'
import { documentedParts, historicalFuses, extraHistoricalFuses, modelWires } from './src/wiringEvidence.ts'
import { archivalWireSegments, archivedFuseRatings } from './src/archivalWiring.ts'
import { fuseRoutes, routeWires } from './src/fuseRoutes.ts'
import { wirePlan, connectedWires, relayPositions } from './src/wireRoutes3D.ts'
assert.equal(new Set(archivalWireSegments.map(w=>w.id)).size, archivalWireSegments.length)
assert(archivalWireSegments.length >= 90)
assert(archivalWireSegments.every(w=>w.gaugeMm2 && w.color && w.fromPin && w.toPin && w.source?.page && w.source?.track && w.lengthMm===null))
assert.equal(archivedFuseRatings.length,22)
assert.deepEqual(fuseRoutes.slice(0,22).map(f=>f.slot), Array.from({length:22},(_,i)=>i+1))
assert.equal(new Set(fuseRoutes.map(f=>f.slot)).size,fuseRoutes.length)
assert(fuseRoutes.every(f=>f.name[0] && f.name[1]))
for(const f of fuseRoutes) assert.equal(routeWires(f.slot).length,f.related.length,'missing segment for S'+f.slot)
assert(routeWires(1).some(w=>w.toPin==='L1/56b'))
assert(!routeWires(1).some(w=>w.toPin==='L2/56b'))
assert(routeWires(2).some(w=>w.toPin==='L2/56b'))
assert(routeWires(21).some(w=>w.toPin==='R T8/7'))
assert(!routeWires(21).some(w=>w.toPin==='U1/2'))
assert(routeWires(22).some(w=>w.toPin==='U1/2'))
assert.equal(routeWires(18).length,0)
assert(routeWires(39).every(w=>w.id.startsWith('40/3-40-')||w.id.startsWith('39/3-40-')))
assert.equal(routeWires(42).length,26)
assert(routeWires(43).some(w=>w.id==='47/1-3-fuse-out'))
assert(routeWires(92).some(w=>w.id==='46/2-15-mirror-fuse-out'))
assert.equal(relayPositions.length,25)
for(const wire of archivalWireSegments){
 const plan=wirePlan(wire)
 assert.equal(plan.anchors[0].label,wire.fromPin)
 assert.equal(plan.anchors.at(-1)?.label,wire.toPin)
 assert(plan.anchors.every(a=>a.point.every(Number.isFinite)))
 assert(connectedWires(wire).every(w=>w.source?.document.match(/\d+\//)?.[0]===wire.source?.document.match(/\d+\//)?.[0]))
}
assert(routeWires(78).some(w=>w.toPin==='V51/1'))
assert.equal(fuseRoutes.find(f=>f.slot===6)?.diagramAmps,20)
assert.equal(archivalWireSegments.find(w=>w.id==='40/1-8–11-main-positive')?.gaugeMm2,25)
assert.equal(archivalWireSegments.find(w=>w.id==='39/8-103-left-low')?.gaugeMm2,1.5)
const fuseMeshes=mechanics(5).group.getObjectByName('fuses')!.children.filter(n=>n.userData.fuseSlot)
assert.deepEqual(fuseMeshes.map(n=>n.userData.fuseSlot).sort((a,b)=>a-b),Array.from({length:22},(_,i)=>i+1))
console.log('Archive conductor records:', archivalWireSegments.length)
assert.equal(documentedParts.length, 7)
assert.equal(documentedParts[0].lengthMm, 700)
assert.deepEqual(historicalFuses.map(f=>f.slot), Array.from({length:22}, (_,i)=>i+1))
assert.equal(extraHistoricalFuses.length, 6)
assert.equal(modelWires.length, 8)
assert(modelWires.every(w=>w.source===null && w.gaugeMm2===null && w.fromPin===null && w.toPin===null && w.fuseAmps===null))
console.log('OEM evidence: archival fuses and unverified model traces correctly separated')

function verifyCircuits() {
  let cases = 0
  for (const circuit of ['starter', 'alternator', 'headlightL', 'radio']) {
    const run = (fault = 'ok', load = 1) => solve(circuit, fault, load)
    const normal = run()
    assert(normal.current > run('ok', 0.5).current)
    assert.equal(run('ok', 0).current, 0)
    assert.deepEqual(run('ok', -1), run('ok', 0))
    assert.deepEqual(run('ok', 2), normal)
    assert(run('ground').drop > normal.drop)
    assert(run('oxidation').feed < normal.feed)
    for (const fault of ['ok', 'open', 'short', 'overload', 'oxidation', 'ground', 'failed']) {
      for (const load of [0, 0.01, 0.5, 1]) {
        const r = run(fault, load)
        const label = JSON.stringify({ circuit, fault, load })
        const { resistance, ...readings } = r
        assert(load ? Number.isFinite(resistance) : resistance === Infinity, label)
        assert(
          Object.values(readings)
            .flat()
            .every((v) => typeof v === 'boolean' || Number.isFinite(v)),
          label,
        )
        for (let a = 0; a < 4; a++)
          for (let b = 0; b < 4; b++) {
            const ohm = resistanceBetween(circuit, fault, load, a, b)
            assert(ohm >= 0 && ohm === resistanceBetween(circuit, fault, load, b, a), label)
            if (a === b) assert.equal(ohm, 0)
            if (a === 0 && b === 1 && fault === 'open') assert.equal(ohm, Infinity)
          }
        assert.equal(r.voltage, r.points[1] - r.points[2], label)
        assert.equal(r.power, r.current * r.voltage, label)
        assert(r.current >= 0 && r.power >= 0, label)
        const excess = fault === 'short' || fault === 'overload'
        assert.equal(r.blown, excess && r.fuse > 0, label)
        assert.equal(r.blocked, excess && !r.fuse, label)
        const off = excess || fault === 'open' || (fault === 'failed' && circuit === 'alternator')
        assert.equal(r.disconnected, off, label)
        assert.equal(r.current === 0, off || !load, label)
        if (load && ['oxidation', 'ground'].includes(fault))
          assert(r.current < run('ok', load).current, label)
        cases++
      }
    }
  }
  console.log('Circuit scenarios passed', cases)
}

function verifyGeometry(root: Object3D) {
  let meshes = 0,
    triangles = 0
  root.traverse((node) => {
    const mesh = node as Mesh
    if (!mesh.isMesh) return
    const g = mesh.geometry
    const vertices = g.getAttribute('position').count
    assert(vertices > 0)
    for (const [key, attr] of Object.entries(g.attributes)) {
      assert.equal(attr.count, vertices, key)
      assert(attr.array.every(Number.isFinite), key)
    }
    if (g.index) assert(g.index.array.every((i) => i >= 0 && i < vertices))
    const count = g.index?.count ?? vertices
    assert(count > 0 && count % 3 === 0)
    triangles += count / 3
    meshes++
  })
  assert(meshes > 0, root.name)
  return { meshes, triangles }
}

verifyCircuits()

const interior = cabin()
console.log('Cabin', verifyGeometry(interior))

Object.defineProperty(globalThis, 'localStorage', { value: {}, configurable: true })
const { systems, controls } = await import('./src/state.ts')
const ids = systems.flat().sort()
assert.equal(ids.length, 64)
assert.equal(new Set(ids).size, 64)
for (const en of [false, true]) {
  const parts = catalog(en)
  assert.deepEqual(Object.keys(parts).sort(), ids)
  for (const id of ids) {
    for (const field of ['name', 'purpose', 'faults', 'removal'] as const)
      assert(parts[id][field]?.trim(), id + ' ' + field)
    if (parts[id].source) assert.match(parts[id].source!, /^https?:\/\//)
  }
}
console.log('Catalog IDs passed in both languages', ids.length)
const glb = readFileSync(new URL('./public/body.glb', import.meta.url))
assert.equal(glb.readUInt32LE(8), glb.length)
const body = JSON.parse(glb.toString('utf8', 20, 20 + glb.readUInt32LE(12)))
const exterior = new Set<string>(body.nodes.map((n: { name: string }) => n.name.split('__')[0]))
const cabinIds = interior.children.map((c) => c.name)
for (const cylinders of [4, 5]) {
  const start = performance.now()
  const { group, update } = mechanics(cylinders)
  const buildMs = Math.round(performance.now() - start)
  const parts = group.children.map((g) => g.name)
  for (const part of group.children) verifyGeometry(part)
  const stats = verifyGeometry(group)
  // Wiring and ground are created separately by the viewer.
  assert.deepEqual(
    [...exterior, ...cabinIds, ...parts, 'wiring', 'ground'].sort(),
    ids.filter((id) => cylinders === 5 || id !== 'piston5'),
  )
  const moved = new Set<string>()
  const initial = new Map<Object3D, number[]>()
  for (let frame = 0; frame < 120; frame++) {
    const t = frame / 119
    update(1 / 60, {
      ...controls,
      rpm: 4500 * t,
      brake: t,
      clutch: t,
      load: t,
      bump: t * 2 - 1,
      steer: 1 - 2 * t,
      gear: Math.floor(frame / 20),
      start: frame < 5,
    })
    group.updateMatrixWorld(true)
    for (const part of group.children)
      part.traverse((obj) => {
        const m = obj.matrixWorld.elements
        assert(m.every(Number.isFinite), part.name)
        if (!frame) initial.set(obj, m.slice())
        else if (m.some((v, i) => Math.abs(v - initial.get(obj)![i]) > 1e-6)) moved.add(part.name)
      })
  }
  console.log(cylinders, 'cylinder moving groups', [...moved].join(', '))
  for (const id of [
    'crank',
    'camshaft',
    'gearbox',
    'clutch',
    'rack',
    'suspensionF',
    'suspensionR',
    'brakesF',
    'brakesR',
    'driveshaft',
    'alternator',
    'timing',
    ...Array.from({ length: cylinders }, (_, i) => 'piston' + (i + 1)),
  ])
    assert(moved.has(id), id)
  const drive = { ...controls, rpm: 1800, gear: 2 }
  const begin = performance.now()
  for (let i = 0; i < 600; i++) {
    update(1 / 60, drive)
    group.updateMatrixWorld(true)
  }
  console.log({
    cylinders,
    ...stats,
    buildMs,
    updateMsPerFrame: Number(((performance.now() - begin) / 600).toFixed(4)),
  })
}

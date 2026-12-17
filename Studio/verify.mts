// Run with node verify.mts (Node 26). Timing numbers are diagnostics, not pass criteria.
import assert from 'node:assert/strict'
import { solve, resistanceBetween } from './src/circuitModel.ts'
import { cabin } from './src/cabin.ts'
import type { Mesh, Object3D } from 'three'
import { mechanics } from './src/mechanics.ts'
import { catalog } from './src/catalog.ts'
import { readFileSync } from 'node:fs'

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

import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { meshopt, simplify, weld } from '@gltf-transform/functions'
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import { stat } from 'node:fs/promises'
const source = process.argv[2] || 'T4-raw.glb'
await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready])
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder })
for (const file of ['body', 'low']) {
  const doc = await io.read(source)
  if (file === 'low')
    await doc.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: 0.32, error: 0.002 }))
  await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'high' }))
  const dest = 'public/' + file + '.glb'
  await io.write(dest, doc)
  const tris = doc
    .getRoot()
    .listMeshes()
    .reduce(
      (n, m) =>
        n +
        m
          .listPrimitives()
          .reduce((a, p) => a + (p.getIndices() || p.getAttribute('POSITION')).getCount() / 3, 0),
      0,
    )
  console.log(
    dest,
    doc.getRoot().listNodes().length,
    'nodes',
    tris,
    'triangles',
    (await stat(dest)).size,
    'bytes',
  )
}

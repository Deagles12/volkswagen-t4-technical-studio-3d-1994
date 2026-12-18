import * as T from 'three'

// Small z-buffer fallback for machines and embedded browsers without WebGL 2.
// The same scene graph, animation clock, controls and raycaster serve both paths.
export class SoftwareView {
  domElement = document.createElement('canvas')
  private ctx = this.domElement.getContext('2d')!
  private frame!: ImageData
  private pixels!: Uint32Array
  private depths!: Float32Array
  private overlay!: Float32Array
  private projected = new Float32Array(0)
  private handle = 0
  private ratio = 1
  setPixelRatio(ratio: number) {
    this.ratio = Math.min(1, ratio)
  }
  setSize(w: number, h: number) {
    const canvas = this.domElement
    const ratio = Math.min(this.ratio, Math.sqrt(545000 / (w * h)))
    canvas.width = Math.max(1, Math.round(w * ratio))
    canvas.height = Math.max(1, Math.round(h * ratio))
    canvas.style.width = w + 'px'
    canvas.style.height = h + 'px'
    this.frame = this.ctx.createImageData(canvas.width, canvas.height)
    this.pixels = new Uint32Array(this.frame.data.buffer)
    this.depths = new Float32Array(this.pixels.length)
    this.overlay = new Float32Array(this.pixels.length)
  }
  setAnimationLoop(cb: ((time: number) => void) | null) {
    cancelAnimationFrame(this.handle)
    if (!cb) return
    const draw = (time: number) => {
      cb(time)
      this.handle = requestAnimationFrame(draw)
    }
    this.handle = requestAnimationFrame(draw)
  }
  dispose() {
    this.setAnimationLoop(null)
  }
  render(scene: T.Scene, camera: T.Camera) {
    if (!this.frame) return
    camera.updateMatrixWorld()
    scene.updateMatrixWorld()
    const vp = new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    this.pixels.fill(0)
    this.depths.fill(0)
    this.overlay.fill(0)
    const fades: T.Mesh[] = []
    scene.traverseVisible((mesh) => {
      if (!(mesh instanceof T.Mesh) || !mesh.userData.id) return
      if (mesh.material.transparent) fades.push(mesh)
      else this.draw(mesh, vp, false)
    })
    // Only the nearest translucent surface is composited in the CPU view.
    fades.sort((a, b) => (a.material as T.Material).opacity - (b.material as T.Material).opacity)
    for (const mesh of fades) this.draw(mesh, vp, true)
    this.ctx.putImageData(this.frame, 0, 0)
  }
  private draw(mesh: T.Mesh, vp: T.Matrix4, alpha: boolean) {
    const geo = mesh.geometry,
      mat = mesh.material as T.MeshStandardMaterial
    const pos = geo.getAttribute('position'),
      vertices = pos.array,
      indices = geo.index?.array
    const total = indices ? indices.length : pos.count
    const { width: w, height: h } = this.frame
    const m = new T.Matrix4().multiplyMatrices(vp, mesh.matrixWorld).elements
    const world = mesh.matrixWorld.elements
    if (this.projected.length < pos.count * 3) this.projected = new Float32Array(pos.count * 3)
    const p = this.projected
    for (let i = 0; i < pos.count * 3; i += 3) {
      const x = vertices[i],
        y = vertices[i + 1],
        z = vertices[i + 2]
      const depth = m[3] * x + m[7] * y + m[11] * z + m[15]
      const inv = depth > 0.012 ? 1 / depth : 0
      p[i] = (1 + (m[0] * x + m[4] * y + m[8] * z + m[12]) * inv) * w * 0.5
      p[i + 1] = (1 - (m[1] * x + m[5] * y + m[9] * z + m[13]) * inv) * h * 0.5
      p[i + 2] = inv
    }
    const color = mat.color.clone()
    if (mat.emissive) color.add(mat.emissive)
    color.convertLinearToSRGB().multiplyScalar(255)
    const zbuf = this.depths,
      layer = this.overlay,
      px = this.pixels
    for (let f = 0; f < total; f += 3) {
      const i = 3 * (indices ? indices[f] : f),
        j = 3 * (indices ? indices[f + 1] : f + 1),
        k = 3 * (indices ? indices[f + 2] : f + 2)
      const az = p[i + 2],
        bz = p[j + 2],
        cz = p[k + 2]
      if (!(az && bz && cz)) continue
      const ax = p[i],
        ay = p[i + 1],
        bx = p[j],
        by = p[j + 1],
        cx = p[k],
        cy = p[k + 1]
      const u = bx - ax,
        v = by - ay,
        s = cx - ax,
        t = cy - ay
      const det = u * t - v * s
      if (Math.abs(det) < 0.022 || (det > 0 && mat.side === T.FrontSide)) continue
      const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx))),
        x1 = Math.min(w - 1, Math.floor(Math.max(ax, bx, cx)))
      const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy))),
        y1 = Math.min(h - 1, Math.floor(Math.max(ay, by, cy)))
      if (x1 < x0 || y1 < y0) continue
      const dx = vertices[j] - vertices[i],
        dy = vertices[j + 1] - vertices[i + 1],
        dz = vertices[j + 2] - vertices[i + 2]
      const ex = vertices[k] - vertices[i],
        ey = vertices[k + 1] - vertices[i + 1],
        ez = vertices[k + 2] - vertices[i + 2]
      const nx = dy * ez - dz * ey,
        ny = dz * ex - dx * ez,
        nz = dx * ey - dy * ex
      const a = world[0] * nx + world[4] * ny + world[8] * nz,
        b = world[1] * nx + world[5] * ny + world[9] * nz,
        c = world[2] * nx + world[6] * ny + world[10] * nz
      const shade = mat.emissive
        ? 0.65 +
          0.51 * Math.max(0, (-0.54 * a + 0.78 * b + 0.33 * c) / (Math.sqrt(a * a + b * b + c * c) || 1))
        : 1
      const red = Math.min(255, color.r * shade) | 0,
        green = Math.min(255, color.g * shade) | 0,
        blue = Math.min(255, color.b * shade) | 0
      const packed = 0xff000000 | (blue << 16) | (green << 8) | red
      const ud = t / det,
        vd = -v / det
      for (let y = y0; y <= y1; y++) {
        let l = ((x0 - ax) * t - (y - ay) * s) / det,
          r = (u * (y - ay) - v * (x0 - ax)) / det
        for (let x = x0, n = y * w + x0; x <= x1; x++, n++, l += ud, r += vd) {
          if (l < 0 || r < 0 || l + r > 1) continue
          if (mat.wireframe && Math.min(l, r, 1 - l - r) > 0.028) continue
          const z = az + l * (bz - az) + r * (cz - az)
          if (mat.depthTest && z <= zbuf[n]) continue
          if (!alpha) {
            px[n] = packed
            zbuf[n] = z
            continue
          }
          if (z <= layer[n]) continue
          layer[n] = z
          const prev = px[n],
            o = mat.opacity,
            remain = ((1 - o) * (prev >>> 24)) / 255,
            sum = o + remain
          if (sum === 0) continue
          px[n] =
            ((sum * 255) << 24) |
            (((blue * o + ((prev >> 16) & 255) * remain) / sum) << 16) |
            (((green * o + ((prev >> 8) & 255) * remain) / sum) << 8) |
            ((red * o + (prev & 255) * remain) / sum)
        }
      }
    }
  }
}

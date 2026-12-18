import * as T from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { cabin } from './cabin'
import { mechanics } from './mechanics'
import { solve } from './circuitModel'
import { fuseRoute } from './fuseRoutes'
import { selectedPlans } from './wireRoutes3D'
import { get, set, useStudio, groupOf, outer, available, depth, select, view } from './state'

const v = (...p: number[]) => new T.Vector3(...p)
const pivot: Record<string, T.Vector3> = {
  doorL: v(-1.65, 1, 0.89),
  doorR: v(-1.65, 1, -0.89),
  hood: v(-1.81, 1.14, 0),
  hatch: v(2.22, 1.84, 0),
}
pivot.mirrorL = pivot.doorL
pivot.mirrorR = pivot.doorR
const extend = (x: number) => 0.4 * T.MathUtils.smoothstep(x, 0.86, 1.05)
function shell(src: T.Object3D) {
  const root = new T.Group(),
    buckets = new Map<string, Map<T.Material, T.BufferGeometry[]>>()
  src.updateMatrixWorld(true)
  src.traverse((n) => {
    if (!(n instanceof T.Mesh)) return
    const id = n.name.split('__')[0],
      m = n.material
    if (!buckets.has(id)) buckets.set(id, new Map())
    const set = buckets.get(id)!
    if (!set.has(m)) set.set(m, [])
    const raw = n.geometry.index ? n.geometry.toNonIndexed() : n.geometry.clone()
    const geo = new T.BufferGeometry()
    for (const key of ['position', 'normal']) {
      const a = raw.getAttribute(key),
        f = new Float32Array(a.count * 3)
      for (let i = 0; i < a.count; i++) {
        f[i * 3] = a.getX(i)
        f[i * 3 + 1] = a.getY(i)
        f[i * 3 + 2] = a.getZ(i)
      }
      geo.setAttribute(key, new T.BufferAttribute(f, 3))
    }
    geo.applyMatrix4(n.matrixWorld)
    const p = geo.attributes.position
    if (get().config.long) for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + extend(p.getX(i)))
    const c = pivot[id]?.clone() || v()
    if (id === 'hatch' && get().config.long) c.x += 0.4
    geo.translate(-c.x, -c.y, -c.z)
    set.get(m)!.push(geo)
  })
  for (const [id, materials] of buckets) {
    const g = new T.Group()
    g.name = id
    root.add(g)
    if (pivot[id]) g.position.copy(pivot[id])
    if (id === 'hatch' && get().config.long) g.position.x += 0.4
    for (const [base, array] of materials) {
      const m = base.clone() as T.MeshStandardMaterial
      if (m.name.includes('glass')) {
        if (get().config.van && ['slider', 'glass'].includes(id)) {
          m.color.set(0xc4cbd1)
          m.metalness = 0.32
          m.roughness = 0.3
          m.transparent = false
          m.opacity = 1
          m.depthWrite = true
          m.side = T.DoubleSide
        } else {
          m.color.set(0x142634)
          m.opacity = 0.72
          m.depthWrite = false
          m.side = T.FrontSide
          m.roughness = 0.15
          m.metalness = 0.32
        }
      }
      if (m.name.includes('paint')) {
        m.color.set(0xbac8d6)
        m.roughness = 0.24
        m.metalness = 0.45
      }
      g.add(new T.Mesh(mergeGeometries(array)!, m))
    }
  }
  return root
}
const batt = [-1.575, 0.985, 0.579],
  fuses = [-1.12, 0.76, 0.71],
  alt = [-1.97, 0.57, -0.37]
const paths: Record<string, number[][]> = {
  radio: [
    batt,
    [-1.54, 0.99, 0.8],
    [-1.41, 0.78, 0.8],
    fuses,
    [-1.32, 0.875, 0.465],
    [-1.3, 0.95, 0.1],
    [-1.276, 0.944, 0],
  ],
  starter: [batt, [-1.57, 0.77, 0.565], [-1.52, 0.55, 0.35], [-1.76, 0.55, 0.29], [-1.93, 0.47, 0.226]],
  alternator: [alt, [-1.93, 0.52, -0.05], [-1.91, 0.48, 0.226], [-1.62, 0.6, 0.39], batt],
  headlightL: [
    batt,
    [-1.51, 1, 0.78],
    fuses,
    [-1.29, 0.71, 0.79],
    [-1.78, 0.735, 0.83],
    [-2.06, 0.79, 0.775],
    [-2.163, 0.827, 0.623],
  ],
}
function harness() {
  const group = new T.Group(),
    ground = new T.Group()
  group.name = 'wiring'
  ground.name = 'ground'
  const traces: Array<{ id: string; path: T.CatmullRomCurve3; points: T.Mesh[]; mesh: T.Mesh }> = []
  for (const [id, line] of Object.entries(paths)) {
    const dest = id === 'alternator' ? alt : line.at(-1)!
    for (const [isG, list] of [
      [false, line],
      [
        true,
        [
          dest,
          [dest[0] - 0.02, dest[1] - 0.09, dest[2]],
          [-1.84, 0.49, 0.53],
          [-1.87, 0.76, 0.53],
          [-1.85, 0.965, 0.535],
          [-1.785, 0.985, 0.579],
        ],
      ],
    ] as const) {
      const points3D = list.map((a) => v(...a))
      if (id === 'alternator' && isG) points3D.reverse()
      const path = new T.CatmullRomCurve3(points3D)
      const mesh = new T.Mesh(
        new T.TubeGeometry(path, 58, 0.012, 8),
        new T.MeshBasicMaterial({ color: isG ? 0x56bdff : 0xff754e }),
      )
      const g = isG ? ground : group
      g.add(mesh)
      const points = Array.from(
        { length: 13 },
        () =>
          new T.Mesh(new T.SphereGeometry(0.014, 10, 8), new T.MeshBasicMaterial({ color: 0xfff4be })),
      )
      g.add(...points)
      traces.push({ id, path, points, mesh })
    }
  }
  return { group, ground, traces }
}
function floor() {
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: { lines: { value: 1 }, shadow: { value: 1 }, extra: { value: 0 } },
    vertexShader:
      'varying vec3 wp; void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}',
    fragmentShader: `varying vec3 wp; uniform float lines,shadow,extra;
 float grid(vec2 p){vec2 f=abs(fract(p-.5)-.5)/fwidth(p);return 1.-min(min(f.x,f.y),1.);}
 void main(){vec2 q=wp.xz;float g=(.18*grid(q*2.)+.17*grid(q))*exp(-dot(q,q)*.021)*lines;
 vec2 p=abs(q-vec2(extra*.5,0.));float a=length(max(p-vec2(1.69+extra*.5,.525),0.));
 float b=length(vec2(abs(p.x-1.46-extra*.5)*.82,abs(p.y-.78)));
 float s=(.82*exp(-a*a*2.95)+.95*exp(-b*b*34.))*shadow;
 gl_FragColor=vec4(mix(vec3(.32,.42,.53),vec3(.003,.006,.009),min(1.,s*3.5)),min(.97,g+s));}`,
  })
  const obj = new T.Mesh(new T.PlaneGeometry(60, 60), mat)
  obj.rotation.x = -Math.PI / 2
  obj.position.y = -0.005
  return obj
}
function dispose(o: T.Object3D) {
  o.traverse((n) => {
    if (n instanceof T.Mesh) {
      n.geometry.dispose()
      n.material.dispose()
    }
  })
}
export async function mount(host: HTMLElement, ready: (cpu: boolean) => void) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(31, 1, 0.012, 100)
  let gpu: T.WebGLRenderer | undefined
  let env: T.WebGLRenderTarget | undefined
  if (location.hash !== '#cpu') {
    try {
      const surface = document.createElement('canvas')
      const context = surface.getContext('webgl2', {
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      })
      if (context) {
        gpu = new T.WebGLRenderer({ canvas: surface, context, alpha: true, antialias: true })
        gpu.toneMapping = T.ACESFilmicToneMapping
        gpu.toneMappingExposure = 0.89
        const pmrem = new T.PMREMGenerator(gpu),
          room = new RoomEnvironment()
        env = pmrem.fromScene(room, 0.04)
        scene.environment = env.texture
        scene.environmentIntensity = 0.7
        room.dispose()
        pmrem.dispose()
        surface.addEventListener(
          'webglcontextlost',
          () => {
            if (surface.isConnected) {
              location.hash = 'cpu'
              location.reload()
            }
          },
          { once: true },
        )
      }
    } catch (err) {
      console.warn('Switching to CPU rendering', err)
      gpu?.dispose()
      gpu = undefined
    }
  }
  const renderer = gpu ?? new (await import('./SoftwareView')).SoftwareView()
  const canvas = renderer.domElement
  host.prepend(canvas)
  const key = new T.DirectionalLight(0xfff6ef, 1.78)
  key.position.set(-4, 8, 0.85)
  const rim = new T.DirectionalLight(0xc9e0ff, 2.7)
  rim.position.set(2, 4, -4)
  const pad = floor()
  scene.add(key, rim, new T.HemisphereLight(0xe0eeff, 0x586579, 0.41), pad)
  const orbit = new OrbitControls(camera, canvas)
  orbit.enableDamping = true
  orbit.dampingFactor = 0.15
  orbit.minDistance = 0.065
  orbit.maxDistance = 23
  orbit.zoomSpeed = 0.92
  const root = new T.Group()
  scene.add(root)
  const selectedWires = new T.Group()
  scene.add(selectedWires)
  let selectedWiresKey = ''
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const lod = () =>
    !gpu ||
    get().quality === 'low' ||
    (get().quality === 'auto' && (innerWidth < 720 || navigator.hardwareConcurrency < 6))
      ? 'low.glb'
      : 'body.glb'
  const assets = new Map<string, T.Object3D>()
  async function asset(file: string) {
    if (!assets.has(file)) {
      const embedded = (window as Window & { t4assets?: Record<string, string> }).t4assets?.[file]
      if (embedded) {
        // Avoid fetch(data:...) in local previews with a restrictive connect-src policy.
        const raw = atob(embedded.slice(embedded.indexOf(',') + 1))
        const bytes = new Uint8Array(raw.length)
        for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
        assets.set(file, (await loader.parseAsync(bytes.buffer, '')).scene)
      } else assets.set(file, (await loader.loadAsync(import.meta.env.BASE_URL + file)).scene)
    }
    return assets.get(file)!
  }
  const initial = lod()
  let src = await asset(initial).catch((err) => {
    if (initial === 'low.glb') throw err
    return asset('low.glb')
  })
  let mech: ReturnType<typeof mechanics>, wires: ReturnType<typeof harness>
  type Part = { o: T.Object3D; base: T.Vector3; center: T.Vector3; size: number; out: T.Vector3 }
  const parts = new Map<string, Part>()
  let dirty = true,
    moving = 0,
    tween = 0,
    prev = performance.now(),
    wheelSpin = 0
  const target = v(),
    eye = v()
  function assemble() {
    dispose(root)
    root.clear()
    parts.clear()
    const s = get(),
      c = cabin()
    mech = mechanics(s.config.motor === 'AAB' ? 5 : 4)
    wires = harness()
    for (const g of [
      ...shell(src).children,
      ...c.children,
      ...mech.group.children,
      wires.group,
      wires.ground,
    ]) {
      const id = g.name
      if (!available(id, s.config)) {
        dispose(g)
        continue
      }
      if (s.config.long && !outer(id)) {
        if (['floor', 'exhaust', 'fuelLine'].includes(id)) {
          g.updateMatrixWorld(true)
          g.traverse((o) => {
            if (o instanceof T.Mesh) {
              const geom = (o.geometry = o.geometry.clone()),
                p = geom.attributes.position,
                inv = o.matrixWorld.clone().invert()
              for (let i = 0; i < p.count; i++) {
                const q = v().fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld)
                q.x += extend(q.x)
                q.applyMatrix4(inv)
                p.setXYZ(i, q.x, q.y, q.z)
              }
            }
          })
        } else if (['wheelRL', 'wheelRR', 'brakesR', 'suspensionR', 'benchRear'].includes(id))
          g.position.x += 0.4
      }
      root.add(g)
      g.updateMatrixWorld(true)
      const bounds = new T.Box3().setFromObject(g),
        center = bounds.getCenter(v()),
        size = bounds.getSize(v()).length()
      const out = center
        .clone()
        .sub(v(0, 0.69, 0))
        .multiply(v(0.46, 1.3, 1.7))
      if (outer(id)) {
        out.y += 0.63
        if (id === 'body') out.set(0, 2.06, 0)
      }
      if (id.startsWith('wheel')) out.z *= 1.35
      if (id.startsWith('piston')) out.y += 0.61
      if (['head', 'camshaft'].includes(id)) out.y += 1.03
      if (id === 'hood') out.y += 1.5
      if (id.startsWith('brakes')) out.y -= 0.51
      parts.set(id, { o: g, center, size, base: g.position.clone(), out })
      g.traverse((n) => {
        if (n instanceof T.Mesh) {
          n.userData.id = id
          const m = (n.material = n.material.clone())
          n.userData.initial = {
            opacity: m.opacity,
            transparent: m.transparent,
            depthWrite: m.depthWrite,
            color: m.color.clone(),
            emit: m.emissive?.clone(),
          }
        }
      })
    }
    pad.material.uniforms.extra.value = s.config.long ? 0.4 : 0
  }
  function change() {
    const s = get(),
      sel = s.selected,
      active = s.mode === 4,
      sim = s.mode === 5,
      diag = s.mode === 6 && s.highlight.length > 0,
      expanded = s.mode === 3,
      partsMode = s.mode === 2
    const focusFuse = active && s.fuseSlot ? fuseRoute(s.fuseSlot) : undefined
    const plans = active && !s.boardMode ? selectedPlans(s.wireId,s.fuseSlot,s.wireChain) : []
    const planKey=active&&!s.boardMode?[s.wireId,s.fuseSlot,s.config.long,s.wireChain].join(':'):''
    if(planKey!==selectedWiresKey){
      dispose(selectedWires);selectedWires.clear();selectedWiresKey=planKey
      const palette:Record<string,number>={ro:0xe84746,br:0x996044,sw:0x454a55,ws:0xf2f3f5,ge:0xf3c844,gn:0x36ca75,bl:0x48aaff,gr:0x9ca6b0,li:0xb68afa}
      for(const plan of plans){
        const points=plan.anchors.map(a=>v(a.point[0]+(s.config.long?extend(a.point[0]):0),a.point[1],a.point[2]))
        const color=palette[plan.wire.color?.split('/')[0]||'']||0x58a6ff
        for(let i=1;i<points.length;i++){
          const start=points[i-1],end=points[i]
          const mid=start.clone().lerp(end,.5);mid.y+=.08
          const path=new T.CatmullRomCurve3([start,mid,end])
          const mesh=new T.Mesh(new T.TubeGeometry(path,28,.009,8),new T.MeshBasicMaterial({color,depthTest:false,depthWrite:false,transparent:true}))
          mesh.renderOrder=20
          mesh.userData={id:'wiring',wireId:plan.wire.id};selectedWires.add(mesh)
          const stripes=plan.wire.color?.split('/').slice(1)||[]
          // Colored bands distinguish documented multi-color insulation at this schematic scale.
          for(let j=0;j<stripes.length;j++)for(let k=1;k<=5;k++){
            const t=(k-.42+j*.20)/6, finish=Math.min(.99,t+.025)
            const stripePath=new T.CatmullRomCurve3([path.getPointAt(t),path.getPointAt((t+finish)/2),path.getPointAt(finish)])
            const stripe=new T.Mesh(new T.TubeGeometry(stripePath,4,.010,8),new T.MeshBasicMaterial({color:palette[stripes[j]]||0xffffff,depthTest:false,depthWrite:false,transparent:true}))
            stripe.renderOrder=21
            stripe.userData={id:'wiring',wireId:plan.wire.id};selectedWires.add(stripe)
          }
        }
        points.forEach((point,i)=>{
          const node=new T.Mesh(new T.SphereGeometry(i===0||i===points.length-1?.025:.018,12,8),new T.MeshBasicMaterial({color:0xe6edf3,depthTest:false,depthWrite:false,transparent:true}))
          node.renderOrder=22
          node.position.copy(point);node.userData={id:'wiring',wireId:plan.wire.id};selectedWires.add(node)
        })
      }
    }
    selectedWires.visible=active&&!s.schema&&!s.fuseView&&!s.boardMode
    const inner = sel && !outer(sel) && !sel.startsWith('wheel')
    for (const [id, { o, size }] of parts) {
      const high = id === sel || s.highlight.includes(id)
      const trace = s.boardMode?['fuses','relay'].includes(id):plans.length?['fuses',...plans.flatMap(p=>p.parts)].includes(id):focusFuse ? ['fuses','battery', ...focusFuse.parts, ...(focusFuse.trace ? ['wiring','ground'] : [])].includes(id) : [
        'battery',
        s.circuit,
        'ground',
        'wiring',
        ...(['radio', 'headlightL'].includes(s.circuit) ? ['fuses'] : []),
      ].includes(id)
      const ghost = !!(
        !high &&
        !s.isolated &&
        ((active && !trace) ||
          (diag && !s.highlight.includes(id)) ||
          ((inner || sim || s.mode === 1) && outer(id)) ||
          ((inner || sim) && ['floor', 'dashboard'].includes(id)) ||
          (inner && size > 0.26 && ['engine', 'head', 'radiator', 'airFilter'].includes(id)) ||
          (sim &&
            [
              'radiator',
              'airFilter',
              'battery',
              'coolant',
              'seatL',
              'seatR',
              'bench',
              'benchRear',
              'speakers',
            ].includes(id)) ||
          (inner &&
            s.mode !== 4 &&
            ![0, 11].includes(groupOf(sel)) &&
            groupOf(sel) !== groupOf(id) &&
            !s.isolated))
      )
      o.visible =
        !s.hidden.includes(id) &&
        (!s.isolated || s.isolated === id) &&
        (!partsMode || s.layer <= depth(id))
      o.traverse((n) => {
        if (!(n instanceof T.Mesh)) return
        const m = n.material,
          a = n.userData.initial
        const alpha =
          active || diag
            ? outer(id)
              ? diag
                ? 0.115
                : 0.04
              : 0.014
            : sim
              ? 0.03
              : inner
                ? 0.055
                : 0.17
        if (m.transparent !== (ghost || a.transparent)) m.needsUpdate = true
        m.transparent = ghost || a.transparent
        m.opacity = ghost ? alpha : a.opacity
        m.depthWrite = !ghost && a.depthWrite
        m.color.copy(a.color)
        if (ghost) m.color.set(active || diag ? 0x334b68 : 0x5787a7)
        if (m.emissive) {
          m.emissive.copy(a.emit)
          if (high && !s.isolated) m.emissive.set(diag ? 0xe3580c : 0x07498b)
          else if (active && trace) m.emissive.set(focusFuse && focusFuse.parts.includes(id) ? 0x8f4810 : 0x135a83)
          if (sim && id === 'alternator')
            m.emissive.setRGB(0.03, s.drive.load * 0.22, s.drive.load * 0.55)
          if (sim && id.startsWith('brakes')) m.emissive.setRGB(s.drive.brake * 0.64, 0.035, 0.015)
          if (sim && id === 'starter' && s.drive.start) m.emissive.set(0xff860e)
          if (active && id === 'headlightL' && s.circuit === id && m.name.includes('lens'))
            m.emissive.setScalar(Math.min(3, solve(id, s.fault, s.drive.load).current) * Number(s.power))
        }
        if(focusFuse && id==='fuses' && n.userData.fuseSlot){
          if(n.userData.fuseSlot===focusFuse.slot){m.color.set(0xffce67);m.emissive?.set(0xff9600)}
          else {m.color.multiplyScalar(.28);m.emissive?.set(0x000000)}
        }
        if(s.boardMode && id==='fuses' && n.userData.fuseSlot){m.color.copy(a.color);if(n.userData.fuseSlot===s.fuseSlot)m.emissive?.set(0xff9600)}
        if(s.boardMode && id==='relay' && n.userData.relaySlot===s.relaySlot)m.emissive?.set(0xff9600)
        m.wireframe = s.wireframe
        n.userData.ghost = ghost
        n.renderOrder = ghost ? 3 : 0
      })
    }
    for (const t of wires.traces)
      t.mesh.visible =
        (!plans.length&&!s.boardMode)&&(active
          ? focusFuse ? t.id === focusFuse.trace : t.id === s.circuit
          : diag
            ? s.highlight.includes(t.id) ||
              (s.highlight.includes('fuses') && !s.highlight.includes('headlightL') && t.id === 'radio')
            : s.mode === 1 || s.mode === 2 || expanded || ['wiring', 'ground'].includes(sel)) &&
        (s.config.audio || t.id !== 'radio')
    pad.material.uniforms.lines.value = +s.grid
    pad.material.uniforms.shadow.value = Number(
      !s.isolated && !expanded && s.layer < 2 && !sim && !active,
    )
    dirty = true
    moving = gpu ? 32 : 14
  }
  function aim() {
    const s = get(),
      part = parts.get(s.selected),
      x = s.config.long ? 0.2 : 0
    const a = camera.aspect,
      f = Math.tan((31 * Math.PI) / 360)
    target.set(x, 0.94, 0)
    let dir = v(-0.89, 0.39, 1),
      r = Math.max(1.68, (s.config.long ? 3.02 : 2.77) / a) / f
    if (s.mode === 3) {
      r *= 1 + s.explode * 0.81
      target.y += s.explode * 0.68
    }
    if (s.open.length) r *= 1.08
    switch (s.view) {
      case 'other':
        dir = v(-0.74, 0.36, -1)
        r *= 1.06
        break
      case 'tail':
        dir = v(0.89, 0.42, 1)
        r *= 1.28
        target.x += 0.48
        break
      case 'side':
        dir = v(0, 0.08, 1)
        break
      case 'front':
        dir = v(-1, 0.07, 0)
        r = Math.max(1.5, 1.44 / a) / f
        break
      case 'rear':
        dir = v(1, 0.07, 0)
        r = Math.max(1.5, 1.44 / a) / f
        break
      case 'top':
        dir = v(0, 1, 0.0001)
        break
      case 'bottom':
        dir = v(0, -1, 0.001)
        target.y = 0.51
        break
      case 'inside':
        target.set(-1.445, 0.995, 0.14)
        dir = v(1, 0.37, -0.16)
        r = 1.02
        break
      case 'motor':
        target.set(-1.71, 0.68, 0)
        r = Math.max(2.4, 3.2 / a)
        dir = v(-1, 0.36, 0.31)
        break
      case 'electrical':
        target.set(-1.62, 0.8, 0.36)
        r = Math.max(3.25, 3.68 / a)
        dir = v(0.98, 0.89, 0.35)
        break
      case 'focus':
        if (part) {
          target.copy(part.center).addScaledVector(part.out, s.mode === 3 ? s.explode : 0)
          if (s.open.length && outer(s.selected)) new T.Box3().setFromObject(part.o).getCenter(target)
          const id = s.selected
          dir =
            id === 'radio' || id === 'dashboard' || id === 'steeringWheel'
              ? v(1, 0.3, -0.1)
              : id === 'slider' || (id.endsWith('R') && !id.startsWith('suspension'))
                ? v(-0.44, 0.3, -1)
                : id.startsWith('tail') || id === 'hatch'
                  ? v(1, 0.22, 0.35)
                  : id.startsWith('wheel')
                    ? v(-0.22, 0.2, target.z)
                    : outer(id)
                      ? dir
                      : v(-0.8, 0.71, 0.48)
          r = Math.min(r, Math.max(0.59, part.size * 2.16) * Math.max(1, 1 / a))
        }
        break
    }
    if(s.mode===4&&s.boardMode){
      target.set(-1.075,.883,.711);dir=v(1,.04,.01);r=Math.max(.19,.15/a)/f
    }else if(s.mode===4&&(s.wireId||s.fuseSlot)&&!s.fuseView){
      const plans=selectedPlans(s.wireId,s.fuseSlot,s.wireChain)
      if(plans.length){
        const bounds=new T.Box3()
        for(const p of plans)for(const anchor of p.anchors){const [x,y,z]=anchor.point;bounds.expandByPoint(v(x+(s.config.long?extend(x):0),y,z))}
        bounds.getCenter(target);const size=bounds.getSize(v());dir=v(-.80,.56,1)
        r=Math.max(.90,(Math.max(size.x,size.z)*.68+.40)/Math.max(.7,a),size.y*.75+.42)/f
        if(size.length()<.4 && plans.every(p=>p.anchors.every(anchor=>['fuses','relay'].includes(anchor.part)))){
          dir=v(1,.19,.20);r=Math.max(.20,.14/a,size.length()*.85)/f
        }
      }
    }
    eye.copy(target).addScaledVector(dir.normalize(), r)
    tween = 1
    dirty = true
  }
  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight
    if (!w || !h) return
    const q = get().quality
    renderer.setPixelRatio(
      q === 'low'
        ? 0.85
        : q === 'high'
          ? 2
          : Math.min(1.6, Math.max(innerWidth > 1100 ? 1.3 : 1, devicePixelRatio)),
    )
    renderer.setSize(w, h)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    aim()
  }
  assemble()
  change()
  resize()
  camera.position.copy(eye)
  orbit.target.copy(target)
  orbit.update()
  const obs = new ResizeObserver(resize)
  obs.observe(host)
  orbit.addEventListener('start', () => {
    tween = 0
  })
  orbit.addEventListener('change', () => {
    dirty = true
  })
  const unsub = useStudio.subscribe((s, old) => {
    if (s.config !== old.config) assemble()
    if (s.quality !== old.quality) {
      resize()
      const file = lod()
      asset(file).then((obj) => {
        if (lod() === file && obj !== src) {
          src = obj
          assemble()
          change()
        }
      })
    }
    change()
    if (s.rev !== old.rev || s.explode !== old.explode || s.config !== old.config) aim()
  })
  const ray = new T.Raycaster(),
    pointer = new T.Vector2(),
    down = new T.Vector2()
  canvas.onpointerdown = (e) => {
    down.set(e.clientX, e.clientY)
  }
  canvas.onclick = (e) => {
    const b = canvas.getBoundingClientRect()
    if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) return
    pointer.set(((e.clientX - b.x) / b.width) * 2 - 1, 1 - ((e.clientY - b.y) / b.height) * 2)
    ray.setFromCamera(pointer, camera)
    const hit = ray.intersectObjects([root,selectedWires]).find(({ object: o }) => {
      for (let p: T.Object3D | null = o; p; p = p.parent) if (!p.visible) return false
      return !o.userData.ghost && o.userData.id
    })
    if(hit && get().mode===4 && hit.object.userData.wireId){set({wireId:hit.object.userData.wireId,wireChain:false,boardMode:false,fuseSlot:0,relaySlot:0});view('wire')}
    else if(hit && get().mode===4 && hit.object.userData.id==='fuses') {set({boardMode:true,wireId:'',fuseView:false,fuseSlot:hit.object.userData.fuseSlot||get().fuseSlot||1,relaySlot:0,schema:false,selected:'',isolated:''});view('board')}
    else if(hit && get().mode===4 && hit.object.userData.id==='relay'){set({boardMode:true,wireId:'',fuseView:false,fuseSlot:0,relaySlot:hit.object.userData.relaySlot||0,schema:false,selected:'',isolated:''});view('board')}
    else if (hit) select(hit.object.userData.id)
    else if (get().selected) select('')
  }
  canvas.ondblclick = () => view('home')
  const updateLabels = () => {
    const dir = camera.position.clone().sub(orbit.target).normalize()
    host.querySelectorAll<HTMLElement>('[data-pin]').forEach((el) => {
      const [x, y, z] = el.dataset.pin!.split(',').map(Number),
        pos = v(x + (get().config.long ? extend(x) : 0), y, z).project(camera)
      el.style.left = 50 + pos.x * 50 + '%'
      el.style.top = 50 - pos.y * 50 + '%'
      el.style.visibility = el.dataset.wire
        ? 'visible'
        : dir.z > 0.33 &&
            dir.x < -0.15 &&
            dir.y > -0.1 &&
            dir.y < 0.68 &&
            parts.get(el.dataset.id!)?.o.visible
          ? 'visible'
          : 'hidden'
    })
    host.querySelectorAll<SVGGElement>('[data-axis]').forEach((el) => {
      const p = v(...el.dataset.axis!.split(',').map(Number)).applyQuaternion(
        camera.quaternion.clone().invert(),
      )
      const x = p.x * 28,
        y = p.y * -28
      el.children[0].setAttribute('x2', String(x))
      el.children[0].setAttribute('y2', String(y))
      el.children[1].setAttribute('transform', 'translate(' + x + ',' + y + ')')
    })
  }
  function step(now: number) {
    const dt = Math.min(0.09, (now - prev) / 1000)
    prev = now
    const s = get(),
      sim = s.mode === 5,
      active = s.mode === 4,
      c = s.drive
    if (s.schema && active) return
    const lens = s.view === 'inside' ? 64 : 31
    if (lens !== camera.fov) {
      camera.fov = Math.abs(camera.fov - lens) < 0.1 ? lens : T.MathUtils.damp(camera.fov, lens, 9, dt)
      camera.updateProjectionMatrix()
      dirty = true
    }
    if (tween) {
      const f = 1 - Math.exp(-dt * 8.6)
      orbit.target.lerp(target, f)
      camera.position.lerp(eye, f)
      if (camera.position.distanceTo(eye) < 0.002) tween = 0
    }
    orbit.update()
    if (!dirty && !sim && (!active || !s.power) && moving <= 0) return
    dirty = false
    moving--
    const rpm = c.start ? 220 : c.rpm
    mech.update(dt, { ...c, rpm })
    wheelSpin -=
      ((dt * rpm) / 3600) * 6.28 * (c.gear ? 0.16 * c.gear : 0) * (1 - c.clutch) * (1 - c.brake)
    for (const [id, { o, base, out }] of parts) {
      const key = id.replace('mirror', 'door')
      const p = (o.userData.open = T.MathUtils.lerp(
        o.userData.open || 0,
        s.open.includes(key) ? 1 : 0,
        1 - Math.exp(-12 * dt),
      ))
      o.position.copy(base).addScaledVector(out, s.mode === 3 ? s.explode : 0)
      if (key === 'doorL' || key === 'doorR') o.rotation.y = (key === 'doorL' ? -1 : 1) * p * 1.07
      if (id === 'hood' || id === 'hatch') o.rotation.z = (id === 'hood' ? -1.49 : 1.49) * p
      if (id === 'slider') {
        o.position.x += 1.2 * p
        o.position.z -= 0.128 * Math.min(1, p * 5)
      }
      if (id.startsWith('wheel')) {
        o.position.y += 0.085 * c.bump
        o.rotation.set(0, id.startsWith('wheelF') ? 0.46 * c.steer : 0, wheelSpin, 'YXZ')
      }
      if (id === 'steeringWheel') o.rotation.z = c.steer * 3.3
      if (id === 'shifter') {
        o.rotation.x = c.gear ? ((c.gear - 1) >> 1) * 0.16 - 0.16 : 0
        o.rotation.z = c.gear ? (c.gear % 2 ? 0.19 : -0.19) : 0
      }
    }
    const flow = solve(s.circuit, s.fault, c.load).current
    for (const t of wires.traces)
      t.points.forEach((p, i) => {
        p.visible = active && !s.fuseSlot && t.mesh.visible && !!flow && s.power
        if (p.visible) t.path.getPointAt((now * 0.00022 + i / t.points.length) % 1, p.position)
      })
    renderer.render(scene, camera)
    updateLabels()
  }
  step(performance.now())
  ready(!gpu)
  renderer.setAnimationLoop(step)
  return {
    zoom: (by: number) => {
      tween = 0
      camera.position.sub(orbit.target).multiplyScalar(by).add(orbit.target)
      dirty = true
    },
    dispose: () => {
      renderer.setAnimationLoop(null)
      obs.disconnect()
      unsub()
      orbit.dispose()
      dispose(scene)
      env?.dispose()
      renderer.dispose()
      canvas.remove()
    },
  }
}

import { create } from 'zustand'
export const systems = [
  [
    'body',
    'hood',
    'doorL',
    'doorR',
    'slider',
    'hatch',
    'bumper',
    'grille',
    'mirrorL',
    'mirrorR',
    'windshield',
    'glass',
    'wipers',
  ],
  [
    'engine',
    'head',
    'crank',
    'camshaft',
    'timing',
    'piston1',
    'piston2',
    'piston3',
    'piston4',
    'piston5',
    'airFilter',
  ],
  ['gearbox', 'clutch', 'driveshaft'],
  ['suspensionF', 'suspensionR', 'wheelFL', 'wheelFR', 'wheelRL', 'wheelRR'],
  ['steeringWheel', 'rack'],
  ['brakesF', 'brakesR'],
  ['tank', 'fuelLine'],
  ['radiator', 'coolant', 'pump'],
  ['exhaust'],
  ['battery', 'alternator', 'starter', 'fuses', 'relay', 'wiring', 'ground', 'radio', 'speakers'],
  ['headlightL', 'headlightR', 'tailL', 'tailR'],
  ['floor', 'dashboard', 'seatL', 'seatR', 'bench', 'benchRear', 'shifter', 'pedals'],
]
export const groupOf = (id: string) => systems.findIndex((g) => g.includes(id))
export const outer = (id: string) => [0, 10].includes(groupOf(id))
export const doors = ['hood', 'doorL', 'doorR', 'slider', 'hatch']
export const defaults = { motor: 'AAB', long: false, van: false, audio: true }
export const controls = {
  rpm: 0,
  brake: 0,
  steer: 0,
  bump: 0,
  clutch: 0,
  gear: 0,
  start: false,
  load: 0.65,
}
function preferredLanguage() {
  try {
    return window.localStorage.getItem('lang') === 'en'
  } catch {
    return false
  }
}
const status = {
  en: preferredLanguage(),
  config: { ...defaults },
  mode: 0,
  selected: '',
  isolated: '',
  hidden: [] as string[],
  open: [] as string[],
  highlight: [] as string[],
  grid: true,
  pins: true,
  quality: 'auto',
  explode: 0.58,
  layer: 0,
  circuit: 'radio',
  fault: 'ok',
  schema: false,
  fuseView: false,
  fuseSlot: 0,
  wireId: '',
  wireChain: false,
  relaySlot: 0,
  boardMode: false,
  power: true,
  drive: { ...controls },
  view: 'home',
  rev: 0,
  wireframe: false,
}
export type State = typeof status
export const useStudio = create<State>(() => status)
export const set = useStudio.setState
export const get = useStudio.getState
export const view = (view: string) => set((s) => ({ view, rev: s.rev + 1 }))
export const toggle = (a: string[], x: string) => (a.includes(x) ? a.filter((i) => i !== x) : [...a, x])
export const available = (id: string, c: State['config']) =>
  !(
    (c.motor === '1X' && id === 'piston5') ||
    (c.van && ['bench', 'benchRear'].includes(id)) ||
    (!c.audio && ['radio', 'speakers'].includes(id))
  )
export function select(selected: string, focus = true) {
  const { mode, isolated, hidden, layer } = get()
  set({
    selected,
    isolated: isolated && selected ? selected : '',
    hidden: hidden.filter((x) => x !== selected),
    layer: mode === 2 && selected ? Math.min(layer, depth(selected)) : 0,
  })
  if (focus) view(selected ? 'focus' : mode === 4 ? 'electrical' : mode === 5 ? 'motor' : 'home')
}
export function depth(id: string) {
  return outer(id)
    ? 0
    : groupOf(id) === 11 || id.startsWith('wheel')
      ? 1
      : ['crank', 'camshaft', 'timing', 'clutch', 'gearbox', 'head'].includes(id) ||
          id.startsWith('piston')
        ? 3
        : 2
}
export function switchMode(mode: number) {
  const s = get()
  const circuit = ['radio', 'starter', 'alternator', 'headlightL'].includes(s.selected)
    ? s.selected
    : s.circuit
  set({
    mode,
    isolated: '',
    selected: '',
    hidden: [],
    highlight: [],
    layer: 0,
    schema: false,
    fuseView: false,
    fuseSlot: 0,
    wireId: '',
    wireChain: false,
    relaySlot: 0,
    boardMode: false,
    fault: circuit === s.circuit ? s.fault : 'ok',
    circuit: !s.config.audio && circuit === 'radio' ? 'headlightL' : circuit,
    open: [],
    drive: { ...controls, load: s.drive.load, rpm: mode === 5 ? 900 : 0 },
  })
  view(mode === 4 ? 'electrical' : mode === 5 ? 'motor' : 'home')
}
export function showWire(id:string){
  set({mode:4,wireId:id,wireChain:false,boardMode:false,relaySlot:0,fuseSlot:0,fuseView:false,schema:false,selected:'',isolated:'',hidden:[],highlight:[]})
  view('wire')
}
export function showBoard(fuseSlot=0,relaySlot=0){
  set({mode:4,boardMode:true,wireId:'',wireChain:false,relaySlot,fuseSlot,fuseView:false,schema:false,selected:'',isolated:'',hidden:[],highlight:[]})
  view('board')
}

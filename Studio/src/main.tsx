import { useState, useEffect, useRef, lazy, Suspense, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Box,
  CarFront,
  Van,
  ChevronDown,
  ChevronRight,
  BookOpen,
  Globe2,
  Search,
  Eye,
  EyeOff,
  PanelLeftClose,
  PanelRightClose,
  Layers,
  SlidersHorizontal,
  Focus,
  Maximize,
  Minimize,
  Scan,
  Grid2x2,
  Tags,
  Plus,
  Minus,
  RotateCcw,
  Mouse,
  Move3D,
  Zap,
  Activity,
  PlayCircle,
  Boxes,
  ExternalLink,
  Component,
  Disc3,
  Fuel,
  Thermometer,
  Lightbulb,
  Armchair,
  CircleGauge,
  Waypoints,
  Wind,
  PanelLeftOpen,
  PanelRightOpen,
  X,
  Check,
  Info,
  ArrowLeft,
  ScanLine,
  Settings,
  Orbit,
  ArrowUpFromLine,
  DoorOpen,
  ArrowRightToLine,
  PanelTopOpen,
  LocateFixed,
} from 'lucide-react'
import Connector from './Connector'
import WiringEvidence from './WiringEvidencePanel'
import FuseExplorer from './FuseExplorer'
import WiringLibrary from './WiringLibrary'
import ElectricalTracePanel from './ElectricalTracePanel'
import { fuseRoute, fuseRoutes } from './fuseRoutes'
import { fusePoint, relayPoint, relayPositions, wireById, wirePlan } from './wireRoutes3D'
import { Logo, Blueprint } from './BluePrint'
import {
  get,
  useStudio,
  set,
  systems,
  groupOf,
  available,
  select,
  switchMode,
  doors,
  toggle,
  view,
  showWire,
  showBoard,
} from './state'
import { catalog } from './catalog'
import '@fontsource-variable/inter'

import '@fontsource/ibm-plex-mono/500.css'
import './style.css'
const Circuit = lazy(() => import('./Circuit')),
  Motion = lazy(() => import('./Motion')),
  Diagnostics = lazy(() => import('./Diagnostics'))
const icons = [
  CarFront,
  CircleGauge,
  Settings,
  Component,
  Orbit,
  Disc3,
  Fuel,
  Thermometer,
  Wind,
  Zap,
  Lightbulb,
  Armchair,
]
const modeIcons = [Box, ScanLine, Layers, Boxes, Zap, PlayCircle, Activity]
const modeNames = [
  'Огляд|Overview',
  'Рентген|X-Ray',
  'Шари|Layers',
  'Рознесення|Exploded',
  'Електрика|Electrical',
  'Симуляція|Simulation',
  'Діагностика|Diagnostics',
]
const sys = [
  'Кузов|Body',
  'Двигун|Engine',
  'Трансмісія|Transmission',
  'Ходова частина|Running gear',
  'Кермування|Steering',
  'Гальмівна система|Brakes',
  'Паливна система|Fuel system',
  'Охолодження|Cooling',
  'Вихлопна система|Exhaust',
  'Електрообладнання|Electrical',
  'Освітлення|Lighting',
  'Салон|Interior',
]
const cameras = {
  other: 'Праворуч|Right',
  tail: 'Задня ляда|Tailgate',
  home: 'Перспектива|Perspective',
  front: 'Спереду|Front',
  side: 'Збоку|Side',
  rear: 'Ззаду|Rear',
  top: 'Зверху|Top',
  bottom: 'Знизу|Underbody',
  inside: 'Салон|Interior',
  motor: 'Під капотом|Engine bay',
  electrical: 'Проводка|Wiring',
  board: 'Блок електрики|Electrical board',
  wire: 'Вибраний провід|Selected conductor',
  focus: 'Деталь|Part',
}
const book = 'https://westfaliat4.info/1991_VW_T4_Owners_Manual_GermanWM.pdf#page=153',
  motors = 'https://t4-wiki.de/wiki/Motorkennbuchstabe'
const library = [
  ['Посібник VW • Габарити|VW manual • Dimensions', book],
  ['Двигуни та потужність • T4-Wiki|Engines and output • T4-Wiki', motors],
  [
    'SSP 129 • Transporter & Caravelle',
    'https://vwpress.wordpress.com/wp-content/uploads/2012/01/ssp_129.pdf',
  ],
  [
    'Volkswagen Classic Parts',
    'https://www.volkswagen-classic-parts.com/catalog/en_global/nav/bus-transporter/t4',
  ],
  ['Volkswagen erWin', 'https://erwin.vwgroup-datahub.com/'],
  [
    'Volkswagen Nutzfahrzeuge',
    'https://www.volkswagen-nutzfahrzeuge.de/de/modelle/vorgaengermodelle-und-oldtimer/bulli-historie.html',
  ],
  ['Reparatur-Info • 1991–1996', 'https://www.reparatur-info.de/collections/vw-transporter-1991-1996'],
  ['VWTS • Архів|VWTS • Archive', 'https://vwts.ru/vw_t4_7d.html'],
  ['T4-Wiki • Магнітола|T4-Wiki • Radio', 'https://t4-wiki.de/wiki/Radio'],
  ['T4-Wiki • Запобіжники|T4-Wiki • Fuses', 'https://t4-wiki.de/wiki/Sicherungsleiste'],
]
const both = [catalog(false), catalog(true)]
const power = (power: boolean) => {
  if (get().power !== power) set({ power })
}
function Ext({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="out" href={href} target="_blank" rel="noreferrer">
      {children}
      <ExternalLink size={13} />
    </a>
  )
}
const narrow = () => window.innerWidth < 960
const normal = (str: string) => str.toLowerCase().replace(/[\s\-–.]/g, '')
function Studio() {
  const s = useStudio(),
    { en, mode: m, config: c, selected: id } = s,
    t = (x: string) => x.split('|')[+en] || x.split('|')[0]
  const db = both[+en],
    part = db[id],
    schema = m === 4 && s.schema,
    fuseMode = m === 4 && s.fuseView,
    diagram = schema || fuseMode
  const [modal, show] = useState(''),
    [left, L] = useState(!narrow()),
    [right, R] = useState(!narrow()),
    [query, Q] = useState(''),
    [expanded, E] = useState<number[]>([]),
    [loaded, load] = useState(''),
    [cam, Cam] = useState(false),
    [full, F] = useState(false)
  const input = useRef<HTMLInputElement>(null),
    host = useRef<HTMLDivElement>(null),
    viewer = useRef<{ zoom: (n: number) => void; dispose: () => void } | null>(null)
  const count = Object.keys(db).filter((x) => available(x, c)).length
  const motor = c.motor === 'AAB' ? '2.4 D' : '1.9 D'
  const activeParts = systems.map((g) => g.filter((x) => available(x, c)))
  const openFuses = (slot = get().fuseSlot || 1) => {
    set({fuseView:true, fuseSlot:slot, wireId:'',boardMode:false,relaySlot:0,schema:false, selected:'', isolated:'', hidden:[]})
    F(false)
    if(narrow()) { L(false); R(false) }
  }
  const go = (key: string) => {
    if(m===4 && (key==='fuses'||key==='relay')) { showBoard(key==='fuses'?get().fuseSlot||1:0,key==='relay'?1:0); R(true);return }
    if(m===4) set({fuseSlot:0,fuseView:false,wireId:'',boardMode:false,relaySlot:0})
    if (key && !available(key, get().config)) set({ config: { ...get().config, audio: true } })
    if (key && get().schema) set({ schema: false })
    select(key)
    if (narrow()) L(false)
    R(true)
  }
  const changeMode = (i: number) => {
    switchMode(i)
    if (i === 6) set({ highlight: ['radio', 'ground', 'wiring', 'speakers'] })
    Cam(false)
    if (narrow()) L(false)
    if (i >= 4) {
      F(false)
      R(true)
    } else if (narrow()) R(false)
  }
  const toggleDoor = (key: string) => {
    set({ open: toggle(s.open, key) })
    if (!s.selected)
      view(
        s.open.includes(key)
          ? 'home'
          : key === 'slider' || key === 'doorR'
            ? 'other'
            : key === 'hatch'
              ? 'tail'
              : 'home',
      )
  }
  const lang = () => {
    try {
      window.localStorage.setItem('lang', en ? 'uk' : 'en')
    } catch {
      // An embedded viewer can deny storage. Language switching still works in this tab.
    }
    set({ en: !en })
  }
  useEffect(() => {
    document.documentElement.lang = en ? 'en' : 'uk'
  }, [en])
  useEffect(() => {
    let live = true
    import('./scene')
      .then((x) => x.mount(host.current!, (cpu) => load(cpu ? 'cpu' : 'ok')))
      .then((v) => {
        if (live) viewer.current = v
        else v.dispose()
      })
      .catch((e) => {
        console.error(e)
        load('fail')
      })
    const sub = useStudio.subscribe((ns, prev) => {
      if (ns.selected && ns.selected !== prev.selected) {
        F(false)
        if (narrow()) L(false)
        R(true)
        document.querySelector('.inscroll')?.scrollTo(0, 0)
      }
    })
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        show('')
        Cam(false)
        F(false)
        if (narrow()) {
          L(false)
          R(false)
        }
        if (get().selected) select('')
      }
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName)) return
      if (e.key === '/') {
        e.preventDefault()
        L(true)
        if (narrow()) R(false)
        setTimeout(() => input.current?.focus(), 30)
      }
      if (e.key === 'Home') view('home')
    }
    window.addEventListener('keydown', key)
    return () => {
      live = false
      viewer.current?.dispose()
      sub()
      window.removeEventListener('keydown', key)
    }
  }, [])
  const close = () => show('')
  const icon = (title: string, I: typeof Box, fn: () => void, on = false) => (
    <button
      type="button"
      title={t(title)}
      aria-label={t(title)}
      className={'ib ' + (on ? 'on' : '')}
      onClick={fn}
    >
      <I size={17} />
    </button>
  )
  const visible = (keys: string[]) => {
    const off = keys.every((x) => s.hidden.includes(x))
    return icon(
      off ? 'Показати|Show' : 'Приховати|Hide',
      off ? EyeOff : Eye,
      () => {
        set({
          hidden: off ? s.hidden.filter((x) => !keys.includes(x)) : [...new Set([...keys, ...s.hidden])],
          isolated: '',
        })
        if (!off && keys.includes(s.selected)) select('')
      },
      off,
    )
  }
  const ctrl = (key: string, label: string, I: typeof Box) => (
    <button
      key={key}
      className="toggle"
      role="switch"
      aria-checked={s.open.includes(key)}
      onClick={() => toggleDoor(key)}
    >
      <I size={16} />
      {t(label)}
      <i />
    </button>
  )
  function tree() {
    return (
      <aside className="tree">
        <div className="panelhead">
          <b>{t('Компоненти|Components')}</b>
          <small>{count}</small>
          <span />
          {icon('Згорнути панель|Collapse panel', PanelLeftClose, () => L(false))}
        </div>
        <label className="find">
          <Search size={16} />
          <input
            type="text"
            ref={input}
            value={query}
            onChange={(e) => Q(e.target.value)}
            placeholder={t('Пошук за назвою, OEM|Search by name, OEM')}
            onKeyDown={(e) => {
              if (e.key === 'Enter') document.querySelector<HTMLButtonElement>('.partrow .row')?.click()
            }}
          />
          {query ? icon('Очистити|Clear', X, () => Q('')) : <kbd>/</kbd>}
        </label>
        <div className="list">
          {!query && (
            <button
              className={'whole ' + (!id ? 'picked' : '')}
              onClick={() => {
                go('')
                set({ hidden: [] })
              }}
            >
              <Van size={18} />
              {t('Весь автомобіль|Entire vehicle')}
            </button>
          )}
          {activeParts.map((arr, i) => {
            const I = icons[i],
              open = query || expanded.includes(i)
            const show = arr.filter(
              (x) =>
                both.some((d) => normal(d[x].name + ' ' + (d[x].oem || '')).includes(normal(query))) ||
                normal(t(sys[i])).includes(normal(query)),
            )
            if (!show.length) return null
            return (
              <div key={i}>
                <div
                  className={
                    'branch ' +
                    (arr.includes(id) ? 'current ' : '') +
                    (arr.every((x) => s.hidden.includes(x)) ? 'muted' : '')
                  }
                >
                  <button
                    className="row"
                    onClick={() =>
                      query ? go(show[0]) : E(open ? expanded.filter((x) => x !== i) : [...expanded, i])
                    }
                  >
                    {open ? <ChevronDown /> : <ChevronRight />}
                    <I />
                    <span>{t(sys[i])}</span>
                  </button>
                  {visible(arr)}
                </div>
                {open &&
                  show.map((x) => (
                    <div
                      key={x}
                      className={
                        'branch partrow ' +
                        (x === id ? 'picked ' : '') +
                        (s.hidden.includes(x) ? 'muted' : '')
                      }
                    >
                      <button className="row" onClick={() => go(x)}>
                        <Box size={13} />
                        <span>
                          {db[x].name}
                          {query && db[x].oem && <em>{db[x].oem}</em>}
                        </span>
                      </button>
                      {visible([x])}
                    </div>
                  ))}
              </div>
            )
          })}
          {query && <p className="empty">{t('Збігів немає|No matching parts')}</p>}
        </div>
        <button
          className="restore"
          onClick={() => {
            switchMode(0)
            Q('')
            E([])
          }}
        >
          <RotateCcw size={15} />
          {t('Відновити вигляд|Restore view')}
        </button>
      </aside>
    )
  }
  const circuit = (compact: boolean) => (
    <Circuit
      {...{
        compact,
        en,
        onPower: power,
        circuit: s.circuit,
        fault: s.fault,
        load: s.drive.load,
        setLoad: (load: number) => set({ drive: { ...s.drive, load } }),
        setCircuit: (circuit: string) => {
          set({
            circuit,
            fuseView:false, fuseSlot:0,
            fault: 'ok',
            selected: '',
            isolated: '',
            hidden: [],
            config: circuit === 'radio' && !c.audio ? { ...c, audio: true } : c,
          })
          view('electrical')
        },
        setFault: (fault: string) => set({ fault }),
      }}
    />
  )
  const row = (a: string, b: string) => (
    <div className="kv">
      <span>{t(a)}</span>
      <a
        title={t('Джерело|Source')}
        target="_blank"
        rel="noreferrer"
        href={a.startsWith('К') ? book : motors}
      >
        <strong>{t(b)}</strong>
      </a>
    </div>
  )
  const overview = (
    <>
      <div className="profile">
        <div className="sup">
          VOLKSWAGEN <span>1994</span>
        </div>
        <h2>Transporter T4</h2>
        <a href={book} target="_blank" rel="noreferrer">
          <Blueprint {...{ long: c.long, van: c.van, en }} />
        </a>
        {row('Кузов|Body', c.van ? 'Фургон|Panel van' : 'Kombi')}
        {row('Двигун|Engine', motor + ' · ' + c.motor)}
        {row('Потужність|Output', c.motor === 'AAB' ? '57 кВт|57 kW' : '44 кВт|44 kW')}
        {row('Колісна база|Wheelbase', (c.long ? '3 320' : '2 920') + t(' мм| mm'))}
        <button className="config-btn" onClick={() => show('config')}>
          <SlidersHorizontal size={15} />
          {t('Конфігурація|Configuration')}
        </button>
      </div>
      <div className="doors">
        <div className="section">{t('Рухомі елементи|Moving parts')}</div>
        {ctrl('hood', 'Капот|Hood', PanelTopOpen)}
        {ctrl('doorL', 'Двері водія|Driver door', DoorOpen)}
        {ctrl('doorR', 'Двері пасажира|Passenger door', DoorOpen)}
        {ctrl('slider', 'Зсувні двері|Sliding door', ArrowRightToLine)}
        {ctrl('hatch', 'Задня ляда|Tailgate', ArrowUpFromLine)}
      </div>
    </>
  )
  function card() {
    if (!part) return null
    const source = id === 'engine' ? motors : part.source
    return (
      <div className="card">
        <button className="back" onClick={() => select('')}>
          <ArrowLeft size={14} />
          {t(sys[groupOf(id)])}
        </button>
        <h2>{part.name}</h2>
        <p>{part.purpose}</p>
        <div className="quick">
          <button
            className="config-btn"
            onClick={() => {
              set({ isolated: s.isolated ? '' : id })
              view('focus')
            }}
          >
            <Focus size={15} />
            {t(s.isolated ? 'Зібрати|Restore' : 'Ізолювати|Isolate')}
          </button>
          {icon('Центрувати|Focus', LocateFixed, () => view('focus'))}
          {visible([id])}
        </div>
        {doors.includes(id) && ctrl(id, 'Відкрити|Open', DoorOpen)}
        <div className="section">OEM</div>
        <code>{part.oem || t('Не підтверджено|Unverified')}</code>
        <div className="section">{t('Характеристики|Specifications')}</div>
        {id === 'engine'
          ? motor + ' · ' + c.motor + ' · ' + (c.motor === 'AAB' ? 57 : 44) + t(' кВт| kW')
          : part.specs || t('Не підтверджено|Unverified')}
        <div className="section">{t('Сумісність|Fitment')}</div>
        {part.fit || t('Потребує звірки за VIN|Verify against VIN')}
        {source && <Ext href={source}>{part.sourceName || 'T4-Wiki'}</Ext>}
        <div className="section">{t('Несправності|Troubleshooting')}</div>
        {part.faults}
        <div className="section">{t('Демонтаж|Removal')}</div>
        {part.removal}
        {part.guide && (
          <Ext href={part.guide}>{t('Інструкція з ілюстраціями|Illustrated procedure')}</Ext>
        )}
        {id === 'radio' && m !== 4 && <Connector en={en} />}
        <p className="disclaim">
          {t(
            'Геометрія та ознаки несправностей є навчальними. Реальні роботи потребують документації для вашої комплектації.|Illustrative geometry and symptoms. Consult variant-specific documentation before servicing.',
          )}
        </p>
        <button className="config-btn" onClick={() => show('sources')}>
          <BookOpen size={15} />
          {t('Джерела|Sources')}
        </button>
        {['radio', 'starter', 'alternator', 'headlightL'].includes(id) && m !== 4 && (
          <button className="config-btn" onClick={() => changeMode(4)}>
            <Zap size={14} />
            {t('Простежити коло|Trace circuit')}
          </button>
        )}
      </div>
    )
  }
  function inspector() {
    return (
      <aside className="inspector">
        <div className="panelhead">
          <b>
            {m >= 4
              ? t(modeNames[m])
              : t(id ? 'Властивості деталі|Part properties' : 'Інспектор|Inspector')}
          </b>
          <span />
          {icon('Згорнути панель|Collapse panel', PanelRightClose, () => R(false))}
        </div>
        <div className="inscroll">
          {m === 4 && !fuseMode && <ElectricalTracePanel en={en}/>}
          {m === 4 && !fuseMode && s.fuseSlot===0 && !s.wireId && !s.boardMode &&
            (!schema ? (
              circuit(true)
            ) : (
              <div className="card">
                <div className="section">{t('Маршрут кола|Circuit path')}</div>
                {(s.circuit === 'alternator'
                  ? ['alternator', 'battery', 'ground']
                  : [
                      'battery',
                      ...(['headlightL', 'radio'].includes(s.circuit) ? ['fuses'] : []),
                      s.circuit,
                      'ground',
                    ]
                ).map((key) => (
                  <button
                    key={key}
                    className="pathlink"
                    onClick={() => {
                      set({ schema: false })
                      go(key)
                    }}
                  >
                    <Waypoints size={15} />
                    {db[key].name}
                    <ChevronRight size={15} />
                  </button>
                ))}
                <p>
                  {t(
                    'Умовна схема. Перевіряйте контакти за заводською документацією.|Simplified circuit. Verify pin assignments in the factory manual.',
                  )}
                </p>
              </div>
            ))}
          {m===4 && (s.fuseSlot>0||s.wireId||s.boardMode) && !fuseMode && <div className="card"><button className="config-btn" onClick={()=>{set({fuseSlot:0,wireId:'',boardMode:false,relaySlot:0});view('electrical')}}>{t('Скинути виділення|Clear selection')}</button></div>}
          {m === 4 && <WiringEvidence en={en} circuit={s.circuit} />}
          {m === 4 && !fuseMode && s.fuseSlot===0 && !s.boardMode && !s.wireId && s.circuit === 'radio' && <Connector en={en} />}
          {m === 5 && (
            <Motion
              en={en}
              value={s.drive}
              change={(patch) => set({ drive: { ...get().drive, ...patch } })}
              focus={go}
            />
          )}
          {m === 6 && (
            <Diagnostics
              en={en}
              select={go}
              highlight={(highlight) => {
                set({ highlight, selected: '', isolated: '' })
                view('home')
              }}
              simulate={(circuit, fault) => {
                changeMode(4)
                set({
                  circuit,
                  fault,
                  config: circuit === 'radio' && !c.audio ? { ...c, audio: true } : c,
                })
              }}
            />
          )}
          {id ? card() : m < 4 ? overview : null}
        </div>
      </aside>
    )
  }
  function stage() {
    return (
      <section
        className="stage"
        onPointerDown={(e) => {
          if (!(e.target as HTMLElement).closest('.cam')) Cam(false)
        }}
      >
        <div className="host" ref={host} style={{ visibility: diagram ? 'hidden' : 'visible' }}>
          {m===4&&!diagram&&s.boardMode&&fuseRoutes.slice(0,22).map(f=><button key={'f'+f.slot} data-pin={fusePoint(f.slot).join(',')} data-wire="yes" className={'et-tag fuse '+(s.fuseSlot===f.slot?'on':'')} title={f.name[+en]+' · '+f.amps+' A'} onClick={()=>{showBoard(f.slot);R(true)}}><span>S{f.slot}</span><small>{f.amps}A</small></button>)}
          {m===4&&!diagram&&s.boardMode&&relayPositions.map(r=><button key={'r'+r[0]} data-pin={relayPoint(r[0]).join(',')} data-wire="yes" className={'et-tag relay '+(s.relaySlot===r[0]?'on':'')} title={r[en?3:2]} onClick={()=>{showBoard(0,r[0]);R(true)}}>R{r[0]}</button>)}
          {m===4&&!diagram&&!s.boardMode&&s.wireId&&wireById(s.wireId)&&wirePlan(wireById(s.wireId)!).anchors.map((a,i)=><span key={i} data-pin={a.point.join(',')} data-wire="yes" className={'et-tag wire '+(i?'end':'')}>{a.label}</span>)}
          {m === 4 &&
            !diagram &&
            !id &&
            !s.fuseSlot && !s.wireId && !s.boardMode &&
            s.view === 'electrical' &&
            s.pins &&
            [
              ['battery', '-1.68,.97,.625', 'АКБ|Battery', 'up'],
              ...(['radio', 'headlightL'].includes(s.circuit)
                ? [
                    [
                      'fuses',
                      '-1.08,.76,.71',
                      s.circuit === 'radio' ? 'S21 · 15 A (модель)|S21 · 15 A (model)' : 'S1 · 10 A (модель)|S1 · 10 A (model)',
                      'down',
                    ],
                  ]
                : []),
              [
                s.circuit,
                (
                  {
                    radio: '-1.24,.944,0',
                    headlightL: '-2.17,.83,.61',
                    alternator: '-1.97,.57,-.37',
                    starter: '-1.93,.47,.226',
                  } as Record<string, string>
                )[s.circuit],
                db[s.circuit].name,
                'up',
              ],
            ].map(([key, pin, name, kind]) => (
              <button
                key={key}
                data-pin={pin}
                data-wire="yes"
                data-id={key}
                className={'pin wirepin ' + kind}
                onClick={() => go(key)}
              >
                <i />
                <b />
                <span>{t(name)}</span>
              </button>
            ))}
          {(loaded === 'ok' || loaded === 'cpu') &&
            s.pins &&
            !id &&
            m === 0 &&
            s.view === 'home' &&
            !s.open.length &&
            [
              ['hood', '-2.03,1.085,.27', 'Капот|Hood', 'up'],
              ['doorL', '-.75,1.29,.94', 'Двері водія|Driver door', 'up rightpin'],
              ['wheelRL', '1.46,.33,.88', 'Заднє колесо|Rear wheel', 'down'],
            ].map(([key, pin, name, kind]) => (
              <button
                key={key}
                data-pin={pin}
                data-id={key}
                className={'pin ' + kind}
                onClick={() => go(key)}
              >
                <i />
                <b />
                <span>{t(name)}</span>
              </button>
            ))}
          <svg className="axis" viewBox="-48 -48 96 96">
            {[
              ['1,0,0', 'X', '#ed7774'],
              ['0,1,0', 'Y', '#79d893'],
              ['0,0,1', 'Z', '#69acfe'],
            ].map(([a, name, color]) => (
              <g key={a} data-axis={a}>
                <line stroke={color} strokeWidth="1.5" />
                <g>
                  <circle r="8" fill={color} />
                  <text textAnchor="middle" y="3.6" fontSize="10" fill="#0d1014" fontWeight="700">
                    {name}
                  </text>
                </g>
              </g>
            ))}
            <circle r="3.4" fill="#b7c0c9" />
          </svg>
        </div>
        {loaded === 'cpu' && !diagram && (
          <span
            className="fallback"
            title={t('Програмна візуалізація без WebGL|Software rendering without WebGL')}
          >
            3D · CPU
          </span>
        )}
        {(!loaded || loaded === 'fail') && !diagram && (
          <div className="loader">
            {loaded
              ? t('Не вдалося завантажити модель.|Could not load the model.')
              : t('Завантаження моделі…|Loading model…')}
            {loaded === 'fail' && (
              <div className="retry">
                <button
                  onClick={() => {
                    location.hash = 'cpu'
                    location.reload()
                  }}
                >
                  {t('Повторити без WebGL|Retry without WebGL')}
                </button>
                <button
                  onClick={() => {
                    changeMode(4)
                    set({ schema: true })
                  }}
                >
                  {t('Відкрити схеми 2D|Open 2D diagrams')}
                </button>
              </div>
            )}
          </div>
        )}
        {schema && !fuseMode && <div className="schema">{circuit(false)}</div>}
        {fuseMode && <div className="schema"><FuseExplorer en={en} slot={s.fuseSlot} onSelect={slot=>set({fuseSlot:slot})} on3D={()=>{
          set({fuseView:false,schema:false,boardMode:false,wireId:'',selected:'',isolated:'',hidden:[]})
          view('wire')
        }}/></div>}
        {!diagram && m===4 && !s.boardMode && (s.fuseSlot>0||s.wireId) && <div className="fx-3d-note"><b>{s.wireId?wireById(s.wireId)?.label[+en]:'S'+s.fuseSlot+' · '+fuseRoute(s.fuseSlot)?.name[+en]}</b>{t('Відрізки за контактами зі схем; фізичний маршрут умовний.|Segments follow diagram endpoints; physical routing is schematic.')}</div>}
        <div className="tools">
          {(!left || full) &&
            icon('Компоненти|Components', PanelLeftOpen, () => {
              F(false)
              L(true)
              if (narrow()) R(false)
            })}
          {!diagram && (
            <div className="cam">
              <button className="persp" onClick={() => Cam(!cam)}>
                <Box size={16} />
                {t(cameras[s.view as keyof typeof cameras] || cameras.home)}
                <ChevronDown size={13} />
              </button>
              {cam && (
                <div className="menu">
                  {Object.entries(cameras)
                    .filter(([key]) => !['focus', 'board', 'wire'].includes(key))
                    .map(([k, v]) => (
                      <button
                        key={k}
                        onClick={() => {
                          Cam(false)
                          view(k)
                        }}
                      >
                        {t(v)}
                        {k === s.view && <Check size={13} />}
                      </button>
                    ))}
                </div>
              )}
            </div>
          )}
          {m === 4 && (
            <div className="switch">
              <button
                className={!diagram ? 'on' : ''}
                onClick={() => {
                  set({ schema: false, fuseView:false })
                  view(s.boardMode?'board':s.fuseSlot||s.wireId?'wire':'electrical')
                }}
              >
                3D
              </button>
              <button
                className={schema && !fuseMode ? 'on' : ''}
                onClick={() => set({ schema: true, fuseView:false, fuseSlot:0, wireId:'',boardMode:false,relaySlot:0, selected: '', isolated: '' })}
              >
                2D
              </button>
              <button className={fuseMode?'on':''} onClick={()=>openFuses()}>{t('Запобіжники|Fuses')}</button>
              <button onClick={()=>show('wiring')}>{t('База проводки|Wiring library')}</button>
            </div>
          )}
          <span />
          {!diagram && (
            <div className="bar">
              {icon('Сітка|Grid', Grid2x2, () => set({ grid: !s.grid }), s.grid)}
              {icon(
                'Позначки|Labels',
                Tags,
                () => {
                  set({ pins: !s.pins })
                  if (!s.pins && m === 0) {
                    select('')
                    set({ open: [] })
                  }
                },
                s.pins && [0, 4].includes(m) && !id,
              )}
              {icon('Умістити|Fit', Scan, () => view('home'))}
              {icon('На весь простір|Expand viewport', full ? Minimize : Maximize, () => F(!full), full)}
            </div>
          )}
          {(!right || full) &&
            icon('Інспектор|Inspector', PanelRightOpen, () => {
              F(false)
              R(true)
              if (narrow()) L(false)
            })}
        </div>
        {!diagram && (
          <>
            <div className="rail">
              {icon('Наблизити|Zoom in', Plus, () => viewer.current?.zoom(0.78))}
              {icon('Віддалити|Zoom out', Minus, () => viewer.current?.zoom(1.28))}
              {icon('Початковий ракурс|Reset camera', RotateCcw, () => view('home'))}
            </div>
            {m === 2 || m === 3 ? (
              <div className="levels">
                <b>
                  {m === 2
                    ? t(
                        [
                          'Усі шари|All layers',
                          'Без кузова|Body off',
                          'Механізми|Mechanisms',
                          'Усередині двигуна|Inside engine',
                        ][s.layer],
                      )
                    : Math.round(s.explode * 100) + '%'}
                </b>
                <input
                  type="range"
                  aria-label={t(modeNames[m])}
                  min="0"
                  max={m === 2 ? 3 : 1}
                  step={m === 2 ? 1 : 0.01}
                  value={m === 2 ? s.layer : s.explode}
                  onChange={(e) => {
                    const n = +e.target.value
                    set(m === 2 ? { layer: n, isolated: '', selected: '' } : { explode: n })
                  }}
                />
              </div>
            ) : (
              <div className="hint">
                {m >= 4 ? (
                  <>
                    <Info size={14} />
                    {t('Навчальний режим|Educational mode')}
                  </>
                ) : (
                  <>
                    <Mouse size={15} />
                    {t('Обертання|Rotate')}
                    <i />
                    <Move3D size={15} />
                    {t('Панорама|Pan')}
                    <i />
                    <Search size={14} />
                    {t('Масштаб|Zoom')}
                  </>
                )}
              </div>
            )}
          </>
        )}
      </section>
    )
  }
  function dialog() {
    const conf = modal === 'config',
      settings = modal === 'settings'
    const field = (label: string, choices: string[], value: number, cb: (i: number) => void) => (
      <label className="field">
        {t(label)}
        <select value={value} onChange={(e) => cb(+e.target.value)}>
          {choices.map((x, i) => (
            <option key={i} value={i}>
              {t(x)}
            </option>
          ))}
        </select>
      </label>
    )
    function config(patch: Partial<typeof c>) {
      set({
        config: { ...c, ...patch },
        selected: '',
        isolated: '',
        hidden: [],
        open: [],
        fault: 'ok',
        circuit: patch.audio === false ? 'headlightL' : s.circuit,
      })
      view('home')
    }
    return (
      <div
        className="shade"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) close()
        }}
      >
        <div className="dialog" role="dialog" aria-modal="true">
          <div className="panelhead">
            <b>
              {t(
                conf
                  ? 'Конфігурація T4|T4 configuration'
                  : settings
                    ? 'Налаштування|Settings'
                    : 'Джерела й точність|Sources and accuracy',
              )}
            </b>
            <span />
            {icon('Закрити|Close', X, close)}
          </div>
          <div className="modalbody">
            {conf ? (
              <>
                {field('Двигун|Engine', ['2.4 D · AAB', '1.9 D · 1X'], +(c.motor !== 'AAB'), (i) =>
                  config({ motor: i ? '1X' : 'AAB' }),
                )}
                {field(
                  'Колісна база|Wheelbase',
                  ['2 920 мм|2 920 mm', '3 320 мм|3 320 mm'],
                  +c.long,
                  (i) => config({ long: !!i }),
                )}
                {field('Кузов|Body', ['Kombi', 'Фургон|Panel van'], +c.van, (i) => config({ van: !!i }))}
                {field(
                  'Оснащення|Equipment',
                  ['Без аудіосистеми|Without audio', 'Магнітола й динаміки|Radio and speakers'],
                  +c.audio,
                  (i) => config({ audio: !!i }),
                )}
                <p>
                  {t(
                    'Навчальна конфігурація. Пропорції кузова приблизні. Вибір аудіокола додає магнітолу.|Teaching configuration. Body proportions are approximate. Choosing the audio circuit adds a radio.',
                  )}
                </p>
                <Ext href={motors}>{t('Коди двигунів|Engine codes')}</Ext>
                <Ext href={book}>{t('Габарити|Dimensions')}</Ext>
                <button className="action" onClick={close}>
                  {t('Готово|Done')}
                </button>
              </>
            ) : settings ? (
              <>
                {field(
                  'Якість графіки|Rendering',
                  ['Автоматично|Automatic', 'Економна|Low', 'Висока|High'],
                  ['auto', 'low', 'high'].indexOf(s.quality),
                  (i) => set({ quality: ['auto', 'low', 'high'][i] }),
                )}
                {field(
                  'Візуалізація|Rendering style',
                  ['Матеріали|Materials', 'Каркас|Wireframe'],
                  +s.wireframe,
                  (i) => set({ wireframe: !!i }),
                )}
                {field('Мова|Language', ['Українська', 'English'], +en, lang)}
                <p>
                  {t(
                    'Ліва кнопка обертає модель, права переміщує камеру. Коліщатко змінює масштаб. Клавіша / відкриває пошук, Home повертає камеру, Esc скидає вибір.|Left drag to orbit, right drag to pan, scroll to zoom. Use / to search, Home for the initial camera, Esc to clear selection.',
                  )}
                </p>
                <button className="action" onClick={close}>
                  {t('Готово|Done')}
                </button>
              </>
            ) : (
              <>
                <p>
                  {t(
                    'Навчальна реконструкція раннього T4. Габарити взято з посібника ранньої серії. Геометрія деталей, анімація, траси проводки й точні місця кріплень умовні. OEM-приклади потребують звірки за VIN.|Educational reconstruction of an early T4 using early manual dimensions. Part geometry, motion, wire routing and fasteners are illustrative. Verify OEM examples against VIN.',
                  )}
                </p>
                <p>
                  {t(
                    'Повну схему та ремонтні процедури для конкретного авто не перевірено. Покази стенда не є сервісними нормами.|A complete vehicle-specific schematic and repair procedures have not been verified. Simulated readings are not service specifications.',
                  )}
                </p>
                {library.map(([name, url]) => (
                  <Ext key={url} href={url}>
                    {t(name)}
                  </Ext>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    )
  }
  return (
    <>
      <header>
        <div className="brand">
          <Logo />
          <strong>
            T4 <span>Technical Studio</span>
          </strong>
        </div>
        <button className="vehicle" onClick={() => show('config')}>
          <Van size={18} />
          <b>Transporter T4</b>
          <i />
          1994
          <i />
          <span>
            {motor} {c.motor}
          </span>
          <ChevronDown size={14} />
        </button>
        <span className="grow" />
        <button className="docs" title={t('Джерела|Sources')} onClick={() => show('sources')}>
          <BookOpen size={17} />
          <span>{t('Джерела|Sources')}</span>
        </button>
        <div className="divider" />
        <button className="lang" onClick={lang}>
          <Globe2 size={16} />
          {en ? 'EN' : 'UA'}
        </button>
        {icon('Налаштування|Settings', Settings, () => show('settings'))}
      </header>
      <Suspense fallback={<div className="loader">T4…</div>}>
        <main className={full ? 'full' : ''}>
          {!full && left && tree()}
          {stage()}
          {!full && right && inspector()}
        </main>
      </Suspense>
      <nav>
        {modeNames.map((x, i) => {
          const I = modeIcons[i]
          return (
            <button
              key={i}
              aria-pressed={m === i}
              className={m === i ? 'active' : ''}
              onClick={() => changeMode(i)}
            >
              <I size={19} />
              <span>{i === 1 ? 'X-Ray' : t(x)}</span>
            </button>
          )
        })}
      </nav>
      {modal === 'wiring' ? <WiringLibrary en={en} close={()=>show('')} /> : modal && dialog()}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<Studio />)

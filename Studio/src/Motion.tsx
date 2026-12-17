import { useEffect, useRef } from 'react'
import { Crosshair, Power, Pause, Play } from 'lucide-react'
import { crankPhase } from './mechanics'
import './motion.css'

export type Controls = {
  rpm: number
  brake: number
  steer: number
  bump: number
  clutch: number
  gear: number
  start: boolean
  load: number
}
type Props = {
  en: boolean
  value: Controls
  change: (patch: Partial<Controls>) => void
  focus: (id: string) => void
}

function Cylinder({ en }: { en: boolean }) {
  const piston = useRef<SVGGElement>(null)
  const rod = useRef<SVGLineElement>(null)
  const crank = useRef<SVGGElement>(null)
  const degrees = useRef<SVGTextElement>(null)
  useEffect(() => {
    let frame: number,
      last = NaN
    function draw() {
      const angle = crankPhase.angle
      if (last !== angle) {
        last = angle
        const x = 20 * Math.sin(angle),
          y = -20 * Math.cos(angle)
        const pin = y - Math.sqrt(((20 * 147) / 47.75) ** 2 - x * x)
        piston.current?.setAttribute('transform', 'translate(0 ' + pin + ')')
        rod.current?.setAttribute('y1', String(pin))
        rod.current?.setAttribute('x2', String(x))
        rod.current?.setAttribute('y2', String(y))
        crank.current?.setAttribute('transform', 'rotate(' + (angle * 180) / Math.PI + ')')
        if (degrees.current)
          degrees.current.textContent = (Math.round((angle * 180) / Math.PI) % 360) + '°'
      }
      frame = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(frame)
  }, [])
  return (
    <svg
      className="mc-diagram"
      viewBox="0 0 264 142"
      role="img"
      aria-label={en ? 'Cylinder one and crank angle' : 'Перший циліндр і кут повороту колінвала'}
    >
      <g transform="translate(53 107)">
        <path d="M-23 -99v72M23 -99v72" stroke="#607283" strokeWidth="4" />
        <path d="M0 -100V28" stroke="#43505d" strokeDasharray="3 4" />
        <circle r="20" fill="none" stroke="#607283" strokeDasharray="2 3" />
        <line ref={rod} stroke="#abbccc" strokeWidth="7" />
        <g ref={piston}>
          <rect x="-20" y="-14" width="40" height="24" rx="2" fill="#58A6FF" />
          <path d="M-20 -10h40M-20 -7h40" stroke="#15273C" />
          <circle r="4" fill="#161B22" />
        </g>
        <g ref={crank} stroke="#F6BC68">
          <path d="M0 0v-20" strokeWidth="9" />
          <circle cy="-20" r="5" strokeWidth="3" fill="#161B22" />
          <circle r="7" fill="#161B22" strokeWidth="3" />
        </g>
      </g>
      <text x="108" y="24" fill="#8B949E">
        {en ? 'Cylinder 1' : 'Циліндр 1'}
      </text>
      <text ref={degrees} x="242" textAnchor="end" y="24" fill="#E6EDF3" />
      {['Piston', 'Connecting rod', 'Crankshaft'].map((s, i) => (
        <g key={s} transform={'translate(108 ' + (48 + i * 32) + ')'}>
          <rect width="9" y="-8" height="9" rx="2" fill={['#58A6FF', '#abbccc', '#F6BC68'][i]} />
          <text x="17" fill="#E6EDF3">
            {en ? s : ['Поршень', 'Шатун', 'Колінвал'][i]}
          </text>
        </g>
      ))}
    </svg>
  )
}

export default function Motion({ en, value: v, change, focus }: Props) {
  const saved = useRef(1200)
  const update = useRef(change)
  update.current = change
  useEffect(() => {
    if (!v.start) return
    const release = () => update.current({ start: false })
    window.addEventListener('blur', release)
    return () => window.removeEventListener('blur', release)
  }, [v.start])
  useEffect(() => () => update.current({ start: false }), [])
  function slider(key: Exclude<keyof Controls, 'start' | 'gear'>, label: string) {
    const speed = key === 'rpm'
    const display = speed ? v.rpm + (en ? ' rpm' : ' об/хв') : Math.round(v[key] * 100) + '%'
    return (
      <label className="mc-slider">
        <span>{label}</span>
        <output>{display}</output>
        <input
          type="range"
          aria-label={label}
          aria-valuetext={display}
          min={key === 'steer' ? -1 : 0}
          max={speed ? 4000 : 1}
          step={speed ? 10 : 0.01}
          value={v[key]}
          onChange={(e) => change({ [key]: e.currentTarget.valueAsNumber })}
        />
      </label>
    )
  }
  return (
    <div className="mc-panel">
      <div className="mc-row">
        <strong>{en ? 'Slow motion · 1/60' : 'Уповільнення · 1/60'}</strong>
        <button
          disabled={v.start}
          onClick={() => {
            if (v.rpm) saved.current = v.rpm
            change({ rpm: v.rpm ? 0 : saved.current })
          }}
        >
          {v.rpm ? <Pause size={14} /> : <Play size={14} />}
          {v.rpm ? (en ? 'Stop' : 'Стоп') : en ? 'Run' : 'Пуск'}
        </button>
      </div>
      <Cylinder en={en} />
      {slider('rpm', en ? 'Engine speed' : 'Оберти двигуна')}
      <button
        className="mc-hold"
        aria-pressed={v.start}
        onPointerDown={(e) => {
          if (e.button !== 0) return
          e.currentTarget.setPointerCapture(e.pointerId)
          change({ start: true })
        }}
        onLostPointerCapture={() => change({ start: false })}
        onKeyDown={(e) => {
          if ([' ', 'Enter'].includes(e.key)) {
            e.preventDefault()
            change({ start: true })
          }
        }}
        onKeyUp={(e) => {
          if ([' ', 'Enter'].includes(e.key)) change({ start: false })
        }}
        onBlur={() => {
          if (v.start) change({ start: false })
        }}
      >
        <Power size={14} />
        {en ? 'Hold for starter' : 'Утримуйте для пуску стартера'}
      </button>
      <div className="mc-row">
        <strong>{en ? 'Gear' : 'Передача'}</strong>
        <div className="mc-gears">
          {[0, 1, 2, 3, 4, 5].map((gear) => (
            <button key={gear} aria-pressed={gear === v.gear} onClick={() => change({ gear })}>
              {gear || 'N'}
            </button>
          ))}
        </div>
      </div>
      {slider('clutch', en ? 'Clutch pedal' : 'Педаль зчеплення')}
      {slider('brake', en ? 'Brake pedal' : 'Педаль гальма')}
      {slider('steer', en ? 'Steering · L / R' : 'Кермо · ліворуч / праворуч')}
      {slider('bump', en ? 'Suspension compression' : 'Стискання підвіски')}
      {slider('load', en ? 'Electrical load' : 'Електричне навантаження')}
      <strong>
        <Crosshair size={14} />
        {en ? 'Focus on part' : 'Показати вузол'}
      </strong>
      <div className="mc-focus">
        {[
          ['crank', 'Crankshaft', 'Колінвал'],
          ['gearbox', 'Gearbox', 'Коробка передач'],
          ['suspensionF', 'Suspension', 'Підвіска'],
          ['brakesF', 'Brakes', 'Гальма'],
          ['rack', 'Steering rack', 'Кермова рейка'],
          ['radiator', 'Radiator', 'Радіатор'],
          ['alternator', 'Alternator', 'Генератор'],
          ['starter', 'Starter', 'Стартер'],
        ].map(([id, english, ua]) => (
          <button key={id} onClick={() => focus(id)}>
            {en ? english : ua}
          </button>
        ))}
      </div>
      <div className="mc-note">
        {en
          ? 'Illustrative kinematics. Values are for simulation only.'
          : 'Навчальна кінематична схема. Значення умовні.'}
      </div>
    </div>
  )
}

import { useLayoutEffect, useState } from 'react'
import { Activity, Zap, ArrowLeftRight, AlertTriangle, ExternalLink } from 'lucide-react'
import { solve, resistanceBetween } from './circuitModel'
import './circuit.css'

type Mode = 'V' | 'ΔV' | 'Ω'
let saved: { red: number; black: number; active: number; mode: Mode } = {
  red: 1,
  black: 2,
  active: 0,
  mode: 'V',
}
type Props = {
  onPower?: (on: boolean) => void
  en: boolean
  circuit: string
  fault: string
  load: number
  setCircuit: (id: string) => void
  setFault: (id: string) => void
  setLoad: (n: number) => void
  compact: boolean
}
export default function Circuit({
  en,
  circuit,
  fault,
  load,
  setCircuit,
  setFault,
  setLoad,
  compact,
  onPower,
}: Props) {
  const t = (ua: string, eng: string) => (en ? eng : ua)
  const labels: Record<string, string> = {
    radio: t('Магнітола', 'Radio'),
    headlightL: t('Ближнє · ліва', 'Low beam · left'),
    starter: t('Стартер', 'Starter'),
    alternator: t('Генератор', 'Alternator'),
  }
  const alt = circuit === 'alternator',
    lamp = circuit === 'headlightL',
    start = circuit === 'starter'
  const faults: Record<string, string> = {
    ok: t('Справно', 'Normal'),
    open: t('Обрив', 'Open feed'),
    short: t('Коротке замикання', 'Short to ground'),
    ground: t('Погана маса', 'Bad ground'),
    oxidation: t('Окислення', 'Oxidation'),
    overload: t('Перевантаження', 'Overload'),
    ...(alt ? { failed: t('Відмова генератора', 'Alternator failure') } : {}),
  }
  const [red, R] = useState(saved.red),
    [black, B] = useState(saved.black),
    [active, setActive] = useState(saved.active)
  const [mode, setMode] = useState<Mode>(saved.mode)
  const isolated = mode === 'Ω'
  useLayoutEffect(() => {
    saved = { red, black, active, mode }
  }, [red, black, active, mode])
  useLayoutEffect(() => {
    onPower?.(!isolated)
  }, [isolated, onPower])
  const live = solve(circuit, fault, load)
  const m = isolated
    ? {
        ...live,
        source: 0,
        voltage: 0,
        current: 0,
        power: 0,
        drop: 0,
        blocked: false,
        disconnected: live.blown || fault === 'open',
      }
    : live
  const ohms = resistanceBetween(circuit, fault, load, red, black)
  const pair = (a: number, b: number) => {
    R(a)
    B(b)
    setActive(0)
  }
  const pick = (i: number) => {
    ;(active ? B : R)(i)
    setActive(1 - active)
  }
  const batt = t('АКБ', 'Battery')
  const points = [
    alt ? 'B+' : batt + ' +',
    alt ? batt + ' +' : lamp ? '56b' : start ? '30' : 'III/7',
    alt ? batt + ' −' : lamp ? '31' : start ? t('Корпус', 'Case') : 'III/8',
    alt ? t('Корпус', 'Case') : batt + ' −',
  ]
  if (isolated) {
    points[0] = t('Провід +', 'Feed +')
    points[3] = t('Провід −', 'Return −')
    if (alt) {
      points[1] = 'B+'
      points[2] = '31'
    }
  }
  const accent = '#58a6ff',
    warn = '#ffad60',
    mint = '#54d6ac'
  const status = isolated
    ? t('Знеструмлено · джерела від’єднано', 'Power off · sources isolated')
    : m.blocked
      ? t('Небезпечний режим · розрахунок зупинено', 'Unsafe state · calculation halted')
      : m.blown
        ? t('Запобіжник перегорів', 'Fuse blown') +
          ' · ' +
          m.peak.toFixed(1) +
          ' A ' +
          t('до розриву', 'before trip')
        : fault !== 'ok'
          ? faults[fault]
          : load
            ? t('Коло замкнене', 'Closed circuit')
            : t('Без навантаження', 'Idle')
  const value = (v: number) => (m.blocked ? '—' : v.toFixed(2))
  const net = alt
    ? 'B+'
    : lamp
      ? 'X  →  E1  →  E4  →  56b'
      : start && !isolated
        ? '30  ·  50 ' + t('активна', 'active')
        : '30'
  const link = alt ? 'Lichtmaschine' : start ? 'Anlasser' : lamp ? 'Scheinwerfer' : 'Radio'
  const probe = (side: number, i: number, set: (i: number) => void) => (
    <label className={'ec-probe ' + (side ? 'minus' : 'plus')}>
      <button aria-pressed={active === side} onClick={() => setActive(side)}>
        {side ? 'COM' : isolated ? 'Ω +' : 'V +'}
      </button>
      <select onChange={(e) => set(+e.target.value)} value={i}>
        {points.map((p, k) => (
          <option value={k} key={k}>
            {'ABCD'[k]} · {p}
          </option>
        ))}
      </select>
    </label>
  )
  const wire = (d: string, color: string) => (
    <g fill="none">
      <path d={d} stroke={color} strokeWidth="3" opacity={m.current ? 0.9 : 0.45} />
      {m.current > 0 && (
        <path
          d={d}
          className="ec-flow"
          style={{ animationDuration: 1.1 - load * 0.8 + 's' }}
          stroke="#e6edf3"
          strokeWidth="3"
          strokeDasharray="6 24"
        />
      )}
    </g>
  )
  return (
    <section className={'ec ' + (compact ? 'ec-mini' : '')}>
      <div className="ec-controls">
        <label>
          {t('Коло', 'Circuit')}
          <select
            value={circuit}
            onChange={(e) => {
              setCircuit(e.target.value)
              setFault('ok')
            }}
          >
            {Object.entries(labels).map(([id, s]) => (
              <option value={id} key={id}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t('Несправність', 'Fault')}
          <select value={fault} onChange={(e) => setFault(e.target.value)}>
            {Object.entries(faults).map(([id, s]) => (
              <option value={id} key={id}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t('Навантаження', 'Load')} · {Math.round(load * 100)} %
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={load}
            onChange={(e) => setLoad(+e.target.value)}
          />
        </label>
      </div>
      <div className="ec-bar" style={{ color: fault === 'ok' ? mint : warn }}>
        {fault === 'ok' ? <Activity size={15} /> : <AlertTriangle size={15} />} {status}
        <span>{alt ? 'B+' : start ? '30 / 50' : (lamp ? 'S1' : 'S21') + ' · ' + m.fuse + ' A · ' + (en ? 'model' : 'модель')}</span>
      </div>
      {!compact && (
        <div className="ec-field">
          <svg viewBox="0 0 690 320" role="group" aria-label={labels[circuit]}>
            {wire('M105 149V79H303', '#ff867c')}
            {wire('M387 79H585V133', m.disconnected ? '#798595' : '#ff867c')}
            {fault === 'short' && (
              <path
                d="M585 79H652V245H345"
                stroke={warn}
                strokeDasharray="5 4"
                strokeWidth="2"
                fill="none"
              />
            )}
            {wire('M585 199V245H105V181', fault === 'ground' ? warn : accent)}
            <g fill="none" stroke="currentColor" strokeWidth="2">
              {isolated ? (
                <path d="M105 149l-18 24m18 3v5" />
              ) : alt ? (
                <>
                  <circle cx="105" cy="165" r="26" fill="#161b22" />
                  <path d="M93 165q6 -15 12 0t12 0" />
                </>
              ) : (
                <path d="M105 149v11m-23 0h46m-36 11h26m-13 0v10" />
              )}
              {m.fuse > 0 && (
                <rect
                  x="303"
                  y="66"
                  width="84"
                  height="26"
                  rx="2"
                  fill="#161b22"
                  stroke={m.blown ? warn : 'currentColor'}
                />
              )}
              <path
                d={
                  m.disconnected
                    ? 'M303 79h21l34 -20M366 79h21'
                    : fault === 'oxidation'
                      ? 'M303 79h20l6 -7 9 14 9 -14 9 14 8 -7h23'
                      : 'M303 79h84'
                }
                stroke={m.disconnected || fault === 'oxidation' ? warn : 'currentColor'}
              />
              <path d="M345 245v16m-15 0h30m-24 6h18m-13 6h8" />
              <circle
                cx="585"
                cy="166"
                r="33"
                stroke={m.current ? mint : '#85909d'}
                fill={lamp && m.current ? '#ffda6b' : '#161b22'}
                fillOpacity={lamp ? load : 1}
              />
              {alt && isolated ? (
                <path d="M585 133v20l-15 26m15 -2v22" />
              ) : lamp ? (
                <path d="M562 143l46 46m0 -46l-46 46" stroke={m.current ? '#413713' : 'currentColor'} />
              ) : alt ? (
                <path d="M563 160h44m-34 12h24m-12 -39v27m0 12v27" />
              ) : !start ? (
                <path d="M565 153h40v26h-40zM570 160h30m-29 11h5m5 0h5m5 0h5" />
              ) : null}
            </g>
            <g textAnchor="middle" fill="currentColor">
              {start && (
                <text x="585" y="173" fontSize="21">
                  M
                </text>
              )}
              <text x="345" y="44">
                {net}
              </text>
              <text x="345" y="114" fill="#a8b7c6">
                {m.fuse
                  ? (lamp ? 'S1' : 'S21') + ' · ' + m.fuse + ' A · ' + (en ? 'model' : 'модель')
                  : start
                    ? t('Без запобіжника', 'Unfused')
                    : t('Лінія заряду', 'Charge path')}
              </text>
              <text x="170" y="160">
                {alt ? labels.alternator : batt}
              </text>
              <text x="170" y="181" fill={accent}>
                {value(m.source)} V
              </text>
              <text x="535" y="162" textAnchor="end">
                {alt && isolated ? t('Від’єднано', 'Isolated') : alt ? batt : labels[circuit]}
              </text>
              <text x="535" y="183" fill={accent} textAnchor="end">
                {value(m.voltage)} V
              </text>
              <text x="345" y="174" fontSize="25" fill={mint}>
                {value(m.current)} A
              </text>
              <text x="345" y="196" fill="#91a4b7">
                {value(m.power)} W
              </text>
              <text x="345" y="299" fill={fault === 'ground' ? warn : '#91a4b7'}>
                31 · ΔU {value(m.drop)} V
              </text>
              {[
                [105, 79],
                [585, 79],
                [585, 245],
                [105, 245],
              ].map(([x, y], i) => (
                <g
                  key={i}
                  role="button"
                  tabIndex={0}
                  aria-label={points[i]}
                  onClick={() => pick(i)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      pick(i)
                    }
                  }}
                  className="ec-node"
                >
                  <circle
                    cx={x}
                    cy={y}
                    r="16"
                    fill="#10151b"
                    stroke={i === red ? '#ff746f' : i === black ? accent : '#8393a2'}
                    strokeWidth="2"
                  />
                  <text x={x} y={y + 5}>
                    {'ABCD'[i]}
                  </text>
                  <text x={x} y={y + (i < 2 ? -27 : 37)} fill="#adbcca">
                    {points[i]}
                  </text>
                </g>
              ))}
            </g>
          </svg>
        </div>
      )}
      <div className="ec-modes">
        {(['V', 'ΔV', 'Ω'] as Mode[]).map((k) => (
          <button
            key={k}
            aria-pressed={mode === k}
            onClick={() => {
              setMode(k)
              if (k === 'ΔV') pair(0, 1)
              else if (k === 'V') pair(1, 2)
            }}
          >
            {k} ·{' '}
            {k === 'V'
              ? t('Напруга', 'Voltage')
              : k === 'Ω'
                ? t('Опір', 'Resistance')
                : t('Падіння', 'Drop')}
          </button>
        ))}
        {mode === 'ΔV' && (
          <>
            <button onClick={() => pair(0, 1)}>A–B · {t('Плюс', 'Feed')}</button>
            <button onClick={() => pair(2, 3)}>C–D · {t('Маса', 'Return')}</button>
          </>
        )}
      </div>
      {isolated && (
        <div className="ec-note">
          {t(
            'Щупи на проводці. OL — немає провідного шляху. Опір вимірюють лише без живлення, після розряду конденсаторів.',
            'Harness probes. OL means no conducting path. Measure resistance only with power removed and capacitors discharged.',
          )}{' '}
          <a
            target="_blank"
            rel="noreferrer"
            href="https://media.fluke.com/c967a2c9-42e3-43de-a945-b10800c16718_original%20file.pdf#page=27"
          >
            Fluke ↗
          </a>
        </div>
      )}
      <div className="ec-meter">
        <div>
          <div className="ec-caption">
            <Zap size={13} /> {t('Мультиметр', 'Multimeter')} · {mode}
          </div>
          <strong>
            {isolated
              ? Number.isFinite(ohms)
                ? ohms.toFixed(3) + ' Ω'
                : 'OL'
              : value(m.points[red] - m.points[black]) + ' V'}
          </strong>
        </div>
        {probe(0, red, R)}
        <button
          title={t('Поміняти щупи', 'Swap probes')}
          onClick={() => {
            R(black)
            B(red)
          }}
        >
          <ArrowLeftRight size={15} />
        </button>
        {probe(1, black, B)}
      </div>
      {compact && (
        <div className="ec-bar">
          {value(m.current)} A · {value(m.power)} W<span>ΔU 31 · {value(m.drop)} V</span>
        </div>
      )}
      <div className="ec-note">
        {!compact && (
          <div>
            {t('Натисніть A–D, щоб перемістити активний щуп.', 'Pick A–D to move the active probe.')}
          </div>
        )}
        {t(
          'Навчальна DC-модель. Опори, напруги джерел і кольори умовні. Перерізи, реле й точки маси не перевірені.',
          'Teaching DC model. Resistances, source voltages and colors are illustrative. Gauges, relays and ground locations unverified.',
        )}{' '}
        {start
          ? t('Тільки силове коло, без динаміки пуску.', 'Power path only, no cranking dynamics.')
          : alt
            ? t('АКБ моделюється як проти-ЕРС 12,5 В.', 'Battery modeled as 12.5 V back EMF.')
            : lamp
              ? t('H4, без дальнього світла.', 'H4, low beam only.')
              : t('Штатна магнітола, лише постійне живлення.', 'Factory radio, constant feed only.')}
        <div>
          <a href={'https://t4-wiki.de/wiki/' + link} target="_blank" rel="noreferrer">
            T4-Wiki · {link} <ExternalLink size={11} />
          </a>{' '}
          {!!m.fuse && (
            <a href="https://t4-wiki.de/wiki/Sicherungsleiste" target="_blank" rel="noreferrer">
              Sicherungsleiste <ExternalLink size={11} />
            </a>
          )}
        </div>
      </div>
    </section>
  )
}

import { useMemo, useState } from 'react'
import { Search, Plus, X, Download, Pencil, Trash2, ExternalLink } from 'lucide-react'
import { archivalWireSegments, archiveCircuitNames } from './archivalWiring'
import { documentedParts, scopeGroups, catalogBase } from './wiringEvidence'
import { showWire } from './state'
import './wiringLibrary.css'

type Entry = {
  id: string
  kind: 'wire' | 'part'
  group: string
  name: string
  from: string
  to: string
  color: string
  gauge: string
  fuse: string
  oem: string
  source: string
  reference: string
  note: string
  status: 'archive' | 'catalog' | 'pending' | 'local'
}
const storageKey = 't4.wiring-library.v1'
const blank = (kind: Entry['kind']): Entry => ({
  id: '',
  kind,
  group: 'central',
  name: '',
  from: '',
  to: '',
  color: '',
  gauge: '',
  fuse: '',
  oem: '',
  source: '',
  reference: '',
  note: '',
  status: 'local',
})
const names: Record<string, readonly string[]> = {
  ...archiveCircuitNames,
  doors: ['Двері та центральний замок', 'Doors and central locking'],
  windows: ['Склопідіймачі та дзеркала', 'Windows and mirrors'],
  transmission: ['Коробка передач', 'Transmission'],
  abs: ['ABS / гальма', 'ABS / brakes'],
  trailer: ['Причіп', 'Trailer'],
  auxiliary: ['Додаткове оснащення', 'Auxiliary equipment'],
}
const colors: Record<string, string> = {
  ws: 'білий white',
  sw: 'чорний black',
  ro: 'червоний red',
  br: 'коричневий brown',
  gn: 'зелений green',
  bl: 'синій blue',
  gr: 'сірий gray',
  li: 'фіолетовий violet',
  ge: 'жовтий yellow',
}
const components = [
  [
    'C1',
    'Регулятор напруги генератора (реле напруги)',
    'Alternator voltage regulator',
    'alternator',
    '028 903 803 FX',
  ],
  ['ZE', 'Центральна електрика', 'Central electrics', 'central', '357 937 039'],
  ['J', 'Керування заднім склоочисником', 'Rear wiper control', 'wipers', '191 955 529'],
  ['A', 'Акумулятор', 'Battery', 'starter', ''],
  ['B', 'Стартер', 'Starter', 'starter', ''],
  ['C', 'Генератор', 'Alternator', 'alternator', ''],
  ['D', 'Замок запалювання', 'Ignition switch', 'central', ''],
  ['J52', 'Реле свічок розжарювання', 'Glow plug relay', 'engine', ''],
  ['J', 'Реле вентилятора радіатора', 'Radiator fan relay', 'cooling', ''],
  ['J', 'Блок керування вентилятором', 'Radiator fan control unit', 'cooling', '701 919 506'],
  ['J', 'Реле поворотів', 'Flasher relay', 'indicators', ''],
  ['J', 'Реле розвантаження X', 'X-contact load reduction relay', 'central', ''],
  ['J', 'Реле обігріву', 'Heating relay', 'heating', ''],
  ['E', 'Перемикач світла', 'Light switch', 'headlightL', ''],
  ['F', 'Вимикач стоп-сигналів', 'Brake light switch', 'rearLights', ''],
  ['V', 'Мотор склопідіймача', 'Window motor', 'windows', ''],
  ['J', 'Блок центрального замка', 'Central locking control', 'doors', ''],
  ['J', 'Блок ABS', 'ABS control unit', 'abs', ''],
  ['T', 'Розетка причепа', 'Trailer socket', 'trailer', ''],
  ['T', 'Роз’єми переднього джгута', 'Front harness connectors', 'central', ''],
  ['T', 'Роз’єми моторного джгута', 'Engine harness connectors', 'engine', ''],
  ['T', 'Роз’єми заднього джгута', 'Rear harness connectors', 'rearLights', ''],
]
function baseEntries(en: boolean): Entry[] {
  return [
    ...archivalWireSegments.map((w) => ({
      ...blank('wire'),
      id: w.id,
      group: w.circuit,
      name: w.label[+en],
      from: w.fromPin || '',
      to: w.toPin || '',
      color: w.color || '',
      gauge: String(w.gaugeMm2 ?? ''),
      fuse: String(w.fuseAmps ?? ''),
      source: w.source?.url || '',
      reference: w.source ? [w.source.document, w.source.page, w.source.track].join(' · ') : '',
      note: w.source?.applicability || '',
      status: 'archive' as const,
    })),
    ...documentedParts.map((p) => ({
      ...blank('part'),
      id: p.oem,
      group:
        (
          {
            '701 971 228 A': 'starter',
            '701 971 122 A': 'doors',
            '701 971 284 AK': 'cooling',
            '701 971 774 Q': 'transmission',
            '701 971 897 C': 'headlightL',
            '701 971 840 D': 'doors',
          } as Record<string, string>
        )[p.oem] ?? 'central',
      name: p.name[+en],
      oem: p.oem,
      source: p.url,
      note: p.scope[+en],
      status: 'catalog' as const,
    })),
    ...components.map(([symbol, ua, english, group, oem], i) => ({
      ...blank('part'),
      id: 'component-' + i,
      group,
      name: en ? english : ua,
      from: symbol,
      oem,
      source: oem ? catalogBase + oem.replaceAll(' ', '') : '',
      note: oem
        ? en
          ? 'Catalogue lists T4 1991–94. Verify generator/vehicle variant.'
          : 'Каталог містить T4 1991–94. Звірте варіант вузла.'
        : en
          ? 'Check exact designator, fitment and pins in matching diagram.'
          : 'Потребує звірки позначення, комплектації та контактів.',
      status: oem ? ('catalog' as const) : ('pending' as const),
    })),
  ]
}
function initialEntries(): Entry[] {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey) || '[]')
    return Array.isArray(data)
      ? data.filter((e: Entry) => e.status === 'local' && typeof e.id === 'string')
      : []
  } catch {
    return []
  }
}
function safeSource(s: string) {
  try {
    return ['http:', 'https:'].includes(new URL(s).protocol)
  } catch {
    return false
  }
}
export default function WiringLibrary({ en, close }: { en: boolean; close: () => void }) {
  const t = (ua: string, english: string) => (en ? english : ua)
  const [local, setLocal] = useState(initialEntries),
    [query, Q] = useState(''),
    [group, G] = useState('all'),
    [family, setFamily] = useState('all'),
    [kind, K] = useState<'wire' | 'part'>('wire'),
    [draft, D] = useState<Entry | null>(null),
    [note, N] = useState('')
  const all = useMemo(() => [...baseEntries(en), ...local], [en, local])
  const families = [
    ...new Set(
      archivalWireSegments.flatMap((wire) => {
        const number = wire.id.match(/^(\d+)\//)?.[1]
        return number ? [number] : []
      }),
    ),
  ].sort((a, b) => Number(a) - Number(b))
  const search = query.toLowerCase().replaceAll(',', '.').trim().split(/\s+/).filter(Boolean)
  const filtered = all.filter(
    (e) =>
      e.kind === kind &&
      (group === 'all' || e.group === group) &&
      (kind !== 'wire' || family === 'all' || e.id.startsWith(family + '/')) &&
      search.every((q) =>
        [
          e.id,
          e.name,
          e.from,
          e.to,
          e.color,
          e.color
            .split('/')
            .map((c) => colors[c])
            .join(' '),
          e.gauge,
          e.fuse,
          e.oem,
          e.oem.replaceAll(' ', ''),
          e.reference,
          e.note,
          names[e.group]?.join(' '),
        ]
          .join(' ')
          .toLowerCase()
          .includes(q),
      ),
  )
  const save = (entries: Entry[]) => {
    setLocal(entries)
    try {
      localStorage.setItem(storageKey, JSON.stringify(entries))
      N('')
    } catch {
      N(
        t(
          'Сховище заблоковано. Експортуйте записи перед виходом.',
          'Storage blocked. Export entries before leaving.',
        ),
      )
    }
  }
  const exportData = () => {
    const a = document.createElement('a')
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(local, null, 2)], { type: 'application/json' }),
    )
    a.href = url
    a.download = 'T4-my-wiring.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const importData = async (file: File) => {
    try {
      const data: unknown = JSON.parse(await file.text())
      if (!Array.isArray(data)) throw new Error('Expected array')
      const keys = Object.keys(blank('wire')) as (keyof Entry)[]
      if (
        !data.every(
          (e) =>
            e &&
            keys.every((k) => typeof e[k] === 'string') &&
            ['wire', 'part'].includes(e.kind) &&
            e.status === 'local',
        )
      )
        throw new Error('Invalid records')
      const merged = new Map(local.map((e) => [e.id, e]))
      for (const row of data as Entry[]) merged.set(row.id, row)
      save([...merged.values()])
      N(t('Власні записи імпортовано.', 'Local entries imported.'))
    } catch {
      N(t('Невалідний файл JSON реєстру.', 'Invalid library JSON file.'))
    }
  }
  const label = (e: Entry) =>
    e.status === 'archive'
      ? t('Архів', 'Archive')
      : e.status === 'catalog'
        ? t('Каталог VW', 'VW catalogue')
        : e.status === 'pending'
          ? t('Уточнити', 'Verify')
          : t('Власний запис', 'Local entry')
  const fields: [keyof Entry, string, string][] = [
    ['name', 'Назва', 'Name'],
    ...(draft?.kind === 'wire'
      ? ([
          ['from', 'Від (контакт)', 'From (pin)'],
          ['to', 'До (контакт)', 'To (pin)'],
          ['color', 'Колір / код', 'Color / code'],
          ['gauge', 'Переріз мм²', 'Cross-section mm²'],
          ['fuse', 'Запобіжник A', 'Fuse A'],
        ] as [keyof Entry, string, string][])
      : ([
          ['oem', 'OEM', 'OEM'],
          ['from', 'Позначення / контакти', 'Designation / pins'],
        ] as [keyof Entry, string, string][])),
    ['source', 'URL джерела', 'Source URL'],
    ['reference', 'Документ / сторінка / доріжка', 'Document / page / track'],
    ['note', 'Комплектація, примітки', 'Fitment, notes'],
  ]
  return (
    <div
      className="wl-shade"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <section
        className="wl-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={t('База електрики', 'Electrical library')}
      >
        <header className="wl-head">
          <div>
            <h2>{t('База електрики T4', 'T4 electrical library')}</h2>
            <p>
              {t(
                'Проводка, контакти, джгути та компоненти',
                'Wiring, terminals, harnesses and components',
              )}
            </p>
          </div>
          <button title={t('Закрити', 'Close')} onClick={close}>
            <X size={20} />
          </button>
        </header>
        <div className="wl-toolbar">
          <div className="wl-tabs">
            <button
              className={kind === 'wire' ? 'chosen' : ''}
              onClick={() => {
                K('wire')
                G('all')
              }}
            >
              {t('Проводка', 'Wiring')} · {all.filter((e) => e.kind === 'wire').length}
            </button>
            <button
              className={kind === 'part' ? 'chosen' : ''}
              onClick={() => {
                K('part')
                G('all')
              }}
            >
              {t('Компоненти', 'Components')} · {all.filter((e) => e.kind === 'part').length}
            </button>
          </div>
          <button
            className="wl-add"
            onClick={() => D({ ...blank(kind), group: group === 'all' ? 'central' : group })}
          >
            <Plus size={16} />
            {t('Додати запис', 'Add entry')}
          </button>
          <button title={t('Експорт власних записів', 'Export local entries')} onClick={exportData}>
            <Download size={17} />
          </button>
          <label className="wl-import">
            {t('Імпорт JSON', 'Import JSON')}
            <input
              type="file"
              accept=".json,application/json"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) void importData(f)
                e.target.value = ''
              }}
            />
          </label>
        </div>
        <div className="wl-filters">
          <label>
            <Search size={18} />
            <input
              autoFocus
              value={query}
              onChange={(e) => Q(e.target.value)}
              placeholder={t(
                'Напр. генератор, 1.5, ro, J52, T8/7…',
                'e.g. alternator, 1.5, ro, J52, T8/7…',
              )}
            />
          </label>
          <select value={group} onChange={(e) => G(e.target.value)}>
            <option value="all">{t('Уся машина', 'Entire vehicle')}</option>
            {Object.entries(names).map(([id, name]) => (
              <option value={id} key={id}>
                {name[+en]}
              </option>
            ))}
          </select>
          {kind === 'wire' && (
            <select
              aria-label={t('Сім’я схем', 'Diagram family')}
              value={family}
              onChange={(e) => setFamily(e.target.value)}
            >
              <option value="all">{t('Усі схеми', 'All diagrams')}</option>
              {families.map((number) => (
                <option key={number} value={number}>
                  {number === '39'
                    ? '39 · 1X'
                    : number === '40'
                      ? '40 · AAB'
                      : `${t('Схема', 'Diagram')} ${number}`}
                </option>
              ))}
            </select>
          )}
        </div>
        <div className="wl-caption">
          {filtered.length} / {all.filter((e) => e.kind === kind).length} ·{' '}
          {t(
            'Архівні дані потребують звірки за комплектацією. Власні записи зберігаються у браузері.',
            'Archive data requires variant verification. Local entries are stored in this browser.',
          )}
        </div>
        {note && (
          <div className="wl-caption" role="status">
            {note}
          </div>
        )}
        <div className="wl-content">
          {draft && (
            <form
              className="wl-form"
              onSubmit={(e) => {
                e.preventDefault()
                const entry = {
                  ...draft,
                  id: draft.id || crypto.randomUUID(),
                  status: 'local' as const,
                }
                save([...local.filter((v) => v.id !== entry.id), entry])
                D(null)
              }}
            >
              <h3>{t('Власний запис', 'Local entry')}</h3>
              <label>
                {t('Система', 'System')}
                <select value={draft.group} onChange={(e) => D({ ...draft, group: e.target.value })}>
                  {Object.entries(names).map(([id, v]) => (
                    <option value={id} key={id}>
                      {v[+en]}
                    </option>
                  ))}
                </select>
              </label>
              {fields.map(([key, ua, english]) => (
                <label key={key}>
                  {t(ua, english)}
                  <input
                    required={key === 'name'}
                    value={draft[key]}
                    onChange={(e) => D({ ...draft, [key]: e.target.value })}
                  />
                </label>
              ))}
              <div className="wl-actions">
                <button type="submit" className="wl-add">
                  {t('Зберегти', 'Save')}
                </button>
                <button type="button" onClick={() => D(null)}>
                  {t('Скасувати', 'Cancel')}
                </button>
              </div>
            </form>
          )}
          <div className="wl-list">
            {filtered.length === 0 && (
              <p className="wl-empty">
                {t(
                  'Записів не знайдено. Спробуйте іншу групу або додайте джерело.',
                  'No entries found. Try another group or add a source.',
                )}
              </p>
            )}
            {filtered.map((e) => (
              <article className="wl-entry" key={e.id}>
                <div>
                  <b>{e.name}</b>
                  <small>
                    {names[e.group]?.[+en] || e.group} ·{' '}
                    <span className={'wl-' + e.status}>{label(e)}</span>
                  </small>
                </div>
                <div className="wl-data">
                  {e.kind === 'wire' ? (
                    <>
                      <code>{e.from || '—'}</code>
                      <span className="wl-line">→</span>
                      <code>{e.to || '—'}</code>
                      <strong>{e.gauge ? e.gauge + ' mm²' : '—'}</strong>
                      <span>{e.color || '—'}</span>
                      <span>{e.fuse ? e.fuse + ' A' : '—'}</span>
                    </>
                  ) : (
                    <>
                      <code>{e.oem || e.from || '—'}</code>
                      <span>{e.note}</span>
                    </>
                  )}
                </div>
                <div className="wl-ref">
                  {e.kind === 'wire' && <small>{e.note}</small>}
                  {safeSource(e.source) && (
                    <a href={e.source} target="_blank" rel="noreferrer">
                      {e.reference || t('Джерело', 'Source')} <ExternalLink size={12} />
                    </a>
                  )}
                  {e.kind === 'wire' && e.status === 'archive' && (
                    <button
                      onClick={() => {
                        showWire(e.id)
                        close()
                      }}
                    >
                      3D ↗
                    </button>
                  )}
                  {e.status === 'local' && (
                    <div className="wl-actions">
                      <button title={t('Редагувати', 'Edit')} onClick={() => D({ ...e })}>
                        <Pencil size={14} />
                      </button>
                      <button
                        title={t('Видалити', 'Delete')}
                        onClick={() => {
                          if (confirm(t('Видалити запис?', 'Delete entry?')))
                            save(local.filter((v) => v.id !== e.id))
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
        <footer className="wl-footer">
          <details>
            <summary>{t('Системи автомобіля та охоплення', 'Vehicle systems and coverage')}</summary>
            {scopeGroups.map((x) => (
              <div key={x[0]}>{x[+en]}</div>
            ))}
          </details>
        </footer>
      </section>
    </div>
  )
}

import { useState } from 'react'
import { Search, Box, RotateCcw, Zap, ExternalLink, Wrench, X } from 'lucide-react'
import './diagnostics.css'

type Props = {
  en: boolean
  select: (id: string) => void
  highlight: (ids: string[]) => void
  simulate: (circuit: string, fault: string) => void
}
const parts = {
  radio: 'Магнітола|Radio',
  speakers: 'Динаміки|Speakers',
  ground: 'Маса|Ground',
  wiring: 'Проводка|Wiring',
  battery: 'АКБ|Battery',
  alternator: 'Генератор|Alternator',
  starter: 'Стартер|Starter',
  radiator: 'Радіатор|Radiator',
  coolant: 'Охолоджувальна рідина|Coolant',
  engine: 'Двигун|Engine',
  headlightL: 'Ліва фара|Left lamp',
  headlightR: 'Права фара|Right lamp',
  fuses: 'Запобіжники|Fuses',
  fuelLine: 'Паливопровід|Fuel line',
  tank: 'Бак|Tank',
}
type Guide = {
  title: string
  keywords: string
  causes: string
  tools: string
  steps: string[]
  ids: (keyof typeof parts)[]
  demo?: [string, string, string]
  warning?: string
  source: string
}
const guides: Guide[] = [
  {
    title: 'Магнітола вимикається на гучному звуці|Radio cuts out at high volume',
    keywords:
      'стерео музика звук пропадає гучність радіо перезавантаження audio stereo music loud reboot shuts off',
    causes:
      'Слабкий контакт маси або помилка підключення магнітоли чи підсилювача.|Poor grounding or an installation issue at the radio or amplifier.',
    tools: 'Схема магнітоли, мультиметр|Radio wiring diagram, multimeter',
    steps: [
      'Згадайте, чи згас дисплей, чи зник лише звук.|Did the display go dark or did only the audio cut out?',
      'Якщо дисплей працював, занотуйте, які динаміки замовкли.|If the display stayed on, note which speakers went silent.',
      'Якщо пристрій перезапустився, попросіть автоелектрика перевірити живлення та масу під навантаженням.|If the unit restarted, ask an auto electrician to test power and ground under load.',
    ],
    ids: ['radio', 'ground', 'wiring', 'speakers'],
    demo: ['radio', 'ground', 'Погана маса|Poor ground'],
    source:
      'https://www.sony.com/electronics/support/mobile-cd-players-digital-media-players-xav-series/xav-v631bt/articles/00024387',
  },
  {
    title: 'АКБ не заряджається|Battery won’t charge',
    keywords:
      'акумулятор батарея зарядка лампа розряд генератор flat charging discharged alternator light',
    causes:
      'Несправність генератора, його привода або з’єднання з АКБ.|Alternator, belt drive or battery connection fault.',
    tools: 'Ліхтарик, мультиметр|Flashlight, multimeter',
    steps: [
      'Занотуйте, коли горів індикатор заряджання.|Note when the charging light was on.',
      'На холодному заглушеному двигуні огляньте ремінь здалеку, нічого не торкаючись.|With the engine off and cold, look for visible belt damage without touching it.',
      'Попросіть майстра порівняти напругу на генераторі й АКБ та перевірити стан батареї.|Ask a technician to compare alternator and battery voltages and test battery health.',
    ],
    ids: ['alternator', 'battery', 'wiring', 'ground'],
    demo: ['alternator', 'failed', 'Відмова генератора|Alternator failure'],
    source: 'Lichtmaschine',
  },
  {
    title: 'Стартер не крутить|Starter won’t crank',
    keywords: 'не заводиться клацає запуск пуск повільно clicking start slow dead engine',
    causes:
      'Розряджена АКБ, поганий контакт кабелю або несправне втягувальне реле стартера.|Weak battery, poor cable connection or starter solenoid fault.',
    tools: 'Тестер АКБ, мультиметр|Battery tester, multimeter',
    steps: [
      'Уточніть, чи двигун зовсім не прокручувався. Якщо прокручувався нормально, потрібна інша перевірка.|Confirm the engine did not turn. Normal cranking without firing needs a different diagnosis.',
      'Занотуйте клацання й зміни яскравості ламп під час попередньої спроби.|Note clicks and any dimming lights during the previous attempt.',
      'Попросіть перевірити АКБ, силові кабелі та керування стартером у майстерні.|Have a workshop test the battery, heavy cables and starter control circuit.',
    ],
    ids: ['starter', 'battery', 'ground', 'wiring'],
    demo: ['starter', 'open', 'Обрив кола|Open circuit'],
    source: 'Anlasser',
  },
  {
    title: 'Двигун перегрівається|Engine overheating',
    keywords: 'кипить температура гарячий пара антифриз тосол heat hot steam temperature boiling',
    warning:
      'Безпечно зупиніться, заглушіть двигун і викличте допомогу. Не відкривайте гарячий бачок. Тримайтеся подалі від пари та вентиляторів.|Stop safely, switch off and call for assistance. Never open a hot coolant reservoir. Stay clear of steam and fans.',
    causes:
      'Низький рівень рідини або порушення циркуляції через термостат чи помпу.|Low coolant or restricted circulation from a thermostat or pump fault.',
    tools: 'Ліхтарик, тестер герметичності|Flashlight, pressure tester',
    steps: [
      'Занотуйте, чи температура зросла в заторі або під час руху.|Note whether it overheated in traffic or at speed.',
      'Лише після повного охолодження подивіться на рівень крізь стінку бачка.|Only when fully cold, read the level through the reservoir wall.',
      'Замовте перевірку герметичності та циркуляції в майстерні.|Arrange a workshop leak and circulation test.',
    ],
    ids: ['engine', 'coolant', 'radiator'],
    source: 'Kühlsystem',
  },
  {
    title: 'Не світить ближнє світло|Low beam out',
    keywords: 'фари лампа тьмяно освітлення ліва права headlights dim lights dipped bulb',
    causes:
      'Лампа, роз’єм або запобіжник. Ліва й права фари мають окремі запобіжники ближнього світла.|Bulb, connector or fuse. Left and right low beams have separate fuses.',
    tools: 'Схема запобіжників, мультиметр|Fuse chart, multimeter',
    steps: [
      'Визначте, з якого боку немає світла або чи згасли обидві фари.|Identify whether one side or both sides are out.',
      'Звірте коло потрібної сторони зі схемою саме вашого авто.|Locate the affected side on your vehicle’s fuse chart.',
      'Попросіть майстра перевірити лампу, запобіжник і живлення роз’єму.|Have a technician test the bulb, fuse and connector supply.',
    ],
    ids: ['headlightL', 'headlightR', 'fuses', 'wiring'],
    demo: ['headlightL', 'open', 'Обрив зліва|Left side open'],
    source: 'Sicherungsträger',
  },
  {
    title: 'Перегорає запобіжник|Fuse keeps blowing',
    keywords: 'горить коротке замикання вибиває перегорів blows blown short overload',
    warning:
      'Не вмикайте проблемне коло. Не ставте перемичку або запобіжник більшого номіналу.|Keep the circuit off. Never bypass the fuse or increase its rating.',
    causes:
      'Можливе перевантаження або коротке замикання в проводці чи пристрої.|Possible overload or short circuit in the wiring or equipment.',
    tools: 'Електросхема, мультиметр|Wiring diagram, multimeter',
    steps: [
      'Знайдіть коло за схемою запобіжників авто.|Identify the circuit on the vehicle fuse chart.',
      'Занотуйте, які пристрої працювали в момент відмови.|List the devices in use at the time of failure.',
      'Передайте записи автоелектрику для перевірки проводки й навантаження.|Give the notes to an auto electrician for wiring and load tests.',
    ],
    ids: ['fuses', 'wiring'],
    demo: ['radio', 'short', 'Коротке замикання магнітоли|Radio circuit short'],
    source: 'Sicherung',
  },
  {
    title: 'Дизель працює нерівно|Diesel runs rough',
    keywords:
      'двигун троїть вібрація оберти плавають холостий паливо shaking idle stutter misfire engine diesel',
    causes:
      'Почніть із подачі пального. Можливі засмічення дизельного фільтра або підсмоктування повітря біля нього.|Start with fuel delivery. A restricted diesel filter or air entering near the filter can cause rough running.',
    tools: 'Сервісна книжка, ліхтарик|Service records, flashlight',
    steps: [
      'Занотуйте, коли виникає вібрація — на холодному чи прогрітому двигуні.|Note whether the vibration occurs cold or warm.',
      'Знайдіть запис про останню заміну паливного фільтра.|Check when the fuel filter was last changed.',
      'Попросіть майстра перевірити фільтр і герметичність подачі пального.|Ask a technician to check the filter and inspect the supply line for air leaks.',
    ],
    ids: ['engine', 'fuelLine', 'tank'],
    source: 'Dieselfilter',
  },
]

export default function Diagnostics({ en, select, highlight, simulate }: Props) {
  const [active, setActive] = useState(0)
  const [query, setQuery] = useState('')
  const [progress, setProgress] = useState<Record<number, number>>({})
  const t = (pair: string) => pair.split('|')[en ? 1 : 0]
  const guide = guides[active],
    mask = progress[active] || 0
  const terms = query
    .toLowerCase()
    .split(/[^a-zа-яіїєґ]+/u)
    .filter((w) => w.length > 1)
  const matches = guides
    .map((g, i) => {
      const corpus = [g.title, g.keywords, ...g.ids.map((id) => parts[id])].join(' ').toLowerCase()
      const score = terms.reduce((s, w) => s + (corpus.includes(w) ? w.length : 0), 0)
      return { g, i, score }
    })
    .filter((m) => !terms.length || m.score)
    .sort((a, b) => b.score - a.score)
  function choose(i: number) {
    setActive(i)
    setQuery('')
    highlight([...guides[i].ids])
  }
  const demo = guide.demo
  const source = guide.source.startsWith('https')
    ? guide.source
    : 'https://www.t4-wiki.de/wiki/' + encodeURIComponent(guide.source)
  return (
    <section className="t4diag">
      <div className="dg-search">
        <Search size={15} />
        <input
          type="search"
          value={query}
          aria-label={t('Пошук симптомів|Symptom search')}
          placeholder={t('Опишіть симптом…|Describe a symptom…')}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && matches.length) choose(matches[0].i)
          }}
        />
        {query && (
          <button aria-label={t('Очистити|Clear')} onClick={() => setQuery('')}>
            <X size={14} />
          </button>
        )}
      </div>
      {query ? (
        <div className="dg-results">
          {matches.map(({ g, i }) => (
            <button key={i} onClick={() => choose(i)}>
              {t(g.title)}
            </button>
          ))}
          {!matches.length && (
            <p>{t('Збігів немає. Спробуйте назву вузла.|No matches. Try a component name.')}</p>
          )}
        </div>
      ) : (
        <select
          aria-label={t('Симптом|Symptom')}
          value={active}
          onChange={(e) => choose(Number(e.target.value))}
        >
          {guides.map((g, i) => (
            <option key={i} value={i}>
              {t(g.title)}
            </option>
          ))}
        </select>
      )}
      <h3>{t(guide.title)}</h3>
      {guide.warning && <p className="dg-alert">{t(guide.warning)}</p>}
      <h4>{t('Можливі причини|Possible causes')}</h4>
      <p>{t(guide.causes)}</p>
      <div className="dg-tools">
        <Wrench size={14} />
        {t(guide.tools)}
      </div>
      <h4>
        {t('Перевірки|Checks')}{' '}
        <span>
          {guide.steps.filter((_, i) => mask & (1 << i)).length} / {guide.steps.length}
        </span>
        <button
          title={t('Скинути позначки|Reset checks')}
          onClick={() => setProgress({ ...progress, [active]: 0 })}
        >
          <RotateCcw size={14} />
        </button>
      </h4>
      {guide.steps.map((step, i) => (
        <label key={i}>
          <input
            type="checkbox"
            checked={!!(mask & (1 << i))}
            onChange={() => setProgress({ ...progress, [active]: mask ^ (1 << i) })}
          />
          {t(step)}
        </label>
      ))}
      <h4>{t('Вузли у 3D|Parts in 3D')}</h4>
      <div className="dg-parts">
        <button onClick={() => highlight([...guide.ids])}>
          <Box size={13} />
          {t('Усі|All')}
        </button>
        {guide.ids.map((id) => (
          <button key={id} onClick={() => select(id)}>
            {t(parts[id])}
          </button>
        ))}
      </div>
      {demo && (
        <>
          <h4>{t('Приклад у симуляторі|Simulation example')}</h4>
          <button className="dg-demo" onClick={() => simulate(demo[0], demo[1])}>
            <Zap size={15} />
            {t(demo[2])}
          </button>
        </>
      )}
      <footer>
        {t(
          'Навчальний довідник. Діагноз потребує перевірки в майстерні.|Learning guide. Have a workshop confirm the diagnosis.',
        )}
        <a target="_blank" rel="noreferrer" href={source}>
          {guide.source.startsWith('https') ? 'Sony' : 'T4-Wiki'} <ExternalLink size={12} />
        </a>
        {guide.source === 'Kühlsystem' && (
          <a
            target="_blank"
            rel="noreferrer"
            href="https://www.theaa.com/breakdown-cover/advice/antifreeze"
          >
            The AA <ExternalLink size={12} />
          </a>
        )}
      </footer>
    </section>
  )
}

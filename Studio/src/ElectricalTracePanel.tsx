import { useStudio, set, showWire, showBoard, view } from './state'
import { fuseRoute, routeWires } from './fuseRoutes'
import {
  adjacentWires,
  connectedWires,
  endpointTitle,
  relayPositions,
  relayReference,
  wireById,
  wirePlan,
} from './wireRoutes3D'
import type { WireSpec } from './wiringEvidence'
import './electricalTrace.css'

export default function ElectricalTracePanel({ en }: { en: boolean }) {
  const s = useStudio(),
    t = (ua: string, eng: string) => (en ? eng : ua)
  const wire = wireById(s.wireId),
    fuse = fuseRoute(s.fuseSlot),
    relay = relayPositions.find((r) => r[0] === s.relaySlot)
  const rows = (wires: WireSpec[]) =>
    wires.map((w) => (
      <button className="et-row" key={w.id} onClick={() => showWire(w.id)}>
        <b>
          {w.fromPin} → {w.toPin}
        </b>
        <small>
          {w.color} · {w.gaugeMm2} mm² · {w.source?.track}
        </small>
      </button>
    ))
  return (
    <section className="et-panel">
      <div className="et-actions">
        <button onClick={() => showBoard(s.fuseSlot, s.relaySlot)}>{t('Блок 3D', '3D board')}</button>
        <button
          onClick={() => {
            set({
              boardMode: false,
              wireId: '',
              relaySlot: 0,
              fuseView: true,
              fuseSlot: s.fuseSlot || 1,
              schema: false,
            })
            view('home')
          }}
        >
          {t('Карта запобіжників', 'Fuse map')}
        </button>
      </div>
      {s.boardMode && (
        <>
          <p>
            {t(
              'Оберіть номер запобіжника S або гніздо реле R. S1–S22 відлічуються зліва направо.',
              'Select a fuse S or relay socket R. S1–S22 run left to right.',
            )}
          </p>
          <div className="et-actions">
            {[39, 42, 43, 52, 78, 92].map((slot) => (
              <button key={slot} title={fuseRoute(slot)?.name[+en]} onClick={() => showBoard(slot)}>
                S{slot}
              </button>
            ))}
          </div>
        </>
      )}
      {fuse && (
        <>
          <h3>
            S{fuse.slot} · {fuse.amps} A
          </h3>
          <p>{fuse.name[+en]}</p>
          {fuse.diagramAmps && (
            <p>
              {t('У схемі 39/14 вказано', 'Diagram 39/14 lists')} {fuse.diagramAmps} A.{' '}
              {t('Потребує звірки.', 'Verify variant.')}
            </p>
          )}
          <button
            className="et-primary"
            onClick={() => {
              set({ boardMode: false, wireId: '', relaySlot: 0, fuseView: false, schema: false })
              view('wire')
            }}
          >
            {t('Показати пов’язані жили в 3D', 'Show related conductors in 3D')}
          </button>
          <h4>
            {t('Доступні сегменти', 'Available segments')} · {routeWires(fuse.slot).length}
          </h4>
          {rows(routeWires(fuse.slot))}
          {!routeWires(fuse.slot).length && (
            <p>
              {t(
                'Призначення позиції відоме, сегменти ще не внесені.',
                'Assignment documented, segments not yet entered.',
              )}
            </p>
          )}
        </>
      )}
      {relay && (
        <>
          <h3>
            R{relay[0]} · {relay[1]}
          </h3>
          <p>{relay[en ? 3 : 2]}</p>
          <p>
            {t(
              'Призначення залежить від оснащення. Схема 39 (1X): гнізда 2/4/6/8/12 мають позначення 72/18/21/19/102. Схема 40 (AAB): гнізда 4/12 — 18/102; 14 — помпа, 20 — її запобіжник.',
              'Assignment depends on equipment. Diagram 39 (1X): sockets 2/4/6/8/12 carry markings 72/18/21/19/102. Diagram 40 (AAB): 4/12 are 18/102; 14 is pump relay, 20 its fuse holder.',
            )}
          </p>
          <a href={relayReference} target="_blank" rel="noreferrer">
            {t('Таблиця гнізд реле', 'Relay socket reference')} ↗
          </a>
          <p>
            <a
              href="https://www.type17.net/type17_infos/doc/t4/91-95.pdf#page=231"
              target="_blank"
              rel="noreferrer"
            >
              1X · 39 / p.231 ↗
            </a>{' '}
            ·{' '}
            <a
              href="https://www.type17.net/type17_infos/doc/t4/91-95.pdf#page=250"
              target="_blank"
              rel="noreferrer"
            >
              AAB · 40 / p.250 ↗
            </a>
          </p>
          {relay[0] === 12 && (
            <button className="et-row" onClick={() => showBoard(39)}>
              {t('S39 · розжарювання 1X / AAB', 'S39 · 1X / AAB glow plugs')}
            </button>
          )}
          {[14, 20].includes(relay[0]) && (
            <button className="et-row" onClick={() => showBoard(78)}>
              {t('S78 · помпа AAB', 'S78 · AAB pump')}
            </button>
          )}
        </>
      )}
      {wire && (
        <>
          <h3>{wire.label[+en]}</h3>
          <div className="et-endpoints">
            {wirePlan(wire).anchors.map((a, i) => (
              <div key={i}>
                <code>{a.label}</code>
                <small>
                  {endpointTitle(a.label, en)} ·{' '}
                  {a.symbolic ? t('Схематична точка', 'Schematic point') : t('Вузол 3D', '3D component')}
                </small>
              </div>
            ))}
          </div>
          <p>
            <b>
              {wire.color} · {wire.gaugeMm2} mm²
            </b>
            {wire.fuseAmps !== null ? ' · ' + wire.fuseAmps + ' A' : ''}
          </p>
          <button
            className="et-primary"
            onClick={() => {
              set({ wireChain: !s.wireChain })
              view('wire')
            }}
          >
            {s.wireChain
              ? t('Один сегмент', 'Single segment')
              : t('Пов’язані контакти в 3D', 'Connected endpoints in 3D')}{' '}
            · {connectedWires(wire).length}
          </button>
          <h4>{t('Пов’язані позиції запобіжників', 'Associated fuse positions')}</h4>
          {wirePlan(wire).slots.map((f) => (
            <button key={f.slot} className="et-row" onClick={() => showBoard(f.slot)}>
              S{f.slot} · {f.amps} A — {f.name[+en]}
            </button>
          ))}
          {!wirePlan(wire).slots.length && (
            <p>
              {t(
                'Номер запобіжника для цього сегмента не встановлено.',
                'Fuse position not established for this segment.',
              )}
            </p>
          )}
          <h4>{t('Спільний контакт у схемі', 'Shared endpoint in diagram')}</h4>
          {rows(adjacentWires(wire))}
          {!adjacentWires(wire).length && (
            <p>
              {t(
                'Сусідній сегмент з тим самим контактом ще не внесено.',
                'No adjacent segment with the same endpoint entered.',
              )}
            </p>
          )}
          <a href={wire.source?.url} target="_blank" rel="noreferrer">
            {wire.source?.document} · {wire.source?.page}/{wire.source?.track} ↗
          </a>
          <small>{wire.source?.applicability}</small>
        </>
      )}
      <p className="et-note">
        {t(
          '3D показує умовне розміщення кінців та відрізків зі схем. Фактичний маршрут джгута, довжина і комплектація потребують звірки.',
          '3D shows schematic placement of diagram endpoints and segments. Verify physical harness routing, length and equipment.',
        )}
      </p>
    </section>
  )
}

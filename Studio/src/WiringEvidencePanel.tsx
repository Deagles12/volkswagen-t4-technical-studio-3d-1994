import { documentedParts, historicalFuses, extraHistoricalFuses, modelWires, scopeGroups, erwin, erwinAccess, transition, manual1992, type Bilingual } from './wiringEvidence'
import './wiringEvidence.css'
import ArchivalWiringPanel from './ArchivalWiringPanel'
import { useStudio } from './state'
export default function WiringEvidence({en,circuit}:{en:boolean;circuit:string}) {
  const t=(ua:string,eng:string)=>en?eng:ua
  const label=(s:Bilingual)=>s[+en]
  const fuseSlot=useStudio(s=>s.fuseSlot)
  const wires=modelWires.filter(w=>w.circuit===circuit)
  const na=t('Немає підтвердження','Unverified')
  return <section className="we-panel" aria-label={t('Проводка та джерела','Wiring and sources')}>
    <h3>{t('Проводка та джерела','Wiring and sources')}</h3>
    <p className="we-warning">{t('Модельний рік 1994 (70-R), шасі до 70-R-100 000. Двигун, КПП та опції ще не звірено. AAB у стенді — припущення. Схеми й кольори 3D умовні. Не використовувати наведені архівні номінали як інструкцію для заміни запобіжників або монтажу.','Model year 1994 (70-R), chassis before 70-R-100 000. Engine, gearbox and equipment unverified. The AAB in the studio is an assumption. 3D traces and colors are illustrative. Do not use archival fuse values as replacement or installation instructions.')}</p>
    <details><summary>{t('Вибір заводських схем за шасі','Chassis-specific diagram selection')}</summary>
      <p>{t('Діапазон шасі відповідає джгуту центрального замка 701 971 122 A, якщо замок встановлено.','Chassis range matches central locking harness 701 971 122 A if central locking is fitted.')} <a href="https://www.volkswagen-classic-parts.com/catalog/en_de/part/701971122A" target="_blank" rel="noreferrer">VW 971-037 ↗</a></p>
      <p>{t('Заводський каталог відрізняє моторні джгути AAF/AAC та ACU за межами шасі. Потрібен код двигуна; один VIN не визначає його.','The VW catalogue differentiates AAF/AAC and ACU engine looms by chassis ranges. Engine code is still required.')} <a href="https://www.volkswagen-classic-parts.com/catalog/en_uk/part/701971767" target="_blank" rel="noreferrer">VW 971-022 / 971-023 ↗</a></p>
      <p>{t('Передня проводка освітлення: рання група до 70-R-076 145, каталог 971-004 (AAB, AAC, AAF, PD, 1X). Каталог 971-008 для пізнішого шасі не є базою для цього авто.','Front lighting harness: early chassis group through 70-R-076 145, catalogue 971-004 (AAB, AAC, AAF, PD, 1X). Later catalogue 971-008 is not the baseline.')} <a href="https://www.volkswagen-classic-parts.com/catalog/en_de/part/701971848F" target="_blank" rel="noreferrer">VW 971-004 ↗</a></p>
      <p>{t('Знайдіть наклейку з кодом двигуна, КПП і опціями під панеллю біля центральної електрики або в сервісній книжці.','Find the engine, transmission and optional equipment codes on the sticker near the central electrics below the dashboard or in the service booklet.')} <a href="https://autohomes.vwt4camper.info/Aug_1992_VW_T4_Owners_ManualWM.pdf#page=156" target="_blank" rel="noreferrer">VW 1992 · p. 154 ↗</a></p>
    </details>
    <ArchivalWiringPanel en={en} circuit={circuit} />
    <div className="we-count"><b>{documentedParts.length}</b> {t('OEM позицій','OEM parts')} · <b>{modelWires.filter(w=>w.source!==null).length}/{modelWires.length}</b> {t('умовних трас зі звіреною заводською схемою','model traces matched to OEM schematics')}</div>
    {!fuseSlot&&<details open><summary>{t('Жили вибраного кола','Selected circuit conductors')}</summary>
      {wires.map(w=><div className="we-row" key={w.id}><b>{label(w.label)}</b><small>{w.id}</small>
        <dl>{[[t('Від / до (контакт)','From / to (pin)'),w.fromPin&&w.toPin?w.fromPin+' / '+w.toPin:na],
        [t('Колір','Color'),w.color??na],[t('Переріз','Cross-section'),w.gaugeMm2===null?na:w.gaugeMm2+' mm²'],
        [t('Довжина','Length'),w.lengthMm===null?na:w.lengthMm+' mm'],[t('Запобіжник','Fuse'),w.fuseAmps===null?na:w.fuseAmps+' A']].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </div>)}
      <small>{t('Це записи про 3D-траси, не перелік фізичних жил. Для деталей потрібні номер документа, аркуш і номер доріжки.','These are model traces, not an inventory of physical wires. Document, page and track are required for exact records.')}</small>
    </details>}
    <details><summary>{t('Підтверджені OEM-деталі (каталог VW)','Documented OEM parts (VW catalogue)')}</summary>
      {documentedParts.map(p=><div className="we-row" key={p.oem}><b>{label(p.name)}</b><a href={p.url} target="_blank" rel="noreferrer">{p.oem} ↗</a>
      <small>{label(p.scope)}</small><small>{p.lengthMm!==undefined?'L = '+p.lengthMm+' mm · ':''}{p.pins!==undefined?p.pins+' pin · ':''}{t('Переріз та пін-аут не опубліковані у використаній картці.','Wire gauge and pinout are not established by this listing.')}</small></div>)}
    </details>
    <details><summary>{t('Архівний запобіжний блок VW · 1992','Historical VW fuse board · 1992')}</summary>
      <p>{t('Заводський посібник, серпень 1992, друкована с. 123. Архівна копія на сторонньому сайті. Не підтверджено для автомобіля 1994 р.','Manufacturer manual, August 1992, printed p. 123. Third-party archival copy. Not verified for a 1994 vehicle.')}</p>
      <a href={manual1992} target="_blank" rel="noreferrer">VW 1992 · p. 123 ↗</a>
      <div className="we-fuses">{historicalFuses.map(f=><div key={f.slot}><code>S{f.slot}</code><b>{f.amps} A</b><span>{label(f.name)}</span></div>)}</div>
      <h4>{t('Окремі запобіжники (архів)','Separate fuse holders (historical)')}</h4>
      {extraHistoricalFuses.map(f=><div className="we-row" key={label(f.name)}><b>{f.amps} A · {label(f.name)}</b><small>{label(f.location)}</small></div>)}
    </details>
    <details><summary>{t('Ще потрібні заводські схеми','Remaining OEM diagram coverage')}</summary>
      <ul>{scopeGroups.map(s=><li key={s[1]}>{label(s)} · <small>{na}</small></li>)}</ul>
    </details>
    <p>{t('Офіційні джерела Volkswagen:','Official Volkswagen sources:')} <a href={erwin} target="_blank" rel="noreferrer">erWin ↗</a> · <a href={erwinAccess} target="_blank" rel="noreferrer">{t('умови доступу','access details')} ↗</a> · <a href={transition} target="_blank" rel="noreferrer">{t('перехід на новий портал','portal transition')} ↗</a></p>
  </section>
}


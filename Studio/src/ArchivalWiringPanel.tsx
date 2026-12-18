import { useState } from 'react'
import { set, useStudio, showWire as focusWire } from './state'
import { routeWires } from './fuseRoutes'
import { archivalWireSegments, archiveCircuitNames, archiveDocument, archivedFuseRatings, periodArchive, archiveIndex } from './archivalWiring'
import type { WireSpec } from './wiringEvidence'
const colors:Record<string,[string,string,string]>={ws:['#fff','білий','white'],sw:['#20242b','чорний','black'],ro:['#dc4444','червоний','red'],br:['#8c593d','коричневий','brown'],gn:['#359e67','зелений','green'],bl:['#3983da','синій','blue'],gr:['#a5adb7','сірий','grey'],li:['#ab7ada','фіолетовий','violet'],ge:['#e8bd39','жовтий','yellow']}
function swatch(color:string){const c=color.split('/').map(k=>colors[k]?.[0]??'#888');return c.length===1?c[0]:'linear-gradient(0deg,'+c.map((v,i)=>v+' '+Math.round(i*100/c.length)+'%, '+v+' '+Math.round((i+1)*100/c.length)+'%').join(',')+')'}
function wireColor(color:string,en:boolean){return color.split('/').map(c=>colors[c]?.[en?2:1]??c).join(' / ')}
export default function ArchivalWiringPanel({en,circuit}:{en:boolean;circuit:string}) {
 const fuseSlot=useStudio(s=>s.fuseSlot)
 const [selected,setSelected]=useState('selected'),[query,setQuery]=useState('')
 const t=(ua:string,eng:string)=>en?eng:ua
 const selection=selected==='selected'?circuit:selected
 const basis=selected==='selected'&&fuseSlot?routeWires(fuseSlot):archivalWireSegments.filter(w=>selection==='all'||w.circuit===selection)
 const rows=basis.filter(w=>[w.id,w.fromPin,w.toPin,w.color,w.source?.page,w.gaugeMm2,wireColor(w.color!,en)].join(' ').toLowerCase().includes(query.toLowerCase()))
 const [expanded,setExpanded]=useState(true)
 const showWire=(w:WireSpec)=><div key={w.id} className="we-row we-transcribed">
   <div className="we-path"><code>{w.fromPin}</code><span className="we-wireline" style={{background:swatch(w.color!)}}/><code>{w.toPin}</code></div>
   <div className="we-meta"><b>{w.gaugeMm2} mm²</b> · {wireColor(w.color!,en)} ({w.color}) {w.fuseAmps!==null?' · '+w.fuseAmps+' A':''}</div>
   <small>{t('Схема','Diagram')} {w.source?.document.split(' · ').at(-1)} · {t('стор.','p.')} {w.source?.page} · {t('доріжка','track')} {w.source?.track} <a href={w.source?.url} target="_blank" rel="noreferrer">↗</a></small>
   <small>{w.source?.applicability}</small>
   <button className="fx-link" onClick={()=>focusWire(w.id)}>3D ↗</button>
 </div>
 return <details className="we-transcript" open={expanded} onToggle={e=>setExpanded(e.currentTarget.open)}>
 <summary>{t('Реальні дані схем 1991–95','1991–95 diagram facts')} ({archivalWireSegments.length})</summary>
 <p>{t('Перенесено фактичні значення з переглянутих схем. Це довідка за варіантом, а не підтверджена комплектація за VIN. Довжина та фізичний маршрут не встановлені.','Facts transcribed from inspected diagrams. Variant reference, not VIN-confirmed fitment. Length and physical routing are not established.')}</p>
 <p><a href={periodArchive} target="_blank" rel="noreferrer">{archiveDocument} ↗</a> · <a href={archiveIndex} target="_blank" rel="noreferrer">{t('Індекс схем','Diagram index')} ↗</a></p>
 <div className="we-filter"><select aria-label={t('Група проводки','Wiring group')} value={selected} onChange={e=>setSelected(e.target.value)}><option value="selected">{fuseSlot?t('Запобіжник S','Fuse S')+fuseSlot:t('Поточна схема','Current circuit')}</option><option value="all">{t('Усі проводи','All conductors')}</option>{Object.entries(archiveCircuitNames).map(([key,name])=><option value={key} key={key}>{name[+en]}</option>)}</select><input aria-label={t('Пошук проводів','Search conductors')} placeholder={t('Контакт, колір, мм²…','Pin, color, mm²…')} value={query} onChange={e=>setQuery(e.target.value)}/></div>
 <small>{rows.length} / {archivalWireSegments.length} {t('сегментів','segments')}</small>
 <div className="we-transcribed-list">{rows.map(showWire)}</div>
 <details><summary>{t('Щиток: номінали, 1991–95','Fuse board ratings, 1991–95')}</summary>
 <p>{t('Зі сторінок 1–2 технічного посібника. Додаткові запобіжники й реле залежать від опцій.','Technical publication pp. 1–2; auxiliary fuses and relays vary by option.')}</p>
 <div className="we-fuse-grid">{archivedFuseRatings.map((a,i)=><button type="button" aria-pressed={fuseSlot===i+1} onClick={()=>set({fuseSlot:i+1,fuseView:true,schema:false,selected:'',isolated:'',hidden:[]})} key={i} style={{borderColor:({10:'#e45151',15:'#498ad8',20:'#d9bb43',30:'#4ca467'} as Record<number,string>)[a]}}>S{i+1}<b>{a} A</b></button>)}</div>
 <p>S39 · 50 A (AAB, 40/3) · S78 · 10 A (AAB, 40/4)</p><p>{t('S6: у схемі 39/14 вказано 20 А, у загальній таблиці 30 А. Не замінювати без перевірки варіанта.','S6: diagram 39/14 shows 20 A; the general list shows 30 A. Verify the variant rather than replacing by assumption.')}</p>
 </details>
 </details>
}

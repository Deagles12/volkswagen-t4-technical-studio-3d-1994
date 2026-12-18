import { fuseRoutes, fuseRoute, routeWires, fuseColors } from './fuseRoutes'
import { manual1992 } from './wiringEvidence'
import { periodArchive } from './archivalWiring'
import { showWire, showBoard } from './state'
const colors:Record<string,string>={ws:'#fff',sw:'#24262c',ro:'#ed4f4f',br:'#b28160',gn:'#36b86c',bl:'#548ee8',gr:'#a0a7b1',li:'#b68bea',ge:'#edc657'}
const wirePaint=(value:string)=>'linear-gradient(90deg,'+value.split('/').flatMap((c,i,a)=>[colors[c]+' '+i*100/a.length+'%',colors[c]+' '+(i+1)*100/a.length+'%']).join(',')+')'
export default function FuseExplorer({en,slot,onSelect,on3D}:{en:boolean;slot:number;onSelect:(slot:number)=>void;on3D:()=>void}){
 const t=(ua:string,english:string)=>en?english:ua
 const f=fuseRoute(slot)??fuseRoutes[0],wires=routeWires(f.slot)
 const button=(v:typeof f)=><button type="button" className={'fx-fuse '+(v.slot===f.slot?'active':'')} key={v.slot} data-fuse={v.slot} aria-pressed={v.slot===f.slot} title={v.name[+en]} onClick={()=>onSelect(v.slot)} style={{'--fuse-color':fuseColors[v.amps]} as React.CSSProperties}><span>S{v.slot}</span><b>{v.amps} A</b><i/></button>
 return <section className="fx-page" aria-label={t('Карта запобіжників','Fuse map')}>
  <div className="fx-kicker">CE2 / T4 · 1991–95</div>
  <h2>{t('Куди веде запобіжник','Where each fuse leads')}</h2>
  <p className="fx-intro">{t('Натисніть на будь-який запобіжник. Його коло виділиться, а нижче з’являться споживачі й доступні контакти та жили зі схем.','Select any fuse to highlight its circuit, see the loads and inspect available diagram pins and conductors.')}</p>
  <div className="fx-board" aria-label={t('Головний блок','Main fuse board')}>{fuseRoutes.slice(0,22).map(button)}</div>
  <div className="fx-aux"><small>{t('Окремі · за оснащенням','Separate · equipment dependent')}</small>{fuseRoutes.slice(22).map(button)}</div>
  <div className="fx-graph" data-selected-fuse={f.slot}>
    <div className="fx-node fx-source"><small>{t('Запобіжник','Fuse')}</small><strong>S{f.slot}</strong><b>{f.amps} A</b></div>
    <div className="fx-edge" aria-hidden="true"><i/><span>{t('Захищає','Protects')}</span><b>›</b></div>
    <div className="fx-node fx-target"><small>{t('Призначення за архівом','Archival assignment')}</small><strong>{f.name[+en]}</strong></div>
  </div>
  <div className="fx-meta"><button type="button" className="fx-link" onClick={on3D}>{t('Показати розташування в 3D','Show location in 3D')} ↗</button><button type="button" className="fx-link" onClick={()=>showBoard(f.slot)}>{t('Блок 3D','3D board')}</button><span>{f.slot<=22?<a href={manual1992} target="_blank" rel="noreferrer">VW 1992 · p. 123 ↗</a>:<a href={periodArchive+'#page='+ (f.slot===39?253:f.slot===42?246:f.slot===43?275:f.slot===52?314:f.slot===92?273:254)} target="_blank" rel="noreferrer">{f.slot===39?'40/3':f.slot===42?'39/15':f.slot===43?'47/1':f.slot===52?'56/1':f.slot===92?'46/2':'40/4'} ↗</a>}</span></div>
  {f.diagramAmps&&<p className="fx-warning">{t('У конкретній схемі 39/14 — 20 A, у загальному переліку — 30 A. Потрібна перевірка комплектації.','The specific 39/14 diagram shows 20 A, the general list 30 A. Verify equipment.')}</p>}
  <h3>{t('Пов’язані сегменти проводки','Related diagram conductors')} <span>{wires.length}</span></h3>
  <p className="fx-caption">{t('Окремі відрізки з архівних схем, а не суцільний перевірений маршрут від запобіжника.','Individual segments from archival diagrams, not a verified continuous path from the fuse.')}</p>
  {wires.length?<div className="fx-wires">{wires.map(w=><div className="fx-wire" key={w.id} data-wire-id={w.id}>
    <code>{w.fromPin}</code><div className="fx-conductor"><span style={{background:wirePaint(w.color!)}}/><small>{w.color} · {w.gaugeMm2} mm²</small></div><code>{w.toPin}</code>
    <a href={w.source?.url} target="_blank" rel="noreferrer">{w.source?.document.split(' · ').at(-1)} / {w.source?.track} ↗</a>
    <button className="fx-link" onClick={()=>showWire(w.id)}>3D ↗</button>
   </div>)}</div>:<div className="fx-empty">{t('Призначення відоме. Контакти та жили для цього запобіжника ще не перенесені зі схем.','Assignment known. The pins and conductors for this fuse have not yet been transcribed.')}</div>}
  <p className="fx-warning">{t('Архівний варіант, не підтверджений за VIN. Розміщення 3D умовне. Не використовуйте номінали для заміни запобіжників без звірки з фактичною комплектацією.','Archival variant, not VIN-verified. 3D routing is illustrative. Do not use ratings for replacement without checking the actual vehicle equipment.')}</p>
 </section>
}



import { archivalWireSegments, archivedFuseRatings } from './archivalWiring.ts'
import { historicalFuses, type Bilingual } from './wiringEvidence.ts'

type FuseRoute={slot:number;amps:number;name:Bilingual;diagramAmps?:number;parts:string[];trace?:string;related:string[]}
const mapping:Record<number,Pick<FuseRoute,'parts'|'related'|'trace'|'diagramAmps'>>={
 1:{parts:['headlightL'],trace:'headlightL',related:['39/8-103-left-low','39/8-104-left-level','39/9-118-left-supply']},
 2:{parts:['headlightR'],related:['39/8-108-right-low','39/8-107-right-level','39/9-121-right-supply']},
 3:{parts:['dashboard','tailL','tailR'],related:['39/12-163-dimmer-in','39/12-164-dimmer-out','39/12-165-plate-feed','39/12-165-plate-link','39/12-165-right-plate','39/12-163-left-plate']},
 4:{parts:['hatch'],related:['39/18-243-rear-feed','39/18-243-rear-feed-link','39/18-243-left-motor','39/18-245-rear-park','39/18-245-park-link','39/18-245-left-park','39/18-247-right-motor','39/18-249-right-park']},
 5:{parts:['wipers'],related:['39/17-225-motor-low','39/17-226-motor-high','39/17-227-park-feed','39/17-229-park-signal','39/17-230-switch-park','39/17-231-switch-feed','39/17-234-switch-high','39/17-235-switch-low','39/17-236-intermittent','39/17-237-washer','39/17-238-washer-control']},
 6:{parts:['dashboard'],diagramAmps:20,related:['39/14-194-blower-feed','39/14-191-high-speed','39/14-193-resistor-load-side','39/14-194-speed3','39/14-195-speed2','39/14-196-speed1']},
 7:{parts:['headlightR','tailR','hood'],related:['39/8-110-right-position','39/8-111-branch','39/11-151-right-tail','39/6-76-engine-light-feed','39/6-76-engine-light']},
 8:{parts:['headlightL','tailL'],related:['39/8-101-left-position','39/11-149-left-tail','39/11-149-left-tail-cross']},
 9:{parts:['glass','hatch','mirrorL','mirrorR'],related:['39/16-215-demister-feed','39/16-216-demister-output','39/16-218-rear-demister','39/16-218-right-glass','39/16-219-left-glass','46/2-21-rear-heater-switch-out','46/2-22-rear-heater-load','46/2-24-rear-heater-feed']},
 10:{parts:['tailL','headlightL','headlightR'],related:['39/13-174-fog-feed','39/13-176-fog-output','39/13-177-fog-lamp']},
 11:{parts:['headlightL','dashboard'],related:['39/8-102-left-high']},
 12:{parts:['headlightR'],related:['39/8-109-right-high']},
 13:{parts:['steeringWheel','radiator'],related:['39/16-221-horn-return','39/16-222-horn-button','39/16-223-horn-feed']},
 14:{parts:['tailL','tailR','mirrorL','mirrorR','gearbox'],related:['39/13-178-reverse-right','39/13-180-reverse-left','39/13-181-reverse-switch-out','39/13-182-reverse-switch-in','46/1-1-mirror-feed','46/1-3-reverse-feed','47/2-25-switch-feed','47/2-28-reverse-switch-feed','47/2-24-ignition-link','47/2-15-left-illumination','47/2-21-right-illumination','47/2-25-right-door-illumination']},
 15:{parts:['engine'],related:['40/3-29-fuel-cutoff','39/3-29-fuel-cutoff']},
 16:{parts:['dashboard'],related:['39/6-75-glovebox','40/3-30-cluster','40/3-34-glow-indicator','40/4-48-gauge','40/4-56-cluster']},
 17:{parts:['headlightL','headlightR','tailL','tailR'],related:['39/10-127-ignition','39/10-128-relay','39/10-129-flasher','39/10-137-right-indicator-branch','39/10-138-right','39/10-139-left-indicator-branch','39/10-140-left','39/11-141-front-left-indicator','39/11-148-rear-left-indicator','39/11-148-left-cross','39/11-152-rear-right-indicator','39/11-153-front-right-indicator']},
 18:{parts:['tank','engine'],related:[]},
 19:{parts:['radiator'],related:[]},
 20:{parts:['tailL','tailR'],related:['39/11-144-brake-switch-feed','39/11-146-brake-switch-output','39/11-150-right-brake','39/11-150-left-brake']},
 21:{parts:['radio','dashboard'],trace:'radio',related:['39/6-79-supply','39/7-86-feed','39/7-86-front-feed','39/7-86–92-center-feed','39/7-96-rear-feed','41/1-8-supply','41/1-8-supply-link','41/1-8-distribution','41/1-8-front-lamp','41/1-14-radio','41/2-18-center-feed','41/2-23-rear-feed']},
 22:{parts:['dashboard'],related:['39/6-83-socket-feed']},
}
export const fuseRoutes:FuseRoute[]=[
 ...historicalFuses.map(f=>({...f,amps:archivedFuseRatings[f.slot-1],...mapping[f.slot]})),
 {slot:39,amps:50,name:['Свічки розжарювання 1X / AAB','1X / AAB glow plugs'],parts:['engine','head'],related:['40/3-40-glow-fuse-in','40/3-40-glow-fuse-out','39/3-40-glow-fuse-in','39/3-40-glow-fuse-out']},
 {slot:42,amps:50,name:['Два запобіжники вентиляторів (варіанти 2 × 350 / 450 Вт)','Two fan fuses (2 × 350 / 450 W variants)'],parts:['radiator','relay'],related:archivalWireSegments.filter(w=>w.id.startsWith('39/15-')||w.id.startsWith('42/1-')).map(w=>w.id)},
 {slot:43,amps:20,name:['Електросклопідіймачі (опція)','Power windows (option)'],parts:['doorL','doorR','dashboard'],related:archivalWireSegments.filter(w=>w.id.startsWith('47/1-')&&(w.id.includes('fuse-')||w.id.includes('motor')||w.id.includes('return'))).map(w=>w.id)},
 {slot:52,amps:15,name:['Центральний замок (опція)','Central locking (option)'],parts:['doorL','doorR','slider','hatch'],related:archivalWireSegments.filter(w=>w.id.startsWith('56/1-')||w.id.startsWith('56/2-')).map(w=>w.id)},
 {slot:78,amps:10,name:['Додаткова помпа охолодження AAB','AAB coolant circulation pump'],parts:['pump','coolant'],related:['40/4-52-pump-fuse-in','40/4-52-pump-fuse-out','40/4-52-pump-relay-out','40/4-49-pump-supply']},
 {slot:92,amps:15,name:['Обігрів дзеркал (опція)','Mirror heaters (option)'],parts:['mirrorL','mirrorR','relay'],related:archivalWireSegments.filter(w=>w.id.startsWith('46/2-')&&(w.id.includes('mirror-')||w.id.includes('common-ground'))).map(w=>w.id)},
]
export const fuseRoute=(slot:number)=>fuseRoutes.find(f=>f.slot===slot)
export function routeWires(slot:number){
 const ids=fuseRoute(slot)?.related??[]
 return ids.map(id=>archivalWireSegments.find(w=>w.id===id)).filter(w=>w!==undefined)
}
export const fuseColors:Record<number,string>={10:'#e45e5e',15:'#418bdf',20:'#edc657',30:'#40b77c',50:'#da7b46'}

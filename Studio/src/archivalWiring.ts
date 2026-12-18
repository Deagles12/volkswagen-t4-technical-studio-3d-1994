import type { Bilingual, WireSpec } from './wiringEvidence'

// Inspected visually in L'Expert Automobile, Equipement électrique 1991–1995.
// Source is a period repair-publication mirror, not a direct VIN-matched erWin export.
export const periodArchive = 'https://www.type17.net/type17_infos/doc/t4/91-95.pdf'
export const archiveIndex = 'https://www.fichier-pdf.fr/2018/01/28/index-schemas-electriques-vw-t4-1991-1995/'
export const archiveDocument = "L’Expert Automobile · T4 electrical 1991–1995"
const earlyAab = 'AAB 2.4D, Aug 1991–Jan 1994; engine unconfirmed'
const earlyShared = 'Early diesel diagrams 39/x; referenced for AAB; verify body and equipment'
type Row=[string,string,string,string,number,string,number?]
const group=(circuit:string,label:Bilingual,page:number,section:string,scope:string,rows:Row[]):WireSpec[]=>rows.map(([track,fromPin,toPin,color,gaugeMm2,suffix,fuseAmps])=>({
 id:section+'-'+track+'-'+suffix,circuit,label,fromPin,toPin,color,gaugeMm2,lengthMm:null,fuseAmps:fuseAmps??null,
 source:{url:periodArchive+'#page='+page,document:archiveDocument+' · '+section,page:String(page),track,applicability:scope}
}))
export const archivalWireSegments:WireSpec[]=[
 ...group('radio',['Магнітола','Radio'],237,'39/6',earlyShared,[
 ['79','Q/5','R T8/7','ro',1,'supply',15],['80','track 166','R T8/6','gr/bl',.5,'illumination'],
 ['78','R T8/2 (GALA only)','ground 162','br',.5,'gala-ground'],['79','R T8/8','ground 45','br',1.5,'ground'],['80','R T8/1 (GALA only)','T1g','bl/ws',.5,'gala']
 ]),
 ...group('accessories',['Розетка, освітлення, датчики','Socket, lamps, switches'],237,'39/6',earlyShared,[
 ['71','L/6','F9','gr/gn',.5,'handbrake'],['72','L/1','F9','br',.5,'handbrake-ground'],['73','C/1','F34/1','gr/gn',.5,'fluid'],['74','C/3','F34/2','br/sw',.5,'fluid-ground'],
 ['75','Q/4','W6','sw',.5,'glovebox',15],['75','W6','ground 162','br',.5,'glovebox-ground'],
 ['76','track 111','T2o/1','gr/ro',.5,'engine-light-feed'],['76','T2o/1','W27','gr',.5,'engine-light'],
 
 ['82','track 167','U1/3 (L28)','gr/bl',.5,'socket-light'],['83','Q/3','U1/2','ro/gr',1.5,'socket-feed',10],['83','U1/1','ground 162','br',1.5,'socket-ground'],['84','Q/1','ground 162','br',2.5,'panel-ground']
 ]),
 ...group('headlightL',['Фари та габарити','Headlights and position lamps'],239,'39/8',earlyShared,[
 ['99','A1/3','ground 119','br',2.5,'left-common-ground'],['100','U2/7','track 68','bl/ws',.35,'indicator'],
 ['101','A1/4','M1/58','gr/sw',.5,'left-position',10],['101','M1/31','ground 119','br',.5,'left-position-ground'],
 ['102','A1/6','L1/56a','ws/sw',1.5,'left-high',10],['103','A1/1','L1/56b','ge/sw',1.5,'left-low',10],['102','L1/31','ground 119','br',1.5,'left-ground'],['104','A1/1','track 118','ge/sw',.5,'left-level',10],
 ['107','A2/3','track 121','ge',.5,'right-level',10],['108','A2/3','L2/56b','ge',1.5,'right-low',10],['109','A2/7','L2/56a','ws',1.5,'right-high',10],['109','L2/31','ground 120','br',1.5,'right-ground'],
 ['110','A2/2','M3/58','gr/ro',.5,'right-position',10],['110','M3/31','ground 120','br',.5,'right-position-ground'],['111','A2/2','track 76','gr/ro',.5,'branch'],['112','A2/5','ground 120','br',2.5,'right-common-ground']
 ]),
 ...group('indicators',['Повороти й аварійка','Indicators & hazards'],241,'39/10',earlyShared,[
 ['127','H1/5','E3 T4b/4 (15)','sw/bl',1.5,'ignition',10],['128','J/8','E3 T5b/1 (49)','ws/ge',1.5,'relay'],['129','H2/8','E3 T7a/2 (49a)','sw/ws/gn',1,'flasher'],
 ['133','H1/10','track 20','gr',1,'parking'],['134','H2/5','E19 T7a/5 (P)','gr',1,'parking-feed'],['135','H2/2','E19 T7a/6 (PR)','gr/ro',.5,'parking-right'],
 ['136','H2/3','E19 T7a/4 (PL)','gr/sw',.5,'parking-left'],['137','H2/4','track 63','sw/gn',.5,'right-indicator-branch'],['138','H2/4','E2 T7a/7 (R)','sw/gn',1,'right'],
 ['139','H2/6','track 62','sw/ws',.5,'left-indicator-branch'],['140','H2/6','E2 T7a/3 (L)','sw/ws',1,'left']
 ]),
 ...group('rearLights',['Задні ліхтарі та стопи','Rear lamps & brake lights'],242,'39/11',earlyShared+'; non-pickup routing',[
 ['141','A1/2','M5/BLL','sw/ws',1,'front-left-indicator'],['141','M5/31','ground 119','br',1,'front-left-ground'],
 ['144','E/4','F/2','ro/ge',1,'brake-switch-feed',10],['146','F/1','E/3','sw/ro',1,'brake-switch-output',10],
 ['148','K/1','T7/4 (BLL)','sw/ws',1,'rear-left-indicator'],['148','T5/4','T7b/2 (M6)','sw/ws',1,'left-cross'],
 ['149','K/3','T7/3 (58L)','gr/sw',.5,'left-tail',10],['149','T5/3','T7b/6 (M4)','gr/sw',.5,'left-tail-cross',10],
 ['150','K/4','T7/5 (M10)','sw/ro',1,'right-brake',10],['150','T5/5','T7b/5 (M9)','sw/ro',1,'left-brake',10],
 ['151','K/2','T7/6 (M2)','gr/ro',.5,'right-tail',10],['152','K/7','T7/7 (M8)','sw/gn',1,'rear-right-indicator'],['153','A2/4','M7/BLR','sw/gn',1,'front-right-indicator'],
 ['153','M7/31','ground 120','br',1,'front-right-ground'],['142','T7b/1','ground 59','br',1.5,'rear-left-ground'],['152','T5/1','ground 60','br/ws',1.5,'rear-right-ground']
 ]),
 ...group('rearLights',['Задній туманний і задній хід','Rear fog & reverse'],244,'39/13',earlyShared+'; non-pickup routing',[
 ['169','P/8','E23/31','br/ws',.5,'fog-ground'],['170','track 168','E23/58b','gr/bl',.5,'fog-illumination'],['174','P/4','E23/83','gr/ge',1.5,'fog-feed',15],['176','P/6','E23/83b','gr/ws',1,'fog-output',15],
 ['177','K/10','L20/1 via T1n','gr/ws',1,'fog-lamp',15],['177','L20/2','ground 59','br',1,'fog-lamp-ground'],
 ['178','K/8','T7/2 (M17)','sw/bl',1,'reverse-right',10],['180','T5/2','T7b/7 (M16)','sw/bl',1,'reverse-left',10],
 ['181','F/7','F4/1','sw/bl',1,'reverse-switch-out',10],['182','F/6','F4/2','sw/ro',1,'reverse-switch-in',10]
 ]),
 ...group('starter',['АКБ і стартер','Battery and starter'],251,'40/1',earlyAab,[
 ['8–11','A/+','B/30','sw',25,'main-positive'],['12','F/1','B/50','ro/sw',4,'solenoid'],['8','A/-','ground 1','br',25,'battery-body'],['8–10','ground 1','ground 2','br',25,'body-gearbox'],
 ['5','Z2','ground 125','br',4,'central-ground'],['6','A/-','ground 125','br',4,'body-branch'],['7','A/-','V35 (fan option)','br',4,'fan-ground'],['10','A/-','J286 (fan option)','br',6,'fan-relay-ground'],
 ['7','A/+','Y/1','ro',4,'panel-feed-1'],['8','A/+','Y/3','ro',4,'panel-feed-2'],['6','A/+','S42 (fan option)','ro',6,'fan-feed-1'],['9','A/+','S42 (fan option)','ro',6,'fan-feed-2']
 ]),
 ...group('alternator',['Генератор','Alternator'],251,'40/1',earlyAab,[
 ['1','F/9','C/W via T2b/2','ro/sw',.5,'tach'],['2','track 55','C/D+ via T2b/1','bl',.5,'excitation'],['3–11','C/B+','B/30','ro',10,'charging']
 ]),
 ...group('starter',['Замок запалювання','Ignition switch'],252,'40/2',earlyAab,[
 ['15','H1/3','D/X','sw/ge',2.5,'load'],['16','H1/1','D/50','ro/ws',4,'start'],['17','H1/2','D/30','ro',4,'battery'],['18','R/10','L9','sw/ge',2.5,'light-switch'],['22','H2/5','D/P','gr',1,'parking'],['23','H1/4','D/15','sw',1.5,'ignition'],['24','H1/10','E2/P','gr',1,'parking-switch']
 ]),
 ...group('radio',['Керування від ключа','Radio key contact'],252,'40/2',earlyAab,[
 ['21','D/SU','R T8/4 via T1a','br/ro',.5,'radio-key']
 ]),
 ...group('engine',['Розжарювання та паливо','Glow plugs and fuel shutoff'],253,'40/3',earlyAab,[
 ['29','G2/4','N109','sw',1,'fuel-cutoff',10],['30','U1/12','G1 T28/21','bl',.35,'cluster'],['31','M/1','G/2','br',.5,'fuel-ground'],['32','M/3','G/1','li/sw',.35,'fuel-signal'],
 ['34','U1/8','K29 T28/20','gn/ws',.35,'glow-indicator'],['35','G1/3','G27/1','bl/ws',.5,'temperature'],['35','G27/2','ground 85','br',.5,'sensor-ground'],['33','ground 85','ground 16','br/ws',1,'engine-ground'],
 ['37–38','30','30B','ro',6,'relay-feed'],['40','Z1','S39 input','ro/ws',6,'glow-fuse-in',50],['40','S39 output','Q6 bus','ro/ws',6,'glow-fuse-out',50]
 ]),
 ...group('cooling',['Помпа охолодження та датчики','Coolant pump & sensors'],254,'40/4',earlyAab,[
 ['45','V51/2','ground 85','br',1,'pump-ground'],['47','ground 85','ground 18','br',1,'engine-ground'],['48','U2/9','G3 T28/23','ge/ro',.35,'gauge'],
 ['50','panel G2/3','sensor G2/2','ge/ro',.5,'sensor'],['50','sensor G2/3','ground 85','br',.5,'sensor-ground'],['52','Y/1','S78 input','ro',1,'pump-fuse-in',10],['52','S78 output','J235/2','ro',1,'pump-fuse-out',10],
 ['52','J235/5','F95/1','ro',1,'pump-relay-out',10],['49','F95/4','V51/1','ro/bl',1,'pump-supply',10],['54','F/3','J235/4','bl',.5,'relay-signal'],['54','J235/6','ground 85','br',.5,'relay-ground'],['55','J235/4','track 2','bl',.5,'alternator-signal'],['56','U2/12','J285 T28/16','bl',.35,'cluster']
 ]),

 ...group('interior',['Плафони та кінцевики','Interior lights & door switches'],238,'39/7',earlyShared+'; verify door layout',[
 ['86','L/5','R6 via T1e','ro',1,'feed',15],['86','R6','W/30','ro',.5,'front-feed',15],['86–92','R6','W7/30','ro',.5,'center-feed',15],['96','R7','W1/30','ro',.5,'rear-feed',15],
 ['86','W/31','ground 128','br',.5,'front-ground'],['87','W/TK','T1f','br/ws',.5,'front-switch'],['87','T1f','F2','sw/br',.5,'front-left-door'],['90','R4','T1h','sw/br',1,'front-right-branch'],['90','T1h','F3','sw/br',.5,'front-right-door'],
 ['92','W7/31','ground 163','br',.5,'center-ground'],['93','W7/TK','T1i','br/ws',1,'center-switch'],['93','T1i','F7','sw/br',.5,'sliding-door'],
 ['96','W1/TK','T1k','br/ws',1,'rear-switch'],['96','T1k','F160','sw/br',.5,'rear-door'],['97','W1/31','ground 163','br',.5,'rear-ground'],['88–89','ground 128','ground 163','br',.5,'ground-bridge-1'],['94–95','ground 128','ground 163','br',1,'ground-bridge-2']
 ]),
 ...group('headlightL',['Коректор та перемикач фар','Headlight levelling and dip switch'],240,'39/9',earlyShared+'; if fitted',[
 ['114','track 175','L54/7 (58b)','gr/bl',.5,'illumination'],['114','L54/6 (31)','ground 30','br',.5,'illumination-ground'],['116','D/2','E102/4 (56b)','ge',.5,'leveller-supply'],
 ['116','E102/3 (31)','V48/3 via T2q/2','br/bl',.5,'level-left-return'],['115–120','T2q/2','V49/3','br/bl',.5,'level-right-return'],
 ['117','E102/5 (G)','V48/2 via T2q/1','ro/bl',.5,'level-left-control'],['117–120','T2q/1','V49/2','ro/bl',.5,'level-right-control'],['118','track 104','V48/1','ge/sw',.5,'left-supply',10],['121','track 107','V49/1','ge',.5,'right-supply',10],
 ['123','J/3','E4 T5b/2 (56b)','ge',1.5,'dip'],['124','J/1','E4 T5b/4 (56a)','ws',1.5,'main'],['125','J/4','E4 T5b/5 (30)','ro/ge',1.5,'flash'],['126','J/2','E4 T5b/3 (56)','ws/sw',1.5,'switch-input']
 ]),
 ...group('heating',['Вентилятор салону','Cabin blower'],245,'39/14',earlyShared+'; S6 explicitly 20 A on this specific diagram, general list differs',[
 ['190','track 168','L16 T2/1','gr/bl',.5,'lamp'],['190','L16 T2/2','ground 162','br',.5,'lamp-ground'],['194','Q/2','E9/+','sw/ro',2.5,'blower-feed',20],
 ['191','E9 T4/4','V2/2','ro',2.5,'high-speed',20],['193','V2/2','N23 T4a/4','ro',2.5,'resistor-load-side'],['194','E9 T4/3','N23 T4a/3','ge',1.5,'speed3'],['195','E9 T4/2','N23 T4a/2','ge/sw',1.5,'speed2'],['196','E9 T4/1','N23 T4a/1','ws',1.5,'speed1'],['191','V2/1','ground 45','br',2.5,'motor-ground']
 ]),
 ...group('wipers',['Склоочисники передні','Front wipers'],248,'39/17',earlyShared,[
 ['225','S/2','V/4 (53)','gn/sw',1,'motor-low'],['226','S/5','V/2 (53b)','gn/ge',1,'motor-high'],['227','S/1','V/1 (53a)','sw/gr',1,'park-feed',15],['228','S/3','track 225','br',1,'ground'],['229','S/4','V/3 (53e)','gn',1,'park-signal'],
 ['225','V/5 (31)','track 228','br',1,'motor-ground'],['228','C51','track 251','sw/gr',1,'heated-nozzle-branch',15],['230','J/9','E22 T5c/4 (53e)','gn/sw',1,'switch-park'],['231','J/7','E22 T5c/2 (53a)','sw/gr',1,'switch-feed',15],['232','H1/6','H T4b/3 (31)','br',1.5,'switch-ground'],
 ['233','track 222','H T7a/1 (71)','br/bl',1,'horn'],['234','J/10','E22 T5c/1 (53b)','gn/ge',1,'switch-high'],['235','J/5','E22 T5c/3 (53)','gn',1,'switch-low'],['236','J/6','E22 T5c/5 (J)','br/sw',.5,'intermittent'],['237','H1/9','E22 T4b/1 (H)','gn/ws',1,'washer'],['238','H1/8','E22 T4b/2 (T)','gn/ro',1,'washer-control']
 ]),
 ...group('wipers',['Задні склоочисники','Rear wipers'],249,'39/18',earlyShared+'; twin rear doors only',[
 ['239','C/2','V59/1','gn/ro',1,'washer'],['241','C/7','V59/2','br/ge',1,'washer-return'],['243','K/9','T2k/2','gn/sw',1.5,'rear-feed',15],['243','T2k/2','T2m/2','gn/sw',1,'rear-feed-link',15],['243','T2m/2','V92/53','gn/sw',1.5,'left-motor',15],
 ['245','K/6','T2k/1','sw/gr',1.5,'rear-park',15],['245','T2k/1','T2m/1','sw/gr',1,'park-link',15],['245','T2m/1','V92/53a','sw/gr',1.5,'left-park',15],['247','Q35','V93/53','gn/sw',1,'right-motor',15],['249','Q36','V93/53a','sw/gr',1,'right-park',15],
 ['243','V92/31','ground 168','br',1,'left-earth'],['244–246','ground 168','ground 59','br',1.5,'left-body'],['247','V93/31','ground 169','br',1,'right-earth'],['248–249','ground 169','ground 60','br',1.5,'right-body'],
 ['250','C/4','Z21/2 via T2l/2','br',1,'heated-nozzle-ground'],['251','track 228','Z21/1 via T2l/1','sw/gr',1,'heated-nozzle-feed'],['251–252','Z21/1','Z20/1','sw/gr',1,'heated-nozzle-link'],['252','Z20/2','Z21/2','br',1,'heated-nozzle-return']
 ]),
 ...group('heating',['Обігрів заднього скла / сигнал','Rear demister & horn'],247,'39/16',earlyShared+'; twin rear doors',[
 ['212','track 161','E15/58b','gr/bl',.5,'illumination'],['213','P/5','E15/31','br',.5,'ground'],['215','P/2','E15/+','sw/ge',2.5,'demister-feed',20],['216','E15/86','P/3','ws/gn',2.5,'demister-output',20],['218','K/12','T1u','sw',2.5,'rear-demister',20],['218','T1u','Z27/+','sw',1.5,'right-glass',20],['219','T1u','Z26/+ via T1v','sw',1.5,'left-glass',20],['218','Z27/-','ground 169','sw',1.5,'right-return'],['219','Z26/-','ground 168','sw',1.5,'left-return'],['221','A1/8','H1/2 via T2h/2','br/sw',1.5,'horn-return'],['222','H2/1','track 233','br/bl',1,'horn-button'],['223','A1/7','H1/1 via T2h/1','sw/ge',1.5,'horn-feed',10]
 ]),
 ...group('central',['Основне живлення TV2','Terminal 30 distribution TV2'],2,'TV2','1991–1995; optional branches vary',[
 ['TV2','terminal 30','terminal 30B','ro',6,'distribution']
 ])
]
export const archivedFuseRatings=[10,10,10,15,15,30,10,10,20,15,10,10,10,10,10,15,10,20,30,10,15,10] as const
export const archiveCircuitNames:Record<string,Bilingual>={
 radio:['Магнітола','Radio'],headlightL:['Передні фари','Headlights'],starter:['АКБ, стартер, замок','Battery, starter, ignition'],alternator:['Генератор','Alternator'],accessories:['Розетки, лампи та датчики','Sockets, lamps & switches'],indicators:['Повороти та аварійка','Indicators'],rearLights:['Заднє освітлення','Rear lights'],engine:['Розжарювання / паливо','Glow & fuel'],cooling:['Охолодження','Cooling'],central:['Розподіл живлення','Power distribution'],interior:['Освітлення салону','Interior lighting'],heating:['Опалення, обігрів','Heating & demister'],wipers:['Склоочисники','Wipers']
}

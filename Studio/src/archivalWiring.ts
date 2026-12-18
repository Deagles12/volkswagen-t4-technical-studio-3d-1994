import type { Bilingual, WireSpec } from './wiringEvidence'

// Inspected visually in L'Expert Automobile, Equipement électrique 1991–1995.
// Source is a period repair-publication mirror, not a direct VIN-matched erWin export.
export const periodArchive = 'https://www.type17.net/type17_infos/doc/t4/91-95.pdf'
export const archiveIndex = 'https://www.fichier-pdf.fr/2018/01/28/index-schemas-electriques-vw-t4-1991-1995/'
export const archiveDocument = "L’Expert Automobile · T4 electrical 1991–1995"
const earlyAab = 'AAB 2.4D, Aug 1991–Jan 1994; engine unconfirmed'
const earlyShared = '1X diagram 39/x from Aug 1991 (p. 231); shared circuits may apply to AAB; verify date, body and equipment'
type Row=[string,string,string,string,number,string,number?]
const group=(circuit:string,label:Bilingual,page:number,section:string,scope:string,rows:Row[]):WireSpec[]=>rows.map(([track,fromPin,toPin,color,gaugeMm2,suffix,fuseAmps])=>({
 id:section+'-'+track+'-'+suffix,circuit,label,fromPin,toPin,color,gaugeMm2,lengthMm:null,fuseAmps:fuseAmps??null,
 source:{url:periodArchive+'#page='+page,document:archiveDocument+' · '+section,page:String(page),track,applicability:scope}
}))
export const archivalWireSegments:WireSpec[]=[
 ...group('doors',['Центральний замок (передні та зсувні двері)','Central locking (front and sliding doors)'],314,'56/1','From Aug 1991; right sliding door and tailgate or twin rear doors; S52 holder 24',[
 ['2','30','TV2','ro',6,'distribution'],['3','30B','TV2','ro',6,'distribution-alt'],['2','TV2','S52 input','ro',1.5,'fuse-in',15],
 ['2','S52 output','T4a/2','ro',1,'driver-feed',15],['2','T4a/2','V56/30 via T4c/3','ro',1,'driver-motor-feed',15],
 ['7','S52 output','T4b/2','ro',1,'passenger-feed',15],['7','T4b/2','V57/30 via T4d/3','ro',1,'passenger-motor-feed',15],
 ['3','splice S10','V56/E via T4a/3','ge',1,'driver-close-control'],['3','T4a/3','T4c/2','ge',1,'driver-door-close'],
 ['8','splice S10','T4b/3','ge',1,'passenger-close-control'],['8','T4b/3','V57/E via T4d/2','ge',1,'passenger-door-close'],
 ['14','splice S10','T3b/2','ge',1,'sliding-close-link'],['14','T3b/2','splice S11','ge',1,'rear-close-branch'],['13','splice S11','F7/2','ge',1,'sliding-contact-close'],
 ['1','V56/31','ground 30 via T4c/4','br',1,'driver-ground'],['2','V56/A','splice S7 via T4c/1','ws',1,'driver-open-control'],
 ['6','V57/31','ground 30 via T4d/4','br',1,'passenger-ground'],['7','V57/A','splice S7 via T4d/1','ws',1,'passenger-open-control'],
 ['11','V58/31','F7/1 via T3h/3','br',1,'sliding-ground'],['12','V58/A','F7/3 via T3h/1','ws',1,'sliding-open'],['13','V58/E','F7/2 via T3h/2','ge',1,'sliding-close'],
 ['11','F7/3','ground 103 via T3b/3','br',1,'sliding-body-ground'],['12','F7/1','splice S8 via T3b/1','ws',1,'sliding-open-link']
 ]),
 ...group('doors',['Центральний замок задніх дверей','Rear door central locking'],315,'56/2','From Aug 1991; tailgate V53, twin rear door V96 is alternative',[
 ['20','splice S11','V53/E via T2a/2','ge',1,'tailgate-close'],['20','T2a/2','T3e/2','ge',1,'tailgate-door-close'],
 ['19','V53/A','splice S8 via T3e/1','ws',1,'tailgate-open'],['19','T3e/1','T2a/1','ws',1,'tailgate-open-link'],
 ['18','V53/31','ground 98 via T3e/3','br',1,'tailgate-ground'],['16','ground 98','ground 60','br',2.5,'tailgate-body-ground'],
 ['25','splice S11','V96/E via T2b/2','ge',1,'twin-door-close'],['25','T2b/2','T3f/2','ge',1,'twin-door-close-link'],
 ['24','V96/A','splice S8 via T3f/1','ws',1,'twin-door-open'],['24','T3f/1','T2b/1','ws',1,'twin-door-open-link'],
 ['23','V96/31','ground 169 via T3f/3','br',1,'twin-door-ground'],['25','ground 169','ground 60','br',1.5,'twin-door-body-ground']
 ]),
 ...group('heating',['Рециркуляція повітря','Air recirculation control'],308,'53/1','From Sep 1990; optional recirculation',[
 ['4','K/6','V12','sw/gr',1.5,'rear-wiper-feed',15],['7','D/3','E159 T4/2','sw/ge',1,'recirculation-feed',15],['8','D/3','T1','sw/ge',.5,'branch',15],
 ['7','E159 T4/4','N63/2','sw/gn',1,'valve-control'],['9','N63/1','L86 T2/2','br',1,'valve-return'],
 ['10','TV8','L86 T2/1','gr/bl',.5,'illumination'],['10','L86 T2/2','ground 30','br',.5,'illumination-ground']
 ]),
 ...group('cooling',['Вентилятори 2 × 450 Вт','Cooling fans 2 × 450 W'],259,'42/1','From Oct 1991; two 450 W fans only, separate S42 fuses',[
 ['1','A/+','S42 left input','ro',6,'left-feed',50],['1','S42 left output','V7/+','ro',6,'left-fan',50],['6','A/+','S42 right input','ro',6,'right-feed',50],['6','S42 right output','J286 T3e/30','ro',6,'relay-feed',50],
 ['2','S42 right output','F18/3','ro',2.5,'thermoswitch-feed',50],['2','F18/1','J286 T3f/T1','ro/ws',2.5,'stage2'],['3','F18/2','J286 T3e/T1','sw/ro',2.5,'stage1'],
 ['9','J286 T3f/A1','V35/+','ro/ws',6,'right-fan'],['12','V7/-','J286 T3e/D2','ro',6,'left-fan-return'],['9','V35/-','A/-','br',6,'right-fan-return'],['12','A/-','J286 T3f/31','br',6,'relay-ground']
 ]),
 ...group('windows',['Електродзеркала','Power mirrors'],272,'46/1','Optional electric adjustment and heating; combined/rear-window heater variants differ',[
 ['1','D/11','E43/5 via T6a/4','sw/ge',.5,'mirror-feed',10],['3','F/6','F4','sw/ro',1,'reverse-feed',10],
 ['1','E48/3','T6a/3','bl/ro',.5,'passenger-switch'],['1','T6a/3','T6b/3','bl',.5,'passenger-cross'],['1','T6b/3','T3q/1','bl/ws',.5,'passenger-door'],['1','T3q/1','V25/+','bl',.5,'passenger-motor'],
 ['3','E43/4','V17/+ via T3m/1','bl',.5,'driver-motor'],['1','V25/-','T3q/2','sw',.5,'passenger-return'],['1','T3q/2','T6b/2','sw/ws',.5,'passenger-return-link'],
 ['3','V17/-','T3m/2','sw',.5,'driver-return'],['3','T3m/2','T6a/2','sw',1,'driver-door-return'],['1–3','T6b/2','T6a/2','sw',.5,'cross-return'],['5','E43/2','T6a/2','sw',.5,'switch-return'],
 ['7–9','E43/6','T6a/5','ws',.5,'selector'],['9','T6a/5','T2n/1','ws',1,'driver-selector-link'],['9','T2n/1','N35','ws',.5,'driver-selector'],
 ['12','T6b/5','T2p/1','ws',.5,'passenger-selector-link'],['12','T2p/1','N42','ws',.5,'passenger-selector'],
 ['9','track 15','T6a/6','ws/gn',1.5,'heat-combined'],['10','track 20','T6a/6','ws/gn',1.5,'heat-only'],
 ['9','T6a/6','T2n/2','ws/gn',1,'driver-heat-link'],['9','T2n/2','Z4','ws/gn',.5,'driver-heat'],
 ['14','Z1','T6b/6','ws/gn',1,'passenger-heat-link'],['14','T6b/6','T2p/2','ws/gn',.5,'passenger-heat-door'],['14','T2p/2','Z5','ws/gn',.5,'passenger-heat'],
 ['9','N35/Z4','T3m/3','br',.5,'driver-ground'],['9','T3m/3','T6a/1','br',1,'driver-ground-link'],['6','E43/1','T6a/1','br',.5,'switch-ground'],
 ['12','N42/Z5','T3q/3','br',.5,'passenger-ground'],['12','T3q/3','T6b/1','br',1,'passenger-ground-link'],['10','T6a/1','track 16','br',1,'driver-combined-ground'],['13','T6b/1','track 17','br',1,'passenger-combined-ground']
 ]),
 ...group('heating',['Обігрів скла та дзеркал','Rear glass and mirror heating'],273,'46/2','Optional powered mirrors; dashed routes only with combined rear-window and mirror heating',[
 ['15','30B','TV2','ro',6,'distribution-30b'],['16','30','TV2','ro',6,'distribution-30'],['15','TV2','S92 input','ro',1.5,'mirror-fuse-in',15],['15','S92 output','J99/2','ro',1.5,'mirror-fuse-out',15],
 ['18','P/3','T1','ws/gn',1,'mirror-control-feed'],['18','T1','J99/4','gn/ws',.5,'mirror-relay-control'],['15','J99/8','track 9','ws/gn',1.5,'mirror-relay-output'],['18','J99/6','ground 107','br',.5,'mirror-relay-ground'],
 ['16','ground 107','track 16','br',1,'driver-ground'],['17','ground 107','track 17','br',1,'passenger-ground'],['18','ground 107','ground 30','br',1.5,'common-ground'],
 ['20','T1','track 10','ws/gn',1.5,'mirror-only'],['21','P/3','E15/4 (86)','ws/gn',2.5,'rear-heater-switch-out',20],
 ['22','K/12','Z1','sw',2.5,'rear-heater-load',20],['24','P/2','E15/3 (+)','sw/ge',2.5,'rear-heater-feed',20],
 ['26','P/7','E15/2 (58b)','gr/bl',.5,'switch-light'],['27','R/4','E20/58b','gr/bl',.5,'light-dimmer'],['28','P/5','E15/1 (31)','br',.5,'switch-ground']
 ]),
 ...group('windows',['Електросклопідіймачі','Power windows'],275,'47/1','From Sep 1991; optional front power windows; S43 at holder 24 per diagram',[
 ['3','30','TV2','ro',6,'main-supply'],['4','30B','TV2','ro',6,'alternate-supply'],['3','TV2','S43 input','ro',4,'fuse-in',20],['3','S43 output','J139 T8b/7','ro',4,'fuse-out',20],
 ['1','J139 T8a/5','F2','br/ws',.5,'door-switch'],['4','J139 T8b/4','T2b/2','sw/ro',2.5,'left-motor-feed'],['4','T2b/2','V14/2','sw/ro',2.5,'left-motor'],
 ['6','J139 T8b/8','T2d/2','sw/ge',2.5,'right-motor-feed'],['6','T2d/2','V15/2','sw/ro',2.5,'right-motor'],
 ['4','V14/1','T2b/1','br/ro',2.5,'left-return'],['6','V15/1','T2d/1','br/ro',2.5,'right-return'],
 ['8','T2d/1','J139 T8b/5','br/ro',2.5,'right-return-link'],['9','T2b/1','J139 T8b/5','br/ro',2.5,'left-return-link'],
 ['5','J139 T8c/4','T6a/6','gn/ws',.5,'right-switch-control'],['7','track 24','J139 T8b/6','sw',.5,'ignition-signal'],
 ['10','J139 T8a/4','T6/3','gn',.5,'left-switch-control'],['12','J139 T8a/1','T6/6','gn/ge',.5,'right-switch-control-2'],
 ['10','J139 T8a/7','T6a/5','gr/ro',1,'right-switch-path'],['11','J139 T8a/7','T6/5','gr/ro',.5,'left-switch-path'],
 ['12','J139 T8a/6','T6a/2','gr/sw',1,'right-switch-path-2'],['13','J139 T8a/6','T6/2','gr/sw',.5,'left-switch-path-2'],
 ['14','J139 T8b/1','continuation i','br',4,'ground']
 ]),
 ...group('windows',['Перемикачі склопідіймачів','Window switches'],276,'47/2','From Sep 1991; optional front power windows',[
 ['25','D/9','Q13','sw',.5,'switch-feed',10],['28','F/6','F4','sw',1,'reverse-switch-feed',10],['24','Q13','track 7','sw',.5,'ignition-link',10],
 ['15','Q13','E40/4 via T6/4','sw/bl',.5,'left-illumination',10],['21','E40/4','E41/4','sw/bl',1,'right-illumination',10],['25','Q13','E81/4 via T6a/4','sw/bl',.5,'right-door-illumination',10],
 ['19','continuation f','E40/3','gn',.5,'left-control'],['23','continuation h','E41/3','gn/ge',.5,'right-control'],['27','continuation b','E81/3','gn/ws',.5,'passenger-control'],
 ['15','E40/1','T6/1','br/ws',.5,'left-switch-ground'],['15','T6/1','ground 89','br',.5,'left-ground-link'],
 ['21','E41/1','E40/1','br/ws',1,'right-switch-ground'],['17','E40/5','continuation m','gr/ro',.5,'left-control-1'],['22','E41/5','E40/5','gr/ro',1,'right-control-1'],
 ['19','E40/2','continuation k','gr/sw',.5,'left-control-2'],['23','E41/2','E40/2','gr/sw',1,'right-control-2'],
 ['25','E81/1','T6a/1','br/ws',.5,'passenger-switch-ground'],['25','T6a/1','ground 89','br',.5,'passenger-ground-link'],
 ['26','E81/5','continuation n','gr/ro',.5,'passenger-control-1'],['27','E81/2','continuation l','gr/sw',.5,'passenger-control-2'],
 ['15','ground 89','continuation i','br',4,'main-ground-link'],['25','ground 89','ground 33','br',4,'main-ground']
 ]),
 ...group('starter',['АКБ і стартер 1X','Battery and starter 1X'],232,'39/1','1X from Aug 1991 (p. 231)',[
 ['12','F/1','B/50','ro/sw',4,'solenoid'],['5','Z2','A/-','br',4,'panel-ground'],['7','A/-','track 205','br',4,'fan-ground'],
 ['10','A/-','track 208','br',6,'fan-relay-ground'],['8','A/-','ground 1','br',25,'body-ground'],['8–10','ground 1','ground 2','br',25,'gearbox-ground'],
 ['6','A/+','track 197','ro',6,'fan-feed-1'],['9','A/+','track 202','ro',6,'fan-feed-2'],['7','Y/1','A/+','ro',4,'panel-feed-1'],['8','Y/3','A/+','ro',4,'panel-feed-2']
 ]),
 ...group('alternator',['Генератор 1X','Alternator 1X'],232,'39/1','1X from Aug 1991 (p. 231)',[
 ['1','F/9','C/W via T2e/2','ro/sw',.5,'tach'],['2','F/3','C/D+ via T2e/1','bl',.5,'excitation'],
 ['4','U2/12','track 59','bl',.35,'indicator'],['3–11','C/B+','B/30','ro',10,'charging']
 ]),
 ...group('starter',['Замок запалювання 1X','Ignition switch 1X'],233,'39/2','1X from Aug 1991 (p. 231); J59 socket 4, marking 18',[
 ['15','H1/3','D/X','sw/ge',2.5,'load'],['16','H1/1','D/50','ro/ws',4,'starter'],['17','H1/2','D/30','ro',4,'battery'],
 ['18','R/10','track 155','sw/ge',2.5,'light-switch'],['20','D/P','track 133','gr',1,'parking'],['21','D/SU','track 78 via T1a','br/ro',.5,'radio-key'],
 ['23','H1/4','D/15','sw',1.5,'ignition']
 ]),
 ...group('engine',['Розжарювання 1X','Glow plugs 1X'],234,'39/3','1X from Aug 1991 (p. 231); J52 socket 12, marking 102',[
 ['29','G2/4','N109','sw',1,'fuel-cutoff',10],['31','M/1','G/2','br',.5,'fuel-ground'],['32','track 56','G/1','li/sw',.5,'fuel-signal'],
 ['34','U1/8','track 60','gn/ws',.35,'glow-indicator'],['35','G1/3','G27/1','bl/ws',.5,'temperature'],['35','G27/2','ground 85','br/ws',.5,'sensor-ground'],
 ['33','ground 16','ground 85','br/ws',1,'ground-bridge'],['37–38','30','30B','ro',6,'relay-feed'],
 ['40','Z1','S39 input','ro/ws',6,'glow-fuse-in',50],['40','S39 output','Q6 bus','ro/ws',6,'glow-fuse-out',50]
 ]),
 ...group('interior',['Додаткові плафони і дзеркала','Optional lamps and vanity mirrors'],256,'41/1','From Sep 1990, optional illuminated vanity mirrors and delayed lamps',[
 ['8','L/5','T1e','ro',1,'supply',15],['8','T1e','T1d','ro',1,'supply-link',15],['8','T1d','R6','ro',.5,'distribution',15],['8','R6','W15/30','ro',.5,'front-lamp',15],
 ['5','T1d','W14/30','ro',1,'right-mirror',15],['2','W14/30','W20/30','ro',.5,'left-mirror',15],['5','W14/31','ground 30','br',1,'right-mirror-ground'],['2','W20/31','W14/31','br',.5,'left-mirror-ground'],
 ['7','W15/31','ground 128','br',.5,'front-ground'],['9','W15/TK','T1f','br/ws',.5,'door-switch'],['9','T1f','F2','sw/br',.5,'left-door'],
 ['12','R4','T1h','sw/br',1,'right-door-link'],['12','T1h','F3','sw/br',.5,'right-door'],['13','U2/11','J285 T28/11','ro',.35,'clock',15],['14','Q/5','R T8/7','ro',1,'radio',15],
 ['11','R6','track 18','ro',.5,'rear-feed',15],['12','track 21','R4','br/ws',.5,'door-link']
 ]),
 ...group('interior',['Задні плафони й підніжки','Rear lamps and step lights'],257,'41/2','From Sep 1990; optional rear step lamps, left sliding door if equipped',[
 ['18','track 11','W7/30','ro',.5,'center-feed',15],['23','R7','W1/30','ro',.5,'rear-feed',15],['27','R7','W29/+','ro',.5,'left-step-feed',15],
 ['16','W7/30','T2i/2','ro',1,'right-step-link',15],['16','T2i/2','W23/+','ro',.5,'right-step-feed',15],
 ['18','W7/31','ground 163','br',.5,'center-ground'],['19','W7/TK','T2i/1','br/ws',1,'center-switch'],['19','T2i/1','F7','sw/br',.5,'right-sliding'],
 ['16','W23/-','F7','br/ws',.5,'right-step-switch'],['23','W1/TK','T1k','br/ws',1,'rear-switch'],['23','T1k','F160','sw/br',.5,'tailgate'],
 ['24','W1/31','ground 163','br',.5,'rear-ground'],['27','W29/-','T1i','br/ws',.5,'left-step-switch'],['27','T1i','F176','sw/br',.5,'left-sliding'],
 ['21','R5','track 12','br/ws',.5,'front-switch-link']
 ]),
 ...group('engine',['Прилади та датчики','Cluster and sensors'],235,'39/4',earlyShared,[
 ['43','track 184','T1b','gr',1,'coolant-switch-link'],['43','T1b','F95/4','gr',.5,'coolant-switch'],
 ['43','F95/1','ground 85','br/ws',.5,'switch-ground'],['44','G2/3','G2/2','ge/ro',.5,'temperature'],
 ['44','G2/3 (sender)','ground 85','br/ws',.5,'sender-ground'],['45','C/5','G32/2','br',.5,'level-ground'],
 ['46','C/8','G32/1','bl/br',.5,'level-signal'],['47','G2/11','F22','bl/sw',.5,'oil-low'],
 ['48','G2/10','F1','ge',.5,'oil-high'],['50','U1/3','J285 T28/8','ge',.35,'cluster-oil-high'],
 ['51','U1/5','J285 T28/9','ro/ws',.35,'cluster-oil-low'],['52','U2/5','J285 T28/2','bl/ro',.35,'cluster-level'],
 ['53','U1/6','J285 T28/10','gn',.35,'cluster-signal'],['54','U2/9','J285 T28/23','ge/ro',.35,'cluster-temperature'],
 ['55','U1/12','J285 T28/21','bl',.35,'cluster-fuel'],['56','M/3','track 32','li/sw',.5,'fuel-link']
 ]),
 ...group('accessories',['Прилади, індикатори, годинник','Cluster indicators and clock'],236,'39/5',earlyShared,[
 ['57','U1/10','J285 T28/3','br',.35,'cluster-ground'],['58','U1/4','J285 T28/13','sw',.35,'cluster-ignition'],
 ['59','track 4','J285 T28/16','bl',.35,'charge-indicator'],['60','track 34','J285 T28/20','gn/ws',.35,'glow-indicator'],
 ['61','U2/10','J285 T28/18','br',.35,'brakes-indicator'],['62','track 139','T2g/2','sw/ws',.5,'left-turn-link'],
 ['62','T2g/2','J285 T28/22','sw/ws',.35,'left-turn'],['63','track 137','T2g/1','sw/gn',.5,'right-turn-link'],
 ['63','T2g/1','J285 T28/24','gn',.35,'right-turn'],['64','U2/2','J285 T28/7','li',.35,'tachometer'],
 ['66','track 171','J285 T28/12','gr',.35,'illumination'],['68','track 100','J285 T28/25','bl/ws',.35,'main-beam-indicator'],
 ['70','U2/11','J285 T28/11','ro',.35,'clock-feed']
 ]),
 ...group('rearLights',['Перемикач світла та підсвітка номера','Light switch and number plate lamps'],243,'39/12',earlyShared+'; twin rear doors',[
 ['155','R/8','L9/31','br',.5,'switch-light-ground'],['155','E1/X','track 18','sw/ge',2.5,'x-contact'],
 ['156','R/9','E1/56','ws/sw',1.5,'headlamps'],['157','E1/NSL','T1m','gr/ws',1,'rear-fog'],
 ['158','R/2','E1/58L','gr/sw',.5,'left-position'],['159','R/6','E1/58R','gr/ro',.5,'right-position'],
 ['160','R/7','E1/58','gr/gn',.5,'position'],['161','P/7','track 212','gr/bl',.5,'demister-illumination'],
 ['162','R/5','E1/30','ro',1.5,'main-feed'],['163','R/3','E20/58e','gr',.5,'dimmer-in',10],
 ['164','E20/58b','R/4','gr/bl',.5,'dimmer-out'],['165','K/5','T1d','gr/gn',.5,'plate-feed',10],
 ['165','T1d','T1c','gr/gn',.5,'plate-link',10],['165','T1c','X right/2','gr/gn',.5,'right-plate',10],
 ['163','Q34','X left/2','gr/gn',.5,'left-plate',10],['163','X left/1','ground 168','br',.5,'left-plate-ground'],
 ['165','X right/1','ground 168','br',.5,'right-plate-ground'],['166','Q/6','track 80','gr/bl',.5,'radio-illumination'],
 ['167','P/9','T42','gr/bl',1,'58b-distribution'],['168','P/9','track 170','gr/bl',.5,'fog-illumination']
 ]),
 ...group('cooling',['Вентилятори 2 × 350 Вт','Cooling fans 2 × 350 W'],246,'39/15',earlyShared+'; two 350 W radiator fans only; two distinct S42 fuses',[
 ['197','track 6','S42 left input','ro',6,'fan1-fuse-in',50],['197','S42 left output','T2p/1','ro',4,'fan1-fuse-out',50],['197','T2p/1','V7/+','ro',4,'fan1-feed',50],
 ['197','V7/-','T2p/2','br',4,'fan1-return'],['208','T2p/2','J286 T3e/D2','ro/sw',4,'fan1-relay-return'],
 ['202','track 9','S42 right input','ro',6,'fan2-fuse-in',50],['202','S42 right output','J286 T3e/30','ro',6,'fan2-fuse-out',50],
 ['198','S42 right output','F18/3','ro',2.5,'thermoswitch-supply',50],['198','F18/1','J286 T3f/T2','ro/ws',2.5,'thermoswitch-stage2'],
 ['199','F18/2','J286 T3e/T1','sw/ro',2.5,'thermoswitch-stage1'],['205','J286 T3f/A1','T2r/1','ro/ws',4,'fan2-relay-output',50],
 ['205','T2r/1','V35/+','ro',4,'fan2-feed',50],['205','V35/-','T2r/2','br',4,'fan2-return'],
 ['205','T2r/2','track 7','br',4,'fan2-body-return'],['208','track 10','J286 T3f/31','br',6,'relay-ground']
 ]),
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
 radio:['Магнітола','Radio'],headlightL:['Передні фари','Headlights'],starter:['АКБ, стартер, замок','Battery, starter, ignition'],alternator:['Генератор','Alternator'],accessories:['Розетки, лампи та датчики','Sockets, lamps & switches'],indicators:['Повороти та аварійка','Indicators'],rearLights:['Заднє освітлення','Rear lights'],engine:['Розжарювання / паливо','Glow & fuel'],cooling:['Охолодження','Cooling'],central:['Розподіл живлення','Power distribution'],interior:['Освітлення салону','Interior lighting'],heating:['Опалення, обігрів','Heating & demister'],wipers:['Склоочисники','Wipers'],windows:['Склопідіймачі та дзеркала','Windows and mirrors'],doors:['Центральний замок','Central locking']
}



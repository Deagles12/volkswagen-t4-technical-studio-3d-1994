// Manufacturer catalog facts and separately dated factory literature.
// Never infer a 1994 installed wire specification from a part listing or teaching circuit.
export const erwin = 'https://erwin.vwgroup-datahub.com/en-DE/'
export const erwinAccess = 'https://www.vwgroup-datahub.com/erwininfo'
export const transition = 'https://www.vwgroup-datahub.com/erwininfo/transition'
export const manual1992 = 'https://autohomes.vwt4camper.info/Aug_1992_VW_T4_Owners_ManualWM.pdf#page=125'
export const catalogBase = 'https://www.volkswagen-classic-parts.com/catalog/en_de/part/'
export type Bilingual = readonly [string, string]
type PartEvidence = { oem: string; name: Bilingual; scope: Bilingual; url: string; lengthMm?: number; pins?: number }
const part = (oem: string, name: Bilingual, scope: Bilingual, extra: Partial<Pick<PartEvidence,'lengthMm'|'pins'|'url'>> = {}): PartEvidence =>
  ({oem, name, scope, url: catalogBase + oem.replaceAll(' ', ''), ...extra})
export const documentedParts = [
  part('701 971 228 A', ['Маса АКБ','Battery earth lead'], ['T4 1991–94; каталог вказує довжину жили 700 мм','T4 1991–94; catalogue specifies 700 mm lead length'], {lengthMm:700,url:'https://www.volkswagen-classic-parts.com/catalog/en_de/part/701971228A?c=61842&ct=2&epis=117%2C163%2C169%2C179%2C186%2C220%2C230&f=bus-transporter&g=t4'}),
  part('701 971 122 A', ['Джгут центрального замка','Central locking loom'], ['T4 1991–94; до 70-R-100 000','T4 1991–94; up to chassis 70-R-100 000']),
  part('701 971 284 AK', ['Джгут вентилятора','Cooling fan loom'], ['T4 1991–94; варіанти 2 × 200 Вт / 2 × 350 Вт','T4 1991–94; 2 × 200 W / 2 × 350 W variants']),
  part('701 971 774 Q', ['Джгут АКПП','Automatic gearbox loom'], ['T4 1991–94; дизель, чотириступенева АКПП','T4 1991–94; diesel, four-speed automatic']),
  part('357 972 754 H', ['Герметичний корпус роз’єму','Sealed contact housing'], ['T4 1991–94; замки, задні двері, вибрані моторні джгути','T4 1991–94; locks, rear doors, selected engine looms'], {pins:3,url:'https://www.volkswagen-classic-parts.com/catalog/en_uk/part/357972754H'}),
  part('701 971 897 C', ['Напрямна джгута освітлення','Front lighting loom guide'], ['T4 1991–94; фізична напрямна, не контактна схема','T4 1991–94; physical guide, not a pinout'], {url:'https://www.volkswagen-classic-parts.com/catalog/en_uk/part/701971897C'}),
  part('701 971 840 D', ['Гофра задніх дверей','Tailgate loom bellows'], ['T4 1991–94; джгут задніх дверей','T4 1991–94; rear door wiring']),
] as const

// VW Transporter owner's manual, August 1992 edition, printed p. 123 / PDF p. 125.
// Manufacturer-authored archival copy hosted by a third party; NOT a verified 1994 fuse assignment.
export const historicalFuses: readonly {slot:number; amps:number; name:Bilingual}[] = [
  {slot:1,amps:10,name:['Ліве ближнє / коректор','Left low beam / levelling']},
  {slot:2,amps:10,name:['Праве ближнє / коректор','Right low beam / levelling']},
  {slot:3,amps:10,name:['Підсвітка приладів і номера','Instruments / plate lights']},
  {slot:4,amps:15,name:['Задній двірник / підігрів сидінь','Rear wiper / seat heat']},
  {slot:5,amps:15,name:['Передній двірник / омивачі','Front wiper / washers']},
  {slot:6,amps:30,name:['Вентилятор салону / кондиціонер','Cabin blower / A/C']},
  {slot:7,amps:10,name:['Праві габарити / світло під капотом','Right position lamps / engine bay lamp']},
  {slot:8,amps:10,name:['Ліві габарити','Left position lamps']},
  {slot:9,amps:20,name:['Обігрів заднього скла / дзеркал','Rear glass / mirror heaters']},
  {slot:10,amps:15,name:['Протитуманні ліхтарі','Fog lamps']},
  {slot:11,amps:10,name:['Ліве дальнє / індикатор','Left high beam / indicator']},
  {slot:12,amps:10,name:['Праве дальнє','Right high beam']},
  {slot:13,amps:10,name:['Звуковий сигнал / післязупинний вентилятор','Horn / fan run-on']},
  {slot:14,amps:10,name:['Задній хід / дзеркала / люк / АКПП / круїз','Reverse / mirrors / roof / AT / cruise']},
  {slot:15,amps:10,name:['Електроніка двигуна','Engine electronics']},
  {slot:16,amps:15,name:['Прилади / індикатори / бардачок','Cluster / indicators / glovebox lamp']},
  {slot:17,amps:10,name:['Повороти','Direction indicators']},
  {slot:18,amps:20,name:['Електробензонасос / лямбда-зонд','Fuel pump / oxygen sensor']},
  {slot:19,amps:30,name:['Вентилятор радіатора / кондиціонер','Radiator fan / A/C']},
  {slot:20,amps:10,name:['Стоп-сигнали','Brake lamps']},
  {slot:21,amps:15,name:['Салон / багажник / годинник / радіо / замки','Interior / luggage / clock / radio / locks']},
  {slot:22,amps:10,name:['Прикурювач','Cigarette lighter']},
]
export const extraHistoricalFuses: readonly {amps:number; name:Bilingual; location:Bilingual}[] = [
  {amps:20,name:['Склопідіймачі','Power windows'],location:['Над реле','Above relays']},
  {amps:50,name:['Свічки розжарювання','Glow plugs'],location:['Моторний відсік, над вакуумним підсилювачем','Firewall above brake servo']},
  {amps:10,name:['Додатковий водяний обігрівач','Auxiliary water heater'],location:['Під сидінням водія','Under driver seat']},
  {amps:30,name:['Вентилятор обігрівача','Heater blower'],location:['Під сидінням водія','Under driver seat']},
  {amps:20,name:['Свічка водяного обігрівача','Water heater glow plug'],location:['Під сидінням водія','Under driver seat']},
  {amps:25,name:['Автономний обігрівач','Auxiliary heater'],location:['Під сидінням / бічна обшивка за ним','Under seat / trim behind it']},
]
// This schema is the eventual individual-conductor ledger. Null means no evidence;
// a non-null gauge or pin always needs a model-year/variant-specific document and locator.
export type WireSpec = {
  id:string; circuit:string; label:Bilingual; fromPin:string|null; toPin:string|null;
  color:string|null; gaugeMm2:number|null; lengthMm:number|null; fuseAmps:number|null;
  source:{url:string;document:string;page:string;track:string;applicability:string}|null
}
export const modelWires: readonly WireSpec[] = ['radio','headlightL','starter','alternator'].flatMap(circuit =>
  (['feed','return'] as const).map(kind => ({
    id: circuit+'-'+kind, circuit, label: kind==='feed'?['Живлення (умовна траса)','Feed (model trace)']:['Зворотний шлях (умовна траса)','Return (model trace)'],
    fromPin:null,toPin:null,color:null,gaugeMm2:null,lengthMm:null,fuseAmps:null,source:null,
  })))
export const scopeGroups: readonly Bilingual[] = [
  ['АКБ, стартер, генератор і маси','Battery, starter, alternator & grounds'],
  ['Двигун / розжарювання / датчики','Engine / glow plugs / sensors'],
  ['Центральна електрика / запалювання / реле','Central electrics / ignition / relays'],
  ['Фари, габарити, повороти, стопи / задній хід','Exterior lighting and turn/brake/reverse lamps'],
  ['Двірники, омивачі, обігрів скла й дзеркал','Wipers, washers, heated glass/mirrors'],
  ['Панель приладів / салон / радіо','Cluster, cabin electrics & radio'],
  ['Вентилятори, опалення, кондиціонер','Fans, heating, A/C'],
  ['Двері / замки / склопідіймачі / задній джгут','Doors, locks, windows & rear loom'],
  ['АКПП / ABS / причіп / інше додаткове оснащення','AT / ABS / trailer & optional equipment'],
]

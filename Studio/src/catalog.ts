type Part = {
  name: string
  purpose: string
  faults: string
  removal: string
  guide?: string
  oem?: string
  specs?: string
  fit?: string
  source?: string
  sourceName?: string
}

export function catalog(en = false): Record<string, Part> {
  const parts: Record<string, Part> = {}
  const t = (uk: string, english: string) => (en ? english : uk)
  function add(
    id: string,
    uk: string,
    english: string,
    purpose: string,
    use: string,
    symptom: string,
    example: string,
  ) {
    parts[id] = {
      name: t(uk, english),
      purpose: t(purpose, use) + '.',
      faults: t('Можливі ознаки — ' + symptom, 'Possible signs include ' + example) + '.',
      removal: t('Не підтверджено', 'Unverified'),
    }
  }
  function vw(id: string, oem: string, slug: string, specs: string, fit: string) {
    Object.assign(parts[id], {
      oem,
      specs,
      fit,
      source: 'https://www.volkswagen-classic-parts.com/catalog/de_de/part/' + slug,
      sourceName: 'Volkswagen Classic Parts',
    })
  }
  add(
    'body',
    'Кузов',
    'Body shell',
    'Об’єднує основні вузли автомобіля та формує салон',
    'Supports the main assemblies and encloses the cabin',
    'корозія швів або нерівні зазори',
    'seam corrosion or uneven panel gaps',
  )
  add(
    'bumper',
    'Передній бампер',
    'Front bumper',
    'Захищає передню частину кузова від легких ударів',
    'Protects the front bodywork from minor impacts',
    'тріщини або провисання',
    'cracks or sagging',
  )
  vw(
    'bumper',
    '705 807 101 M GRU',
    '705807101M%20GRU',
    t('Ґрунтований, без отворів під протитуманні фари', 'Primed, no fog lamp openings'),
    t('T4 з коротким передком', 'Short-nose T4'),
  )
  add(
    'grille',
    'Решітка радіатора',
    'Grille',
    'Пропускає повітря до радіатора',
    'Lets air reach the radiator',
    'зламані ребра або люфт',
    'broken slats or a loose fit',
  )
  vw(
    'grille',
    '701 853 653 B 01C',
    '701853653B%2001C',
    t('720 × 320 мм', '720 × 320 mm'),
    t('T4 з водяним радіатором, 1990–1995', 'Water-cooled T4, 1990–1995'),
  )
  add(
    'hood',
    'Капот',
    'Hood',
    'Закриває моторний відсік',
    'Covers the engine bay',
    'нерівні зазори або заїдання замка',
    'uneven gaps or a sticking latch',
  )
  add(
    'slider',
    'Зсувні двері',
    'Sliding door',
    'Відкривають бічний прохід до салону',
    'Provide side access to the passenger compartment',
    'ривки або скрегіт під час руху дверей',
    'jerky travel or scraping',
  )
  add(
    'hatch',
    'Задня ляда',
    'Tailgate',
    'Закриває задній отвір кузова',
    'Closes the rear body opening',
    'протікання або заїдання замка',
    'leaks or a sticking latch',
  )
  for (const side of ['L', 'R']) {
    const left = side === 'L'
    const label = left ? 'Left ' : 'Right '
    add(
      'door' + side,
      left ? 'Ліві передні двері' : 'Праві передні двері',
      label + 'front door',
      'Забезпечують доступ до переднього ряду',
      'Provide access to the front row',
      'провисання або шум вітру',
      'sagging or wind noise',
    )
    add(
      'mirror' + side,
      left ? 'Ліве дзеркало' : 'Праве дзеркало',
      label + 'mirror',
      'Показує простір збоку й позаду автомобіля',
      'Shows the area beside and behind the van',
      'тремтіння зображення або тріщини',
      'a shaky image or cracks',
    )
    add(
      'headlight' + side,
      left ? 'Ліва фара' : 'Права фара',
      label + 'headlight',
      'Освітлює дорогу попереду',
      'Illuminates the road ahead',
      'тьмяне світло або запотівання',
      'dim light or misting',
    )
    vw(
      'headlight' + side,
      left ? '701 941 017' : '701 941 018',
      left ? '701941017' : '701941018',
      t('Галогенна', 'Halogen'),
      t('Короткий передок, лише правосторонній рух', 'Short nose, right-hand traffic only'),
    )
    add(
      'tail' + side,
      left ? 'Лівий задній ліхтар' : 'Правий задній ліхтар',
      label + 'tail light',
      'Позначає габарити та сигналізує про гальмування й поворот',
      'Shows vehicle position, braking and turns',
      'волога всередині або згасла секція',
      'moisture inside or a dark section',
    )
    vw(
      'tail' + side,
      left ? '701 945 095 01C' : '701 945 096 01C',
      left ? '701945095%20%2001C' : '701945096%20%2001C',
      t('Червона, біла й жовта секції', 'Red, white and yellow lens'),
      t('T4, зокрема модельний рік 1994', 'T4, including model year 1994'),
    )
    for (const axle of ['F', 'R']) {
      const front = axle === 'F'
      add(
        'wheel' + axle + side,
        (front ? 'Переднє ' : 'Заднє ') + (left ? 'ліве' : 'праве') + ' колесо',
        label + (front ? 'front' : 'rear') + ' wheel',
        'Передає сили між автомобілем і дорогою',
        'Transfers forces between the van and the road',
        'вібрація або нерівномірне зношення шини',
        'vibration or uneven tyre wear',
      )
    }
    add(
      'seat' + side,
      left ? 'Ліве переднє сидіння' : 'Праве переднє сидіння',
      label + 'front seat',
      'Підтримує тіло під час поїздки',
      'Supports the occupant during travel',
      'люфт спинки або заїдання напрямних',
      'backrest play or sticking rails',
    )
  }
  add(
    'windshield',
    'Лобове скло',
    'Windscreen',
    'Захищає салон від потоку повітря й опадів',
    'Shields the cabin from wind and rain',
    'сколи або тріщини',
    'chips or cracks',
  )
  add(
    'glass',
    'Скло салону',
    'Cabin glazing',
    'Забезпечує огляд із салону',
    'Provides visibility from the cabin',
    'тріщини або сліди води по краях',
    'cracks or water marks at the edges',
  )
  add(
    'wipers',
    'Склоочисники',
    'Wipers',
    'Прибирають воду з лобового скла',
    'Clear rain from the windscreen',
    'смуги або пропуски',
    'streaks or missed areas',
  )
  add(
    'floor',
    'Підлога',
    'Floor',
    'Утворює основу салону',
    'Forms the base of the cabin',
    'іржа або волога під покриттям',
    'rust or moisture under the covering',
  )
  add(
    'dashboard',
    'Панель приладів',
    'Dashboard',
    'Містить прилади та органи керування',
    'Houses instruments and controls',
    'тріщини або деренчання',
    'cracks or rattles',
  )
  add(
    'radio',
    'Магнітола',
    'Radio',
    'Відтворює аудіосигнал',
    'Plays audio in the cabin',
    'зникнення звуку або перезапуски',
    'audio dropouts or resets',
  )
  add(
    'speakers',
    'Динаміки',
    'Speakers',
    'Перетворюють електричний сигнал на звук',
    'Convert electrical signals into sound',
    'хрип або спотворення звуку',
    'buzzing or distortion',
  )
  add(
    'steeringWheel',
    'Кермо',
    'Steering wheel',
    'Передає рух рук водія до кермового механізму',
    'Transmits driver input to the steering mechanism',
    'люфт або вібрація',
    'free play or vibration',
  )
  for (const rear of [false, true]) {
    add(
      rear ? 'benchRear' : 'bench',
      rear ? 'Задній ряд' : 'Середній ряд',
      rear ? 'Rear bench' : 'Middle bench',
      'Забезпечує місця для пасажирів',
      'Provides passenger seating',
      'хитання або скрип',
      'rocking or creaking',
    )
  }
  add(
    'shifter',
    'Важіль КПП',
    'Gear lever',
    'Дає змогу вибрати передачу',
    'Allows the driver to select a gear',
    'надмірний люфт або тугий хід',
    'excess play or stiff movement',
  )
  add(
    'pedals',
    'Педалі',
    'Pedals',
    'Передають команди водія механізмам керування',
    'Transmit foot inputs to vehicle controls',
    'заїдання або повільне повернення',
    'binding or slow return',
  )
  add(
    'engine',
    'Двигун',
    'Engine',
    'Перетворює енергію пального на обертання вала',
    'Converts fuel energy into shaft rotation',
    'нерівномірна робота або втрата потужності',
    'rough running or loss of power',
  )
  add(
    'head',
    'Головка блока',
    'Cylinder head',
    'Закриває циліндри та містить клапани',
    'Seals the cylinders and houses the valves',
    'сліди витоку на стику з блоком',
    'seepage at the block joint',
  )
  add(
    'crank',
    'Колінчастий вал',
    'Crankshaft',
    'Перетворює рух поршнів на обертання через шатуни',
    'Converts piston motion into rotation via the connecting rods',
    'стукіт або вібрація',
    'knocking or vibration',
  )
  add(
    'camshaft',
    'Розподільний вал',
    'Camshaft',
    'Керує відкриванням клапанів',
    'Controls valve opening',
    'зношення кулачків або цокіт',
    'worn lobes or ticking',
  )
  add(
    'timing',
    'Привід ГРМ',
    'Timing drive',
    'Узгоджує рух клапанів і поршнів',
    'Synchronises valve and piston motion',
    'пошкодження зубців або країв ременя',
    'damaged belt teeth or frayed edges',
  )
  for (let i = 1; i <= 5; i++) {
    add(
      'piston' + i,
      'Поршень ' + i,
      'Piston ' + i,
      'Передає тиск газів на шатун',
      'Transfers combustion pressure to the connecting rod',
      'задири на спідниці або тріщини',
      'skirt scoring or cracks',
    )
  }
  parts.piston5.fit = t('Лише AAB серед цих двох двигунів', 'AAB only among these two engines')
  parts.piston5.source = 'https://t4-wiki.de/wiki/Motorkennbuchstabe'
  parts.piston5.sourceName = 'T4-Wiki'
  add(
    'clutch',
    'Зчеплення',
    'Clutch',
    'З’єднує двигун із коробкою передач та роз’єднує їх',
    'Engages and disengages the engine from the gearbox',
    'пробуксовування або ривки',
    'slipping or judder',
  )
  add(
    'gearbox',
    'Коробка передач',
    'Gearbox',
    'Змінює передатне число трансмісії',
    'Changes the transmission ratio',
    'гул або утруднене перемикання',
    'whining or difficult shifts',
  )
  add(
    'driveshaft',
    'Передня піввісь',
    'Front drive shaft',
    'Передає крутний момент до ведучого колеса',
    'Transmits torque to a driven wheel',
    'клацання в повороті або вібрація',
    'clicking in turns or vibration',
  )
  for (const front of [true, false]) {
    const axle = front ? 'F' : 'R'
    add(
      'suspension' + axle,
      front ? 'Передня підвіска' : 'Задня підвіска',
      front ? 'Front suspension' : 'Rear suspension',
      'Спрямовує рух коліс на нерівностях',
      'Guides wheel travel over bumps',
      'стукіт або розгойдування кузова',
      'clunks or body bounce',
    )
    add(
      'brakes' + axle,
      front ? 'Передні гальма' : 'Задні гальма',
      front ? 'Front brakes' : 'Rear brakes',
      'Сповільнюють обертання коліс завдяки тертю',
      'Use friction to slow wheel rotation',
      'скрегіт або пульсація під час гальмування',
      'grinding or pulsation under braking',
    )
  }
  add(
    'rack',
    'Кермова рейка',
    'Steering rack',
    'Перетворює обертання керма на переміщення тяг',
    'Converts steering rotation into tie rod movement',
    'люфт або стукіт у кермовому механізмі',
    'steering play or knocking',
  )
  add(
    'tank',
    'Паливний бак',
    'Fuel tank',
    'Зберігає запас дизельного пального',
    'Stores diesel fuel',
    'запах пального або вологі плями',
    'fuel odour or wet patches',
  )
  add(
    'fuelLine',
    'Паливопровід',
    'Fuel line',
    'Проводить пальне між вузлами паливної системи',
    'Carries fuel between fuel system components',
    'тріщини або сліди пального',
    'cracking or fuel traces',
  )
  add(
    'radiator',
    'Радіатор',
    'Radiator',
    'Віддає тепло охолоджувальної рідини повітрю',
    'Transfers heat from coolant to air',
    'пошкоджені ребра або сліди витоку',
    'damaged fins or leak marks',
  )
  add(
    'coolant',
    'Контур охолодження',
    'Coolant circuit',
    'Переносить тепло від двигуна до радіатора',
    'Carries heat from the engine to the radiator',
    'зниження рівня рідини або перегрів',
    'coolant loss or overheating',
  )
  add(
    'pump',
    'Водяна помпа',
    'Coolant pump',
    'Забезпечує циркуляцію охолоджувальної рідини',
    'Circulates coolant',
    'шум підшипника або підтікання',
    'bearing noise or seepage',
  )
  add(
    'exhaust',
    'Вихлопна система',
    'Exhaust system',
    'Відводить відпрацьовані гази й знижує шум',
    'Routes exhaust gases away and reduces noise',
    'гучний вихлоп або сажа на стиках',
    'loud exhaust or soot at joints',
  )
  add(
    'battery',
    'Акумулятор',
    'Starter battery',
    'Зберігає енергію для запуску двигуна',
    'Stores energy for engine starting',
    'повільне прокручування двигуна або тьмяне освітлення',
    'slow cranking or dim lights',
  )
  parts.battery.specs = t('Номінальна напруга 12 В', 'Nominal voltage 12 V')
  parts.battery.source = 'https://t4-wiki.de/wiki/Batterie'
  parts.battery.sourceName = 'T4-Wiki'
  add(
    'alternator',
    'Генератор',
    'Alternator',
    'Живить бортову мережу й заряджає акумулятор під час роботи двигуна',
    'Powers vehicle electrics and charges the battery while the engine runs',
    'світіння індикатора заряджання під час руху',
    'a charge warning light while driving',
  )
  add(
    'starter',
    'Стартер',
    'Starter motor',
    'Прокручує двигун під час запуску',
    'Cranks the engine for starting',
    'клацання без прокручування',
    'clicking without cranking',
  )
  add(
    'fuses',
    'Запобіжники',
    'Fuses',
    'Розмикають коло за надмірного струму',
    'Interrupt circuits when current is excessive',
    'розрив плавкої вставки',
    'a broken fuse element',
  )
  add(
    'relay',
    'Реле',
    'Relay',
    'Перемикає коло за керувальним сигналом',
    'Switches a circuit in response to a control signal',
    'нестале спрацьовування або брязкіт',
    'intermittent switching or chatter',
  )
  add(
    'airFilter',
    'Повітряний фільтр',
    'Air filter',
    'Затримує пил у впускному повітрі',
    'Traps dust in intake air',
    'забруднення або розриви складок',
    'dirt buildup or torn pleats',
  )
  vw(
    'airFilter',
    '044 129 620',
    '044129620',
    t('Змінний елемент', 'Filter element'),
    t('T4 1991–1994, зокрема 1X і AAB', 'T4 1991–1994, including 1X and AAB'),
  )
  add(
    'wiring',
    'Електропроводка',
    'Wiring harness',
    'Передає живлення та електричні сигнали',
    'Carries electrical power and signals',
    'потерта ізоляція або переривчаста робота приладів',
    'chafed insulation or intermittent operation',
  )
  add(
    'ground',
    'Маса',
    'Ground connection',
    'Забезпечує зворотний шлях струму до мінусової клеми',
    'Provides a return path to the negative terminal',
    'окиснення контактів або мерехтіння світла',
    'corroded contacts or flickering lights',
  )
  parts.radio.guide =
    'https://www.vwmanual.ru/en/transporter/t4/electrics/device/radiopriemnik-snyatie-i-ustanovka'
  parts.radio.removal = t(
    'Для штатного пристрою з бічними отворами. Заздалегідь перевірте наявність захисного коду. З вимкненим запалюванням від’єднайте мінус АКБ за посібником. Парними знімачами звільніть фіксатори, висуньте блок прямо. Позначте канали динаміків і від’єднайте штекери та антену.',
    'For a stock unit with side release holes, confirm the security code first. With ignition off, isolate battery negative per manual. Use paired release tools, slide straight out, label speaker channels and unplug the connectors and aerial.',
  )
  parts.grille.guide = 'https://www.t4-wiki.de/wiki/K%C3%BChlergrill'
  parts.grille.removal = t(
    'До модельного 1994 року включно. Викрутіть три хрестові гвинти, трохи підніміть решітку до звільнення гачків і виведіть уперед із нижніх отворів. Із серпня 1994 року перевірте інший тип кріплення.',
    'Through model year 1994. Undo the three cross-head screws, lift slightly to release the hooks and withdraw forward from the lower holes. Check for the revised mounting from August 1994.',
  )
  for (const side of ['L', 'R']) {
    const front = parts['headlight' + side],
      back = parts['tail' + side]
    front.guide = 'https://t4-wiki.de/wiki/Scheinwerfer'
    front.removal = t(
      'Після від’єднання акумулятора за посібником зніміть накладку під фарою. Відкрутіть чотири гвинти, висуньте блок уперед і від’єднайте роз’єми. Після встановлення обов’язково перевірте регулювання світла.',
      'After isolating the battery per manual, remove the lower trim. Release the four screws, draw the unit forward and unplug the connectors. Check beam alignment after refitting.',
    )
    back.guide = 'https://t4-wiki.de/wiki/Schlussleuchte'
    back.removal = t(
      'Для закритого кузова. Через сервісний отвір звільніть фіксатори тримача ламп і вийміть його. Відкрутіть три гайки ключем на 8 мм, розблокуйте язички та виведіть корпус назовні. За наявності заднього випарника див. додаткові кроки.',
      'Enclosed body. Access the rear service opening, release the tabs and lift out the bulb carrier. Undo three nuts with an 8 mm socket, free retaining tabs and push housing outwards. See additional steps for a rear evaporator.',
    )
  }
  return parts
}

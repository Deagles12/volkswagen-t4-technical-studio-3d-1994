export default function Connector({ en }: { en: boolean }) {
  const t = (x: string) => x.split('|')[+en] || x.split('|')[0]
  return (
    <details className="connector" open>
      <summary>{t('Роз’єм магнітоли|Radio connector')} · III</summary>
      <p>
        {t(
          'Історична довідка alpha / beta / gamma, не підтверджене розведення контактів T4 1994 за VIN. Нумерація функцій, не орієнтація штекера.|Historical alpha / beta / gamma reference, not a VIN-verified 1994 pinout. Function index, not plug orientation.',
        )}
      </p>
      {[
        ['1', 'GALA · gamma', 'Синій / білий*|Blue / white*', '#4184de', '#eee'],
        ['2', 'Приглушення|Mute', '—'],
        ['3', 'Не задіяно|Unused', '—'],
        ['4', 'S · ключ|S · key', 'Коричн. / черв.*|Brown / red*', '#995832', '#f05152'],
        ['5', 'Антена|Aerial', '—'],
        ['6', '58b · підсвітка|58b · lights', 'Сірий / синій|Grey / blue', '#a3adb4', '#4184de'],
        ['7', '30 · постійний +|30 · constant +', 'Черв. / білий|Red / white', '#ea494a', '#eee'],
        ['8', '31 · маса|31 · ground', 'Коричневий|Brown', '#a26342'],
      ].map(([pin, name, color, a, b]) => (
        <div className="pinrow" key={pin}>
          <code>{pin}</code>
          <span>{t(name)}</span>
          <i
            style={{
              background: a
                ? 'linear-gradient(0deg,' + a + ' 35%,' + (b || a) + ' 35% 67%,' + a + ' 67%)'
                : 'none',
            }}
          />
          {t(color)}
        </div>
      ))}
      <p>
        {t(
          'Зірочкою позначено опції. Кольори зіставлено за функціями з посібником 1992 р. Фактичні жили й перерізи потрібно звірити. S-контакт не є живленням радіо.|Asterisks mark options. Colours matched by function to the 1992 manual. Verify actual wiring and gauges. Do not power the radio from the S contact.',
        )}
      </p>
      <a
        href="https://holdsworth.vwt4camper.info/Aug_1992_VW_T4_Owners_ManualWM.pdf#page=131"
        target="_blank"
        rel="noreferrer"
      >
        VW 1992 · 131 ↗
      </a>
      　
      <a href="https://t4-wiki.de/wiki/Radio" target="_blank" rel="noreferrer">
        T4-Wiki ↗
      </a>
    </details>
  )
}

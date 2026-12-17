export function Logo() {
  return (
    <svg width="37" height="37" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2.2">
      <circle cx="20" cy="20" r="18" />
      <path
        d="M12.7 4.4L19 18h2l6.3-13.6M3.6 12l10.1 22.4L19 22h2l5.3 12.4L36.4 12"
        strokeLinejoin="round"
      />
    </svg>
  )
}
export function Blueprint({ long, van, en }: { long: boolean; van: boolean; en: boolean }) {
  const end = long ? 265 : 242,
    rear = end - 43
  return (
    <svg
      className="blue"
      viewBox={'0 0 ' + (end + 14) + ' 127'}
      fill="none"
      stroke="currentColor"
      strokeWidth=".85"
      strokeLinejoin="round"
      aria-label={en ? 'Side elevation' : 'Вигляд збоку'}
    >
      <defs>
        <pattern id="dash-grid" width="13" height="13" patternUnits="userSpaceOnUse">
          <path d="M13 0H0V13" opacity=".095" />
        </pattern>
      </defs>
      <rect height="127" width="100%" fill="url(#dash-grid)" stroke="none" />
      <g transform="translate(0,-7)">
        <path
          d={`M14 84L12 65Q13 61 19 59L35 52L64 21Q67 17 75 17L${end - 11} 17Q${end - 4} 17 ${end - 3} 24L${end} 71V88L${rear + 20} 90A20 20 0 0 0 ${rear - 20} 90H73A20 20 0 0 0 33 90L13 89Z`}
          fill="currentColor"
          fillOpacity=".045"
        />
        <path
          d={`M34 53L${end - 2} 53M14 60H${end - 1}M73 86H${rear - 20}M65 21h${end - 69}M30 56L65 21M37 52l30-28h30v27H37zm23 0l7-28m33-2v65M73 84H97V54m5-32v62h60V22m2 0v59M10 78h24v9H9zM13 66h9v9h-9M89 57h7v2h-7zm16 0h7v2h-7zM${end - 20} 68h14M${end - 8} 52v-7h-7v7m15 14h-10v12h10m-22 2h24v8h-24z`}
        />
        {!van && (
          <path
            d={`M103 24h57v27h-57zm63 0h${end - 179}l1 27h${178 - end}z`}
            fill="currentColor"
            fillOpacity=".07"
          />
        )}
        <path d="M49 56l4-6h7v-9h-6l-2 9m7 0v6m128 5h25M72 92h95M8 104h238" />
        {[53, rear].map((x) => (
          <g key={x} transform={'translate(' + x + ',87)'}>
            <circle r="17" />
            <circle r="11.5" />
            <circle r="9.2" />
            <circle r="4" />
            {Array.from({ length: 10 }, (_, i) => (
              <circle
                key={i}
                r="1"
                transform={'rotate(' + 36 * i + ') translate(0 7)'}
                fill="currentColor"
                stroke="none"
              />
            ))}
          </g>
        ))}
        <path
          d={`M53 90v37m${rear - 53} -37v37M53 118H${rear}M58 116l-5 2 5 2m${rear - 63} 0 5-2-5-2`}
          opacity=".85"
        />
        <rect x={(rear + 53) / 2 - 27} y="111" width="54" height="14" fill="#141e29" stroke="none" />
        <text
          x={(rear + 53) / 2}
          y="121.5"
          textAnchor="middle"
          fill="currentColor"
          fontSize="10.6"
          stroke="none"
        >
          {long ? '3 320' : '2 920'} {en ? 'mm' : 'мм'}
        </text>
      </g>
    </svg>
  )
}

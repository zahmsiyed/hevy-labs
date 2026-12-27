import type { Unit } from '../../packages/core/types'
import s from './Pit.module.css'

const palette: Record<Unit, Record<number, string>> = {
  kg: {
    25: '#e35143',
    20: '#4591ef',
    15: '#ffcc48',
    10: '#3dbf86',
    5: '#dde2ee',
    2.5: '#ee7851',
    1.25: '#ae9bdb',
  },
  lb: { 45: '#4591ef', 35: '#ffcc48', 25: '#3dbf86', 10: '#dde2ee', 5: '#ee7851', 2.5: '#ae9bdb' },
}

export const tint = (mass: number, unit: Unit) => palette[unit][mass] ?? '#aeb3b9'

export function Bar({ stack, unit, kept }: { stack: number[]; unit: Unit; kept: number }) {
  const width = Math.min(49, 220 / Math.max(1, stack.length))
  const peak = unit === 'kg' ? 25 : 45
  return (
    <svg
      className={s.barGraphic}
      viewBox="0 0 352 208"
      role="img"
      aria-label={
        stack.length
          ? 'Target per side, ' + stack.join(', ') + ' ' + unit + ' from the inside out'
          : 'Target is the bare bar'
      }
    >
      <defs>
        <linearGradient id="steel" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#71777b" />
          <stop offset=".22" stopColor="#e1e5e5" />
          <stop offset=".37" stopColor="#969fa2" />
          <stop offset=".72" stopColor="#5a6064" />
          <stop offset="1" stopColor="#393f42" />
        </linearGradient>
        <linearGradient id="rubber" x1="0" x2="0.3" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".23" />
          <stop offset=".34" stopOpacity="0" />
          <stop offset=".84" stopOpacity=".18" />
          <stop offset="1" stopOpacity=".5" />
        </linearGradient>
        <pattern id="knurl" width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 0L5 5M5 0L0 5" stroke="#121920" strokeWidth=".6" />
        </pattern>
      </defs>

      <path fill="url(#steel)" d="M0 94H73V114H0Z" />
      <path fill="url(#knurl)" d="M0 94H43V114H0Z" />
      <rect x="52" y="78" width="19" height="52" rx="5" fill="url(#steel)" />
      <rect x="70" y="87" width="268" height="34" rx="4" fill="url(#steel)" />
      {Array.from({ length: 54 }, (_, i) => (
        <path key={i} d={'M' + (77 + i * 4.6) + ' 88v32'} stroke="#111" opacity=".17" />
      ))}
      <ellipse cx="337" cy="104" rx="6" ry="16" fill="#21272e" stroke="#81868b" strokeWidth="3" />
      {stack.map((v, i) => {
        const r = 40 + Math.sqrt(v / peak) * 55
        const depth = Math.min(width * 0.4, 15)
        const edge = width - 2
        const label = String(v)
        return (
          <g key={i + ':' + v} transform={'translate(' + (74 + i * width) + ' 104)'}>
            <g className={i >= kept ? s.arriving : undefined}>
              <path
                d={
                  'M0 ' +
                  -r +
                  ' h' +
                  edge +
                  ' a' +
                  depth +
                  ' ' +
                  r +
                  ' 0 0 1 0 ' +
                  2 * r +
                  ' H0 a' +
                  depth +
                  ' ' +
                  r +
                  ' 0 0 1 0 ' +
                  -2 * r
                }
                fill={tint(v, unit)}
                stroke="#121417"
                strokeWidth="2"
              />
              <rect x={-depth / 2} y={-r} width={edge + depth / 2} height={2 * r} fill="url(#rubber)" />
              <ellipse
                cx={edge}
                rx={depth}
                ry={r - 1}
                fill={tint(v, unit)}
                stroke="#000"
                strokeOpacity=".5"
                strokeWidth="2"
              />
              <ellipse
                cx={edge}
                rx={depth * 0.8}
                ry={r - 8}
                fill="#000"
                fillOpacity=".3"
                stroke="white"
                strokeOpacity=".45"
              />
              <ellipse cx={edge} rx={depth * 0.22} ry="17" fill="url(#steel)" />
              <path d={'M' + edge + ' -17h' + (263 - i * width - edge) + 'v34H' + edge} fill="url(#steel)" />
              {width >= 27 && (
                <text
                  transform={'translate(' + edge * 0.35 + ' 0) rotate(-90)'}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#10161b"
                  fontWeight="800"
                  fontSize={Math.min(23, width * 0.48)}
                >
                  {label}
                </text>
              )}
            </g>
          </g>
        )
      })}
      <ellipse cx="337" cy="104" rx="5" ry="15" fill="#21272e" stroke="#81868b" strokeWidth="2" />
    </svg>
  )
}

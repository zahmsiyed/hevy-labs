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

export function Bar({ stack, unit }: { stack: number[]; unit: Unit }) {
  const width = Math.min(33, 166 / Math.max(1, stack.length))
  const peak = unit === 'kg' ? 25 : 45
  return (
    <svg
      className={s.barGraphic}
      viewBox="0 0 640 192"
      role="img"
      aria-label={
        stack.length
          ? 'Both sides loaded with ' + stack.join(', ') + ' ' + unit + ' from the inside out'
          : 'Empty bar'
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
      <rect x="40" y="90" width="560" height="13" fill="url(#steel)" />
      <rect x="236" y="90" width="168" height="13" fill="url(#knurl)" opacity=".56" />
      <rect x="291" y="90" width="58" height="13" fill="url(#steel)" />
      {[0, 1].map((side) => (
        <g key={side} transform={side ? 'translate(640 0) scale(-1 1)' : ''}>
          <rect x="3" y="85" width="187" height="23" rx="3" fill="url(#steel)" />
          <rect x="192" y="78" width="13" height="37" rx="3" fill="url(#steel)" />
          <path d="M10 85V108M184 85V108M255 90V103" stroke="#111" strokeWidth="2" opacity=".6" />
          {stack.map((v, i) => {
            const h = 65 + Math.sqrt(v / peak) * 115
            return (
              <g key={i} transform={'translate(' + (190 - width * (i + 1)) + ' ' + (96 - h / 2) + ')'}>
                <rect width={width - 2} height={h} rx={Math.min(6, width / 4)} fill={tint(v, unit)} />
                <rect width={width - 2} height={h} rx={Math.min(6, width / 4)} fill="url(#rubber)" />
                <path
                  d={'M3 ' + (h - 7) + 'V7Q3 3 7 3H' + (width - 8)}
                  stroke="white"
                  opacity=".33"
                  fill="none"
                  strokeWidth="1.7"
                />
                <path
                  d={'M' + (width - 6) + ' 5V' + (h - 6)}
                  stroke="#151b22"
                  strokeWidth="2"
                  opacity=".21"
                />
              </g>
            )
          })}
        </g>
      ))}
    </svg>
  )
}

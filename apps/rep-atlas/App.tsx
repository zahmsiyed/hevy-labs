import { useDialog } from '../../packages/ui/useDialog'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { scaleLinear } from 'd3-scale'
import { line } from 'd3-shape'
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChartNoAxesCombined,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Table2,
  X,
} from 'lucide-react'
import { formatLoad, inUnit, type AppProps, type Unit } from '../../packages/core/types'
import {
  atlas,
  indexHistory,
  ranges,
  validWindows,
  type Lift,
  type Marker,
  type Match,
  type Period,
  type Periods,
} from './atlas'
import s from './Atlas.module.css'

const windows = ['earlier', 'later'] as const
const signed = (delta: number) => (delta > 0 ? '+' + delta : String(delta))
const date = (iso: string, year = false) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: year ? 'numeric' : undefined,
  })
const label = (period: Period) => (period === 'earlier' ? 'Earlier' : 'Later')
const count = (n: number, word: string) => n + ' ' + word + (n === 1 ? '' : 's')

function Contours({ logo = false }: { logo?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" fill="none" className={logo ? s.logo : s.contours}>
      {Array.from({ length: logo ? 4 : 18 }, (_, i) => (
        <path
          key={i}
          d="M52 8C67 6 78 30 90 54Q107 95 65 85L43 80C16 78 -3 72 10 54C22 39 34 12 52 8Z"
          transform={
            'translate(50 51) scale(' + (logo ? 1 - i * 0.266 : 1.6 - i * 0.086) + ') translate(-50 -51)'
          }
          stroke="currentColor"
          strokeWidth={logo ? 3 : 0.65}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  )
}
function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const el = useDialog()
  return (
    <dialog
      ref={el}
      className={s.dialog}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === el.current) close()
      }}
    >
      <div>
        <div className={s.dialogHead}>
          <h2>{title}</h2>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
function DatePicker({
  lift,
  periods,
  set,
  close,
}: {
  lift: Lift
  periods: Periods
  set: (p: Periods) => void
  close: () => void
}) {
  const [next, update] = useState(periods)
  const valid = validWindows(next)
  return (
    <Modal title="Compare periods" close={close}>
      <p>
        Choose two date ranges, inclusive of both days. Presets end on the latest recorded set for this lift.
      </p>
      <div className={s.presets}>
        {[4, 8, 12, 0].map((w) => (
          <button key={w} onClick={() => update(ranges(lift.sets, w))}>
            {w ? w + ' weeks' : 'Split history'}
          </button>
        ))}
      </div>
      {windows.map((period) => (
        <fieldset key={period}>
          <legend>
            <i className={s[period]} />
            {label(period)}
          </legend>
          <div>
            {(['start', 'end'] as const).map((endpoint) => (
              <label key={endpoint}>
                {endpoint === 'start' ? 'From' : 'Through'}
                <input
                  type="date"
                  value={next[period][endpoint]}
                  onChange={(e) =>
                    update({ ...next, [period]: { ...next[period], [endpoint]: e.target.value } })
                  }
                />
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      {!valid && (
        <p role="alert">Use complete dates with the earlier period ending before the later one starts.</p>
      )}
      <button
        className={s.apply}
        disabled={!valid}
        onClick={() => {
          set(next)
          close()
        }}
      >
        Apply periods <ArrowRight size={18} />
      </button>
    </Modal>
  )
}

interface ChartProps {
  marks: Marker[]
  unit: Unit
  inspect: (marker: Marker) => void
  match?: Match
  top?: Match
}

function Plot({ marks, unit, inspect, match, top }: ChartProps) {
  const el = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(700)
  const [focus, setFocus] = useState<Marker>()
  useEffect(() => {
    const observer = new ResizeObserver((entries) => setWidth(entries[0].contentRect.width))
    observer.observe(el.current!)
    return () => observer.disconnect()
  }, [])
  const h = width < 450 ? 244 : 328
  const x = scaleLinear()
    .domain([
      inUnit(Math.min(...marks.map((m) => m.kg)), unit),
      inUnit(Math.max(...marks.map((m) => m.kg)), unit),
    ])
    .range([34, width - 24])
  const y = scaleLinear()
    .domain([0, Math.max(...marks.map((m) => m.reps))])
    .range([h - 32, 33])
  const xy = (m: Marker) => x(inUnit(m.kg, unit))
  const path = line<Marker>()
    .x(xy)
    .y((m) => y(m.reps))
  const focusMark = focus && marks.includes(focus) ? focus : undefined
  const last = marks.filter((m) => m.frontier && m.period === 'later')
  const coords = new Map<string, Marker[]>()
  for (const m of marks) {
    const key = m.kg + '-' + m.reps
    const stack = coords.get(key) ?? []
    stack.push(m)
    coords.set(key, stack)
  }
  const points = [...coords.values()].sort(
    (a, b) => Number(a.some((m) => m.frontier)) - Number(b.some((m) => m.frontier)),
  )
  const flags = match ? (top && top !== match ? [match, top] : [match]) : []
  return (
    <div ref={el} className={s.plot}>
      {flags.length > 0 && (
        <div className={s.flags} aria-live="polite">
          {flags.map((m, i) => (
            <button
              key={m.kg}
              onClick={() => inspect(m.later)}
              aria-label={
                'Inspect ' +
                formatLoad(m.kg, unit) +
                ' ' +
                unit +
                ' · ' +
                m.earlier.reps +
                ' to ' +
                count(m.later.reps, 'rep')
              }
            >
              <span>
                {formatLoad(m.kg, unit)} {unit} · {i === 1 || m === top ? 'heaviest shared' : 'best reps'}
              </span>
              <strong>
                {m.delta === 0 ? (
                  'Still ' + count(m.later.reps, 'rep')
                ) : (
                  <>
                    {m.earlier.reps} <ArrowRight size={19} aria-hidden /> {count(m.later.reps, 'rep')}
                  </>
                )}
              </strong>
            </button>
          ))}
        </div>
      )}
      <div className={s.canvas}>
        <svg
          width="100%"
          height={h}
          viewBox={'0 0 ' + width + ' ' + h}
          role="group"
          aria-label="Repetitions by load. Select any point to view the recorded sets."
        >
          <rect
            width={width}
            height={h}
            fill="transparent"
            onClick={(event) => {
              // A near miss should still select the nearest real point, never a line value.
              const bounds = event.currentTarget.getBoundingClientRect()
              const px = event.clientX - bounds.left,
                py = event.clientY - bounds.top
              let radius = 22
              let found: Marker | undefined
              for (const m of marks) {
                const distance = Math.hypot(xy(m) - px, y(m.reps) - py)
                if (distance < radius) {
                  found = m
                  radius = distance
                }
              }
              if (found) inspect(found)
            }}
          />
          <defs>
            <linearGradient id="atlas-shade" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#4459ee" stopOpacity=".13" />
              <stop offset="100%" stopColor="#4459ee" stopOpacity=".015" />
            </linearGradient>
          </defs>
          <text x={0} y={12} className={s.axis}>
            Reps
          </text>
          {y
            .ticks(5)
            .filter(Number.isInteger)
            .map((v) => (
              <g key={v}>
                <line y1={y(v)} y2={y(v)} x1={34} x2={width - 21} stroke="#e1e5ec" />
                <text x={18} y={y(v) + 4} textAnchor="end">
                  {v}
                </text>
              </g>
            ))}
          {x.ticks(Math.max(2, Math.floor(width / 70))).map((v) => (
            <g key={v}>
              <line x1={x(v)} x2={x(v)} y1={33} y2={h - 32} stroke="#e1e5ec" strokeDasharray="3 4" />
              <text x={x(v)} y={h - 10} textAnchor="middle">
                {v}
              </text>
            </g>
          ))}
          {last.length > 1 && (
            <path
              d={path(last) + ' L' + xy(last.at(-1)!) + ' ' + y(0) + ' L' + xy(last[0]) + ' ' + y(0) + ' Z'}
              fill="url(#atlas-shade)"
            />
          )}
          {match && (
            <g>
              <rect
                x={xy(match.earlier) - 12}
                width={24}
                y={20}
                height={h - 52}
                rx={12}
                fill="#3348ee"
                opacity=".06"
              />
              <line
                x1={xy(match.earlier)}
                x2={xy(match.later)}
                y1={y(match.earlier.reps)}
                y2={y(match.later.reps)}
                stroke="#2533bc"
                strokeWidth={2}
              />
            </g>
          )}
          {flags.map((m, i) => {
            const px = xy(m.later)
            const py = y(Math.max(m.earlier.reps, m.later.reps))
            const sx = flags.length === 1 ? width / 2 : i ? width * 0.75 : width * 0.25
            return (
              <path
                key={m.kg}
                d={'M' + sx + ' 0 V7 H' + px + ' V' + (py - 10)}
                fill="none"
                stroke={i ? '#6b7899' : '#223acb'}
                strokeDasharray={i ? '3 3' : undefined}
                strokeWidth={1.5}
                pointerEvents="none"
              />
            )
          })}
          {windows.map((period) => (
            <path
              key={period}
              d={path(marks.filter((m) => m.frontier && m.period === period)) ?? ''}
              fill="none"
              stroke={period === 'earlier' ? '#c55c2d' : '#354bea'}
              strokeWidth={2.6}
              strokeDasharray={period === 'earlier' ? '6 6' : 'none'}
            />
          ))}
          {points.map((group) => {
            const m = group[group.length - 1]
            const selected = m.kg === match?.kg && group.some((p) => p === match.earlier || p === match.later)
            const dim = group.every((p) => !p.frontier)
            const tags = group.map((p) => label(p.period)).join(' and ')
            const name = tags + ' · ' + formatLoad(m.kg, unit) + ' ' + unit + ' × ' + count(m.reps, 'rep')
            return (
              <g
                className={s.point}
                transform={'translate(' + xy(m) + ' ' + y(m.reps) + ')'}
                key={m.kg + '-' + m.reps}
                role="button"
                aria-label={name}
                tabIndex={0}
                onMouseEnter={() => setFocus(m)}
                onMouseLeave={() => setFocus(undefined)}
                onFocus={() => setFocus(m)}
                onBlur={() => setFocus(undefined)}
                onClick={() => {
                  setFocus(undefined)
                  inspect(m)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    inspect(m)
                  }
                }}
              >
                <circle r={width < 480 ? 8 : 10} fill="transparent" className={s.ring} />
                {selected && <circle r={10} fill="white" stroke="#bec7d7" />}
                {group.map((p) => (
                  <circle
                    key={p.period}
                    r={p.period === 'earlier' && group.length === 2 ? 7 : p.frontier ? 5 : 3.5}
                    fill={p.period === 'earlier' ? 'white' : '#354bea'}
                    stroke={p.period === 'earlier' ? '#c55c2d' : 'white'}
                    strokeWidth={dim ? 1.4 : 2.4}
                    opacity={p.frontier || selected ? 1 : 0.58}
                  />
                ))}
              </g>
            )
          })}
        </svg>
        <span>Load ({unit})</span>
        {focusMark && (
          <div
            className={s.hint}
            style={{
              top: Math.max(0, y(focusMark.reps) - 52),
              left: Math.max(0, Math.min(width - 142, xy(focusMark) - 71)),
            }}
          >
            {formatLoad(focusMark.kg, unit)} {unit} × {count(focusMark.reps, 'rep')}
          </div>
        )}
      </div>
    </div>
  )
}

function DataTable({ marks, inspect, unit }: ChartProps) {
  return (
    <div className={s.table}>
      <table>
        <caption>Recorded sets by load and period</caption>
        <thead>
          <tr>
            <th>{unit}</th>
            <th>Reps</th>
            <th>Period</th>
            <th>Sources</th>
          </tr>
        </thead>
        <tbody>
          {marks.map((m) => (
            <tr key={[m.period, m.kg, m.reps].join('-')}>
              <td>{formatLoad(m.kg, unit)}</td>
              <td>{m.reps}</td>
              <td>
                <i className={s[m.period]} />
                {label(m.period)}
                {m.frontier ? ' ★' : ''}
              </td>
              <td>
                <button onClick={() => inspect(m)}>
                  {count(m.observations.length, 'set')} <ChevronRight size={14} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Comparison({
  matches,
  match,
  unit,
  inspect,
  change,
}: {
  matches: Match[]
  match: Match
  unit: Unit
  inspect: (m: Marker) => void
  change: (kg: number) => void
}) {
  const top = matches.at(-1)!
  return (
    <aside className={s.insight}>
      <div className={s.detail}>
        <Contours />
        <label>
          Best set at
          <span>
            <strong>
              {formatLoad(match.kg, unit)} {unit}
            </strong>
            <ChevronDown size={17} />
            <select
              aria-label="Compare a matched load"
              value={match.kg}
              onChange={(e) => change(Number(e.target.value))}
            >
              {matches.map((m) => (
                <option key={m.kg} value={m.kg}>
                  {formatLoad(m.kg, unit)} {unit}
                </option>
              ))}
            </select>
          </span>
        </label>
        <div aria-live="polite" className={s.stat}>
          <b>{match.delta === 0 ? '±0' : signed(match.delta)}</b>{' '}
          {Math.abs(match.delta) === 1 ? 'rep' : 'reps'}
        </div>
        <div className={s.bars}>
          {windows.map((period) => {
            const point = match[period]
            return (
              <button key={period} onClick={() => inspect(point)}>
                <span>{label(period)}</span>
                <span>
                  <span
                    style={{
                      width: (100 * point.reps) / Math.max(match.earlier.reps, match.later.reps) + '%',
                    }}
                  />
                </span>
                <strong>{point.reps}</strong>
                <b className={s.sr}>Inspect {period} best set</b>
                <ArrowUpRight size={15} />
              </button>
            )
          })}
        </div>
      </div>
      <div className={s.result}>
        <span className={s.overline}>Heaviest shared load</span>
        <p>
          {top.delta === 0 ? (
            <>
              Your best at{' '}
              <strong>
                {formatLoad(top.kg, unit)} {unit}
              </strong>{' '}
              held steady at {count(top.earlier.reps, 'rep')}.
            </>
          ) : (
            <>
              At your heaviest shared load of{' '}
              <strong>
                {formatLoad(top.kg, unit)} {unit}
              </strong>
              , your best went from {top.earlier.reps} to {count(top.later.reps, 'rep')}.
            </>
          )}
        </p>
        <button onClick={() => inspect(top.later)}>
          View top set <ArrowUpRight size={16} />
        </button>
      </div>
    </aside>
  )
}

function Explorer({ lift, unit }: { lift: Lift; unit: Unit }) {
  const [periods, setPeriods] = useState(() => ranges(lift.sets, 8))
  const [selected, selectLoad] = useState<number>()
  const [modal, open] = useState<'dates' | 'info' | Marker>()
  const [table, setTable] = useState(false)
  const chart = useRef<HTMLElement>(null)
  const { marks, matches, best } = useMemo(() => atlas(lift.sets, periods), [lift, periods])
  const match = matches.find((m) => m.kg === selected) ?? [...matches].sort((a, b) => b.delta - a.delta)[0]
  const chartProps = { unit, marks, match, top: matches.at(-1), inspect: open }
  const close = () => open(undefined)
  const year = periods.earlier.start.slice(0, 4) !== periods.later.end.slice(0, 4)
  return (
    <>
      <div className={s.layout}>
        <section ref={chart} className={s.chart}>
          <div className={s.chartHeader}>
            <h2>
              Strength frontier{' '}
              <button onClick={() => open('info')} aria-label="How to read the frontier">
                <CircleHelp size={17} />
              </button>
            </h2>
            <div className={s.toggle}>
              <button aria-label="Map" aria-pressed={!table} onClick={() => setTable(false)}>
                <ChartNoAxesCombined size={16} />
                <span>Map</span>
              </button>
              <button aria-label="Table" aria-pressed={table} onClick={() => setTable(true)}>
                <Table2 size={16} />
                <span>Table</span>
              </button>
            </div>
          </div>
          <button className={s.periods} onClick={() => open('dates')}>
            <b className={s.sr}>Change date ranges</b>
            {windows.map((period) => (
              <span key={period}>
                <i className={s[period]} />
                {date(periods[period].start, year)} – {date(periods[period].end, year)}
              </span>
            ))}
            <CalendarDays size={16} />
          </button>
          {!marks.length ? (
            <div className={s.empty}>
              No eligible sets in either period. <button onClick={() => open('dates')}>Change dates</button>
            </div>
          ) : table ? (
            <DataTable {...chartProps} />
          ) : (
            <Plot {...chartProps} />
          )}
          <p className={s.help}>
            {table
              ? '★ marks frontier sets. Choose a source to inspect its workout.'
              : 'Tap a point to see the workout. Rings show earlier sets, dots show later ones.'}
          </p>
        </section>
        {match ? (
          <Comparison matches={matches} match={match} unit={unit} inspect={open} change={selectLoad} />
        ) : (
          <aside className={s.noMatch}>
            <h2>No shared loads</h2>
            <p>
              {!best.earlier.size || !best.later.size
                ? 'One or both periods have no recorded working sets.'
                : 'Each period has different working weights.'}{' '}
              Pick wider date ranges to compare best reps at the same weight.
            </p>
            <button onClick={() => open('dates')}>
              Compare periods <CalendarDays size={16} />
            </button>
          </aside>
        )}
      </div>
      {match && (
        <section className={s.matches}>
          <h2>
            Matched loads <span>Change in best reps</span>
          </h2>
          <div>
            {matches.map((m) => (
              <button
                key={m.kg}
                aria-pressed={m === match}
                onClick={() => {
                  selectLoad(m.kg)
                  const group = chart.current
                  if (group && group.getBoundingClientRect().top < -60)
                    group.scrollIntoView({ block: 'start' })
                }}
              >
                <span>
                  {formatLoad(m.kg, unit)} {unit}
                </span>
                <strong>{signed(m.delta)}</strong>
              </button>
            ))}
          </div>
        </section>
      )}
      {modal === 'dates' && (
        <DatePicker
          lift={lift}
          periods={periods}
          set={(p) => {
            setPeriods(p)
            selectLoad(undefined)
          }}
          close={close}
        />
      )}
      {modal === 'info' && (
        <Modal title="Reading your map" close={close}>
          <p>
            Higher means more reps. Further right means more weight. Each line joins the sets no other set in
            that period beats on either measure while matching or beating the other.
          </p>
          <p>
            Only points are observations. The space between them makes no prediction. Fainter points are other
            recorded sets. A ring around a blue dot means both periods share that result.
          </p>
          <p>
            Matched loads compare the highest rep count at exactly the same recorded weight. Display values
            round to two decimals. The calculation uses the original weights.
          </p>
          <p>
            Warm-ups and sets without positive loads and whole reps are excluded. Dates follow this device’s
            time zone. Each exercise template has its own map.
          </p>
        </Modal>
      )}
      {typeof modal === 'object' && (
        <Modal
          title={formatLoad(modal.kg, unit) + ' ' + unit + ' × ' + count(modal.reps, 'rep')}
          close={close}
        >
          <p>{lift.title} · Recorded sets</p>
          {[modal, ...marks.filter((m) => m !== modal && m.kg === modal.kg && m.reps === modal.reps)].map(
            (point) => (
              <section className={s.sources} key={point.period}>
                <h3>
                  <i className={s[point.period]} />
                  {label(point.period)} {point.frontier ? 'frontier' : ''}
                </h3>
                {point.observations.map(({ workout, ordinal, exercise, date: d, kind }) => (
                  <div key={workout.id + ':' + exercise + ':' + ordinal}>
                    <b>{workout.title}</b>
                    <span>
                      {date(d, true)} · Exercise {exercise + 1} · Set {ordinal + 1} · {kind}
                    </span>
                    <span>
                      {workout.exercises[exercise].title} · {point.kg} kg × {point.reps}
                    </span>
                  </div>
                ))}
              </section>
            ),
          )}
          {matches.some((m) => m.kg === modal.kg) && (
            <button
              className={s.apply}
              onClick={() => {
                selectLoad(modal.kg)
                close()
              }}
            >
              Compare this load <ArrowRight size={17} />
            </button>
          )}
        </Modal>
      )}
    </>
  )
}

export default function RepAtlas({ controls, workouts }: AppProps) {
  const lifts = useMemo(() => indexHistory(workouts), [workouts])
  const [id, setId] = useState('')
  const [unit, setUnit] = useState<Unit>('kg')
  const lift = lifts.find((l) => l.id === id) ?? lifts[0]
  const title = (l: Lift) =>
    l.title + (lifts.some((t) => t !== l && t.title === l.title) ? ' · ' + l.id.slice(-6) : '')
  return (
    <div className={s.app}>
      <header>
        <div className={s.wrap}>
          <div className={s.brand}>
            <Contours logo />
            Rep Atlas
          </div>
          {controls}
        </div>
      </header>
      <main className={s.wrap}>
        {lift ? (
          <>
            <div className={s.toolbar}>
              <div className={s.heading}>
                <span className={s.overline}>Exercise · {count(lift.sets.length, 'working set')}</span>
                <h1>
                  {title(lift)}
                  <ChevronDown aria-hidden="true" />
                  <select value={lift.id} onChange={(e) => setId(e.target.value)} aria-label="Exercise">
                    {lifts.map((l) => (
                      <option key={l.id} value={l.id}>
                        {title(l)}
                      </option>
                    ))}
                  </select>
                </h1>
              </div>
              <div className={s.toggle}>
                {(['kg', 'lb'] as const).map((u) => (
                  <button key={u} aria-pressed={unit === u} onClick={() => setUnit(u)}>
                    {u}
                  </button>
                ))}
              </div>
            </div>
            <Explorer key={lift.id} lift={lift} unit={unit} />
          </>
        ) : (
          <div className={s.empty}>
            <h1>No weighted sets to map yet</h1>
            <p>Log a working set with a positive weight and reps in Hevy, or explore the labeled sample.</p>
          </div>
        )}
      </main>
    </div>
  )
}

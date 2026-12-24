import { useState } from 'react'
import {
  ArrowUpRight,
  ChevronRight,
  ChevronLeft,
  Plus,
  PencilLine,
  X,
  ArrowDownRight,
  Equal,
} from 'lucide-react'
import { formatLoad, inUnit, toKg, type AppProps, type Unit } from '../../packages/core/types'
import { shortDate } from '../../packages/training/history'
import { weighIns } from './sample'
import { ledger, best, calculate, type Convention, type Metric } from './ledger'
import s from './ledger.module.css'
const titles = { total: 'System load', added: 'Added weight', relative: 'Relative load' }
const metrics = Object.keys(titles) as Metric[]
const round = (x: number) => Number(x.toFixed(2))

function Movement({ dip }: { dip: boolean }) {
  return (
    <svg viewBox="0 0 190 165" aria-hidden className={s.art}>
      <circle cx="95" cy="81" r="73" fill="#ccfc54" />
      <g fill="none" stroke="#0e1a19" strokeLinecap="round" strokeLinejoin="round">
        {dip ? (
          <>
            <path d="M15 80H65M125 80H175M38 80v78M152 80v78" strokeWidth="7" />
            <path d="M43 79L57 39L77 45M147 79L133 39L113 45" strokeWidth="14" />
          </>
        ) : (
          <>
            <path d="M12 21H178" strokeWidth="7" />
            <path d="M46 21L60 63L82 52M144 21L130 63L108 52" strokeWidth="14" />
          </>
        )}
        <circle cx="95" cy={dip ? 22 : 31} r="13" fill="#0e1a19" />
        <path fill="#0e1a19" d={dip ? 'M67 44Q95 26 123 44L110 78H80Z' : 'M64 57Q95 34 126 57L109 90H81Z'} />
        <path
          d={
            dip
              ? 'M85 78L78 112L58 139M105 78L112 112L132 139'
              : 'M85 90L72 128L77 154M105 90L118 128L113 154'
          }
          strokeWidth="15"
        />
        <path d="M82 85L95 123L108 85" strokeWidth="4" />
        <circle cx="95" cy="132" r="16" strokeWidth="8" />
      </g>
    </svg>
  )
}
export default function App({ workouts, mode, controls }: AppProps) {
  const groups = ledger(workouts)
  const [group, choose] = useState(0)
  const attempts = groups[group] ?? []
  const reps = [...new Set(attempts.map((a) => a.set.reps))].sort((a, b) => a - b)
  const [target, setReps] = useState<number>()
  const count = target ?? reps[0]
  const [confirmed, confirm] = useState(mode === 'sample')
  const [convention, select] = useState<Convention>('added')
  const [unit, units] = useState<Unit>('kg')
  const [masses, save] = useState<Record<string, number>>(() =>
    mode === 'sample' ? Object.fromEntries(workouts.map((w, i) => [w.id, weighIns[i]])) : {},
  )
  const [metric, switchTo] = useState<Metric>('total')
  const [selected, pick] = useState<number>()
  const [compare, showComparison] = useState(false)
  const [edit, editing] = useState(false)
  const [draft, input] = useState('')
  const [error, report] = useState('')
  const name = attempts[0]?.exercise.title
  const rows = best(attempts, count).map((a) => {
    const body = masses[a.session.id]
    const kg = a.set.weight_kg
    const invalid = body !== undefined && convention === 'total' && body > kg
    return {
      ...a,
      body,
      kg,
      invalid,
      ...(invalid ? { added: null, total: null, relative: null } : calculate(kg, body, convention)),
    }
  })
  const i = selected ?? rows.length - 1
  const current = rows[i]
  const number = (x: number) => (metric === 'relative' ? round(x) : round(inUnit(x, unit)))
  const suffix = metric === 'relative' ? '× BW' : unit
  const comparable = rows.filter((a) => a[metric] !== null)
  const first = comparable.at(0)?.[metric],
    last = comparable.at(-1)?.[metric]
  const change =
    first != null && last != null && comparable.length > 1
      ? round(metric === 'relative' ? last - first : inUnit(last - first, unit))
      : null
  const values = comparable.map((a) => a[metric]!)
  const high = values.length ? Math.max(...values) : null
  function reset() {
    pick(undefined)
    editing(false)
    report('')
  }
  function open() {
    input(current.body ? formatLoad(current.body, unit) : '')
    editing(true)
    report('')
  }
  function update() {
    const v =
      current.body && draft === formatLoad(current.body, unit) ? current.body : toKg(Number(draft), unit)
    if (!Number.isFinite(v) || v <= 0 || v > 600) return report('Enter a positive body mass in ' + unit + '.')
    if (convention === 'total' && v > current.kg + 0.00001)
      return report('Body mass exceeds the recorded total. Check how you logged this set.')
    save({ ...masses, [current.session.id]: v })
    editing(false)
  }
  return (
    <div className={s.page}>
      <header>
        <strong>
          <span className={s.logo}>G</span> Gravity Ledger
        </strong>
        {controls}
      </header>
      <main>
        <aside>
          <span className={s.label}>Weighted calisthenics</span>
          <Movement dip={/dip/i.test(name)} />
          {!attempts.length ? (
            <h1>No pull-ups or dips found</h1>
          ) : (
            <>
              <label>
                Movement
                <select
                  value={group}
                  onChange={(e) => {
                    choose(+e.target.value)
                    setReps(undefined)
                    reset()
                    confirm(false)
                  }}
                >
                  {groups.map((g, n) => (
                    <option value={n} key={n}>
                      {g[0].exercise.title}
                    </option>
                  ))}
                </select>
              </label>
              <div className={s.pair}>
                <label>
                  Match reps
                  <select
                    value={count}
                    onChange={(e) => {
                      setReps(+e.target.value)
                      reset()
                    }}
                  >
                    {reps.map((n) => (
                      <option value={n} key={n}>
                        {n} reps
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Display
                  <select
                    value={unit}
                    onChange={(e) => {
                      units(e.target.value as Unit)
                      editing(false)
                    }}
                  >
                    <option>kg</option>
                    <option>lb</option>
                  </select>
                </label>
              </div>
              <label>
                Hevy weight means
                <select
                  value={convention}
                  onChange={(e) => {
                    select(e.target.value as Convention)
                    editing(false)
                    confirm(false)
                  }}
                >
                  <option value="added">Added weight only</option>
                  <option value="total">Total including body</option>
                </select>
              </label>
              <label className={s.check}>
                <input type="checkbox" checked={confirmed} onChange={(e) => confirm(e.target.checked)} />
                These are strict, unassisted sets with the same grip and logging convention.
              </label>
            </>
          )}
          <p>Keep grip and technique consistent. Assisted and machine variations are excluded.</p>
        </aside>
        {!current || !confirmed ? (
          <div className={s.guide}>
            <h2>{current ? 'Confirm the movement' : 'Start with a weighted set'}</h2>
            <p>
              {current
                ? 'Check the movement and weight convention before comparing attempts.'
                : 'Use recorded weights and reps for strict pull-ups or dips. Add your body mass for each date to see the full load.'}
            </p>
          </div>
        ) : (
          <section className={s.results}>
            <div className={s.tabs}>
              {metrics.map((m) => (
                <button key={m} aria-pressed={metric === m} onClick={() => switchTo(m)}>
                  {titles[m]}
                </button>
              ))}
            </div>
            <button className={s.compare} aria-expanded={compare} onClick={() => showComparison(!compare)}>
              {compare ? 'Hide records' : 'Compare records'} <ArrowUpRight size={16} />
            </button>
            {compare && (
              <div className={s.records}>
                {metrics.map((m) => {
                  const matched = rows.filter((r) => r[m] != null).sort((a, b) => b[m]! - a[m]!)
                  const winner = matched.at(0)
                  return (
                    <div key={m}>
                      {titles[m]}
                      <strong>
                        {winner
                          ? m === 'relative'
                            ? round(winner[m]!) + ' × BW'
                            : formatLoad(winner[m]!, unit) + ' ' + unit
                          : '—'}
                      </strong>
                      {winner ? shortDate(winner.session.start_time) : 'Needs mass'}
                    </div>
                  )
                })}
              </div>
            )}
            <div className={s.head}>
              <div>
                <div className={s.label}>Best at {count} reps</div>
                <h1>
                  {high === null ? '—' : number(high)} <small>{suffix}</small>
                </h1>
              </div>
              {change !== null && (
                <div className={s.delta}>
                  <strong>
                    {change > 0 ? <ArrowUpRight /> : change < 0 ? <ArrowDownRight /> : <Equal />}
                    {change > 0 ? '+' : ''}
                    {change} {suffix}
                  </strong>
                  <span>First to latest</span>
                </div>
              )}
            </div>
            <div className={s.legend}>
              {metric === 'total' && <span>Body mass</span>}
              <span>{metric === 'relative' ? 'System load ÷ body mass' : 'Added weight'}</span>
            </div>
            <div className={s.chart} aria-label="Matched attempts">
              {rows.map((r, j) => {
                const v = r[metric]
                return (
                  <button
                    aria-pressed={i === j}
                    key={r.session.id}
                    aria-label={
                      shortDate(r.session.start_time) +
                      ' ' +
                      (v === null ? 'add body mass' : number(v) + ' ' + suffix)
                    }
                    onClick={() => {
                      pick(j)
                      editing(false)
                    }}
                  >
                    <div className={s.bar}>
                      <b>{v === null ? <Plus size={16} /> : number(v)}</b>
                      <div
                        style={{
                          height: v === null ? '8%' : Math.max(2, (v / Math.max(high ?? 1, 0.01)) * 83) + '%',
                        }}
                        className={v === null ? s.unknown : s.loaded}
                      >
                        {metric === 'total' && r.total !== null && (
                          <div style={{ height: (100 * r.body) / r.total + '%' }} />
                        )}
                      </div>
                    </div>
                    <span>
                      {new Date(r.session.start_time).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </button>
                )
              })}
            </div>
            <div className={s.detail}>
              <div className={s.row}>
                <button
                  disabled={!i}
                  onClick={() => {
                    pick(i - 1)
                    editing(false)
                  }}
                  aria-label="Previous attempt"
                >
                  <ChevronLeft />
                </button>
                <span>{shortDate(current.session.start_time)}</span>
                <button
                  disabled={i === rows.length - 1}
                  onClick={() => {
                    pick(i + 1)
                    editing(false)
                  }}
                  aria-label="Next attempt"
                >
                  <ChevronRight />
                </button>
              </div>
              <div className={s.source}>
                {current.session.title} · Set {current.set.index + 1} · {count} reps at{' '}
                {formatLoad(current.kg, unit)} {unit} logged
              </div>
              {current.invalid ? (
                <p role="alert">
                  Body mass exceeds this logged total. Check your convention or correct the weigh-in.
                </p>
              ) : (
                <div className={s.sum}>
                  <span>
                    Body mass<b>{current.body ? formatLoad(current.body, unit) : '—'}</b>
                  </span>
                  +
                  <span>
                    Added<b>{current.added === null ? '—' : formatLoad(current.added, unit)}</b>
                  </span>
                  =
                  <span>
                    System
                    <b>
                      {current.total === null ? '—' : formatLoad(current.total, unit)} {unit}
                    </b>
                  </span>
                </div>
              )}
              {edit ? (
                <form
                  onSubmit={(event) => {
                    event.preventDefault()
                    update()
                  }}
                >
                  <label>
                    Body mass on {shortDate(current.session.start_time)} ({unit})
                    <input
                      autoFocus
                      type="number"
                      step="any"
                      min="0"
                      required
                      value={draft}
                      onChange={(e) => input(e.target.value)}
                    />
                  </label>
                  <button>Save</button>
                  <button aria-label="Cancel" type="button" onClick={() => editing(false)}>
                    <X size={18} />
                  </button>
                  {error && <span role="alert">{error}</span>}
                </form>
              ) : (
                <div className={s.options}>
                  <button onClick={open}>
                    <PencilLine size={15} />
                    {current.body ? 'Edit weigh-in' : 'Add weigh-in'}
                  </button>
                  {current.body && (
                    <button
                      onClick={() => {
                        const next = { ...masses }
                        delete next[current.session.id]
                        save(next)
                      }}
                    >
                      Remove
                    </button>
                  )}
                </div>
              )}
            </div>
            <p className={s.caption}>
              Best matching set per session. {comparable.length} of {rows.length} attempts have enough data
              for this view. Weigh-ins stay on this page and clear on reload. Total load alone cannot measure
              technique or strength.
            </p>
          </section>
        )}
      </main>
    </div>
  )
}

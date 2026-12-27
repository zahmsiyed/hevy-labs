import { useState } from 'react'
import { ArrowRight, ArrowUpRight, ChevronDown, Dumbbell, X, Check, MoveUpRight } from 'lucide-react'
import type { AppProps, Unit } from '../../packages/core/types'
import { formatLoad, inUnit, toKg } from '../../packages/core/types'
import { attempts, byExercise, shortDate } from '../../packages/training/history'
import { jump, evidence } from './analysis'
import s from './increment.module.css'

function Bells({ wide }: { wide: boolean }) {
  return (
    <svg viewBox="0 0 220 130" aria-hidden="true" className={s.weights}>
      <g transform="rotate(-14 110 65)" stroke="currentColor" strokeWidth="3" strokeLinejoin="round">
        <rect x="10" y="57" width="200" height="16" fill="#fff" rx="3" />
        <path strokeWidth="1.5" d="M12 62h196" />
        {[-1, 1].map((sign) => (
          <g key={sign} transform={`translate(${110 + sign * (wide ? 78 : 49)} 65) scale(${sign} 1)`}>
            <rect x="16" y="-11" width={wide ? 7 : 25} height="22" fill="currentColor" rx="2" />
            <rect
              x="-10"
              y={wide ? -43 : -35}
              width="25"
              height={wide ? 86 : 70}
              rx="6"
              fill="currentColor"
            />
            <rect
              x="-14"
              y={wide ? -43 : -35}
              width="18"
              height={wide ? 86 : 70}
              rx="5"
              fill={wide ? '#c5e8ff' : '#ffbaa0'}
            />
            <rect x="9" y="-26" width="18" height="52" fill="currentColor" rx="4" />
            <rect x="9" y="-26" width="12" height="52" fill="white" rx="3" />
            {!wide && <path d="M-35 8v-16m-4 16v-16m-4 16v-16" strokeWidth="1.5" />}
          </g>
        ))}
      </g>
    </svg>
  )
}
interface Setup {
  group: number
  current: string
  next: string
  currentUnit: Unit
  nextUnit: Unit
  side: boolean | null
}
export default function App({ workouts, controls, mode }: AppProps) {
  const groups = byExercise(attempts(workouts).filter((a) => a.set.weight_kg > 0))
  const [unit, setUnit] = useState<Unit>('kg')
  function initial(n: number): Setup {
    const row = groups[n].at(-1)!
    const current = String(row.set.weight_kg)
    return {
      group: n,
      currentUnit: 'kg',
      nextUnit: 'kg',
      current,
      next: mode === 'sample' ? String(row.set.weight_kg + 2.5) : '',
      side: mode === 'sample' ? /dumbbell/i.test(row.exercise.title) : null,
    }
  }
  const [inputs, update] = useState<Setup[]>(() => groups.slice(0, 2).map((_, i) => initial(i)))
  const [index, select] = useState(0)
  const [target, plan] = useState('')
  const [saved, save] = useState('')
  const [intermediate, smaller] = useState('')
  const [all, expand] = useState(false)
  // Store the typed quantity with its original unit. Never convert back from a rounded label.
  const panels = inputs.map((p) => ({
    ...p,
    current: p.current
      ? p.currentUnit === unit
        ? p.current
        : formatLoad(toKg(+p.current, p.currentUnit), unit)
      : '',
    next: p.next ? (p.nextUnit === unit ? p.next : formatLoad(toKg(+p.next, p.nextUnit), unit)) : '',
  }))
  const previous = panels[index]
  const history = previous ? groups[previous.group] : []
  const current = Number(previous?.current)
  const next = Number(previous?.next)
  const source = inputs[index]
  const now = source ? evidence(history, +source.current, source.currentUnit) : [],
    later = source ? evidence(history, +source.next, source.nextUnit) : []

  const name = (n: number) => groups[n][0].exercise.title
  function reset() {
    plan('')
    save('')
    smaller('')
    expand(false)
  }
  function patch(i: number, delta: Partial<Setup>) {
    update(inputs.map((p, j) => (i === j ? { ...p, ...delta } : p)))
    select(i)
    reset()
  }
  function switchUnit(u: Unit) {
    if (u === unit) return
    setUnit(u)
    reset()
  }
  const validReps = Number.isSafeInteger(+target) && +target > 0
  const validIntermediate = intermediate === '' || (+intermediate > current && +intermediate < next)
  const chosen = intermediate ? +intermediate : current
  const totals = inputs.map((p) =>
    p.side === null
      ? null
      : jump(inUnit(toKg(+p.current, p.currentUnit), unit), inUnit(toKg(+p.next, p.nextUnit), unit)),
  )
  const result = totals[index]
  const peak = Math.max(...totals.map((r) => r?.percent ?? 0), 1)
  const scale = Math.ceil(peak / 10) * 10
  const maxReps = Math.max(1, ...now.concat(later).map((t) => t.set.reps))
  const factor = totals[0] && totals[1] ? totals[0].percent / totals[1].percent : 0
  const suggested = previous?.side != null && now.length ? now[0].set.reps + 1 : undefined
  return (
    <div className={s.page}>
      <header>
        <strong>
          <span>
            <MoveUpRight />
          </span>
          The Missing Increment
        </strong>
        {controls}
      </header>
      <main>
        <div className={s.top}>
          <h1>
            How big is one step<span>?</span>
          </h1>
          <div className={s.units}>
            {(['kg', 'lb'] as const).map((u) => (
              <button key={u} aria-pressed={unit === u} onClick={() => switchUnit(u)}>
                {u}
              </button>
            ))}
          </div>
        </div>
        {!groups.length ? (
          <p>
            No weighted work sets with repetitions yet. Log at least one positive weight and rep count to
            compare jumps.
          </p>
        ) : (
          <>
            <div className={s.rulers}>
              {panels.map((p, i) => {
                const data = totals[i]
                return (
                  <button
                    key={i}
                    className={s.interval}
                    aria-pressed={i === index}
                    onClick={() => {
                      select(i)
                      if (index !== i) reset()
                      document.getElementById(data ? 'attempts' : 'loads')?.focus()
                    }}
                  >
                    <span>
                      {name(p.group)}
                      <small>
                        {p.current || '—'} → {p.next || '—'} {unit}
                        {p.side === null ? '' : p.side ? ' per hand' : ' total'}
                      </small>
                    </span>
                    <b>{data ? '+' + data.percent.toFixed(1) + '%' : 'Set loads'}</b>
                    <span className={s.track}>
                      <i style={{ width: ((data?.percent ?? 0) / scale) * 100 + '%' }} />
                    </span>
                  </button>
                )
              })}
              <div className={s.ticks}>
                {[0, 1, 2, 3, 4].map((n) => (
                  <span key={n}>{(scale * n) / 4}%</span>
                ))}
              </div>
            </div>
            {factor > 0 && Number.isFinite(factor) && (
              <p className={s.fact}>
                {Math.abs(factor - 1) < 0.001 ? (
                  'Both exercises have the same relative jump.'
                ) : (
                  <>
                    The jump for <b>{name(panels[factor > 1 ? 0 : 1].group)}</b> is{' '}
                    <b>{Math.max(factor, 1 / factor).toFixed(1)}×</b> as large relative to its starting
                    weight.
                  </>
                )}{' '}
                The gap alone can’t explain a plateau.
              </p>
            )}

            {result && (
              <div className={s.quick}>
                <span>
                  <b>{name(previous.group)}</b> ·{' '}
                  {now.length
                    ? 'Latest best at ' + current + ' ' + unit + ' was ' + now[0].set.reps + ' reps.'
                    : 'No matching set at this weight.'}{' '}
                  {later.length
                    ? 'At ' +
                      next +
                      ' ' +
                      unit +
                      ', you logged ' +
                      later[0].set.reps +
                      ' reps on ' +
                      shortDate(later[0].session.start_time) +
                      '.'
                    : 'No next-load record. A missing entry tells us nothing about failure.'}
                </span>
                <button
                  onClick={() => {
                    if (suggested && !target) plan(String(suggested))
                    document.getElementById('attempts')?.focus()
                  }}
                >
                  Review attempts &amp; {suggested ? 'try ' + suggested + ' reps' : 'set a target'}{' '}
                  <ArrowRight size={19} />
                </button>
              </div>
            )}
            <p id="loads" tabIndex={-1} className={s.intro}>
              Adjust the weights and confirm how each lift was logged.
            </p>
            <div className={s.grid}>
              {panels.map(({ group, current, next, side }, i) => {
                const r = totals[i]
                return (
                  <section key={i} className={s.panel}>
                    <label className={s.title}>
                      <select
                        aria-label={'Exercise ' + (i + 1)}
                        value={group}
                        onChange={(e) => patch(i, initial(+e.target.value))}
                      >
                        {groups.map((_, j) => (
                          <option
                            key={j}
                            disabled={panels.some((p, k) => i !== k && p.group === j)}
                            value={j}
                          >
                            {name(j)}
                          </option>
                        ))}
                      </select>
                      <ChevronDown />
                    </label>
                    <Bells wide={!side} />
                    <div className={s.inputs}>
                      <label>
                        Current ({unit})
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={current}
                          aria-label={'Current load ' + (i + 1)}
                          onChange={(e) => patch(i, { current: e.target.value, currentUnit: unit })}
                        />
                      </label>
                      <ArrowRight />
                      <label>
                        Next ({unit})
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={next}
                          placeholder="Enter load"
                          aria-label={'Next load ' + (i + 1)}
                          onChange={(e) => patch(i, { next: e.target.value, nextUnit: unit })}
                        />
                      </label>
                      <label>
                        Logged as
                        <select
                          value={side === null ? '' : side ? 'per' : 'both'}
                          aria-label={'Load convention ' + (i + 1)}
                          onChange={(e) => patch(i, { side: e.target.value === 'per' })}
                        >
                          <option value="" disabled>
                            Choose
                          </option>
                          <option value="per">Per hand</option>
                          <option value="both">Total</option>
                        </select>
                      </label>
                    </div>
                    <div className={s.formula}>
                      {r ? (
                        <>
                          <strong>
                            Gap · {+r.difference.toFixed(4)} {unit}
                            {side ? ' per hand' : ' total'}
                          </strong>
                          <div>{`(${next} − ${current}) ÷ ${current} × 100 ≈ ${r.percent.toFixed(1)}%`}</div>
                        </>
                      ) : side === null ? (
                        'Choose how you logged this weight.'
                      ) : (
                        'Use a positive current load and a higher next load.'
                      )}
                    </div>
                    <button
                      className={s.inspect}
                      aria-pressed={index === i}
                      onClick={() => {
                        select(i)
                        reset()
                        document.getElementById('attempts')?.focus()
                      }}
                    >
                      {index === i ? (
                        <>
                          <Check size={17} /> Selected for history
                        </>
                      ) : (
                        <>
                          Compare attempts <ArrowUpRight size={17} />
                        </>
                      )}
                    </button>
                  </section>
                )
              })}
            </div>
            <div className={s.bottom} id="attempts" tabIndex={-1}>
              <section>
                <h2>What you’ve tried</h2>
                <p>{name(previous.group)} · Best set per session</p>
                {result &&
                  [now, later].map((rows, n) => (
                    <div className={s.history} key={n}>
                      <div>
                        <strong>
                          {n ? next : current} {unit}
                        </strong>{' '}
                        <span>
                          {rows.length} logged {rows.length === 1 ? 'session' : 'sessions'}
                        </span>
                      </div>
                      {rows.length === 0 ? (
                        <p>No matching set logged. This does not count as a miss.</p>
                      ) : (
                        <ol>
                          {rows.slice(0, all ? undefined : 3).map((a) => (
                            <li key={a.session.id}>
                              <time>{shortDate(a.session.start_time)}</time>
                              <span
                                style={{
                                  width: Math.max(1, Math.min(100, (100 * a.set.reps) / maxReps)) + '%',
                                }}
                              />
                              <b>{a.set.reps} reps</b>
                            </li>
                          ))}
                        </ol>
                      )}
                    </div>
                  ))}
                {result && Math.max(now.length, later.length) > 3 && (
                  <button className={s.text} onClick={() => expand(!all)}>
                    {all ? 'Show latest' : 'All attempts'}
                  </button>
                )}
                {!result && <p>Set both weights above to see matching sessions.</p>}
              </section>
              <section>
                <h2>Next session</h2>
                {saved ? (
                  <div className={s.ticket}>
                    <Dumbbell />
                    <strong>{name(previous.group)}</strong>
                    <b>{saved}</b>
                    <p>
                      Match your usual technique and effort. See how it feels, then log the result in Hevy.
                    </p>
                    <button className={s.text} onClick={() => save('')}>
                      <X size={15} /> Change target
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      if (result && validReps && validIntermediate)
                        save(`${chosen} ${unit}${previous.side ? ' per hand' : ''} × ${target} reps`)
                    }}
                  >
                    <p>
                      {suggested
                        ? `Your latest best set at ${current} ${unit} was ${suggested - 1} reps. Try one more if comfortable, or test a smaller step.`
                        : 'Choose a manageable rep target or an intermediate weight available at your gym.'}
                    </p>
                    <div className={s.inputs}>
                      <label>
                        Rep target
                        <input
                          type="number"
                          min="1"
                          required
                          value={target}
                          onChange={(e) => plan(e.target.value)}
                          placeholder={suggested ? 'Try ' + suggested : 'Enter reps'}
                        />
                      </label>
                      <label>
                        Optional middle load ({unit})
                        <input
                          type="number"
                          step="any"
                          value={intermediate}
                          onChange={(e) => smaller(e.target.value)}
                          placeholder={'Keep ' + current}
                        />
                      </label>
                    </div>
                    {!validIntermediate && (
                      <p role="alert">
                        Choose a weight between {current} and {next} {unit}.
                      </p>
                    )}
                    <button className={s.save} disabled={!validReps || !validIntermediate || !result}>
                      Make target card <ArrowRight size={18} />
                    </button>
                  </form>
                )}
              </section>
            </div>
          </>
        )}
      </main>
    </div>
  )
}

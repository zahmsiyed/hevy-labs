import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Check,
  Download,
  FlaskConical,
  ListFilter,
  RotateCcw,
} from 'lucide-react'
import { formatLoad, type AppProps, type Unit } from '../../packages/core/types'
import { shortDate } from '../../packages/training/history'
import {
  collect,
  isoDay,
  limit,
  match,
  order,
  pairedMedian,
  threshold,
  trial,
  type Lift,
  type Pair,
  type Visit,
} from './analysis'
import s from './study.module.css'

const signed = (v: number) => (v > 0 ? '+' + v : String(v).replace('-', '−'))
const position = (n: number) => (n === 1 ? 'First' : 'Position ' + n)
const reps = (n: number) => (Math.abs(n) === 1 ? 'rep' : 'reps')
const label = (kg: number, unit: Unit) => formatLoad(kg, unit) + ' ' + unit

function Logo() {
  return (
    <span className={s.logo}>
      <svg width="43" height="34" viewBox="0 0 43 34" fill="none" aria-hidden="true">
        <path d="M4 20C7 5 16 3 22 10L26 19C30 26 35 24 39 14" stroke="currentColor" strokeWidth="5" />
        <rect
          x="1"
          y="17"
          width="11"
          height="11"
          rx="1"
          fill="#d6ff62"
          stroke="currentColor"
          strokeWidth="2.6"
        />
        <circle cx="36" cy="10" r="5.5" fill="#a598ff" stroke="currentColor" strokeWidth="2.6" />
      </svg>
      First Dibs
    </span>
  )
}

function Source({ visit, unit }: { visit: Visit; unit: Unit }) {
  return (
    <section>
      <strong>
        {position(visit.position)} · {visit.reps} {reps(visit.reps)}
      </strong>
      <span>
        {shortDate(visit.session.start_time)} · {label(visit.load, unit)}
      </span>
      <span>
        {visit.session.title || 'Untitled session'}
        {visit.rpe != null ? ' · RPE ' + visit.rpe : ''}
      </span>
    </section>
  )
}

function FeaturedPair({ pair, unit }: { pair: Pair; unit: Unit }) {
  const [selected, choose] = useState<Visit>()
  const maximum = Math.max(pair.early.reps, pair.late.reps)
  return (
    <section className={s.duel} aria-label="First matched pair">
      <h3>
        Pair 1 · {label(pair.early.load, unit)} <small>Open a workout</small>
      </h3>
      {[pair.early, pair.late].map((v, i) => (
        <button
          key={v.session.id}
          aria-expanded={selected === v}
          onClick={() => choose(selected === v ? undefined : v)}
        >
          <span>
            {position(v.position)}
            <small>{shortDate(v.session.start_time)}</small>
          </span>
          <b>
            {v.reps} {reps(v.reps)} <ChevronDown aria-hidden size={16} />
          </b>
          <span className={s.track} aria-hidden>
            <span data-late={!!i} style={{ width: (100 * v.reps) / maximum + '%' }} />
          </span>
        </button>
      ))}
      {selected && (
        <div className={s.visit}>
          <Source visit={selected} unit={unit} />
          <ol>
            {selected.session.exercises
              .filter((e) => e.sets.some((t) => t.type !== 'warmup'))
              .map((e, i) => (
                <li key={i}>{i + 1 === selected.position ? <strong>{e.title}</strong> : e.title}</li>
              ))}
          </ol>
        </div>
      )}
    </section>
  )
}
function Evidence({ pairs, unit }: { pairs: Pair[]; unit: Unit }) {
  const [active, setActive] = useState<number>()
  const [count, setCount] = useState(8)
  const values = pairs.flatMap((p) => [p.early.reps, p.late.reps])
  const min = Math.min(...values)
  const max = Math.max(...values)
  const divisions = Math.min(max >= 100 ? 3 : 5, max - min)
  const ticks = Array.from({ length: divisions + 1 }, (_, i) =>
    Math.round(min + (i * (max - min)) / Math.max(1, divisions)),
  )
  const offset = (n: number) => (max === min ? 50 : ((n - min) / (max - min)) * 100) + '%'
  return (
    <>
      <div className={s.legend}>
        <span>
          <i className={s.first} />
          First
        </span>
        <span>
          <i className={s.last} />
          Third or later
        </span>
      </div>
      <p className={s.caption}>First working set at equal load. Select a row to see both workouts.</p>
      <div className={s.chart}>
        <div className={s.axis} aria-hidden="true">
          <span>Load</span>
          <div>
            {ticks.map((n) => (
              <span style={{ left: offset(n) }} key={n}>
                {n}
              </span>
            ))}
          </div>
          <span>Δ reps</span>
        </div>
        {pairs.slice(0, count).map((pair, i) => {
          const { early, late, difference } = pair
          const open = active === i
          const spacing = max === min ? 0 : Math.abs(difference) / (max - min)
          const tight = spacing < (max >= 100 ? 0.29 : 0.16)
          return (
            <div key={early.session.id} className={open ? s.selected : ''}>
              <button
                type="button"
                className={s.row}
                data-tight={tight ? 'always' : spacing < 0.28 ? 'mobile' : 'never'}
                aria-expanded={open}
                aria-label={[
                  'Pair ' + (i + 1),
                  label(early.load, unit),
                  'first ' + early.reps + ' reps',
                  'later ' + late.reps + ' reps',
                  'difference ' + signed(difference),
                ].join(', ')}
                onClick={() => setActive(open ? undefined : i)}
              >
                <span>{label(early.load, unit)}</span>
                <span className={s.plot} aria-hidden="true">
                  {ticks.map((n) => (
                    <i key={n} className={s.guide} style={{ left: offset(n) }} />
                  ))}
                  <svg className={s.connector}>
                    <line x1={offset(early.reps)} y1="0%" x2={offset(late.reps)} y2="100%" />
                  </svg>
                  <i className={s.last} style={{ left: offset(late.reps) }}>
                    {late.reps}
                  </i>
                  <i className={s.first} style={{ left: offset(early.reps) }}>
                    {early.reps}
                  </i>
                </span>
                <span className={s.delta}>
                  {signed(difference)}
                  <ChevronDown size={16} aria-hidden />
                </span>
              </button>
              {open && (
                <div className={s.source}>
                  <Source visit={early} unit={unit} />
                  <Source visit={late} unit={unit} />
                </div>
              )}
            </div>
          )
        })}
      </div>
      {count < pairs.length && (
        <button className={s.textButton} onClick={() => setCount(count + 8)}>
          Show more pairs ({pairs.length - count} left)
        </button>
      )}
    </>
  )
}

function Method({ lift, pairs }: { lift: Lift; pairs: Pair[] }) {
  const second = lift.visits.filter((v) => v.position === 2).length
  const skipped = lift.skipped + second
  const unpaired = lift.visits.length - second - pairs.length * 2
  return (
    <div className={s.method}>
      <ol>
        <li>
          <strong>Same lift, same load</strong>Match the same exercise template and named variation at exactly
          the same recorded weight. Use the first normal working set after any warm-ups.
        </li>
        <li>
          <strong>First against third or later</strong>Skip second position, ambiguous supersets, repeated
          exercise blocks and incomplete first sets. Count exercises with working sets in logged order. Skip
          empty or warm-up-only blocks.
        </li>
        <li>
          <strong>Nearest within {limit} days</strong>Take the closest eligible pair, then the next closest.
          Each workout can appear once. Earlier dates break ties before workout IDs.
        </li>
        <li>
          <strong>Find the middle difference</strong>Subtract later reps from first reps for each pair. Sort
          the differences and take the middle value, averaging the two middle values when needed.
        </li>
      </ol>
      <p>
        {pairs.length * 2} matched sessions · {unpaired} unpaired · {skipped} excluded
      </p>
    </div>
  )
}

function Study({
  lift,
  pairs,
  unit,
  confirmed,
  setConfirmed,
  plan,
}: {
  lift: Lift
  pairs: Pair[]
  unit: Unit
  confirmed: boolean
  setConfirmed: (yes: boolean) => void
  plan: () => void
}) {
  const [method, showMethod] = useState(false)
  const median = pairedMedian(pairs)
  const enough = pairs.length >= threshold
  const wins = pairs.filter((p) => p.difference > 0).length
  const ties = pairs.filter((p) => p.difference === 0).length
  const title = method ? 'Pairing rules' : 'Matched sessions'
  const eligible = confirmed && enough && median !== null
  return (
    <div className={s.grid}>
      <section className={s.finding} aria-label="Comparison">
        <div className={s.topline}>
          <span className={s.tag}>Exercise order</span>
          <span>
            {pairs.length} {pairs.length === 1 ? 'pair' : 'pairs'}
          </span>
        </div>
        {eligible ? (
          <>
            <div className={s.comparison}>
              <div className={s.figure} data-long={signed(median).length > 3}>
                {signed(median)} <span>{reps(median)}</span>
              </div>
              <h2>
                {median === 0
                  ? 'Even at the median.'
                  : median > 0
                    ? 'More reps when first.'
                    : 'Fewer reps when first.'}
              </h2>
            </div>
            <p>
              Median across {pairs.length} pairs. The first position had more reps in {wins}{' '}
              {wins === 1 ? 'pair' : 'pairs'}
              {ties ? ', with ' + ties + ' tied' : ''}.
            </p>
            <FeaturedPair pair={pairs[0]} unit={unit} />
          </>
        ) : (
          <div className={s.sparse}>
            <h2>{!confirmed ? 'Check your order.' : 'Try a four-session test.'}</h2>
            <p>
              {!confirmed
                ? 'Did the saved exercise order reflect how you actually trained? Confirm below to compare your sets.'
                : 'Only ' +
                  pairs.length +
                  ' of ' +
                  threshold +
                  ' pairs available. Too few matches for a direction. Try a controlled comparison in your next four sessions.'}
            </p>
          </div>
        )}
        {confirmed && !enough && (
          <ol className={s.sequencePreview} aria-label="Proposed order">
            {order.map((slot, i) => (
              <li key={i}>
                Session {i + 1}
                <strong>{slot}</strong>
              </li>
            ))}
          </ol>
        )}
        <label className={s.check}>
          <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
          Logged order matches training order
        </label>
        <div className={s.caution}>
          {enough ? 'Rest, effort and progress can also affect reps. ' : ''}
          Four pairs unlock a comparison. They can’t establish cause or significance.
        </div>
        <button className={s.primary} onClick={plan}>
          <FlaskConical size={20} />
          Plan a four-session test
          <ArrowRight size={20} />
        </button>
      </section>
      <section className={s.detail}>
        <div className={s.heading}>
          <h2>{title}</h2>
          <button className={s.textButton} onClick={() => showMethod(!method)}>
            {method ? <ArrowLeft size={16} /> : <ListFilter size={16} />}
            {method ? 'Back to pairs' : 'Pairing rules'}
          </button>
        </div>
        {method ? (
          <Method lift={lift} pairs={pairs} />
        ) : !confirmed ? (
          <p>Confirm your exercise order to unlock the paired evidence. You can still plan a new test.</p>
        ) : !pairs.length ? (
          <div className={s.blank}>
            <RotateCcw size={32} />
            <h3>No comparable pairs</h3>
            <p>
              {lift.visits.length === 0
                ? 'No complete, unambiguous first working sets with a positive load.'
                : lift.visits.some((v) => v.position === 1) && lift.visits.some((v) => v.position >= 3)
                  ? 'No matching loads within 42 days.'
                  : 'We need this lift both first and third or later.'}{' '}
              Check the pairing rules or choose another lift.
            </p>
          </div>
        ) : (
          <Evidence pairs={pairs} unit={unit} />
        )}
      </section>
    </div>
  )
}

function TestPlan({ lift, unit, back }: { lift: Lift; unit: Unit; back: () => void }) {
  const loads = [...new Set(lift.visits.map((v) => v.load).reverse())]
  const [load, chooseLoad] = useState(loads[0])
  const [effort, setEffort] = useState('2')
  const [start, setStart] = useState(isoDay(Date.now()))
  const [reviewed, review] = useState(false)
  const { attempts, valid, difference } = trial(lift.visits, start, load)
  const weight = load ? label(load, unit) : 'same load each day'
  const download = () => {
    const content = [
      'First Dibs — four-session experiment',
      lift.title,
      'Start ' + start,
      'Target ' + weight + ' · ' + effort + ' reps in reserve',
      ...order.map(
        (slot, i) => 'Session ' + (i + 1) + ' — ' + slot + '    First set reps ____    Effort ____',
      ),
      'Use the same exercise variation and load. Keep warm-ups, rest and target effort comparable.',
      'Record exercises in the order performed. Return to First Dibs and set this start date and load to review.',
      'One trial is exploratory. Prior exercises, training progress and recovery may affect the result.',
    ].join('\n')
    const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'first-dibs-experiment.txt'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
  }
  return (
    <section className={s.plan}>
      <div className={s.heading}>
        <h2>Four-session test</h2>
        <button className={s.textButton} onClick={back}>
          <ArrowLeft size={17} />
          Results
        </button>
      </div>
      <p>
        Keep the variation, load, warm-up and rest consistent. Log the first working set in Hevy, in the order
        performed.
      </p>
      <div className={s.fields}>
        <label>
          Start date
          <input
            type="date"
            value={start}
            onChange={(e) => {
              setStart(e.target.value)
              review(false)
            }}
          />
        </label>
        {loads.length > 0 ? (
          <label>
            Working load
            <select
              value={load}
              onChange={(e) => {
                chooseLoad(+e.target.value)
                review(false)
              }}
            >
              {loads.map((n) => (
                <option key={n} value={n}>
                  {label(n, unit)}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <p>Pick one familiar working load. A comparison becomes available after logging eligible sets.</p>
        )}
        <label>
          Effort target
          <select
            value={effort}
            onChange={(e) => {
              setEffort(e.target.value)
              review(false)
            }}
          >
            {['1', '2', '3', '4'].map((n) => (
              <option key={n} value={n}>
                {n} {n === '1' ? 'rep' : 'reps'} in reserve
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className={s.sequence}>
        {order.map((slot, i) => {
          const v = attempts[i]
          return (
            <section key={i} className={slot === 'First' ? s.dayA : s.dayB}>
              <div>
                Session 0{i + 1}
                <b>{slot === 'First' ? 'A' : 'B'}</b>
              </div>
              <h3>{slot}</h3>
              <span>{weight}</span>
              <small>
                {v
                  ? shortDate(v.session.start_time) + ' · ' + position(v.position) + ' · ' + v.reps + ' reps'
                  : 'Awaiting a logged set'}
              </small>
            </section>
          )
        })}
      </div>
      <div className={s.review}>
        <div>
          <h3>
            {!valid
              ? 'The sequence changed'
              : attempts.length === 4
                ? 'Check all four sessions'
                : 'Review after training'}
          </h3>
          {!valid ? (
            <p>The logged order differs from the plan. Check your start date or repeat the test.</p>
          ) : attempts.length === 4 ? (
            <>
              <label className={s.check}>
                <input type="checkbox" checked={reviewed} onChange={(e) => review(e.target.checked)} />
                Order, load and effort matched my plan
              </label>
              {reviewed && difference != null && (
                <p>
                  <Check size={16} /> First minus later averaged {signed(difference)} {reps(difference)} in
                  this trial. Four observations are exploratory and cannot establish cause.
                </p>
              )}
            </>
          ) : (
            <p>
              Export your plan. Return with the same date, load and effort to compare your first four eligible
              sets.
            </p>
          )}
        </div>
        <button className={s.primary} disabled={!start} onClick={download}>
          <Download size={17} />
          Export plan
        </button>
      </div>
    </section>
  )
}

export default function FirstDibs({ workouts, controls, mode }: AppProps) {
  const lifts = useMemo(() => collect(workouts), [workouts])
  const [key, choose] = useState('')
  const [unit, setUnit] = useState<Unit>('kg')
  const [confirmed, confirm] = useState(mode === 'sample')
  const [planning, plan] = useState(false)
  const lift = lifts.find((l) => l.key === key) ?? lifts[0]
  const pairs = useMemo(() => (lift ? match(lift.visits) : []), [lift])
  const navigate = (to: boolean) => {
    plan(to)
    window.scrollTo(0, 0)
  }
  return (
    <div className={s.app}>
      <header>
        <div className={s.shell}>
          <Logo />
          {controls}
        </div>
      </header>
      <main className={s.shell}>
        {!lift ? (
          <section className={s.blank}>
            <h1>Choose a lift after your first workout</h1>
            <p>Log a weighted exercise with reps in Hevy to start an order test.</p>
          </section>
        ) : (
          <>
            <div className={s.toolbar}>
              <div className={s.picker}>
                <span className={s.tag}>Priority lift</span>
                <h1>
                  {lift.title}
                  <ChevronDown aria-hidden />
                </h1>
                <select
                  aria-label="Priority lift"
                  value={lift.key}
                  onChange={(e) => {
                    choose(e.target.value)
                    confirm(mode === 'sample')
                  }}
                >
                  {lifts.map((l) => (
                    <option key={l.key} value={l.key}>
                      {l.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className={s.units} role="group" aria-label="Display units">
                {(['kg', 'lb'] as const).map((value) => (
                  <button key={value} aria-pressed={unit === value} onClick={() => setUnit(value)}>
                    {value}
                  </button>
                ))}
              </div>
            </div>
            {planning ? (
              <TestPlan key={lift.key} lift={lift} unit={unit} back={() => navigate(false)} />
            ) : (
              <Study
                key={lift.key}
                lift={lift}
                pairs={pairs}
                unit={unit}
                confirmed={confirmed}
                setConfirmed={confirm}
                plan={() => navigate(true)}
              />
            )}
            <p className={s.footnote}>
              <ArrowUpRight size={15} />
              {mode === 'sample' ? 'Fictional workouts for demonstration.' : 'Your loaded workouts only.'} No
              changes are made to Hevy.
            </p>
          </>
        )}
      </main>
    </div>
  )
}

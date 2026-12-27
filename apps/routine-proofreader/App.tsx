import { useMemo, useState } from 'react'
import {
  Check,
  CheckCheck,
  ChevronDown,
  ClipboardList,
  Copy,
  Dumbbell,
  ListChecks,
  ScanLine,
  ShieldCheck,
  Undo2,
} from 'lucide-react'
import { type AppProps, formatLoad, toKg, type Unit, type LiftSet } from '../../packages/core/types'
import { shortDate } from '../../packages/training/history'
import { scan, type Scan, type Finding } from './scan'
import { Brand, Sheet } from './Artwork'
import s from './Proofreader.module.css'

const labels = {
  load: { title: 'Unusual load', Icon: Dumbbell },
  missing: { title: 'Missing target', Icon: ClipboardList },
  duplicate: { title: 'Duplicate block', Icon: Copy },
}
const units = (kg: number, unit: Unit) => formatLoad(kg, unit) + ' ' + unit
function target(set: LiftSet, unit: Unit) {
  return (
    [
      set.weight_kg != null ? units(set.weight_kg, unit) : null,
      set.rep_range?.start && set.rep_range.end
        ? set.rep_range.start + '–' + set.rep_range.end + ' reps'
        : set.reps
          ? set.reps + ' reps'
          : null,
      set.duration_seconds ? set.duration_seconds + ' sec' : null,
      set.distance_meters ? set.distance_meters + ' m' : null,
      set.custom_metric ? set.custom_metric + ' units' : null,
    ]
      .filter(Boolean)
      .join(' · ') || 'No target'
  )
}

function History({ item, unit }: { item: Extract<Finding, { kind: 'load' }>; unit: Unit }) {
  const { kg, high, low, set, recent, possiblePounds } = item
  const scale = (n: number) => (75 * n) / kg
  const show = (n: number) => units(n, unit)
  return (
    <>
      <p>
        <strong>
          Set {set.index + 1} calls for {target(set, unit)}.
        </strong>{' '}
        At this rep target, the heaviest set from each of your last {recent.length} matching workouts ranged
        from {show(low)} to {show(high)}. This load is {Number((kg / high).toFixed(2))}× the highest one.
      </p>
      <div
        className={s.chart}
        role="img"
        aria-label={'Recent matching loads from ' + show(low) + ' to ' + show(high) + ', planned ' + show(kg)}
      >
        {[...recent].reverse().map((a) => (
          <div key={a.session.id}>
            <strong>{formatLoad(a.set.weight_kg, unit)}</strong>
            <i style={{ height: scale(a.set.weight_kg) + '%' }} />
            <small>
              {new Date(a.session.start_time).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </small>
          </div>
        ))}
        <div className={s.planned}>
          <strong>{show(kg)}</strong>
          <i style={{ height: '75%' }} />
          <small>Planned</small>
        </div>
      </div>
      <p>
        <strong>Check the units and equipment.</strong>{' '}
        {possiblePounds
          ? 'The saved number is ' +
            kg +
            ' kg. If you meant ' +
            kg +
            ' lb, that is ' +
            units(toKg(kg, 'lb'), 'kg') +
            ', near your recent range.'
          : 'If you meant ' +
            kg +
            ' lb instead of ' +
            kg +
            ' kg, that is ' +
            units(toKg(kg, 'lb'), 'kg') +
            '. Even that sits outside the recent range.'}{' '}
        A planned change can be intentional.
      </p>
      <details
        onToggle={({ currentTarget }) => {
          if (currentTarget.open && currentTarget.offsetHeight < window.innerHeight)
            currentTarget.scrollIntoView({ block: 'nearest' })
        }}
      >
        <summary>Inspect {recent.length} source sets</summary>
        <ul className={s.sources}>
          {recent.map((a) => (
            <li key={a.session.id}>
              <span>
                {shortDate(a.session.start_time)} · {a.session.title} · Set {a.set.index + 1}
              </span>
              <strong>{target(a.set, unit)}</strong>
            </li>
          ))}
        </ul>
      </details>
    </>
  )
}

function Detail({ item, unit }: { item: Finding; unit: Unit }) {
  const { exercise } = item
  if (item.kind === 'load') return <History item={item} unit={unit} />
  if (item.kind === 'missing')
    return (
      <>
        <p>
          <strong>
            Set {item.set.index + 1} has no {item.unit}.
          </strong>{' '}
          Its neighboring working sets use the same kind of target. Check whether you intended to leave this
          set open.
        </p>
        <div className={s.targets}>
          {exercise.sets.map((set) => (
            <div key={set.index} data-flag={set.index === item.set.index}>
              <small>Set {set.index + 1}</small>
              <strong>{target(set, unit)}</strong>
              {set.index === item.set.index && <span>Missing {item.unit}</span>}
            </div>
          ))}
        </div>
      </>
    )
  return (
    <>
      <p>
        Exercises{' '}
        <strong>
          {item.previous.index + 1} and {exercise.index + 1}
        </strong>{' '}
        match on exercise ID, ordered set targets and rest. If this is a second planned block, you can dismiss
        the finding.
      </p>
      <div className={s.targets}>
        {[item.previous, exercise].map((block) => (
          <div key={block.index}>
            <small>Exercise {block.index + 1}</small>
            {block.sets.map((set) => (
              <span key={set.index}>
                Set {set.index + 1} · {target(set, unit)}
              </span>
            ))}
          </div>
        ))}
      </div>
    </>
  )
}

function Coverage({ report }: { report: Scan }) {
  const { eligible, working, coverage } = report
  return (
    <div className={s.coverage}>
      <div className={s.totals}>
        <section>
          <strong>Load comparison</strong>
          <b>
            {eligible.load} / {working} sets
          </b>
          <p>
            Compare the heaviest matching set per session in the last four to six usable workouts. Flag at
            least twice the recent high, or at least 1.75× when a pounds conversion is within 5% of the range.
          </p>
        </section>
        <section>
          <strong>Target check</strong>
          <b>
            {eligible.missing} / {working} sets
          </b>
          <p>
            Check reps, a rep range, duration, distance or a custom target. A missing target needs at least
            two consistent examples in that block.
          </p>
        </section>
        <section>
          <strong>Duplicate check</strong>
          <b>
            {eligible.duplicate} / {coverage.length} blocks
          </b>
          <p>
            Look for identical ordered blocks of weighted regular sets, including exercise ID, rest and
            targets. Supersets are excluded from all checks.
          </p>
        </section>
      </div>
      <h3>Load comparison by exercise</h3>
      <p>
        {working - eligible.load} of {working} regular sets lack an eligible comparison. This can include
        unweighted, timed or superset work, or too few sessions at the same rep target. Warm-ups, failure and
        drop sets stay outside the set totals.
      </p>
      <ul className={s.sources}>
        {coverage.map((row) => (
          <li key={row.exercise.index}>
            <span>
              {row.exercise.index + 1}. {row.exercise.title}
            </span>
            <strong>
              {row.assessable} / {row.rows} compared
            </strong>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function App({ routines, workouts, controls }: AppProps) {
  const [id, setId] = useState(routines[0]?.id ?? '')
  const [scanned, setScanned] = useState(id)
  const [unit, setUnit] = useState<Unit>('kg')
  const [open, setOpen] = useState('')
  const [dismissed, setDismissed] = useState<string[]>([])
  const [filter, setFilter] = useState('Review')
  const routine = routines.find((r) => r.id === scanned)
  const report = useMemo(() => (routine ? scan(routine, workouts) : null), [routine, workouts])
  const all = report?.findings ?? []
  const pending = all.filter((f) => !dismissed.includes(f.key))
  const done = !!report?.working && !pending.length
  const dismissedView = filter === 'Dismissed'
  const visible = dismissedView ? all.filter((f) => dismissed.includes(f.key)) : all
  function begin() {
    setScanned(id)
    setDismissed([])
    setOpen('')
    setFilter('Review')
  }
  function returnToLine(key: string) {
    requestAnimationFrame(() => {
      const target = document.getElementById('line-' + key) ?? document.getElementById('summary')
      target?.focus({ preventScroll: true })
      target?.scrollIntoView({ block: 'nearest' })
    })
  }
  function dismiss(key: string) {
    setOpen('')
    if (dismissed.includes(key)) {
      setDismissed(dismissed.filter((value) => value !== key))
      if (dismissed.length === 1) setFilter('Review')
    } else setDismissed([...dismissed, key])
    returnToLine(key)
  }
  return (
    <div className={s.app}>
      <header>
        <div className={s.brand}>
          <Brand /> Routine Proofreader
        </div>
        {controls}
      </header>
      <main>
        <div className={s.toolbar}>
          <div className={s.chooser}>
            <label>
              Routine
              <select
                value={id}
                aria-label="Routine"
                disabled={!routines.length}
                onChange={(e) => {
                  setId(e.target.value)
                  setScanned('')
                }}
              >
                {routines.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title || 'Untitled routine'}
                  </option>
                ))}
              </select>
            </label>
            <button className={s.primary} disabled={!id} onClick={begin}>
              <ScanLine size={18} /> Scan routine
            </button>
          </div>
          <div className={s.units} role="group" aria-label="Display weights">
            {(['kg', 'lb'] as const).map((u) => (
              <button key={u} aria-pressed={unit === u} onClick={() => setUnit(u)}>
                {u}
              </button>
            ))}
          </div>
        </div>
        {!report || !routine ? (
          <div className={s.empty}>
            <ListChecks size={34} />
            <h1>{routines.length ? 'Ready to scan' : 'No routines yet'}</h1>
            <p>
              {routines.length
                ? 'Scan the selected routine to check its loads, targets and repeated blocks.'
                : 'Create a routine in Hevy or select Sample to see a full scan.'}
            </p>
          </div>
        ) : (
          <article className={s.document}>
            <div className={s.hero}>
              <div>
                <div className={s.eyebrow}>
                  Scan report <span>/</span> {routine.title || 'Untitled routine'}
                </div>
                <h1 id="summary" tabIndex={-1} aria-live="polite">
                  {!report.working
                    ? 'No regular sets'
                    : done
                      ? all.length
                        ? 'Review complete'
                        : 'No issues flagged'
                      : pending.length + ' ' + (pending.length === 1 ? 'item' : 'items') + ' to review'}
                </h1>
                <p>
                  {report.coverage.length} exercise {report.coverage.length === 1 ? 'block' : 'blocks'} ·{' '}
                  {report.working} regular sets · {report.eligible.load} compared with history
                </p>
              </div>
              <Sheet done={done} />
            </div>
            <div className={s.navigation}>
              {['Review', 'Dismissed', 'Coverage'].map((tab) => (
                <button
                  key={tab}
                  aria-pressed={filter === tab}
                  onClick={() => {
                    setFilter(tab)
                    setOpen('')
                  }}
                >
                  {tab}
                  {tab !== 'Coverage' && <span>{tab === 'Review' ? pending.length : dismissed.length}</span>}
                </button>
              ))}
            </div>
            {!workouts.length && (
              <p className={s.notice}>
                No workout history. Only planned targets and duplicate blocks can be checked.
              </p>
            )}
            {filter === 'Coverage' ? (
              <Coverage report={report} />
            ) : visible.length === 0 ? (
              <div className={s.empty}>
                {dismissedView ? (
                  <>
                    <Undo2 size={29} />
                    <h2>No dismissals</h2>
                    <p>Mark a finding as intentional to move it here for this scan.</p>
                  </>
                ) : (
                  <>
                    {done ? <CheckCheck size={35} /> : <ClipboardList size={35} />}
                    <h2>
                      {done
                        ? all.length
                          ? 'All findings dismissed'
                          : 'No findings in checked rows'
                        : 'No eligible sets'}
                    </h2>
                    <p>
                      {done
                        ? 'The routine in Hevy is unchanged. Review the coverage below to see which sets could be evaluated.'
                        : 'Try a routine with regular working sets.'}
                    </p>
                    <Coverage report={report} />
                  </>
                )}
              </div>
            ) : (
              <div>
                {visible.map((item) => {
                  const { key, exercise, kind } = item
                  const active = open === key
                  const { Icon, title } = labels[kind]
                  if (!dismissedView && dismissed.includes(key))
                    return (
                      <section className={s.row} key={key}>
                        <div className={s.accepted}>
                          <CheckCheck aria-hidden size={21} />
                          <span>
                            <b>{exercise.title}</b>
                            <small>{title} · Marked intentional</small>
                          </span>
                          <button
                            id={'line-' + key}
                            onClick={() => dismiss(key)}
                            aria-label={'Restore ' + title + ' for ' + exercise.title}
                          >
                            <Undo2 size={16} aria-hidden /> Undo
                          </button>
                        </div>
                      </section>
                    )
                  return (
                    <section className={s.row} key={key}>
                      <button
                        className={s.disclosure}
                        id={'line-' + key}
                        aria-expanded={active}
                        aria-controls={'finding-' + key}
                        onClick={() => setOpen(active ? '' : key)}
                      >
                        <span className={s.symbol} data-kind={kind}>
                          <Icon size={22} />
                        </span>
                        <span className={s.explanation}>
                          <strong>{exercise.title}</strong>
                          <span>
                            Exercise {exercise.index + 1}
                            {item.kind === 'duplicate'
                              ? ' repeats exercise ' + (item.previous.index + 1)
                              : ' · Set ' +
                                (item.set.index + 1) +
                                (item.kind === 'missing' ? ' · Check the ' + item.unit : '')}
                          </span>
                          {item.kind === 'load' && (
                            <span className={s.contrast}>
                              <span>
                                <b>{units(item.kg, unit)}</b> planned
                              </span>
                              {' vs '}
                              <span>
                                <b>
                                  {formatLoad(item.low, unit)}–{units(item.high, unit)}
                                </b>{' '}
                                recently
                              </span>
                            </span>
                          )}
                        </span>
                        <span className={s.kind} data-kind={kind}>
                          {title}
                        </span>
                        <ChevronDown className={s.arrow} size={20} />
                      </button>
                      <div hidden={!active} className={s.body} id={'finding-' + key}>
                        {active && <Detail item={item} unit={unit} />}
                        <div className={s.action}>
                          <button className={s.primary} onClick={() => dismiss(key)}>
                            {dismissedView ? (
                              <>
                                <Undo2 size={17} /> Restore finding
                              </>
                            ) : (
                              <>
                                <Check size={17} /> Mark intentional
                              </>
                            )}
                          </button>
                          <button
                            className={s.collapse}
                            onClick={() => {
                              setOpen('')
                              returnToLine(key)
                            }}
                          >
                            Close
                          </button>
                        </div>
                      </div>
                    </section>
                  )
                })}
              </div>
            )}
            {done && all.length > 0 && filter === 'Review' && (
              <section className={s.finished}>
                <h2>
                  <CheckCheck size={24} aria-hidden /> All findings reviewed
                </h2>
                <p>Your routine is unchanged. Undo a decision above or review what the scan could check.</p>
                <Coverage report={report} />
              </section>
            )}
          </article>
        )}
        <div className={s.footnote}>
          <ShieldCheck size={17} /> Read-only scan. Dismissals last until you rescan or leave this page.
        </div>
      </main>
    </div>
  )
}

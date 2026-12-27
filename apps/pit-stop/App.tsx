import { useDialog } from '../../packages/ui/useDialog'
import { useMemo, useRef, useState, type ReactNode } from 'react'
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Gauge,
  Minus,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react'
import { inUnit, type AppProps, type Exercise, type Unit } from '../../packages/core/types'
import {
  maxPairs,
  maxTargets,
  nearestLoads,
  solve,
  validMass,
  type Plate,
  type Result,
  type Step,
} from './solver'
import { Bar, tint } from './Bar'
import s from './Pit.module.css'

const racks: Record<Unit, number[]> = { kg: [25, 20, 15, 10, 5, 2.5, 1.25], lb: [45, 35, 25, 10, 5, 2.5] }
const standard = (unit: Unit) => (unit === 'lb' ? '45' : '20')
const preset = (unit: Unit) =>
  racks[unit].map((mass) => ({
    mass,
    pairs: unit === 'kg' ? ([10, 20].includes(mass) ? 2 : 1) : mass === 45 ? 3 : mass === 10 ? 2 : 1,
  }))
const number = (s: string) => (/^\d+(?:\.\d{1,4})?$/.test(s.trim()) ? Number(s) : NaN)
const moves = (n: number) => n + ' move' + (n === 1 ? '' : 's')
const mass = (value: number, unit: Unit) => value + ' ' + unit

interface Target {
  raw: string
  note: string
  source?: number
  title: string
}
function targetsFor(blocks: Exercise[], unit: Unit) {
  return blocks.flatMap((block) =>
    block.sets.map(({ type, reps, weight_kg }) => {
      const converted = weight_kg == null ? null : inUnit(weight_kg, unit)
      // Imported loads that cannot be represented exactly must be confirmed.
      return {
        raw: converted !== null && validMass(converted) ? String(converted) : '',
        note: [
          type === 'warmup'
            ? 'Warm-up'
            : type === 'normal'
              ? 'Working'
              : type === 'dropset'
                ? 'Drop set'
                : 'Failure',
          reps ? reps + ' reps' : '',
        ]
          .filter(Boolean)
          .join(' · '),
        source: weight_kg ?? undefined,
        title: block.title,
      }
    }),
  )
}

function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useDialog()
  return (
    <dialog
      className={s.modal}
      aria-label={title}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div>
        <div className={s.modalTitle}>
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

function PlateList({ stack, unit }: { stack: number[]; unit: Unit }) {
  return (
    <span className={s.plateList}>
      {stack.length
        ? stack.map((v, i) => (
            <span key={i} style={{ background: tint(v, unit) }}>
              {v}
            </span>
          ))
        : 'Bare bar'}
    </span>
  )
}

function Instructions({ step, unit, showKept = false }: { step: Step; unit: Unit; showKept?: boolean }) {
  const keep = step.stack.slice(0, step.stack.length - step.add.length)
  return (
    <div className={s.steps}>
      {showKept && step.moves > 0 && keep.length > 0 && (
        <span className={s.kept}>
          <em>Keep</em>
          <PlateList stack={keep} unit={unit} />
        </span>
      )}
      {step.remove.length > 0 && (
        <span>
          <em>Remove</em>
          <PlateList stack={step.remove} unit={unit} />
        </span>
      )}
      {step.add.length > 0 && (
        <span>
          <em>Add</em>
          <PlateList stack={step.add} unit={unit} />
        </span>
      )}
      {step.moves === 0 && (
        <span>
          <Check size={16} /> Keep the same plates
        </span>
      )}
    </div>
  )
}

function Sequence({ steps, unit, done }: { steps: Step[]; unit: Unit; done: number }) {
  return (
    <>
      <p>
        Follow the changes on each side in the order shown. Stacks run from the inside out. Moves count
        individual plates on both sides.
      </p>
      <div className={s.sequence}>
        <div className={s.seqHead}>
          <span>Set</span>
          <span>Target</span>
          <span>Changes per side</span>
          <span>Moves</span>
        </div>
        {steps.map((step, i) => (
          <div key={i}>
            <span>{done + i + 1}</span>
            <b>{mass(step.target, unit)}</b>
            <div>
              <Instructions unit={unit} step={step} />
              <small>Stack · {step.stack.join(' / ') || 'Bare bar'}</small>
            </div>
            <b>{step.moves}</b>
          </div>
        ))}
      </div>
      <p>
        Collar handling and final unloading are excluded. Check the bar rating, sleeve space and stability
        before lifting.
      </p>
    </>
  )
}

interface RackProps {
  rack: Plate[]
  unit: Unit
  update: (next: Plate[]) => void
  bar: string
  collar: string
  active: boolean
  setBar: (v: string) => void
  setCollar: (v: string) => void
  changeUnit: (u: Unit) => void
}
function Rack({ rack, update, unit, bar, collar, setBar, setCollar, active, changeUnit }: RackProps) {
  const used = rack.reduce((n, p) => n + p.pairs, 0)
  return (
    <aside className={s.rack} id="plate-rack">
      <div className={s.line}>
        <h2>Equipment</h2>
        <div className={s.tabs}>
          {(['kg', 'lb'] as const).map((u) => (
            <button key={u} disabled={active} onClick={() => changeUnit(u)} aria-pressed={unit === u}>
              {u}
            </button>
          ))}
        </div>
      </div>
      <div className={s.inputs}>
        <label>
          Bar ({unit})
          <input
            type="text"
            inputMode="decimal"
            value={bar}
            disabled={active}
            onChange={(e) => setBar(e.target.value)}
          />
        </label>
        <label>
          Collars, total ({unit})
          <input
            type="text"
            inputMode="decimal"
            value={collar}
            disabled={active}
            onChange={(e) => setCollar(e.target.value)}
          />
        </label>
      </div>
      <div className={s.line}>
        <h3>Available pairs</h3>
        <button className={s.secondary} onClick={() => update(preset(unit))}>
          <RotateCcw size={14} /> Reset rack
        </button>
      </div>
      <ul>
        {rack.map(({ mass: v, pairs }, i) => {
          const title = mass(v, unit)
          return (
            <li key={v} className={!pairs ? s.off : undefined}>
              <span>
                <i style={{ background: tint(v, unit) }} />
                {title}
              </span>
              <div>
                <button
                  aria-label={'Remove a ' + title + ' pair'}
                  disabled={!pairs}
                  onClick={() => update(rack.map((p, j) => (i === j ? { ...p, pairs: pairs - 1 } : p)))}
                >
                  <Minus size={17} />
                </button>
                <b>{pairs}</b>
                <button
                  aria-label={'Add a ' + title + ' pair'}
                  disabled={used === maxPairs}
                  onClick={() => update(rack.map((p, j) => (i === j ? { ...p, pairs: pairs + 1 } : p)))}
                >
                  <Plus size={17} />
                </button>
              </div>
            </li>
          )
        })}
      </ul>
      <p>
        {used} of {maxPairs} pairs · Include plates on the bar that you can keep using.
      </p>
      <a className={s.mobileLink} href="#load-step">
        Back to {active ? 'loading' : 'the plan'}
      </a>
    </aside>
  )
}

function Editor({
  loads,
  targets,
  save,
  close,
  unit,
  title,
}: {
  loads: number[]
  targets: Target[]
  save: (rows: Target[]) => void
  close: () => void
  unit: Unit
  title: string
}) {
  const [rows, update] = useState(targets)
  const valid =
    rows.length > 0 &&
    rows.length <= maxTargets &&
    rows.every((row) => number(row.raw) > 0 && validMass(number(row.raw)))
  return (
    <Modal title="Edit set targets" close={close}>
      <p>
        Enter total weight in {unit}, including the bar and both collars. Changes stay here. They never update
        your Hevy routine.
      </p>
      {loads.length > 0 && rows.some((row) => !row.raw && row.source != null && row.source > 0) && (
        <>
          <p>
            Review the nearest available weights before updating. These can differ from your original targets.
          </p>
          <button
            className={s.secondary}
            onClick={() =>
              update(
                rows.map((row) => {
                  if (row.raw || row.source == null || row.source <= 0) return row
                  const exact = inUnit(row.source, unit)
                  const nearest = loads.reduce((best, value) =>
                    Math.abs(value - exact) < Math.abs(best - exact) ? value : best,
                  )
                  return { ...row, raw: String(nearest) }
                }),
              )
            }
          >
            Preview nearest weights
          </button>
        </>
      )}
      {rows.map(({ raw, note, source, title }, i) => (
        <div className={s.editRow} key={i}>
          <div>
            <b>
              {i + 1} · {note}
            </b>
            <small>{title}</small>
            {source != null && unit === 'lb' && (
              <small>
                Hevy · {source} kg ≈ {Number(inUnit(source, unit).toFixed(4))} lb
              </small>
            )}
          </div>
          <input
            aria-label={'Set ' + (i + 1) + ' target in ' + unit}
            type="text"
            inputMode="decimal"
            value={raw}
            placeholder={unit}
            onChange={(e) => update(rows.map((t, j) => (j === i ? { ...t, raw: e.target.value } : t)))}
          />
          <button aria-label={'Remove set ' + (i + 1)} onClick={() => update(rows.filter((_, j) => j !== i))}>
            <Trash2 size={17} />
          </button>
        </div>
      ))}
      <button
        className={s.secondary}
        disabled={rows.length >= maxTargets}
        onClick={() => update([...rows, { raw: '', note: 'Manual', title }])}
      >
        <Plus size={16} /> Add set
      </button>
      {!valid && (
        <p role="alert">
          Use 1–60 positive targets with up to four decimal places. Confirm converted weights manually.
        </p>
      )}
      <button
        className={s.primary}
        disabled={!valid}
        onClick={() => {
          save(rows)
          close()
        }}
      >
        Update plan <ArrowRight size={21} />
      </button>
    </Modal>
  )
}

function useEquipment() {
  const [unit, setUnit] = useState<Unit>('kg')
  const [bar, setBar] = useState(standard('kg'))
  const [collar, setCollar] = useState('0')
  const [rack, setRack] = useState(() => preset('kg'))
  return { unit, setUnit, bar, setBar, collar, setCollar, rack, setRack }
}
function BlockPlanner({
  blocks,
  title,
  source,
  equipment,
}: {
  blocks: Exercise[]
  title: string
  source: ReactNode
  equipment: ReturnType<typeof useEquipment>
}) {
  const { unit, setUnit, bar, setBar, collar, setCollar, rack, setRack } = equipment
  const [targets, setTargets] = useState<Target[]>(() => targetsFor(blocks, unit))
  const [current, setCurrent] = useState<number[]>([])
  const [done, setDone] = useState(0)
  const [active, start] = useState(false)
  const [preview, view] = useState(0)
  const [replan, setReplan] = useState(false)
  const [popup, open] = useState<'editor' | 'sequence' | 'help' | 'reset' | Unit>()
  const close = () => open(undefined)
  const left = targets.slice(done)
  const plan: Result = useMemo(
    () =>
      solve({
        bar: number(bar),
        collars: number(collar),
        rack,
        current,
        targets: targets.slice(done).map((t) => number(t.raw)),
      }),
    [bar, collar, rack, current, targets, done],
  )
  const step = plan.ok ? plan.steps[preview] : undefined
  const finished = done === targets.length && active
  const action = useRef<HTMLDivElement>(null)
  const update = (rows: Target[]) => {
    view(0)
    setTargets([...targets.slice(0, done), ...rows])
    setReplan(true)
  }
  const reset = () => {
    setDone(0)
    start(false)
    view(0)
    setCurrent([])
    setReplan(false)
    close()
  }
  const next = () => {
    if (!plan.ok) return
    if (active) {
      setCurrent(plan.steps[0].stack)
      setDone(done + 1)
    } else start(true)
    view(0)
    setReplan(false)
    action.current?.scrollIntoView({ block: 'nearest' })
  }
  const changeUnit = (u: Unit) => {
    setUnit(u)
    setBar(standard(u))
    setCollar('0')
    setRack(preset(u))
    setTargets(targetsFor(blocks, u))
    reset()
  }
  const showCount = plan.ok ? moves(plan.moves) : ''
  return (
    <main className={s.main}>
      <div className={s.content}>
        {!active && source}
        <div className={s.line}>
          <h1>{active ? (finished ? 'Session complete' : 'Load the bar') : 'Loading plan'}</h1>
          <div className={s.actions}>
            {active && (
              <button className={s.secondary} onClick={() => open('reset')}>
                <RotateCcw size={15} /> Restart
              </button>
            )}
            <button className={s.help} aria-label="How it works" onClick={() => open('help')}>
              <CircleHelp size={20} />
            </button>
          </div>
        </div>
        {finished ? (
          <section className={s.finish}>
            <Check size={52} />
            <h2>All {done} sets loaded</h2>
            <p>Unload the bar evenly from both sides. Remove these plates from the outside in.</p>
            <PlateList stack={[...current].reverse()} unit={unit} />
            <button className={s.primary} onClick={reset}>
              Plan another block <ArrowRight />
            </button>
          </section>
        ) : (
          <>
            <div ref={action} id="load-step" tabIndex={-1} className={s.feature}>
              {step ? (
                <div aria-live="polite" aria-atomic="true">
                  <div className={s.line}>
                    <span className={s.setNo}>
                      {active ? 'Set' : 'Preview'} {String(done + preview + 1).padStart(2, '0')} /{' '}
                      {targets.length}
                    </span>
                    <span>{left[preview]?.note}</span>
                  </div>
                  <div className={s.hero}>
                    <div className={s.load}>
                      <small>Target total</small>
                      <strong data-wide={String(step.target).length > 4}>{step.target}</strong> {unit}
                    </div>
                    <Bar
                      key={step.stack.join('/')}
                      stack={step.stack}
                      unit={unit}
                      kept={step.stack.length - step.add.length}
                    />
                  </div>
                  <p className={s.now}>
                    {active ? 'On the bar now' : 'Start with'} ·{' '}
                    {step.before.length ? step.before.join(' / ') + ' ' + unit + ' per side' : 'Bare bar'}
                  </p>
                  <div className={s.line}>
                    <h2 className={s.side}>Changes per side · {unit}</h2>
                    <b>{moves(step.moves)}</b>
                  </div>
                  <Instructions step={step} unit={unit} showKept />
                  <p className={s.stack}>
                    Target per side ·{' '}
                    {step.stack.length ? step.stack.join(' / ') + ' ' + unit + ' · inside out' : 'Bare bar'}
                  </p>
                </div>
              ) : (
                !plan.ok && (
                  <div className={s.issue} role="alert">
                    <h2>
                      {plan.index != null ? 'Check set ' + (done + plan.index + 1) : 'Check your setup'}
                    </h2>
                    <p>{plan.reason}</p>
                    {plan.index != null && left[plan.index].raw && (
                      <p>
                        Target · {left[plan.index].raw} {unit}
                      </p>
                    )}
                    {plan.alternatives?.map((v) => (
                      <button
                        key={v}
                        onClick={() =>
                          update(left.map((t, j) => (j === plan.index ? { ...t, raw: String(v) } : t)))
                        }
                      >
                        Use {mass(v, unit)}
                      </button>
                    ))}
                    <button onClick={() => open('editor')}>Edit set targets</button>
                  </div>
                )
              )}
              {active && !step && (
                <p className={s.now}>
                  On the bar now ·{' '}
                  {current.length ? current.join(' / ') + ' ' + unit + ' per side' : 'No plates'}
                </p>
              )}
              {active && step && <p className={s.name}>{left[0].title}</p>}
              {plan.ok && (
                <button className={s.primary} onClick={next}>
                  {active ? (left.length === 1 ? 'Last set loaded' : 'Set loaded · Next') : 'Start loading'}
                  <ArrowRight size={22} />
                </button>
              )}
            </div>
            <section className={s.block}>
              <div className={s.line}>
                <h2>{active ? 'Remaining sets' : 'Set sequence'}</h2>
                <button className={s.secondary} onClick={() => open('editor')}>
                  <SlidersHorizontal size={16} /> Edit targets
                </button>
              </div>
              <div className={s.targets}>
                {left.map(({ raw }, i) => (
                  <button
                    key={i}
                    disabled={active || !plan.ok}
                    aria-pressed={i === preview}
                    onClick={() => view(i)}
                  >
                    <span className={s.sr}>{active ? 'Set' : 'Preview set'}</span>
                    <span>{String(i + done + 1).padStart(2, '0')}</span>
                    <b>{raw || '—'}</b>
                  </button>
                ))}
              </div>
              <div className={s.line}>
                <div className={s.summary} role="status">
                  {replan ? 'Replanned · ' : ''}
                  {plan.ok ? (
                    <>
                      <b>{showCount}</b>
                      {plan.optimal ? ' · Minimum' : ' · Feasible only'}
                    </>
                  ) : (
                    <>Needs changes</>
                  )}
                </div>
                {plan.ok && (
                  <button className={s.detail} onClick={() => open('sequence')}>
                    Full sequence <ChevronRight size={17} />
                  </button>
                )}
              </div>
            </section>
            <a className={s.mobileLink} href="#plate-rack">
              Adjust plates <ChevronDown size={16} />
            </a>
            <p className={s.safety}>
              Check the bar rating, sleeve space and collars. Load evenly on both sides. Counts exclude
              collars and final unloading.
            </p>
          </>
        )}
      </div>
      {!finished && (
        <Rack
          {...{ rack, unit, bar, collar, active, setBar, setCollar }}
          changeUnit={(u) => {
            if (unit !== u) open(u)
          }}
          update={(next) => {
            setRack(next)
            setReplan(true)
            view(0)
          }}
        />
      )}
      {popup === 'editor' && (
        <Editor
          loads={nearestLoads(rack, number(bar), number(collar))}
          targets={left}
          save={update}
          title={title}
          close={close}
          unit={unit}
        />
      )}
      {popup === 'sequence' && plan.ok && (
        <Modal title={showCount + ' · ' + left.length + ' sets'} close={close}>
          <Sequence steps={plan.steps} unit={unit} done={done} />
        </Modal>
      )}
      {popup === 'reset' && (
        <Modal title="Restart from a bare bar?" close={close}>
          <p>Remove all plates evenly before starting another plan. Your current progress will be cleared.</p>
          <button className={s.primary} onClick={reset}>
            The bar is empty · Restart
          </button>
        </Modal>
      )}
      {(popup === 'kg' || popup === 'lb') && (
        <Modal title={'Switch to ' + popup + '?'} close={close}>
          <p>
            This reloads routine targets and replaces the rack with a {standard(popup)} {popup} bar and
            standard plate pairs. Manual edits will be cleared.
          </p>
          {popup === 'lb' && (
            <p>Hevy supplies kilograms. Confirm any targets that cannot be represented exactly in pounds.</p>
          )}
          <button className={s.primary} onClick={() => changeUnit(popup)}>
            Use {popup} equipment
          </button>
        </Modal>
      )}
      {popup === 'help' && (
        <Modal title="How Pit Stop works" close={close}>
          <p>
            Choose consecutive exercises sharing one bar. Check total targets including the bar and both
            collars. Start with an empty bar. Each added or removed plate is one move, counted across both
            sides.
          </p>
          <p>
            The planner compares legal stacks over the whole sequence. Only an unchanged inside section can
            stay on the bar. For very large searches, “Feasible only” means the plan works but a shorter one
            may exist.
          </p>
          <p>
            Mark a set loaded only when both sleeves match the displayed stack. If equipment changes, edit the
            available pairs before moving plates. The next instructions start from the last confirmed stack.
          </p>
        </Modal>
      )}
    </main>
  )
}

export default function PitStop({ routines, controls }: AppProps) {
  const equipment = useEquipment()
  const list = routines.filter((r) => r.exercises.length)
  const barbell = (index: number) =>
    Math.max(0, list[index]?.exercises.findIndex((e) => /barbell/i.test(e.title)) ?? 0)
  const [routine, setRoutine] = useState(0)
  const [first, setFirst] = useState(() => barbell(0))
  const [end, setEnd] = useState(() => barbell(0))
  const selected = list[routine] ?? list[0]
  const exercises = selected?.exercises ?? []
  const blocks = exercises.slice(first, end + 1)
  const source = selected ? (
    <section className={s.source}>
      <label>
        Routine
        <select
          value={routine}
          onChange={(e) => {
            setRoutine(Number(e.target.value))
            setFirst(barbell(Number(e.target.value)))
            setEnd(barbell(Number(e.target.value)))
          }}
        >
          {list.map((r, i) => (
            <option key={r.id} value={i}>
              {r.title}
            </option>
          ))}
        </select>
      </label>
      <label>
        Barbell exercise
        <select
          value={first}
          onChange={(e) => {
            setFirst(Number(e.target.value))
            setEnd(Number(e.target.value))
          }}
        >
          {exercises.map((ex, i) => (
            <option key={i} value={i}>
              {ex.title.replace(/ \(Barbell\)$/i, '')}
            </option>
          ))}
        </select>
      </label>
      <label>
        Same bar through
        <select value={end} onChange={(e) => setEnd(Number(e.target.value))}>
          {exercises.map((ex, i) =>
            i >= first ? (
              <option key={i} value={i}>
                {i === first ? 'First only' : ex.title}
              </option>
            ) : null,
          )}
        </select>
      </label>
    </section>
  ) : (
    <p className={s.manual}>
      No routine with exercises found. Enter total weights manually to plan a barbell block.
    </p>
  )
  return (
    <div className={s.app}>
      <header>
        <div className={s.wrap}>
          <div className={s.logo}>
            <Gauge strokeWidth={2.5} size={33} />
            PIT<span>STOP</span>
          </div>
          {controls}
        </div>
      </header>
      <BlockPlanner
        key={[routine, first, end].join('-')}
        blocks={blocks}
        equipment={equipment}
        title={blocks[0]?.title ?? 'Manual block'}
        source={source}
      />
    </div>
  )
}

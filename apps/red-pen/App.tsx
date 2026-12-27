import { useRef, useState } from 'react'
import {
  ArrowRight,
  ArrowLeft,
  Check,
  ChevronDown,
  CircleCheck,
  Download,
  FileText,
  Info,
  LockKeyhole,
  PenLine,
  ShieldCheck,
  Undo2,
} from 'lucide-react'
import type { AppProps, Routine } from '../../packages/core/types'
import { applyEdits, increments, roundedLoad } from '../../packages/routines/copy'
import { propose, type Proposal, type Suggestion } from '../../packages/routines/interpret'
import {
  prepareBatch,
  exerciseSummary,
  saveOne,
  checkSaved,
  targetSummary,
  type BatchItem,
  type Outcome,
} from './review'
import { Mark, Equipment } from './Art'
import s from './RedPen.module.css'

const ideas = [
  ['Deload', 'Reduce all working weights by 10% except curls. Keep warm-ups.'],
  ['Fewer sets', 'Remove one working set of rows on both days and keep warm-ups.'],
  ['Two edits', 'Add one set to bench press and increase its weight by 5%.'],
]
function message(error: unknown) {
  return error instanceof Error && error.name === 'Error'
    ? error.message
    : 'These fields cannot be copied safely. Try another routine.'
}
function toggle(values: string[], value: string) {
  return values.includes(value) ? values.filter((v) => v !== value) : [...values, value]
}
function variantKey(query: string, id: string) {
  return query + '|' + id
}
function initialPlan(sample: boolean, routines: Routine[]) {
  if (sample && routines.length) {
    try {
      return propose(ideas[0][1], routines.slice(0, 2))
    } catch {
      return null
    }
  }
  return null
}
function download(batch: BatchItem[]) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(
    new Blob(
      [
        JSON.stringify(
          batch.map((b) => b.copy),
          null,
          2,
        ),
      ],
      { type: 'application/json' },
    ),
  )
  a.download = 'red-pen-private-preview.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

function Change({
  change,
  approved,
  increment,
  onToggle,
}: {
  change: Suggestion
  approved: boolean
  increment: number
  onToggle: () => void
}) {
  const { exercise, edit } = change
  let after
  try {
    after = applyEdits(exercise, [edit], increment)
  } catch (error) {
    return (
      <div className={s.warning}>
        {exercise.title} · {message(error)}
      </div>
    )
  }
  const count = exercise.sets.filter((set) => set.type === 'warmup').length
  const description =
    edit.kind === 'load' ? edit.amount + '%' : edit.amount + ' set' + (Math.abs(edit.amount) === 1 ? '' : 's')
  const original = exerciseSummary(exercise)
  const next = exerciseSummary(after)
  return (
    <div className={s.reviewRow} data-skipped={!approved}>
      <label>
        <input
          type="checkbox"
          aria-label={'Include ' + description + ' for ' + exercise.title}
          checked={approved}
          onChange={onToggle}
        />
        <Equipment name={exercise.title} />
        <span className={s.lift}>
          {exercise.title}
          <small>{count ? count + ' warm-up' + (count > 1 ? 's' : '') + ' kept' : 'Working sets'}</small>
          <span className={s.annotation}>
            {approved
              ? (edit.amount > 0 ? '+' : '') +
                description +
                (edit.kind === 'load' ? ' · round to ' + increment + ' kg' : ' · working only')
              : 'Keep original'}
          </span>
        </span>
        <span className={s.value}>
          <small>Original</small>
          <del>{original}</del>
        </span>
        <ArrowRight size={16} className={s.arrow} />
        <span className={s.value}>
          <small>{approved ? 'Proposed' : 'Excluded'}</small>
          <ins>{next}</ins>
        </span>
      </label>
      <details className={s.reason}>
        <summary aria-label={'View calculation for ' + exercise.title} title="Inspect calculation">
          <ChevronDown size={17} />
        </summary>
        <div>
          <strong>
            {edit.kind === 'load' ? 'Weight change · ' + description : 'Working sets · ' + description}
          </strong>
          <p>
            {edit.kind === 'load'
              ? 'Round each new weight to the nearest ' + increment + ' kg. Ties round up.'
              : edit.amount > 0
                ? 'Repeat the last working set.'
                : 'Remove the last ' +
                  Math.abs(edit.amount) +
                  ' working ' +
                  (edit.amount === -1 ? 'set.' : 'sets.')}
          </p>
          {exercise.sets.map((set, i) => (
            <div key={set.index}>
              {i + 1}. {set.type === 'warmup' ? 'Warm-up · ' : ''}
              {targetSummary(set)}
              {edit.kind === 'load' && set.type === 'normal' && set.weight_kg !== null && (
                <>
                  {' '}
                  × {Number(((100 + edit.amount) / 100).toFixed(4))} ={' '}
                  {Number(roundedLoad(set.weight_kg, edit.amount, increment).raw.toFixed(5))} kg →{' '}
                  {after.sets[i].weight_kg} kg
                </>
              )}
              {edit.kind === 'sets' && !after.sets[i] && ' · Removed'}
            </div>
          ))}
        </div>
      </details>
    </div>
  )
}

function RoutineView({ routine }: { routine: Routine }) {
  return (
    <section className={s.group}>
      <h3>
        <FileText size={16} />
        {routine.title}
      </h3>
      {routine.exercises.map((e) => (
        <div className={s.source} key={e.index}>
          <Equipment name={e.title} />
          <strong>{e.title}</strong>
          <span>{exerciseSummary(e)}</span>
        </div>
      ))}
    </section>
  )
}

export default function App({ routines, mode, controls, writesEnabled }: AppProps) {
  const sample = mode === 'sample'
  const [ids, setIds] = useState(() => routines.slice(0, 2).map((r) => r.id))
  const [note, setNote] = useState(sample ? ideas[0][1] : '')
  const [increment, setIncrement] = useState(2.5)
  const [plan, setPlan] = useState<Proposal | null>(() => initialPlan(sample, routines))
  const [clarifying, setClarifying] = useState(false)
  const [variants, setVariants] = useState<string[]>([])
  const [rejected, setRejected] = useState<string[]>([])
  const [problem, setProblem] = useState('')
  const [approvedCopies, approveCopies] = useState<string[]>([])
  const [review, setReview] = useState<BatchItem[]>([])
  const [receipts, setReceipts] = useState<Outcome[]>([])
  const [busy, setBusy] = useState(false)
  const [showSource, setShowSource] = useState(false)
  const [choose, setChoose] = useState(!sample)
  const lock = useRef(false)
  const workspace = useRef<HTMLElement>(null)
  const selected = routines.filter((r) => ids.includes(r.id))
  const canWrite = sample || writesEnabled
  const ambiguous =
    plan?.clarify.flatMap((c) => c.variants.map((e) => variantKey(c.phrase, e.exercise_template_id))) ?? []
  const visible = (plan?.changes ?? []).filter((c) => {
    const variant = variantKey(c.query, c.exercise.exercise_template_id)
    return !ambiguous.includes(variant) || variants.includes(variant)
  })
  const enabled = visible.filter((c) => {
    try {
      applyEdits(c.exercise, [c.edit], increment)
      return true
    } catch {
      return false
    }
  })
  const chosen = enabled.filter((c) => !rejected.includes(c.key))
  let batch: BatchItem[] = []
  let invalid = ''
  if (plan && chosen.length) {
    try {
      batch = prepareBatch(
        plan,
        chosen.map((c) => c.key),
        increment,
      )
    } catch (error) {
      invalid = message(error)
    }
  }
  function focusWorkspace() {
    requestAnimationFrame(() => {
      workspace.current?.focus({ preventScroll: true })
      if (window.innerWidth <= 820 || window.scrollY > 200)
        workspace.current?.scrollIntoView({ block: 'start' })
    })
  }
  function reset() {
    setProblem('')
    setPlan(null)
    setShowSource(false)
    setRejected([])
    setVariants([])
    setClarifying(false)
    approveCopies([])
    setReview([])
    setReceipts([])
  }
  function draft(value: string) {
    reset()
    try {
      const next = propose(value, selected)
      setPlan(next)
      setChoose(false)
      setClarifying(next.clarify.length > 0)
      focusWorkspace()
    } catch (error) {
      setProblem(message(error))
    }
  }
  async function confirm(items: BatchItem[], past: Outcome[] = []) {
    if (
      lock.current ||
      !canWrite ||
      !items.length ||
      !items.every((item) => approvedCopies.includes(item.source.id))
    )
      return
    lock.current = true
    setBusy(true)
    const results = [...past]
    for (const item of items) {
      let outcome: Outcome
      try {
        outcome = await saveOne(item, sample)
      } catch (error) {
        outcome = { item, status: 'blocked', detail: message(error) }
      }
      results.push(outcome)
      if (outcome.status === 'blocked' || outcome.status === 'uncertain') {
        for (const pending of items.slice(items.indexOf(item) + 1))
          results.push({ item: pending, status: 'pending', detail: 'Waiting for the previous copy' })
        break
      }
    }
    setReceipts(results)
    setBusy(false)
    lock.current = false
    focusWorkspace()
  }
  async function reconcile(record: Outcome) {
    if (lock.current) return
    lock.current = true
    setBusy(true)
    const outcome = await checkSaved(record)
    setReceipts(receipts.map((r) => (r === record ? outcome : r)))
    lock.current = false
    setBusy(false)
  }
  const remaining = receipts.filter((r) => r.status === 'pending')
  const unresolved = receipts.some((r) => r.status === 'blocked' || r.status === 'uncertain')
  const reviewing = review.length > 0
  const canPreview = !!(batch.length && !invalid)
  const results = receipts.length > 0
  const subject = results
    ? 'Copy report'
    : reviewing
      ? 'Confirm copies'
      : clarifying
        ? 'Choose variations'
        : plan && !showSource
          ? 'Proposed changes'
          : 'Original routines'
  const showDiff = plan && !showSource && !clarifying && !reviewing

  return (
    <div className={s.app}>
      <header className={s.top}>
        <div>
          <div className={s.brand}>
            <Mark />
            <span>
              Red <em>Pen</em>
            </span>
          </div>
          <div className={s.controls}>{controls}</div>
        </div>
      </header>
      <main className={s.layout}>
        <aside className={s.left}>
          <fieldset disabled={reviewing || busy}>
            <button
              className={s.picker}
              aria-expanded={choose}
              aria-controls="source-list"
              onClick={() => setChoose(!choose)}
            >
              <FileText size={16} />
              <span>{selected.map((r) => r.title).join(' + ') || 'Choose routines'}</span>
              <ChevronDown size={16} />
            </button>
            <div className={s.selector} data-open={choose} id="source-list">
              <div className={s.titleLine}>
                <h2>Your routines</h2>
                <span>{ids.length} / 2</span>
              </div>
              {routines.length === 0 ? (
                <p role="status">Create a routine in Hevy to begin, or try a sample.</p>
              ) : (
                <div className={s.routines}>
                  {routines.map((r) => (
                    <label className={s.option} key={r.id}>
                      <input
                        type="checkbox"
                        checked={ids.includes(r.id)}
                        disabled={ids.length >= 2 && !ids.includes(r.id)}
                        onChange={() => {
                          reset()
                          setIds(toggle(ids, r.id))
                        }}
                      />
                      <strong>{r.title}</strong>
                      <small>{r.exercises.length} lifts</small>
                    </label>
                  ))}
                </div>
              )}
            </div>
            <div className={s.prompt}>
              <h2>
                <label htmlFor="edit-note">Coach’s note</label>
                {sample && <span className={s.rehearsal}>Rehearsal only</span>}
              </h2>
              <div className={s.note}>
                <textarea
                  id="edit-note"
                  rows={4}
                  value={note}
                  maxLength={400}
                  placeholder="Remove one set from rows and keep warm-ups."
                  onChange={(e) => {
                    reset()
                    setNote(e.target.value)
                  }}
                />
                <div>
                  <LockKeyhole size={13} /> Local AI · stays in this browser
                </div>
              </div>
              <div className={s.chips}>
                {ideas.map(([title, instruction]) => {
                  const value = ids.length === 1 ? instruction.replace(' on both days', '') : instruction
                  return (
                    <button
                      key={title}
                      type="button"
                      aria-pressed={value === note}
                      onClick={() => {
                        reset()
                        setNote(value)
                      }}
                    >
                      {title}
                    </button>
                  )
                })}
              </div>
              <label className={s.step}>
                Weight step
                <select value={increment} onChange={(e) => setIncrement(Number(e.target.value))}>
                  {increments.map((n) => (
                    <option key={n} value={n}>
                      {n} kg
                    </option>
                  ))}
                </select>
              </label>
              <button
                className={s.analyze}
                disabled={!ids.length || !note.trim()}
                onClick={() => draft(note)}
              >
                <PenLine size={17} /> Review edits
              </button>
              {problem && (
                <p className={s.warning} role="alert">
                  {problem}
                </p>
              )}
              <details className={s.help}>
                <summary>What can I ask?</summary>
                <p>
                  Use one or two English instructions. Add or remove 1–3 working sets, or change weights by
                  0.1–50%. Name a lift or use “all.” Try “except curls” for one exclusion. Warm-ups always
                  stay intact.
                </p>
                <p>
                  A local classifier reads your note and matches exercise names on this device. Check its
                  interpretation below. Only confirmed changes and source routines go to the server when
                  connected.
                </p>
              </details>
            </div>
          </fieldset>
        </aside>
        <section className={s.workspace} aria-label="Edit workspace" tabIndex={-1} ref={workspace}>
          <div className={s.intro}>
            <div>
              <div className={s.eyebrow}>
                <span /> {sample ? 'Sample rehearsal · No Hevy writes' : 'Routine editor'}
              </div>
              <h1>{subject}</h1>
            </div>
            {plan && !reviewing && !clarifying && (
              <button className={s.textButton} onClick={() => setShowSource(!showSource)}>
                {showSource ? <ArrowLeft size={15} /> : <FileText size={15} />}
                {showSource ? 'Back to changes' : 'View originals'}
              </button>
            )}
          </div>

          {results ? (
            <div className={s.result} data-rehearsal={sample}>
              {sample && <span className={s.simulation}>Simulation · In memory</span>}
              <div className={s.badge}>{unresolved ? <Info size={36} /> : <CircleCheck size={36} />}</div>
              <h2>
                {unresolved
                  ? 'Review needed'
                  : sample
                    ? 'Rehearsal complete'
                    : remaining.length
                      ? 'Copy verified'
                      : 'Copies verified'}
              </h2>
              <p>
                {sample
                  ? 'Synthetic preview only. Nothing was sent to Hevy.'
                  : 'The original routines are untouched.'}
              </p>
              {receipts.map((record) => (
                <div className={s.receipt} key={record.item.source.id}>
                  <div>
                    <strong>{record.item.copy.title}</strong>
                    <p>{record.detail}</p>
                  </div>
                  {record.status === 'uncertain' ? (
                    <button className={s.textButton} disabled={busy} onClick={() => reconcile(record)}>
                      Check saved copy
                    </button>
                  ) : record.status === 'rehearsed' || record.status === 'verified' ? (
                    <Check size={22} />
                  ) : (
                    <Info size={20} />
                  )}
                </div>
              ))}
              <p>
                <ShieldCheck size={16} /> Originals preserved ·{' '}
                {review.map((item) => item.source.title).join(', ')}
              </p>
              {remaining.length > 0 && !unresolved && (
                <button
                  className={s.primary}
                  disabled={busy}
                  onClick={() =>
                    confirm(
                      remaining.map((r) => r.item),
                      receipts.filter((r) => r.status !== 'pending'),
                    )
                  }
                >
                  Confirm remaining copy
                </button>
              )}
              <div className={s.footer}>
                <button
                  className={s.textButton}
                  disabled={busy}
                  onClick={() => {
                    reset()
                    setNote('')
                    window.scrollTo(0, 0)
                  }}
                >
                  <Undo2 size={16} /> Start again
                </button>
                <button className={s.textButton} onClick={() => download(review)}>
                  <Download size={16} /> Export preview
                </button>
              </div>
            </div>
          ) : reviewing ? (
            <div className={s.result}>
              <h2>{sample ? 'Rehearse the save' : 'Create in Hevy'}</h2>
              <p>
                {sample
                  ? 'This checks synthetic copies in memory without accessing your account.'
                  : 'This creates new routines in your account, one at a time. Your originals stay intact.'}
              </p>
              {review.map((item) => (
                <section key={item.source.id} className={s.copy}>
                  <h3>{item.copy.title}</h3>
                  {item.source.exercises
                    .filter((e) => item.edits.some((edit) => e.index === edit.index))
                    .map((e) => (
                      <div key={e.index}>
                        <strong>{e.title}</strong>
                        <span>{exerciseSummary(applyEdits(e, item.edits, item.increment))}</span>
                      </div>
                    ))}
                  <label className={s.approve}>
                    <input
                      type="checkbox"
                      aria-label={'Approve copy of ' + item.source.title}
                      checked={approvedCopies.includes(item.source.id)}
                      disabled={busy}
                      onChange={() => approveCopies(toggle(approvedCopies, item.source.id))}
                    />
                    {sample ? 'Include this copy in the rehearsal' : 'Approve this new copy'}
                  </label>
                </section>
              ))}
              <div className={s.footer}>
                <button
                  className={s.textButton}
                  disabled={busy}
                  onClick={() => {
                    approveCopies([])
                    setReview([])
                    focusWorkspace()
                  }}
                >
                  <ArrowLeft size={16} /> Back to edits
                </button>
                <button
                  className={s.primary}
                  disabled={busy || !review.every((item) => approvedCopies.includes(item.source.id))}
                  onClick={() => confirm(review)}
                >
                  {busy ? 'Verifying…' : sample ? 'Confirm rehearsal' : 'Confirm and create'}
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          ) : clarifying && plan ? (
            <div className={s.result}>
              {plan.clarify.map((c) => (
                <section key={c.phrase}>
                  <h2>Which “{c.phrase}”?</h2>
                  <p>More than one movement matches. Choose the variations to edit.</p>
                  {c.variants.map((e) => (
                    <label className={s.option} key={e.exercise_template_id}>
                      <input
                        type="checkbox"
                        checked={variants.includes(variantKey(c.phrase, e.exercise_template_id))}
                        onChange={() =>
                          setVariants(toggle(variants, variantKey(c.phrase, e.exercise_template_id)))
                        }
                      />
                      <Equipment name={e.title} />
                      <span>
                        <strong>{e.title}</strong>
                        <small>
                          {selected
                            .filter((r) =>
                              r.exercises.some((x) => x.exercise_template_id === e.exercise_template_id),
                            )
                            .map((r) => r.title)
                            .join(' · ')}
                        </small>
                      </span>
                    </label>
                  ))}
                </section>
              ))}
              <div className={s.footer}>
                <button className={s.textButton} onClick={() => setVariants([...new Set(ambiguous)])}>
                  Select all variations
                </button>
                <button
                  className={s.primary}
                  disabled={
                    !plan.clarify.every((c) =>
                      c.variants.some((e) => variants.includes(variantKey(c.phrase, e.exercise_template_id))),
                    )
                  }
                  onClick={() => {
                    setClarifying(false)
                    focusWorkspace()
                  }}
                >
                  Show changes <ArrowRight size={16} />
                </button>
              </div>
            </div>
          ) : showDiff ? (
            <>
              <div className={s.subhead}>
                <p>
                  <strong>
                    {chosen.length} of {visible.length}
                  </strong>{' '}
                  edits selected
                  {chosen.length > 0 && (
                    <span className={s.batchSize}>
                      {' '}
                      · {new Set(chosen.map((c) => c.routine.id)).size}{' '}
                      {new Set(chosen.map((c) => c.routine.id)).size === 1 ? 'routine' : 'routines'}
                    </span>
                  )}
                </p>
                <button
                  className={s.textButton}
                  disabled={!enabled.length}
                  onClick={() =>
                    setRejected(chosen.length === enabled.length ? enabled.map((c) => c.key) : [])
                  }
                >
                  {chosen.length === enabled.length ? 'Deselect all' : 'Select all'}
                </button>
              </div>
              {selected.map((r) => {
                const edits = visible.filter((c) => c.routine === r)
                if (!edits.length) return null
                return (
                  <section className={s.group} key={r.id}>
                    <div className={s.headRow}>
                      <h3>
                        <FileText size={16} />
                        {r.title}
                      </h3>
                      <span>Original</span>
                      <span>Proposed</span>
                    </div>
                    {edits.map((c) => (
                      <Change
                        key={c.key}
                        change={c}
                        increment={increment}
                        approved={!rejected.includes(c.key)}
                        onToggle={() => setRejected(toggle(rejected, c.key))}
                      />
                    ))}
                  </section>
                )
              })}
              <div className={s.safe}>
                <ShieldCheck size={17} />
                <span>
                  Warm-ups stay intact.
                  {plan.protected.length > 0 ? ' Excluded ' + plan.protected.join(', ') + '.' : ''}{' '}
                  {visible.some((c, i) => visible.slice(0, i).some((prev) => prev.exercise === c.exercise))
                    ? 'Edits are shown separately. Review the combined copy before confirming.'
                    : 'Inspect each edit for the calculation.'}
                </span>
              </div>
              {invalid && (
                <p className={s.warning} role="alert">
                  {invalid}
                </p>
              )}
              {!canWrite && (
                <p className={s.warning}>Saving to Hevy is disabled. Export your private preview below.</p>
              )}
              <div className={s.footer}>
                <button className={s.textButton} disabled={!canPreview} onClick={() => download(batch)}>
                  <Download size={16} /> Export preview
                </button>
                {canWrite && (
                  <button
                    className={s.primary}
                    disabled={!canPreview}
                    onClick={() => {
                      approveCopies([])
                      setReview(batch)
                      focusWorkspace()
                    }}
                  >
                    Review {batch.length} {batch.length === 1 ? 'copy' : 'copies'}
                    <ArrowRight size={17} />
                  </button>
                )}
              </div>
              <p className={s.disclaimer}>
                {sample
                  ? 'Sample rehearsal · no account changes'
                  : 'Creates new routines only after confirmation'}
              </p>
            </>
          ) : (
            <>
              {selected.length === 0 ? (
                <p>Select a routine to inspect its exercises.</p>
              ) : (
                <p>Enter a note to preview edits to these routines.</p>
              )}
              {selected.map((r) => (
                <RoutineView routine={r} key={r.id} />
              ))}
            </>
          )}
        </section>
      </main>
    </div>
  )
}

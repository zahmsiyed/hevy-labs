import { useDialog } from '../../packages/ui/useDialog'
import { useMemo, useState, type ReactNode } from 'react'
import {
  ArrowLeftRight,
  ArrowRight,
  Check,
  ChevronDown,
  Download,
  Dumbbell,
  Pencil,
  Plus,
  X,
} from 'lucide-react'
import { type AppProps, type Unit, formatLoad } from '../../packages/core/types'
import { shortDate } from '../../packages/training/history'
import {
  adapted,
  visitIndex,
  getMachine,
  history,
  sampleGyms,
  tagVisits,
  type Tags,
  type Profile,
  type Machine,
} from './history'
import s from './local.module.css'
import { backup, restore, uniqueNames } from './settings'

function Landscape({ id }: { id: number }) {
  return (
    <svg viewBox="0 0 200 120" preserveAspectRatio="xMaxYMax meet" aria-hidden>
      <circle cx="128" cy="55" r="32" fill={id % 2 ? '#fcd78d' : '#ffd881'} />
      {id % 2 ? (
        <>
          <path fill="#b1a8e1" d="M0 120L70 30L90 65L149 10L200 97V120Z" />
          <path fill="#fff9ea" d="M118 39L149 10L173 51L148 34L140 48L133 37Z" />
          <path fill="#7f70ae" d="M0 120L105 61L132 79L200 55V120Z" />
          <path fill="#423377" d="M0 120L128 98L200 72V120Z" />
          {[93, 114, 132, 180, 194].map((x) => (
            <path key={x} fill="#423377" d={`M${x} ${125 - x * 0.22}l9 -29l10 29Z`} />
          ))}
        </>
      ) : (
        <>
          <path fill="#f7a575" d="M0 120V97L44 78L68 81L94 60L150 94L200 60V120Z" />
          <path fill="#d55836" d="M0 120Q54 94 115 86T200 78V120Z" />
          <path d="M5 112H90M34 105H133M75 94H180" stroke="#ffce92" strokeWidth="3" />
          <path fill="#743321" d="M91 120L157 98H200V120ZM149 99L154 47H166L173 105ZM149 46L160 32L171 46Z" />
          <path d="M159 53V60" stroke="#fff1cc" strokeWidth="5" />
        </>
      )}
    </svg>
  )
}
function Modal({ children, title, close }: { children: ReactNode; title: string; close: () => void }) {
  const r = useDialog()
  return (
    <dialog className={s.modal} ref={r} onCancel={close} aria-label={title}>
      <div className={s.heading}>
        <h2>{title}</h2>
        <button aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  )
}
export default function App({ mode, workouts, routines, controls }: AppProps) {
  const lifts = new Map(
    [...workouts, ...routines].flatMap((w) =>
      w.exercises.map((e) => [e.exercise_template_id, e.title] as const),
    ),
  )
  const logged = new Set(workouts.flatMap((w) => w.exercises.map((e) => e.exercise_template_id)))
  const [profiles, edit] = useState<Profile[]>(() =>
    mode === 'sample'
      ? sampleGyms
      : [
          { name: 'My gym', machines: {} },
          { name: 'Second gym', machines: {} },
        ],
  )
  const [tags, assign] = useState<Tags>(() =>
    mode === 'sample' ? Object.fromEntries(workouts.slice(0, -1).map((w, i) => [w.id, i % 2])) : {},
  )
  const [draft, rename] = useState<string[]>([])
  const [message, notify] = useState('')
  const [pending, stage] = useState<ReturnType<typeof restore>>()
  const [undo, record] = useState<Tags>()
  const [selection, mark] = useState<string[]>([])
  const [review, preview] = useState(false)
  const [destination, to] = useState(0)
  const [routine, choose] = useState(0)
  const [focus, inspect] = useState(0)
  const [gym, switchGym] = useState(0)
  const [split, separate] = useState(true)
  const [unit, units] = useState<Unit>('kg')
  const [view, open] = useState('')
  const list =
    routine === -1
      ? [...logged]
      : routines.length
        ? routines[routine].exercises.map((e) => e.exercise_template_id)
        : [...lifts.keys()]
  const ids = [...new Set(list)]
  const active = ids[focus]
  const profile = profiles[gym]
  const setup = getMachine(profile, active)
  const visits = useMemo(() => visitIndex(workouts), [workouts])
  const records = history(visits, tags, active)
  const current = records.filter((r) => r.gym === gym)
  const unknown = workouts.filter((w) => !Object.hasOwn(tags, w.id))
  const plan = adapted(profile, gym, list, visits, tags)
  const latest = current.at(-1)
  const kg = (v: number) => formatLoad(v, unit) + ' ' + unit
  const vals = records.map((v) => v.kg)
  const max = Math.max(1, ...vals)
  const min = Math.max(0, Math.min(...vals, max) - Math.max(5, max * 0.08))
  const top = max + Math.max(4, max * 0.05)
  const x = (i: number) => (records.length === 1 ? 265 : 50 + (i * 445) / (records.length - 1))
  const y = (v: number) => 195 - (178 * (v - min)) / (top - min)
  function save(m: Partial<Machine>) {
    edit(
      profiles.map((p, j) =>
        j !== gym ? p : { ...p, machines: { ...p.machines, [active]: { ...setup, ...m } } },
      ),
    )
  }
  function close() {
    open('')
    preview(false)
    mark([])
    notify('')
    stage(undefined)
  }
  async function loadFile(file: File) {
    stage(undefined)
    notify('')
    try {
      if (file.size > 1000000) throw Error()
      stage(restore(await file.text(), { mode, workouts, routines }))
    } catch {
      notify('Choose a valid LocoLift file from this view and workout history. Nothing was changed.')
    }
  }
  function download(text: string, name: string) {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }))
    link.download = name
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 500)
  }
  function setGym(n: number) {
    switchGym(n)
    separate(true)
    to(n)
  }
  function exportPlan() {
    const text = [
      profile.name,
      routines[routine]?.title ?? 'My lifts',
      'Last observed loads at this gym. Confirm the current setup before training.',
      ...plan.map(({ id, target, last, setup }, i) =>
        [
          i + 1,
          lifts.get(id),
          target ? lifts.get(target) : 'Station unavailable',
          setup?.label,
          setup?.setup,
          last ? kg(last.kg) + ' on ' + shortDate(last.date) : 'No load assigned',
        ]
          .filter(Boolean)
          .join(' · '),
      ),
    ]
    download(text.join('\n'), 'locolift-plan.txt')
  }
  return (
    <div className={s.page}>
      <header>
        <strong>
          <Dumbbell /> LocoLift
        </strong>
        {controls}
      </header>
      <main>
        <div className={s.heading}>
          <h1>Choose your gym</h1>
          <button
            onClick={() => {
              rename(profiles.map((p) => p.name))
              open('profiles')
            }}
          >
            <Pencil size={15} /> Edit gyms
          </button>
        </div>
        <div className={s.gyms}>
          {profiles.map((p, n) => (
            <button key={n} aria-pressed={gym === n} onClick={() => setGym(n)}>
              <Landscape id={n} />
              <span>
                {gym === n ? <Check size={15} /> : <ArrowLeftRight size={15} />}{' '}
                {gym === n ? 'Selected' : 'Switch gym'}
              </span>
              <strong>{p.name}</strong>
            </button>
          ))}
        </div>
        {active && (
          <section className={s.stationLog} aria-label="Current machine" data-gym={gym % 2}>
            <div aria-live="polite" aria-atomic="true" key={gym + ':' + active}>
              <h2>
                {lifts.get(active)} <span>· {profile.name}</span>
              </h2>
              {setup.available ? (
                <div className={s.preset}>
                  <div>
                    <span>Last load</span>
                    <b>{latest ? kg(latest.kg) : '—'}</b>
                    <small>{latest ? shortDate(latest.date) : 'No visit assigned'}</small>
                  </div>
                  <div>
                    <span>My setup</span>
                    <strong>{setup.setup || 'Add settings'}</strong>
                    <small>{setup.label || 'Machine unnamed'}</small>
                  </div>
                </div>
              ) : (
                <p>
                  Unavailable here.{' '}
                  {setup.alternative && getMachine(profile, setup.alternative).available
                    ? 'Preview ' + lifts.get(setup.alternative) + ' instead.'
                    : 'Choose an alternative in the station settings.'}
                </p>
              )}
            </div>
            <div className={s.shortcuts}>
              <button onClick={() => document.getElementById('edit-station')?.focus()}>
                <Pencil size={15} aria-hidden /> Station settings
              </button>
              <button onClick={() => open('assign')}>Assign visits ({unknown.length} unassigned)</button>
              {undo && (
                <button
                  onClick={() => {
                    assign(undo)
                    record(undefined)
                  }}
                >
                  Undo
                </button>
              )}
            </div>
          </section>
        )}
        <div className={s.routine}>
          {routines.length ? (
            <label>
              <select
                aria-label="Routine"
                value={routine}
                onChange={(e) => {
                  choose(+e.target.value)
                  inspect(0)
                }}
              >
                {routines.map((r, i) => (
                  <option key={r.id} value={i}>
                    {r.title}
                  </option>
                ))}
                {!!logged.size && <option value={-1}>All logged lifts</option>}
              </select>
              <ChevronDown size={19} />
            </label>
          ) : (
            <h2>Logged lifts</h2>
          )}
          {!!ids.length && (
            <button className={s.primary} onClick={() => open('plan')}>
              Preview plan <ArrowRight size={17} />
            </button>
          )}
        </div>
        {!active ? (
          <p>Choose a routine with exercises or log a workout to begin.</p>
        ) : (
          <>
            <div className={s.tabs}>
              {ids.map((id, i) => (
                <button key={id} onClick={() => inspect(i)} aria-pressed={i === focus}>
                  {lifts.get(id)}
                  {!getMachine(profile, id).available ? ' · Away' : ''}
                </button>
              ))}
            </div>
            <div className={s.workspace}>
              <div className={s.station}>
                <span className={s.kicker}>Station at {profile.name}</span>
                <h2 id="edit-station" tabIndex={-1}>
                  {lifts.get(active)}
                </h2>
                <label className={s.toggle}>
                  <input
                    type="checkbox"
                    checked={setup.available}
                    onChange={(e) => save({ available: e.target.checked })}
                  />{' '}
                  Available here
                </label>
                {setup.available ? (
                  <>
                    <label>
                      Machine name
                      <input
                        placeholder="e.g. Press 01"
                        maxLength={60}
                        value={setup.label}
                        onChange={(e) => save({ label: e.target.value })}
                      />
                    </label>
                    <label>
                      My setup
                      <input
                        placeholder="Seat, pin, attachment"
                        maxLength={120}
                        value={setup.setup}
                        onChange={(e) => save({ setup: e.target.value })}
                      />
                    </label>
                  </>
                ) : (
                  <>
                    <label>
                      Swap for a lift you’ve logged
                      <select
                        value={getMachine(profile, setup.alternative).available ? setup.alternative : ''}
                        onChange={(e) => save({ alternative: e.target.value })}
                      >
                        <option value="">Leave out for now</option>
                        {[...logged]
                          .filter((id) => id !== active && getMachine(profile, id).available)
                          .map((id) => (
                            <option key={id} value={id}>
                              {lifts.get(id)}
                            </option>
                          ))}
                      </select>
                    </label>
                    <p>
                      The preview uses that lift’s own history at this gym. We never convert between machines.
                    </p>
                  </>
                )}
              </div>
              <section className={s.plot}>
                <div className={s.heading}>
                  <h2>Machine history</h2>
                  <button aria-label="Change weight units" onClick={() => units(unit === 'kg' ? 'lb' : 'kg')}>
                    {unit} <ArrowLeftRight size={14} />
                  </button>
                </div>
                <div className={s.filters}>
                  <button aria-pressed={!split} onClick={() => separate(false)}>
                    Combined
                  </button>
                  <button aria-pressed={split} onClick={() => separate(true)}>
                    By gym
                  </button>
                </div>
                {records.length ? (
                  <>
                    <svg
                      viewBox="0 0 530 221"
                      role="img"
                      aria-label="Heaviest working set for each visit. View session details below."
                    >
                      {[0, 1, 2, 3].map((n) => {
                        const v = min + ((top - min) * n) / 3
                        return (
                          <g key={n}>
                            <path d={'M50 ' + y(v) + 'H501'} stroke="#dddde2" strokeDasharray="5 4" />
                            <text x="38" textAnchor="end" y={y(v) + 5}>
                              {Math.round(Number(formatLoad(v, unit)))}
                            </text>
                          </g>
                        )
                      })}
                      {(split ? [...profiles.map((_, n) => n), null] : [-1]).map((n) => {
                        const points = records.flatMap((r, i) =>
                          n === -1 || r.gym === n ? [{ ...r, i }] : [],
                        )
                        const color =
                          n === null ? '#747681' : n === -1 ? '#222535' : palette[n % palette.length]
                        return (
                          <g key={String(n)}>
                            {n !== null && (
                              <polyline
                                fill="none"
                                stroke={color}
                                strokeWidth={n === gym ? 4 : 3}
                                strokeDasharray={n >= 0 && n % 2 === 1 ? '7 4' : undefined}
                                strokeLinejoin="round"
                                points={points.map((r) => x(r.i) + ',' + y(r.kg)).join(' ')}
                              />
                            )}
                            {points.map((r) => (
                              <circle
                                key={r.id}
                                cx={x(r.i)}
                                cy={y(r.kg)}
                                r={n === gym ? 6 : 4}
                                stroke={color}
                                strokeWidth={3}
                                fill={n === gym ? color : '#fff'}
                              >
                                <title>
                                  {shortDate(r.date)} · {kg(r.kg)}
                                </title>
                              </circle>
                            ))}
                          </g>
                        )
                      })}
                      <text x="50" y="219">
                        {shortDate(records[0].date)}
                      </text>
                      {records.length > 1 && (
                        <text textAnchor="end" x="500" y="219">
                          {shortDate(records.at(-1)!.date)}
                        </text>
                      )}
                    </svg>
                    <div className={s.legend}>
                      {split
                        ? profiles.map((p, n) => (
                            <span key={n}>
                              <i style={{ background: palette[n % palette.length] }} />
                              {p.name}
                              {n % 2 ? ' · dashed' : ' · solid'}
                            </span>
                          ))
                        : 'All machines · labels are not directly comparable'}
                      {split && records.some((r) => r.gym === null) && (
                        <span>
                          <i />
                          Unassigned
                        </span>
                      )}
                    </div>
                  </>
                ) : (
                  <p>No weighted working sets on record for this lift.</p>
                )}
                <details>
                  <summary>Session details</summary>
                  {records.map((r) => (
                    <p key={r.id}>
                      {shortDate(r.date)} · {kg(r.kg)} ·{' '}
                      {r.gym === null ? 'Unassigned' : profiles[r.gym].name}
                    </p>
                  ))}
                </details>
              </section>
            </div>
          </>
        )}
        <div className={s.note}>
          One station per exercise at each gym. Changes stay here until reload.
          <button onClick={() => open('backup')}>Save or restore settings</button>
        </div>
      </main>
      {view === 'profiles' && (
        <Modal title="Your gyms" close={close}>
          {draft.map((name, i) => (
            <label key={i}>
              Gym {i + 1}
              <input
                maxLength={26}
                value={name}
                onChange={(e) => rename(draft.map((p, j) => (i === j ? e.target.value : p)))}
              />
            </label>
          ))}
          {draft.length < palette.length && (
            <button onClick={() => rename([...draft, 'Gym ' + (draft.length + 1)])}>
              <Plus size={16} /> Add gym
            </button>
          )}
          <p>Use distinct private labels. No location permission needed.</p>
          {!uniqueNames(draft) && <p role="alert">Each gym needs a different name.</p>}
          <button
            className={s.primary}
            disabled={!uniqueNames(draft)}
            onClick={() => {
              edit(draft.map((name, i) => ({ name: name.trim(), machines: profiles[i]?.machines ?? {} })))
              close()
            }}
          >
            Done
          </button>
        </Modal>
      )}
      {view === 'backup' && (
        <Modal title="Private settings" close={close}>
          <p>
            This file contains your gym labels, station settings and assigned workout IDs in plain text. Keep
            it private. Remove it from your device when no longer needed.
          </p>
          <button
            className={s.primary}
            onClick={() => download(backup(mode, profiles, tags), 'locolift-settings.json')}
          >
            <Download size={17} /> Save settings file
          </button>
          <label>
            Restore your own file
            <input
              type="file"
              accept=".json"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) void loadFile(file)
              }}
            />
          </label>
          {message && <p role="alert">{message}</p>}
          {pending && (
            <>
              <p>
                Replace the current settings with {pending.profiles.map((p) => p.name).join(', ')} and{' '}
                {Object.keys(pending.tags).length} matching visits? Only stations and visits in this history
                can be restored.
              </p>
              <button
                className={s.primary}
                onClick={() => {
                  edit(pending.profiles)
                  assign(pending.tags)
                  setGym(0)
                  record(undefined)
                  close()
                }}
              >
                Replace settings
              </button>
            </>
          )}
        </Modal>
      )}
      {view === 'assign' && (
        <Modal title={review ? 'Review assignment' : 'Assign visits'} close={close}>
          {!review ? (
            <>
              <label>
                Destination
                <select value={destination} onChange={(e) => to(+e.target.value)}>
                  {profiles.map((p, n) => (
                    <option key={n} value={n}>
                      {p.name}
                    </option>
                  ))}
                  <option value={-1}>Unassigned</option>
                </select>
              </label>
              <p>Choose complete workouts by date. Each visit can be changed later.</p>
              <button disabled={!selection.length} className={s.primary} onClick={() => preview(true)}>
                Preview assignment ({selection.length})
              </button>
            </>
          ) : (
            <>
              <p>
                Assign {selection.length} visits to <b>{profiles[destination]?.name ?? 'Unassigned'}</b>,
                including all exercises in each workout.
              </p>
              <button
                className={s.primary}
                onClick={() => {
                  record(tags)
                  assign(tagVisits(tags, selection, destination < 0 ? null : destination))
                  close()
                }}
              >
                Confirm assignment
              </button>
              <button onClick={() => preview(false)}>Edit selection</button>
            </>
          )}
          {!workouts.length && <p>No workouts to assign yet.</p>}
          {workouts
            .filter((w) => !review || selection.includes(w.id))
            .map((w) => (
              <label className={s.visit} key={w.id}>
                {!review && (
                  <input
                    type="checkbox"
                    checked={selection.includes(w.id)}
                    onChange={(e) =>
                      mark(e.target.checked ? [...selection, w.id] : selection.filter((id) => id !== w.id))
                    }
                  />
                )}
                <span>
                  {w.title}
                  <small>{new Date(w.start_time).toLocaleString()}</small>
                </span>
                <small>{Object.hasOwn(tags, w.id) ? profiles[tags[w.id]].name : 'Unassigned'}</small>
              </label>
            ))}
        </Modal>
      )}
      {view === 'plan' && (
        <Modal title={profile.name + ' plan'} close={close}>
          <p>{routines[routine]?.title ?? 'Logged lifts'} · Last loads here, for reference only.</p>
          {plan.map(({ id, target, setup, last }, i) => (
            <div key={i} className={s.line}>
              <b>
                {lifts.get(id)}
                {target !== id && ' → ' + (target ? lifts.get(target) : 'Unavailable')}
              </b>
              <p>{[setup?.label, setup?.setup].filter(Boolean).join(' · ')}</p>
              {target && (
                <small>{last ? kg(last.kg) + ' on ' + shortDate(last.date) : 'No load assigned here'}</small>
              )}
            </div>
          ))}
          <button className={s.primary} onClick={exportPlan}>
            <Download size={17} /> Export private plan
          </button>
        </Modal>
      )}
    </div>
  )
}
const palette = ['#be4a22', '#664eb6', '#147557', '#23529a']

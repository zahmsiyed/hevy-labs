import { useDialog } from '../../packages/ui/useDialog'
import { Fragment, useMemo, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronRight,
  List,
  RefreshCw,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import type { AppProps } from '../../packages/core/types'
import {
  buildTimeline,
  dateText,
  dateAt,
  yearAt,
  EXTRA,
  interval,
  parseLabels,
  span,
  UNKNOWN,
  type Entry,
  type Preferences,
} from './rotation'
import s from './Moving.module.css'

const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const initial: Preferences = {
  labels: ['Push', 'Pull', 'Legs'],
  start: 1,
  zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
}
const modes = { weeks: 'Weeks', cycles: 'Rotations', list: 'List' }
type Mode = keyof typeof modes
const phase = (label: number, labels: string[]) =>
  labels[label] ?? (label === EXTRA ? 'Extra' : 'Unclassified')
const tone = (label: number) => s['tone' + (label < 0 ? 'Other' : label)]
const plural = (n: number, noun: string) => n + ' ' + noun + (n === 1 ? '' : 's')
const num = (i: number) => String(i).padStart(2, '0')

function Logo() {
  return (
    <svg
      width="40"
      height="34"
      viewBox="0 0 40 34"
      fill="none"
      strokeWidth="5"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {['#df5e40', '#4e8267', '#9473cf'].map((stroke, i) => (
        <path key={i} d="M3 19C20 19 17 3 37 3" transform={'translate(0 ' + i * 6 + ')'} stroke={stroke} />
      ))}
    </svg>
  )
}

function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const dialog = useDialog()
  return (
    <dialog
      ref={dialog}
      aria-label={title}
      className={s.dialog}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
    >
      <div>
        <div className={s.line}>
          <h2>{title}</h2>
          <button aria-label="Close" onClick={close}>
            <X size={22} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

function Setup({
  prefs,
  close,
  save,
  hasEdits,
}: {
  prefs: Preferences
  close: () => void
  save: (next: Preferences) => void
  hasEdits: boolean
}) {
  const [labels, setLabels] = useState(prefs.labels.join(', '))
  const [zone, setZone] = useState(prefs.zone)
  const [start, setStart] = useState(prefs.start)
  const parsed = parseLabels(labels)
  const zones = new Set([initial.zone, 'UTC', ...Intl.supportedValuesOf('timeZone')])
  return (
    <Modal title="Set your rotation" close={close}>
      <p>
        Use two to six distinct phase names in the order you train. Titles and shared exercises suggest
        labels. You can correct any session.
      </p>
      <div className={s.preset}>
        {['Push, Pull, Legs', 'Upper, Lower', 'A, B, C'].map((value) => (
          <button key={value} onClick={() => setLabels(value)}>
            {value}
          </button>
        ))}
      </div>
      <label>
        Phase names, separated by commas
        <input value={labels} onChange={(e) => setLabels(e.target.value)} />
      </label>
      {!parsed && (
        <p role="alert">
          Use 2–6 unique names of up to 22 characters each. Extra, Unclassified, Other and Missing are
          reserved.
        </p>
      )}
      {hasEdits && parsed && parsed.join() !== prefs.labels.join() && (
        <p role="status">Changing phases clears your session corrections.</p>
      )}
      <label>
        Calendar week starts on
        <select value={start} onChange={(e) => setStart(Number(e.target.value))}>
          {weekdays.map((day, i) => (
            <option key={day} value={i}>
              {day}
            </option>
          ))}
        </select>
      </label>
      <label>
        Time zone
        <select value={zone} onChange={(e) => setZone(e.target.value)}>
          {[...zones].map((z) => (
            <option key={z}>{z}</option>
          ))}
        </select>
      </label>
      <button
        className={s.apply}
        disabled={!parsed}
        onClick={() => parsed && save({ labels: parsed, start, zone })}
      >
        Update rotation <ArrowRight size={18} />
      </button>
    </Modal>
  )
}

function Record({
  entries,
  e,
  prefs,
  close,
  save,
  corrected,
}: {
  entries: Entry[]
  e: Entry
  prefs: Preferences
  close: () => void
  save: (phase?: number) => void
  corrected: boolean
}) {
  const [choice, choose] = useState(e.label)
  const before = entries[e.index - 1]
  const time = (item: Entry) =>
    new Date(item.workout.start_time).toLocaleString('en-US', {
      timeZone: prefs.zone,
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      timeZoneName: 'short',
    })
  return (
    <Modal title="Session detail" close={close}>
      {before && (
        <div className={s.interval}>
          <div>
            <i className={tone(before.label)} />
            <div>
              <b>{before.workout.title}</b>
              <small>{time(before)}</small>
            </div>
          </div>
          <strong>{span(interval(entries, e))} between starts</strong>
          <div>
            <i className={tone(e.label)} />
            <div>
              <b>{e.workout.title}</b>
              <small>{time(e)}</small>
            </div>
          </div>
        </div>
      )}
      {!before && (
        <p>
          <b>{e.workout.title}</b> · {time(e)}. First recorded session in this history.
        </p>
      )}
      <p>
        {before && 'A gap only measures time between recorded sessions. '}
        {e.reason}
      </p>
      <h3>Exercises</h3>
      <ul>
        {e.workout.exercises.map((ex, i) => (
          <li key={i}>{ex.title}</li>
        ))}
      </ul>
      {!e.workout.exercises.length && <p>No exercises in this record.</p>}
      <label>
        Session label
        <select value={choice} onChange={(ev) => choose(Number(ev.target.value))}>
          {[...prefs.labels.keys(), UNKNOWN, EXTRA].map((n) => (
            <option key={n} value={n}>
              {phase(n, prefs.labels)}
            </option>
          ))}
        </select>
      </label>
      <button className={s.apply} onClick={() => save(choice)}>
        Save label <ArrowRight size={18} />
      </button>
      {corrected && (
        <button className={s.restore} onClick={() => save()}>
          Restore automatic label
        </button>
      )}
      <small>Your corrections stay on this page until you reload.</small>
    </Modal>
  )
}

function Timeline({ workouts }: Pick<AppProps, 'workouts'>) {
  const [prefs, configure] = useState(initial)
  const [edits, correct] = useState(new Map<string, number>())
  const [mode, setMode] = useState<Mode>('weeks')
  const [selection, select] = useState<string>()
  const [modal, open] = useState<'setup' | Entry>()
  const close = () => open(undefined)
  const { entries, weeks, cycles, longest, omitted } = useMemo(
    () => buildTimeline(workouts, prefs, edits),
    [workouts, prefs, edits],
  )
  const { labels, start } = prefs
  const extras = cycles.some((c) => c.extras.length > 0)
  const complete = cycles.filter((c) => c.slots.every(Boolean)).length
  const switchView = (next: Mode) => {
    if (next === mode) return
    if (
      document.startViewTransition &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches &&
      entries.length < 120
    )
      document.startViewTransition(() => flushSync(() => setMode(next)))
    else setMode(next)
  }
  if (!entries.length)
    return (
      <main className={s.wrap}>
        <h1>No dated sessions yet</h1>
        <p>Log a workout in Hevy or explore a rotation using the sample.</p>
      </main>
    )
  const first = entries[0],
    last = entries.at(-1)!
  const selected = entries.find((e) => e.workout.id === selection) ?? longest ?? first
  const cycle = cycles.findIndex((row) => row.slots.includes(selected) || row.extras.includes(selected))
  const inspect = (e: Entry) => {
    select(e.workout.id)
    open(e)
  }
  const years = yearAt(first.day) !== yearAt(last.day)
  const columns =
    mode === 'weeks'
      ? Array.from({ length: 7 }, (_, i) => weekdays[(i + start) % 7].slice(0, 3))
      : [...labels, ...(extras ? ['Other'] : [])]
  const item = (e: Entry) => {
    const name = phase(e.label, labels)
    const extra = e.extra && e.label !== EXTRA ? ' · Extra' : ''
    return (
      <button
        key={e.workout.id}
        data-session={e.index}
        aria-current={selected === e ? 'true' : undefined}
        onClick={() => inspect(e)}
        className={s.session + ' ' + tone(e.label)}
        style={{ viewTransitionName: 'workout-' + e.index }}
      >
        <span className={s.day}>
          {mode === 'weeks' && <span className={s.sr}>{dateText(e.day).split(' ')[0]} </span>}
          {mode === 'weeks' ? dateAt(e.day) : dateText(e.day, mode === 'list')}
        </span>{' '}
        <b>
          {name}
          {extra}
        </b>
        {mode === 'list' && (
          <>
            <span>{e.workout.title}</span>
            <small>{e.index ? span(interval(entries, e)) + ' gap' : 'First'}</small>
          </>
        )}
        {mode !== 'list' && (
          <>
            <i aria-hidden="true" />
            <span className={s.sr}>{' · ' + yearAt(e.day) + ' · ' + e.workout.title}</span>
          </>
        )}
        <span className={s.short} aria-hidden="true">
          {e.label >= 0 ? e.label + 1 : e.label === EXTRA ? '+' : '?'}
        </span>
      </button>
    )
  }
  return (
    <main className={s.wrap}>
      <div className={s.headline}>
        <div>
          <small>
            {plural(entries.length, 'session')} ·{' '}
            {first.day === last.day
              ? dateText(last.day, true)
              : dateText(first.day, years) + ' – ' + dateText(last.day, true)}
          </small>
          <h1>
            <span>{plural(weeks.length, 'active week')}</span>{' '}
            <span>{plural(complete, 'complete rotation')}</span>
          </h1>
        </div>
        <div className={s.tabs}>
          {(Object.keys(modes) as Mode[]).map((key, i) => {
            const Icon = [CalendarDays, RefreshCw, List][i]
            return (
              <button key={key} aria-pressed={mode === key} onClick={() => switchView(key)}>
                <Icon size={16} />
                {modes[key]}
              </button>
            )
          })}
        </div>
      </div>
      <div className={s.board}>
        <div className={s.line}>
          <div className={s.legend}>
            {labels.map((name, i) => (
              <span key={name}>
                <i className={tone(i)}>{i + 1}</i>
                <em className={tone(i)} aria-hidden="true" />
                {name}
                <small>{entries.filter((e) => e.label === i).length}</small>
              </span>
            ))}
            {extras && (
              <span>
                <i className={s.toneOther}>+</i>Other
              </span>
            )}
          </div>
          <button className={s.settings} onClick={() => open('setup')}>
            <SlidersHorizontal size={16} /> Set rotation
          </button>
        </div>
        <div className={s.track} aria-live="polite">
          <button
            onClick={() => inspect(selected)}
            aria-label={'Inspect selected session on ' + dateText(selected.day, true)}
          >
            <i className={tone(selected.label)} />
            {dateText(selected.day, years)} · {phase(selected.label, labels)}
            {selected.extra && selected.label !== EXTRA ? ' · Extra' : ''} <ArrowUpRight size={16} />
          </button>
          <span>Cycle {num(cycle + 1)}</span>
        </div>
        {mode === 'list' ? (
          <div className={s.list}>{entries.map(item)}</div>
        ) : (
          <div className={s.scroller}>
            <div
              className={s.grid + ' ' + (mode === 'weeks' ? s.weeks : s.cycles)}
              style={{
                gridTemplateColumns: 'var(--label) repeat(' + columns.length + ', minmax(0,1fr))',
                minWidth: mode === 'cycles' ? 48 + columns.length * 55 : undefined,
              }}
            >
              <span className={s.column}>{mode === 'weeks' ? 'Week' : 'Cycle'}</span>
              {columns.map((col, i) => (
                <span key={i} className={s.column}>
                  {col}
                </span>
              ))}
              {mode === 'weeks'
                ? weeks.map((week, i) => {
                    const skipped = i ? (week.first - weeks[i - 1].first) / 7 - 1 : 0
                    return (
                      <Fragment key={week.first}>
                        {skipped > 0 && <div className={s.gap}>{plural(skipped, 'week')} without logs</div>}
                        <span className={s.row}>{dateText(week.first, years)}</span>
                        {week.days.map((day, j) => (
                          <div key={j} className={s.cell}>
                            {day.length ? day.map(item) : <span>{dateAt(week.first + j)}</span>}
                          </div>
                        ))}
                      </Fragment>
                    )
                  })
                : cycles.map((row, i) => (
                    <Fragment key={i}>
                      <span className={s.row}>
                        {num(i + 1)}
                        <small>
                          {row.slots.every(Boolean) ? plural(row.last - row.first + 1, 'day') : 'Partial'}
                        </small>
                      </span>
                      {row.slots.map((slot, j) => (
                        <div className={s.cell} key={j}>
                          {slot ? item(slot) : <span>Missing</span>}
                        </div>
                      ))}
                      {extras && <div className={s.cell}>{row.extras.map(item)}</div>}
                    </Fragment>
                  ))}
            </div>
          </div>
        )}
        <div className={s.caption}>
          <span>Select a session to inspect or relabel it.</span>
          <span aria-live="polite">
            {mode === 'weeks'
              ? prefs.zone
              : mode === 'cycles'
                ? complete + ' of ' + cycles.length + ' cycles complete'
                : plural(entries.length, 'session') + ' by start time'}
          </span>
        </div>
      </div>
      <div className={s.notes}>
        <div>
          <h2>{mode === 'weeks' ? 'Follow a session' : 'Reading the rotation'}</h2>
          <p>
            {mode === 'weeks'
              ? 'Select a date, then switch to Rotations. The outlined workout moves to its training phase.'
              : 'An earlier phase starts a new cycle. Repeated phases and uncertain labels stay in Other. Days include both start and end dates.'}
          </p>
          {omitted > 0 && <p>{omitted} duplicate or undated records excluded.</p>}
        </div>
        {longest && (
          <button onClick={() => inspect(longest)}>
            <div>
              <small>Longest gap</small>
              <strong>
                {span(interval(entries, longest))} · {dateText(entries[longest.index - 1].day, years)} –{' '}
                {dateText(longest.day, years)}
              </strong>
            </div>
            <ArrowUpRight size={24} />
          </button>
        )}
      </div>
      <details>
        <summary>
          <ChevronRight size={16} /> How labels and dates work
        </summary>
        <p>
          One phase name in a workout title gives a direct match. Otherwise we compare exercise IDs against
          titled and manually labeled sessions. We require two shared exercises and at least half of all
          distinct exercises across both sessions. Ties between phases stay unclassified.
        </p>
        <p>
          Missing means no phase was identified in that rotation. A gap in logging cannot establish that you
          missed a workout. Session days follow {prefs.zone}. Intervals use elapsed time, shown in completed
          hours for longer gaps.
        </p>
      </details>
      {modal === 'setup' && (
        <Setup
          prefs={prefs}
          close={close}
          hasEdits={edits.size > 0}
          save={(next) => {
            if (next.labels.join() !== labels.join()) correct(new Map())
            configure(next)
            close()
          }}
        />
      )}
      {typeof modal === 'object' && (
        <Record
          entries={entries}
          e={modal}
          prefs={prefs}
          close={close}
          corrected={edits.has(modal.workout.id)}
          save={(value) => {
            const copy = new Map(edits)
            if (value == null) copy.delete(modal.workout.id)
            else copy.set(modal.workout.id, value)
            correct(copy)
            close()
            requestAnimationFrame(() =>
              document.querySelector<HTMLButtonElement>('[data-session][aria-current="true"]')?.focus(),
            )
          }}
        />
      )}
    </main>
  )
}

export default function MovingSplit({ workouts, controls }: AppProps) {
  return (
    <div className={s.app}>
      <header className={s.wrap}>
        <div className={s.brand}>
          <Logo />
          The Moving Split
        </div>
        {controls}
      </header>
      <Timeline workouts={workouts} />
    </div>
  )
}

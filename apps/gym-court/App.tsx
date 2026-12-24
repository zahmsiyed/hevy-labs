import { useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Scale,
  Gavel,
  X,
  FolderOpen,
  MessageSquareQuote,
} from 'lucide-react'
import type { AppProps } from '../../packages/core/types'
import { docket, minutes } from './cases'
import { Judge } from './Judge'
import s from './court.module.css'

const dateLabel = (t: string) =>
  new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
const digits = (n: number) => String(n).padStart(2, '0')
export default function App({ workouts, mode, controls }: AppProps) {
  const [today] = useState(() => (mode === 'sample' ? new Date('2026-12-23T12:00:00Z') : new Date()))
  const cases = docket(workouts, today)
  const [page, setPage] = useState(0)
  const [plea, decide] = useState<'guilty' | 'innocent' | null>(null)
  const [defense, showDefense] = useState(false)
  const ref = useRef<HTMLDialogElement>(null)
  const charge = cases[page]
  function turn(n: number) {
    setPage((n + cases.length) % cases.length)
    decide(null)
    showDefense(false)
  }
  function open(isDefense: boolean) {
    showDefense(isDefense)
    ref.current?.showModal()
  }
  return (
    <div className={s.page}>
      <header>
        <span className={s.brand}>
          <Scale aria-hidden />
          Gym Court
        </span>
        {controls}
      </header>
      <main>
        <div className={s.bar}>
          <span>
            <i /> Court in session
          </span>
          <span className={s.date}>Weekly docket &nbsp; / &nbsp; {dateLabel(today.toISOString())}</span>
          {charge && (
            <div className={s.pager}>
              <button disabled={cases.length < 2} aria-label="Previous case" onClick={() => turn(page - 1)}>
                <ArrowLeft />
              </button>
              {digits(page + 1)} / {digits(cases.length)}{' '}
              <button disabled={cases.length < 2} aria-label="Next case" onClick={() => turn(page + 1)}>
                <ArrowRight />
              </button>
            </div>
          )}
        </div>
        <section className={s.board}>
          <div className={s.illustration}>
            <Judge verdict={!!plea} />
          </div>
          <div className={s.sheet} aria-live="polite">
            {!charge ? (
              <>
                <p className={s.meta}>Court adjourned</p>
                <h1>No charges today.</h1>
                <p>
                  There are no completed sessions with a usable duration in this history. Return after logging
                  a workout.
                </p>
              </>
            ) : plea ? (
              <div className={s.verdict}>
                <span className={s.meta}>
                  <Gavel /> The ruling
                </span>
                <h1 className={plea === 'guilty' ? s.guilty : s.innocent}>
                  {plea === 'guilty' ? 'Guilty' : 'Acquitted'}
                </h1>
                <p>{plea === 'guilty' ? charge.sentence : charge.defense}</p>
                <p className={s.aside}>
                  {plea === 'guilty'
                    ? 'The court appreciates your honesty.'
                    : 'Case dismissed. Take your gym bag with you.'}
                </p>
                <div className={s.actions}>
                  <button onClick={() => decide(null)}>Appeal ruling</button>
                  {cases.length > 1 && (
                    <button onClick={() => turn(page + 1)}>
                      Next charge <ArrowRight />
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <>
                <span className={s.meta}>
                  <Gavel /> Charge No. {digits(page + 1)}
                </span>
                <h1>
                  {charge.title}
                  <em>.</em>
                </h1>
                <p>{charge.argument}</p>
                <p className={s.aside}>{charge.quip}</p>
                <div className={s.links}>
                  <button onClick={() => open(false)}>
                    <FolderOpen /> View evidence
                  </button>
                  <button onClick={() => open(true)}>
                    <MessageSquareQuote /> Hear defense
                  </button>
                </div>
                <div className={s.plea}>How do you plead?</div>
                <div className={s.actions}>
                  <button onClick={() => decide('innocent')}>Not guilty</button>
                  <button onClick={() => decide('guilty')}>
                    Guilty <Gavel />
                  </button>
                </div>
              </>
            )}
          </div>
        </section>
        <div className={s.sub}>
          <BookOpen size={17} />{' '}
          {mode === 'sample'
            ? 'Fictional case file for demonstration.'
            : 'Based on up to 30 recent workouts.'}{' '}
          Only you can see your verdict.
        </div>
      </main>
      <dialog
        className={s.dialog}
        ref={ref}
        aria-labelledby="exhibit"
        onClick={(e) => {
          if (e.target === ref.current) ref.current.close()
        }}
      >
        {charge && (
          <article>
            <div className={s.bar}>
              <span className={s.meta}>Case No. {digits(page + 1)}</span>
              <button aria-label="Close" onClick={() => ref.current?.close()}>
                <X />
              </button>
            </div>
            <h2 id="exhibit">{defense ? 'The defense' : 'Exhibit A'}</h2>
            <p>{defense ? charge.defense : charge.argument}</p>
            {(defense ? charge.evidence.slice(0, 1) : charge.evidence).map((w) => (
              <section key={w.id}>
                <h3>{w.title}</h3>
                <small>
                  {dateLabel(w.start_time)} · {minutes(w)} min
                </small>
                {w.exercises.map((e, i) => (
                  <div key={i} className={s.log}>
                    <strong>{e.title}</strong>
                    <span>{e.sets.map((t) => t.reps ?? '—').join(' · ')} reps</span>
                  </div>
                ))}
              </section>
            ))}
            <button className={s.back} onClick={() => ref.current?.close()}>
              Back to court <ArrowRight />
            </button>
          </article>
        )}
      </dialog>
    </div>
  )
}

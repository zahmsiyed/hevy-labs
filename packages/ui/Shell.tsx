import { JudgeGuide } from './JudgeGuide'
import { disclosures } from '../core/disclosures'
import { useDialog } from './useDialog'
import { useEffect, useRef, useState, type ComponentType } from 'react'
import { CircleHelp, Link2, Unlink, X } from 'lucide-react'
import type { AppProps, Dataset } from '../core/types'
import { catalog, type AppId } from '../core/catalog'
import s from './shell.module.css'
import { validData } from '../core/validate'

type Session = { connected: boolean; configured: boolean; writesEnabled: boolean }
type Live = Dataset & { partial: boolean }
type Props = { slug: AppId; App: ComponentType<AppProps>; sample: Dataset }
const rights = (id: AppId) =>
  catalog[id].scopes
    .map(
      (scope) =>
        ({
          'read-workout': 'read your logged workouts',
          'read-routine': 'read your saved routines',
          'modify-routine': ownerTest
            ? 'read saved routines. Hevy also grants editing permission, but writes are disabled during testing'
            : 'read routines and create copies after you confirm each change',
        })[scope],
    )
    .join(' and ')
const links = { privacy: 'Privacy', terms: 'Terms', support: 'Support' }
const authResult = new URLSearchParams(location.search).get('auth')
const controller = import.meta.env.VITE_CONTROLLER
const contact = import.meta.env.VITE_CONTACT
const hosting = import.meta.env.VITE_HOSTING_DISCLOSURE
const ownerTest = import.meta.env.VITE_OWNER_TEST === 'true'
const hostedSample = import.meta.env.VITE_HOSTED_SAMPLE === 'true'
const legalReady = Boolean(controller && contact && hosting)
function Info({ slug, page }: { slug: AppId; page: keyof typeof links }) {
  const name = catalog[slug].name
  return (
    <main className="system-page">
      <a href={'/' + slug + '/'}>← Back to {name}</a>
      <h1>
        {name} · {links[page]}
      </h1>
      {ownerTest && (
        <p>
          Only the owner can connect during this test. A secure cookie enables testing in an approved browser
          for 30 days. The app checks the Hevy username during sign-in. Other visitors use fictional sample
          records.
        </p>
      )}
      {legalReady && hostedSample && (
        <p role="status">
          Public sample by {controller}. Sign-in is off. The following connected features are reserved for the
          owner-only test.
        </p>
      )}
      {!legalReady && (
        <p role="status">
          {hostedSample
            ? 'Public sample by ' +
              controller +
              '. Hevy account access is off. The connected features below are a draft pending review.'
            : 'Local evaluation draft. Operator contact, hosting and legal terms require confirmation before live use.'}
        </p>
      )}
      {hostedSample && (
        <p>
          This sample uses fictional workouts. Any edits stay in this browser. Vercel serves this site and
          processes request information such as IP addresses, browser details and page paths for delivery and
          security. No Hevy records are requested. Do not enter private training information.
        </p>
      )}
      {page === 'privacy' ? (
        <>
          <p>
            {catalog[slug].pitch} With your permission, {name} can {rights(slug)}. You can explore fictional
            records without signing in.
          </p>
          <h2>What happens to your information</h2>
          <p>
            We request records from Hevy when you open your connected view. The app uses exercise details,
            dates and targets for your requested result. It keeps loaded records in memory during use. We do
            not sell your data, combine it with other athletes’ data or train models with it.
          </p>
          <p>
            Hevy can send a profile image and username with sign-in. We discard them. The server keeps an
            encrypted grant and an app-specific account reference for up to 24 hours. An essential cookie
            identifies this session. Sign-in state expires in ten minutes.
          </p>
          <h2>How {name} uses your records</h2>
          <p>{disclosures[slug].privacy}</p>
          <p>
            Our server uses short-lived request counts to respect Hevy’s limits. We do not use third-party
            analytics. Only Hevy and the operator’s hosting services handle connected requests.
          </p>
          <h2>Control and deletion</h2>
          <p>
            Choose Disconnect to remove this connection and its stored data. You can also revoke access in
            Hevy under Settings → Apps and AI plugins. Revocation takes effect at Hevy immediately. This
            service removes the grant when it detects revocation or when the session expires. Close open views
            to clear the on-screen data. Keep any exports private.
          </p>
          <p>
            {hosting} Contact the operator to request access, correction or erasure, or to withdraw consent.
            You may contact your local data protection authority.
          </p>
        </>
      ) : page === 'terms' ? (
        <>
          <p>
            Use {name} with your own eligible Hevy account and only with permission to process the information
            you supply. You retain rights in your records. Respect Hevy’s terms and limits.
          </p>
          <p>
            This independent project is unaffiliated with Hevy. Its outputs depend on your records, units and
            settings. Check them before acting. Training observations are informational and cannot substitute
            for personal medical or coaching advice.
          </p>
          {slug === 'pit-stop' && (
            <p>
              Check both sides of the bar, equipment ratings, collars and your surroundings before each lift.
              Use a spotter where appropriate.
            </p>
          )}
          {slug === 'red-pen' && (
            <p>
              Read each proposed change carefully. You control whether a new routine is created. If a result
              is uncertain, check your account before trying again.
            </p>
          )}
          <p>
            Do not circumvent access restrictions, misuse other people’s data or disrupt the service. Access
            depends on availability and may end if authorization expires.
          </p>
        </>
      ) : (
        <>
          <p>{catalog[slug].pitch}</p>
          <h2>Getting started</h2>
          <p>
            Explore sample data first. Connect Hevy opens the consent flow when integration access is enabled.
            No account details are needed for the sample.
          </p>
          <h2>Missing results</h2>
          <p>
            Check the exercise type, date range and recorded targets. Incomplete history can limit
            comparisons. If your access expired, reconnect. If Hevy has limited requests, wait five minutes.
            Never send passwords, tokens or private workout logs in a support request.
          </p>
        </>
      )}
      {legalReady && (
        <p>
          Operator · {controller} · <a href={'mailto:' + contact}>{contact}</a>
        </p>
      )}
      <small>
        {name} · v{catalog[slug].version}
      </small>
    </main>
  )
}

function Login({ slug, close, configured }: { slug: AppId; close: () => void; configured: boolean }) {
  const ref = useDialog()
  return (
    <dialog className={s.dialog} ref={ref} onCancel={close} aria-labelledby="sign-in">
      <button className={s.close} aria-label="Close" onClick={close}>
        <X size={20} />
      </button>
      <h2 id="sign-in">Connect Hevy</h2>
      <p>
        {catalog[slug].name} needs permission to {rights(slug)}. Your sample stays separate.
      </p>
      {configured && legalReady ? (
        <>
          <p>
            By continuing, you authorize this app to retrieve and process the requested data for your session.
            Disconnect at any time. Read the <a href={'/' + slug + '/privacy'}>privacy notice</a> and{' '}
            <a href={'/' + slug + '/terms'}>terms</a>.
          </p>
          <a className={s.primary} href={'/api/' + slug + '/connect'}>
            Continue to Hevy
          </a>
        </>
      ) : (
        <>
          <p>
            {ownerTest
              ? 'Hevy sign-in is limited to the owner during testing. You can use the sample without an account.'
              : 'This build runs with sample data. Account access requires a configured Hevy integration and privacy details.'}
          </p>
          <button className={s.primary} onClick={close}>
            Return to sample
          </button>
        </>
      )}
    </dialog>
  )
}

export function Shell(props: Props) {
  const page = location.pathname.split('/')[2]
  if (page === 'judge') return <JudgeGuide slug={props.slug} />
  if (Object.hasOwn(links, page)) return <Info slug={props.slug} page={page as keyof typeof links} />
  return <Experience {...props} />
}
function Experience({ slug, App, sample }: Props) {
  const [session, setSession] = useState<Session>()
  const [result, setResult] = useState<Live>()
  const [open, toggle] = useState(false)
  const [error, report] = useState('')
  const sampleOnly = new URLSearchParams(location.search).get('sample') === '1'
  const [demo, preview] = useState(sampleOnly)
  const [attempt, retry] = useState(0)
  const [loading, wait] = useState(true)
  const [offline, setOffline] = useState(!navigator.onLine)
  const base = '/api/' + slug + '/'
  const channel = useRef<BroadcastChannel | null>(null)
  useEffect(() => {
    const status = () => setOffline(!navigator.onLine)
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) location.reload()
    }
    const logout = (event: MessageEvent) => {
      if (event.data === 'disconnect') location.reload()
    }
    channel.current = typeof BroadcastChannel === 'function' ? new BroadcastChannel(slug) : null
    channel.current?.addEventListener('message', logout)
    addEventListener('online', status)
    addEventListener('offline', status)
    addEventListener('pageshow', restore)
    return () => {
      channel.current?.close()
      channel.current = null
      removeEventListener('online', status)
      removeEventListener('offline', status)
      removeEventListener('pageshow', restore)
    }
  }, [slug])
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      report('')
      wait(true)
      setResult(undefined)
      const read = async (path: string) => {
        const response = await fetch(base + path, {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(42000)]),
          cache: 'no-store',
        })
        if (!response.ok) {
          if (response.status === 401 && !controller.signal.aborted) {
            // The grant expired, but the operator still has a configured client.
            setSession((previous) => previous && { ...previous, connected: false, writesEnabled: false })
            if (path === 'data') channel.current?.postMessage('disconnect')
            throw Error('Your connection expired. Please reconnect to Hevy.')
          }
          if (response.status === 429)
            throw Error('Hevy is limiting requests. Wait five minutes, then try again.')
          throw Error('Couldn’t load your account. Please try again.')
        }
        return response.json()
      }
      const state = (await read('session')) as Session
      if (controller.signal.aborted) return
      if (typeof state?.connected !== 'boolean' || typeof state.configured !== 'boolean')
        throw Error('Couldn’t verify your connection.')
      setSession(state)
      if (state.connected && authResult === 'connected') {
        const url = new URL(location.href)
        url.searchParams.delete('auth')
        history.replaceState(history.state, '', url)
      }
      if (state.connected && !sampleOnly) {
        const data = (await read('data')) as Live
        if (!validData(data)) throw Error('Hevy returned an incomplete response.')
        if (!controller.signal.aborted) setResult(data)
      }
    }
    void load()
      .catch((e) => {
        if (!controller.signal.aborted)
          report(
            e instanceof TypeError || e instanceof SyntaxError || e instanceof DOMException
              ? 'Couldn’t reach Hevy. Check your connection and retry.'
              : e.message,
          )
      })
      .finally(() => {
        if (!controller.signal.aborted) wait(false)
      })
    return () => controller.abort()
  }, [attempt, base, sampleOnly])
  async function disconnect() {
    wait(true)
    report('')
    setResult(undefined)
    try {
      const response = await fetch(base + 'disconnect', {
        method: 'POST',
        headers: { 'X-Hevy-Action': '1' },
        signal: AbortSignal.timeout(12000),
      })
      if (!response.ok) throw Error()
      channel.current?.postMessage('disconnect')
      location.replace('/' + slug + '/')
    } catch {
      report('Disconnect failed. Reconnect to the internet and retry, or revoke access in Hevy settings.')
      wait(false)
    }
  }
  const live = !!result && !demo
  const controls = (
    <div className={s.controls}>
      <span>{live ? 'Connected' : 'Sample data'}</span>
      {session?.connected ? (
        <>
          {sampleOnly && <button onClick={() => location.assign('/' + slug + '/')}>My data</button>}
          {result && <button onClick={() => preview(!demo)}>{demo ? 'My data' : 'Sample'}</button>}
          <button onClick={disconnect}>
            <Unlink size={14} /> Disconnect
          </button>
        </>
      ) : (
        <button onClick={() => toggle(true)}>
          <Link2 size={16} /> Connect Hevy
        </button>
      )}
    </div>
  )
  const empty = live && !result.workouts.length && !result.routines.length
  return (
    <>
      {offline && (
        <div className={s.notice} role="status">
          You’re offline. Connect to the internet to refresh your account.
        </div>
      )}
      {authResult && !session?.connected && !loading && !error && (
        <div className={s.notice} role="status">
          {authResult === 'denied'
            ? 'Connection canceled. You can still use the sample.'
            : 'Sign-in didn’t complete. Please try again.'}
        </div>
      )}
      {loading ? (
        <main className="system-page" role="status">
          Loading {catalog[slug].name}…
        </main>
      ) : (
        <>
          {error && (
            <div className={s.notice} role="alert">
              {error} <button onClick={() => retry(attempt + 1)}>Retry</button>
            </div>
          )}
          {live && result.partial && (
            <div className={s.notice} role="status">
              Only part of your history is available. Results cover loaded records only.
            </div>
          )}
          {empty ? (
            <main className="system-page">
              {controls}
              <h1>No records yet</h1>
              <p>
                No compatible data was returned for {catalog[slug].name}. Log a session or routine in Hevy and
                refresh this page.
              </p>
              <button onClick={() => preview(true)}>Explore sample data</button>
            </main>
          ) : (
            <App
              key={live ? 'live' : 'sample'}
              {...(live ? result : sample)}
              mode={live ? 'connected' : 'sample'}
              writesEnabled={live && session?.writesEnabled}
              controls={controls}
            />
          )}
          {open && <Login slug={slug} configured={!!session?.configured} close={() => toggle(false)} />}
        </>
      )}
      <footer className={s.footer}>
        <span>
          {catalog[slug].name} · v{catalog[slug].version}
        </span>
        <a className={s.guideLink} href={'/' + slug + '/judge'}>
          Judge guide
        </a>
        <a href={'/' + slug + '/judge#source'}>Source</a>
        {Object.entries(links).map(([k, title]) => (
          <a key={k} href={'/' + slug + '/' + k}>
            {k === 'support' && <CircleHelp size={14} />}
            {title}
          </a>
        ))}
      </footer>
    </>
  )
}

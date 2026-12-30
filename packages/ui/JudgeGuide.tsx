import { useEffect } from 'react'
import { ArrowLeft, ArrowUpRight, BookOpen, Link2, Code2 } from 'lucide-react'
import { catalog, type AppId } from '../core/catalog'
import { entries } from '../core/entries'
import { disclosures } from '../core/disclosures'
import s from './guide.module.css'

const repository = 'https://github.com/zahmsiyed/hevy-labs'
const revision = import.meta.env.VITE_SOURCE_REVISION
const pinned = typeof revision === 'string' && /^[a-f0-9]{7,40}$/.test(revision)
export function JudgeGuide({ slug }: { slug: AppId }) {
  const app = catalog[slug]
  const guide = entries[slug]
  const home = '/' + slug + '/'
  const path = 'apps/' + slug
  const source = pinned ? repository + '/tree/' + revision + '/' + path : repository
  useEffect(() => {
    document.title = app.name + ' · Judge guide'
    if (location.hash === '#source') document.getElementById('source')?.focus()
  }, [app.name])
  return (
    <main className={s.guide}>
      <header>
        <a href={home}>
          <ArrowLeft size={17} />
          Back to {app.name}
        </a>
        <span>v{app.version}</span>
      </header>
      <div className={s.intro}>
        <div>Hevy Labs 2027 · {guide.category}</div>
        <h1>{app.name}</h1>
        <p>{app.pitch}</p>
      </div>
      <div className={s.columns}>
        <section>
          <h2>
            <BookOpen />
            Judge guide
          </h2>
          <p>
            Try this one-minute walkthrough with fictional training records. The sample leaves your account
            untouched.
          </p>
          <ol>
            {guide.steps.map((step) => (
              <li key={step}>
                {step.split('**').map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))}
              </li>
            ))}
          </ol>
          <a className={s.action} href={home + '?sample=1'}>
            Open sample <ArrowUpRight size={18} />
          </a>
        </section>
        <section>
          {import.meta.env.VITE_OWNER_TEST === 'true' && (
            <p>Hevy sign-in is currently restricted to the owner. Other visitors can use the sample.</p>
          )}
          <h2>
            <Link2 />
            Using your own account
          </h2>
          {import.meta.env.VITE_HOSTED_SAMPLE === 'true' && (
            <p>
              <strong>This release is sample-only.</strong> Sign-in will be available after integration
              testing and approval.
            </p>
          )}
          <p>
            Open the app and select <strong>Connect Hevy</strong>. Check the requested permissions. Continue
            through Hevy with your own account. If a session is already connected, select{' '}
            <strong>My data</strong> in the sample.
          </p>
          <p>{guide.live}</p>
          <p>
            Choose <strong>Disconnect</strong> when finished. If sign-in is unavailable, this installation
            supports sample testing only.
          </p>
          <a className={s.action} href={home}>
            Open {app.name} <ArrowUpRight size={18} />
          </a>
        </section>
      </div>
      <details>
        <summary>Permissions and limits</summary>
        <p>{disclosures[slug].api}</p>
        <p>{guide.limits}</p>
      </details>
      <section className={s.source} aria-labelledby="source">
        <h2 id="source" tabIndex={-1}>
          <Code2 />
          Source code
        </h2>
        <p>
          Find the interface and browser test in <code>{path}/</code>. Shared code lives in{' '}
          <code>packages/</code> and <code>services/gateway/</code>.
        </p>
        <p>
          {pinned
            ? 'Review the pinned source revision ' + revision + '.'
            : 'For this local build, use the supplied checkout. Access to this revision on GitHub has not been verified.'}
        </p>
        <a href={source} rel="noreferrer" target="_blank">
          {pinned ? 'View release source' : 'Open GitHub repository'} <ArrowUpRight size={17} />
        </a>
      </section>
      <nav aria-label="App information">
        <a href={home + 'privacy'}>Privacy</a>
        <a href={home + 'terms'}>Terms</a>
        <a href={home + 'support'}>Support</a>
      </nav>
    </main>
  )
}

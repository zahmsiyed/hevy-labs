import { createRoot } from 'react-dom/client'
import { catalog, type AppId } from '../core/catalog'
import type { AppProps, Dataset } from '../core/types'
import type { ComponentType } from 'react'
import { Shell } from './Shell'
import './base.css'

const apps = import.meta.glob<{ default: ComponentType<AppProps> }>('../../apps/*/App.tsx')
const samples = import.meta.glob<{ sample: Dataset }>('../../apps/*/sample.ts')
const slug = location.pathname.split('/')[1] as AppId
const root = createRoot(document.getElementById('root')!)
async function mount() {
  const dir = '../../apps/' + slug
  const loadApp = apps[dir + '/App.tsx']
  if (!Object.hasOwn(catalog, slug) || !loadApp) {
    root.render(
      <main className="system-page">
        <h1>Open a training tool</h1>
        {Object.entries(catalog)
          .filter(([id]) => apps['../../apps/' + id + '/App.tsx'])
          .map(([id, entry]) => (
            <p key={id}>
              <a href={'/' + id + '/'}>{entry.name}</a>
            </p>
          ))}
      </main>,
    )
    return
  }
  document.title = catalog[slug].name
  const [{ default: App }, { sample }] = await Promise.all([loadApp(), samples[dir + '/sample.ts']()])
  root.render(<Shell slug={slug} App={App} sample={sample} />)
}
mount().catch(() =>
  root.render(
    <main className="system-page">
      <h1>Couldn’t load the app</h1>
      <button onClick={() => location.reload()}>Try again</button>
    </main>,
  ),
)

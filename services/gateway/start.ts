import { buildGateway, parseClients } from './server'
import { postgres } from './store'

async function start() {
  const env = process.env
  const apps = parseClients(JSON.parse(env.HEVY_APPS ?? '{}'))
  const live = Object.keys(apps).length > 0
  if (live && (!env.DATABASE_URL || !env.HEVY_TOKEN_KEY)) throw new Error('Missing gateway configuration')
  const server = await buildGateway({
    apps,
    key: live ? Buffer.from(env.HEVY_TOKEN_KEY!, 'base64') : undefined,
    store: live ? await postgres(env.DATABASE_URL!) : undefined,
    redPenWrites: env.RED_PEN_WRITES === 'true',
  })
  for (const signal of ['SIGTERM', 'SIGINT'])
    process.once(signal, async () => {
      await server.close()
    })
  const address = await server.listen({ port: Number(env.PORT ?? 4100), host: env.HOST ?? '127.0.0.1' })
  console.info('Gateway listening on %s (%s)', address, live ? 'configured' : 'sample only')
}
start().catch(() => {
  console.error('Gateway failed to start. Check configuration, PostgreSQL and port availability.')
  process.exit(1)
})

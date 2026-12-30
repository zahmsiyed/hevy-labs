import { exercise, routine, set, workout } from '../../packages/core/fixtures'
import type { Routine, Workout } from '../../packages/core/types'
import type { Transport } from '../../packages/hevy/client'
import type { makeCopy } from '../../packages/routines/copy'

/** In-process fake upstream. Never imported by start.ts or selected by a request. */
export class Simulator {
  workouts: Workout[] = Array.from({ length: 11 }, (_, i) =>
    workout('w' + i, '2026-12-10', 'Push day', [exercise('Bench Press', [set(70, 8)], 'bench')]),
  )
  routines: Routine[] = [
    routine('a', 'Upper', [exercise('Cable Row', [set(20, 10, 'warmup'), set(45, 8), set(45, 8)], 'row')]),
  ]
  status = 200
  issued = 0
  refreshed = 0
  created = 0
  loseRefresh = false
  post: 'ok' | 'unknown' | 'failed' | 'lost' | 'mismatch' | 'quota' = 'ok'
  routes: string[] = []
  private refreshTokens = new Map<string, string>()
  private active = new Map<string, string>()

  fetch: Transport = async (url, options) => {
    const { origin, pathname, searchParams } = new URL(url)
    if (origin === 'https://hevy.com' && pathname === '/api/token') {
      const params = options.body as URLSearchParams
      const token = params.get('refresh_token')
      const user = token ? this.refreshTokens.get(token) : params.get('code')
      if (!user || !params.get('client_secret')) return new Response(null, { status: 400 })
      if (token) {
        this.refreshed++
        this.refreshTokens.delete(token)
        if (this.loseRefresh) throw new Error('provider network failure')
      }
      const n = ++this.issued
      this.active.set('Bearer access-' + n, user)
      this.refreshTokens.set('refresh-' + n, user)
      return Response.json({
        access_token: 'access-' + n,
        refresh_token: 'refresh-' + n,
        expires_in: 3600,
        token_type: 'Bearer',
        ...(!token && { user_id: user, username: user }),
      })
    }
    if (origin !== 'https://api.hevyapp.com') throw new Error('Unexpected origin')
    this.routes.push(pathname)
    const account = this.active.get(new Headers(options.headers).get('Authorization') ?? '')
    if (!account) return new Response(null, { status: 401 })
    if (this.status !== 200) return new Response('private upstream detail', { status: this.status })
    if (options.method === 'POST' && pathname === '/v1/routines') {
      this.created++
      if (this.post === 'quota') return new Response(null, { status: 403 })
      if (this.post === 'failed') return new Response(null, { status: 400 })
      if (this.post === 'unknown') throw new Error('lost connection before response')
      const { routine: post } = JSON.parse(String(options.body)) as ReturnType<typeof makeCopy>
      const result: Routine = {
        ...post,
        id: 'new-' + this.created,
        exercises: post.exercises.map((exercise, index) => ({
          ...exercise,
          index,
          title: 'Exercise',
          sets: exercise.sets.map((set, index) => ({ ...set, index })),
        })),
      }
      if (this.post === 'mismatch') result.exercises[0].sets[0].reps = 1
      this.routines.push(result)
      if (this.post === 'lost') throw new Error('response lost after acceptance')
      return Response.json({ routine: result }, { status: 201 })
    }
    if (pathname.startsWith('/v1/routines/')) {
      const source = this.routines.find((r) => r.id === pathname.split('/').at(-1))
      return source ? Response.json({ routine: source }) : new Response(null, { status: 404 })
    }
    const page = Number(searchParams.get('page'))
    const resource = pathname === '/v1/workouts' ? 'workouts' : 'routines'
    const all = resource === 'workouts' ? this.workouts : this.routines
    if (page < 1 || searchParams.get('pageSize') !== '10') return new Response(null, { status: 400 })
    return Response.json({
      page,
      page_count: Math.ceil(all.length / 10),
      [resource]: all.slice((page - 1) * 10, page * 10),
    })
  }
}

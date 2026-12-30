import { ca } from './ca'
import { Pool, type PoolClient } from 'pg'

/** All timestamps are Unix milliseconds. Only opaque identifiers can appear in keys. */
export interface Records {
  read(key: string, now: number): Promise<string | undefined>
  take(key: string, now: number): Promise<string | undefined>
  put(key: string, value: string, deadline: number): Promise<void>
  erase(prefix: string): Promise<void>
  hit(key: string, now: number, windowMs: number): Promise<number>
}

export interface Store extends Records {
  locked<T>(owner: string, work: (rows: Records) => Promise<T>): Promise<T>
  sweep(now: number): Promise<void>
  close(): Promise<void>
}

function operations(db: Pool | PoolClient): Records {
  return {
    async read(key, now) {
      const { rows } = await db.query('SELECT value FROM hevy_records WHERE key = $1 AND deadline > $2', [
        key,
        now,
      ])
      return rows[0]?.value
    },
    // A callback can consume a state only once, even with multiple gateway replicas.
    async take(key, now) {
      const { rows } = await db.query(
        'DELETE FROM hevy_records WHERE key = $1 AND deadline > $2 RETURNING value',
        [key, now],
      )
      return rows[0]?.value
    },
    async put(key, value, deadline) {
      await db.query(
        `INSERT INTO hevy_records (key, value, deadline) VALUES ($1, $2, $3)
        ON CONFLICT (key) DO UPDATE SET value = excluded.value, deadline = excluded.deadline`,
        [key, value, deadline],
      )
    },
    async erase(prefix) {
      await db.query('DELETE FROM hevy_records WHERE starts_with(key, $1)', [prefix])
    },
    // An atomic upsert keeps the request counter shared across workers and apps.
    async hit(key, now, windowMs) {
      const { rows } = await db.query(
        `INSERT INTO hevy_records AS old (key, value, deadline) VALUES ($1, '1', $2)
        ON CONFLICT (key) DO UPDATE SET
          value = CASE WHEN old.deadline <= $3 THEN '1' ELSE (old.value::integer + 1)::text END,
          deadline = CASE WHEN old.deadline <= $3 THEN excluded.deadline ELSE old.deadline END
        RETURNING value`,
        [key, now + windowMs, now],
      )
      return Number(rows[0].value)
    },
  }
}

export async function postgres(url: string, provisioned = false): Promise<Store> {
  const pool = new Pool({
    // node-postgres replaces an explicit ssl object when sslmode is in the URL.
    connectionString: provisioned ? url.replace(/\?sslmode=verify-full$/, '') : url,
    ...(provisioned ? { ssl: { ca, rejectUnauthorized: true } } : {}),
    // Session-pooled connections retain advisory locks. Keep idle connections short on functions.
    max: provisioned ? 2 : 16,
    idleTimeoutMillis: provisioned ? 1500 : 10000,
    connectionTimeoutMillis: 5000,
    statement_timeout: 15000,
  })
  pool.on('error', () => console.error('Gateway idle database connection lost'))
  try {
    if (provisioned) {
      await pool.query('SELECT key, value, deadline FROM hevy_records LIMIT 0')
    } else
      await pool.query(`CREATE TABLE IF NOT EXISTS hevy_records (
      key text PRIMARY KEY, value text NOT NULL, deadline bigint NOT NULL
    );
    CREATE INDEX IF NOT EXISTS hevy_expiry ON hevy_records(deadline);`)
  } catch (error) {
    await pool.end()
    throw error
  }
  return {
    ...operations(pool),
    async locked(owner, work) {
      const db = await pool.connect()
      // Session lock, deliberately outside a transaction. Save a pending receipt
      // before POST and rotate credentials before any further API calls. Neither
      // operation may roll back if a later read fails or this process exits.
      let reusable = false
      try {
        await db.query('SELECT pg_advisory_lock(hashtextextended($1, 0))', [owner])
        try {
          return await work(operations(db))
        } finally {
          await db.query('SELECT pg_advisory_unlock(hashtextextended($1, 0))', [owner])
          reusable = true
        }
      } finally {
        db.release(!reusable)
      }
    },
    async sweep(now) {
      await pool.query('DELETE FROM hevy_records WHERE deadline <= $1', [now])
    },
    close: () => pool.end(),
  }
}

/** Ephemeral storage for deterministic simulator tests only. */
export function memoryStore(): Store {
  const rows = new Map<string, { value: string; deadline: number }>()
  const locks = new Map<string, Promise<void>>()
  function read(key: string, now: number) {
    const row = rows.get(key)
    return row && row.deadline > now ? row.value : undefined
  }
  const store: Store = {
    async read(key, now) {
      return read(key, now)
    },
    async take(key, now) {
      const old = read(key, now)
      rows.delete(key)
      return old
    },
    async put(key, value, deadline) {
      rows.set(key, { value, deadline })
    },
    async erase(prefix) {
      for (const key of rows.keys()) if (key.startsWith(prefix)) rows.delete(key)
    },
    async hit(key, now, windowMs) {
      const previous = read(key, now)
      const count = Number(previous ?? 0) + 1
      rows.set(key, { value: String(count), deadline: previous ? rows.get(key)!.deadline : now + windowMs })
      return count
    },
    async locked(owner, work) {
      const previous = locks.get(owner)
      let release!: () => void
      const wait = new Promise<void>((resolve) => {
        release = resolve
      })
      locks.set(owner, wait)
      await previous
      try {
        return await work(store)
      } finally {
        release()
        if (locks.get(owner) === wait) locks.delete(owner)
      }
    },
    async sweep(now) {
      for (const [key, row] of rows) if (row.deadline <= now) rows.delete(key)
    },
    async close() {
      rows.clear()
    },
  }
  return store
}

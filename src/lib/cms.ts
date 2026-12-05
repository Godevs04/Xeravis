import { unstable_cache } from 'next/cache'
import { cache } from 'react'
import type { Payload, Where } from 'payload'

import { isDraftMode } from '@/lib/draft-mode'
import { getPayload, resetPayloadCache } from '@/lib/payload'
import { logger } from '@/lib/logger'

const log = logger.child('cms')

function isTransientDbError(error: unknown): boolean {
  const name = error instanceof Error ? error.name : ''
  const message = error instanceof Error ? error.message : String(error)
  return (
    name === 'MongoExpiredSessionError' ||
    name === 'MongoServerSelectionError' ||
    name === 'MongoNetworkError' ||
    name === 'MongoNotConnectedError' ||
    message.includes('Client must be connected') ||
    message.includes('session that has ended') ||
    message.includes('MongoExpiredSessionError') ||
    message.includes('topology was destroyed') ||
    message.includes('connection timed out') ||
    message.includes('MongoNotConnectedError')
  )
}

export async function safePayload<T>(fn: (payload: Payload) => Promise<T>): Promise<T | null> {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const payload = await getPayload()
      return await fn(payload)
    } catch (error) {
      if (attempt < 2 && isTransientDbError(error)) {
        log.warn('Transient DB/session error — resetting Payload client and retrying')
        resetPayloadCache()
        continue
      }
      log.error('Payload query failed:', error)
      return null
    }
  }
  return null
}

/** Cross-request cache for layout globals so soft navigations do not re-hit Mongo every time. */
export const getGlobal = cache(async <T>(slug: string): Promise<T | null> => {
  const read = unstable_cache(
    async () =>
      safePayload(async (payload) => {
        const doc = await payload.findGlobal({ slug: slug as 'site-settings' })
        return doc
      }),
    ['cms-global', slug],
    { revalidate: 60, tags: [`global:${slug}`] },
  )
  return (await read()) as T | null
})

export async function getPublishedDoc<T>(collection: string, id: string): Promise<T | null> {
  return safePayload(async (payload) => {
    const doc = await payload.findByID({
      collection: collection as 'pages',
      id,
      draft: false,
    })
    return doc as T
  })
}

/** Published doc by slug; in Next draft mode (admin preview) returns the latest draft instead. */
export const getPublishedBySlug = cache(
  async <T>(collection: string, slug: string): Promise<T | null> => {
    const draft = await isDraftMode()
    return safePayload(async (payload) => {
      const result = await payload.find({
        collection: collection as 'pages',
        where: {
          slug: { equals: slug },
        },
        limit: 1,
        depth: 2,
        draft,
        overrideAccess: true,
      })
      const doc = result.docs[0] as unknown as (T & { _status?: string }) | undefined
      if (!doc) return null
      if (!draft && doc._status && doc._status !== 'published') return null
      return doc
    })
  },
)

export async function listPublished<T>(
  collection: string,
  options: {
    limit?: number
    sort?: string
    where?: Where
    drafts?: boolean
    depth?: number
  } = {},
): Promise<T[]> {
  const useDrafts = options.drafts !== false
  const limit = options.limit ?? 48
  const sort = options.sort ?? '-updatedAt'
  const depth = options.depth ?? 1
  // Cache common shallow catalog reads (header mega-menus) across navigations.
  const canCache = !options.where && (depth === 0 || depth === 1)
  const run = async () => {
    const result = await safePayload(async (payload) => {
      return payload.find({
        collection: collection as 'pages',
        where: options.where ?? {},
        limit,
        sort,
        depth,
        draft: useDrafts ? false : undefined,
        overrideAccess: true,
      })
    })
    const docs = (result?.docs as unknown as (T & { _status?: string })[]) ?? []
    if (!useDrafts) return docs as T[]
    return docs.filter((doc) => !doc._status || doc._status === 'published') as T[]
  }

  if (!canCache) return run()

  return unstable_cache(
    run,
    ['cms-list', collection, String(limit), sort, String(depth), String(useDrafts)],
    {
      revalidate: 60,
      tags: [`collection:${collection}`],
    },
  )()
}

export async function listDocs<T>(
  collection: string,
  options: {
    limit?: number
    sort?: string
    where?: Where
    depth?: number
  } = {},
): Promise<T[]> {
  return listPublished<T>(collection, { ...options, drafts: false })
}

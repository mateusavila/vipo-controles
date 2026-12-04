import type { H3Event } from 'h3'
import { showcaseSettings } from '../database/schema'
import { showcaseDuration } from '../../shared/showcase'

let generation = 0

const cachedSettings = defineCachedFunction(async (event: H3Event, _generation: number) => {
  const row = await identityDb(event).select().from(showcaseSettings).get()
  return { durationSeconds: row?.durationSeconds ?? showcaseDuration.default }
}, {
  name: 'showcase-settings',
  maxAge: 60,
  swr: false,
  getKey: (_event, version) => String(version),
})

export function readShowcaseSettings(event: H3Event) {
  return cachedSettings(event, generation)
}

export async function saveShowcaseSettings(event: H3Event, durationSeconds: number) {
  await identityDb(event).insert(showcaseSettings).values({ id: 1, durationSeconds })
    .onConflictDoUpdate({ target: showcaseSettings.id, set: { durationSeconds } })
  generation++
  return { durationSeconds }
}

export default defineEventHandler(async event => {
  await requireAdmin(event)
  await rebuildPublicCatalog(event)
  await readShowcaseSettings(event)
  return { ok: true }
})

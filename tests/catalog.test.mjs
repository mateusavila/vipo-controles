import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import { test } from 'node:test'
const source = readFileSync(new URL('../server/utils/catalogDb.ts', import.meta.url), 'utf8')
const logic = source.slice(source.indexOf('export async function matchingPublicControls'), source.indexOf('async function recordCachedSearch')).replaceAll('export ', '')
const controls = [
  { id: '1', name: 'Controle 1', vipoCode: '1', category: 'tv', brands: [{ id: 'lg', name: 'LG' }, { id: 'samsung', name: 'Samsung' }], models: ['Smart'] },
  { id: '2', name: 'Controle 2', vipoCode: '2', category: 'ac', brands: [{ id: 'lg', name: 'LG' }], models: [] },
  { id: '3', name: 'Controle 3', vipoCode: '3', category: 'receptor', brands: [], models: [] },
]
async function run(query) {
 const context = vm.createContext({ cachedCatalog: async () => ({ controls, brands: [] }), publicCacheRevision: async () => 'rev', getValidatedQuery: async () => query, listQuery: { parse: x => x } })
 vm.runInContext(stripTypeScriptTypes(logic), context)
 return { matches: (await context.matchingPublicControls({}, query)).items, groups: await context.publicBrandGroups({}) }
}
test('combines brand and category, omits other brands of shared controls', async () => {
 const { matches, groups } = await run({ brandId: 'lg', category: 'tv' })
 assert.deepEqual(Array.from(matches, x => x.id), ['1'])
 assert.deepEqual(Array.from(groups, x => x.id), ['lg'])
})
test('groups shared controls once in each brand, includes unbranded', async () => {
 const { groups } = await run({})
 assert.deepEqual(Array.from(groups, x => [x.name, x.total]), [['LG', 2], ['Samsung', 1], ['Sem marca', 1]])
})
test('search and category intersect; no empty groups', async () => {
 assert.equal((await run({ q: 'Smart', category: 'ac' })).groups.length, 0)
 assert.equal((await run({ q: 'Smart', category: 'tv' })).matches.length, 1)
})
test('unbranded group retrieves only unbranded controls', async () => {
 assert.deepEqual(Array.from((await run({ brandId: 'none' })).matches, x => x.id), ['3'])
})

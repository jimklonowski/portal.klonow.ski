// The registry is hand-edited and the page trusts it: a live app without a logo is a broken image
// on the front page, and a duplicate id is two cards for one address.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { SUITE_APPS, suiteLogo } from '../shared/utils/suiteApps.ts'

test('every id is a subdomain label, and none repeats', () => {
  const ids = SUITE_APPS.map(a => a.id)
  for (const id of ids) assert.match(id, /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/, id)
  assert.equal(new Set(ids).size, ids.length)
})

test('every live app has a description and a logo in public/logos', () => {
  for (const app of SUITE_APPS.filter(a => a.status === 'live')) {
    assert.ok(app.description, `${app.id}: description`)
    assert.ok(existsSync(new URL(`../public${suiteLogo(app)}`, import.meta.url)), `${app.id}: public${suiteLogo(app)}`)
  }
})

// The link-preview picture is a committed file that the page's tags point at: if either goes
// missing, a shared link shows a broken image and nothing else says so.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

test('the link-preview picture is there, and the size the tags say', () => {
  // public/og/home.png, drawn by `pnpm og`; app/app.vue points the page's tags at it.
  const png = readFileSync(new URL('../public/og/home.png', import.meta.url))
  assert.equal(png.toString('latin1', 1, 4), 'PNG')
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630])
  assert.match(readFileSync(new URL('../app/app.vue', import.meta.url), 'utf8'), /image: '\/og\/home\.png'/)
})

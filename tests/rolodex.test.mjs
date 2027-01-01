// The wheel is drawn from this arithmetic alone, so a slip here is a card standing through
// another one, or a wheel that jumps when it comes round.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ROLODEX, rolodexFall, rolodexMod, rolodexNearest, rolodexPose, rolodexShape } from '../shared/utils/rolodex.ts'

const COUNT = 11
const shape = rolodexShape(COUNT)
const per = shape.leaves + 1
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`)

test('at rest the open card leans back, its leaves behind it, the last bundle on the pile', () => {
  for (const pos of [0, 3, COUNT - 1, COUNT, -4, 2 * COUNT + 5]) {
    const open = rolodexMod(pos, COUNT)
    for (let leaf = 0; leaf < per; leaf++) {
      near(rolodexPose(COUNT, pos, open, leaf, shape).angle, -shape.lean - leaf * shape.step)
      const turned = rolodexPose(COUNT, pos, rolodexMod(open - 1, COUNT), leaf, shape)
      assert.equal(turned.t, 1)
      near(turned.angle, shape.fall + (shape.leaves - leaf) * shape.step)
    }
  }
})

test('a whole turn of the wheel changes nothing', () => {
  for (let pos = -2; pos < 2; pos += 0.37) {
    for (let card = 0; card < COUNT; card++) {
      near(rolodexPose(COUNT, pos, card, 1, shape).angle, rolodexPose(COUNT, pos + COUNT, card, 1, shape).angle)
    }
  }
})

test('no card ever passes through another, and the wheel never wraps onto itself', () => {
  for (let pos = 0; pos < COUNT; pos += 0.01) {
    const poses = []
    for (let card = 0; card < COUNT; card++) {
      for (let leaf = 0; leaf < per; leaf++) poses.push(rolodexPose(COUNT, pos, card, leaf, shape))
    }
    // From the deepest of the pack to the deepest of the pile, the angle only grows.
    poses.sort((a, b) => a.x - b.x)
    for (let i = 1; i < poses.length; i++) {
      assert.ok(poses[i].angle >= poses[i - 1].angle - 1e-9, `pos ${pos.toFixed(2)}: ${poses[i - 1].angle} then ${poses[i].angle}`)
    }
    assert.ok(poses.at(-1).angle - poses[0].angle < 360, `pos ${pos.toFixed(2)}`)
  }
})

test('the fall starts and ends still, and the bundle is down by the next card', () => {
  assert.equal(rolodexFall(0), 0)
  assert.equal(rolodexFall(1), 1)
  assert.ok(rolodexFall(0.5) > 0 && rolodexFall(0.5) < 1)
  assert.ok(ROLODEX.leaves * ROLODEX.stagger + ROLODEX.window <= 1)
})

test('a big wheel packs its cards closer rather than meet round the back', () => {
  const big = rolodexShape(60)
  assert.ok(big.step < ROLODEX.step)
  assert.ok(big.lean + big.fall + 60 * (big.leaves + 1) * big.step < 360)
})

test('the short way round', () => {
  assert.equal(rolodexNearest(COUNT, 0, 1), 1)
  assert.equal(rolodexNearest(COUNT, 0, COUNT - 1), -1)
  assert.equal(rolodexNearest(COUNT, 25, 2), 24)
  assert.equal(rolodexNearest(COUNT, -3, 8), -3)
  assert.equal(rolodexNearest(10, 0, 5), 5)
})

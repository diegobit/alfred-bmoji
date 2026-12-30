'use strict'

const test = require('node:test')
const pack = require('./original/emoji.pack.json')
const addSkinTone = require('../lib/skintone')
const { tones, corrections } = require('./lib/corrections')

// standard can't read the flag v in a literal yet.
// eslint-disable-next-line prefer-regex-literals
const officialEmoji = new RegExp('^\\p{RGI_Emoji}$', 'v')

test('every emoji with a skin tone is in the official list of Unicode', (t) => {
  // Node.js can only check the emoji that it knows.
  const known = Object.entries(pack.emoji).filter(([, details]) =>
    details.skin_tone_support && Number(details.emoji_version) <= Number(process.versions.unicode)
  )
  t.assert.ok(known.length > 300)
  const wrong = known.flatMap(([symbol]) => tones.map(tone => addSkinTone(symbol, tone)))
    .filter(symbol => !officialEmoji.test(symbol))
  t.assert.deepStrictEqual(wrong, [])
})

test('corrects 39 emoji of the original', (t) => {
  t.assert.equal(corrections.size, 39 * 5)
})

test('gives the skin tone only to people and hands', (t) => {
  t.assert.equal(addSkinTone('👍', '🏽'), '👍🏽')
  t.assert.equal(addSkinTone('☝️', '🏽'), '☝🏽')
  t.assert.equal(addSkinTone('🤝', '🏽'), '🤝🏽')
  t.assert.equal(addSkinTone('🧑‍🤝‍🧑', '🏽'), '🧑🏽‍🤝‍🧑🏽')
  t.assert.equal(addSkinTone('👩‍❤️‍👨', '🏽'), '👩🏽‍❤️‍👨🏽')
  t.assert.equal(addSkinTone('🏃‍♀️‍➡️', '🏽'), '🏃🏽‍♀️‍➡️')
})

test('refuses an emoji without people or hands', (t) => {
  t.assert.throws(() => addSkinTone('🦄', '🏽'), /cannot give a skin tone/)
})

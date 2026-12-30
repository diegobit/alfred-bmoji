'use strict'

const test = require('node:test')
const bloodData = require('../lib/blooddata')

const emojiComponents = {
  light_skin_tone: '🏻',
  medium_light_skin_tone: '🏼',
  medium_skin_tone: '🏽',
  medium_dark_skin_tone: '🏾',
  dark_skin_tone: '🏿'
}
const pack = {
  tokens: { happy: { '😀': 3, '🫩': 3, '🤷': 2 } },
  phrases: { 'say what': { '🤷': 1 } },
  emoji: {
    '🤷': { name: 'say "what"', slug: 'what', codepoint: '1F937', skin_tone_support: true },
    '😀': { name: 'grin', slug: 'grin', codepoint: '1F600', skin_tone_support: false }
  },
  orderedEmoji: ['🫩', '😀'],
  emojiComponents
}

test('leaves out emoji without details and encodes token kinds', (t) => {
  t.plan(3)
  const data = bloodData(pack)
  t.assert.match(data, /LISTED: u64 = 1\n/)
  // 😀 has id 0, kind 3 -> 0 | (3 << 12) = 12288; 🤷 has id 1, kind 2 -> 1 | (2 << 12) = 8193
  t.assert.match(data, /TOKEN_HITS: \[u16; 2\] = \[12288, 8193\]/)
  // 🤷 has id 1, isName 1 -> 1 | (1 << 12) = 4097
  t.assert.match(data, /PHRASE_HITS: \[u16; 1\] = \[4097\]/)
})

test('escapes texts for JSON and then for Blood', (t) => {
  t.plan(1)
  t.assert.ok(bloodData(pack).includes(String.raw`say \x5c\x22what\x5c\x22\xf0\x9f\xa4\xb7what1F937\xf0\x9f\xa4\xb7\x01"`))
})

test('refuses a token or phrase with a newline', (t) => {
  t.plan(2)
  t.assert.throws(() => bloodData({ ...pack, tokens: { 'a\nb': {} } }), /newline/)
  t.assert.throws(() => bloodData({ ...pack, phrases: { 'a\nb': {} } }), /newline/)
})

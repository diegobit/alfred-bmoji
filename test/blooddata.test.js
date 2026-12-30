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
  keywords: { happy: ['😀', '🫩', '🤷'] },
  searchTerms: ['happy'],
  emoji: {
    '🤷': { name: 'say "what"', slug: 'what', codepoint: '1F937', skin_tone_support: true },
    '😀': { name: 'grin', slug: 'grin', codepoint: '1F600', skin_tone_support: false }
  },
  orderedEmoji: ['🫩', '😀'],
  emojiComponents
}

test('leaves out emoji without details', (t) => {
  t.plan(3)
  const data = bloodData(pack)
  t.assert.match(data, /LISTED: u64 = 1\n/)
  t.assert.match(data, /HAS_TONES: \[u8; 2\] = b"\\x00\\x01"/)
  t.assert.match(data, /FOUND: \[u16; 2\] = \[0, 1\]/)
})

test('escapes texts for JSON and then for Blood', (t) => {
  t.plan(1)
  t.assert.ok(bloodData(pack).includes(String.raw`say \x5c\x22what\x5c\x22\xf0\x9f\xa4\xb7what1F937"`))
})

test('refuses a keyword with a newline', (t) => {
  t.plan(1)
  t.assert.throws(() => bloodData({ ...pack, keywords: { 'a\nb': [] }, searchTerms: ['a\nb'] }), /newline/)
})

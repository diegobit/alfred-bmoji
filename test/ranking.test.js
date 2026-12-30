'use strict'

// Bilingual (EN + IT) search quality, normalization, singular/plural, and relevance ranking tests.

const test = require('node:test')
const assert = require('node:assert')
const { searchText } = require('./lib/workflow')

const search = (query, look) => JSON.parse(searchText(query, look)).items
const top = (query, n = 5) => search(query).slice(0, n).map(i => i.arg)

// Curated ~100 bilingual queries: [query, expected emoji that must appear within topK, topK]
const CURATED = [
  // Multi-word relevance & phrases (English)
  ['red heart', '❤️', 1],
  ['thumbs up', '👍', 1],
  ['thumbs down', '👎', 1],
  ['crossed fingers', '🤞', 1],
  ['open book', '📖', 1],
  ['book open', '📖', 1],
  ['party popper', '🎉', 1],
  ['birthday cake', '🎂', 1],
  ['hot beverage', '☕', 1],
  ['thinking face', '🤔', 1],
  ['grimacing face', '😬', 1],
  ['flag italy', '🇮🇹', 1],
  ['fire engine', '🚒', 1],
  ['shooting star', '🌠', 1],
  ['christmas tree', '🎄', 1],
  ['money bag', '💰', 1],
  ['police car', '🚓', 1],
  ['alarm clock', '⏰', 1],
  ['teddy bear', '🧸', 1],
  ['middle finger', '🖕', 1],

  // Multi-word relevance & phrases (Italian)
  ['cuore rosso', '❤️', 1],
  ['rosso cuore', '❤️', 1],
  ['pollice in su', '👍', 1],
  ['pollice verso', '👎', 1],
  ['dita incrociate', '🤞', 1],
  ['non lo so', '🤷', 1],
  ['bandiera italia', '🇮🇹', 1],
  ['libro aperto', '📖', 1],
  ['spara coriandoli', '🎉', 1],
  ['torta di compleanno', '🎂', 1],
  ['albero di natale', '🎄', 1],
  ['babbo natale', '🎅', 1],
  ['stella cadente', '🌠', 1],
  ['muso di gatto', '🐱', 1],
  ['muso di cane', '🐶', 1],
  ['buona fortuna', '🤞', 3],
  ['cuore in fiamme', '❤️‍🔥', 1],
  ['fuochi d\'artificio', '🎆', 1],
  ['patatine fritte', '🍟', 1],
  ['palla da calcio', '⚽', 1],

  // Italian single words
  ['gatto', '🐈', 1],
  ['cane', '🐕', 1],
  ['fuoco', '🔥', 1],
  ['stella', '⭐', 1],
  ['sole', '☀️', 1],
  ['casa', '🏠', 1],
  ['treno', '🚆', 1],
  ['pizza', '🍕', 1],
  ['caffe', '☕', 1],
  ['italia', '🇮🇹', 1],
  ['boh', '🤷', 1],
  ['vabbe', '🤷', 2],
  ['auguri', '🎉', 6],
  ['compleanno', '🎂', 1],
  ['festa', '🥳', 1],
  ['cuore', '❤️', 3],
  ['amore', '😍', 5],
  ['montagna', '⛰️', 1],
  ['pioggia', '🌧️', 1],
  ['neve', '❄️', 2],
  ['albero', '🌲', 2],
  ['fiore', '🌼', 2],
  ['soldi', '💰', 1],
  ['tempo', '⌛', 2],
  ['orologio', '⌚', 1],
  ['occhio', '👁️', 1],
  ['uomo', '👨', 1],
  ['donna', '👩', 1],
  ['mano', '✋', 3],
  ['libro', '📖', 2],
  ['sorriso', '😀', 3],
  ['ridere', '🤣', 1],
  ['piangere', '😢', 3],
  ['triste', '😔', 5],
  ['birra', '🍺', 2],
  ['vino', '🍷', 1],
  ['musica', '🎵', 15],
  ['razzo', '🚀', 1],
  ['aereo', '✈️', 5],
  ['bici', '🚲', 6],
  ['macchina', '🚗', 3],
  ['mare', '🏖️', 20],
  ['onda', '🌊', 1],
  ['luna', '🌑', 2],
  ['regalo', '🎁', 2],
  ['felicita', '😊', 5],

  // English single words & shortcodes
  ['fire', '🔥', 1],
  ['star', '⭐', 1],
  ['cat', '🐈', 1],
  ['dog', '🐕', 1],
  ['sun', '☀️', 1],
  ['house', '🏠', 1],
  ['train', '🚆', 1],
  ['coffee', '☕', 2],
  ['italy', '🇮🇹', 1],
  ['rocket', '🚀', 1],
  ['party', '🎉', 1],
  ['ok', '👌', 1],
  ['id', '🆔', 1],
  ['tv', '📺', 1],
  ['+1', '👍', 1],
  ['-1', '👎', 1],
  [':thumbs_up:', '👍', 1],
  ['hear_no_evil', '🙉', 1],
  ['think', '🤔', 1],
  ['grimacing', '😬', 1],

  // Singular & plural equivalence (IT + EN)
  ['gatti', '🐈', 1],
  ['cani', '🐕', 1],
  ['cani', '🐶', 2],
  ['stelle', '⭐', 1],
  ['fuochi', '🔥', 2],
  ['alberi', '🌲', 2],
  ['libri', '📚', 1],
  ['pizze', '🍕', 1],
  ['uomini', '👨', 4],
  ['donne', '👩', 4],
  ['occhi', '👀', 1],
  ['mani', '🙌', 3],
  ['dita', '🤞', 1],
  ['cuori', '💞', 3],
  ['fiori', '💐', 2],
  ['cats', '🐈', 1],
  ['dogs', '🐕', 1],
  ['stars', '⭐', 2],
  ['hearts', '💕', 3],
  ['babies', '👶', 2],
  ['children', '🧒', 3],
  ['teeth', '🦷', 2],
  ['feet', '🦶', 3],
  ['mice', '🐭', 3],
  ['leaves', '🍁', 3],
  ['cherries', '🍒', 1],
  ['flies', '🪰', 1],
  ['boxes', '🍱', 3]
]

test(`curated bilingual search quality (${CURATED.length} queries)`, () => {
  const failures = []
  for (const [query, expected, maxRank] of CURATED) {
    const found = top(query, maxRank)
    if (!found.includes(expected)) {
      failures.push(`${JSON.stringify(query)}: expected ${expected} in top ${maxRank}, got ${JSON.stringify(found)}`)
    }
  }
  assert.deepStrictEqual(failures, [])
})

test('case, accent, and apostrophe folding produce identical results', () => {
  const equivalentPairs = [
    ['felicita', 'felicità'],
    ['felicita', 'FELICITA'],
    ['felicita', 'Felicita\u0300'],
    ['caffe', 'caffè'],
    ['caffe', 'CAFFÈ'],
    ['caffe', 'caffe\u0300'],
    ['vabbe', 'vabbè'],
    ['red heart', 'RED HEART'],
    ['red heart', 'Red Heart'],
    ['cuore rosso', 'Cuore Rosso'],
    ["d'accordo", 'd\u2019accordo'],
    ["d'accordo", 'daccordo'],
    ['heart', ' heart '],
    ['heart', 'heart heart'],
    ['thumbs_up', ':thumbs_up:']
  ]
  for (const [a, b] of equivalentPairs) {
    assert.deepStrictEqual(
      search(a).map(i => i.arg),
      search(b).map(i => i.arg),
      `${JSON.stringify(a)} should match ${JSON.stringify(b)}`
    )
  }
})

test('ranking: exact and multi-word matches strictly outrank substring noise', () => {
  // "red heart" must put ❤️ first and exclude unrelated single-word substring noise (❄️ freddo, 😓 tired, 😒 tired, 🥱 bored)
  const redHeart = search('red heart').map(i => i.arg)
  assert.equal(redHeart[0], '❤️')
  assert.ok(!redHeart.includes('❄️'))
  assert.ok(!redHeart.includes('😓'))
  assert.ok(!redHeart.includes('😒'))
  assert.ok(!redHeart.includes('🥱'))

  // Short 2-letter queries ("ok", "id", "tv") do not drown in mid-word substring matches
  const ok = search('ok').map(i => i.arg)
  assert.equal(ok[0], '👌')
  assert.ok(!ok.includes('📖'), '"ok" should not match "book" via mid-word substring')

  const tv = search('tv').map(i => i.arg)
  assert.equal(tv[0], '📺')
  assert.ok(tv.length <= 10)
})

test('empty, whitespace-only, and colon-only queries return the full list', () => {
  const full = search('').map(i => i.arg)
  assert.equal(full.length, 1914)
  assert.deepStrictEqual(search('   ').map(i => i.arg), full)
  assert.deepStrictEqual(search(':').map(i => i.arg), full)
  assert.deepStrictEqual(search(' : ').map(i => i.arg), full)
})

test('default subtitle pastes into frontmost app, snippet mode pastes as snippet', () => {
  const normal = search('red heart')[0]
  assert.equal(normal.subtitle, 'Paste "❤️" (red heart) into frontmost app')
  const snippet = search('red heart', { snippetapp: 'com.apple.Notes' })[0]
  assert.equal(snippet.subtitle, 'Paste "❤️" (red heart) as snippet')
})

test('no duplicate items and valid Alfred item structure on varied queries', () => {
  for (const query of ['a', 'heart', 'cuore', 'non lo so', 'pollice in su', 'gatto', 'qwertyuiop']) {
    const items = search(query)
    const titles = items.map(i => i.title)
    assert.equal(titles.length, new Set(titles).size, `duplicate titles for ${query}`)
    for (const item of items.slice(0, 10)) {
      assert.equal(item.uid, undefined, 'uid must be omitted so Alfred preserves ranking')
      assert.ok(item.title && item.arg && item.subtitle && item.icon.path.startsWith('./icons/'))
      assert.ok(item.mods.alt.arg.startsWith(':') && item.mods.ctrl.arg.startsWith('U+'))
    }
  }
})

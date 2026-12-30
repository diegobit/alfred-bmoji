'use strict'

const fs = require('fs')
const path = require('path')
const emojiKeywords = require('emojilib')
const emojiData = require('unicode-emoji-json')
const orderedEmoji = require('unicode-emoji-json/data-ordered-emoji')
const emojiComponents = require('unicode-emoji-json/data-emoji-components')
const bloodData = require('./blooddata')

const keywordsMap = {}
const emmojiInfo = {}

const emojiSymbols = Object.keys(emojiKeywords)
for (const emojiSymbol of emojiSymbols) {
  emojiKeywords[emojiSymbol].forEach(keyword => {
    if (Object.hasOwn(keywordsMap, keyword) === false) {
      keywordsMap[keyword] = []
    }
    keywordsMap[keyword].push(emojiSymbol)
  })

  if (Object.hasOwn(emojiData, emojiSymbol) === false) {
    const codepoint = getCodePoint(emojiSymbol)
    console.log(`skipping '${codepoint}' (${emojiSymbol}): not present in unicode-emoji-json`)
    continue
  }

  emojiData[emojiSymbol].codepoint = getCodePoint(emojiSymbol)
  emmojiInfo[emojiSymbol] = {
    ...emojiData[emojiSymbol],
    keywords: emojiKeywords[emojiSymbol]
  }
}

const packedEmoji = {
  keywords: keywordsMap,
  searchTerms: Object.keys(keywordsMap),
  emoji: emmojiInfo,
  orderedEmoji,
  emojiComponents
}

const root = path.join(__dirname, '..')

// The data compiled into the workflow's program.
fs.writeFileSync(path.join(root, 'src', 'data.blood'), bloodData(packedEmoji))

// The same data for the original JavaScript workflow, which the tests compare against.
fs.writeFileSync(
  path.join(root, 'test', 'original', 'emoji.pack.json'),
  JSON.stringify(packedEmoji, null, 2)
)

function getCodePoint (char) {
  const hex = char.codePointAt(0).toString(16).toUpperCase()
  return hex.padStart(4, '0')
}

'use strict'

const fs = require('fs')
const path = require('path')
const emojiKeywords = require('emojilib')
const emojiData = require('unicode-emoji-json')
const orderedEmoji = require('unicode-emoji-json/data-ordered-emoji')
const emojiComponents = require('unicode-emoji-json/data-emoji-components')
const cldrEn = require('cldr-annotations-full/annotations/en/annotations.json').annotations.annotations
const cldrEnDerived = require('cldr-annotations-derived-full/annotationsDerived/en/annotations.json').annotationsDerived.annotations
const cldrIt = require('cldr-annotations-full/annotations/it/annotations.json').annotations.annotations
const cldrItDerived = require('cldr-annotations-derived-full/annotationsDerived/it/annotations.json').annotationsDerived.annotations
const bloodData = require('./blooddata')
const { toPhrase, extractTokens } = require('./normalize')
const { enVariants, itVariants } = require('./inflect')

// Match kind tiers (stored in top 4 bits of TOKEN_HITS u16): higher is stronger.
const KIND = {
  KEYWORD_INFLECTED: 1,
  KEYWORD_PART: 2,
  KEYWORD: 3,
  NAME_INFLECTED: 4,
  SOLE_NAME_INFLECTED: 5,
  LONG_NAME: 6,
  SHORT_NAME: 7,
  SOLE_NAME: 8
}

// Connector words ignored when counting whether a name is a 1-word, 2-word, or 3+-word name
// (so "muso di gatto" counts as 2 content words, matching "cat face").
const CONNECTORS = new Set([
  'a', 'an', 'and', 'at', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'with',
  'al', 'alla', 'alle', 'allo', 'agli', 'ai', 'che', 'con', 'da', 'dal', 'dalla',
  'dalle', 'dallo', 'dagli', 'dai', 'del', 'della', 'delle', 'dello', 'degli', 'dei',
  'di', 'e', 'fra', 'gli', 'i', 'il', 'la', 'le', 'lo', 'nel', 'nella', 'nelle',
  'nello', 'negli', 'nei', 'o', 'per', 'su', 'sul', 'sulla', 'tra', 'un', 'una', 'uno'
])

const lookupCldr = (main, derived, symbol) => {
  const plain = symbol.replace(/\ufe0f/g, '')
  return main[symbol] || derived[symbol] || main[plain] || derived[plain] || {}
}

const keywordsMap = {}
const emojiInfo = {}
const tokens = {}
const phrases = {}

const addToken = (tok, symbol, kind) => {
  if (!tok) return
  if (Object.hasOwn(tokens, tok) === false) tokens[tok] = {}
  if (!tokens[tok][symbol] || kind > tokens[tok][symbol]) {
    tokens[tok][symbol] = kind
  }
}

const addPhrase = (phrase, symbol, isName) => {
  if (!phrase || !phrase.includes(' ')) return
  if (Object.hasOwn(phrases, phrase) === false) phrases[phrase] = {}
  if (!phrases[phrase][symbol] || isName) {
    phrases[phrase][symbol] = isName ? 1 : (phrases[phrase][symbol] || 0)
  }
}

const indexName = (nameText, symbol, variantsFn) => {
  const phrase = toPhrase(nameText)
  if (!phrase) return
  addPhrase(phrase, symbol, true)
  const words = phrase.split(' ').filter(Boolean)
  const count = words.length
  const primaryKind = count === 1 ? KIND.SOLE_NAME : (count === 2 ? KIND.SHORT_NAME : KIND.LONG_NAME)
  const inflectedKind = count === 1 ? KIND.SOLE_NAME_INFLECTED : KIND.NAME_INFLECTED

  for (const tok of extractTokens(nameText)) {
    const kind = CONNECTORS.has(tok) ? KIND.LONG_NAME : primaryKind
    addToken(tok, symbol, kind)
    if (!CONNECTORS.has(tok)) {
      for (const variant of variantsFn(tok)) {
        addToken(variant, symbol, inflectedKind)
      }
    }
  }
}

const indexKeyword = (kwText, symbol, variantsFn) => {
  const phrase = toPhrase(kwText)
  const isMulti = phrase.includes(' ')
  if (isMulti) addPhrase(phrase, symbol, false)
  const kwKind = isMulti ? KIND.KEYWORD_PART : KIND.KEYWORD
  for (const tok of extractTokens(kwText)) {
    addToken(tok, symbol, CONNECTORS.has(tok) ? KIND.KEYWORD_PART : kwKind)
    if (!CONNECTORS.has(tok)) {
      for (const variant of variantsFn(tok)) {
        addToken(variant, symbol, KIND.KEYWORD_INFLECTED)
      }
    }
  }
}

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
  emojiInfo[emojiSymbol] = {
    ...emojiData[emojiSymbol],
    keywords: emojiKeywords[emojiSymbol]
  }
}

// Build bilingual (EN + IT) ranked search index for all emojis in unicode-emoji-json.
const allSymbols = [...new Set([...orderedEmoji.filter(s => Object.hasOwn(emojiInfo, s)), ...Object.keys(emojiInfo)])]
for (const symbol of allSymbols) {
  const info = emojiInfo[symbol]
  const en = lookupCldr(cldrEn, cldrEnDerived, symbol)
  const it = lookupCldr(cldrIt, cldrItDerived, symbol)

  // Names: unicode-emoji-json EN name, CLDR EN short name, CLDR IT short name, and slug.
  indexName(info.name, symbol, enVariants)
  for (const tts of en.tts || []) indexName(tts, symbol, enVariants)
  for (const tts of it.tts || []) indexName(tts, symbol, itVariants)
  addToken(info.slug.toLowerCase(), symbol, KIND.KEYWORD)

  // Keywords: emojilib (EN), CLDR EN, CLDR IT.
  for (const kw of info.keywords || []) indexKeyword(kw, symbol, enVariants)
  for (const kw of en.default || []) indexKeyword(kw, symbol, enVariants)
  for (const kw of it.default || []) indexKeyword(kw, symbol, itVariants)
}

const packedEmoji = {
  keywords: keywordsMap,
  searchTerms: Object.keys(keywordsMap),
  emoji: emojiInfo,
  orderedEmoji,
  emojiComponents,
  tokens,
  phrases
}

const root = path.join(__dirname, '..')

// The data compiled into the workflow's program.
fs.writeFileSync(path.join(root, 'src', 'data.blood'), bloodData(packedEmoji))

// Keep original pack for reference/benchmarks.
fs.writeFileSync(
  path.join(root, 'test', 'original', 'emoji.pack.json'),
  JSON.stringify({
    keywords: keywordsMap,
    searchTerms: Object.keys(keywordsMap),
    emoji: emojiInfo,
    orderedEmoji,
    emojiComponents
  }, null, 2)
)

function getCodePoint (char) {
  const hex = char.codePointAt(0).toString(16).toUpperCase()
  return hex.padStart(4, '0')
}

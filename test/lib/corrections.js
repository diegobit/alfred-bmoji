'use strict'

// The only difference from the results of the original: it gives a skin tone to the hearts, canes
// and arrows of some emoji too, and keeps the variation selector before the skin tone of others.

const pack = require('../original/emoji.pack.json')
const addSkinTone = require('../../lib/skintone')

const tones = ['light', 'medium_light', 'medium', 'medium_dark', 'dark']
  .map(name => pack.emojiComponents[`${name}_skin_tone`])

const originalTone = (symbol, tone) =>
  symbol.includes('\u200d') ? symbol.replaceAll('\u200d', `${tone}\u200d`) : symbol + tone

// What the original writes and what it should be, where they differ
const corrections = new Map()
for (const [symbol, details] of Object.entries(pack.emoji)) {
  if (!details.skin_tone_support) continue
  for (const tone of tones) {
    const [wrong, right] = [originalTone(symbol, tone), addSkinTone(symbol, tone)]
    if (wrong !== right) corrections.set(wrong, right)
  }
}

// The results of the original with the right skin tones. In them a symbol is always in quotes.
const correct = (results) => {
  if (!/\p{Emoji_Modifier}/u.test(results)) return results
  return Buffer.from(String(results).replace(/(?<=")[^"\\]*\p{Emoji_Modifier}[^"\\]*(?=\\?")/gu, symbol =>
    corrections.get(symbol) ?? symbol
  ))
}

module.exports = { tones, corrections, correct }

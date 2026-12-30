'use strict'

// Gives a skin tone to an emoji. Only people and hands take one, right after them and in place of
// the variation selector: not the heart, cane or arrow that a zero width joiner adds to them. Nor
// the hands that two people hold, although a handshake has skin tones when it is on its own.
module.exports = function addSkinTone (symbol, tone) {
  const toned = symbol.replace(/(\p{Emoji_Modifier_Base})\ufe0f?/gu, (match, base) =>
    base === '🤝' && symbol !== base ? match : base + tone
  )
  // This Node.js may be older than the emoji.
  if (toned === symbol) throw Error(`cannot give a skin tone to ${symbol}`)
  return toned
}

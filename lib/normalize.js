'use strict'

// Normalizes text for bilingual (EN + IT) search. Must match `fold_char` in `src/search.blood`:
// ASCII lowercase, Latin accents stripped, combining marks removed, curly quotes/dashes folded.
const SPECIAL_FOLDS = new Map([
  ['\u00df', 'ss'],
  ['\u1e9e', 'ss'],
  ['\u00e6', 'ae'],
  ['\u00c6', 'ae'],
  ['\u0153', 'oe'],
  ['\u0152', 'oe'],
  ['\u00f8', 'o'],
  ['\u00d8', 'o'],
  ['\u0142', 'l'],
  ['\u0141', 'l'],
  ['\u0111', 'd'],
  ['\u0110', 'd'],
  ['\u0131', 'i'],
  ['\u0130', 'i'],
  ['\u2018', "'"],
  ['\u2019', "'"],
  ['\u201b', "'"],
  ['\u201c', '"'],
  ['\u201d', '"'],
  ['\u2013', '-'],
  ['\u2014', '-']
])

function foldText (text) {
  let out = ''
  for (const ch of text) {
    if (SPECIAL_FOLDS.has(ch)) {
      out += SPECIAL_FOLDS.get(ch)
      continue
    }
    const nfd = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    out += nfd.toLowerCase()
  }
  return out
}

// Turns a name or keyword into space-separated normalized tokens for phrase matching.
// Preserves standalone symbol keywords (e.g. "+1", "-1", "!", "?", "^^") while splitting
// prose punctuation (":", ",", "()", quotes) and connecting "_" / "-" into spaces.
function toPhrase (text) {
  const folded = foldText(text)
    .replace(/[:,;()[\]{}"]/g, ' ')
    .replace(/[_-]/g, (match, offset, str) => {
      // Keep leading "-" before a digit ("-1") or emoticons ("-_-") intact.
      if (match === '-' && offset + 1 < str.length && /\d/.test(str[offset + 1])) return '-'
      return ' '
    })
  return folded.trim().replace(/\s+/g, ' ')
}

// Extracts searchable single tokens from a name or keyword:
// - Keeps intact tokens like "+1", "-1", "hear_no_evil", "t-shirt", "d'accordo", "!"
// - Also adds sub-parts split on "_", "-", and "'" (plus joined elisions like "daccordo")
function extractTokens (text) {
  const folded = foldText(text)
  const raw = folded
    .replace(/[:,;()[\]{}"]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  const tokens = new Set()
  for (const tok of raw) {
    tokens.add(tok)
    // Split on underscores and hyphens (except leading "-1" style)
    if (tok.includes('_') || (tok.includes('-') && !/^-\d+$/.test(tok))) {
      for (const part of tok.split(/[_-]+/)) {
        if (part.length >= 1) tokens.add(part)
      }
    }
    // Italian/English apostrophes: "d'accordo" -> "d'accordo", "accordo", "daccordo"
    if (tok.includes("'")) {
      const parts = tok.split("'").filter(Boolean)
      for (const part of parts) {
        if (part.length >= 2) tokens.add(part)
      }
      if (parts.length === 2 && parts[0].length <= 2 && parts[1].length >= 3) {
        tokens.add(parts[0] + parts[1])
      }
    }
  }
  return [...tokens]
}

module.exports = { foldText, toPhrase, extractTokens }

'use strict'

// Build-time singular/plural variant generator for English and Italian emoji terms.
// Generated variants are indexed in a lower tier so literal matches always win.

const buildPairs = (pairs) => {
  const map = new Map()
  const add = (a, b) => {
    if (!map.has(a)) map.set(a, new Set())
    map.get(a).add(b)
  }
  for (const [singular, ...plurals] of pairs) {
    for (const plural of plurals) {
      add(singular, plural)
      add(plural, singular)
    }
  }
  return map
}

const EN_IRREGULARS = buildPairs([
  ['man', 'men'],
  ['woman', 'women'],
  ['child', 'children'],
  ['person', 'people'],
  ['foot', 'feet'],
  ['tooth', 'teeth'],
  ['mouse', 'mice'],
  ['goose', 'geese'],
  ['ox', 'oxen'],
  ['louse', 'lice'],
  ['die', 'dice'],
  ['leaf', 'leaves'],
  ['wolf', 'wolves'],
  ['knife', 'knives'],
  ['life', 'lives'],
  ['wife', 'wives'],
  ['calf', 'calves'],
  ['elf', 'elves'],
  ['shelf', 'shelves'],
  ['half', 'halves'],
  ['scarf', 'scarves'],
  ['loaf', 'loaves'],
  ['thief', 'thieves'],
  ['cactus', 'cacti', 'cactuses'],
  ['octopus', 'octopuses', 'octopi'],
  ['fungus', 'fungi', 'funguses'],
  ['hippopotamus', 'hippopotamuses', 'hippopotami'],
  ['potato', 'potatoes'],
  ['tomato', 'tomatoes'],
  ['hero', 'heroes'],
  ['superhero', 'superheroes'],
  ['volcano', 'volcanoes', 'volcanos'],
  ['tornado', 'tornadoes', 'tornados'],
  ['mosquito', 'mosquitoes', 'mosquitos'],
  ['flamingo', 'flamingoes', 'flamingos'],
  ['mango', 'mangoes', 'mangos'],
  ['domino', 'dominoes', 'dominos'],
  ['buffalo', 'buffaloes', 'buffalos'],
  ['snowman', 'snowmen'],
  ['fireman', 'firemen'],
  ['policeman', 'policemen'],
  ['quiz', 'quizzes']
])

const EN_KEEP_IE_SINGULAR = new Set([
  'cookies', 'movies', 'zombies', 'genies', 'selfies', 'hoodies', 'neckties',
  'brownies', 'beanies', 'smoothies', 'cuties', 'sweeties', 'besties', 'pies', 'ties'
])

const EN_NO_STRIP_S = new Set([
  'tennis', 'paris', 'mars', 'venus', 'iris', 'ibis', 'lotus', 'cactus', 'octopus',
  'bus', 'gas', 'plus', 'minus', 'yes', 'christmas', 'atlas', 'canvas', 'texas',
  'kansas', 'focus', 'bonus', 'status', 'virus', 'campus', 'circus', 'walrus',
  'hibiscus', 'abacus', 'fungus', 'hippopotamus', 'platypus', 'asparagus', 'citrus',
  'nexus', 'radius', 'chorus', 'genus', 'news', 'lens', 'chaos', 'cosmos', 'this',
  'jeans', 'pants', 'shorts', 'scissors', 'glasses', 'sunglasses', 'goggles', 'binoculars'
])

const EN_NON_MAN_COMPOUND = new Set([
  'human', 'woman', 'german', 'roman', 'ottoman', 'shaman', 'talisman', 'cayman', 'oman', 'yemen'
])

const IT_IRREGULARS = buildPairs([
  ['uomo', 'uomini'],
  ['mano', 'mani'],
  ['dito', 'dita'],
  ['braccio', 'braccia'],
  ['labbro', 'labbra'],
  ['uovo', 'uova'],
  ['orecchio', 'orecchie'],
  ['ginocchio', 'ginocchia'],
  ['osso', 'ossa'],
  ['ciglio', 'ciglia'],
  ['sopracciglio', 'sopracciglia'],
  ['paio', 'paia'],
  ['lenzuolo', 'lenzuola'],
  ['muro', 'mura'],
  ['dio', 'dei'],
  ['bue', 'buoi'],
  ['ala', 'ali'],
  ['arma', 'armi'],
  ['ape', 'api'],
  ['tempio', 'templi'],
  ['amico', 'amici'],
  ['nemico', 'nemici'],
  ['medico', 'medici'],
  ['porco', 'porci'],
  ['greco', 'greci'],
  ['mago', 'maghi'],
  ['drago', 'draghi'],
  ['fuoco', 'fuochi'],
  ['lago', 'laghi'],
  ['fungo', 'funghi'],
  ['gioco', 'giochi'],
  ['luogo', 'luoghi'],
  ['buco', 'buchi'],
  ['sacco', 'sacchi'],
  ['becco', 'becchi'],
  ['arco', 'archi'],
  ['parco', 'parchi'],
  ['pacco', 'pacchi'],
  ['fiocco', 'fiocchi'],
  ['blocco', 'blocchi'],
  ['tronco', 'tronchi'],
  ['banco', 'banchi'],
  ['bianco', 'bianchi'],
  ['stanco', 'stanchi'],
  ['lungo', 'lunghi'],
  ['largo', 'larghi'],
  ['spago', 'spaghi'],
  ['psicologo', 'psicologi'],
  ['biologo', 'biologi'],
  ['tecnico', 'tecnici'],
  ['meccanico', 'meccanici'],
  ['chimico', 'chimici'],
  ['fisico', 'fisici'],
  ['musica', 'musiche'],
  ['bocca', 'bocche'],
  ['barca', 'barche'],
  ['formica', 'formiche'],
  ['strega', 'streghe'],
  ['tartaruga', 'tartarughe'],
  ['zucca', 'zucche'],
  ['mucca', 'mucche'],
  ['giacca', 'giacche'],
  ['tasca', 'tasche'],
  ['pesca', 'pesche'],
  ['mosca', 'mosche'],
  ['vasca', 'vasche'],
  ['banca', 'banche'],
  ['panca', 'panche'],
  ['valigia', 'valigie'],
  ['ciliegia', 'ciliegie'],
  ['pioggia', 'piogge'],
  ['spiaggia', 'spiagge'],
  ['faccia', 'facce'],
  ['doccia', 'docce'],
  ['freccia', 'frecce'],
  ['goccia', 'gocce'],
  ['roccia', 'rocce'],
  ['bilancia', 'bilance'],
  ['arancia', 'arance'],
  ['guancia', 'guance'],
  ['pancia', 'pance'],
  ['camicia', 'camicie'],
  ['farmacia', 'farmacie'],
  ['bugia', 'bugie'],
  ['magia', 'magie']
])

const IT_INVARIABLE = new Set([
  'sono', 'come', 'dove', 'cosa', 'tutto', 'molto', 'poco', 'senza', 'sopra', 'sotto',
  'dopo', 'prima', 'quando', 'quanto', 'perche', 'anche', 'sempre', 'oggi', 'ieri',
  'domani', 'bene', 'male', 'forse', 'certo', 'ecco', 'ciao', 'grazie', 'prego', 'scusa',
  'vabbe', 'citta', 'felicita', 'liberta', 'novita', 'attivita', 'universita', 'caffe',
  'foto', 'moto', 'auto', 'radio', 'video', 'bici', 'cinema', 'euro', 'yoga', 'sushi',
  'taxi', 'kiwi', 'menu', 'rosa', 'viola', 'extra', 'ultra', 'mega', 'mini'
])

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u'])
const isAlpha = (word) => /^[a-z]+$/.test(word)

function enVariants (word) {
  if (!isAlpha(word) || word.length < 3) return []
  const out = new Set()

  if (EN_IRREGULARS.has(word)) {
    for (const v of EN_IRREGULARS.get(word)) out.add(v)
    return [...out]
  }

  // Compound *man <-> *men (e.g. businessman <-> businessmen)
  if (word.length >= 6 && word.endsWith('man') && !EN_NON_MAN_COMPOUND.has(word)) {
    out.add(word.slice(0, -3) + 'men')
  } else if (word.length >= 6 && word.endsWith('men') && !EN_NON_MAN_COMPOUND.has(word.slice(0, -3) + 'man')) {
    out.add(word.slice(0, -3) + 'man')
  }

  // Plural -> singular
  if (word.endsWith('s') && word.length >= 4 && !EN_NO_STRIP_S.has(word)) {
    if (EN_KEEP_IE_SINGULAR.has(word)) {
      out.add(word.slice(0, -1))
    } else if (word.endsWith('ies') && word.length >= 5) {
      out.add(word.slice(0, -3) + 'y')
    } else if (/(ches|shes|sses|xes|zes)$/.test(word) && word.length >= 5) {
      out.add(word.slice(0, -2))
    } else if (!/(ss|us|is|os|as|ness|less|ous|ics)$/.test(word)) {
      out.add(word.slice(0, -1))
    }
  }

  // Singular -> plural
  if (!word.endsWith('s')) {
    if (word.endsWith('y') && word.length >= 4 && !VOWELS.has(word[word.length - 2])) {
      out.add(word.slice(0, -1) + 'ies')
    } else if (/(ch|sh|x|z)$/.test(word)) {
      out.add(word + 'es')
    } else {
      out.add(word + 's')
    }
  } else if (/(ss)$/.test(word) || word === 'bus' || word === 'gas') {
    out.add(word + 'es')
  }

  out.delete(word)
  return [...out]
}

function itVariants (word) {
  if (!isAlpha(word) || word.length < 3) return []
  const out = new Set()

  if (IT_IRREGULARS.has(word)) {
    for (const v of IT_IRREGULARS.get(word)) out.add(v)
    return [...out]
  }
  if (word.length < 4 || IT_INVARIABLE.has(word)) return []

  if (word.endsWith('io') && word.length >= 5) {
    out.add(word.slice(0, -2) + 'i')
  } else if (word.endsWith('co') && word.length >= 5) {
    if (word.endsWith('ico')) out.add(word.slice(0, -2) + 'ci')
    else out.add(word.slice(0, -2) + 'chi')
  } else if (word.endsWith('go') && word.length >= 5) {
    out.add(word.slice(0, -2) + 'ghi')
  } else if (word.endsWith('o')) {
    out.add(word.slice(0, -1) + 'i')
  } else if (word.endsWith('ca')) {
    out.add(word.slice(0, -2) + 'che')
  } else if (word.endsWith('ga')) {
    out.add(word.slice(0, -2) + 'ghe')
  } else if ((word.endsWith('cia') || word.endsWith('gia')) && word.length >= 5) {
    const before = word[word.length - 4]
    out.add(VOWELS.has(before) ? word.slice(0, -1) + 'e' : word.slice(0, -2) + 'e')
  } else if (word.endsWith('a')) {
    out.add(word.slice(0, -1) + 'e')
  } else if (word.endsWith('che') && word.length >= 5) {
    out.add(word.slice(0, -3) + 'ca')
    out.add(word.slice(0, -1) + 'i')
  } else if (word.endsWith('ghe') && word.length >= 5) {
    out.add(word.slice(0, -3) + 'ga')
    out.add(word.slice(0, -1) + 'i')
  } else if (word.endsWith('e')) {
    out.add(word.slice(0, -1) + 'i')
    // Feminine plural -e -> singular -a (skip common masculine/epicene singular suffixes)
    if (word.length >= 5 && !/(ore|one|ale|ile|ente|ante|iere|ice|ese|ame|ume)$/.test(word)) {
      out.add(word.slice(0, -1) + 'a')
    }
  } else if (word.endsWith('chi') && word.length >= 5) {
    out.add(word.slice(0, -3) + 'co')
  } else if (word.endsWith('ghi') && word.length >= 5) {
    out.add(word.slice(0, -3) + 'go')
  } else if (word.endsWith('i') && word.length >= 4) {
    // Plural -i -> singular -o and -e
    out.add(word.slice(0, -1) + 'o')
    out.add(word.slice(0, -1) + 'e')
  }

  out.delete(word)
  return [...out]
}

module.exports = { enVariants, itVariants }

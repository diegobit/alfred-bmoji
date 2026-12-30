'use strict'

// Compares the program with the original JavaScript, byte for byte, except for the skin tones that
// the original gets wrong (lib/corrections.js). ALL_QUERIES=1 also searches every piece of every
// keyword and name.

const test = require('node:test')
const assert = require('node:assert')
const os = require('node:os')
const path = require('node:path')
const { execFile } = require('node:child_process')
const { Worker } = require('node:worker_threads')
const { promisify } = require('node:util')
const pack = require('./original/emoji.pack.json')
const { correct } = require('./lib/corrections')
const { program, original, maxBuffer, environment, searchText } = require('./lib/workflow')

const threads = Math.max(2, Math.floor(os.availableParallelism() * 0.75))
const chunkSize = 400

// Sends chunks of { queries, look } to the workers and collects the queries with different results.
const compare = async (jobs) => {
  const chunks = jobs.flatMap(({ queries, look }) => {
    // Spreads neighbours, so that the short queries with many results are not in the same chunk.
    const count = Math.ceil(queries.length / chunkSize)
    return Array.from({ length: count }, (_, i) => ({ look, queries: queries.filter((_, j) => j % count === i) }))
  })
  const different = []
  await Promise.all(Array.from({ length: Math.min(threads, chunks.length) }, () => new Promise((resolve, reject) => {
    const worker = new Worker(path.join(__dirname, 'lib', 'compare-worker.js'))
    const next = () => chunks.length ? worker.postMessage(chunks.pop()) : worker.terminate().then(resolve)
    worker.on('message', found => { different.push(...found); next() })
    worker.on('error', reject)
    next()
  })))
  assert.deepStrictEqual(different.slice(0, 10), [], `${different.length} queries have different results`)
}

const texts = [...new Set([
  ...pack.searchTerms,
  ...Object.values(pack.emoji).flatMap(({ name, slug }) => [name, slug])
])]
const symbols = Object.keys(pack.emoji)

// The same "random" numbers in every run
let state = 42
const random = (below) => {
  state = (Math.imul(state, 1103515245) + 12345) >>> 0
  return (state >>> 8) % below
}
const pick = list => list[random(list.length)]

const jsSpaces = [
  0x09, 0x0a, 0x0b, 0x0c, 0x0d, 0x20, 0xa0, 0x1680, 0x2000, 0x2001, 0x2002, 0x2003, 0x2004, 0x2005,
  0x2006, 0x2007, 0x2008, 0x2009, 0x200a, 0x2028, 0x2029, 0x202f, 0x205f, 0x3000, 0xfeff
].map(code => String.fromCodePoint(code))
const otherSpaces = [0x01, 0x08, 0x0e, 0x1c, 0x1f, 0x7f, 0x85, 0x180e, 0x200b, 0x200d, 0x2060, 0xfe0f]
  .map(code => String.fromCodePoint(code))

const unusual = [
  '', ' ', '  ', ':', '::', ' : ', ': :', ':a', 'a:', 'th:umbs', ':thumbs_up:', ':thumbs up:', ' heart', 'heart ',
  ' heart ', 'heart  red', 'heart heart', 'red heart', 'heart red', 'Heart', 'HEART', 'ID', 'id', 'Id',
  '+1', '-1', '"', '\'', '\\', '\\"', '¯\\', '$1', '$(ls)', '`', '%s', '%', '*', '.*', '[a', '(', ')', '{}', '<', '&',
  '/', '|', ';', '#', '#️⃣', '0', '5', '100', '1234', '-', '--', '-l', '-h', '--help', 'search', 'update',
  'é', 'e\u0301', 'cafe\u0301', 'café', 'ñ', 'n\u0303', 'ß', 'ẞ', 'İ', 'ı', 'ﬁ', '日本', 'ありがとう', '한국', 'مرحبا', 'שלום',
  '\ufeffheart', '\ufeff\ufeff', '\ufeff ', 'heart\ufeff', '😀', '👍🏽', '👨‍👩‍👦', '\ufe0f', '\u200d', '🇮🇹', '🇮', '\ufffd', '\uffff', '\u{10ffff}',
  'constructor', '__proto__', 'toString', 'length', 'undefined', 'null', 'qwertyuiop', 'x'.repeat(20000), 'a '.repeat(500),
  ...jsSpaces, ...otherSpaces,
  ...[...jsSpaces, ...otherSpaces].flatMap(space => [`fruit${space}banana`, `${space}banana`, `banana${space}`])
]

const mixed = Array.from({ length: 3000 }, () => {
  const words = Array.from({ length: 1 + random(4) }, () => {
    const text = pick(texts)
    const from = random(text.length)
    const word = random(3) ? text : text.slice(from, from + 1 + random(4)).toWellFormed()
    return random(6) ? word : word.toUpperCase()
  })
  return words.reduce((query, word) => query + pick([' ', ' ', '  ', ':', ' :', ...jsSpaces, ...otherSpaces]) + word)
})

// macOS drops a byte order mark from the start of an argument. The queries for the workers don't
// reach the original as arguments, so only the scripts below search these.
const isKeptWhole = query => !query.startsWith('\ufeff')

const tones = [undefined, '', '0', '1', '2', '3', '4', '5', '-1', 'medium']
const looks = tones.flatMap(tone => [undefined, '', 'com.apple.Notes'].map(app => ({
  ...tone === undefined ? {} : { skin_tone: tone },
  ...app === undefined ? {} : { snippetapp: app }
})))

test('same results for every keyword, name, slug, symbol and their beginnings', async () => {
  const beginnings = texts.flatMap(text => [...text].map((_, i, chars) => chars.slice(0, i + 1).join('')))
  const codes = Object.values(pack.emoji).map(({ slug }) => `:${slug}:`)
  await compare([{ queries: [...new Set([...texts, ...symbols, ...codes, ...beginnings])], look: {} }])
})

test('same results for every piece of a keyword or name', { skip: !process.env.ALL_QUERIES }, async () => {
  const pieces = new Set()
  for (const text of texts) {
    const chars = [...text]
    for (let from = 1; from < chars.length; from++) {
      for (let to = from + 1; to <= chars.length; to++) pieces.add(chars.slice(from, to).join(''))
    }
  }
  await compare([{ queries: [...pieces], look: {} }])
})

test('same results for unusual and mixed queries', async () => {
  await compare([{ queries: [...unusual, ...mixed].filter(isKeptWhole), look: {} }])
})

test('same results for every skin tone, copied and pasted', async () => {
  const queries = ['', ' ', ...unusual.slice(0, 40), ...mixed.slice(0, 100), ...Array.from({ length: 60 }, () => pick(texts))]
  await compare(looks.map(look => ({ queries, look })))
})

const run = promisify(execFile)

// Runs a script like Alfred: a new process, with the query as $1.
const script = async (code, query, look, folder) =>
  (await run('/bin/bash', ['-c', code, 'bash', query], { env: environment(look), cwd: folder, encoding: 'buffer', maxBuffer })).stdout
const originalScript = async (query, look) =>
  correct(await script('osascript -l JavaScript emoji.js "$1" 2>&1', query, look, path.dirname(original)))
const programScript = (query, look) =>
  script('exec ./alfred-bmoji search "$1"', query, look, path.dirname(program))

const inParallel = async (items, action) => {
  const queue = [...items]
  await Promise.all(Array.from({ length: threads }, async () => {
    while (queue.length) await action(queue.shift())
  }))
}

test('same results from the scripts that Alfred runs', async () => {
  const queries = unusual.map((query, i) => ({ query, look: looks[i % looks.length] }))
  await inParallel(queries, async ({ query, look }) => {
    const [expected, found] = await Promise.all([originalScript(query, look), programScript(query, look)])
    assert.ok(found.equals(expected), `different results for ${JSON.stringify({ query, look })}`)
  })
})

test('text that is not UTF-8 finds everything, like in the original', async () => {
  const code = search => `query=$(printf 'heart\\377'); ${search} "$query" 2>&1`
  const expected = await script(code('osascript -l JavaScript emoji.js'), '', {}, path.dirname(original))
  assert.ok((await script(code('./alfred-bmoji search'), '', {}, path.dirname(program))).equals(expected))
  assert.ok(searchText().equals(expected))
})

test('a random skin tone has the same possible results', async () => {
  const possible = async (search) => {
    const found = new Set()
    // Each tone comes up at least once in 8, so 150 runs miss one in 1 of 100 million tests.
    await inParallel(Array(150), async () => found.add(String(await search('+1', { skin_tone: 'random' }))))
    return [...found].sort()
  }
  const [expected, found] = await Promise.all([possible(originalScript), possible(programScript)])
  assert.deepStrictEqual(found, expected)
  assert.deepStrictEqual(found, ['', '1', '2', '3', '4'].map(tone => String(searchText('+1', { skin_tone: tone }))).sort())
})

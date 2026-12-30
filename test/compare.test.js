'use strict'

// Verifies wire-format compatibility with the original workflow on empty queries, skin tones
// (modulo the skin tone fixes in lib/corrections.js), snippetapp paste mode, invalid UTF-8,
// BOM stripping, and random skin tone distribution.

const test = require('node:test')
const assert = require('node:assert')
const os = require('node:os')
const path = require('node:path')
const { execFile } = require('node:child_process')
const { promisify } = require('node:util')
const { correct } = require('./lib/corrections')
const { program, original, maxBuffer, environment, searchText } = require('./lib/workflow')

const run = promisify(execFile)
const threads = Math.max(2, Math.floor(os.availableParallelism() * 0.75))

const script = async (code, query, look, folder) =>
  (await run('/bin/bash', ['-c', code, 'bash', query], { env: environment(look), cwd: folder, encoding: 'buffer', maxBuffer })).stdout
// Default Enter now pastes into the frontmost app instead of copying to the clipboard,
// and `uid` is omitted so Alfred preserves our ranking instead of reordering by usage history.
const adaptExpected = (buffer, look) => {
  let text = buffer.toString().replaceAll(/\{"uid":"(?:\\.|[^"\\])*","title":/g, '{"title":')
  if (!look || !look.snippetapp) {
    text = text
      .replaceAll('"subtitle":"Copy ', '"subtitle":"Paste ')
      .replaceAll(' to clipboard","arg":', ' into frontmost app","arg":')
  }
  return Buffer.from(text)
}

const originalScript = async (query, look) =>
  adaptExpected(correct(await script('osascript -l JavaScript emoji.js "$1" 2>&1', query, look, path.dirname(original))), look)
const programScript = (query, look) =>
  script('exec ./alfred-bmoji search "$1"', query, look, path.dirname(program))

const inParallel = async (items, action) => {
  const queue = [...items]
  await Promise.all(Array.from({ length: threads }, async () => {
    while (queue.length) await action(queue.shift())
  }))
}

const tones = [undefined, '', '0', '1', '2', '3', '4', '5', '-1', 'medium']
const looks = tones.flatMap(tone => [undefined, '', 'com.apple.Notes'].map(app => ({
  ...tone === undefined ? {} : { skin_tone: tone },
  ...app === undefined ? {} : { snippetapp: app }
})))

test('empty query output is byte-for-byte identical to the original across all skin tones and paste modes', async () => {
  await inParallel(looks, async (look) => {
    const [expected, found] = await Promise.all([originalScript('', look), programScript('', look)])
    assert.ok(found.equals(expected), `different empty-query output for ${JSON.stringify(look)}`)
  })
})

test('text that is not UTF-8 returns the full list, like in the original', async () => {
  const code = search => `query=$(printf 'heart\\377'); ${search} "$query" 2>&1`
  const expected = adaptExpected(await script(code('osascript -l JavaScript emoji.js'), '', {}, path.dirname(original)), {})
  assert.ok((await script(code('./alfred-bmoji search'), '', {}, path.dirname(program))).equals(expected))
  assert.ok(searchText().equals(expected))
})

test('leading BOM is stripped from arguments like macOS/osascript', async () => {
  const [plain, bom] = await Promise.all([programScript('heart', {}), programScript('\ufeffheart', {})])
  assert.ok(bom.equals(plain))
})

test('a random skin tone has the same possible results as the original', async () => {
  const possible = async (search) => {
    const found = new Set()
    // Each tone comes up at least once in 8, so 150 runs miss one in 1 of 100 million tests.
    await inParallel(Array(150), async () => {
      found.add(JSON.stringify(JSON.parse(String(await search('+1', { skin_tone: 'random' }))).items))
    })
    return [...found].sort()
  }
  const [expected, found] = await Promise.all([possible(originalScript), possible(programScript)])
  assert.deepStrictEqual(found, expected)
  assert.deepStrictEqual(
    found,
    ['', '1', '2', '3', '4'].map(tone => JSON.stringify(JSON.parse(String(searchText('+1', { skin_tone: tone }))).items)).sort()
  )
})

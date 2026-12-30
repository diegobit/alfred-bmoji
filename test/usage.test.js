'use strict'

const test = require('node:test')
const assert = require('node:assert')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const { program, environment, maxBuffer } = require('./lib/workflow')

const makeTempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'bmoji-usage-'))

const runSearch = (query, dataDir) => {
  const { status, stdout, stderr } = spawnSync(
    program,
    ['search', query],
    { env: environment({ alfred_workflow_data: dataDir }), maxBuffer }
  )
  assert.equal(status, 0, String(stderr))
  return JSON.parse(stdout.toString())
}

const runRecord = (picked, query, dataDir) => {
  const { status, stderr } = spawnSync(
    program,
    ['record', picked],
    { env: environment({ alfred_workflow_data: dataDir, bmoji_query: query }), maxBuffer }
  )
  assert.equal(status, 0, String(stderr))
}

test('search emits normalized bmoji_query variable for non-empty queries only', () => {
  const dir = makeTempDir()
  try {
    const empty = runSearch('', dir)
    assert.equal(empty.variables, undefined)
    const nonEmpty = runSearch('Cuore Rosso ', dir)
    assert.deepStrictEqual(nonEmpty.variables, { bmoji_query: 'cuore rosso' })
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('global usage breaks ties within the same tier (heart/cuore -> ❤️ #1)', () => {
  const dir = makeTempDir()
  try {
    // Before learning, "cuore" has 💔 before ❤️ due to Unicode order.
    assert.notEqual(runSearch('cuore', dir).items[0].arg, '❤️')

    // Record picking ❤️ twice (even via skin-independent emoji or slug).
    runRecord('❤️', 'red heart', dir)
    runRecord(':red_heart:', 'red heart', dir)

    // Now ❤️ wins ties in both "cuore" and "heart".
    assert.equal(runSearch('cuore', dir).items[0].arg, '❤️')
    assert.equal(runSearch('heart', dir).items[0].arg, '❤️')
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('query-specific learning promotes the picked emoji for that query', () => {
  const dir = makeTempDir()
  try {
    // Initially "festa" puts 🥳 first, 🎉 further down.
    assert.equal(runSearch('festa', dir).items[0].arg, '🥳')

    // Picking 🎉 for "festa" immediately promotes 🎉 to #1 for "festa".
    runRecord('🎉', 'festa', dir)
    assert.equal(runSearch('festa', dir).items[0].arg, '🎉')

    // Skin-toned emoji selection is normalized back to the base emoji.
    runRecord('👍🏽', 'ok', dir)
    assert.equal(runSearch('ok', dir).items[0].arg, '👍')
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('usage learning never lets a lower tier or substring outrank a higher tier', () => {
  const dir = makeTempDir()
  try {
    // Heavily use 😓 ("tired", substring match on "red") and ❄️ ("freddo", substring match on "red")
    for (let i = 0; i < 20; i++) {
      runRecord('😓', 'tired', dir)
      runRecord('❄️', 'freddo', dir)
    }
    // On "red heart", ❤️ is STILL #1 and 😓/❄️ are still excluded.
    const redHeart = runSearch('red heart', dir).items.map(i => i.arg)
    assert.equal(redHeart[0], '❤️')
    assert.ok(!redHeart.includes('😓'))
    assert.ok(!redHeart.includes('❄️'))

    // Even on single-word "red", exact matches (🔴/🟥/❤️) still outrank substring "tired" (😓).
    const red = runSearch('red', dir).items.map(i => i.arg)
    assert.ok(red.indexOf('❤️') < red.indexOf('😓'))
    assert.ok(red.indexOf('🔴') < red.indexOf('😓'))

    // Heavily using 🫀 globally still never beats ❤️ (exact full name) on "red heart".
    for (let i = 0; i < 20; i++) runRecord('🫀', 'anatomical', dir)
    assert.equal(runSearch('red heart', dir).items[0].arg, '❤️')

    // Picking a prefix match (🥕 "carrot") repeatedly for "car" must never outrank exact "car" matches (🚗).
    for (let i = 0; i < 5; i++) runRecord('🥕', 'car', dir)
    const car = runSearch('car', dir).items.map(i => i.arg)
    assert.ok(car.indexOf('🚗') < car.indexOf('🥕'))
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('empty query surfaces frequently/recently used emoji first without duplicates', () => {
  const dir = makeTempDir()
  try {
    runRecord('🚀', 'rocket', dir)
    runRecord('🚀', 'rocket', dir)
    runRecord('🎉', 'festa', dir)

    const items = runSearch('', dir).items
    assert.equal(items.length, 1914)
    assert.equal(items[0].arg, '🚀')
    assert.equal(items[1].arg, '🎉')
    assert.equal(new Set(items.map(i => i.title)).size, 1914)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('update subcommand records usage even when update check is not due', () => {
  const dir = makeTempDir()
  const wfDir = makeTempDir()
  try {
    // Fresh info.plist so daily update check exits immediately without network.
    fs.writeFileSync(path.join(wfDir, 'info.plist'), '')
    const { status } = spawnSync(
      program,
      ['update', '🔥'],
      {
        cwd: wfDir,
        env: environment({
          alfred_workflow_data: dir,
          alfred_workflow_version: '2.6.0',
          alfred_workflow_name: 'Bmoji',
          bmoji_query: 'fuoco'
        })
      }
    )
    assert.equal(status, 0)
    assert.equal(runSearch('', dir).items[0].arg, '🔥')
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
    fs.rmSync(wfDir, { recursive: true, force: true })
  }
})

test('corrupt usage.tsv is ignored safely without crashing', () => {
  const dir = makeTempDir()
  try {
    fs.writeFileSync(path.join(dir, 'usage.tsv'), '\x00corrupt\tline\ne\tmissing\nv1\tnotanumber\n')
    const items = runSearch('red heart', dir).items
    assert.equal(items[0].arg, '❤️')
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

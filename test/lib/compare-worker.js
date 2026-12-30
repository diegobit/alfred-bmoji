'use strict'

// Compares the program with the original on some queries, all with the same look.

const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const { parentPort } = require('node:worker_threads')
const { correct } = require('./corrections')
const { original, maxBuffer, environment, searchText } = require('./workflow')

const originalTexts = (queries, look) => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'alfred-bmoji-'))
  try {
    const file = path.join(folder, 'queries.json')
    fs.writeFileSync(file, JSON.stringify(queries))
    const args = ['-l', 'JavaScript', path.join(__dirname, 'driver.js'), original, file]
    const { status, stderr } = spawnSync('osascript', args, { env: environment(look), maxBuffer })
    if (status !== 0) throw Error(`the original failed: ${stderr.subarray(0, 500)}`)
    return stderr
  } finally {
    fs.rmSync(folder, { recursive: true })
  }
}

parentPort.on('message', ({ queries, look }) => {
  const expected = originalTexts(queries, look)
  const different = []
  let at = 0
  for (const query of queries) {
    const end = expected.indexOf(10, at) + 1
    if (end === 0) throw Error('the original wrote too few results')
    if (!searchText(query, look).equals(correct(expected.subarray(at, end)))) different.push({ query, look })
    at = end
  }
  if (at !== expected.length) throw Error('the original wrote too many results')
  parentPort.postMessage(different)
})

'use strict'

// Runs the update of the program and of the original script with stand-ins for curl, osascript,
// open and mktemp. PATH has nothing but them and a few harmless tools, so that no test can reach
// the network or open a workflow.

const test = require('node:test')
const assert = require('node:assert')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const { root, program } = require('./lib/workflow')

const originalScript = fs.readFileSync(path.join(root, 'test', 'original', 'update.sh'), 'utf8')
const day = 86400

const release = (tag, files = ['notes.txt', 'alfred-bmoji.alfredworkflow']) => JSON.stringify({
  html_url: `https://github.com/diegobit/alfred-bmoji/releases/tag/${tag}`,
  tag_name: tag,
  assets: files.map(name => ({ name, browser_download_url: `https://example.com/${tag}/${name}` })),
  body: 'About "tag_name": "v9" and "browser_download_url": "https://example.com/other.alfredworkflow"'
}, null, 2)
const notFound = JSON.stringify({ message: 'Not Found', status: '404' }, null, 2)

// Every stand-in logs its arguments. curl answers the nth request with the file answer-n, and fails
// without one.
const stand = {
  curl: `
    n=$(($(cat "$FOLDER/requests") + 1)); echo $n > "$FOLDER/requests"
    [ -f "$FOLDER/answer-$n" ] || exit 6
    while [ $# -gt 1 ]; do if [ "$1" = --output ]; then cat "$FOLDER/answer-$n" > "$2"; exit; fi; shift; done
    cat "$FOLDER/answer-$n"`,
  osascript: '',
  open: '[ -z "$OPEN_FAILS" ] || { echo "open failed" >&2; exit 1; }',
  mktemp: 'echo "$FOLDER/temporary"'
}

// What an update does: the programs it runs and whether it touches info.plist.
const update = (command, { answers = [], age = 2 * day, env = {}, plist = true }) => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'alfred-bmoji-'))
  try {
    const bin = path.join(folder, 'bin')
    fs.mkdirSync(bin)
    for (const [name, code] of Object.entries(stand)) {
      const log = `{ printf '%s' ${name}; printf ' [%s]' "$@"; echo; } >> "$FOLDER/log"`
      fs.writeFileSync(path.join(bin, name), `#!/bin/bash\n${log}\n${code}\n`, { mode: 0o755 })
    }
    for (const tool of ['/usr/bin/find', '/usr/bin/grep', '/usr/bin/head', '/usr/bin/sed', '/usr/bin/touch', '/bin/cat']) {
      fs.symlinkSync(tool, path.join(bin, path.basename(tool)))
    }
    fs.writeFileSync(path.join(folder, 'log'), '')
    fs.writeFileSync(path.join(folder, 'requests'), '0')
    answers.forEach((answer, i) => {
      if (answer !== null) fs.writeFileSync(path.join(folder, `answer-${i + 1}`), answer)
    })
    const info = path.join(folder, 'info.plist')
    const before = Math.floor(Date.now() / 1000) - age
    if (plist) {
      fs.writeFileSync(info, '')
      fs.utimesSync(info, before, before)
    }
    const { status, stderr } = spawnSync('/bin/bash', ['-c', command, 'bash', '😀'], {
      cwd: folder,
      env: { PATH: bin, FOLDER: folder, alfred_workflow_version: '2.4.0', alfred_workflow_name: 'Emoji search', ...env }
    })
    return {
      status,
      stderr: String(stderr),
      log: fs.readFileSync(path.join(folder, 'log'), 'utf8').replaceAll(folder, 'FOLDER').split('\n').slice(0, -1),
      touched: plist && fs.statSync(info).mtimeMs / 1000 > before + 60
    }
  } finally {
    fs.rmSync(folder, { recursive: true })
  }
}

const updateProgram = options => update(`exec '${program}' update`, options)
const updateOriginal = options => update(originalScript, options)

const request = 'curl [--silent] [https://api.github.com/repos/diegobit/alfred-bmoji/releases/latest]'
const nothing = { status: 0, stderr: '', log: [], touched: false }

// The original asks for the releases of its own repository, and doesn't notice a failed download.
const asInProgram = result => ({
  ...result,
  log: result.log.map(line => line.replace('jsumners/alfred-emoji', 'diegobit/alfred-bmoji').replace('[--location]', '[--fail] [--location]'))
})

const same = {
  'does nothing in the first day': { age: day - 60, answers: [release('v2.5.0'), release('v2.5.0'), 'workflow'] },
  'checks after a day': { age: day + 60, answers: [release('v2.4.0')] },
  'touches info.plist when the version is the latest': { answers: [release('v2.4.0')] },
  'accepts a tag without "v"': { answers: [release('2.4.0')] },
  'installs a new version': { answers: [release('v2.5.0'), release('v2.5.0'), 'workflow'] },
  'installs an older version too, if it is the latest release': { answers: [release('v2.3.0'), release('v2.3.0'), 'workflow'] },
  'fails when the workflow does not open': {
    env: { OPEN_FAILS: '1' }, answers: [release('v2.5.0'), release('v2.5.0'), 'workflow']
  },
  'needs the version of the workflow': { env: { alfred_workflow_version: '' } },
  'needs the name of the workflow': { env: { alfred_workflow_name: '' } }
}
for (const [name, options] of Object.entries(same)) {
  test(`${name}, like the original`, () => {
    assert.deepStrictEqual(updateProgram(options), asInProgram(updateOriginal(options)))
  })
}

test('downloads the workflow of the release and opens it', () => {
  assert.deepStrictEqual(updateProgram(same['installs a new version']), {
    ...nothing,
    log: [
      request,
      request,
      'mktemp []',
      'osascript [-e] [display notification "Downloading and installing…" with title "Emoji search" subtitle "A new version is available"]',
      'curl [--silent] [--fail] [--location] [--output] [FOLDER/temporary.alfredworkflow] [https://example.com/v2.5.0/alfred-bmoji.alfredworkflow]',
      'open [FOLDER/temporary.alfredworkflow]'
    ]
  })
})

// From here on the original would download and open a file that is not a workflow.
const withoutRelease = {
  'there is no release': [notFound],
  'the network does not answer': [],
  'the answer is empty': [''],
  'the answer is not from GitHub': ['<html>\n<title>Sign in to this network</title>\n</html>']
}
for (const [name, answers] of Object.entries(withoutRelease)) {
  test(`does nothing when ${name}`, () => {
    assert.deepStrictEqual(updateProgram({ answers }), { ...nothing, log: [request] })
    assert.ok(updateOriginal({ answers }).log.some(line => line.startsWith('open')))
  })
}

test('does nothing when the release has no workflow, or the network stops answering', () => {
  const log = [request, request]
  assert.deepStrictEqual(updateProgram({ answers: [release('v2.5.0', []), release('v2.5.0', [])] }), { ...nothing, log })
  assert.deepStrictEqual(updateProgram({ answers: [release('v2.5.0')] }), { ...nothing, log })
})

test('does not open a failed download', () => {
  const { log, touched } = updateProgram({ answers: [release('v2.5.0'), release('v2.5.0')] })
  assert.ok(log.at(-1).startsWith('curl [--silent] [--fail]'))
  assert.equal(touched, false)
})

test('does nothing without info.plist', () => {
  assert.deepStrictEqual(updateProgram({ plist: false }), nothing)
})

'use strict'

const path = require('node:path')
const { spawnSync } = require('node:child_process')

const root = path.join(__dirname, '..', '..')
const program = path.join(root, 'output', 'alfred-bmoji')
// Set ORIGINAL to compare with another copy, such as the emoji.js of an installed workflow.
const original = process.env.ORIGINAL || path.join(root, 'test', 'original', 'output', 'emoji.js')
const maxBuffer = 1 << 30

// The environment Alfred gives to a workflow. A look has the workflow's variables.
const environment = (look = {}) => ({ PATH: '/usr/bin:/bin:/usr/sbin:/sbin', HOME: process.env.HOME, ...look })

// The results of a search as text, from the program. Without a query, as when Alfred gives none.
const searchText = (query, look) => {
  const args = query === undefined ? ['search'] : ['search', query]
  const { status, stdout, stderr } = spawnSync(program, args, { env: environment(look), maxBuffer })
  if (status !== 0 || stderr.length) throw Error(`search failed (${status}): ${stderr}`)
  return stdout
}

module.exports = { root, program, original, maxBuffer, environment, searchText }

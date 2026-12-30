/* global ObjC, $ */
/* eslint-disable no-unused-vars */
// Runs in osascript. Loads the original emoji.js once and searches many queries, so that the tests
// can compare thousands of them. argv: path of emoji.js, path of a JSON list of queries. Like the
// original, it writes a line of results to stderr for each one.
function run (argv) {
  ObjC.import('Foundation')
  const read = path => ObjC.unwrap($.NSString.stringWithContentsOfFileEncodingError(path, 4, null))
  const search = (0, eval)(read(argv[0]) + ';run') // eslint-disable-line no-eval
  for (const query of JSON.parse(read(argv[1]))) search([query])
}

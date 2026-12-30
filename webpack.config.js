const path = require('path')

// Bundles the original JavaScript workflow, only as the reference for the tests.
module.exports = {
  mode: 'none',
  entry: './test/original/emoji.js',
  target: 'web',
  output: {
    library: 'run',
    path: path.join(__dirname, 'test', 'original', 'output'),
    filename: 'emoji.js'
  }
}

import fs from 'node:fs'
import path from 'node:path'

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b)
  return (sorted[(sorted.length - 1) >> 1] + sorted[sorted.length >> 1]) / 2
}
const data = {}
for (const root of process.argv.slice(2)) {
  for (const run of fs.readdirSync(root)) {
    const pids = new Set()
    for (const file of fs.readdirSync(path.join(root, run))) {
      const result = JSON.parse(fs.readFileSync(path.join(root, run, file), 'utf8'))
      if (result.err) {
        console.log('ERR', run, file, result.err.slice(0, 200))
        continue
      }
      pids.add(result.s.idle.pid)
      const row = ((data[result.text] ??= {})[file.slice(0, -5)] ??= {})
      for (const [when, sample] of Object.entries(result.s)) {
        ;(row[when] ??= []).push(sample.web[0] / 1048576)
      }
      ;(row.peak ??= []).push(result.s.s300.web[1] / 1048576)
      ;(row.ms ??= []).push(result.ms)
    }
    if (pids.size !== 4) {
      console.log('WARNING', run, 'distinct processes', pids.size)
    }
  }
}
for (const [text, engines] of Object.entries(data)) {
  for (const engine of ['old', 'old2', 'mid', 'new']) {
    const row = engines[engine]
    if (row) {
      console.log(text.padEnd(6), engine.padEnd(5), `n${row.idle.length}`, ['idle', 'peak', 'end', 's5', 's20', 's60', 's120', 's300', 'ms'].map((key) => `${key} ${median(row[key]).toFixed(0)}`).join('  '), ' s300:', [...row.s300].sort((a, b) => a - b).map((value) => value.toFixed(0)).join(' '))
    }
  }
}

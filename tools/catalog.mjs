import { readFileSync } from 'node:fs'

const document = readFileSync(new URL('../operator-names.md', import.meta.url), 'utf8')
export const entries = document.split('\n')
  .filter(line => line.startsWith('| [`') || line.startsWith('| `'))
  .map(line => {
    const [, original, , name] = line.split('`')
    return { original, name }
  })

export const lookup = name => entries.filter(e => e.name === name).map(e => e.original)

import { readFileSync, readdirSync, statSync } from 'fs'
import { join } from 'path'

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n)
    if (statSync(p).isDirectory()) return n === '__tests__' ? [] : files(p)
    return /\.tsx?$/.test(n) ? [p] : []
  })
}

it('every type-* class used in src is defined in globals.css', () => {
  const css = readFileSync('src/app/globals.css', 'utf8')
  const used = new Set<string>()
  for (const f of files('src')) {
    for (const m of readFileSync(f, 'utf8').matchAll(/(?<![\w-])type-([a-z][a-z-]*)/g)) used.add(m[1])
  }
  const missing = [...used].filter((n) => !new RegExp(`\\.type-${n}(?![\\w-])`).test(css))
  expect(missing).toEqual([])
})

import { readFileSync, writeFileSync } from 'node:fs'

// npm runs this hook after updating package.json.
const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
const file = new URL('../README.md', import.meta.url)
const markdown = readFileSync(file, 'utf8')
const updated = markdown
  .replace(/img\.shields\.io\/badge\/version-v[^)]*-blue/, `img.shields.io/badge/version-v${version.replaceAll('-', '--')}-blue`)
  .replaceAll(/\/archive\/HEAD\.tar\.gz\?v=[^"\s]+/g, `/archive/HEAD.tar.gz?v=${version}`)
if (updated !== markdown) writeFileSync(file, updated)

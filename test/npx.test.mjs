import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const root = fileURLToPath(new URL('../', import.meta.url))
const pkg = JSON.parse(readFileSync(join(root, 'package.json')))
const readme = readFileSync(join(root, 'README.md'), 'utf8')
const archive = 'https://github.com/KPCP123/codex-setup/archive/HEAD.tar.gz'
const commands = [...readme.matchAll(/^npx --yes "?([^"\s]+)"?(.*)$/gm)]

test('the badge and every npx command use the package version', () => {
  const badge = readme.match(/https:\/\/img\.shields\.io\/badge\/version-v([^)]*)-blue/)
  assert.equal(badge?.[1].replaceAll('--', '-'), pkg.version)
  assert.ok(commands.length >= 4)
  assert.equal(commands.length, readme.match(/^npx /gm).length)
  for (const [, url] of commands) assert.equal(url, `${archive}?v=${pkg.version}`)
})

test('a package version bump refreshes the badge and all README commands', async t => {
  const temp = mkdtempSync(join(tmpdir(), 'docs-version-'))
  t.after(() => rmSync(temp, { recursive: true, force: true }))
  const script = 'scripts/sync-version.mjs'
  mkdirSync(join(temp, 'scripts'))
  assert.equal(pkg.scripts.version, 'node ' + script)
  copyFileSync(join(root, script), join(temp, script))
  writeFileSync(join(temp, 'package.json'), JSON.stringify({ ...pkg, version: '9.8.7-rc.1' }))
  writeFileSync(join(temp, 'README.md'), readme)
  await promisify(execFile)(process.execPath, [script], { cwd: temp })
  const updated = readFileSync(join(temp, 'README.md'), 'utf8')
  assert.ok(updated.includes('https://img.shields.io/badge/version-v9.8.7--rc.1-blue'))
  assert.equal(updated.split(archive + '?v=9.8.7-rc.1').length - 1, commands.length)
})

// npx can revalidate a tarball but keep executing the binary cached by URL.
// Exercise actual HTTP package resolution, confined to loopback and a private cache.
test('the README preview reaches the new CLI with the original URL cached', async t => {
  const temp = mkdtempSync(join(tmpdir(), 'npx-upgrade-'))
  t.after(() => rmSync(temp, { recursive: true, force: true }))
  const env = {
    PATH: process.env.PATH, USERPROFILE: temp, HOME: temp, TMPDIR: temp, TEMP: temp, TMP: temp,
    npm_config_cache: join(temp, 'cache'), npm_config_audit: 'false',
    npm_config_update_notifier: 'false', npm_config_ignore_scripts: 'true',
  }
  const run = (tool, args, cwd = temp) => {
    const bin = process.env.npm_execpath
      ? dirname(process.env.npm_execpath)
      : join(dirname(process.execPath), 'node_modules', 'npm', 'bin')
    if (process.platform === 'win32') {
      return promisify(execFile)(process.execPath, [join(bin, tool + '-cli.js'), ...args], { env, cwd })
    }
    return promisify(execFile)(tool, args, { env, cwd })
  }
  async function pack(dir) {
    const { stdout } = await run('npm', ['pack', '--offline', '--silent', '--pack-destination', temp], dir)
    return readFileSync(join(temp, stdout.trim()))
  }
  const old = join(temp, 'old')
  mkdirSync(old)
  writeFileSync(join(old, 'package.json'), JSON.stringify({ name: pkg.name, version: '1.0.0', bin: pkg.bin }))
  writeFileSync(join(old, 'install.mjs'), "#!/usr/bin/env node\nconsole.log('old installer')\n")
  let tarball = await pack(old)
  const server = createServer((req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    res.end(tarball)
  })
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve))
  t.after(() => server.close())
  const url = `http://127.0.0.1:${server.address().port}/HEAD.tar.gz`
  const first = await run('npx', ['--yes', url])
  assert.match(first.stdout, /old installer/)
  tarball = await pack(root)
  const preview = commands.find(([, , args]) => args.trim() === '--uninstall --legacy --dry-run')
  assert.ok(preview, 'Missing versioned legacy preview')
  const local = new URL(url)
  local.search = new URL(preview[1]).search
  const result = await run('npx', ['--yes', local.href, ...preview[2].trim().split(' ')])
  assert.ok(result.stdout.includes('v' + pkg.version), result.stdout)
})

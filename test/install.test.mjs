import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const names = ['performance-optimization', 'project-architect', 'project-documentation',
  'release-checklist', 'windows-desktop-development']

function profile(t) {
  const home = mkdtempSync(join(tmpdir(), 'codex test - '))
  t.after(() => rmSync(home, { recursive: true, force: true }))
  // Inheriting even a mixed-case Codex_Home could redirect a test on Windows.
  const env = { USERPROFILE: home, HOME: home }
  const run = (args = [], source = root) =>
    spawnSync(process.execPath, [join(source, 'install.mjs'), ...args],
      { cwd: home, env, encoding: 'utf8' })
  return { home, env, run, codex: join(home, '.codex'), skills: join(home, '.agents', 'skills') }
}

test('a fresh install restores the instructions and all five skills byte for byte', t => {
  const { run, codex, skills } = profile(t)
  const result = run()
  assert.equal(result.status, 0, result.stderr)
  assert.deepEqual(readFileSync(join(codex, 'AGENTS.md')), readFileSync(join(root, 'AGENTS.md')))
  assert.deepEqual(readdirSync(skills).sort(), names)
  for (const name of names) {
    for (const file of ['SKILL.md', 'agents/openai.yaml']) {
      assert.deepEqual(readFileSync(join(skills, name, file)), readFileSync(join(root, 'skills', name, file)))
    }
  }
})

test('respects CODEX_HOME and preserves edits across repeated runs', t => {
  const { home, env, run, codex, skills } = profile(t)
  env.CODEX_HOME = join(home, 'my custom Codex')
  const file = join(env.CODEX_HOME, 'AGENTS.md')
  assert.equal(run().status, 0)
  assert.ok(existsSync(file))
  assert.ok(!existsSync(codex))
  writeFileSync(file, 'local instructions')
  const skill = join(skills, 'project-architect', 'SKILL.md')
  writeFileSync(skill, 'custom version')
  const result = run()
  assert.equal(result.status, 0, result.stderr)
  assert.equal(readFileSync(file, 'utf8'), 'local instructions')
  assert.equal(readFileSync(skill, 'utf8'), 'custom version')
  assert.match(result.stdout, /skip/i)
})

test('skips whole skill folders in either location and installs the rest', t => {
  const { run, skills, codex } = profile(t)
  mkdirSync(join(codex, 'skills', 'project-architect'), { recursive: true })
  mkdirSync(join(skills, 'release-checklist'), { recursive: true })
  writeFileSync(join(codex, 'config.toml'), 'keep')
  const result = run()
  assert.equal(result.status, 0, result.stderr)
  assert.ok(!existsSync(join(skills, 'project-architect')))
  assert.deepEqual(readdirSync(join(skills, 'release-checklist')), [])
  assert.ok(existsSync(join(skills, 'project-documentation', 'SKILL.md')))
  assert.equal(readFileSync(join(codex, 'config.toml'), 'utf8'), 'keep')
})

test('previews the actual targets without writing anything', t => {
  const { home, run } = profile(t)
  const result = run(['--dry-run'])
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /AGENTS\.md/)
  for (const name of names) assert.ok(result.stdout.includes(name))
  assert.deepEqual(readdirSync(home), [])
})

test('rejects a misspelled preview flag without installing', t => {
  const { home, run } = profile(t)
  const result = run(['--dryrun'])
  assert.equal(result.status, 1)
  assert.match(result.stderr, /usage/i)
  assert.deepEqual(readdirSync(home), [])
})

test('a missing source file fails before any profile changes', t => {
  const { home, run, codex, skills } = profile(t)
  const source = join(home, 'broken copy')
  mkdirSync(source)
  for (const file of ['install.mjs', 'AGENTS.md', 'skills']) {
    cpSync(join(root, file), join(source, file), { recursive: true })
  }
  rmSync(join(source, 'skills', 'windows-desktop-development', 'SKILL.md'))
  const result = run([], source)
  assert.equal(result.status, 1)
  assert.match(result.stderr, /SKILL\.md/)
  assert.ok(!existsSync(codex))
  assert.ok(!existsSync(skills))
})

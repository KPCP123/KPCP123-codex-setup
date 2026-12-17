import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import {
  cpSync, existsSync, linkSync, mkdirSync, mkdtempSync, readFileSync, readdirSync,
  renameSync, rmSync, symlinkSync, writeFileSync,
} from 'node:fs'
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
  for (const file of ['install.mjs', 'package.json', 'AGENTS.md', 'skills']) {
    cpSync(join(root, file), join(source, file), { recursive: true })
  }
  rmSync(join(source, 'skills', 'windows-desktop-development', 'SKILL.md'))
  const result = run([], source)
  assert.equal(result.status, 1)
  assert.match(result.stderr, /SKILL\.md/)
  assert.ok(!existsSync(codex))
  assert.ok(!existsSync(skills))
})

test('uninstall previews and reverses a repeated install in a custom Codex home', t => {
  const { home, env, run, skills } = profile(t)
  env.CODEX_HOME = join(home, 'custom home')
  const file = join(env.CODEX_HOME, 'AGENTS.md')
  assert.equal(run().status, 0)
  assert.equal(run().status, 0)
  const preview = run(['--uninstall', '--dry-run'])
  assert.equal(preview.status, 0, preview.stderr)
  assert.ok(preview.stdout.includes(file))
  for (const name of names) assert.ok(preview.stdout.includes(join(skills, name)))
  assert.ok(existsSync(file))
  assert.deepEqual(readdirSync(skills).sort(), names)

  const result = run(['--uninstall'])
  assert.equal(result.status, 0, result.stderr)
  assert.deepEqual(readdirSync(env.CODEX_HOME), [])
  assert.deepEqual(readdirSync(skills), [])
  assert.equal(run(['--uninstall']).status, 0)
  assert.equal(run().status, 0)
  assert.ok(existsSync(file))
  assert.deepEqual(readdirSync(skills).sort(), names)
})

test('delete leaves skipped identical files, older skill paths and unrelated data alone', t => {
  const { run, codex, skills } = profile(t)
  const legacy = join(codex, 'skills', 'project-architect')
  const existing = join(skills, 'project-documentation')
  mkdirSync(legacy, { recursive: true })
  cpSync(join(root, 'AGENTS.md'), join(codex, 'AGENTS.md'))
  cpSync(join(root, 'skills', 'project-documentation'), existing, { recursive: true })
  writeFileSync(join(codex, 'config.toml'), 'keep')
  mkdirSync(join(skills, 'unrelated'))
  assert.equal(run().status, 0)
  const result = run(['--delete'])
  assert.equal(result.status, 0, result.stderr)
  assert.ok(existsSync(join(codex, 'AGENTS.md')))
  assert.ok(existsSync(join(existing, 'SKILL.md')))
  assert.ok(existsSync(legacy))
  assert.deepEqual(readdirSync(skills).sort(), ['project-documentation', 'unrelated'])
  assert.equal(readFileSync(join(codex, 'config.toml'), 'utf8'), 'keep')
})

test('keeps complete skills with edits or extra files, and edited instructions', t => {
  const { run, codex, skills } = profile(t)
  assert.equal(run().status, 0)
  const file = join(codex, 'AGENTS.md')
  const changed = join(skills, 'project-architect')
  const extra = join(skills, 'release-checklist')
  writeFileSync(file, 'local')
  writeFileSync(join(changed, 'agents', 'openai.yaml'), 'edited')
  writeFileSync(join(extra, 'agents', '.notes'), 'keep')
  const result = run(['--uninstall'])
  assert.equal(result.status, 0, result.stderr)
  assert.equal(readFileSync(file, 'utf8'), 'local')
  assert.equal(readFileSync(join(changed, 'agents', 'openai.yaml'), 'utf8'), 'edited')
  assert.equal(readFileSync(join(extra, 'agents', '.notes'), 'utf8'), 'keep')
  for (const dir of [changed, extra]) assert.ok(existsSync(join(dir, 'SKILL.md')))
  assert.deepEqual(readdirSync(skills).sort(), ['project-architect', 'release-checklist'])
})

test('older installations require explicit opt-in and an exact match', t => {
  const { run, codex, skills } = profile(t)
  mkdirSync(codex)
  cpSync(join(root, 'AGENTS.md'), join(codex, 'AGENTS.md'))
  cpSync(join(root, 'skills'), skills, { recursive: true })
  const edited = join(skills, 'project-architect', 'SKILL.md')
  writeFileSync(edited, 'local')
  const safe = run(['--uninstall'])
  assert.equal(safe.status, 0, safe.stderr)
  assert.match(safe.stdout, /--legacy/)
  assert.deepEqual(readdirSync(skills).sort(), names)
  const preview = run(['--dry-run', '--legacy', '--uninstall'])
  assert.equal(preview.status, 0, preview.stderr)
  assert.ok(existsSync(join(codex, 'AGENTS.md')))
  assert.deepEqual(readdirSync(skills).sort(), names)
  const result = run(['--uninstall', '--legacy'])
  assert.equal(result.status, 0, result.stderr)
  assert.ok(!existsSync(join(codex, 'AGENTS.md')))
  assert.deepEqual(readdirSync(skills), ['project-architect'])
  assert.equal(readFileSync(edited, 'utf8'), 'local')
})

test('uninstall skips linked directories even if their content matches', t => {
  const { run, home, skills } = profile(t)
  assert.equal(run().status, 0)
  for (const [i, path] of [join(skills, names[0]), join(skills, names[1], 'agents')].entries()) {
    const outside = join(home, 'elsewhere-' + i)
    renameSync(path, outside)
    try {
      symlinkSync(outside, path, 'junction')
    } catch (error) {
      if (error.code === 'EPERM') return t.skip('This environment denies directory link creation')
      throw error
    }
  }
  const result = run(['--uninstall'])
  assert.equal(result.status, 0, result.stderr)
  assert.ok(existsSync(join(home, 'elsewhere-0', 'SKILL.md')))
  assert.ok(existsSync(join(home, 'elsewhere-1', 'openai.yaml')))
  assert.deepEqual(readdirSync(skills).sort(), names.slice(0, 2))
})

test('keeps a partial skill or one whose expected file is now a directory', t => {
  const { run, skills } = profile(t)
  assert.equal(run().status, 0)
  const metadata = join(skills, names[0], 'agents', 'openai.yaml')
  rmSync(metadata)
  mkdirSync(metadata)
  rmSync(join(skills, names[1], 'SKILL.md'))
  const result = run(['--uninstall'])
  assert.equal(result.status, 0, result.stderr)
  assert.deepEqual(readdirSync(skills).sort(), names.slice(0, 2))
  assert.ok(existsSync(join(skills, names[0], 'SKILL.md')))
  assert.ok(existsSync(join(skills, names[1], 'agents', 'openai.yaml')))
})

test('a newer package uninstalls the original recorded content', t => {
  const { home, run, skills, codex } = profile(t)
  assert.equal(run().status, 0)
  const next = join(home, 'new release')
  mkdirSync(next)
  for (const file of ['install.mjs', 'package.json', 'AGENTS.md', 'skills']) {
    cpSync(join(root, file), join(next, file), { recursive: true })
  }
  writeFileSync(join(next, 'AGENTS.md'), 'new instructions')
  writeFileSync(join(next, 'skills', names[0], 'SKILL.md'), 'new skill')
  const result = run(['--uninstall'], next)
  assert.equal(result.status, 0, result.stderr)
  assert.deepEqual(readdirSync(codex), [])
  assert.deepEqual(readdirSync(skills), [])
})

test('invalid flags and a corrupt receipt fail before removal', t => {
  const { run, codex, skills } = profile(t)
  assert.equal(run().status, 0)
  for (const args of [['--legacy'], ['--uninstall', '--dryrun'], ['--delete', '--uninstall']]) {
    assert.equal(run(args).status, 1)
  }
  const receipt = join(codex, '.codex-setup.json')
  assert.ok(existsSync(receipt))
  writeFileSync(receipt, '{"outside":"other"}')
  const result = run(['--uninstall', '--legacy'])
  assert.equal(result.status, 1)
  assert.ok(existsSync(join(codex, 'AGENTS.md')))
  assert.deepEqual(readdirSync(skills).sort(), names)
  assert.equal(readFileSync(receipt, 'utf8'), '{"outside":"other"}')
})

test('a shared CODEX_HOME cannot authorize removal from another profile', t => {
  const { run, home, env, codex, skills } = profile(t)
  assert.equal(run().status, 0)
  env.CODEX_HOME = codex
  env.HOME = env.USERPROFILE = join(home, 'other account')
  const otherSkills = join(env.HOME, '.agents', 'skills')
  cpSync(skills, otherSkills, { recursive: true })
  const result = run(['--uninstall'])
  assert.equal(result.status, 1)
  assert.match(result.stderr, /profile/i)
  assert.deepEqual(readdirSync(otherSkills).sort(), names)
  assert.ok(existsSync(join(codex, 'AGENTS.md')))
})

test('uninstall retains hard-linked files and their entire skill', t => {
  const { run, home, codex, skills } = profile(t)
  assert.equal(run().status, 0)
  const file = join(codex, 'AGENTS.md')
  try {
    linkSync(file, join(home, 'linked.md'))
    linkSync(join(skills, names[0], 'SKILL.md'), join(home, 'linked-skill.md'))
  } catch (error) {
    if (error.code === 'EPERM') return t.skip('This environment denies hard link creation')
    throw error
  }
  const result = run(['--uninstall'])
  assert.equal(result.status, 0, result.stderr)
  assert.ok(existsSync(file))
  assert.deepEqual(readdirSync(skills), [names[0]])
  assert.ok(existsSync(join(skills, names[0], 'SKILL.md')))
  assert.ok(existsSync(join(skills, names[0], 'agents', 'openai.yaml')))
})

test('the CLI identifies the running package and never installs on --version', t => {
  const { home, run } = profile(t)
  const { version } = JSON.parse(readFileSync(join(root, 'package.json')))
  const check = run(['--version'])
  assert.equal(check.status, 0, check.stderr)
  assert.equal(check.stdout.trim(), version)
  for (const flags of [['--dry-run'], ['--uninstall', '--dry-run']]) {
    const result = run(flags)
    assert.equal(result.status, 0, result.stderr)
    assert.ok(result.stdout.includes('v' + version))
  }
  assert.deepEqual(readdirSync(home), [])
})

test('legacy mode cannot bypass the protection of a changed tracked item', t => {
  const { home, codex, run } = profile(t)
  const previous = join(home, 'previous release')
  mkdirSync(previous)
  for (const file of ['install.mjs', 'package.json', 'AGENTS.md', 'skills']) {
    cpSync(join(root, file), join(previous, file), { recursive: true })
  }
  writeFileSync(join(previous, 'AGENTS.md'), 'original')
  assert.equal(run([], previous).status, 0)
  const current = join(codex, 'AGENTS.md')
  cpSync(join(root, 'AGENTS.md'), current)
  const result = run(['--uninstall', '--legacy'])
  assert.equal(result.status, 0, result.stderr)
  assert.deepEqual(readFileSync(current), readFileSync(join(root, 'AGENTS.md')))
})

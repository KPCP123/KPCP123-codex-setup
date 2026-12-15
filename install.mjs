#!/usr/bin/env node
import { lstatSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('.', import.meta.url))
const codex = resolve(process.env.CODEX_HOME || join(homedir(), '.codex'))
const skills = join(homedir(), '.agents', 'skills')
const names = [
  'performance-optimization',
  'project-architect',
  'project-documentation',
  'release-checklist',
  'windows-desktop-development',
]

// Count broken symlinks as existing entries too.
const occupied = path => lstatSync(path, { throwIfNoEntry: false }) !== undefined

function install(dryRun) {
  // Read the entire snapshot first so a missing file cannot cause a partial restore.
  const instructions = readFileSync(join(root, 'AGENTS.md'))
  const bundles = names.map(name => ({
    name,
    skill: readFileSync(join(root, 'skills', name, 'SKILL.md')),
    metadata: readFileSync(join(root, 'skills', name, 'agents', 'openai.yaml')),
  }))

  function add(target, write) {
    if (occupied(target)) return console.log('Skipped existing', target)
    if (dryRun) return console.log('Would install', target)
    write()
    console.log('Installed', target)
  }

  const file = join(codex, 'AGENTS.md')
  add(file, () => {
    mkdirSync(codex, { recursive: true })
    writeFileSync(file, instructions, { flag: 'wx' })
  })

  for (const { name, skill, metadata } of bundles) {
    const legacy = join(codex, 'skills', name)
    const target = join(skills, name)
    if (occupied(legacy)) {
      console.log('Skipped existing', legacy)
      continue
    }
    add(target, () => {
      // Make each skill visible only when both files are in place.
      mkdirSync(skills, { recursive: true })
      const stage = mkdtempSync(join(skills, '.codex-setup-'))
      try {
        mkdirSync(join(stage, 'agents'))
        writeFileSync(join(stage, 'SKILL.md'), skill)
        writeFileSync(join(stage, 'agents', 'openai.yaml'), metadata)
        renameSync(stage, target)
      } catch (error) {
        rmSync(stage, { recursive: true, force: true })
        throw error
      }
    })
  }
  if (!dryRun) console.log('Open a new Codex session to load the installed files.')
}

const args = process.argv.slice(2)
if (args.length > 1 || (args.length === 1 && args[0] !== '--dry-run')) {
  console.error('Usage: node install.mjs [--dry-run]')
  process.exitCode = 1
} else {
  try {
    install(args[0] === '--dry-run')
  } catch (error) {
    console.error('Installation stopped.', error.message)
    process.exitCode = 1
  }
}

#!/usr/bin/env node
import { createHash } from 'node:crypto'
import {
  lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync,
  rmdirSync, rmSync, unlinkSync, writeFileSync,
} from 'node:fs'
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

const receipt = join(codex, '.codex-setup.json')
const stat = path => lstatSync(path, { throwIfNoEntry: false })
const regularFile = info => info?.isFile() && info.nlink === 1
const digest = data => createHash('sha256').update(data).digest('hex')
const fingerprint = files => digest(files.map(digest).join(''))
const profile = digest(skills)

// The receipt records content hashes. Only this package defines paths to remove.
function loadReceipt() {
  const info = stat(receipt)
  if (!info) return {}
  if (!regularFile(info)) throw new Error(`Unsafe receipt at ${receipt}`)
  const { version, installed, profile: owner } = JSON.parse(readFileSync(receipt, 'utf8'))
  if (version !== 1 || !installed || typeof installed !== 'object' || Array.isArray(installed) ||
      Object.entries(installed).some(([key, value]) =>
        !['AGENTS.md', ...names].includes(key) || typeof value !== 'string' || !/^[a-f0-9]{64}$/.test(value))) {
    throw new Error(`Invalid receipt at ${receipt}`)
  }
  if (owner !== profile) throw new Error(`Use the original user profile for ${receipt}`)
  return installed
}

function saveReceipt(installed) {
  if (!Object.keys(installed).length) return unlinkSync(receipt)
  mkdirSync(codex, { recursive: true })
  const stage = mkdtempSync(join(codex, '.codex-setup-'))
  try {
    const file = join(stage, 'receipt')
    writeFileSync(file, JSON.stringify({ version: 1, profile, installed }, null, 2) + '\n')
    renameSync(file, receipt)
  } finally {
    rmSync(stage, { recursive: true, force: true })
  }
}

function install({ target, files }) {
  if (files.length === 1) {
    mkdirSync(codex, { recursive: true })
    return writeFileSync(target, files[0], { flag: 'wx' })
  }
  mkdirSync(skills, { recursive: true })
  const stage = mkdtempSync(join(skills, '.codex-setup-'))
  try {
    mkdirSync(join(stage, 'agents'))
    writeFileSync(join(stage, 'SKILL.md'), files[0])
    writeFileSync(join(stage, 'agents', 'openai.yaml'), files[1])
    renameSync(stage, target)
  } catch (error) {
    rmSync(stage, { recursive: true, force: true })
    throw error
  }
}

function matches({ target, paths }, expected) {
  if (paths.length > 1) {
    const agents = join(target, 'agents')
    if (!stat(target)?.isDirectory() || !stat(agents)?.isDirectory() ||
        readdirSync(target).length !== 2 || readdirSync(agents).length !== 1) return false
  }
  return paths.every(path => regularFile(stat(path))) &&
    fingerprint(paths.map(path => readFileSync(path))) === expected
}

function uninstall({ target, paths }) {
  // Never recursively delete an installed folder, even after checking its contents.
  for (const path of paths) unlinkSync(path)
  if (paths.length > 1) {
    rmdirSync(join(target, 'agents'))
    rmdirSync(target)
  }
}

function main(args) {
  const flags = new Set(args.map(arg => arg === '--delete' ? '--uninstall' : arg))
  const remove = flags.has('--uninstall')
  const dryRun = flags.has('--dry-run')
  const legacy = flags.has('--legacy')
  if (flags.size !== args.length || (legacy && !remove) ||
      [...flags].some(flag => !['--uninstall', '--dry-run', '--legacy'].includes(flag))) {
    throw new Error('Usage: node install.mjs [--uninstall | --delete] [--legacy] [--dry-run]')
  }

  // Validate the snapshot and destination roots before changing the profile.
  const items = ['AGENTS.md', ...names].map(key => {
    const isSkill = key !== 'AGENTS.md'
    const target = join(isSkill ? skills : codex, key)
    const relative = isSkill ? ['SKILL.md', 'agents/openai.yaml'] : ['']
    const source = isSkill ? join(root, 'skills', key) : join(root, key)
    const files = relative.map(file => readFileSync(join(source, file)))
    return { key, target, files, paths: relative.map(file => join(target, file)) }
  })
  for (const dir of [codex, join(homedir(), '.agents'), skills]) {
    const info = stat(dir)
    if (info && !info.isDirectory()) throw new Error(`Expected a regular directory at ${dir}`)
  }
  const installed = loadReceipt()
  const before = JSON.stringify(installed)
  let untracked = false
  try {
    for (const item of items) {
      const { target, key, files } = item
      if (remove) {
        if (!stat(target)) {
          if (!dryRun) delete installed[key]
          continue
        }
        if (!installed[key] && !legacy) {
          untracked = true
          console.log('Kept untracked', target)
          continue
        }
        if (!matches(item, installed[key] ?? fingerprint(files))) {
          console.log('Kept changed or linked', target)
          continue
        }
        if (dryRun) console.log('Would remove', target)
        else {
          uninstall(item)
          delete installed[key]
          console.log('Removed', target)
        }
      } else {
        const other = join(codex, 'skills', key)
        if (key !== 'AGENTS.md' && stat(other)) console.log('Skipped existing', other)
        else if (stat(target)) console.log('Skipped existing', target)
        else if (dryRun) console.log('Would install', target)
        else {
          install(item)
          installed[key] = fingerprint(files)
          console.log('Installed', target)
        }
      }
    }
  } finally {
    if (!dryRun && before !== JSON.stringify(installed)) saveReceipt(installed)
  }
  if (untracked) console.log('Preview older installations with --uninstall --legacy --dry-run.')
  if (!dryRun) console.log('Open a new Codex session to load any changes.')
}

try {
  main(process.argv.slice(2))
} catch (error) {
  console.error('Codex setup stopped.', error.message)
  process.exitCode = 1
}

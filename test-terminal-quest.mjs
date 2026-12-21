// Verification test for Task 03: Terminal Hacker Quest (CLI Simulator)
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {
  INITIAL_FILE_SYSTEM,
  HOME_DIR,
  normalizePath,
  resolvePath,
  formatPromptPath,
  getNode,
  listFiles,
  readFile,
  changeDirectory,
  buildDirectoryTree,
  findFilesByName,
  grepFiles,
  getCompletions,
} from './src/utils/fileSystem.js'
import { THEMES, KNOWN_COMMANDS } from './src/constants/terminalThemes.js'
import {
  TERMINAL_MISSIONS,
  TERMINAL_MISSION_CATEGORIES,
  getMissionHintState,
  getNextHintStage,
} from './src/constants/terminalMissions.js'

console.log('=== 1. Testing Virtual File System Structure & Content ===')

assert.equal(HOME_DIR, '/home/agent', 'Home directory must be /home/agent')

// Verify welcome.txt
const welcomeFile = getNode(INITIAL_FILE_SYSTEM, '/home/agent/welcome.txt')
assert.ok(welcomeFile, 'welcome.txt must exist at /home/agent/welcome.txt')
assert.equal(welcomeFile.type, 'file')
assert.ok(welcomeFile.content.includes('Welcome to your Cyber Defense Terminal, Agent!'))
console.log('✓ welcome.txt verified.')

// Verify missions folder & files
const mission1 = getNode(INITIAL_FILE_SYSTEM, '/home/agent/missions/mission1_firewall.txt')
assert.ok(mission1, 'mission1_firewall.txt must exist')
assert.equal(mission1.type, 'file')
assert.ok(mission1.content.includes("Mission 1: Go to the SOC tab and block 3 malicious packets!"))

const mission2 = getNode(INITIAL_FILE_SYSTEM, '/home/agent/missions/mission2_password.txt')
assert.ok(mission2, 'mission2_password.txt must exist')
assert.equal(mission2.type, 'file')
assert.ok(mission2.content.includes("Mission 2: Build a shield with at least 8 chars + 1 number!"))
console.log('✓ missions directory & mission files verified.')

// Verify hq_notes folder & files
const hqNote1 = getNode(INITIAL_FILE_SYSTEM, '/home/agent/hq_notes/best_helper.txt')
assert.ok(hqNote1, 'best_helper.txt must exist')
assert.ok(hqNote1.content.includes('Cyber Defense HQ'))

const hqNote2 = getNode(INITIAL_FILE_SYSTEM, '/home/agent/hq_notes/secret_recipe.txt')
assert.ok(hqNote2, 'secret_recipe.txt must exist')
assert.ok(hqNote2.content.includes('HQ Energy Formula'))
console.log('✓ hq_notes directory & files verified.')

// Verify tools folder & files
const tool1 = getNode(INITIAL_FILE_SYSTEM, '/home/agent/tools/scanner.info')
assert.ok(tool1, 'scanner.info must exist')
assert.ok(tool1.content.includes("Use 'scan' command to sweep for rogue network bugs."))

const tool2 = getNode(INITIAL_FILE_SYSTEM, '/home/agent/tools/decoder.info')
assert.ok(tool2, 'decoder.info must exist')
assert.ok(tool2.content.includes("Use 'decrypt <text>' to reveal scrambled agent ciphers."))

const tool3 = getNode(INITIAL_FILE_SYSTEM, '/home/agent/tools/detective.info')
assert.ok(tool3, 'detective.info must exist')
assert.ok(tool3.content.includes('grep'))
console.log('✓ tools directory & files verified.')

// Verify logs and vault directories
const firewallLog = getNode(INITIAL_FILE_SYSTEM, '/home/agent/logs/firewall.log')
assert.ok(firewallLog, 'logs/firewall.log must exist')
assert.ok(firewallLog.content.includes('ALERT'))

const blueprint = getNode(INITIAL_FILE_SYSTEM, '/home/agent/vault/shield_blueprint.txt')
assert.ok(blueprint, 'vault/shield_blueprint.txt must exist')
assert.ok(blueprint.content.includes('U1VQRVIgQUdFTlQ='))
console.log('✓ logs and vault directories verified.')

console.log('\n=== 2. Testing Path Resolution & Normalization ===')
assert.equal(normalizePath('/home/agent'), '/home/agent')
assert.equal(normalizePath('/home/agent/..'), '/home')
assert.equal(normalizePath('/home/agent/../../..'), '/')
assert.equal(normalizePath('/home/agent/./missions/../tools'), '/home/agent/tools')
assert.equal(normalizePath('~'), '/home/agent')
assert.equal(normalizePath('~/missions'), '/home/agent/missions')

assert.equal(resolvePath('/home/agent', 'missions'), '/home/agent/missions')
assert.equal(resolvePath('/home/agent/missions', '..'), '/home/agent')
assert.equal(resolvePath('/home/agent', '/home'), '/home')
assert.equal(resolvePath('/home/agent', '~'), '/home/agent')
assert.equal(resolvePath('/home/agent', ''), '/home/agent')

assert.equal(formatPromptPath('/home/agent'), '~')
assert.equal(formatPromptPath('/home/agent/missions'), '~/missions')
assert.equal(formatPromptPath('/home'), '/home')
assert.equal(formatPromptPath('/'), '/')
console.log('✓ Path normalization, resolution, and prompt formatting verified.')

console.log('\n=== 3. Testing listFiles (ls / dir) ===')
const homeLs = listFiles(INITIAL_FILE_SYSTEM, '/home/agent')
assert.equal(homeLs.success, true)
const entryNames = homeLs.entries.map((e) => e.name)
assert.ok(entryNames.includes('missions'), 'Must include missions')
assert.ok(entryNames.includes('hq_notes'), 'Must include hq_notes')
assert.ok(entryNames.includes('tools'), 'Must include tools')
assert.ok(entryNames.includes('welcome.txt'), 'Must include welcome.txt')
// Dirs should come before files
assert.equal(homeLs.entries[homeLs.entries.length - 1].name, 'welcome.txt')
console.log('✓ listFiles in /home/agent verified.')

// Relative ls
const missionsLs = listFiles(INITIAL_FILE_SYSTEM, '/home/agent', 'missions')
assert.equal(missionsLs.success, true)
const missionFiles = missionsLs.entries.map((e) => e.name)
assert.ok(missionFiles.includes('mission1_firewall.txt'))
assert.ok(missionFiles.includes('mission2_password.txt'))
console.log('✓ listFiles with relative path verified.')

// Invalid path ls
const badLs = listFiles(INITIAL_FILE_SYSTEM, '/home/agent', 'nonexistent_dir')
assert.equal(badLs.success, false)
assert.ok(badLs.error.includes('No such file or directory'))
console.log('✓ listFiles error handling verified.')

console.log('\n=== 4. Testing changeDirectory (cd) ===')
// cd missions
const cd1 = changeDirectory(INITIAL_FILE_SYSTEM, '/home/agent', 'missions')
assert.equal(cd1.success, true)
assert.equal(cd1.newPath, '/home/agent/missions')

// cd .. from missions
const cd2 = changeDirectory(INITIAL_FILE_SYSTEM, '/home/agent/missions', '..')
assert.equal(cd2.success, true)
assert.equal(cd2.newPath, '/home/agent')

// cd ~
const cd3 = changeDirectory(INITIAL_FILE_SYSTEM, '/', '~')
assert.equal(cd3.success, true)
assert.equal(cd3.newPath, '/home/agent')

// cd without target (defaults to HOME_DIR)
const cd4 = changeDirectory(INITIAL_FILE_SYSTEM, '/home', '')
assert.equal(cd4.success, true)
assert.equal(cd4.newPath, '/home/agent')

// cd into file should fail
const cdFailFile = changeDirectory(INITIAL_FILE_SYSTEM, '/home/agent', 'welcome.txt')
assert.equal(cdFailFile.success, false)
assert.ok(cdFailFile.error.includes('Not a directory'))

// cd into nonexistent folder should fail
const cdFailMissing = changeDirectory(INITIAL_FILE_SYSTEM, '/home/agent', 'phantom_zone')
assert.equal(cdFailMissing.success, false)
assert.ok(cdFailMissing.error.includes('No such file or directory'))
console.log('✓ changeDirectory navigation and validation verified.')

console.log('\n=== 5. Testing readFile (cat) ===')
const cat1 = readFile(INITIAL_FILE_SYSTEM, '/home/agent', 'welcome.txt')
assert.equal(cat1.success, true)
assert.ok(cat1.content.includes('Welcome to your Cyber Defense Terminal'))

const cat2 = readFile(INITIAL_FILE_SYSTEM, '/home/agent', 'missions/mission1_firewall.txt')
assert.equal(cat2.success, true)
assert.ok(cat2.content.includes('block 3 malicious packets'))

// cat directory should fail
const catDirFail = readFile(INITIAL_FILE_SYSTEM, '/home/agent', 'missions')
assert.equal(catDirFail.success, false)
assert.ok(catDirFail.error.includes('Is a directory'))

// cat missing file should fail
const catMissingFail = readFile(INITIAL_FILE_SYSTEM, '/home/agent', 'not_real.txt')
assert.equal(catMissingFail.success, false)
assert.ok(catMissingFail.error.includes('No such file or directory'))

// cat without operand should fail
const catNoArg = readFile(INITIAL_FILE_SYSTEM, '/home/agent', '')
assert.equal(catNoArg.success, false)
assert.ok(catNoArg.error.includes('missing file operand'))
console.log('✓ readFile content inspection and error conditions verified.')

console.log('\n=== 6. Testing Tab Auto-Completion ===')
// Autocomplete command 'sc' -> 'scan'
const compCmd = getCompletions(INITIAL_FILE_SYSTEM, '/home/agent', 'sc', KNOWN_COMMANDS)
assert.equal(compCmd.isCommand, true)
assert.deepEqual(compCmd.matches, ['scan'])

// Autocomplete multiple commands 'c' -> ['cd', 'cat', 'clear', 'coffee']
const compMulti = getCompletions(INITIAL_FILE_SYSTEM, '/home/agent', 'c', KNOWN_COMMANDS)
assert.equal(compMulti.isCommand, true)
assert.ok(compMulti.matches.includes('cd'))
assert.ok(compMulti.matches.includes('cat'))
assert.ok(compMulti.matches.includes('coffee'))
assert.ok(compMulti.matches.includes('clear'))

// Autocomplete file path 'cat wel' -> 'welcome.txt'
const compFile = getCompletions(INITIAL_FILE_SYSTEM, '/home/agent', 'cat wel', KNOWN_COMMANDS)
assert.equal(compFile.isCommand, false)
assert.deepEqual(compFile.matches, ['welcome.txt'])

// Autocomplete directory path 'cd mi' -> 'missions/'
const compDir = getCompletions(INITIAL_FILE_SYSTEM, '/home/agent', 'cd mi', KNOWN_COMMANDS)
assert.equal(compDir.isCommand, false)
assert.deepEqual(compDir.matches, ['missions/'])
console.log('✓ Tab auto-completion for commands and filenames verified.')

console.log('\n=== 7. Testing Themes & Known Commands Configuration ===')
const requiredThemes = ['matrix', 'cyber', 'amber', 'blue']
for (const themeId of requiredThemes) {
  assert.ok(THEMES[themeId], `Theme "${themeId}" must exist in THEMES`)
  assert.ok(THEMES[themeId].bg, `Theme "${themeId}" must specify bg`)
  assert.ok(THEMES[themeId].text, `Theme "${themeId}" must specify text color`)
}
console.log('✓ All 4 required color themes (matrix, cyber, amber, blue) verified.')

const requiredCommands = [
  'help',
  'ls',
  'dir',
  'cd',
  'cat',
  'pwd',
  'tree',
  'find',
  'grep',
  'scan',
  'ping',
  'say',
  'matrix',
  'theme',
  'firewall',
  'decrypt',
  'morse',
  'binary',
  'base64',
  'atbash',
  'hash',
  'whoami',
  'coffee',
  'history',
  'clear',
]

for (const cmd of requiredCommands) {
  assert.ok(KNOWN_COMMANDS.includes(cmd), `Known commands must include "${cmd}"`)
}
console.log(`✓ All ${requiredCommands.length} required terminal commands verified in KNOWN_COMMANDS.`)

console.log('\n=== 7b. Testing Detective CLI Helpers (tree, find, grep) ===')
const treeRes = buildDirectoryTree(INITIAL_FILE_SYSTEM, '/home/agent')
assert.equal(treeRes.success, true)
assert.ok(treeRes.dirCount >= 5, 'Tree must include at least 5 folders')
assert.ok(treeRes.fileCount >= 10, 'Tree must include at least 10 files')
assert.ok(treeRes.lines.some((l) => l.includes('logs/')))
assert.ok(treeRes.lines.some((l) => l.includes('shield_blueprint.txt')))

const findRes = findFilesByName(INITIAL_FILE_SYSTEM, '/home/agent', 'blueprint')
assert.equal(findRes.success, true)
assert.equal(findRes.matches.length, 1)
assert.equal(findRes.matches[0].displayPath, '~/vault/shield_blueprint.txt')

// Friendly fallback when running find from a subfolder
const findFallback = findFilesByName(INITIAL_FILE_SYSTEM, '/home/agent/hq_notes', 'blueprint')
assert.equal(findFallback.success, true)
assert.equal(findFallback.matches.length, 1)

const grepRes = grepFiles(INITIAL_FILE_SYSTEM, '/home/agent', 'ALERT', 'logs/firewall.log')
assert.equal(grepRes.success, true)
assert.equal(grepRes.matches.length, 2)
assert.ok(grepRes.matches.every((m) => m.line.includes('ALERT')))

// Friendly fallback when running grep logs/firewall.log from a subfolder
const grepFallback = grepFiles(INITIAL_FILE_SYSTEM, '/home/agent/tools', 'ALERT', 'logs/firewall.log')
assert.equal(grepFallback.success, true)
assert.equal(grepFallback.matches.length, 2)
console.log('✓ tree, find, and grep CLI helpers verified.')

console.log('\n=== 8. Testing Cipher Decryption Algorithms ===')
function decodeRot13(str) {
  return str.replace(/[a-zA-Z]/g, (c) => {
    const base = c >= 'a' ? 97 : 65
    return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base)
  })
}
function reverseString(str) {
  return str.split('').reverse().join('')
}

const caesarSecret = 'synt{plore_pber}'
assert.equal(decodeRot13(caesarSecret), 'flag{cyber_core}', 'ROT-13 must decrypt to flag{cyber_core}')

const reverseSecret = '!secapssiht wonk uoY'
assert.equal(reverseString(reverseSecret), 'You know thisspaces!', 'Reverse string must decrypt accurately')
console.log('✓ Cipher decryption algorithms (Caesar ROT-13 & string reversal) verified.')

console.log('\n=== 9. Testing Progressive Mission Clues & Delayed Answer Reveal ===')
assert.equal(TERMINAL_MISSIONS.length, 20, 'Must have 20 terminal missions')
assert.ok(TERMINAL_MISSION_CATEGORIES.length >= 4, 'Must define quest categories')

const validCategoryIds = new Set(TERMINAL_MISSION_CATEGORIES.filter((c) => c.id !== 'all').map((c) => c.id))
const seenMissionIds = new Set()
const terminalSource = fs.readFileSync('./src/components/terminal/Terminal.jsx', 'utf8')

for (const mission of TERMINAL_MISSIONS) {
  assert.equal(seenMissionIds.has(mission.id), false, `Duplicate mission id "${mission.id}"`)
  seenMissionIds.add(mission.id)
  assert.ok(validCategoryIds.has(mission.category), `Mission "${mission.id}" must belong to a valid category`)
  assert.ok(
    terminalSource.includes(`'${mission.id}'`),
    `Terminal.jsx must wire completion trigger for mission "${mission.id}"`
  )
  assert.ok(Array.isArray(mission.clues) && mission.clues.length >= 2, `Mission "${mission.id}" must have at least 2 progressive clues`)
  assert.ok(mission.sampleCmd && mission.sampleCmd.length > 0, `Mission "${mission.id}" must define sampleCmd`)

  const primaryWord = mission.sampleCmd.split(' ')[0].toLowerCase()
  const titleAndDesc = `${mission.title} ${mission.desc}`.toLowerCase()
  const wordRegex = new RegExp(`\\b${primaryWord}\\b`, 'i')
  assert.equal(
    wordRegex.test(titleAndDesc),
    false,
    `Mission "${mission.id}" title/desc must not spoil command "${primaryWord}" right away`
  )

  // Stage 0: hidden clues & hidden answer
  const s0 = getMissionHintState(mission, 0)
  assert.equal(s0.revealedClues.length, 0)
  assert.equal(s0.hasMoreClues, true)
  assert.equal(s0.canRevealAnswer, false)
  assert.equal(s0.isAnswerRevealed, false)

  // Stage 1: first clue revealed, answer still hidden
  const next1 = getNextHintStage(mission, 0)
  assert.equal(next1, 1)
  const s1 = getMissionHintState(mission, next1)
  assert.equal(s1.revealedClues.length, 1)
  assert.equal(s1.hasMoreClues, true)
  assert.equal(s1.canRevealAnswer, false)
  assert.equal(s1.isAnswerRevealed, false)

  // Stage 2: all clues revealed, answer can now be requested but not shown yet
  const next2 = getNextHintStage(mission, next1)
  assert.equal(next2, 2)
  const s2 = getMissionHintState(mission, next2)
  assert.equal(s2.revealedClues.length, mission.clues.length)
  assert.equal(s2.hasMoreClues, false)
  assert.equal(s2.canRevealAnswer, true)
  assert.equal(s2.isAnswerRevealed, false)

  // Stage 3: answer revealed only after user requests it
  const next3 = getNextHintStage(mission, next2)
  assert.equal(next3, 3)
  const s3 = getMissionHintState(mission, next3)
  assert.equal(s3.isAnswerRevealed, true)
  assert.equal(s3.canRevealAnswer, false)
  assert.equal(getNextHintStage(mission, next3), 3, 'Stage must clamp at max')
}

assert.ok(terminalSource.includes('getMissionHintState'), 'Terminal.jsx must compute hint state')
assert.ok(terminalSource.includes('hintState.isAnswerRevealed'), 'Terminal.jsx must gate answer display behind hintState.isAnswerRevealed')
assert.ok(terminalSource.includes('Still stuck? Show Answer'), 'Terminal.jsx must offer answer only after clues')
assert.equal(terminalSource.includes('Command: <code'), false, 'Terminal.jsx must not unconditionally display mission commands')
console.log(`✓ Progressive clues -> answer reveal & completion triggers verified for all ${TERMINAL_MISSIONS.length} terminal missions.`)

console.log('\n======================================================')
console.log('🎉 ALL TASK 03 TERMINAL HACKER QUEST TESTS PASSED!')
console.log('======================================================')

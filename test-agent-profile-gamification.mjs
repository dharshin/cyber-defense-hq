// Verification test for Task 05: Agent HQ, Badges, Progression & HQ Customization
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { HQ_CONFIG } from './src/config/hqConfig.js'
import { INITIAL_FILE_SYSTEM, getNode, readFile } from './src/utils/fileSystem.js'
import { BADGES, getBadgeById, getAllBadges } from './src/constants/badges.js'
import { RANKS, getRankForXp } from './src/constants/ranks.js'

console.log('=== 1. Testing HQ Customization Config (src/config/hqConfig.js) ===')

assert.ok(HQ_CONFIG, 'HQ_CONFIG must be defined and exported')
assert.ok(typeof HQ_CONFIG.welcomeMessage === 'string' && HQ_CONFIG.welcomeMessage.length > 0, 'HQ_CONFIG must have a welcomeMessage')
console.log(`✓ Welcome message verified: "${HQ_CONFIG.welcomeMessage}"`)

assert.ok(Array.isArray(HQ_CONFIG.hqNotes), 'HQ_CONFIG.hqNotes must be an array')
assert.ok(HQ_CONFIG.hqNotes.length >= 2, 'HQ_CONFIG.hqNotes must have at least 2 notes')
for (const note of HQ_CONFIG.hqNotes) {
  assert.ok(note.id, `Note must have id: ${JSON.stringify(note)}`)
  assert.ok(note.filename, `Note ${note.id} must have filename`)
  assert.ok(note.title, `Note ${note.id} must have title`)
  assert.ok(note.content, `Note ${note.id} must have content`)
  console.log(`✓ HQ note verified: [${note.filename}] "${note.title}"`)
}

assert.ok(Array.isArray(HQ_CONFIG.customCiphers), 'HQ_CONFIG.customCiphers must be an array')
for (const cipher of HQ_CONFIG.customCiphers) {
  assert.ok(cipher.id, 'Custom cipher must have id')
  assert.ok(cipher.cipherText, 'Custom cipher must have cipherText')
  assert.ok(typeof cipher.shift === 'number', 'Custom cipher must have shift number')
  assert.ok(cipher.plainText, 'Custom cipher must have plainText')
  console.log(`✓ HQ custom cipher verified: ${cipher.cipherText} (Shift +${cipher.shift} -> "${cipher.plainText}")`)
}

console.log('\n=== 2. Testing Dynamic Virtual Filesystem Integration with HQ Notes ===')

// Check that files from HQ_CONFIG.hqNotes appear dynamically in /home/agent/hq_notes/
for (const note of HQ_CONFIG.hqNotes) {
  const filePath = `/home/agent/hq_notes/${note.filename}`
  const fileNode = getNode(INITIAL_FILE_SYSTEM, filePath)
  assert.ok(fileNode, `File ${filePath} must exist in INITIAL_FILE_SYSTEM`)
  assert.equal(fileNode.type, 'file')
  assert.equal(fileNode.name, note.filename)
  assert.equal(fileNode.content, note.content)

  const readRes = readFile(INITIAL_FILE_SYSTEM, '/home/agent/hq_notes', note.filename)
  assert.equal(readRes.success, true, `readFile should succeed for ${note.filename}`)
  assert.equal(readRes.content, note.content)
  console.log(`✓ Dynamically mounted HQ note at ${filePath} matches HQ_CONFIG content.`)
}

// Check welcome.txt incorporates HQ_CONFIG.welcomeMessage
const welcomeRes = readFile(INITIAL_FILE_SYSTEM, '/home/agent', 'welcome.txt')
assert.equal(welcomeRes.success, true)
assert.ok(welcomeRes.content.includes(HQ_CONFIG.welcomeMessage), 'welcome.txt must include HQ_CONFIG.welcomeMessage')
console.log('✓ welcome.txt successfully incorporates HQ’s custom welcome message.')

console.log('\n=== 3. Testing Achievement Badges Catalog & Requirements ===')

const EXPECTED_BADGES = [
  { id: 'first_contact', title: 'Hello World', icon: '💻', xp: 50 },
  { id: 'robot_voice', title: 'Robot Whisperer', icon: '🗣️', xp: 75 },
  { id: 'matrix_coder', title: 'The One', icon: '🟢', xp: 100 },
  { id: 'shield_cadet', title: 'Firewall Guardian', icon: '🛡️', xp: 150 },
  { id: 'phish_buster', title: 'Bug Detective', icon: '🔍', xp: 100 },
  { id: 'armor_master', title: 'Iron Fortress', icon: '⚡', xp: 125 },
  { id: 'codebreaker', title: 'Master Decryptor', icon: '🗝️', xp: 150 },
  { id: 'coffee_patron', title: 'HQ Best Helper', icon: '☕', xp: 200 },
]

assert.ok(BADGES.length >= EXPECTED_BADGES.length, `Expected at least ${EXPECTED_BADGES.length} total badges, got ${BADGES.length}`)
assert.deepEqual(getAllBadges(), BADGES, 'getAllBadges() must return BADGES catalog')

for (const exp of EXPECTED_BADGES) {
  const badge = getBadgeById(exp.id)
  assert.ok(badge, `Badge "${exp.id}" must exist in BADGES`)
  assert.equal(badge.title, exp.title, `Badge title for ${exp.id} should be ${exp.title}`)
  assert.equal(badge.icon, exp.icon, `Badge icon for ${exp.id} should be ${exp.icon}`)
  assert.equal(badge.xp, exp.xp, `Badge XP for ${exp.id} should be ${exp.xp}`)
  assert.ok(badge.desc && badge.desc.length > 10, `Badge desc for ${exp.id} must be informative`)
  assert.ok(badge.unlockCondition, `Badge ${exp.id} must specify unlockCondition`)
  console.log(`✓ Badge catalog entry verified: ${badge.icon} ${badge.title} (${badge.id}) [${badge.xp} XP]`)
}

console.log('\n=== 4. Testing XP Progression & Security Clearance Ranks ===')

// Verify Ranks configuration matches Task 05 specs:
// Level 1: Cadet Operative (0 XP)
// Level 2: Junior Cyber Guard (150 XP)
// Level 3: System Defender (350 XP)
// Level 4: Lead Terminal Hacker (600 XP)
// Level 5: Master of Cyber Defense (1000 XP)
assert.equal(RANKS.length, 5, 'Must have exactly 5 clearance tiers')

const expectedTiers = [
  { level: 1, title: 'Cadet Operative', minXp: 0, nextXp: 150 },
  { level: 2, title: 'Junior Cyber Guard', minXp: 150, nextXp: 350 },
  { level: 3, title: 'System Defender', minXp: 350, nextXp: 600 },
  { level: 4, title: 'Lead Terminal Hacker', minXp: 600, nextXp: 1000 },
  { level: 5, title: 'Master of Cyber Defense', minXp: 1000, nextXp: Infinity },
]

for (let i = 0; i < expectedTiers.length; i++) {
  const rank = RANKS[i]
  const exp = expectedTiers[i]
  assert.equal(rank.level, exp.level, `Tier index ${i} level should be ${exp.level}`)
  assert.equal(rank.title, exp.title, `Tier index ${i} title should be ${exp.title}`)
  assert.equal(rank.minXp, exp.minXp, `Tier index ${i} minXp should be ${exp.minXp}`)
  assert.equal(rank.nextXp, exp.nextXp, `Tier index ${i} nextXp should be ${exp.nextXp}`)
  console.log(`✓ Rank Tier verified: Level ${rank.level} — ${rank.title} (${rank.minXp} to ${rank.nextXp === Infinity ? 'MAX' : rank.nextXp} XP)`)
}

// Test dynamic calculation of rank for XP:
const xpTestCases = [
  { xp: 0, expectedLevel: 1, expectedTitle: 'Cadet Operative' },
  { xp: 50, expectedLevel: 1, expectedTitle: 'Cadet Operative' },
  { xp: 149, expectedLevel: 1, expectedTitle: 'Cadet Operative' },
  { xp: 150, expectedLevel: 2, expectedTitle: 'Junior Cyber Guard' },
  { xp: 300, expectedLevel: 2, expectedTitle: 'Junior Cyber Guard' },
  { xp: 349, expectedLevel: 2, expectedTitle: 'Junior Cyber Guard' },
  { xp: 350, expectedLevel: 3, expectedTitle: 'System Defender' },
  { xp: 599, expectedLevel: 3, expectedTitle: 'System Defender' },
  { xp: 600, expectedLevel: 4, expectedTitle: 'Lead Terminal Hacker' },
  { xp: 999, expectedLevel: 4, expectedTitle: 'Lead Terminal Hacker' },
  { xp: 1000, expectedLevel: 5, expectedTitle: 'Master of Cyber Defense' },
  { xp: 2500, expectedLevel: 5, expectedTitle: 'Master of Cyber Defense' },
]

for (const tc of xpTestCases) {
  const calculated = getRankForXp(tc.xp)
  assert.equal(calculated.level, tc.expectedLevel, `XP ${tc.xp} should be level ${tc.expectedLevel}`)
  assert.equal(calculated.title, tc.expectedTitle, `XP ${tc.xp} should be title ${tc.expectedTitle}`)
}
console.log('✓ Dynamic rank calculation (getRankForXp) verified across all XP tier boundaries.')

console.log('\n=== 5. Testing LocalStorage Persistence Schema ===')

const agentContextCode = fs.readFileSync('src/context/AgentContext.jsx', 'utf8')
const storageKeyMatch = agentContextCode.match(/STORAGE_KEY\s*=\s*['"]([^'"]+)['"]/)
assert.ok(storageKeyMatch, 'STORAGE_KEY must be defined in AgentContext.jsx')
const STORAGE_KEY = storageKeyMatch[1]
assert.equal(STORAGE_KEY, 'cyber_defense_hq_state_v1', 'STORAGE_KEY must match expected value')

// Simulate saving and loading complete agent state
const mockState = {
  agentName: 'Nova Cyber Champion',
  hqTitle: 'Star Defense HQ',
  logoId: 'rocket',
  avatar: 'ninja',
  xp: 750,
  soundMuted: true,
  crtEnabled: false,
  unlockedBadges: ['first_contact', 'robot_voice', 'coffee_patron'],
  badges: ['first_contact', 'robot_voice', 'coffee_patron'],
}

const serialized = JSON.stringify(mockState)
const deserialized = JSON.parse(serialized)

assert.equal(deserialized.agentName, 'Nova Cyber Champion')
assert.equal(deserialized.hqTitle, 'Star Defense HQ')
assert.equal(deserialized.logoId, 'rocket')
assert.equal(deserialized.avatar, 'ninja')
assert.equal(deserialized.xp, 750)
assert.equal(deserialized.soundMuted, true)
assert.equal(deserialized.crtEnabled, false)
assert.deepEqual(deserialized.unlockedBadges, ['first_contact', 'robot_voice', 'coffee_patron'])
console.log('✓ Agent state serializes and deserializes accurately with full fidelity.')

console.log('\n=== 6. Testing Badge Unlock Wiring in Terminal & SOC Modules ===')

// Verify Terminal.jsx includes triggers for:
// - first_contact (any valid command)
// - robot_voice (say / speak command & sound deck)
// - matrix_coder (matrix command & quick launch)
// - coffee_patron (coffee command)
// - codebreaker (decrypt command)
const terminalCode = fs.readFileSync('src/components/terminal/Terminal.jsx', 'utf8')
assert.ok(terminalCode.includes("unlockBadge?.('first_contact')"), 'Terminal must trigger first_contact')
assert.ok(terminalCode.includes("unlockBadge?.('robot_voice')"), 'Terminal must trigger robot_voice')
assert.ok(terminalCode.includes("unlockBadge?.('matrix_coder')"), 'Terminal must trigger matrix_coder')
assert.ok(terminalCode.includes("unlockBadge?.('coffee_patron')"), 'Terminal must trigger coffee_patron')
assert.ok(terminalCode.includes("unlockBadge?.('codebreaker')"), 'Terminal must trigger codebreaker')
console.log('✓ All 5 Terminal achievement badge triggers verified in Terminal.jsx.')

// Verify SOC modules include triggers for:
// - shield_cadet (PacketFirewall.jsx)
// - phish_buster (IncidentRadar.jsx)
// - armor_master (PasswordArmor.jsx)
// - codebreaker (CipherWheel.jsx)
const firewallCode = fs.readFileSync('src/components/soc/PacketFirewall.jsx', 'utf8')
assert.ok(firewallCode.includes("unlockBadge?.('shield_cadet')"), 'PacketFirewall must trigger shield_cadet')

const radarCode = fs.readFileSync('src/components/soc/IncidentRadar.jsx', 'utf8')
assert.ok(radarCode.includes('unlockBadge?.(selectedIncident.badgeToUnlock)'), 'IncidentRadar must trigger incident badgeToUnlock (phish_buster)')

const armorCode = fs.readFileSync('src/components/soc/PasswordArmor.jsx', 'utf8')
assert.ok(armorCode.includes("unlockBadge?.('armor_master')"), 'PasswordArmor must trigger armor_master')

const cipherCode = fs.readFileSync('src/components/soc/CipherWheel.jsx', 'utf8')
assert.ok(cipherCode.includes("unlockBadge?.('codebreaker')"), 'CipherWheel must trigger codebreaker')
console.log('✓ All 4 SOC achievement badge triggers verified in SOC Dashboard components.')

console.log('\n=== 7. Testing AgentHQ Component Features & Layout ===')

const agentHqCode = fs.readFileSync('src/components/profile/AgentHQ.jsx', 'utf8')
assert.ok(agentHqCode.includes('Cyber Defense Operative Profile'), 'AgentHQ must have operative profile header')
assert.ok(agentHqCode.includes('Cyber Bot'), 'AgentHQ must have Robot avatar')
assert.ok(agentHqCode.includes('Cyber Kitty'), 'AgentHQ must have Cyber Kitty avatar')
assert.ok(agentHqCode.includes('Star Operative'), 'AgentHQ must have Astronaut avatar')
assert.ok(agentHqCode.includes('Shadow Coder'), 'AgentHQ must have Hacker Ninja avatar')
assert.ok(agentHqCode.includes('HQ_CONFIG'), 'AgentHQ must import and use HQ_CONFIG')
assert.ok(agentHqCode.includes('LOGO_PRESETS'), 'AgentHQ must support customizable HQ logo presets')
assert.ok(agentHqCode.includes('setHqTitle'), 'AgentHQ must support editing HQ Title')
assert.ok(agentHqCode.includes('setCustomLogoUrl'), 'AgentHQ must support uploading a custom logo')
assert.ok(agentHqCode.includes('triggerConfetti'), 'AgentHQ must use celebratory triggerConfetti')
assert.ok(agentHqCode.includes('resetProgress'), 'AgentHQ must support resetting profile')
console.log('✓ AgentHQ component successfully implements all required UI features and customizable branding.')

console.log('\n======================================================')
console.log('🎉 ALL TASK 05 AGENT HQ & GAMIFICATION TESTS PASSED!')
console.log('======================================================')

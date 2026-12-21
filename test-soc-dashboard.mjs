// Verification test for Task 04: Junior Cyber Defender (SOC Operations Dashboard)
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { INITIAL_INCIDENTS } from './src/constants/incidents.js'
import { CIPHER_PUZZLES, caesarDecrypt, caesarEncrypt, ALPHABET } from './src/utils/ciphers.js'
import { BADGES, getBadgeById } from './src/constants/badges.js'

console.log('=== 1. Testing Incident Radar & Phishing Detector Specifications ===')

// Acceptance criteria: Incident Radar allows inspecting at least 4 security incidents with educational explanations
assert.ok(INITIAL_INCIDENTS.length >= 4, 'Must have at least 4 security incidents in queue')
console.log(`✓ Verified ${INITIAL_INCIDENTS.length} incidents in radar queue (minimum 4 required).`)

// Verify Card 1: Bank of Candy phishing
const candyPhish = INITIAL_INCIDENTS.find((i) => i.id === 'inc-1')
assert.ok(candyPhish, 'Card 1: Phishing Email: Bank of Candy must exist')
assert.equal(candyPhish.sender, 'security@bank-of-candyyy-free.xyz')
assert.ok(candyPhish.subject.includes('10,000 Star Coins'))
assert.equal(candyPhish.badgeToUnlock, 'phish_buster')
const correctCandyOpt = candyPhish.options.find((o) => o.isCorrect)
assert.equal(correctCandyOpt.id, 'quarantine')
assert.ok(candyPhish.correctExplanation.length > 20)
assert.ok(candyPhish.hintExplanation.includes('candyyy') || candyPhish.hintExplanation.includes('Star Coins'))
console.log('✓ Card 1: Phishing Email: Bank of Candy verified.')

// Verify Card 2: Suspicious Port Scan
const portScan = INITIAL_INCIDENTS.find((i) => i.id === 'inc-2')
assert.ok(portScan, 'Card 2: Suspicious Port Scan must exist')
assert.equal(portScan.threatLevel, 'Critical')
assert.ok(portScan.sender.includes('198.51.100.42'))
const correctPortOpt = portScan.options.find((o) => o.isCorrect)
assert.equal(correctPortOpt.id, 'block')
assert.ok(portScan.correctExplanation.includes('Port scanning'))
console.log('✓ Card 2: Suspicious Port Scan verified.')

// Verify Card 3: Legitimate Homework File
const homeworkFile = INITIAL_INCIDENTS.find((i) => i.id === 'inc-3')
assert.ok(homeworkFile, 'Card 3: Legitimate Homework File must exist')
assert.equal(homeworkFile.threatLevel, 'Low')
assert.ok(homeworkFile.sender.includes('school.edu'))
assert.ok(homeworkFile.subject.includes('science_solar_system.pdf'))
const correctHwOpt = homeworkFile.options.find((o) => o.isCorrect)
assert.equal(correctHwOpt.id, 'allow')
assert.ok(homeworkFile.hintExplanation.includes('.edu'))
console.log('✓ Card 3: Legitimate Homework File verified.')

// Verify Card 4: Fake Game Mod
const gameMod = INITIAL_INCIDENTS.find((i) => i.id === 'inc-4')
assert.ok(gameMod, 'Card 4: Fake Game Mod must exist')
assert.equal(gameMod.threatLevel, 'Critical')
const correctModOpt = gameMod.options.find((o) => o.isCorrect)
assert.equal(correctModOpt.id, 'quarantine')
assert.ok(gameMod.hintExplanation.includes('antivirus'))
console.log('✓ Card 4: Fake Game Mod verified.')

// Verify all incidents have polar coordinates for radar dish visualization
for (const inc of INITIAL_INCIDENTS) {
  assert.ok(typeof inc.radarCoords?.angle === 'number', `${inc.id} must have radar angle`)
  assert.ok(typeof inc.radarCoords?.radius === 'number', `${inc.id} must have radar radius`)
  assert.ok(inc.indicators?.length >= 3, `${inc.id} must have forensic telemetry indicators`)
  assert.ok(inc.correctExplanation, `${inc.id} must have correct explanation`)
  assert.ok(inc.hintExplanation, `${inc.id} must have hint explanation`)
}
console.log('✓ All incidents have complete radar telemetry, indicators, and explanations.')

console.log('\n=== 2. Testing Caesar Cipher Algorithms & HQ Puzzles ===')

assert.equal(ALPHABET.length, 26, 'Alphabet must contain 26 letters')

// Puzzle 1: KHOOR DJHQW (Shift +3 -> HELLO AGENT)
assert.equal(caesarDecrypt('KHOOR DJHQW', 3), 'HELLO AGENT')
assert.equal(caesarEncrypt('HELLO AGENT', 3), 'KHOOR DJHQW')
console.log('✓ Puzzle 1: KHOOR DJHQW -> HELLO AGENT (Shift +3) verified.')

// Puzzle 2: HTIJ NX KZS (Shift +5 -> CODE IS FUN)
assert.equal(caesarDecrypt('HTIJ NX KZS', 5), 'CODE IS FUN')
assert.equal(caesarEncrypt('CODE IS FUN', 5), 'HTIJ NX KZS')
console.log('✓ Puzzle 2: HTIJ NX KZS -> CODE IS FUN (Shift +5) verified.')

// Puzzle 3: CFTU IFMQFS (Shift +1 -> BEST HELPER)
assert.equal(caesarDecrypt('CFTU IFMQFS', 1), 'BEST HELPER')
assert.equal(caesarEncrypt('BEST HELPER', 1), 'CFTU IFMQFS')
console.log('✓ Puzzle 3: CFTU IFMQFS -> BEST HELPER (Shift +1) verified.')

// Puzzle 4: FGNL FNSR (Shift +13 -> STAY SAFE)
assert.equal(caesarDecrypt('FGNL FNSR', 13), 'STAY SAFE')
assert.equal(caesarEncrypt('STAY SAFE', 13), 'FGNL FNSR')
console.log('✓ Puzzle 4: FGNL FNSR -> STAY SAFE (Shift +13) verified.')

// Puzzle 5: ZLJYLA HNLUA (Shift +7 -> SECRET AGENT)
assert.equal(caesarDecrypt('ZLJYLA HNLUA', 7), 'SECRET AGENT')
assert.equal(caesarEncrypt('SECRET AGENT', 7), 'ZLJYLA HNLUA')
console.log('✓ Puzzle 5: ZLJYLA HNLUA -> SECRET AGENT (Shift +7) verified.')

// Test edge cases: ROT-13 and wrap around
assert.equal(caesarDecrypt('NOP', 13), 'ABC')
assert.equal(caesarEncrypt('XYZ', 3), 'ABC')
assert.equal(caesarDecrypt('ABC', 3), 'XYZ')
console.log('✓ Edge cases & alphabet wrap-around verified.')

// Verify all catalog puzzles match their expected plaintext
for (const puz of CIPHER_PUZZLES) {
  const decrypted = caesarDecrypt(puz.cipherText, puz.correctShift)
  assert.equal(decrypted, puz.expectedPlain, `Puzzle ${puz.id} should decode to ${puz.expectedPlain}`)
}
console.log('✓ All catalog puzzles verified against expected plaintext.')

// Acceptance verification: Puzzles must have different shifts - not all 3
const puzzleShifts = CIPHER_PUZZLES.map((p) => p.correctShift)
const uniqueShifts = new Set(puzzleShifts)
assert.ok(uniqueShifts.size >= 4, `Must have at least 4 unique shifts across puzzles, got ${uniqueShifts.size}`)
assert.ok(puzzleShifts.some((s) => s !== 3), 'Puzzles must have different shifts - not all 3')
console.log(`✓ Verified unique shift variety across puzzles: [${[...uniqueShifts].join(', ')}] (not all 3).`)

console.log('\n=== 3. Testing Achievement Badges Integration ===')

assert.ok(BADGES.length >= 8, `Badge catalog should have at least 8 total badges, got ${BADGES.length}`)
console.log(`✓ Total badges catalog verified (${BADGES.length} badges).`)

const requiredBadges = [
  'phish_buster',  // Incident Radar
  'shield_cadet',  // Packet Firewall
  'armor_master',  // Password Armor Lab
  'codebreaker',   // Cipher Decoder
]

for (const badgeId of requiredBadges) {
  const badge = getBadgeById(badgeId)
  assert.ok(badge, `Badge ${badgeId} must exist in catalog`)
  assert.ok(badge.xp > 0, `Badge ${badgeId} must award XP`)
  assert.ok(badge.title, `Badge ${badgeId} must have a title`)
  assert.ok(badge.desc, `Badge ${badgeId} must have a description`)
  console.log(`✓ Badge verified: ${badge.title} (${badge.id}, +${badge.xp} XP)`)
}

console.log('\n=== 4. Verifying Component Files & Exports ===')

const expectedFiles = [
  'src/components/soc/SOCDashboard.jsx',
  'src/components/soc/IncidentRadar.jsx',
  'src/components/soc/PacketFirewall.jsx',
  'src/components/soc/PasswordArmor.jsx',
  'src/components/soc/CipherWheel.jsx',
  'src/constants/incidents.js',
  'src/utils/ciphers.js',
  'src/constants/badges.js',
]

for (const filePath of expectedFiles) {
  assert.ok(fs.existsSync(filePath), `File must exist: ${filePath}`)
  const content = fs.readFileSync(filePath, 'utf8')
  assert.ok(content.length > 0, `File must not be empty: ${filePath}`)
  console.log(`✓ File verified: ${filePath} (${content.length} bytes)`)
}

console.log('\n======================================================')
console.log('🎉 ALL TASK 04 JUNIOR CYBER DEFENDER SOC TESTS PASSED!')
console.log('======================================================')

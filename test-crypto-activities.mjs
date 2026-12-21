import assert from 'node:assert/strict'
import fs from 'node:fs'
import {
  MORSE_MAP,
  MORSE_PUZZLES,
  textToMorse,
  morseToText,
  BIT_VALUES,
  byteToBits,
  bitsToByte,
  byteToHex,
  textToBinary,
  binaryToText,
  textToHex,
  hexToText,
  BINARY_PUZZLES,
  SYMBOL_ALPHABET,
  encodeToSymbols,
  CRYPTOGRAM_PUZZLES,
  atbashTransform,
  a1z26Encode,
  a1z26Decode,
  base64Encode,
  base64Decode,
  reverseText,
  computeCyberHash,
  VAULT_DECODERS,
  VAULT_CHALLENGES,
  TAMPER_CHALLENGES,
} from './src/utils/encodings.js'
import { BADGES, getBadgeById } from './src/constants/badges.js'
import { KNOWN_COMMANDS } from './src/constants/terminalThemes.js'
import { INITIAL_FILE_SYSTEM, getNode } from './src/utils/fileSystem.js'

console.log('=== 1. Testing Morse Code Telegraph ===')
assert.equal(textToMorse('SOS'), '... --- ...')
assert.equal(morseToText('... --- ...'), 'SOS')
assert.equal(textToMorse('HELLO NOVA'), '.... . .-.. .-.. --- / -. --- ...- .-')
assert.equal(morseToText('.... . .-.. .-.. --- / -. --- ...- .-'), 'HELLO NOVA')
assert.ok(MORSE_PUZZLES.length >= 6, 'Expected at least 6 Morse puzzles')
for (const p of MORSE_PUZZLES) {
  assert.equal(morseToText(p.morse), p.answer, `Morse puzzle ${p.id} must round-trip`)
  assert.equal(p.tokens.length, p.answer.length)
  for (const tok of p.tokens) {
    assert.equal(MORSE_MAP[tok.letter], tok.code)
  }
}
console.log(`✓ Verified ${MORSE_PUZZLES.length} Morse puzzles (including HQ custom Morse) and round-trip codec.`)

console.log('\n=== 2. Testing Binary & Hex Bit Lab ===')
assert.deepEqual(BIT_VALUES, [128, 64, 32, 16, 8, 4, 2, 1])
assert.deepEqual(byteToBits(65), [0, 1, 0, 0, 0, 0, 0, 1])
assert.equal(bitsToByte([0, 1, 0, 0, 0, 0, 0, 1]), 65)
assert.equal(byteToHex(65), '41')
assert.equal(textToBinary('HI'), '01001000 01001001')
assert.equal(binaryToText('01001000 01001001'), 'HI')
assert.equal(textToHex('NOVA'), '4E 4F 56 41')
assert.equal(hexToText('4E 4F 56 41'), 'NOVA')
assert.ok(BINARY_PUZZLES.length >= 7)
for (const p of BINARY_PUZZLES) {
  if (p.type === 'number') {
    assert.equal(bitsToByte(byteToBits(p.targetNumber)), p.targetNumber)
  } else if (p.type === 'ascii') {
    assert.equal(String.fromCharCode(p.targetNumber), p.targetChar)
  } else if (p.type === 'decode_hex') {
    assert.equal(hexToText(p.encoded), p.expectedAnswer)
  } else if (p.type === 'decode_binary') {
    assert.equal(binaryToText(p.encoded), p.expectedAnswer)
  }
}
console.log(`✓ Verified ${BINARY_PUZZLES.length} Binary & Hex missions and bit conversions.`)

console.log('\n=== 3. Testing Symbol Codebreaker Cryptograms ===')
assert.equal(Object.keys(SYMBOL_ALPHABET).length, 26)
assert.ok(encodeToSymbols('NOVA').includes(SYMBOL_ALPHABET.N))
assert.ok(CRYPTOGRAM_PUZZLES.length >= 5)
for (const p of CRYPTOGRAM_PUZZLES) {
  const uniqueLetters = new Set(p.plainText.replace(/\s+/g, '').split(''))
  const usedSymbols = new Set()
  for (const letter of uniqueLetters) {
    const sym = p.symbolMap[letter]
    assert.ok(sym, `Cryptogram ${p.id} missing symbol for letter ${letter}`)
    assert.equal(usedSymbols.has(sym), false, `Duplicate symbol ${sym} in ${p.id}`)
    usedSymbols.add(sym)
  }
  assert.ok(p.starterClues.length >= 1, `Cryptogram ${p.id} must have starter clues`)
}
console.log(`✓ Verified ${CRYPTOGRAM_PUZZLES.length} Symbol Cryptograms with unique 1-to-1 symbol mappings.`)

console.log('\n=== 4. Testing Encoding & Hash Vault ===')
assert.equal(atbashTransform('CYBER'), 'XBYVI')
assert.equal(atbashTransform('XBYVI'), 'CYBER')
assert.equal(a1z26Encode('NOVA'), '14-15-22-1')
assert.equal(a1z26Decode('14-15-22-1'), 'NOVA')
assert.equal(a1z26Decode('3-15-4-5 / 14-9-14-10-1'), 'CODE NINJA')
assert.equal(base64Encode('HELLO NOVA'), 'SEVMTE8gTk9WQQ==')
assert.equal(base64Decode('SEVMTE8gTk9WQQ=='), 'HELLO NOVA')
assert.equal(reverseText('AGENT NOVA'), 'AVON TNEGA')

// Verify hash determinism and avalanche effect
const h1 = computeCyberHash('AGENT NOVA')
const h2 = computeCyberHash('AGENT NOVA')
const h3 = computeCyberHash('AGENT NOVB')
assert.equal(h1, h2, 'Hash must be deterministic')
assert.notEqual(h1, h3, '1-character change must produce a different hash')
assert.match(h1, /^[0-9A-F]{4}-[0-9A-F]{4}$/)

for (const vc of VAULT_CHALLENGES) {
  const tool = VAULT_DECODERS.find((d) => d.id === vc.correctTool)
  assert.ok(tool, `Unknown decoder ${vc.correctTool}`)
  assert.equal(tool.decode(vc.encoded), vc.expectedPlain, `Vault ${vc.id} mismatch`)
}

for (const tc of TAMPER_CHALLENGES) {
  assert.notEqual(tc.copyA.hash, tc.copyB.hash, `Tamper case ${tc.id} must have distinct hashes`)
  const safeCopy = tc.copyA.isTampered ? tc.copyB : tc.copyA
  const badCopy = tc.copyA.isTampered ? tc.copyA : tc.copyB
  assert.equal(safeCopy.hash, tc.trustedHash, `Safe copy in ${tc.id} must match trusted hash`)
  assert.notEqual(badCopy.hash, tc.trustedHash, `Tampered copy in ${tc.id} must NOT match trusted hash`)
}
console.log(
  `✓ Verified ${VAULT_CHALLENGES.length} Vault Decoder challenges, ${TAMPER_CHALLENGES.length} Hash Tamper cases, and Avalanche hash.`
)

console.log('\n=== 5. Testing New Badges, Components & Terminal Commands ===')
for (const badgeId of ['morse_operator', 'binary_wizard', 'symbol_sleuth', 'vault_inspector']) {
  const b = getBadgeById(badgeId)
  assert.ok(b, `Missing new badge ${badgeId}`)
  assert.ok(b.xp >= 100)
}
assert.ok(BADGES.length >= 12, `Expected at least 12 total badges, got ${BADGES.length}`)

for (const cmd of ['morse', 'binary', 'base64', 'atbash', 'hash']) {
  assert.ok(KNOWN_COMMANDS.includes(cmd), `KNOWN_COMMANDS missing ${cmd}`)
}
assert.ok(getNode(INITIAL_FILE_SYSTEM, '/home/agent/tools/crypto_lab.info'), 'crypto_lab.info must exist')

for (const comp of [
  'src/components/soc/MorseTelegraph.jsx',
  'src/components/soc/BinaryBitLab.jsx',
  'src/components/soc/SymbolCodebreaker.jsx',
  'src/components/soc/EncodingVault.jsx',
]) {
  assert.ok(fs.existsSync(comp), `Missing component ${comp}`)
}
console.log('✓ All 4 new station components, 4 new badges, and 5 new Terminal commands verified!')

console.log('\n======================================================')
console.log('🎉 ALL NEW CRYPTO, ENCODING & DECODING TESTS PASSED!')
console.log('======================================================')

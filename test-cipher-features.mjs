import assert from 'node:assert/strict'
import { CIPHER_PUZZLES, caesarDecrypt, caesarEncrypt } from './src/utils/ciphers.js'

console.log('=== 1. Testing Cipher Rotator Distinct Shifts (Not All 3) ===')

const shifts = CIPHER_PUZZLES.map((p) => p.correctShift)
const uniqueShifts = new Set(shifts)

console.log('Puzzle shifts:', shifts)
console.log('Unique shifts:', [...uniqueShifts])

assert.ok(uniqueShifts.size >= 4, `Expected at least 4 unique shifts, found ${uniqueShifts.size}`)
assert.ok(shifts.some((s) => s !== 3), 'Puzzles must not all have shift 3')

// Verify that shifting at 3 does NOT decode puzzles 2, 3, 4, 5
const puz1 = CIPHER_PUZZLES.find((p) => p.id === 'puz-1')
const puz2 = CIPHER_PUZZLES.find((p) => p.id === 'puz-2')
const puz3 = CIPHER_PUZZLES.find((p) => p.id === 'puz-3')
const puz4 = CIPHER_PUZZLES.find((p) => p.id === 'puz-4')
const puz5 = CIPHER_PUZZLES.find((p) => p.id === 'puz-5')

assert.equal(caesarDecrypt(puz1.cipherText, 3), puz1.expectedPlain)
assert.notEqual(caesarDecrypt(puz2.cipherText, 3), puz2.expectedPlain, 'Puzzle 2 must not decode at shift 3')
assert.notEqual(caesarDecrypt(puz3.cipherText, 3), puz3.expectedPlain, 'Puzzle 3 must not decode at shift 3')
assert.notEqual(caesarDecrypt(puz4.cipherText, 3), puz4.expectedPlain, 'Puzzle 4 must not decode at shift 3')
assert.notEqual(caesarDecrypt(puz5.cipherText, 3), puz5.expectedPlain, 'Puzzle 5 must not decode at shift 3')

// Verify each puzzle decodes correctly at its own specific shift
assert.equal(caesarDecrypt(puz1.cipherText, puz1.correctShift), puz1.expectedPlain)
assert.equal(caesarDecrypt(puz2.cipherText, puz2.correctShift), puz2.expectedPlain)
assert.equal(caesarDecrypt(puz3.cipherText, puz3.correctShift), puz3.expectedPlain)
assert.equal(caesarDecrypt(puz4.cipherText, puz4.correctShift), puz4.expectedPlain)
assert.equal(caesarDecrypt(puz5.cipherText, puz5.correctShift), puz5.expectedPlain)

console.log('✓ Verified each puzzle requires its own unique shift!')

console.log('\n=== 2. Testing Sandbox Dual Workbench & Word Copying Simulation ===')

const secretMessage = 'AGENT NOVA ROCKS'
const testShift = 7

// Encryption
const encrypted = caesarEncrypt(secretMessage, testShift)
assert.equal(encrypted, 'HNLUA UVCH YVJRZ')
console.log(`✓ Encryption at Shift +${testShift}: "${secretMessage}" -> "${encrypted}"`)

// Word extraction simulation
const words = encrypted.trim().split(/\s+/).filter(Boolean)
assert.deepEqual(words, ['HNLUA', 'UVCH', 'YVJRZ'])
console.log(`✓ Word extraction produced ${words.length} encrypted words:`, words)

// Copying individual word back to message field
let messageField = words[0] // "HNLUA"
assert.equal(messageField, 'HNLUA')
// Re-encrypting single word at same shift
const reEncryptedWord = caesarEncrypt(messageField, testShift)
assert.equal(reEncryptedWord, 'OUSBH')
console.log(`✓ Word copy to message field verified: "${messageField}" -> "${reEncryptedWord}"`)

// Decryption Workbench simulation
let decryptionInput = encrypted // Transfer entire encrypted text
let decrypted = caesarDecrypt(decryptionInput, testShift)
assert.equal(decrypted, secretMessage, 'Decryption at matching shift must yield original plaintext')

// Scrambled when shift does not match
let wrongShiftDecrypted = caesarDecrypt(decryptionInput, testShift + 1)
assert.notEqual(wrongShiftDecrypted, secretMessage, 'Decryption at mismatched shift must not match')
console.log(`✓ Decryption at Shift +${testShift} matched original! Mismatched shift yielded "${wrongShiftDecrypted}"`)

// Decryption of single copied word
let decWordInput = words[2] // "YVJRZ"
let decSingleWord = caesarDecrypt(decWordInput, testShift)
assert.equal(decSingleWord, 'ROCKS')
console.log(`✓ Decryption of single transferred word "${decWordInput}" -> "${decSingleWord}"`)

console.log('\n==================================================')
console.log('🎉 ALL CIPHER ROTATOR & SANDBOX TESTS PASSED!')
console.log('==================================================')

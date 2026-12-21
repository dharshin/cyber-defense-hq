import { HQ_CONFIG } from '../config/hqConfig.js'

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

export const BASE_CIPHER_PUZZLES = [
  {
    id: 'puz-1',
    title: 'Secret Morning Greeting',
    sender: 'HQ Command',
    cipherText: 'KHOOR DJHQW',
    correctShift: 3,
    expectedPlain: 'HELLO AGENT',
    hint: 'Mission Control’s favorite way to greet a junior cyber defender! Shift the wheel by +3.',
  },
  {
    id: 'puz-2',
    title: 'Favorite Hacker Motto',
    sender: 'HQ Command',
    cipherText: 'HTIJ NX KZS',
    correctShift: 5,
    expectedPlain: 'CODE IS FUN',
    hint: 'What cyber builders always say when creating new programs and games! Spin to Shift +5!',
  },
  {
    id: 'puz-3',
    title: 'HQ Security Commendation',
    sender: 'Headquarters',
    cipherText: 'CFTU IFMQFS',
    correctShift: 1,
    expectedPlain: 'BEST HELPER',
    hint: 'Your official title in the engineering defense lab! Try a gentle Shift of +1.',
  },
  {
    id: 'puz-4',
    title: 'Top Secret Team Message',
    sender: 'HQ Command',
    cipherText: 'FGNL FNSR',
    correctShift: 13,
    expectedPlain: 'STAY SAFE',
    hint: 'Two golden rules of cybersecurity! Tap the famous ROT-13 preset (Shift +13)!',
  },
  {
    id: 'puz-5',
    title: 'Encrypted Undercover Badge',
    sender: 'Headquarters',
    cipherText: 'ZLJYLA HNLUA',
    correctShift: 7,
    expectedPlain: 'SECRET AGENT',
    hint: 'Your highest clearance operational status! Spin the rotor to Shift +7!',
  },
]

function getCombinedPuzzles() {
  const puzzles = [...BASE_CIPHER_PUZZLES]
  if (Array.isArray(HQ_CONFIG?.customCiphers)) {
    for (const c of HQ_CONFIG.customCiphers) {
      if (!puzzles.some((p) => p.id === c.id || p.cipherText === c.cipherText)) {
        puzzles.push({
          id: c.id,
          title: c.title || 'HQ Secret Message',
          sender: 'HQ Command',
          cipherText: c.cipherText,
          correctShift: c.shift,
          expectedPlain: c.plainText,
          hint: c.hint,
        })
      }
    }
  }
  return puzzles
}

export const CIPHER_PUZZLES = getCombinedPuzzles()

function normalizeShift(shift) {
  const n = Math.trunc(Number(shift) || 0)
  return ((n % 26) + 26) % 26
}

/**
 * Decodes Caesar cipher text using the provided shift value (1-25).
 * In decryption, letter = (letter - shift) mod 26.
 */
export function caesarDecrypt(text, shift) {
  if (typeof text !== 'string') return ''
  const normShift = normalizeShift(shift)
  return text
    .split('')
    .map((char) => {
      const upper = char.toUpperCase()
      const idx = ALPHABET.indexOf(upper)
      if (idx === -1) return char // Keep spaces and punctuation as is
      const newIdx = (idx - normShift + 26) % 26
      return ALPHABET[newIdx]
    })
    .join('')
}

/**
 * Encrypts plaintext using Caesar cipher by shifting forward.
 */
export function caesarEncrypt(text, shift) {
  if (typeof text !== 'string') return ''
  const normShift = normalizeShift(shift)
  return text
    .split('')
    .map((char) => {
      const upper = char.toUpperCase()
      const idx = ALPHABET.indexOf(upper)
      if (idx === -1) return char
      const newIdx = (idx + normShift) % 26
      return ALPHABET[newIdx]
    })
    .join('')
}

/**
 * Cryptography, Encoding, Decoding & Digital Hash Utilities
 * for Cyber Defense HQ
 */

import { HQ_CONFIG } from '../config/hqConfig.js'

/* ============================================================================
 * 1. MORSE CODE TELEGRAPH
 * ============================================================================ */

export const MORSE_MAP = {
  A: '.-',
  B: '-...',
  C: '-.-.',
  D: '-..',
  E: '.',
  F: '..-.',
  G: '--.',
  H: '....',
  I: '..',
  J: '.---',
  K: '-.-',
  L: '.-..',
  M: '--',
  N: '-.',
  O: '---',
  P: '.--.',
  Q: '--.-',
  R: '.-.',
  S: '...',
  T: '-',
  U: '..-',
  V: '...-',
  W: '.--',
  X: '-..-',
  Y: '-.--',
  Z: '--..',
  0: '-----',
  1: '.----',
  2: '..---',
  3: '...--',
  4: '....-',
  5: '.....',
  6: '-....',
  7: '--...',
  8: '---..',
  9: '----.',
}

export const REVERSE_MORSE_MAP = Object.fromEntries(
  Object.entries(MORSE_MAP).map(([char, code]) => [code, char])
)

/**
 * Converts plain text to International Morse Code.
 * Letters are separated by a single space, words by " / ".
 */
export function textToMorse(text) {
  if (!text) return ''
  return text
    .trim()
    .toUpperCase()
    .split(/\s+/)
    .map((word) =>
      word
        .split('')
        .map((ch) => MORSE_MAP[ch])
        .filter(Boolean)
        .join(' ')
    )
    .filter(Boolean)
    .join(' / ')
}

/**
 * Decodes International Morse Code back to plain text.
 * Supports "/" or 3+ spaces as word separators.
 */
export function morseToText(morse) {
  if (!morse || typeof morse !== 'string') return ''
  const normalized = morse
    .trim()
    .replace(/·/g, '.')
    .replace(/[–—]/g, '-')

  return normalized
    .split('/')
    .map((word) =>
      word
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((token) => (Object.hasOwn(REVERSE_MORSE_MAP, token) ? REVERSE_MORSE_MAP[token] : '?'))
        .join('')
    )
    .join(' ')
}

const BASE_MORSE_PUZZLES = [
  {
    id: 'morse-1',
    title: 'Emergency Practice Beep',
    sender: 'Radio Tower Alpha',
    answer: 'SOS',
    hint: 'The most famous Morse signal in history: 3 dots, 3 dashes, 3 dots!',
    story: 'Ships and explorers have used this 3-letter Morse signal for over 100 years.',
  },
  {
    id: 'morse-2',
    title: 'Agent Callsign Ping',
    sender: 'HQ Command',
    answer: 'SPY',
    hint: 'Three letters for a secret code detective! Check S (...), P (.--.), and Y (-.--).',
    story: 'Mission Control is testing the spy radio channel with a classic callsign!',
  },
  {
    id: 'morse-3',
    title: 'Home Base Check-In',
    sender: 'Home Server',
    answer: 'WOW',
    hint: 'Starts and ends with the exact same letter (.--)!',
    story: 'An enthusiastic radio check-in from mission control.',
  },
  {
    id: 'morse-4',
    title: 'Lab Motto Signal',
    sender: 'HQ Command',
    answer: 'CODE',
    hint: '4 letters: what programmers write to build games and robots!',
    story: 'Broadcast from the engineering workbench.',
  },
  {
    id: 'morse-5',
    title: 'Server All-Clear',
    sender: 'Firewall HQ',
    answer: 'SAFE',
    hint: '4 letters: starts with 3 dots (S) and ends with 1 dot (E).',
    story: 'Good news — the Home Server shields are holding strong!',
  },
  {
    id: 'morse-6',
    title: 'Secret Agent Keyword',
    sender: 'Headquarters',
    answer: 'CYBER',
    hint: '5 letters: rhymes with "fiber" and starts with C (-.-.)!',
    story: 'Top-level encrypted radio clearance word.',
  },
]

function buildMorsePuzzles() {
  const list = BASE_MORSE_PUZZLES.map((p) => ({
    ...p,
    morse: textToMorse(p.answer),
    tokens: p.answer.split('').map((ch) => ({ letter: ch, code: MORSE_MAP[ch] })),
  }))

  if (Array.isArray(HQ_CONFIG?.customMorse)) {
    for (const cm of HQ_CONFIG.customMorse) {
      const clean = String(cm.answer || '')
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
      if (clean && !list.some((item) => item.id === cm.id)) {
        list.push({
          id: cm.id,
          title: cm.title || 'HQ Radio Signal',
          sender: cm.sender || 'HQ Command',
          answer: clean,
          morse: textToMorse(clean),
          tokens: clean.split('').map((ch) => ({ letter: ch, code: MORSE_MAP[ch] })),
          hint: cm.hint || 'Match each dot-dash group using the Morse chart below!',
          story: cm.story || 'A special custom telegraph message from Mission Control!',
        })
      }
    }
  }
  return list
}

export const MORSE_PUZZLES = buildMorsePuzzles()

/* ============================================================================
 * 2. BINARY & HEX BIT LAB
 * ============================================================================ */

export const BIT_VALUES = [128, 64, 32, 16, 8, 4, 2, 1]

export function byteToBits(num) {
  const clamped = Math.max(0, Math.min(255, Math.floor(Number(num) || 0)))
  return BIT_VALUES.map((val) => ((clamped & val) !== 0 ? 1 : 0))
}

export function bitsToByte(bits) {
  if (!Array.isArray(bits)) return 0
  return bits.reduce((sum, bit, i) => sum + (bit ? BIT_VALUES[i] || 0 : 0), 0)
}

export function byteToHex(num) {
  const clamped = Math.max(0, Math.min(255, Math.floor(Number(num) || 0)))
  return clamped.toString(16).toUpperCase().padStart(2, '0')
}

export function textToBinary(text) {
  if (!text) return ''
  return text
    .split('')
    .map((ch) => ch.charCodeAt(0).toString(2).padStart(8, '0'))
    .join(' ')
}

export function binaryToText(binStr) {
  if (!binStr) return ''
  const groups = binStr
    .trim()
    .split(/\s+/)
    .filter((g) => /^[01]{1,8}$/.test(g))
  return groups.map((g) => String.fromCharCode(parseInt(g, 2))).join('')
}

export function textToHex(text) {
  if (!text) return ''
  return text
    .split('')
    .map((ch) => byteToHex(ch.charCodeAt(0)))
    .join(' ')
}

export function hexToText(hexStr) {
  if (!hexStr) return ''
  const cleaned = hexStr.trim().replace(/0x/gi, '')
  const tokens = cleaned.includes(' ')
    ? cleaned.split(/\s+/)
    : cleaned.match(/.{1,2}/g) || []
  return tokens
    .filter((t) => /^[0-9a-fA-F]{1,2}$/.test(t))
    .map((t) => String.fromCharCode(parseInt(t, 16)))
    .join('')
}

export const BINARY_PUZZLES = [
  {
    id: 'bin-1',
    type: 'number',
    title: 'Power Up Level 5',
    badge: 'BITS → NUMBER',
    prompt: 'Flip the light switches ON to make the decimal number 5.',
    targetNumber: 5,
    hint: 'Which two switches add up to 5? Try turning ON the 4 switch and the 1 switch!',
    funFact: 'In binary, 5 is written 00000101 — only two lights are ON!',
  },
  {
    id: 'bin-2',
    type: 'number',
    title: 'Build Number 21',
    badge: 'BITS → NUMBER',
    prompt: 'Flip the switches to add up to exactly 21.',
    targetNumber: 21,
    hint: 'Start with 16! Then you need 5 more (4 + 1). So 16 + 4 + 1 = 21!',
    funFact: 'Every number from 0 to 255 can be built with just 8 binary switches (1 byte).',
  },
  {
    id: 'bin-3',
    type: 'number',
    title: 'The Secret Number 42',
    badge: 'BITS → NUMBER',
    prompt: 'Flip the switches to create the famous programmer number 42!',
    targetNumber: 42,
    hint: 'Turn ON 32, 8, and 2 — because 32 + 8 + 2 = 42!',
    funFact: 'In binary, 42 is 00101010 — a cool alternating pattern of 1s and 0s!',
  },
  {
    id: 'bin-4',
    type: 'ascii',
    title: 'Forge ASCII Letter "A"',
    badge: 'BITS → LETTER',
    prompt: 'Computers store letters as numbers! Flip switches to make capital letter "A" (ASCII 65).',
    targetNumber: 65,
    targetChar: 'A',
    hint: 'Turn ON switch 64 and switch 1 (64 + 1 = 65)! Watch the ASCII screen light up!',
    funFact: 'ASCII stands for American Standard Code for Information Interchange. Capital A is always 65 (Hex 41)!',
  },
  {
    id: 'bin-5',
    type: 'ascii',
    title: 'Forge ASCII Letter "M"',
    badge: 'BITS → LETTER',
    prompt: 'Build capital letter "M" for Mission! Hint: M is ASCII number 77.',
    targetNumber: 77,
    targetChar: 'M',
    hint: 'Start with 64, then add 8, 4, and 1 (64 + 8 + 4 + 1 = 77)!',
    funFact: '77 in Hexadecimal is 4D — that is 4×16 + 13 = 77!',
  },
  {
    id: 'bin-6',
    type: 'decode_hex',
    title: 'Crack the Hex Greeting',
    badge: 'HEX → TEXT',
    prompt: 'HQ sent a 2-letter Hexadecimal greeting! Use the ASCII chart to decode: 48 49',
    encoded: '48 49',
    expectedAnswer: 'HI',
    hint: 'Look at the ASCII Hex chart: 48 is H and 49 is I!',
    funFact: 'Cyber analysts read Hexadecimal (base-16) every day when inspecting network packets and files!',
  },
  {
    id: 'bin-7',
    type: 'decode_binary',
    title: 'Decode the Binary Callsign',
    badge: 'BINARY → TEXT',
    prompt: 'A friendly robot beamed 3 binary bytes! Decode this 3-letter cyber callsign:',
    encoded: '01000001 01000011 01000101',
    expectedAnswer: 'ACE',
    hint: '01000001 = 65 (A), 01000011 = 67 (C), 01000101 = 69 (E)!',
    funFact: 'Every text message you send travels over Wi-Fi as millions of tiny 1s and 0s just like these!',
  },
]

/* ============================================================================
 * 3. SYMBOL CODEBREAKER (DETECTIVE SUBSTITUTION CRYPTOGRAMS)
 * ============================================================================ */

export const SYMBOL_ALPHABET = {
  A: '⚡',
  B: '🛸',
  C: '💎',
  D: '🛡️',
  E: '🌟',
  F: '🔥',
  G: '🤖',
  H: '🚀',
  I: '🔮',
  J: '🧩',
  K: '🗝️',
  L: '🌙',
  M: '🦊',
  N: '🧲',
  O: '🪐',
  P: '🎯',
  Q: '👑',
  R: '🌈',
  S: '🦉',
  T: '⚙️',
  U: '☄️',
  V: '💜',
  W: '🌊',
  X: '✖️',
  Y: '🎵',
  Z: '🧬',
}

export function encodeToSymbols(text) {
  if (!text) return ''
  return text
    .toUpperCase()
    .split('')
    .map((ch) => SYMBOL_ALPHABET[ch] || ch)
    .join(' ')
}

export const CRYPTOGRAM_PUZZLES = [
  {
    id: 'cry-1',
    title: 'Warm-Up Secret Wave',
    sender: 'Cyber Bot',
    difficulty: 'Rookie',
    plainText: 'HI HERO',
    // Symbol map specific to this puzzle (each letter gets a fun unique symbol)
    symbolMap: {
      H: '🚀',
      I: '🔮',
      E: '🌟',
      R: '🌈',
      O: '🪐',
    },
    starterClues: ['H', 'E'],
    hint: 'A friendly 2-word hello to a cyber defender! Notice how 🚀 starts BOTH words.',
  },
  {
    id: 'cry-2',
    title: 'Secret Pet Callsign',
    sender: 'Headquarters',
    difficulty: 'Rookie',
    plainText: 'CYBER CAT',
    symbolMap: {
      C: '💎',
      Y: '🎵',
      B: '🛸',
      E: '🌟',
      R: '🌈',
      A: '⚡',
      T: '⚙️',
    },
    starterClues: ['C', 'E', 'A'],
    hint: 'Notice how 💎 appears at the start of BOTH words! The second word is a purring pet.',
  },
  {
    id: 'cry-3',
    title: 'HQ Coded Commendation',
    sender: 'HQ Command',
    difficulty: 'Agent',
    plainText: 'WOW NICE JOB',
    symbolMap: {
      W: '🌊',
      O: '🪐',
      N: '🧲',
      I: '🔮',
      C: '💎',
      E: '🌟',
      J: '🧩',
      B: '🛸',
    },
    starterClues: ['W', 'O', 'E', 'C'],
    hint: 'Look at the first 3-letter word: 🌊 🪐 🌊 has the exact same letter at the start and end!',
  },
  {
    id: 'cry-4',
    title: 'Defense Battle Cry',
    sender: 'SOC Command',
    difficulty: 'Agent',
    plainText: 'SHIELDS UP',
    symbolMap: {
      S: '🦉',
      H: '🚀',
      I: '🔮',
      E: '🌟',
      L: '🌙',
      D: '🛡️',
      U: '☄️',
      P: '🎯',
    },
    starterClues: ['S', 'E', 'U'],
    hint: 'What you shout before blocking a wave of Hacker Bot packets! Starts and ends the first word with S.',
  },
  {
    id: 'cry-5',
    title: 'Top Secret Clearance',
    sender: 'Headquarters',
    difficulty: 'Master',
    plainText: 'SUPER CYBER PRO',
    symbolMap: {
      S: '🦉',
      U: '☄️',
      P: '🎯',
      E: '🌟',
      R: '🌈',
      C: '💎',
      Y: '🎵',
      B: '🛸',
      O: '🪐',
    },
    starterClues: ['E', 'R', 'P', 'S'],
    hint: 'Three words describing a master defender! Look for repeated letters R, E, and P.',
  },
]

/* ============================================================================
 * 4. ENCODING & HASH VAULT (ATBASH, A1Z26, BASE64, REVERSE & DIGITAL HASH)
 * ============================================================================ */

/**
 * Atbash Mirror Cipher: A<->Z, B<->Y, C<->X ...
 */
export function atbashTransform(text) {
  if (!text) return ''
  return text.replace(/[a-zA-Z]/g, (ch) => {
    const isUpper = ch >= 'A' && ch <= 'Z'
    const base = isUpper ? 65 : 97
    return String.fromCharCode(base + (25 - (ch.charCodeAt(0) - base)))
  })
}

/**
 * A1Z26 Number Code: A=1, B=2 ... Z=26. Words separated by " / ", letters by "-".
 */
export function a1z26Encode(text) {
  if (!text) return ''
  return text
    .trim()
    .toUpperCase()
    .split(/\s+/)
    .map((word) =>
      word
        .split('')
        .map((ch) => {
          const code = ch.charCodeAt(0)
          if (code >= 65 && code <= 90) return String(code - 64)
          return null
        })
        .filter(Boolean)
        .join('-')
    )
    .filter(Boolean)
    .join(' / ')
}

export function a1z26Decode(code) {
  if (!code || typeof code !== 'string') return ''
  return code
    .trim()
    .split('/')
    .map((word) =>
      word
        .trim()
        .split(/[\s,-]+/)
        .filter(Boolean)
        .map((numStr) => {
          const n = parseInt(numStr, 10)
          if (n >= 1 && n <= 26) return String.fromCharCode(64 + n)
          return '?'
        })
        .join('')
    )
    .join(' ')
}

/**
 * Safe UTF-8 Base64 encoding and decoding (works in both Browser and Node.js).
 */
export function base64Encode(text) {
  if (!text) return ''
  try {
    if (typeof Buffer !== 'undefined') {
      return Buffer.from(text, 'utf8').toString('base64')
    }
    const bytes = new TextEncoder().encode(text)
    let binary = ''
    for (const b of bytes) binary += String.fromCharCode(b)
    return btoa(binary)
  } catch {
    return ''
  }
}

export function base64Decode(encoded) {
  if (!encoded) return ''
  const cleaned = encoded.trim()
  try {
    if (typeof Buffer !== 'undefined') {
      if (!/^[A-Za-z0-9+/]*={0,2}$/.test(cleaned) || cleaned.length % 4 === 1) {
        return ''
      }
      return Buffer.from(cleaned, 'base64').toString('utf8')
    }
    const binary = atob(cleaned)
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0))
    return new TextDecoder().decode(bytes)
  } catch {
    return ''
  }
}

export function reverseText(text) {
  if (!text) return ''
  return text.split('').reverse().join('')
}

/**
 * Deterministic 32-bit Cyber Fingerprint Hash with strong avalanche mixing.
 * Formatted as XXXX-XXXX so even a 1-character edit visibly transforms the fingerprint!
 *
 * @remarks Non-cryptographic educational hash for visualizing avalanche/tampering concepts.
 * Do NOT use for authentication, password storage, or real cryptographic integrity checks.
 */
export function computeCyberHash(text) {
  const input = String(text ?? '')
  let h1 = 0x811c9dc5
  let h2 = 0x9e3779b1

  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i)
    h1 ^= c
    h1 = Math.imul(h1, 0x01000193)
    h2 ^= c + i * 31
    h2 = Math.imul(h2, 0x85ebca6b)
  }

  // Final avalanche mix (Murmur3-style fmix32)
  let h = (h1 ^ (h2 >>> 1)) >>> 0
  h ^= h >>> 16
  h = Math.imul(h, 0x85ebca6b) >>> 0
  h ^= h >>> 13
  h = Math.imul(h, 0xc2b2ae35) >>> 0
  h ^= h >>> 16

  const hex = (h >>> 0).toString(16).toUpperCase().padStart(8, '0')
  return `${hex.slice(0, 4)}-${hex.slice(4, 8)}`
}

export const VAULT_DECODERS = [
  {
    id: 'a1z26',
    label: 'A1Z26 Numbers',
    shortDesc: 'A=1, B=2 ... Z=26',
    decode: a1z26Decode,
  },
  {
    id: 'atbash',
    label: 'Atbash Mirror',
    shortDesc: 'A↔Z, B↔Y, C↔X',
    decode: atbashTransform,
  },
  {
    id: 'base64',
    label: 'Base64',
    shortDesc: 'Web data encoding (often ends with =)',
    decode: base64Decode,
  },
  {
    id: 'reverse',
    label: 'Reverse Mirror',
    shortDesc: 'Reads backwards!',
    decode: reverseText,
  },
]

export const VAULT_CHALLENGES = [
  {
    id: 'vault-1',
    title: 'Number Pad Locker',
    sender: 'HQ Command',
    encoded: '1-3-5',
    correctTool: 'a1z26',
    expectedPlain: 'ACE',
    hint: 'Look! It is all numbers from 1 to 26 separated by dashes. Try the A1Z26 Numbers tool!',
    explanation: 'A1Z26 turns every letter into its alphabet position: A=1, C=3, E=5!',
  },
  {
    id: 'vault-2',
    title: 'Mirror Glass Message',
    sender: 'Cyber Bot',
    encoded: 'TNEGA REBYC',
    correctTool: 'reverse',
    expectedPlain: 'CYBER AGENT',
    hint: 'Try reading those letters from right to left! Which tool flips text backwards?',
    explanation: 'Reverse encoding flips the entire string backwards — simple, fast, and fun to spot!',
  },
  {
    id: 'vault-3',
    title: 'Alphabet Flip Vault',
    sender: 'Headquarters',
    encoded: 'XBYVI',
    correctTool: 'atbash',
    expectedPlain: 'CYBER',
    hint: 'Every letter is flipped across the alphabet mirror (C↔X, Y↔B)! Try Atbash Mirror.',
    explanation: 'Atbash is an ancient 2,500-year-old cipher where A swaps with Z, B with Y, and C with X!',
  },
  {
    id: 'vault-4',
    title: 'Web Packet Payload',
    sender: 'Home Server',
    encoded: 'SEVMTE8gQUdFTlQ=',
    correctTool: 'base64',
    expectedPlain: 'HELLO AGENT',
    hint: 'Mixed uppercase + lowercase letters ending with "=" that look like computer web code! Try Base64.',
    explanation: 'Base64 is used everywhere on the internet to safely send data in emails and websites!',
  },
  {
    id: 'vault-5',
    title: 'Secret Locker Combo',
    sender: 'HQ Command',
    encoded: '3-15-4-5 / 14-9-14-10-1',
    correctTool: 'a1z26',
    expectedPlain: 'CODE NINJA',
    hint: 'Two words made of numbers with a slash (/) in the middle — definitely A1Z26 Numbers!',
    explanation: '3-15-4-5 spells CODE and 14-9-14-10-1 spells NINJA!',
  },
  {
    id: 'vault-6',
    title: 'Encoded Base64 Badge',
    sender: 'Headquarters',
    encoded: 'U1VQRVIgS0lEIQ==',
    correctTool: 'base64',
    expectedPlain: 'SUPER KID!',
    hint: 'Spot the "==" padding at the very end? That is the classic clue for Base64!',
    explanation: 'When you see "=" or "==" at the end of a jumble of letters and numbers, it is almost always Base64!',
  },
]

const RAW_TAMPER_CHALLENGES = [
  {
    id: 'tamper-1',
    title: 'Gold Star Robot Transfer',
    fileName: 'chore_stars.txt',
    trustedContent: 'Send 10 gold stars to Junior Agent for awesome teamwork!',
    tamperedContent: 'Send 10 gold stars to Hacker Bot for awesome teamwork!',
    tamperedCopy: 'B',
    hint: 'Scan both copies! Only the file whose Digital Fingerprint matches HQ’s trusted hash is safe.',
    explanation: 'Even changing just the name completely transformed the Digital Fingerprint! Hashes catch sneaky edits instantly.',
  },
  {
    id: 'tamper-2',
    title: 'Game Update Download',
    fileName: 'space_cat_update.cfg',
    trustedContent: 'server=games.home.local | safety_shield=ON | ads=OFF',
    tamperedContent: 'server=games.home.local | safety_shield=OFF | ads=OFF',
    tamperedCopy: 'A',
    hint: 'Look closely at safety_shield! Run the Hash Scanner to prove which copy was altered.',
    explanation: 'Changing just "ON" to "OFF" completely scrambled the hash. Real software downloads use SHA-256 hashes just like this!',
  },
  {
    id: 'tamper-3',
    title: 'HQ Secret Wi-Fi Config',
    fileName: 'home_wifi.conf',
    trustedContent: 'wifi_name=CyberHQNet | firewall=ENABLED | port=443',
    tamperedContent: 'wifi_name=CyberHQNet | firewall=ENABLED | port=444',
    tamperedCopy: 'B',
    hint: 'Even a single digit difference (443 vs 444) triggers the Avalanche Effect in the fingerprint!',
    explanation: 'One tiny digit changed from 3 to 4, yet the entire 8-character fingerprint flipped! That is the Avalanche Effect.',
  },
]

export const TAMPER_CHALLENGES = RAW_TAMPER_CHALLENGES.map((tc) => {
  const trustedHash = computeCyberHash(tc.trustedContent)
  const tamperedHash = computeCyberHash(tc.tamperedContent)
  const copyA =
    tc.tamperedCopy === 'A'
      ? { label: 'Copy A', content: tc.tamperedContent, hash: tamperedHash, isTampered: true }
      : { label: 'Copy A', content: tc.trustedContent, hash: trustedHash, isTampered: false }
  const copyB =
    tc.tamperedCopy === 'B'
      ? { label: 'Copy B', content: tc.tamperedContent, hash: tamperedHash, isTampered: true }
      : { label: 'Copy B', content: tc.trustedContent, hash: trustedHash, isTampered: false }

  return {
    ...tc,
    trustedHash,
    copyA,
    copyB,
  }
})

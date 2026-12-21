/**
 * Realistic Password Entropy & Brute-Force Crack-Time Estimator
 *
 * Models an offline fast-hash brute-force rig running at 1 billion (1e9) guesses/second.
 * Every added character strictly increases estimated crack time, while character variety
 * multiplies the character pool (26 -> 52 -> 62 -> 95) and repeated/sequential runs
 * grow at a slightly damped rate to reflect smarter attacker heuristics.
 */

export const GUESSES_PER_SECOND = 1e9 // 1 billion guesses/sec (modern GPU rig)

const COMMON_PASSWORDS = new Set([
  'password',
  '123456',
  '12345678',
  '123456789',
  'qwerty',
  'abc123',
  'letmein',
  'iloveyou',
  'admin',
  'welcome',
  'monkey',
  'dragon',
  'football',
  'princess',
  'sunshine',
])

const SEQUENCES = [
  'abcdefghijklmnopqrstuvwxyz',
  'zyxwvutsrqponmlkjihgfedcba',
  '01234567890',
  '09876543210',
  'qwertyuiopasdfghjklzxcvbnm',
]

function isSequentialStep(prevChar, currChar) {
  const pair = (prevChar + currChar).toLowerCase()
  return SEQUENCES.some((seq) => seq.includes(pair))
}

/**
 * Formats a duration in seconds into a clear, human-readable crack-time string.
 */
export function formatCrackDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds > 1e24) {
    return 'Longer than the Universe!'
  }
  if (seconds < 0.001) return 'Instant (< 0.001 sec)'
  if (seconds < 1) return `${Math.max(1, Math.round(seconds * 1000))} milliseconds`
  if (seconds < 60) {
    const val = seconds < 10 ? seconds.toFixed(1) : Math.round(seconds)
    return `${val} second${Number(val) === 1 ? '' : 's'}`
  }

  const minutes = seconds / 60
  if (minutes < 60) {
    const val = minutes < 10 ? minutes.toFixed(1) : Math.round(minutes)
    return `${val} minute${Number(val) === 1 ? '' : 's'}`
  }

  const hours = minutes / 60
  if (hours < 24) {
    const val = hours < 10 ? hours.toFixed(1) : Math.round(hours)
    return `${val} hour${Number(val) === 1 ? '' : 's'}`
  }

  const days = hours / 24
  if (days < 30) {
    const val = days < 10 ? days.toFixed(1) : Math.round(days)
    return `${val} day${Number(val) === 1 ? '' : 's'}`
  }

  const months = days / 30.44
  if (months < 12) {
    const val = months < 10 ? months.toFixed(1) : Math.round(months)
    return `${val} month${Number(val) === 1 ? '' : 's'}`
  }

  const years = days / 365.25
  if (years < 1000) {
    const val = years < 10 ? years.toFixed(1) : Math.round(years).toLocaleString()
    return `${val} year${years === 1 ? '' : 's'}`
  }
  if (years < 1e6) {
    return `${Math.round(years / 1000).toLocaleString()} Thousand Years`
  }
  if (years < 1e9) {
    return `${(years / 1e6).toFixed(years < 1e7 ? 1 : 0)} Million Years`
  }
  if (years < 1e12) {
    return `${(years / 1e9).toFixed(years < 1e10 ? 1 : 0)} Billion Years`
  }
  if (years < 1e15) {
    return `${(years / 1e12).toFixed(years < 1e13 ? 1 : 0)} Trillion Years`
  }
  return 'Centuries Beyond Counting!'
}

/**
 * Computes realistic password strength, entropy, character pool size, and crack time.
 */
export function analyzePassword(password = '') {
  const len = password.length
  const hasLower = /[a-z]/.test(password)
  const hasUpper = /[A-Z]/.test(password)
  const hasNumber = /[0-9]/.test(password)
  const hasSymbol = /[^A-Za-z0-9]/.test(password)

  let shieldTier = 'cardboard'
  if (len >= 8) shieldTier = 'steel'
  else if (len >= 4) shieldTier = 'wood'

  const criteria = {
    length: len >= 8,
    uppercase: hasUpper,
    numbers: hasNumber,
    symbols: hasSymbol,
  }

  const criteriaMetCount = Object.values(criteria).filter(Boolean).length
  const isMaxArmor = len >= 8 && hasUpper && hasNumber && hasSymbol

  if (len === 0) {
    return {
      len: 0,
      hasLower,
      hasUpper,
      hasNumber,
      hasSymbol,
      poolSize: 0,
      entropyBits: 0,
      crackSeconds: 0,
      shieldTier,
      criteria,
      criteriaMetCount,
      isMaxArmor: false,
      isCommonWord: false,
      timeToCrack: 'No password yet',
      crackRating: 'OPEN VAULT',
      crackColor: 'text-slate-400',
      botStatus: 'The vault door is wide open! Type or tap pieces above.',
    }
  }

  // Character pool size based on sets present
  let poolSize = 0
  if (hasLower) poolSize += 26
  if (hasUpper) poolSize += 26
  if (hasNumber) poolSize += 10
  if (hasSymbol) poolSize += 33
  if (poolSize === 0) poolSize = 26

  // Effective length: every single character adds entropy,
  // with slight damping for direct repeats (aaa) or simple keyboard/alphabet runs (abc, 123)
  let effectiveLength = 0
  for (let i = 0; i < len; i++) {
    if (i === 0) {
      effectiveLength += 1
    } else if (password[i] === password[i - 1]) {
      effectiveLength += 0.55
    } else if (isSequentialStep(password[i - 1], password[i])) {
      effectiveLength += 0.72
    } else {
      effectiveLength += 1
    }
  }

  const isCommonWord = COMMON_PASSWORDS.has(password.toLowerCase())

  // Entropy in bits: effectiveLength * log2(poolSize)
  // Common dictionary passwords get caught immediately by a wordlist attack
  let entropyBits = effectiveLength * Math.log2(poolSize)
  if (isCommonWord) {
    entropyBits = Math.min(entropyBits, 14)
  }

  // Average brute-force guesses = 0.5 * 2^entropyBits
  const avgGuesses = 0.5 * Math.pow(2, entropyBits)
  const crackSeconds = avgGuesses / GUESSES_PER_SECOND
  const timeToCrack = isCommonWord ? 'Instant (common password!)' : formatCrackDuration(crackSeconds)

  // Rating based on realistic crack duration
  let crackRating = 'VERY WEAK'
  let crackColor = 'text-red-400'
  let botStatus = 'Hacker Bot laughs: "Way too quick to guess! Try making it longer!"'

  if (isCommonWord) {
    crackRating = 'COMMON WORD'
    crackColor = 'text-red-400'
    botStatus = 'Hacker Bot has a dictionary of common passwords! Add unique words, numbers, or symbols.'
  } else if (crackSeconds < 60) {
    crackRating = 'VERY WEAK'
    crackColor = 'text-red-400'
    botStatus = 'Too fast to crack! Every extra character you add multiplies the guesses.'
  } else if (crackSeconds < 86400) {
    crackRating = 'WEAK'
    crackColor = 'text-amber-400'
    botStatus = 'Hacker Bot can crack this in under a day. Add more length or character types!'
  } else if (crackSeconds < 365.25 * 86400) {
    crackRating = 'MODERATE'
    crackColor = 'text-amber-300'
    botStatus = 'Getting tougher! A couple more characters will push this into years.'
  } else if (crackSeconds < 1000 * 365.25 * 86400) {
    crackRating = 'STRONG'
    crackColor = 'text-emerald-400'
    botStatus = isMaxArmor
      ? 'All 4 armor pieces equipped! Click "Test Against Hacker Bot" to win!'
      : 'Strong crack time! Equip any missing Robot Armor pieces on the left to unlock the badge.'
  } else {
    crackRating = 'UNBREAKABLE'
    crackColor = 'text-cyan-300'
    botStatus = isMaxArmor
      ? 'Fortress-grade password! Click "Test Against Hacker Bot" to unlock Iron Fortress!'
      : 'Awesome length! Add uppercase, a number, and a symbol to finish equipping your Defender Robot.'
  }

  return {
    len,
    hasLower,
    hasUpper,
    hasNumber,
    hasSymbol,
    poolSize,
    entropyBits: Math.round(entropyBits),
    crackSeconds,
    shieldTier,
    criteria,
    criteriaMetCount,
    isMaxArmor,
    isCommonWord,
    timeToCrack,
    crackRating,
    crackColor,
    botStatus,
  }
}

/**
 * Web Speech API Synthesizer Wrapper for Cyber Defense HQ
 * Child-friendly robotic voice parameters with automatic mute synchronization
 */

import { isAudioMuted, onMuteChange } from './audioEngine.js'

let currentUtterance = null

/**
 * Return current active utterance if speaking, or null
 */
export function getCurrentUtterance() {
  return currentUtterance
}

/**
 * Check if the current browser environment supports the Web Speech API
 */
export function isSpeechAvailable() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

/**
 * Cancel any ongoing speech synthesis immediately
 */
export function stopSpeech() {
  if (!isSpeechAvailable()) return
  try {
    window.speechSynthesis.cancel()
    currentUtterance = null
  } catch (err) {
    console.warn('Failed to stop speech synthesis:', err)
  }
}

// Cancel ongoing speech when the global mute state is enabled
onMuteChange((muted) => {
  if (muted) {
    stopSpeech()
  }
})

/**
 * Retrieve suitable voices, preferring clear English and robotic-sounding voices
 */
export function getPreferredVoice() {
  if (!isSpeechAvailable()) return null
  try {
    const voices = window.speechSynthesis.getVoices()
    if (!voices || voices.length === 0) return null

    // Priority 1: Clear English robotic or assistant voices
    const preferredNames = ['Google US English', 'Samantha', 'Zira', 'Natural', 'Robot', 'Alex', 'Victoria']
    for (const name of preferredNames) {
      const found = voices.find(
        (v) => v.lang.startsWith('en') && v.name.toLowerCase().includes(name.toLowerCase())
      )
      if (found) return found
    }

    // Priority 2: Standard US English
    const usEnglish = voices.find((v) => v.lang === 'en-US')
    if (usEnglish) return usEnglish

    // Priority 3: Any English
    const anyEnglish = voices.find((v) => v.lang.startsWith('en'))
    if (anyEnglish) return anyEnglish

    // Fallback: Default system voice
    return voices.find((v) => v.default) || voices[0]
  } catch {
    return null
  }
}

// Pre-load voices (handles Chrome/Chromium async voices list loading)
if (isSpeechAvailable()) {
  try {
    window.speechSynthesis.onvoiceschanged = () => {
      // Warm up voices cache
      getPreferredVoice()
    }
  } catch {}
}

/**
 * Speak the provided text using the Web Speech API
 *
 * @param {string} text - The message to speak out loud
 * @param {object} options - Custom overrides (pitch, rate, volume, force)
 * @returns {Promise<boolean>} - Resolves to true if speech completed, false if skipped/failed
 */
const MAX_SPEECH_LENGTH = 600

export function speak(text, options = {}) {
  if (!text || typeof text !== 'string') {
    return Promise.resolve(false)
  }

  const safeText = text.trim().slice(0, MAX_SPEECH_LENGTH)
  if (!safeText) {
    return Promise.resolve(false)
  }

  // Respect global mute state unless explicitly forced
  if (isAudioMuted() && !options.force) {
    return Promise.resolve(false)
  }

  if (!isSpeechAvailable()) {
    console.warn('Speech synthesis is not supported in this browser.')
    return Promise.resolve(false)
  }

  return new Promise((resolve) => {
    try {
      // Cancel previous utterance to avoid overlapping speech or queued backlog
      window.speechSynthesis.cancel()

      const utterance = new SpeechSynthesisUtterance(safeText)
      currentUtterance = utterance

      // Child-friendly robotic / high-clarity voice parameters per task specification
      utterance.pitch = options.pitch ?? 1.2
      utterance.rate = options.rate ?? 0.95
      utterance.volume = options.volume ?? 1.0

      const voice = options.voice || getPreferredVoice()
      if (voice) {
        utterance.voice = voice
      }

      utterance.onend = () => {
        currentUtterance = null
        resolve(true)
      }

      utterance.onerror = (e) => {
        currentUtterance = null
        // 'canceled' or 'interrupted' are expected when new speech starts or mute is toggled
        if (e.error === 'canceled' || e.error === 'interrupted') {
          resolve(false)
        } else {
          console.warn('Speech synthesis utterance error:', e.error)
          resolve(false)
        }
      }

      window.speechSynthesis.speak(utterance)
    } catch (err) {
      console.warn('Error invoking speech synthesis:', err)
      resolve(false)
    }
  })
}

export default {
  speak,
  stopSpeech,
  isSpeechAvailable,
  getPreferredVoice,
}

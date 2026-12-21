/**
 * Pre-generated Neural AI Voice Track Player for Cyber Academy
 *
 * Plays natural AI-voiced MP3 tracks from public/audio/lessons/ with
 * automatic synchronization to the app's global soundMuted state.
 */

import { isAudioMuted, onMuteChange } from './audioEngine.js'

let activeAudio = null
let activeCancel = null

/**
 * Resolve a relative public audio asset path safely under any Vite base URL.
 * Rejects external origins, protocol-relative URLs, and directory traversal segments.
 */
export function resolveAudioUrl(relativePath) {
  if (!relativePath || typeof relativePath !== 'string') return ''
  const trimmed = relativePath.trim()
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) || trimmed.startsWith('//')) {
    return ''
  }
  const normalizedPath = trimmed.replace(/^\/+/, '')
  if (!normalizedPath || normalizedPath.split('/').some((seg) => seg === '..' || seg === '.')) {
    return ''
  }
  const base =
    typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL
      ? import.meta.env.BASE_URL
      : '/'
  const normalizedBase = base.endsWith('/') ? base : `${base}/`
  return `${normalizedBase}${normalizedPath}`
}

/**
 * Immediately stop any currently playing AI voice track
 */
export function stopVoiceTrack() {
  if (activeAudio) {
    try {
      activeAudio.pause()
      activeAudio.currentTime = 0
      activeAudio.onended = null
      activeAudio.onerror = null
    } catch {
      // ignore cleanup errors
    }
    activeAudio = null
  }
  if (activeCancel) {
    const cancelFn = activeCancel
    activeCancel = null
    cancelFn()
  }
}

/**
 * Returns true if an AI voice track is currently playing
 */
export function isVoiceTrackPlaying() {
  return Boolean(activeAudio && !activeAudio.paused)
}

// Immediately silence voice narration if global mute is enabled
onMuteChange((muted) => {
  if (muted) {
    stopVoiceTrack()
  }
})

/**
 * Play a pre-generated AI voice MP3 track
 *
 * @param {string} relativePath - Path relative to public/ (e.g. 'audio/lessons/phish-1.mp3')
 * @param {object} options - { force?: boolean }
 * @returns {Promise<boolean>} - Resolves true when playback completes naturally, false if stopped/skipped/failed
 */
export function playVoiceTrack(relativePath, options = {}) {
  if (!relativePath || typeof relativePath !== 'string') {
    return Promise.resolve(false)
  }

  if (isAudioMuted() && !options.force) {
    return Promise.resolve(false)
  }

  if (typeof Audio === 'undefined') {
    return Promise.resolve(false)
  }

  // Stop any previously playing track before starting the new one
  stopVoiceTrack()

  const url = resolveAudioUrl(relativePath)

  return new Promise((resolve) => {
    let settled = false
    const finish = (result) => {
      if (settled) return
      settled = true
      if (activeAudio === audio) {
        activeAudio = null
      }
      activeCancel = null
      resolve(result)
    }

    const audio = new Audio(url)
    audio.preload = 'auto'
    audio.volume = options.volume ?? 1.0
    activeAudio = audio
    activeCancel = () => finish(false)

    audio.onended = () => finish(true)
    audio.onerror = () => finish(false)

    try {
      const playPromise = audio.play()
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => finish(false))
      }
    } catch {
      finish(false)
    }
  })
}

export default {
  resolveAudioUrl,
  playVoiceTrack,
  stopVoiceTrack,
  isVoiceTrackPlaying,
}

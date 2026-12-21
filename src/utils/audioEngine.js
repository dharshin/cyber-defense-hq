/**
 * Procedural Audio FX Engine for Cyber Defense HQ
 * 100% synthesized using Web Audio API - Zero external MP3/WAV assets
 */

let audioCtx = null
let isMuted = false
const muteListeners = new Set()
let noiseBuffer = null

/**
 * Returns the singleton AudioContext, initializing it lazily on user gesture.
 */
export function getAudioContext() {
  if (typeof window === 'undefined') return null

  const AudioCtxClass = window.AudioContext || window.webkitAudioContext
  if (!AudioCtxClass) return null

  if (!audioCtx) {
    audioCtx = new AudioCtxClass()
  }

  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }

  return audioCtx
}

// Auto-unlock audio context on first user interaction to satisfy iPadOS / browser autoplay policies
if (typeof window !== 'undefined') {
  const unlockAudio = () => {
    const ctx = getAudioContext()
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {})
    }
  }
  window.addEventListener('pointerdown', unlockAudio, { once: true, passive: true })
  window.addEventListener('touchstart', unlockAudio, { once: true, passive: true })
  window.addEventListener('click', unlockAudio, { once: true, passive: true })
  window.addEventListener('keydown', unlockAudio, { once: true, passive: true })
}

/**
 * Cache and reuse random noise buffer for mechanical switch clicks
 */
function getCachedNoiseBuffer(ctx, duration = 0.03) {
  const frameCount = Math.floor(ctx.sampleRate * duration)
  if (noiseBuffer && noiseBuffer.length >= frameCount) {
    return noiseBuffer
  }
  noiseBuffer = ctx.createBuffer(1, frameCount, ctx.sampleRate)
  const data = noiseBuffer.getChannelData(0)
  for (let i = 0; i < frameCount; i++) {
    data[i] = Math.random() * 2 - 1
  }
  return noiseBuffer
}

/**
 * Global mute state control
 */
export function setMuted(muted) {
  isMuted = Boolean(muted)
  muteListeners.forEach((callback) => {
    try {
      callback(isMuted)
    } catch (e) {
      console.warn('Error in audio mute listener', e)
    }
  })
}

export function isAudioMuted() {
  return isMuted
}

export function toggleMute() {
  setMuted(!isMuted)
  return isMuted
}

export function onMuteChange(callback) {
  muteListeners.add(callback)
  return () => muteListeners.delete(callback)
}

/**
 * 1. playKeyClick()
 * Soft, crisp mechanical switch clack (bandpass-filtered noise burst + 800Hz damped click, ~30ms).
 * Triggered on terminal keystrokes.
 */
export function playKeyClick() {
  if (isMuted) return
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    const now = ctx.currentTime
    const duration = 0.03

    // 1. Filtered mechanical friction noise
    const noise = ctx.createBufferSource()
    noise.buffer = getCachedNoiseBuffer(ctx, duration)

    const noiseFilter = ctx.createBiquadFilter()
    noiseFilter.type = 'bandpass'
    noiseFilter.frequency.setValueAtTime(2600, now)
    noiseFilter.Q.setValueAtTime(2.2, now)

    const noiseGain = ctx.createGain()
    noiseGain.gain.setValueAtTime(0.09, now)
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

    noise.connect(noiseFilter)
    noiseFilter.connect(noiseGain)
    noiseGain.connect(ctx.destination)

    // 2. Damped tonal switch click (800Hz damped pulse)
    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(800, now)
    osc.frequency.exponentialRampToValueAtTime(220, now + duration)

    const oscGain = ctx.createGain()
    oscGain.gain.setValueAtTime(0.08, now)
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

    osc.connect(oscGain)
    oscGain.connect(ctx.destination)

    noise.start(now)
    osc.start(now)
    noise.stop(now + duration + 0.005)
    osc.stop(now + duration + 0.005)
  } catch (err) {
    console.warn('KeyClick audio playback error:', err)
  }
}

/**
 * 2. playSuccess() / playChime()
 * Rising major triad chime (C5 -> E5 -> G5 -> C6) with smooth exponential gain decay.
 * Triggered when an alert is resolved or packet is safely routed.
 */
export function playSuccess() {
  if (isMuted) return
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    const now = ctx.currentTime
    const notes = [
      { freq: 523.25, time: 0.00, duration: 0.35, gain: 0.12 }, // C5
      { freq: 659.25, time: 0.075, duration: 0.35, gain: 0.13 }, // E5
      { freq: 783.99, time: 0.15, duration: 0.40, gain: 0.14 }, // G5
      { freq: 1046.50, time: 0.225, duration: 0.65, gain: 0.15 }, // C6
    ]

    notes.forEach(({ freq, time, duration, gain }) => {
      const noteStart = now + time
      const osc = ctx.createOscillator()
      const oscGain = ctx.createGain()

      // Primary chime tone
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, noteStart)

      // Smooth attack and pleasant exponential decay
      oscGain.gain.setValueAtTime(0.0001, noteStart)
      oscGain.gain.linearRampToValueAtTime(gain, noteStart + 0.015)
      oscGain.gain.exponentialRampToValueAtTime(0.0001, noteStart + duration)

      // Warm harmonic overtone (subtle triangle wave an octave up at lower volume)
      const subOsc = ctx.createOscillator()
      const subGain = ctx.createGain()
      subOsc.type = 'triangle'
      subOsc.frequency.setValueAtTime(freq * 2, noteStart)

      subGain.gain.setValueAtTime(0.0001, noteStart)
      subGain.gain.linearRampToValueAtTime(gain * 0.2, noteStart + 0.01)
      subGain.gain.exponentialRampToValueAtTime(0.0001, noteStart + duration * 0.6)

      osc.connect(oscGain)
      oscGain.connect(ctx.destination)

      subOsc.connect(subGain)
      subGain.connect(ctx.destination)

      osc.start(noteStart)
      subOsc.start(noteStart)
      osc.stop(noteStart + duration + 0.02)
      subOsc.stop(noteStart + duration + 0.02)
    })
  } catch (err) {
    console.warn('Success chime audio playback error:', err)
  }
}
export const playChime = playSuccess

/**
 * 3. playAlarm() / playThreat()
 * Alternating square/sawtooth wave siren (440Hz -> 330Hz pulse).
 * Triggered when an incoming threat or phishing alert appears.
 */
export function playAlarm() {
  if (isMuted) return
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    const now = ctx.currentTime
    const pulses = [
      { freq: 440, time: 0.00, dur: 0.10 },
      { freq: 330, time: 0.11, dur: 0.10 },
      { freq: 440, time: 0.22, dur: 0.10 },
      { freq: 330, time: 0.33, dur: 0.12 },
    ]

    pulses.forEach(({ freq, time, dur }) => {
      const pulseStart = now + time
      const osc = ctx.createOscillator()
      const filter = ctx.createBiquadFilter()
      const gainNode = ctx.createGain()

      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(freq, pulseStart)

      // Filter high harsh harmonics for a rounder sci-fi alarm tone
      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(1400, pulseStart)
      filter.Q.setValueAtTime(2.5, pulseStart)

      gainNode.gain.setValueAtTime(0.0001, pulseStart)
      gainNode.gain.linearRampToValueAtTime(0.12, pulseStart + 0.01)
      gainNode.gain.setValueAtTime(0.12, pulseStart + dur - 0.015)
      gainNode.gain.exponentialRampToValueAtTime(0.0001, pulseStart + dur)

      osc.connect(filter)
      filter.connect(gainNode)
      gainNode.connect(ctx.destination)

      osc.start(pulseStart)
      osc.stop(pulseStart + dur + 0.01)
    })
  } catch (err) {
    console.warn('Alarm audio playback error:', err)
  }
}
export const playThreat = playAlarm

/**
 * 4. playLaserZap() / playShield()
 * Frequency glide sweep (1200Hz down to 150Hz over 150ms).
 * Triggered when firewall shields block a malicious packet.
 */
export function playLaserZap() {
  if (isMuted) return
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    const now = ctx.currentTime
    const duration = 0.15

    const osc = ctx.createOscillator()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(1200, now)
    osc.frequency.exponentialRampToValueAtTime(150, now + duration)

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(2800, now)
    filter.frequency.exponentialRampToValueAtTime(350, now + duration)
    filter.Q.setValueAtTime(3.5, now)

    const gainNode = ctx.createGain()
    gainNode.gain.setValueAtTime(0.15, now)
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration)

    osc.connect(filter)
    filter.connect(gainNode)
    gainNode.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + duration + 0.01)
  } catch (err) {
    console.warn('Laser zap audio playback error:', err)
  }
}
export const playShield = playLaserZap

/**
 * 5. playFanfare()
 * Multi-oscillator celebratory trumpet arpeggio (C4 -> G4 -> C5 -> E5 -> G5).
 * Triggered when a new badge is unlocked or mission set completed.
 */
export function playFanfare() {
  if (isMuted) return
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    const now = ctx.currentTime
    const sequence = [
      { freq: 261.63, time: 0.00, dur: 0.10 }, // C4
      { freq: 392.00, time: 0.10, dur: 0.10 }, // G4
      { freq: 523.25, time: 0.20, dur: 0.10 }, // C5
      { freq: 659.25, time: 0.30, dur: 0.12 }, // E5
      { freq: 783.99, time: 0.42, dur: 0.70 }, // G5 (finale sustain)
    ]

    // Final celebratory chord harmonies to accompany G5
    const finaleHarmonies = [
      { freq: 523.25, time: 0.42, dur: 0.70 }, // C5
      { freq: 1046.50, time: 0.42, dur: 0.70 }, // C6
    ]

    const playFanfareNote = ({ freq, time, dur, gainLevel = 0.10 }) => {
      const start = now + time
      const osc1 = ctx.createOscillator()
      const osc2 = ctx.createOscillator()
      const filter = ctx.createBiquadFilter()
      const gainNode = ctx.createGain()

      // Detuned twin sawtooths for rich brass timbre
      osc1.type = 'sawtooth'
      osc1.frequency.setValueAtTime(freq, start)
      osc1.detune.setValueAtTime(-5, start)

      osc2.type = 'sawtooth'
      osc2.frequency.setValueAtTime(freq, start)
      osc2.detune.setValueAtTime(5, start)

      // Lowpass trumpet filter
      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(2200, start)
      filter.Q.setValueAtTime(2.0, start)

      // Brass envelope: sharp attack, rich body, smooth release
      gainNode.gain.setValueAtTime(0.0001, start)
      gainNode.gain.linearRampToValueAtTime(gainLevel, start + 0.015)
      gainNode.gain.setValueAtTime(gainLevel * 0.9, start + dur * 0.6)
      gainNode.gain.exponentialRampToValueAtTime(0.0001, start + dur)

      osc1.connect(filter)
      osc2.connect(filter)
      filter.connect(gainNode)
      gainNode.connect(ctx.destination)

      osc1.start(start)
      osc2.start(start)
      osc1.stop(start + dur + 0.02)
      osc2.stop(start + dur + 0.02)
    }

    sequence.forEach((note) => playFanfareNote(note))
    finaleHarmonies.forEach((note) =>
      playFanfareNote({ ...note, gainLevel: 0.06 })
    )
  } catch (err) {
    console.warn('Fanfare audio playback error:', err)
  }
}

/**
 * 6. playRadarSweep()
 * Soft high-pitched resonant ping with gentle reverberation tail.
 * Triggered during the system scan command or radar sweep.
 */
export function playRadarSweep() {
  if (isMuted) return
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    const now = ctx.currentTime
    const baseFreq = 1760 // A6 resonant frequency

    // Primary resonant ping
    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(baseFreq + 100, now)
    osc.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.03)

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(baseFreq, now)
    filter.Q.setValueAtTime(6.0, now)

    const mainGain = ctx.createGain()
    mainGain.gain.setValueAtTime(0.14, now)
    mainGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45)

    osc.connect(filter)
    filter.connect(mainGain)
    mainGain.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + 0.5)

    // Synthesized decaying reflections (radar echo tail)
    const echoes = [
      { delay: 0.08, gain: 0.045, freq: baseFreq * 0.98 },
      { delay: 0.16, gain: 0.022, freq: baseFreq * 0.95 },
      { delay: 0.24, gain: 0.009, freq: baseFreq * 0.90 },
    ]

    echoes.forEach(({ delay, gain, freq }) => {
      const echoStart = now + delay
      const echoOsc = ctx.createOscillator()
      echoOsc.type = 'sine'
      echoOsc.frequency.setValueAtTime(freq, echoStart)

      const echoFilter = ctx.createBiquadFilter()
      echoFilter.type = 'bandpass'
      echoFilter.frequency.setValueAtTime(freq, echoStart)
      echoFilter.Q.setValueAtTime(4.0, echoStart)

      const echoGain = ctx.createGain()
      echoGain.gain.setValueAtTime(gain, echoStart)
      echoGain.gain.exponentialRampToValueAtTime(0.0001, echoStart + 0.35)

      echoOsc.connect(echoFilter)
      echoFilter.connect(echoGain)
      echoGain.connect(ctx.destination)

      echoOsc.start(echoStart)
      echoOsc.stop(echoStart + 0.4)
    })
  } catch (err) {
    console.warn('Radar sweep audio playback error:', err)
  }
}

/**
 * 7. playMorseTone(isDash)
 * Crisp CW telegraph radio beep (680Hz sine wave: ~95ms dot, ~270ms dash)
 * with smooth click-free attack/release envelope.
 */
export function playMorseTone(isDash = false) {
  if (isMuted) return
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    const now = ctx.currentTime
    const duration = isDash ? 0.27 : 0.095

    const osc = ctx.createOscillator()
    const gainNode = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(680, now)

    gainNode.gain.setValueAtTime(0.0001, now)
    gainNode.gain.linearRampToValueAtTime(0.13, now + 0.008)
    gainNode.gain.setValueAtTime(0.13, now + Math.max(0.015, duration - 0.012))
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration)

    osc.connect(gainNode)
    gainNode.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + duration + 0.01)
  } catch (err) {
    console.warn('Morse tone audio playback error:', err)
  }
}

/**
 * 8. playBitToggle(isOn)
 * Tactile digital switch toggle sound (higher pitch for 1/ON, lower pitch for 0/OFF).
 */
export function playBitToggle(isOn = true) {
  if (isMuted) return
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    const now = ctx.currentTime
    const duration = 0.055

    const osc = ctx.createOscillator()
    const gainNode = ctx.createGain()

    osc.type = 'triangle'
    osc.frequency.setValueAtTime(isOn ? 620 : 460, now)
    osc.frequency.exponentialRampToValueAtTime(isOn ? 920 : 300, now + duration)

    gainNode.gain.setValueAtTime(0.0001, now)
    gainNode.gain.linearRampToValueAtTime(0.1, now + 0.006)
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration)

    osc.connect(gainNode)
    gainNode.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + duration + 0.01)
  } catch (err) {
    console.warn('Bit toggle audio playback error:', err)
  }
}


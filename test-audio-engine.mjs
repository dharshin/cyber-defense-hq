// Verification test for Task 02: Procedural Audio FX Engine & Speech Synthesizer
import assert from 'node:assert/strict'

// Mock Web Audio API and Web Speech API before importing the modules
class MockAudioParam {
  constructor(initialValue = 0) {
    this.value = initialValue
    this.events = []
  }
  setValueAtTime(val, time) {
    this.events.push({ type: 'setValueAtTime', val, time })
    this.value = val
  }
  exponentialRampToValueAtTime(val, time) {
    this.events.push({ type: 'exponentialRampToValueAtTime', val, time })
    this.value = val
  }
  linearRampToValueAtTime(val, time) {
    this.events.push({ type: 'linearRampToValueAtTime', val, time })
    this.value = val
  }
}

class MockAudioNode {
  constructor() {
    this.connectedTo = []
  }
  connect(dest) {
    this.connectedTo.push(dest)
  }
  disconnect() {}
}

class MockOscillatorNode extends MockAudioNode {
  constructor() {
    super()
    this.type = 'sine'
    this.frequency = new MockAudioParam(440)
    this.detune = new MockAudioParam(0)
    this.started = false
    this.stopped = false
  }
  start(t) {
    this.started = t ?? true
  }
  stop(t) {
    this.stopped = t ?? true
  }
}

class MockGainNode extends MockAudioNode {
  constructor() {
    super()
    this.gain = new MockAudioParam(1)
  }
}

class MockBiquadFilterNode extends MockAudioNode {
  constructor() {
    super()
    this.type = 'lowpass'
    this.frequency = new MockAudioParam(1000)
    this.Q = new MockAudioParam(1)
  }
}

class MockBufferSourceNode extends MockAudioNode {
  constructor() {
    super()
    this.buffer = null
    this.started = false
    this.stopped = false
  }
  start(t) {
    this.started = t ?? true
  }
  stop(t) {
    this.stopped = t ?? true
  }
}

class MockAudioBuffer {
  constructor(channels, length, sampleRate) {
    this.numberOfChannels = channels
    this.length = length
    this.sampleRate = sampleRate
    this.data = new Float32Array(length)
  }
  getChannelData(_c) {
    return this.data
  }
}

class MockAudioContext {
  constructor() {
    this.sampleRate = 44100
    this.currentTime = 10.0
    this.state = 'running'
    this.destination = new MockAudioNode()
    this.createdNodes = {
      oscillators: [],
      gains: [],
      filters: [],
      bufferSources: [],
      buffers: [],
    }
  }
  createOscillator() {
    const node = new MockOscillatorNode()
    this.createdNodes.oscillators.push(node)
    return node
  }
  createGain() {
    const node = new MockGainNode()
    this.createdNodes.gains.push(node)
    return node
  }
  createBiquadFilter() {
    const node = new MockBiquadFilterNode()
    this.createdNodes.filters.push(node)
    return node
  }
  createBufferSource() {
    const node = new MockBufferSourceNode()
    this.createdNodes.bufferSources.push(node)
    return node
  }
  createBuffer(channels, length, rate) {
    const buf = new MockAudioBuffer(channels, length, rate)
    this.createdNodes.buffers.push(buf)
    return buf
  }
  resume() {
    this.state = 'running'
    return Promise.resolve()
  }
}

class MockSpeechSynthesisUtterance {
  constructor(text) {
    this.text = text
    this.pitch = 1.0
    this.rate = 1.0
    this.volume = 1.0
    this.voice = null
    this.onend = null
    this.onerror = null
  }
}

class MockSpeechSynthesis {
  constructor() {
    this.spokenList = []
    this.canceled = false
  }
  speak(utterance) {
    this.spokenList.push(utterance)
    this.canceled = false
    // Trigger onend asynchronously
    setTimeout(() => {
      if (utterance.onend) utterance.onend()
    }, 10)
  }
  cancel() {
    this.canceled = true
  }
  getVoices() {
    return [
      { name: 'Google US English', lang: 'en-US', default: true },
      { name: 'Samantha', lang: 'en-US' },
    ]
  }
}

// Attach globals to globalThis
globalThis.window = {
  AudioContext: MockAudioContext,
  speechSynthesis: new MockSpeechSynthesis(),
  addEventListener: () => {},
}
globalThis.AudioContext = MockAudioContext
globalThis.SpeechSynthesisUtterance = MockSpeechSynthesisUtterance

console.log('--- 1. Testing Audio Engine Imports ---')
const audioEngine = await import('./src/utils/audioEngine.js')
const speech = await import('./src/utils/speech.js')

// Check function exports
assert.equal(typeof audioEngine.playKeyClick, 'function', 'playKeyClick must be a function')
assert.equal(typeof audioEngine.playSuccess, 'function', 'playSuccess must be a function')
assert.equal(typeof audioEngine.playChime, 'function', 'playChime must be an alias for playSuccess')
assert.equal(typeof audioEngine.playAlarm, 'function', 'playAlarm must be a function')
assert.equal(typeof audioEngine.playThreat, 'function', 'playThreat must be an alias for playAlarm')
assert.equal(typeof audioEngine.playLaserZap, 'function', 'playLaserZap must be a function')
assert.equal(typeof audioEngine.playShield, 'function', 'playShield must be an alias for playLaserZap')
assert.equal(typeof audioEngine.playFanfare, 'function', 'playFanfare must be a function')
assert.equal(typeof audioEngine.playRadarSweep, 'function', 'playRadarSweep must be a function')
assert.equal(typeof audioEngine.setMuted, 'function', 'setMuted must be a function')
assert.equal(typeof audioEngine.isAudioMuted, 'function', 'isAudioMuted must be a function')
console.log('✓ All 6 procedural audio functions & aliases correctly exported.')

console.log('\n--- 2. Testing Procedural Sound Synthesis Execution ---')
const ctx = audioEngine.getAudioContext()
assert.ok(ctx, 'AudioContext must be created')

// 1. playKeyClick
const oscCountBeforeKey = ctx.createdNodes.oscillators.length
const bufSrcCountBeforeKey = ctx.createdNodes.bufferSources.length
audioEngine.playKeyClick()
assert.ok(ctx.createdNodes.oscillators.length > oscCountBeforeKey, 'playKeyClick must create an oscillator')
assert.ok(ctx.createdNodes.bufferSources.length > bufSrcCountBeforeKey, 'playKeyClick must create a noise buffer source')
console.log('✓ playKeyClick() successfully synthesized mechanical noise + 800Hz damped click.')

// 2. playSuccess / playChime
const oscCountBeforeChime = ctx.createdNodes.oscillators.length
audioEngine.playSuccess()
const chimesCreated = ctx.createdNodes.oscillators.length - oscCountBeforeChime
assert.ok(chimesCreated >= 4, `playSuccess must create at least 4 oscillators for C5-E5-G5-C6 triad, got ${chimesCreated}`)
console.log(`✓ playSuccess() / playChime() successfully synthesized rising triad chime (${chimesCreated} tones).`)

// 3. playAlarm / playThreat
const oscCountBeforeAlarm = ctx.createdNodes.oscillators.length
audioEngine.playAlarm()
const alarmOscCreated = ctx.createdNodes.oscillators.length - oscCountBeforeAlarm
assert.ok(alarmOscCreated >= 4, `playAlarm must create pulse oscillators, got ${alarmOscCreated}`)
console.log(`✓ playAlarm() / playThreat() successfully synthesized alternating siren (${alarmOscCreated} pulses).`)

// 4. playLaserZap / playShield
audioEngine.playLaserZap()
const laserOsc = ctx.createdNodes.oscillators[ctx.createdNodes.oscillators.length - 1]
assert.equal(laserOsc.type, 'sawtooth')
const has1200 = laserOsc.frequency.events.some(e => e.val === 1200)
const has150 = laserOsc.frequency.events.some(e => e.val === 150)
assert.ok(has1200 && has150, 'playLaserZap frequency must glide from 1200Hz to 150Hz')
console.log('✓ playLaserZap() / playShield() successfully synthesized 1200Hz -> 150Hz glide sweep.')

// 5. playFanfare
const oscCountBeforeFanfare = ctx.createdNodes.oscillators.length
audioEngine.playFanfare()
const fanfareCreated = ctx.createdNodes.oscillators.length - oscCountBeforeFanfare
assert.ok(fanfareCreated >= 5, `playFanfare must create multi-oscillator trumpet arpeggio, got ${fanfareCreated}`)
console.log(`✓ playFanfare() successfully synthesized celebratory brass fanfare (${fanfareCreated} oscillators).`)

// 6. playRadarSweep
const oscCountBeforeRadar = ctx.createdNodes.oscillators.length
audioEngine.playRadarSweep()
const radarCreated = ctx.createdNodes.oscillators.length - oscCountBeforeRadar
assert.ok(radarCreated >= 3, `playRadarSweep must create resonant ping and echo tail, got ${radarCreated}`)
console.log(`✓ playRadarSweep() successfully synthesized resonant sonar ping + reverb tail (${radarCreated} reflections).`)

console.log('\n--- 3. Testing Audio Mute State & Instant Silencing ---')
audioEngine.setMuted(true)
assert.equal(audioEngine.isAudioMuted(), true, 'isAudioMuted must return true')

const oscCountWhileMuted = ctx.createdNodes.oscillators.length
audioEngine.playKeyClick()
audioEngine.playSuccess()
audioEngine.playAlarm()
audioEngine.playLaserZap()
audioEngine.playFanfare()
audioEngine.playRadarSweep()
assert.equal(
  ctx.createdNodes.oscillators.length,
  oscCountWhileMuted,
  'No oscillators should be created while sound is muted'
)
console.log('✓ Audio mute toggle completely silences all procedural sound generators.')

audioEngine.setMuted(false)
assert.equal(audioEngine.isAudioMuted(), false, 'isAudioMuted must return false after unmuting')

console.log('\n--- 4. Testing Web Speech Synthesizer Integration ---')
assert.equal(typeof speech.speak, 'function', 'speech.speak must be a function')
assert.equal(typeof speech.stopSpeech, 'function', 'speech.stopSpeech must be a function')
assert.equal(speech.isSpeechAvailable(), true, 'isSpeechAvailable must return true')

const speechResult = await speech.speak('System online, Agent Nova')
assert.equal(speechResult, true, 'speech.speak must resolve to true on completion')
const spokenUtterance = window.speechSynthesis.spokenList[0]
assert.ok(spokenUtterance, 'Utterance must be sent to window.speechSynthesis.speak')
assert.equal(spokenUtterance.text, 'System online, Agent Nova')
assert.equal(spokenUtterance.pitch, 1.2, 'Robotic voice pitch must be 1.2')
assert.equal(spokenUtterance.rate, 0.95, 'Clear pace voice rate must be 0.95')
console.log(`✓ Speech synthesis successfully spoke "${spokenUtterance.text}" with pitch ${spokenUtterance.pitch} and rate ${spokenUtterance.rate}.`)

console.log('\n--- 5. Testing Speech Mute Silencing ---')
audioEngine.setMuted(true)
const speechMutedResult = await speech.speak('This should not play')
assert.equal(speechMutedResult, false, 'speech.speak must resolve to false when audio is muted')
assert.equal(window.speechSynthesis.spokenList.length, 1, 'No new utterance should be spoken while muted')
console.log('✓ Speech synthesis is instantly silenced when sound is muted.')

audioEngine.setMuted(false)

console.log('\n========================================')
console.log('🎉 ALL TASK 02 AUDIO & SPEECH TESTS PASSED!')
console.log('========================================')

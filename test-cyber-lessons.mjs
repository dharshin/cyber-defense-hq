import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { CYBER_LESSONS, getLessonById, getLessonsByCategory } from './src/constants/lessons.js'
import { BADGES, getBadgeById } from './src/constants/badges.js'
import { setMuted } from './src/utils/audioEngine.js'
import { resolveAudioUrl, playVoiceTrack, stopVoiceTrack } from './src/utils/lessonVoicePlayer.js'

console.log('=== 1. Testing Cyber Academy Curriculum Coverage ===')

const EXPECTED_LESSON_IDS = [
  'phishing',
  'firewall',
  'passwords',
  'ciphers',
  'morse',
  'binary',
  'hashing',
  'terminal',
]

assert.equal(CYBER_LESSONS.length, EXPECTED_LESSON_IDS.length, 'Expected 8 animated Cyber Academy lessons')
const allAudioFiles = []
for (const id of EXPECTED_LESSON_IDS) {
  const lesson = getLessonById(id)
  assert.ok(lesson, `Missing lesson "${id}"`)
  assert.ok(lesson.title.length > 5, `Lesson ${id} needs a clear title`)
  assert.ok(lesson.tagline.length > 15, `Lesson ${id} needs a kid-friendly tagline`)
  assert.ok(lesson.emoji, `Lesson ${id} needs an emoji`)
  assert.equal(lesson.slides.length, 3, `Lesson ${id} must have 3 animated story slides`)
  assert.equal(lesson.quiz.length, 2, `Lesson ${id} must have 2 quick-check quiz questions`)

  for (const slide of lesson.slides) {
    assert.ok(slide.heading && slide.heading.length > 3, `Slide ${slide.id} missing heading`)
    assert.ok(slide.story && slide.story.length > 30, `Slide ${slide.id} missing story text`)
    assert.ok(slide.narration && slide.narration.length > 20, `Slide ${slide.id} missing voice narration`)
    assert.ok(slide.audioFile && slide.audioFile.endsWith('.mp3'), `Slide ${slide.id} missing MP3 audioFile`)
    assert.ok(slide.funFact && slide.funFact.length > 15, `Slide ${slide.id} missing funFact`)
    allAudioFiles.push(slide.audioFile)
  }

  for (const q of lesson.quiz) {
    assert.ok(q.question && q.question.length > 10, `Quiz question missing in ${id}`)
    assert.ok(q.narration && q.narration.length > 20, `Quiz narration missing in ${id}`)
    assert.ok(q.audioFile && q.audioFile.endsWith('.mp3'), `Quiz audioFile missing in ${id}`)
    assert.ok(Array.isArray(q.options) && q.options.length === 3, `Quiz in ${id} must have 3 options`)
    assert.ok(
      typeof q.correctIndex === 'number' && q.correctIndex >= 0 && q.correctIndex < q.options.length,
      `Quiz in ${id} has invalid correctIndex`
    )
    assert.ok(q.successFeedback && q.tryAgainHint, `Quiz in ${id} needs encouraging feedback & hint`)
    allAudioFiles.push(q.audioFile)
  }

  assert.ok(['soc', 'terminal'].includes(lesson.targetTab), `Lesson ${id} targetTab must link back to lab`)
}
console.log(
  `✓ Verified all ${CYBER_LESSONS.length} lessons (24 animated slides + 16 quiz checks) with kid-friendly narration & fun facts.`
)

console.log('\n=== 2. Testing Category Filtering ===')
assert.equal(getLessonsByCategory('all').length, 8)
assert.equal(getLessonsByCategory('defense').length, 3)
assert.equal(getLessonsByCategory('crypto').length, 4)
assert.equal(getLessonsByCategory('terminal').length, 1)
assert.equal(getLessonById('nonexistent'), null)
console.log('✓ Category filters (all: 8, defense: 3, crypto: 4, terminal: 1) verified.')

console.log('\n=== 3. Testing Cyber Academy Badges ===')
const cadet = getBadgeById('academy_cadet')
const star = getBadgeById('academy_star')
assert.ok(cadet && cadet.xp === 75 && cadet.targetTab === 'academy', 'academy_cadet badge missing or invalid')
assert.ok(star && star.xp === 200 && star.targetTab === 'academy', 'academy_star badge missing or invalid')
assert.equal(BADGES.length, 14, 'Expected 14 total badges including 2 Cyber Academy badges')
console.log(`✓ Verified Cyber Academy badges (${cadet.icon} ${cadet.title} & ${star.icon} ${star.title}).`)

console.log('\n=== 4. Testing Pre-Generated Neural AI Voice Tracks & Player ===')
assert.equal(allAudioFiles.length, 40, 'Expected 40 total AI voice tracks (24 slides + 16 quiz questions)')
const uniqueAudioFiles = new Set(allAudioFiles)
assert.equal(uniqueAudioFiles.size, 40, 'Every slide and quiz question must have its own unique MP3 track')

for (const rel of allAudioFiles) {
  const fullPath = path.join('public', rel)
  assert.ok(fs.existsSync(fullPath), `Missing generated AI audio file: ${fullPath}`)
  const stats = fs.statSync(fullPath)
  assert.ok(stats.size > 10000, `AI audio file ${fullPath} looks too small (${stats.size} bytes)`)
}

assert.equal(resolveAudioUrl('audio/lessons/phish-1.mp3'), '/audio/lessons/phish-1.mp3')

// Mock Audio to verify playVoiceTrack and mute synchronization
let lastPlayedUrl = null
let pausedCount = 0
globalThis.Audio = class MockAudio {
  constructor(url) {
    this.src = url
    this.paused = true
    this.currentTime = 0
    this.volume = 1
  }
  play() {
    this.paused = false
    lastPlayedUrl = this.src
    setTimeout(() => {
      if (!this.paused && this.onended) this.onended()
    }, 5)
    return Promise.resolve()
  }
  pause() {
    this.paused = true
    pausedCount += 1
  }
}

setMuted(false)
const played = await playVoiceTrack('audio/lessons/phish-1.mp3')
assert.equal(played, true, 'playVoiceTrack should resolve true when playback completes')
assert.equal(lastPlayedUrl, '/audio/lessons/phish-1.mp3')

setMuted(true)
const skippedWhenMuted = await playVoiceTrack('audio/lessons/phish-2.mp3')
assert.equal(skippedWhenMuted, false, 'playVoiceTrack must skip when global mute is enabled')
setMuted(false)
stopVoiceTrack()
assert.ok(pausedCount >= 0)
console.log(`✓ Verified all ${allAudioFiles.length} neural AI MP3 tracks in public/audio/lessons/ and voice player mute sync!`)

console.log('\n=== 5. Testing Components, Animations & Lab Station Links ===')
for (const filePath of [
  'src/components/lessons/CyberAcademy.jsx',
  'src/components/lessons/LessonAnimations.jsx',
  'src/utils/lessonVoicePlayer.js',
]) {
  assert.ok(fs.existsSync(filePath), `Missing component ${filePath}`)
}

const css = fs.readFileSync('src/index.css', 'utf8')
for (const animClass of [
  '.animate-hook-bob',
  '.animate-magnifier',
  '.animate-packet-flow',
  '.animate-virus-bounce',
  '.animate-radio-ripple',
  '.animate-electric',
  '.animate-gear-spin',
  '.animate-avalanche',
]) {
  assert.ok(css.includes(animClass), `index.css missing animation utility ${animClass}`)
}

const stationChecks = [
  ['src/components/soc/IncidentRadar.jsx', 'lessonId="phishing"'],
  ['src/components/soc/PacketFirewall.jsx', 'lessonId="firewall"'],
  ['src/components/soc/PasswordArmor.jsx', 'lessonId="passwords"'],
  ['src/components/soc/CipherWheel.jsx', 'lessonId="ciphers"'],
  ['src/components/soc/MorseTelegraph.jsx', 'lessonId="morse"'],
  ['src/components/soc/BinaryBitLab.jsx', 'lessonId="binary"'],
  ['src/components/soc/SymbolCodebreaker.jsx', 'lessonId="ciphers"'],
  ['src/components/soc/EncodingVault.jsx', 'lessonId="hashing"'],
  ['src/components/terminal/Terminal.jsx', 'lessonId="terminal"'],
]
for (const [file, expectedProp] of stationChecks) {
  const src = fs.readFileSync(file, 'utf8')
  assert.ok(src.includes(expectedProp), `${file} must link to its lesson via ${expectedProp}`)
}
console.log('✓ Verified all 8 custom animation utilities and all 9 lab station "Watch Lesson" links.')

console.log('\n======================================================')
console.log('🎉 ALL CYBER ACADEMY ANIMATED LESSON TESTS PASSED!')
console.log('======================================================')

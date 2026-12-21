/**
 * Regenerate all Cyber Academy Neural AI voice MP3 tracks into public/audio/lessons/
 *
 * Usage:
 *   node scripts/generate-lesson-audio.mjs
 *
 * Notes:
 *   - Requires `uv` (runs a pinned version of `edge-tts` in an ephemeral environment).
 *   - Contacts Microsoft's online Edge TTS service at generation time to synthesize MP3s.
 */
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { CYBER_LESSONS } from '../src/constants/lessons.js'

const VOICE = process.env.LESSON_VOICE || 'en-US-AvaMultilingualNeural'
const RATE = process.env.LESSON_VOICE_RATE || '-3%'
const EDGE_TTS_PKG = 'edge-tts==7.4.2'

const REPO_ROOT = path.resolve(import.meta.dirname, '..')
const PUBLIC_DIR = path.resolve(REPO_ROOT, 'public')
const LESSONS_AUDIO_DIR = path.resolve(PUBLIC_DIR, 'audio', 'lessons')

function assertSafeAudioFile(relFile) {
  if (typeof relFile !== 'string' || !relFile.endsWith('.mp3')) {
    throw new Error(`Invalid audio file path: ${relFile}`)
  }
  const resolved = path.resolve(PUBLIC_DIR, relFile)
  if (!resolved.startsWith(`${LESSONS_AUDIO_DIR}${path.sep}`)) {
    throw new Error(`Refusing to write audio outside public/audio/lessons/: ${relFile}`)
  }
  return resolved
}

const filterIds = new Set(process.argv.slice(2).filter(Boolean))

const tracks = []
for (const lesson of CYBER_LESSONS) {
  for (const slide of lesson.slides) {
    if (filterIds.size === 0 || filterIds.has(slide.id) || filterIds.has(lesson.id)) {
      assertSafeAudioFile(slide.audioFile)
      tracks.push({ file: slide.audioFile, text: slide.narration })
    }
  }
  for (const quiz of lesson.quiz) {
    const baseName = path.basename(quiz.audioFile, '.mp3')
    if (filterIds.size === 0 || filterIds.has(baseName) || filterIds.has(lesson.id)) {
      assertSafeAudioFile(quiz.audioFile)
      tracks.push({ file: quiz.audioFile, text: quiz.narration })
    }
  }
}

fs.mkdirSync(LESSONS_AUDIO_DIR, { recursive: true })

const pyScript = `
import asyncio, json, os, sys, edge_tts

voice = sys.argv[1]
rate = sys.argv[2]
public_dir = os.path.realpath(sys.argv[3])
allowed_dir = os.path.realpath(os.path.join(public_dir, "audio", "lessons"))
tracks = json.loads(sys.stdin.read())
sem = asyncio.Semaphore(5)

async def gen(idx, item):
    out_path = os.path.realpath(os.path.join(public_dir, item["file"]))
    if not out_path.startswith(allowed_dir + os.sep) or not out_path.endswith(".mp3"):
        raise ValueError(f"Unsafe output path: {item['file']}")
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    async with sem:
        for attempt in range(3):
            try:
                comm = edge_tts.Communicate(item["text"], voice=voice, rate=rate)
                await comm.save(out_path)
                size = os.path.getsize(out_path)
                assert size > 5000, f"Unexpected small file: {size}"
                print(f"[{idx+1}/{len(tracks)}] {out_path} ({size//1024} KB)")
                return
            except Exception:
                if attempt == 2:
                    raise
                await asyncio.sleep(1.0)

async def main():
    await asyncio.gather(*(gen(i, t) for i, t in enumerate(tracks)))
    print(f"Generated {len(tracks)} AI voice tracks using {voice}!")

asyncio.run(main())
`

const res = spawnSync(
  'uv',
  ['run', '--with', EDGE_TTS_PKG, 'python', '-c', pyScript, VOICE, RATE, PUBLIC_DIR],
  {
    cwd: REPO_ROOT,
    input: JSON.stringify(tracks),
    stdio: ['pipe', 'inherit', 'inherit'],
  }
)

if (res.status !== 0) {
  process.exit(res.status ?? 1)
}

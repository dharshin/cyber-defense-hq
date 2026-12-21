import { useState, useEffect, useRef } from 'react'
import { Volume2, RefreshCw, ShieldCheck, Lock, Unlock, Sparkles, Zap } from 'lucide-react'
import { useAgent } from '../../context/useAgent'
import { caesarEncrypt, ALPHABET } from '../../utils/ciphers'
import { computeCyberHash, base64Encode } from '../../utils/encodings'
import { toAgentSlug } from '../../config/brandConfig'

/* ============================================================================
   1. PHISHING ANIMATION (Incident Radar)
   ============================================================================ */
function PhishingAnimation({ slideIndex }) {
  const { hqTitle, playShield, playKeyClick } = useAgent()
  const [quarantined, setQuarantined] = useState(false)

  if (slideIndex === 0) {
    return (
      <div className="relative w-full h-56 sm:h-64 flex items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-[#071525] via-[#0a1b2e] to-[#081220] border border-cyan-500/25 p-4">
        {/* Floating bubbles */}
        <div className="absolute left-8 top-6 text-2xl opacity-30 animate-float-slow">🫧</div>
        <div className="absolute right-12 bottom-8 text-xl opacity-30 animate-float">🫧</div>

        {/* Left: Sneaky Hacker Hook dropping bait */}
        <div className="relative flex items-center justify-around w-full max-w-lg gap-4">
          <div className="flex flex-col items-center">
            <div className="text-xs font-mono text-rose-300 bg-rose-500/15 border border-rose-400/35 px-2.5 py-0.5 rounded-full mb-1">
              Sneaky Hacker
            </div>
            <div className="relative flex flex-col items-center animate-hook-bob">
              <div className="w-0.5 h-8 bg-gradient-to-b from-slate-400 to-cyan-300" />
              <div className="text-2xl leading-none -mt-1">🪝</div>
              <div className="mt-1 px-3 py-2 rounded-xl bg-rose-950/90 border-2 border-rose-400/70 shadow-[0_0_24px_rgba(244,63,94,0.35)] text-center">
                <div className="text-lg">🎁 ✉️</div>
                <div className="text-[11px] font-mono font-bold text-amber-300 whitespace-nowrap">
                  FREE 10,000 STAR COINS!
                </div>
                <div className="text-[10px] font-mono text-rose-300">CLICK FAST!!</div>
              </div>
            </div>
          </div>

          {/* Animated arrow */}
          <div className="hidden sm:flex flex-col items-center text-cyan-300/70 font-mono text-xs animate-pulse">
            <span>BAIT</span>
            <span className="text-xl">⟶</span>
          </div>

          {/* Right: HQ Computer */}
          <div className="flex flex-col items-center animate-float">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-cyan-950/60 border-2 border-cyan-400/50 flex flex-col items-center justify-center px-2 text-center shadow-[0_0_24px_rgba(34,211,238,0.2)]">
              <span className="text-4xl sm:text-5xl">💻</span>
              <span className="text-[10px] font-mono font-bold text-cyan-200 mt-1 truncate max-w-full">
                {hqTitle || 'Cyber HQ'}
              </span>
            </div>
            <span className="mt-2 text-[11px] font-mono text-amber-300 bg-amber-500/15 border border-amber-400/35 px-2.5 py-0.5 rounded-full">
              ⚠️ Don&apos;t bite!
            </span>
          </div>
        </div>
      </div>
    )
  }

  if (slideIndex === 1) {
    return (
      <div className="relative w-full h-56 sm:h-64 flex flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-b from-[#081628] to-[#09101d] border border-cyan-500/25 p-4">
        {/* Fake Address under scanning magnifying glass */}
        <div className="relative w-full max-w-md rounded-2xl bg-rose-950/35 border border-rose-500/45 px-4 py-3">
          <div className="flex items-center justify-between text-[11px] font-mono text-rose-300 mb-1">
            <span>❌ FAKE SENDER</span>
            <span>Look at the weird letters!</span>
          </div>
          <div className="font-mono text-sm sm:text-base text-slate-200 break-all">
            security@bank-of-
            <span className="px-1 rounded bg-rose-500/35 text-rose-200 font-bold border border-rose-400/60">
              candyyy
            </span>
            -free
            <span className="px-1 rounded bg-rose-500/35 text-rose-200 font-bold border border-rose-400/60 ml-0.5">
              .xyz
            </span>
          </div>
          {/* Sweeping Magnifying Glass */}
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 pointer-events-none animate-magnifier">
            <span className="text-4xl drop-shadow-[0_0_12px_rgba(34,211,238,0.85)]">🔍</span>
          </div>
        </div>

        {/* Safe Address comparison */}
        <div className="w-full max-w-md rounded-2xl bg-emerald-950/35 border border-emerald-500/45 px-4 py-3 animate-pop-bounce">
          <div className="flex items-center justify-between text-[11px] font-mono text-emerald-300 mb-1">
            <span>✅ TRUSTED SCHOOL EMAIL</span>
            <span>Clean &amp; real!</span>
          </div>
          <div className="font-mono text-sm sm:text-base text-slate-100">
            mrs.smith@
            <span className="px-1.5 py-0.5 rounded bg-emerald-500/25 text-emerald-200 font-bold border border-emerald-400/50">
              school.edu
            </span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative w-full h-56 sm:h-64 flex flex-col items-center justify-center gap-4 overflow-hidden rounded-2xl bg-gradient-to-b from-[#071a26] to-[#08121f] border border-cyan-500/25 p-4">
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4 w-full max-w-lg">
        {[
          { step: '1', icon: '✋', title: 'PAUSE', sub: "Don't click!", delay: '0s' },
          { step: '2', icon: '🔍', title: 'CHECK', sub: 'Read the link', delay: '0.15s' },
          { step: '3', icon: '🛡️', title: 'ASK / LOCK', sub: 'Ask an adult!', delay: '0.3s' },
        ].map((item) => (
          <div
            key={item.step}
            style={{ animationDelay: item.delay }}
            className="animate-pop-bounce rounded-2xl bg-slate-900/90 border border-cyan-400/35 p-3 text-center flex flex-col items-center shadow-lg"
          >
            <span className="text-3xl sm:text-4xl animate-float">{item.icon}</span>
            <span className="mt-1.5 font-cyber font-bold text-xs sm:text-sm text-cyan-200">{item.title}</span>
            <span className="text-[11px] text-slate-400">{item.sub}</span>
          </div>
        ))}
      </div>

      {/* Interactive Try-It Button */}
      <button
        type="button"
        onClick={() => {
          setQuarantined((q) => !q)
          if (!quarantined) playShield?.()
          else playKeyClick?.()
        }}
        className={`tactile-key px-4 py-2 min-h-[42px] rounded-xl font-mono text-xs font-bold border flex items-center gap-2 cursor-pointer transition-all ${
          quarantined
            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 shadow-[0_0_18px_rgba(16,185,129,0.3)]'
            : 'bg-rose-500/20 border-rose-400/60 text-rose-200 hover:bg-rose-500/30'
        }`}
      >
        <ShieldCheck className="w-4 h-4" />
        <span>
          {quarantined
            ? '✅ Fake Email Safely Quarantined! (Tap to reset)'
            : 'Tap to Quarantine the Sneaky Phishing Email!'}
        </span>
      </button>
    </div>
  )
}

/* ============================================================================
   2. FIREWALL ANIMATION (Packet Firewall)
   ============================================================================ */
function FirewallAnimation({ slideIndex }) {
  const { playShield, playKeyClick } = useAgent()
  const [lockedPorts, setLockedPorts] = useState({ 22: true, 443: false, 3389: true })

  const togglePort = (port) => {
    playShield?.()
    setLockedPorts((prev) => ({ ...prev, [port]: !prev[port] }))
  }

  if (slideIndex === 0) {
    return (
      <div className="relative w-full h-56 sm:h-64 flex flex-col items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-[#071d1b] to-[#08121d] border border-emerald-500/25 p-4">
        <div className="relative w-full max-w-lg flex items-center justify-between">
          {/* Internet Cloud */}
          <div className="z-10 flex flex-col items-center">
            <div className="w-20 h-20 rounded-2xl bg-sky-500/15 border-2 border-sky-400/50 flex items-center justify-center text-4xl animate-float">
              ☁️
            </div>
            <span className="mt-1.5 text-[11px] font-mono font-bold text-sky-300">Internet</span>
          </div>

          {/* Fiber-optic highway with animated packets */}
          <div className="relative flex-1 mx-3 h-24 flex flex-col justify-center">
            <div className="h-3 rounded-full bg-slate-900 border border-emerald-500/30 animate-conveyor" />
            {[
              { emoji: '📸', label: 'Photo', delay: '0s', top: '4px' },
              { emoji: '🎮', label: 'Game', delay: '1.1s', top: '28px' },
              { emoji: '📚', label: 'Homework', delay: '2.2s', top: '52px' },
            ].map((pkt) => (
              <div
                key={pkt.label}
                style={{ animationDelay: pkt.delay, top: pkt.top }}
                className="absolute left-0 animate-packet-flow flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-400/60 text-xs font-mono font-bold text-emerald-200 shadow"
              >
                <span>{pkt.emoji}</span>
                <span className="hidden sm:inline">{pkt.label}</span>
              </div>
            ))}
          </div>

          {/* Home Server */}
          <div className="z-10 flex flex-col items-center">
            <div className="w-20 h-20 rounded-2xl bg-emerald-500/15 border-2 border-emerald-400/50 flex items-center justify-center text-4xl animate-float-slow">
              🏠
            </div>
            <span className="mt-1.5 text-[11px] font-mono font-bold text-emerald-300">Home Server</span>
          </div>
        </div>
        <div className="mt-3 text-xs font-mono text-emerald-300/90 bg-emerald-950/60 border border-emerald-500/30 px-3 py-1 rounded-full">
          📦 Tiny data envelopes zoom down fiber cables!
        </div>
      </div>
    )
  }

  if (slideIndex === 1) {
    return (
      <div className="relative w-full h-56 sm:h-64 flex flex-col items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-[#071f1a] to-[#09121e] border border-emerald-500/25 p-4">
        <div className="relative w-full max-w-lg h-36 flex items-center justify-between">
          {/* Left Source */}
          <div className="z-10 text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-700 flex items-center justify-center text-3xl">
              🌐
            </div>
            <span className="text-[10px] font-mono text-slate-400">Traffic</span>
          </div>

          {/* Traffic Lanes */}
          <div className="relative flex-1 h-full mx-2">
            {/* Top lane: Safe green packet passes RIGHT THROUGH */}
            <div className="absolute top-6 inset-x-0 h-0.5 bg-emerald-500/25" />
            <div
              style={{ animationDelay: '0s' }}
              className="absolute top-2 left-0 animate-packet-flow flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-500/25 border border-emerald-400 text-xs font-mono font-bold text-emerald-200"
            >
              <span>✅</span>
              <span>Safe</span>
            </div>

            {/* Bottom lane: Red virus bounces off the Firewall Shield! */}
            <div className="absolute bottom-8 inset-x-0 h-0.5 bg-rose-500/25" />
            <div className="absolute bottom-4 left-0 animate-virus-bounce flex items-center gap-1 px-2.5 py-1 rounded-xl bg-rose-500/25 border border-rose-400 text-xs font-mono font-bold text-rose-200">
              <span>🦠</span>
              <span>Virus!</span>
            </div>

            {/* Center Glowing Firewall Laser Shield */}
            <div className="absolute left-1/2 -translate-x-1/2 inset-y-1 flex flex-col items-center justify-center animate-shield-glow">
              <div className="w-2.5 h-full rounded-full bg-gradient-to-b from-cyan-400 via-emerald-400 to-cyan-400 shadow-[0_0_24px_rgba(16,185,129,0.9)]" />
              <div className="absolute bg-[#071b18] border-2 border-emerald-400 rounded-xl px-2 py-1 text-lg shadow-lg">
                🛡️
              </div>
            </div>
          </div>

          {/* Home Server */}
          <div className="z-10 text-center">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border-2 border-emerald-400/50 flex items-center justify-center text-3xl">
              🖥️
            </div>
            <span className="text-[10px] font-mono text-emerald-300">Protected!</span>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-[11px] font-mono">
          <span className="text-emerald-300">✅ Safe packets pass through</span>
          <span className="text-slate-600">•</span>
          <span className="text-rose-300">⚡ Red viruses bounce right off!</span>
        </div>
      </div>
    )
  }

  return (
    <div className="relative w-full h-56 sm:h-64 flex flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-b from-[#081c1d] to-[#08101c] border border-emerald-500/25 p-4">
      <div className="text-xs font-mono text-emerald-300 font-bold">
        🚪 Interactive Network Doors — Tap a Port to Lock or Unlock!
      </div>
      <div className="grid grid-cols-3 gap-3 w-full max-w-lg">
        {[
          { port: 443, name: 'Safe Web', emoji: '🌐', recommended: 'OPEN' },
          { port: 22, name: 'Admin Door', emoji: '🔑', recommended: 'LOCKED' },
          { port: 3389, name: 'Remote PC', emoji: '🖥️', recommended: 'LOCKED' },
        ].map((door) => {
          const isLocked = lockedPorts[door.port]
          return (
            <button
              key={door.port}
              type="button"
              onClick={() => {
                playKeyClick?.()
                togglePort(door.port)
              }}
              className={`tactile-key rounded-2xl p-3 border-2 flex flex-col items-center gap-1 cursor-pointer transition-all ${
                isLocked
                  ? 'bg-emerald-950/50 border-emerald-400/70 shadow-[0_0_16px_rgba(16,185,129,0.2)]'
                  : 'bg-amber-950/35 border-amber-400/60'
              }`}
            >
              <span className="text-2xl">{door.emoji}</span>
              <span className="font-mono text-xs font-bold text-white">Port {door.port}</span>
              <span className="text-[11px] text-slate-300">{door.name}</span>
              <span
                className={`mt-1 inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                  isLocked
                    ? 'bg-emerald-500/25 text-emerald-200'
                    : 'bg-amber-500/25 text-amber-200'
                }`}
              >
                {isLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                {isLocked ? 'LOCKED' : 'OPEN'}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ============================================================================
   3. PASSWORD ARMOR ANIMATION
   ============================================================================ */
const WEAK_GUESSES = ['1234', 'cat', 'dog', 'abc', '0000', 'password']
const PASS_WORDS_A = ['Purple', 'Cosmic', 'Happy', 'Turbo']
const PASS_WORDS_B = ['Rocket', 'Tiger', 'Owl', 'Panda']
const PASS_NUMS = ['42', '88', '99', '27']
const PASS_SYMS = ['!', '#', '$', '@']

function PasswordAnimation({ slideIndex }) {
  const { playSuccess, playKeyClick } = useAgent()
  const [guessIdx, setGuessIdx] = useState(0)
  const [phraseIdx, setPhraseIdx] = useState(0)

  useEffect(() => {
    if (slideIndex !== 0) return
    const t = setInterval(() => {
      setGuessIdx((i) => (i + 1) % WEAK_GUESSES.length)
    }, 520)
    return () => clearInterval(t)
  }, [slideIndex])

  if (slideIndex === 0) {
    const currentGuess = WEAK_GUESSES[guessIdx]
    const cracked = currentGuess === 'password'
    return (
      <div className="relative w-full h-56 sm:h-64 flex items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-[#23140e] to-[#0b101d] border border-amber-500/30 p-4">
        <div className="flex items-center justify-around w-full max-w-lg gap-4">
          <div className="flex flex-col items-center">
            <div className="w-20 h-20 rounded-2xl bg-rose-500/15 border-2 border-rose-400/60 flex items-center justify-center text-5xl animate-bounce">
              👾
            </div>
            <span className="mt-1.5 text-xs font-mono font-bold text-rose-300">Hacker Bot</span>
          </div>

          <div className="flex-1 max-w-[210px] rounded-2xl bg-slate-950/90 border border-rose-400/50 p-3 text-center">
            <div className="text-[10px] font-mono uppercase text-slate-400">Guessing super fast...</div>
            <div className="mt-1 font-mono text-lg sm:text-xl font-bold text-rose-300 tracking-wider">
              {currentGuess}
            </div>
            <div className="mt-1.5 text-[11px] font-mono text-amber-300">
              {cracked ? '💥 CRACKED in 0.01 sec!' : '⚡ 10,000 guesses / sec'}
            </div>
          </div>

          <div className="flex flex-col items-center">
            <div
              className={`w-20 h-20 rounded-2xl border-2 flex items-center justify-center text-4xl transition-all ${
                cracked
                  ? 'bg-rose-950/70 border-rose-400 scale-110'
                  : 'bg-amber-950/40 border-amber-500/40'
              }`}
            >
              {cracked ? '🔓' : '🪵'}
            </div>
            <span className="mt-1.5 text-xs font-mono text-amber-200">Weak Lock</span>
          </div>
        </div>
      </div>
    )
  }

  if (slideIndex === 1) {
    return (
      <div className="relative w-full h-56 sm:h-64 flex flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-b from-[#1f190c] to-[#0a111f] border border-amber-500/30 p-4">
        <div className="flex items-center gap-4 sm:gap-6">
          <div className="relative w-24 h-24 rounded-3xl bg-gradient-to-br from-amber-500/20 to-cyan-500/20 border-2 border-amber-400/70 flex items-center justify-center text-5xl animate-shield-glow">
            🤖
            <span className="absolute -top-2 -right-2 text-2xl animate-float">🛡️</span>
            <span className="absolute -bottom-2 -left-2 text-xl animate-float-slow">⚡</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              { label: '12+ Long', ex: 'Length', color: 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200' },
              { label: 'UPPERCASE', ex: 'A-Z', color: 'border-amber-400/50 bg-amber-500/15 text-amber-200' },
              { label: 'Numbers', ex: '0-9', color: 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200' },
              { label: 'Symbols', ex: '! # @', color: 'border-pink-400/50 bg-pink-500/15 text-pink-200' },
            ].map((item, idx) => (
              <div
                key={item.label}
                style={{ animationDelay: `${idx * 0.12}s` }}
                className={`animate-pop-bounce rounded-xl border px-3 py-2 text-center font-mono ${item.color}`}
              >
                <div className="text-xs font-bold">{item.label}</div>
                <div className="text-[10px] opacity-80">{item.ex}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="text-xs font-mono font-bold text-emerald-300 bg-emerald-950/60 border border-emerald-400/40 px-3.5 py-1 rounded-full">
          🏰 Iron Fortress Mode: 100+ Years to Crack!
        </div>
      </div>
    )
  }

  const w1 = PASS_WORDS_A[phraseIdx % PASS_WORDS_A.length]
  const w2 = PASS_WORDS_B[phraseIdx % PASS_WORDS_B.length]
  const num = PASS_NUMS[phraseIdx % PASS_NUMS.length]
  const sym = PASS_SYMS[phraseIdx % PASS_SYMS.length]

  return (
    <div className="relative w-full h-56 sm:h-64 flex flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-b from-[#1e170d] to-[#0a101d] border border-amber-500/30 p-4">
      <div className="text-xs font-mono text-amber-300 font-bold">
        🧱 Snap Silly Bricks Together into a Super Passphrase!
      </div>
      <div key={phraseIdx} className="flex flex-wrap items-center justify-center gap-2 animate-pop-bounce">
        <span className="px-3 py-2 rounded-xl bg-purple-500/25 border-2 border-purple-400/60 font-mono text-sm sm:text-base font-bold text-purple-200">
          {w1}
        </span>
        <span className="text-slate-400 font-bold">+</span>
        <span className="px-3 py-2 rounded-xl bg-cyan-500/25 border-2 border-cyan-400/60 font-mono text-sm sm:text-base font-bold text-cyan-200">
          {w2}
        </span>
        <span className="text-slate-400 font-bold">+</span>
        <span className="px-3 py-2 rounded-xl bg-emerald-500/25 border-2 border-emerald-400/60 font-mono text-sm sm:text-base font-bold text-emerald-200">
          {num}
        </span>
        <span className="text-slate-400 font-bold">+</span>
        <span className="px-3 py-2 rounded-xl bg-pink-500/25 border-2 border-pink-400/60 font-mono text-sm sm:text-base font-bold text-pink-200">
          {sym}
        </span>
      </div>

      <div className="font-mono text-base sm:text-lg font-bold text-white bg-slate-950/80 border border-amber-400/50 px-4 py-1.5 rounded-xl">
        🔐 {w1}
        {w2}
        {num}
        {sym}
      </div>

      <button
        type="button"
        onClick={() => {
          playKeyClick?.()
          playSuccess?.()
          setPhraseIdx((i) => i + 1)
        }}
        className="tactile-key px-4 py-2 min-h-[40px] rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/60 text-amber-200 font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer"
      >
        <RefreshCw className="w-3.5 h-3.5" />
        <span>Shuffle New Super Passphrase!</span>
      </button>
    </div>
  )
}

/* ============================================================================
   4. CAESAR CIPHER & SYMBOL CODE ANIMATION
   ============================================================================ */
function CipherAnimation({ slideIndex }) {
  const { playKeyClick } = useAgent()
  const [demoShift, setDemoShift] = useState(3)
  const samplePlain = 'CAT'
  const sampleEncrypted = caesarEncrypt(samplePlain, demoShift)

  if (slideIndex === 0) {
    return (
      <div className="relative w-full h-56 sm:h-64 flex flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-b from-[#230e29] to-[#0a101d] border border-pink-500/30 p-4">
        <div className="flex items-center justify-around w-full max-w-lg gap-3">
          <div className="rounded-2xl bg-cyan-950/60 border border-cyan-400/50 px-3.5 py-2.5 text-center animate-float">
            <div className="text-[10px] font-mono text-cyan-300">SECRET NOTE</div>
            <div className="font-mono text-base sm:text-lg font-bold text-white">HELLO</div>
          </div>

          <div className="flex flex-col items-center">
            <span className="text-3xl animate-bounce">🔒</span>
            <span className="text-[10px] font-mono text-pink-300 font-bold">KEY +3</span>
          </div>

          <div className="rounded-2xl bg-pink-950/60 border-2 border-pink-400/60 px-3.5 py-2.5 text-center shadow-[0_0_20px_rgba(244,114,182,0.28)] animate-float-slow">
            <div className="text-[10px] font-mono text-pink-300">SCRAMBLED!</div>
            <div className="font-mono text-base sm:text-lg font-bold text-pink-200">KHOOR</div>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-full bg-slate-950/80 border border-slate-700 px-3.5 py-1.5 text-xs font-mono text-slate-300">
          <span className="text-lg">🕵️</span>
          <span>Snooping Spy Drone says: &ldquo;Huh?! What does KHOOR mean?! ???&rdquo;</span>
        </div>
      </div>
    )
  }

  if (slideIndex === 1) {
    const rotationDeg = -(demoShift * (360 / 26))
    return (
      <div className="relative w-full h-56 sm:h-64 flex items-center justify-center gap-4 sm:gap-7 overflow-hidden rounded-2xl bg-gradient-to-b from-[#210f29] to-[#0b101e] border border-pink-500/30 p-4">
        {/* Mini Spinning SVG Caesar Wheel */}
        <div className="relative w-40 h-40 sm:w-44 sm:h-44 shrink-0">
          <svg viewBox="0 0 200 200" className="w-full h-full">
            {/* Outer static ring */}
            <circle cx="100" cy="100" r="92" fill="#0d1324" stroke="#22d3ee" strokeWidth="2.5" strokeOpacity="0.6" />
            {ALPHABET.split('').map((ch, i) => {
              const angle = (i * 360) / 26 - 90
              const rad = (angle * Math.PI) / 180
              const x = 100 + 78 * Math.cos(rad)
              const y = 100 + 78 * Math.sin(rad)
              return (
                <text
                  key={`o-${ch}`}
                  x={x}
                  y={y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={ch === 'A' ? '#22d3ee' : '#94a3b8'}
                  fontSize={ch === 'A' ? '12' : '9'}
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  {ch}
                </text>
              )
            })}
            {/* Inner rotating ring */}
            <g
              style={{
                transformOrigin: '100px 100px',
                transform: `rotate(${rotationDeg}deg)`,
                transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <circle cx="100" cy="100" r="62" fill="#23102d" stroke="#f472b6" strokeWidth="2.5" />
              {ALPHABET.split('').map((ch, i) => {
                const angle = (i * 360) / 26 - 90
                const rad = (angle * Math.PI) / 180
                const x = 100 + 48 * Math.cos(rad)
                const y = 100 + 48 * Math.sin(rad)
                const isTarget = i === demoShift % 26
                return (
                  <text
                    key={`i-${ch}`}
                    x={x}
                    y={y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={isTarget ? '#fdf2f8' : '#f472b6'}
                    fontSize={isTarget ? '12' : '8.5'}
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {ch}
                  </text>
                )
              })}
            </g>
            {/* Center badge */}
            <circle cx="100" cy="100" r="24" fill="#0f172a" stroke="#f472b6" strokeWidth="2" />
            <text x="100" y="96" textAnchor="middle" fill="#f472b6" fontSize="9" fontFamily="monospace">
              SHIFT
            </text>
            <text x="100" y="110" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="bold" fontFamily="monospace">
              +{demoShift}
            </text>
          </svg>
        </div>

        {/* Live Shift Readout & Interactive Spin Controls */}
        <div className="flex flex-col items-start gap-2.5">
          <div className="text-xs font-mono text-pink-300 font-bold">🎡 Spin the Wheel Live!</div>
          <div className="flex items-center gap-2 font-mono">
            <span className="px-2.5 py-1 rounded-lg bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 font-bold text-sm">
              {samplePlain}
            </span>
            <span className="text-pink-300 font-bold">⟶</span>
            <span className="px-2.5 py-1 rounded-lg bg-pink-500/25 border border-pink-400 text-pink-100 font-bold text-sm">
              {sampleEncrypted}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playKeyClick?.()
                setDemoShift((s) => (s + 25) % 26)
              }}
              className="tactile-key px-3 py-1.5 min-h-[38px] rounded-xl bg-slate-900 border border-pink-400/50 text-pink-200 font-mono text-xs font-bold cursor-pointer"
            >
              −1
            </button>
            <button
              type="button"
              onClick={() => {
                playKeyClick?.()
                setDemoShift((s) => (s + 1) % 26)
              }}
              className="tactile-key px-3 py-1.5 min-h-[38px] rounded-xl bg-pink-500/25 border border-pink-400 text-pink-100 font-mono text-xs font-bold cursor-pointer"
            >
              Spin +1 ↻
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative w-full h-56 sm:h-64 flex flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-b from-[#1e1030] to-[#0a101d] border border-purple-500/30 p-4">
      <div className="text-xs font-mono text-purple-300 font-bold">
        🔮 Spot the Repeating Symbol Clue!
      </div>
      <div className="flex items-center gap-3">
        {[
          { sym: '🦉', letter: 'W', repeat: true },
          { sym: '🚀', letter: 'O', repeat: false },
          { sym: '🦉', letter: 'W', repeat: true },
        ].map((tile, idx) => (
          <div
            key={idx}
            style={{ animationDelay: `${idx * 0.14}s` }}
            className={`animate-pop-bounce w-20 sm:w-24 rounded-2xl border-2 p-2.5 flex flex-col items-center ${
              tile.repeat
                ? 'bg-purple-500/25 border-purple-400 shadow-[0_0_18px_rgba(192,132,252,0.3)]'
                : 'bg-slate-900/90 border-slate-700'
            }`}
          >
            <span className="text-3xl animate-float">{tile.sym}</span>
            <span className="text-xs text-slate-400 my-0.5">↓</span>
            <span className="font-cyber font-bold text-lg text-white">{tile.letter}</span>
          </div>
        ))}
      </div>
      <div className="text-[11px] font-mono text-purple-200/90">
        Same owl emoji 🦉 at the start &amp; end = same letter!
      </div>
    </div>
  )
}

/* ============================================================================
   5. MORSE CODE ANIMATION
   ============================================================================ */
const SOS_SEQUENCE = [
  { sym: '.', letter: 'S', dur: 110 },
  { sym: '.', letter: 'S', dur: 110 },
  { sym: '.', letter: 'S', dur: 110 },
  { sym: '-', letter: 'O', dur: 300 },
  { sym: '-', letter: 'O', dur: 300 },
  { sym: '-', letter: 'O', dur: 300 },
  { sym: '.', letter: 'S', dur: 110 },
  { sym: '.', letter: 'S', dur: 110 },
  { sym: '.', letter: 'S', dur: 110 },
]

function MorseAnimation({ slideIndex }) {
  const { playMorseTone } = useAgent()
  const [lampOn, setLampOn] = useState(false)
  const [activeBeat, setActiveBeat] = useState(-1)
  const [isPlayingSos, setIsPlayingSos] = useState(false)
  const timersRef = useRef([])

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => clearTimeout(id))
      timersRef.current = []
    }
  }, [slideIndex])

  const triggerSosDemo = () => {
    timersRef.current.forEach((id) => clearTimeout(id))
    timersRef.current = []
    setIsPlayingSos(true)

    let offset = 0
    SOS_SEQUENCE.forEach((item, idx) => {
      const startId = setTimeout(() => {
        setLampOn(true)
        setActiveBeat(idx)
        playMorseTone?.(item.sym === '-')
      }, offset)
      const endId = setTimeout(() => {
        setLampOn(false)
      }, offset + item.dur)
      timersRef.current.push(startId, endId)
      offset += item.dur + (idx === 2 || idx === 5 ? 240 : 120)
    })

    const doneId = setTimeout(() => {
      setIsPlayingSos(false)
      setActiveBeat(-1)
    }, offset + 120)
    timersRef.current.push(doneId)
  }

  if (slideIndex === 0) {
    return (
      <div className="relative w-full h-56 sm:h-64 flex flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-b from-[#111333] to-[#080d1c] border border-indigo-500/30 p-4">
        <div className="flex items-center justify-around w-full max-w-lg">
          {/* Animated Radio Tower */}
          <div className="relative w-28 h-28 flex items-center justify-center">
            <svg viewBox="0 0 120 120" className="w-full h-full">
              <circle cx="60" cy="36" r="14" fill="none" stroke="#818cf8" strokeWidth="2.5" className="animate-radio-ripple" />
              <circle
                cx="60"
                cy="36"
                r="14"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.5"
                style={{ animationDelay: '0.7s' }}
                className="animate-radio-ripple"
              />
              <line x1="60" y1="36" x2="40" y2="105" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
              <line x1="60" y1="36" x2="80" y2="105" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
              <line x1="47" y1="78" x2="73" y2="78" stroke="#64748b" strokeWidth="2.5" />
              <line x1="52" y1="58" x2="68" y2="58" stroke="#64748b" strokeWidth="2.5" />
              <circle cx="60" cy="36" r="7" fill="#fbbf24" />
            </svg>
          </div>

          {/* Dot & Dash Visual Cards */}
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => playMorseTone?.(false)}
              className="tactile-key flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-amber-500/15 border border-amber-400/50 cursor-pointer"
            >
              <span className="w-5 h-5 rounded-full bg-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.9)]" />
              <div className="text-left font-mono">
                <div className="text-xs font-bold text-amber-200">DOT (&ldquo;Dit&rdquo;)</div>
                <div className="text-[10px] text-slate-300">Short beep — tap to hear!</div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => playMorseTone?.(true)}
              className="tactile-key flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-cyan-500/15 border border-cyan-400/50 cursor-pointer"
            >
              <span className="w-12 h-4 rounded-full bg-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.9)]" />
              <div className="text-left font-mono">
                <div className="text-xs font-bold text-cyan-200">DASH (&ldquo;Dah&rdquo;)</div>
                <div className="text-[10px] text-slate-300">Long beep — tap to hear!</div>
              </div>
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (slideIndex === 1) {
    return (
      <div className="relative w-full h-56 sm:h-64 flex flex-col items-center justify-center gap-3.5 overflow-hidden rounded-2xl bg-gradient-to-b from-[#121536] to-[#090d1b] border border-indigo-500/30 p-4">
        {/* Flashing Signal Lamp */}
        <div className="flex items-center gap-4">
          <div
            className={`w-16 h-16 rounded-full border-2 flex items-center justify-center text-3xl transition-all duration-75 ${
              lampOn
                ? 'bg-amber-300 border-amber-100 shadow-[0_0_36px_rgba(251,191,36,0.95)] scale-110'
                : 'bg-slate-900 border-indigo-400/40'
            }`}
          >
            💡
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {[
              { letter: 'S', beats: [0, 1, 2], type: 'dot' },
              { letter: 'O', beats: [3, 4, 5], type: 'dash' },
              { letter: 'S', beats: [6, 7, 8], type: 'dot' },
            ].map((grp, gi) => (
              <div key={gi} className="rounded-xl bg-slate-950/80 border border-indigo-400/35 px-3 py-2 text-center">
                <div className="font-cyber font-bold text-base text-white">{grp.letter}</div>
                <div className="flex items-center justify-center gap-1 mt-1">
                  {grp.beats.map((bIdx) => (
                    <span
                      key={bIdx}
                      className={`inline-block rounded-full transition-all ${
                        grp.type === 'dot' ? 'w-2.5 h-2.5' : 'w-5 h-2.5'
                      } ${
                        activeBeat === bIdx
                          ? 'bg-amber-300 scale-125 shadow-[0_0_10px_rgba(251,191,36,0.9)]'
                          : grp.type === 'dot'
                          ? 'bg-indigo-300/60'
                          : 'bg-cyan-300/70'
                      }`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={triggerSosDemo}
          disabled={isPlayingSos}
          className="tactile-key px-4 py-2 min-h-[42px] rounded-xl bg-indigo-500/25 hover:bg-indigo-500/35 border border-indigo-400 text-indigo-100 font-mono text-xs font-bold flex items-center gap-2 cursor-pointer disabled:opacity-60"
        >
          <Volume2 className="w-4 h-4 text-amber-300" />
          <span>{isPlayingSos ? 'Transmitting S-O-S...' : 'Tap to Beep & Flash S-O-S!'}</span>
        </button>
      </div>
    )
  }

  return (
    <div className="relative w-full h-56 sm:h-64 flex flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-b from-[#111534] to-[#080d1c] border border-indigo-500/30 p-4">
      <div className="text-xs font-mono text-indigo-300 font-bold">
        🎵 Timing Rhythm Timeline
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 font-mono">
        <div className="rounded-xl bg-amber-500/15 border border-amber-400/50 px-3 py-2 text-center animate-pop-bounce">
          <div className="h-3 w-4 mx-auto rounded-full bg-amber-300 mb-1.5" />
          <div className="text-xs font-bold text-amber-200">1 Beat</div>
          <div className="text-[10px] text-slate-300">Dot (·)</div>
        </div>
        <div
          style={{ animationDelay: '0.12s' }}
          className="rounded-xl bg-cyan-500/15 border border-cyan-400/50 px-3 py-2 text-center animate-pop-bounce"
        >
          <div className="h-3 w-12 mx-auto rounded-full bg-cyan-300 mb-1.5" />
          <div className="text-xs font-bold text-cyan-200">3 Beats</div>
          <div className="text-[10px] text-slate-300">Dash (−)</div>
        </div>
        <div
          style={{ animationDelay: '0.24s' }}
          className="rounded-xl bg-purple-500/15 border border-purple-400/50 px-3 py-2 text-center animate-pop-bounce"
        >
          <div className="text-sm font-bold text-purple-200 leading-none mb-1">/</div>
          <div className="text-xs font-bold text-purple-200">Word Space</div>
          <div className="text-[10px] text-slate-300">Separates words</div>
        </div>
      </div>
      <div className="text-xs font-mono text-slate-300 bg-slate-950/75 border border-indigo-400/30 px-3 py-1 rounded-lg">
        <span className="text-amber-300">.... ..</span> <span className="text-purple-300">/</span>{' '}
        <span className="text-cyan-300">-... --- -</span> = <strong className="text-white">HI BOT</strong>
      </div>
    </div>
  )
}

/* ============================================================================
   6. BINARY 1s & 0s ANIMATION
   ============================================================================ */
const FOUR_BIT_VALUES = [8, 4, 2, 1]

function BinaryAnimation({ slideIndex }) {
  const { playBitToggle } = useAgent()
  const [miniBits, setMiniBits] = useState([1, 0, 1, 1]) // 8 + 2 + 1 = 11

  const toggleMiniBit = (idx) => {
    setMiniBits((prev) => {
      const next = [...prev]
      next[idx] = next[idx] === 1 ? 0 : 1
      playBitToggle?.(next[idx] === 1)
      return next
    })
  }

  const miniTotal = miniBits.reduce((acc, b, i) => acc + (b ? FOUR_BIT_VALUES[i] : 0), 0)

  if (slideIndex === 0) {
    return (
      <div className="relative w-full h-56 sm:h-64 flex flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-b from-[#091c33] to-[#08101e] border border-sky-500/30 p-4">
        <svg viewBox="0 0 360 110" className="w-full max-w-md h-28">
          {/* Glowing circuit traces */}
          <path d="M 30 55 L 330 55" stroke="#0ea5e9" strokeWidth="3" strokeOpacity="0.25" fill="none" />
          <path d="M 30 55 L 330 55" stroke="#38bdf8" strokeWidth="3" fill="none" className="animate-electric" />
          {[
            { x: 75, on: true },
            { x: 145, on: false },
            { x: 215, on: true },
            { x: 285, on: false },
          ].map((node, i) => (
            <g key={i}>
              <rect
                x={node.x - 24}
                y={18}
                width="48"
                height="74"
                rx="14"
                fill={node.on ? '#082f49' : '#0f172a'}
                stroke={node.on ? '#38bdf8' : '#334155'}
                strokeWidth="2.5"
              />
              <text x={node.x} y={46} textAnchor="middle" fontSize="22">
                {node.on ? '💡' : '⚫'}
              </text>
              <text
                x={node.x}
                y={78}
                textAnchor="middle"
                fill={node.on ? '#7dd3fc' : '#64748b'}
                fontSize="16"
                fontWeight="bold"
                fontFamily="monospace"
              >
                {node.on ? '1' : '0'}
              </text>
            </g>
          ))}
        </svg>
        <div className="flex items-center gap-4 text-xs font-mono">
          <span className="px-2.5 py-1 rounded-lg bg-sky-500/20 border border-sky-400/50 text-sky-200 font-bold">
            1 = Switch ON 💡
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 font-bold">
            0 = Switch OFF ⚫
          </span>
        </div>
      </div>
    )
  }

  if (slideIndex === 1) {
    return (
      <div className="relative w-full h-56 sm:h-64 flex flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-b from-[#0a1d35] to-[#08101e] border border-sky-500/30 p-4">
        <div className="text-xs font-mono text-sky-300 font-bold">
          💡 Tap the Glowing Bulbs to Build Your Own Binary Number!
        </div>
        <div className="flex items-center gap-2.5 sm:gap-3">
          {FOUR_BIT_VALUES.map((val, idx) => {
            const isOn = miniBits[idx] === 1
            return (
              <button
                key={val}
                type="button"
                onClick={() => toggleMiniBit(idx)}
                className={`tactile-key w-16 sm:w-20 py-2.5 rounded-2xl border-2 flex flex-col items-center cursor-pointer transition-all ${
                  isOn
                    ? 'bg-sky-500/25 border-sky-300 shadow-[0_0_20px_rgba(56,189,248,0.45)]'
                    : 'bg-slate-900/90 border-slate-700 opacity-75 hover:opacity-100'
                }`}
              >
                <span className="text-[11px] font-mono font-bold text-amber-300">+{val}</span>
                <span className="text-2xl my-0.5">{isOn ? '💡' : '⚫'}</span>
                <span className={`font-mono text-sm font-bold ${isOn ? 'text-white' : 'text-slate-500'}`}>
                  {isOn ? '1' : '0'}
                </span>
              </button>
            )
          })}
        </div>
        <div className="font-mono text-sm sm:text-base font-bold text-white bg-slate-950/85 border border-sky-400/50 px-4 py-1.5 rounded-xl">
          Binary <span className="text-sky-300">{miniBits.join('')}</span> = Number{' '}
          <span className="text-amber-300 text-lg">{miniTotal}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="relative w-full h-56 sm:h-64 flex flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-b from-[#0a1d35] to-[#08101e] border border-sky-500/30 p-4">
      <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-4">
        <div className="rounded-xl bg-slate-950/90 border border-sky-400/40 px-3 py-2 text-center">
          <div className="text-[10px] font-mono text-slate-400">8-BIT BINARY</div>
          <div className="font-mono text-sm sm:text-base font-bold text-sky-300 tracking-wider">01000001</div>
          <div className="text-[10px] font-mono text-slate-400">64 + 1</div>
        </div>

        <span className="text-sky-400 text-xl font-bold animate-pulse">⟶</span>

        <div className="rounded-xl bg-amber-500/15 border border-amber-400/50 px-3 py-2 text-center">
          <div className="text-[10px] font-mono text-amber-200">ASCII NUMBER</div>
          <div className="font-cyber text-xl font-bold text-amber-300">65</div>
        </div>

        <span className="text-emerald-400 text-xl font-bold animate-pulse">⟶</span>

        <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center shadow-[0_0_24px_rgba(16,185,129,0.35)] animate-float">
          <span className="font-cyber text-3xl font-bold text-white">A</span>
        </div>
      </div>
      <div className="text-xs font-mono text-sky-200/90">
        65 = &ldquo;A&rdquo; • 66 = &ldquo;B&rdquo; • 67 = &ldquo;C&rdquo; (Hex: 41, 42, 43!)
      </div>
    </div>
  )
}

/* ============================================================================
   7. ENCODING & DIGITAL FINGERPRINT (HASHING) ANIMATION
   ============================================================================ */
function HashingAnimation({ slideIndex }) {
  const { playKeyClick, playShield } = useAgent()
  const [tampered, setTampered] = useState(false)

  const originalMsg = 'HI BOT'
  const tamperedMsg = 'HI BOX'
  const activeMsg = tampered ? tamperedMsg : originalMsg
  const activeHash = computeCyberHash(activeMsg)
  const originalHash = computeCyberHash(originalMsg)

  if (slideIndex === 0) {
    const encoded = base64Encode('HI')
    return (
      <div className="relative w-full h-56 sm:h-64 flex flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-b from-[#072126] to-[#08101c] border border-teal-500/30 p-4">
        <div className="text-xs font-mono text-teal-300 font-bold">🔄 Two-Way Encoding Belt (Reversible!)</div>
        <div className="flex items-center justify-center gap-3 sm:gap-5 w-full max-w-lg">
          <div className="rounded-xl bg-cyan-500/15 border border-cyan-400/50 px-3.5 py-2 text-center animate-float">
            <div className="text-[10px] font-mono text-cyan-300">PLAIN</div>
            <div className="font-mono text-lg font-bold text-white">HI</div>
          </div>

          <div className="flex flex-col items-center gap-1">
            <div className="text-[11px] font-mono text-teal-300">Encode ⟶</div>
            <div className="w-16 h-2.5 rounded-full bg-slate-900 border border-teal-400/40 animate-conveyor" />
            <div className="text-[11px] font-mono text-emerald-300">⟵ Decode</div>
          </div>

          <div className="rounded-xl bg-teal-500/20 border-2 border-teal-400 px-3.5 py-2 text-center animate-float-slow">
            <div className="text-[10px] font-mono text-teal-200">BASE64</div>
            <div className="font-mono text-lg font-bold text-teal-100">{encoded}</div>
          </div>
        </div>
        <div className="text-[11px] font-mono text-slate-300">
          Just like putting on a costume — you can take it right back off!
        </div>
      </div>
    )
  }

  if (slideIndex === 1) {
    return (
      <div className="relative w-full h-56 sm:h-64 flex flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-b from-[#072226] to-[#08101c] border border-teal-500/30 p-4">
        <div className="flex items-center justify-around w-full max-w-lg gap-3">
          <div className="flex flex-col items-center animate-float">
            <span className="text-3xl">🍓🍌📄</span>
            <span className="mt-1 text-xs font-mono text-slate-300">Whole File</span>
          </div>

          <span className="text-teal-400 text-xl font-bold">⟶</span>

          {/* Spinning Cyber Hash Blender */}
          <div className="relative w-24 h-24 rounded-2xl bg-teal-950/80 border-2 border-teal-400/70 flex flex-col items-center justify-center shadow-[0_0_24px_rgba(45,212,191,0.28)]">
            <div className="flex items-center gap-0.5 text-2xl">
              <span className="inline-block animate-gear-spin">⚙️</span>
              <span className="inline-block animate-gear-spin-rev text-xl">⚙️</span>
            </div>
            <span className="text-[10px] font-mono font-bold text-teal-200 mt-1">HASH BOX</span>
          </div>

          <span className="text-teal-400 text-xl font-bold">⟶</span>

          <div className="rounded-2xl bg-slate-950/90 border-2 border-emerald-400/60 px-3 py-2 text-center">
            <div className="text-xl">🧬</div>
            <div className="font-mono text-xs font-bold text-emerald-300">{originalHash}</div>
            <div className="text-[10px] font-mono text-slate-400">One-Way Only!</div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative w-full h-56 sm:h-64 flex flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-b from-[#072126] to-[#09101c] border border-teal-500/30 p-4">
      {/* Avalanche snow/spark particles when tampered */}
      {tampered && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {['12%', '28%', '46%', '64%', '80%'].map((left, i) => (
            <span
              key={left}
              style={{ left, animationDelay: `${i * 0.22}s` }}
              className="absolute top-2 text-base animate-avalanche"
            >
              ❄️
            </span>
          ))}
        </div>
      )}

      <div className="relative z-10 flex flex-col items-center gap-2.5 w-full max-w-md">
        <div className="w-full grid grid-cols-2 gap-2.5 font-mono text-center">
          <div className="rounded-xl bg-slate-950/85 border border-slate-700 p-2.5">
            <div className="text-[10px] text-slate-400">MESSAGE</div>
            <div className="text-base font-bold text-white mt-0.5">
              HI AM
              <span className={tampered ? 'text-rose-400 underline' : 'text-emerald-300'}>
                {tampered ? 'Z' : 'Y'}
              </span>
            </div>
          </div>
          <div
            className={`rounded-xl border p-2.5 transition-all ${
              tampered
                ? 'bg-rose-950/60 border-rose-400 shadow-[0_0_18px_rgba(244,63,94,0.3)]'
                : 'bg-emerald-950/50 border-emerald-400/60'
            }`}
          >
            <div className="text-[10px] text-slate-300">DIGITAL FINGERPRINT</div>
            <div className={`text-base font-bold mt-0.5 ${tampered ? 'text-rose-200' : 'text-emerald-300'}`}>
              {activeHash}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!tampered) playShield?.()
            else playKeyClick?.()
            setTampered((t) => !t)
          }}
          className={`tactile-key px-4 py-2 min-h-[42px] rounded-xl border font-mono text-xs font-bold flex items-center gap-2 cursor-pointer ${
            tampered
              ? 'bg-rose-500/20 border-rose-400 text-rose-100'
              : 'bg-teal-500/20 border-teal-400 text-teal-100 hover:bg-teal-500/30'
          }`}
        >
          <Zap className="w-4 h-4 text-amber-300" />
          <span>
            {tampered
              ? '❄️ AVALANCHE! Hash Changed! (Tap to restore Y)'
              : 'Tap to Change Just 1 Letter (Y → Z)!'}
          </span>
        </button>
      </div>
    </div>
  )
}

/* ============================================================================
   8. TERMINAL COMMAND LINE ANIMATION
   ============================================================================ */
const TYPING_DEMOS = ['ls', 'cd hq_notes', 'cat best_helper.txt', 'scan']

function TerminalAnimation({ slideIndex }) {
  const { agentName, playKeyClick } = useAgent()
  const agentSlug = toAgentSlug(agentName)
  const [cmdIdx, setCmdIdx] = useState(0)
  const [activeFolder, setActiveFolder] = useState('home') // 'home' | 'hq_notes' | 'file'

  useEffect(() => {
    if (slideIndex !== 0) return
    const t = setInterval(() => {
      setCmdIdx((i) => (i + 1) % TYPING_DEMOS.length)
    }, 1700)
    return () => clearInterval(t)
  }, [slideIndex])

  if (slideIndex === 0) {
    const cmd = TYPING_DEMOS[cmdIdx]
    return (
      <div className="relative w-full h-56 sm:h-64 flex items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-[#0b1f18] to-[#070d16] border border-violet-500/30 p-4">
        <div className="w-full max-w-md rounded-2xl bg-[#050a0e] border-2 border-emerald-500/50 shadow-[0_0_28px_rgba(16,185,129,0.2)] overflow-hidden">
          <div className="px-3 py-1.5 bg-slate-900 border-b border-slate-800 flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            <span className="ml-2 text-[10px] font-mono text-slate-400">{agentSlug}@cyber-hq:~</span>
          </div>
          <div className="p-4 font-mono text-sm space-y-2">
            <div className="text-emerald-400">
              <span className="text-cyan-400">{agentSlug}@hq:~$</span>{' '}
              <span key={cmd} className="text-white font-bold animate-fade-in">
                {cmd}
              </span>
              <span className="inline-block w-2 h-4 bg-emerald-400 ml-1 align-middle animate-cursor" />
            </div>
            <div className="text-xs text-slate-300 min-h-[38px]">
              {cmd === 'ls' && '📁 hq_notes/   📁 missions/   📄 welcome.txt'}
              {cmd === 'cd hq_notes' && '🚀 Moved into /home/agent/hq_notes/'}
              {cmd === 'cat best_helper.txt' && `💌 "Agent ${agentName} is HQ’s #1 cybersecurity co-pilot!"`}
              {cmd === 'scan' && '📡 Radar Sweep: All home defenses ONLINE!'}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (slideIndex === 1) {
    return (
      <div className="relative w-full h-56 sm:h-64 flex flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-b from-[#15112c] to-[#080d18] border border-violet-500/30 p-4">
        <div className="flex items-center gap-2 sm:gap-3 font-mono text-xs">
          <button
            type="button"
            onClick={() => {
              playKeyClick?.()
              setActiveFolder('home')
            }}
            className={`tactile-key px-3 py-1.5 rounded-xl border font-bold cursor-pointer ${
              activeFolder === 'home'
                ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                : 'bg-slate-900 border-slate-700 text-slate-300'
            }`}
          >
            1. ls
          </button>
          <button
            type="button"
            onClick={() => {
              playKeyClick?.()
              setActiveFolder('hq_notes')
            }}
            className={`tactile-key px-3 py-1.5 rounded-xl border font-bold cursor-pointer ${
              activeFolder === 'hq_notes'
                ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                : 'bg-slate-900 border-slate-700 text-slate-300'
            }`}
          >
            2. cd hq_notes
          </button>
          <button
            type="button"
            onClick={() => {
              playKeyClick?.()
              setActiveFolder('file')
            }}
            className={`tactile-key px-3 py-1.5 rounded-xl border font-bold cursor-pointer ${
              activeFolder === 'file'
                ? 'bg-pink-500/25 border-pink-400 text-pink-200'
                : 'bg-slate-900 border-slate-700 text-slate-300'
            }`}
          >
            3. cat note
          </button>
        </div>

        {/* Visual Folder Tree */}
        <div className="flex items-center justify-center gap-3 sm:gap-5 w-full max-w-md">
          <div
            className={`rounded-2xl border-2 px-3 py-2 text-center transition-all ${
              activeFolder === 'home'
                ? 'bg-emerald-500/20 border-emerald-400 scale-105'
                : 'bg-slate-900/70 border-slate-700 opacity-75'
            }`}
          >
            <div className="text-2xl">{activeFolder === 'home' ? '🤖📂' : '📂'}</div>
            <div className="text-[11px] font-mono text-white">/home/agent</div>
          </div>
          <span className="text-slate-500 font-bold">→</span>
          <div
            className={`rounded-2xl border-2 px-3 py-2 text-center transition-all ${
              activeFolder === 'hq_notes'
                ? 'bg-cyan-500/20 border-cyan-400 scale-105'
                : 'bg-slate-900/70 border-slate-700 opacity-75'
            }`}
          >
            <div className="text-2xl">{activeFolder === 'hq_notes' ? '🤖📁' : '📁'}</div>
            <div className="text-[11px] font-mono text-white">hq_notes</div>
          </div>
          <span className="text-slate-500 font-bold">→</span>
          <div
            className={`rounded-2xl border-2 px-3 py-2 text-center transition-all ${
              activeFolder === 'file'
                ? 'bg-pink-500/20 border-pink-400 scale-105'
                : 'bg-slate-900/70 border-slate-700 opacity-75'
            }`}
          >
            <div className="text-2xl">{activeFolder === 'file' ? '🐱📜' : '📄'}</div>
            <div className="text-[11px] font-mono text-white">best_helper</div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative w-full h-56 sm:h-64 flex flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-b from-[#0a1d19] to-[#080d1a] border border-violet-500/30 p-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full max-w-lg">
        {[
          { cmd: 'scan', emoji: '📡', label: 'Radar Sweep', color: 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200' },
          { cmd: 'say', emoji: '🗣️', label: 'Robot Voice', color: 'border-violet-400/50 bg-violet-500/15 text-violet-200' },
          { cmd: 'matrix', emoji: '🟢', label: 'Code Rain', color: 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200' },
          { cmd: 'coffee', emoji: '☕', label: 'HQ Secret', color: 'border-amber-400/50 bg-amber-500/15 text-amber-200' },
        ].map((tool, i) => (
          <div
            key={tool.cmd}
            style={{ animationDelay: `${i * 0.1}s` }}
            className={`animate-pop-bounce rounded-2xl border p-2.5 text-center ${tool.color}`}
          >
            <div className="text-2xl animate-float">{tool.emoji}</div>
            <div className="mt-1 font-mono text-xs font-bold text-white">{tool.cmd}</div>
            <div className="text-[10px] opacity-85">{tool.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ============================================================================
   QUIZ STAGE HEADER CELEBRATION
   ============================================================================ */
function QuizStageBanner({ emoji, title, completed }) {
  return (
    <div className="relative w-full py-6 px-4 flex flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-br from-[#171230] via-[#11192e] to-[#0a1322] border border-amber-400/40">
      <div className="text-5xl animate-float">{completed ? '🏆' : emoji}</div>
      <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-amber-300">
        <Sparkles className="w-3.5 h-3.5" />
        <span>{completed ? 'Lesson Complete!' : 'Quick Check Quiz'}</span>
      </div>
      <h3 className="font-cyber font-bold text-lg sm:text-xl text-white text-center">{title}</h3>
    </div>
  )
}

/* ============================================================================
   MAIN EXPORTED STAGE DISPATCHER
   ============================================================================ */
export default function LessonStage({ lessonId, slideIndex, lessonEmoji, lessonTitle, isQuizComplete }) {
  if (slideIndex === 3) {
    return (
      <QuizStageBanner
        emoji={lessonEmoji || '🎓'}
        title={lessonTitle || 'Quick Check'}
        completed={Boolean(isQuizComplete)}
      />
    )
  }

  switch (lessonId) {
    case 'phishing':
      return <PhishingAnimation slideIndex={slideIndex} />
    case 'firewall':
      return <FirewallAnimation slideIndex={slideIndex} />
    case 'passwords':
      return <PasswordAnimation slideIndex={slideIndex} />
    case 'ciphers':
      return <CipherAnimation slideIndex={slideIndex} />
    case 'morse':
      return <MorseAnimation slideIndex={slideIndex} />
    case 'binary':
      return <BinaryAnimation slideIndex={slideIndex} />
    case 'hashing':
      return <HashingAnimation slideIndex={slideIndex} />
    case 'terminal':
      return <TerminalAnimation slideIndex={slideIndex} />
    default:
      return <QuizStageBanner emoji={lessonEmoji || '🎓'} title={lessonTitle} completed={false} />
  }
}

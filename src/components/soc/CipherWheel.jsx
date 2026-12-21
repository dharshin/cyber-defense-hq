import { useState, useMemo, useRef } from 'react'
import {
  Binary,
  RotateCw,
  Sparkles,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Unlock,
  Lock,
  ArrowRight,
  Hand,
  Copy,
  Check,
  ArrowDown,
  Trash2,
} from 'lucide-react'
import { useAgent } from '../../context/useAgent'
import {
  ALPHABET,
  CIPHER_PUZZLES,
  caesarDecrypt,
  caesarEncrypt,
} from '../../utils/ciphers'
import MissionGuide from '../common/MissionGuide'

export default function CipherWheel() {
  const {
    agentName,
    addXp,
    playKeyClick,
    playSuccess,
    playFanfare,
    unlockBadge,
    triggerConfetti,
    solvedCiphers,
    markCipherSolved,
  } = useAgent()

  const [currentPuzzleIdx, setCurrentPuzzleIdx] = useState(() => {
    const firstUnsolved = CIPHER_PUZZLES.findIndex((p) => !solvedCiphers?.[p.id])
    return firstUnsolved >= 0 ? firstUnsolved : 0
  })
  const [shift, setShift] = useState(1)
  const [mode, setMode] = useState('puzzles') // 'puzzles' | 'sandbox'
  const [showHint, setShowHint] = useState(false)

  // Clean Sandbox State
  const [encryptInput, setEncryptInput] = useState(() => `AGENT ${(agentName || 'NOVA').toUpperCase()} ROCKS`)
  const [decryptInput, setDecryptInput] = useState('')
  const [copiedId, setCopiedId] = useState(null)

  // Smooth Pointer Drag State
  const wheelContainerRef = useRef(null)
  const [isDraggingWheel, setIsDraggingWheel] = useState(false)
  const dragRef = useRef({ lastAngle: 0, accumulatedDeg: 0, startShift: 1 })

  const currentPuzzle = CIPHER_PUZZLES[currentPuzzleIdx]
  const isSolved = Boolean(solvedCiphers?.[currentPuzzle.id])
  const solvedCount = CIPHER_PUZZLES.filter((p) => solvedCiphers?.[p.id]).length

  const liveDecoded = useMemo(
    () => caesarDecrypt(currentPuzzle.cipherText, shift),
    [currentPuzzle.cipherText, shift]
  )

  const liveEncrypted = useMemo(
    () => caesarEncrypt(encryptInput, shift),
    [encryptInput, shift]
  )

  const liveDecrypted = useMemo(
    () => caesarDecrypt(decryptInput, shift),
    [decryptInput, shift]
  )

  const isDecryptedMatch = useMemo(() => {
    const plain = encryptInput.trim()
    const dec = liveDecrypted.trim()
    return Boolean(plain && dec && plain === dec)
  }, [encryptInput, liveDecrypted])

  const handleShiftChange = (newShift) => {
    const normalized = ((((newShift - 1) % 25) + 25) % 25) + 1 // 1..25
    if (normalized === shift) return
    playKeyClick?.()
    setShift(normalized)

    if (
      mode === 'puzzles' &&
      !solvedCiphers?.[currentPuzzle.id] &&
      normalized === currentPuzzle.correctShift
    ) {
      markCipherSolved(currentPuzzle.id)
      playSuccess?.()
      playFanfare?.()
      triggerConfetti?.()
      addXp(100)
      unlockBadge?.('codebreaker')
    }
  }

  const getPointerAngle = (e) => {
    const rect = wheelContainerRef.current.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    return Math.atan2(e.clientY - cy, e.clientX - cx) * (180 / Math.PI)
  }

  const handlePointerDown = (e) => {
    if (!wheelContainerRef.current) return
    e.preventDefault()
    e.currentTarget.setPointerCapture?.(e.pointerId)
    dragRef.current = {
      lastAngle: getPointerAngle(e),
      accumulatedDeg: 0,
      startShift: shift,
    }
    setIsDraggingWheel(true)
  }

  const handlePointerMove = (e) => {
    if (!isDraggingWheel || !wheelContainerRef.current) return
    const angle = getPointerAngle(e)
    // Incremental shortest signed angle difference (-180..180) enables seamless 360+ degree spinning on iPad
    const stepDelta = ((angle - dragRef.current.lastAngle + 540) % 360) - 180
    dragRef.current.lastAngle = angle
    dragRef.current.accumulatedDeg += stepDelta

    const steps = Math.round(dragRef.current.accumulatedDeg / (360 / 26))
    const target = ((((dragRef.current.startShift - steps - 1) % 25) + 25) % 25) + 1
    if (target !== shift) {
      handleShiftChange(target)
    }
  }

  const handlePointerUp = (e) => {
    if (!isDraggingWheel) return
    setIsDraggingWheel(false)
    try {
      e.currentTarget.releasePointerCapture?.(e.pointerId)
    } catch {
      // ignore
    }
  }

  const selectPuzzle = (idx) => {
    playKeyClick?.()
    setCurrentPuzzleIdx(idx)
    setShowHint(false)
    // Reset shift away from the new puzzle's answer so it isn't accidentally instant-solved
    const next = CIPHER_PUZZLES[idx]
    if (next && !solvedCiphers?.[next.id] && shift === next.correctShift) {
      setShift(next.correctShift === 1 ? 2 : 1)
    }
  }

  const handleCopy = (text, key) => {
    if (!text) return
    playKeyClick?.()
    navigator.clipboard?.writeText(text).catch(() => {})
    setCopiedId(key)
    setTimeout(() => setCopiedId(null), 1800)
  }

  const wheelAngle = -(shift * (360 / 26))

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header Bar */}
      <div className="rounded-2xl border border-pink-500/30 bg-[#190e1e]/95 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-pink-500/15 border border-pink-400/35 text-pink-300 shrink-0">
            <Binary className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-cyber font-bold text-white">
                Cipher Decoder Wheel
              </h2>
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-pink-500/15 border border-pink-400/35 text-pink-300">
                {solvedCount} / {CIPHER_PUZZLES.length} Cracked
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              A Caesar Cipher shifts every letter in the alphabet to hide secret messages.
            </p>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 self-start sm:self-center shrink-0">
          <button
            type="button"
            onClick={() => {
              playKeyClick?.()
              setMode('puzzles')
            }}
            className={`tactile-key px-4 py-2 min-h-[42px] rounded-lg font-mono text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
              mode === 'puzzles'
                ? 'bg-pink-500/20 text-pink-200 border border-pink-400/50'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            HQ Puzzles
          </button>
          <button
            type="button"
            onClick={() => {
              playKeyClick?.()
              setMode('sandbox')
            }}
            className={`tactile-key px-4 py-2 min-h-[42px] rounded-lg font-mono text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
              mode === 'sandbox'
                ? 'bg-pink-500/20 text-pink-200 border border-pink-400/50'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            Secret Sandbox
          </button>
        </div>
      </div>

      {/* Clear Step-by-Step Guide */}
      <MissionGuide
        accent="pink"
        lessonId="ciphers"
        title={mode === 'puzzles' ? 'How to Crack Secret HQ Puzzles' : 'How to Use the Secret Sandbox'}
        steps={
          mode === 'puzzles'
            ? [
                'Look at the pink scrambled message on the right.',
                'Spin the pink wheel with your finger (or use the slider and < > buttons) while watching Live Decode.',
                'When the scrambled letters turn into real English words, you cracked the code!',
              ]
            : [
                'Type your own secret message in Box 1 and pick any Shift number on the wheel.',
                'Tap "Send to Decoder" to move your secret code into Box 2.',
                'Spin the wheel to see how the secret only unlocks at the matching Shift number!',
              ]
        }
      />

      {/* Main 2-Column Workspace (Side-by-side on iPad Portrait md: AND Landscape lg:) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-5">
        {/* Left: Interactive Caesar Wheel */}
        <div className="md:col-span-5">
          <div className="rounded-2xl border border-slate-800 bg-[#110c19] p-5 flex flex-col items-center gap-4 select-none">
            <div className="w-full flex items-center justify-between text-xs font-mono text-slate-400 pb-2 border-b border-slate-800">
              <span className="flex items-center gap-1.5 text-pink-300 font-bold">
                <RotateCw className="w-3.5 h-3.5" />
                CAESAR WHEEL
              </span>
              <span className="text-white font-bold">SHIFT +{shift}</span>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-mono text-slate-400">
              <Hand className="w-3.5 h-3.5 text-pink-400" />
              <span>Spin wheel with your finger or drag slider</span>
            </div>

            {/* Dual-Ring SVG Wheel */}
            <div
              ref={wheelContainerRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={`relative w-64 h-64 md:w-60 md:h-60 lg:w-72 lg:h-72 flex items-center justify-center touch-none select-none cursor-grab active:cursor-grabbing transition-transform ${
                isDraggingWheel ? 'scale-[1.03]' : ''
              }`}
              title="Drag to rotate the Caesar cipher wheel"
            >
              <svg viewBox="-150 -150 300 300" className="w-full h-full pointer-events-none">
                <circle r="145" fill="#0c0814" stroke="#3b1d4a" strokeWidth="2.5" />
                <circle r="104" fill="#140c20" stroke="#581c5c" strokeWidth="2" />

                {/* Outer Ring: Plaintext (Fixed) */}
                <g>
                  {ALPHABET.map((letter, i) => {
                    const angleRad = (((i * 360) / 26 - 90) * Math.PI) / 180
                    const x = 124 * Math.cos(angleRad)
                    const y = 124 * Math.sin(angleRad)
                    const isTop = i === 0
                    return (
                      <text
                        key={`outer-${letter}`}
                        x={x}
                        y={y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize={isTop ? '15' : '12.5'}
                        fontWeight="bold"
                        fill={isTop ? '#22d3ee' : '#94a3b8'}
                        fontFamily="monospace"
                      >
                        {letter}
                      </text>
                    )
                  })}
                </g>

                {/* Inner Ring: Ciphertext (Rotates) */}
                <g
                  style={{
                    transform: `rotate(${wheelAngle}deg)`,
                    transition: isDraggingWheel ? 'none' : 'transform 0.2s ease-out',
                  }}
                >
                  <circle r="97" fill="none" stroke="#f472b6" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.5" />
                  {ALPHABET.map((letter, i) => {
                    const angleRad = (((i * 360) / 26 - 90) * Math.PI) / 180
                    const x = 79 * Math.cos(angleRad)
                    const y = 79 * Math.sin(angleRad)
                    return (
                      <text
                        key={`inner-${letter}`}
                        x={x}
                        y={y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="12.5"
                        fontWeight="bold"
                        fill="#f472b6"
                        fontFamily="monospace"
                      >
                        {letter}
                      </text>
                    )
                  })}
                </g>

                {/* Center Hub */}
                <circle r="40" fill="#230e2b" stroke="#f472b6" strokeWidth="2.5" />
                <text x="0" y="-7" textAnchor="middle" dominantBaseline="central" fontSize="10" fontWeight="bold" fill="#f9a8d4" fontFamily="monospace">
                  SHIFT
                </text>
                <text x="0" y="11" textAnchor="middle" dominantBaseline="central" fontSize="20" fontWeight="bold" fill="#ffffff" fontFamily="monospace">
                  +{shift}
                </text>

                {/* Alignment Markers */}
                <polygon points="0,-145 -6,-135 6,-135" fill="#22d3ee" />
                <polygon points="0,-97 -5,-105 5,-105" fill="#f472b6" />
              </svg>
            </div>

            {/* Stepper + iPad Touch Slider */}
            <div className="w-full space-y-3 pt-2 border-t border-slate-800">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleShiftChange(shift - 1)}
                  className="tactile-key w-12 h-12 rounded-xl bg-slate-900 hover:bg-pink-950/60 border border-pink-500/40 text-pink-300 flex items-center justify-center cursor-pointer shrink-0"
                  aria-label="Decrease shift by 1"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>

                <div className="flex-1">
                  <input
                    type="range"
                    min="1"
                    max="25"
                    value={shift}
                    onChange={(e) => handleShiftChange(Number(e.target.value))}
                    className="ipad-range w-full cursor-pointer"
                    aria-label="Caesar cipher shift"
                  />
                  <div className="flex justify-between text-[11px] font-mono text-slate-500 -mt-1">
                    <span>+1</span>
                    <span>+13 (ROT-13)</span>
                    <span>+25</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleShiftChange(shift + 1)}
                  className="tactile-key w-12 h-12 rounded-xl bg-slate-900 hover:bg-pink-950/60 border border-pink-500/40 text-pink-300 flex items-center justify-center cursor-pointer shrink-0"
                  aria-label="Increase shift by 1"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </div>

              {/* Letter Mapping Preview */}
              <div className="rounded-xl bg-slate-950/80 border border-slate-800 px-3.5 py-2.5 flex items-center justify-between text-xs font-mono">
                <span className="text-slate-500 font-bold">KEY</span>
                {['A', 'B', 'C'].map((ltr, i) => (
                  <span key={ltr} className="flex items-center gap-1.5">
                    <span className="text-cyan-300 font-bold">{ltr}</span>
                    <ArrowRight className="w-3 h-3 text-slate-600" />
                    <span className="text-pink-300 font-bold">{ALPHABET[(i + shift) % 26]}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Puzzles OR Clean Sandbox */}
        <div className="md:col-span-7">
          {mode === 'puzzles' ? (
            <div className="rounded-2xl border border-slate-800 bg-[#110c19] p-5 sm:p-6 space-y-5">
              {/* Puzzle Selector Pills (44px Apple HIG Targets) */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2 flex-wrap">
                  {CIPHER_PUZZLES.map((p, idx) => {
                    const done = Boolean(solvedCiphers?.[p.id])
                    const active = idx === currentPuzzleIdx
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => selectPuzzle(idx)}
                        className={`tactile-key w-11 h-11 rounded-xl font-mono text-sm font-bold border flex items-center justify-center cursor-pointer transition-all ${
                          active
                            ? 'bg-pink-500/25 border-pink-400 text-white shadow-[0_0_12px_rgba(244,114,182,0.28)]'
                            : done
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                        title={p.title}
                      >
                        {done ? '✓' : idx + 1}
                      </button>
                    )
                  })}
                </div>
                <span className="text-xs font-mono text-slate-400">
                  From: <strong className="text-pink-300">{currentPuzzle.sender}</strong>
                </span>
              </div>

              {/* Puzzle Title + Optional Hint Toggle */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="text-xl font-cyber font-bold text-white">
                  {currentPuzzle.title}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    playKeyClick?.()
                    setShowHint((h) => !h)
                  }}
                  className="tactile-key inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-pink-300 font-mono text-xs font-bold cursor-pointer self-start sm:self-auto"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
                </button>
              </div>

              {showHint && (
                <div className="p-3.5 rounded-xl bg-pink-950/30 border border-pink-500/35 text-sm text-pink-100 leading-relaxed animate-fade-in">
                  💡 {currentPuzzle.hint}
                </div>
              )}

              {/* Scrambled Code */}
              <div className="p-4 sm:p-5 rounded-xl bg-slate-950 border border-pink-500/25 font-mono">
                <div className="text-xs uppercase text-pink-400 font-bold mb-1.5 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" />
                  Secret Scrambled Code
                </div>
                <div className="text-2xl sm:text-3xl font-bold tracking-widest text-pink-300 break-words">
                  {currentPuzzle.cipherText}
                </div>
              </div>

              {/* Live Decoded Output */}
              <div
                className={`p-4 sm:p-5 rounded-xl border-2 transition-all font-mono ${
                  liveDecoded === currentPuzzle.expectedPlain
                    ? 'border-emerald-400 bg-emerald-950/35'
                    : 'border-slate-800 bg-slate-950/70'
                }`}
              >
                <div className="flex items-center justify-between text-xs uppercase font-bold mb-1.5">
                  <span className="flex items-center gap-1.5 text-slate-300">
                    <Unlock className="w-3.5 h-3.5 text-cyan-400" />
                    Live Decode (Shift +{shift})
                  </span>
                  {liveDecoded === currentPuzzle.expectedPlain ? (
                    <span className="text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" />
                      Cracked!
                    </span>
                  ) : (
                    <span className="text-slate-500 font-normal">Keep spinning...</span>
                  )}
                </div>
                <div
                  className={`text-2xl sm:text-3xl font-bold tracking-widest break-words ${
                    liveDecoded === currentPuzzle.expectedPlain ? 'text-emerald-300' : 'text-cyan-200'
                  }`}
                >
                  {liveDecoded}
                </div>
              </div>

              {/* Solved Banner */}
              {isSolved && (
                <div className="p-4 rounded-xl border border-emerald-400/50 bg-emerald-950/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
                  <div className="flex items-center gap-3">
                    <Sparkles className="w-5 h-5 text-emerald-300 shrink-0" />
                    <div>
                      <div className="font-cyber font-bold text-sm sm:text-base text-white">
                        Secret Unlocked!
                      </div>
                      <div className="text-xs text-emerald-200">
                        You decoded "{currentPuzzle.expectedPlain}" (+100 XP)
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => selectPuzzle((currentPuzzleIdx + 1) % CIPHER_PUZZLES.length)}
                    className="tactile-key px-5 py-3 min-h-[44px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs sm:text-sm font-bold cursor-pointer shrink-0 self-start sm:self-auto"
                  >
                    Next Puzzle →
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Clean, Uncluttered 2-Step Sandbox */
            <div className="rounded-2xl border border-slate-800 bg-[#110c19] p-5 sm:p-6 space-y-5">
              {/* Box 1: Encode */}
              <div className="p-4 sm:p-5 rounded-xl bg-slate-950/80 border border-pink-500/30 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-mono font-bold uppercase text-pink-300 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" />
                    1. Encode a Secret Message
                  </span>
                  {encryptInput && (
                    <button
                      type="button"
                      onClick={() => setEncryptInput('')}
                      className="tactile-key text-xs font-mono text-slate-300 hover:text-pink-300 px-3 py-1.5 min-h-[38px] rounded-lg bg-slate-900 border border-slate-800 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Clear
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  value={encryptInput}
                  onChange={(e) => setEncryptInput(e.target.value.toUpperCase())}
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  placeholder="Type your secret message..."
                  className="w-full bg-[#130c1d] border border-pink-500/40 rounded-xl px-4 py-3 font-mono text-base text-white focus:outline-none focus:ring-2 focus:ring-pink-400"
                />

                <div className="p-3.5 rounded-xl bg-black/50 border border-slate-800 space-y-3">
                  <div className="text-[11px] font-mono uppercase text-slate-400">
                    Encoded Secret (Shift +{shift})
                  </div>
                  <div className="text-xl sm:text-2xl font-mono font-bold tracking-widest text-pink-300 break-words">
                    {liveEncrypted || '—'}
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        if (!liveEncrypted) return
                        playKeyClick?.()
                        setDecryptInput(liveEncrypted)
                      }}
                      className="tactile-key px-4 py-2.5 min-h-[44px] rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-mono text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowDown className="w-4 h-4" />
                      <span>Send to Decoder</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(liveEncrypted, 'enc')}
                      className="tactile-key px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-mono text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedId === 'enc' ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Copy Code</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Box 2: Decode */}
              <div className="p-4 sm:p-5 rounded-xl bg-slate-950/80 border border-cyan-500/30 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-bold uppercase text-cyan-300 flex items-center gap-1.5">
                    <Unlock className="w-3.5 h-3.5" />
                    2. Decode a Secret Code
                  </span>
                  {decryptInput && (
                    <button
                      type="button"
                      onClick={() => setDecryptInput('')}
                      className="tactile-key text-xs font-mono text-slate-300 hover:text-cyan-300 px-3 py-1.5 min-h-[38px] rounded-lg bg-slate-900 border border-slate-800 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Clear
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  value={decryptInput}
                  onChange={(e) => setDecryptInput(e.target.value.toUpperCase())}
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  placeholder="Paste secret code here or tap 'Send to Decoder' above..."
                  className="w-full bg-[#0b141f] border border-cyan-500/40 rounded-xl px-4 py-3 font-mono text-base text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
                />

                <div
                  className={`p-3.5 rounded-xl border transition-colors space-y-2 ${
                    isDecryptedMatch
                      ? 'bg-emerald-950/35 border-emerald-400/60'
                      : 'bg-black/50 border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono uppercase">
                    <span className="text-slate-400">Decoded Text (Shift +{shift})</span>
                    {isDecryptedMatch && (
                      <span className="text-emerald-400 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Matches Original!
                      </span>
                    )}
                  </div>
                  <div
                    className={`text-xl sm:text-2xl font-mono font-bold tracking-widest break-words ${
                      isDecryptedMatch ? 'text-emerald-300' : 'text-cyan-200'
                    }`}
                  >
                    {liveDecrypted || '—'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

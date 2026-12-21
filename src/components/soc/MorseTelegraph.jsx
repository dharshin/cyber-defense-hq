import { useState, useRef, useEffect, useMemo, useCallback } from 'react'
import {
  Radio,
  Volume2,
  Square,
  Sparkles,
  CheckCircle2,
  HelpCircle,
  Copy,
  Check,
  Trash2,
  Delete,
  Space,
  CornerDownRight,
  Zap,
} from 'lucide-react'
import { useAgent } from '../../context/useAgent'
import {
  MORSE_MAP,
  REVERSE_MORSE_MAP,
  MORSE_PUZZLES,
  textToMorse,
  morseToText,
} from '../../utils/encodings'
import MissionGuide from '../common/MissionGuide'

const CHART_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

function MorseDotsVisual({ code, size = 'md', active = false }) {
  return (
    <span className="inline-flex items-center justify-center gap-1.5">
      {code.split('').map((sym, idx) =>
        sym === '.' ? (
          <span
            key={idx}
            className={`inline-block rounded-full transition-all ${
              size === 'lg' ? 'w-3 h-3' : size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2'
            } ${
              active
                ? 'bg-amber-300 shadow-[0_0_10px_rgba(251,191,36,0.9)]'
                : 'bg-indigo-300'
            }`}
          />
        ) : (
          <span
            key={idx}
            className={`inline-block rounded-full transition-all ${
              size === 'lg' ? 'w-7 h-3' : size === 'sm' ? 'w-3.5 h-1.5' : 'w-5 h-2'
            } ${
              active
                ? 'bg-amber-300 shadow-[0_0_10px_rgba(251,191,36,0.9)]'
                : 'bg-cyan-300'
            }`}
          />
        )
      )}
    </span>
  )
}

export default function MorseTelegraph() {
  const {
    agentName,
    addXp,
    playKeyClick,
    playSuccess,
    playFanfare,
    playMorseTone,
    unlockBadge,
    triggerConfetti,
    solvedMorse,
    markMorseSolved,
  } = useAgent()

  const [mode, setMode] = useState('puzzles') // 'puzzles' | 'sandbox'
  const [currentIdx, setCurrentIdx] = useState(() => {
    const firstUnsolved = MORSE_PUZZLES.findIndex((p) => !solvedMorse?.[p.id])
    return firstUnsolved >= 0 ? firstUnsolved : 0
  })
  const [showHint, setShowHint] = useState(false)
  const [guesses, setGuesses] = useState(() => {
    const firstUnsolved = MORSE_PUZZLES.findIndex((p) => !solvedMorse?.[p.id])
    const startPuzzle = MORSE_PUZZLES[firstUnsolved >= 0 ? firstUnsolved : 0]
    return solvedMorse?.[startPuzzle.id]
      ? startPuzzle.answer.split('')
      : Array(startPuzzle.answer.length).fill('')
  })
  const [activeSlot, setActiveSlot] = useState(0)
  const [wrongSlot, setWrongSlot] = useState(null)

  // Audio playback & lamp animation
  const [isPlaying, setIsPlaying] = useState(false)
  const [lampLit, setLampLit] = useState(false)
  const [playingTokenIdx, setPlayingTokenIdx] = useState(-1)
  const timersRef = useRef([])

  // Sandbox state
  const [encodeInput, setEncodeInput] = useState(() => `HELLO ${(agentName || 'AGENT').toUpperCase()}`)
  const [copiedId, setCopiedId] = useState(null)
  const [tapBuffer, setTapBuffer] = useState('')
  const [tappedMorseHistory, setTappedMorseHistory] = useState('')

  const currentPuzzle = MORSE_PUZZLES[currentIdx]
  const isSolved = Boolean(solvedMorse?.[currentPuzzle.id])
  const solvedCount = MORSE_PUZZLES.filter((p) => solvedMorse?.[p.id]).length

  const stopPlayback = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id))
    timersRef.current = []
    setIsPlaying(false)
    setLampLit(false)
    setPlayingTokenIdx(-1)
  }, [])

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => clearTimeout(id))
      timersRef.current = []
    }
  }, [])

  const playMorseSequence = useCallback(
    (morseString, highlightTokens = false) => {
      stopPlayback()
      if (!morseString.trim()) return

      setIsPlaying(true)
      const tokens = morseString.trim().split(/\s+/)
      let cursorMs = 60
      let letterTokenIdx = 0

      tokens.forEach((token) => {
        if (token === '/') {
          cursorMs += 420
          return
        }
        const thisIdx = letterTokenIdx
        letterTokenIdx += 1

        if (highlightTokens) {
          timersRef.current.push(setTimeout(() => setPlayingTokenIdx(thisIdx), cursorMs))
        }

        token.split('').forEach((sym) => {
          if (sym !== '.' && sym !== '-') return
          const isDash = sym === '-'
          const dur = isDash ? 270 : 100

          timersRef.current.push(
            setTimeout(() => {
              setLampLit(true)
              playMorseTone?.(isDash)
            }, cursorMs)
          )
          timersRef.current.push(
            setTimeout(() => {
              setLampLit(false)
            }, cursorMs + dur)
          )
          cursorMs += dur + 115
        })

        cursorMs += 260
      })

      timersRef.current.push(
        setTimeout(() => {
          setIsPlaying(false)
          setLampLit(false)
          setPlayingTokenIdx(-1)
        }, cursorMs + 80)
      )
    },
    [playMorseTone, stopPlayback]
  )

  const selectPuzzle = (idx) => {
    stopPlayback()
    playKeyClick?.()
    setCurrentIdx(idx)
    setShowHint(false)
    setWrongSlot(null)
    const next = MORSE_PUZZLES[idx]
    if (solvedMorse?.[next.id]) {
      setGuesses(next.answer.split(''))
      setActiveSlot(0)
    } else {
      setGuesses(Array(next.answer.length).fill(''))
      setActiveSlot(0)
    }
  }

  const handleAssignLetter = (letter) => {
    if (isSolved) return
    const targetLetter = currentPuzzle.answer[activeSlot]

    if (letter === targetLetter) {
      playMorseTone?.(false)
      const nextGuesses = [...guesses]
      nextGuesses[activeSlot] = letter
      setGuesses(nextGuesses)
      setWrongSlot(null)

      // Check if puzzle is now complete
      const fullWord = nextGuesses.join('')
      if (fullWord === currentPuzzle.answer) {
        stopPlayback()
        markMorseSolved(currentPuzzle.id)
        playSuccess?.()
        playFanfare?.()
        triggerConfetti?.()
        addXp(100)
        unlockBadge?.('morse_operator')
      } else {
        // Advance to next empty slot
        const nextEmpty = nextGuesses.findIndex((g, idx) => idx > activeSlot && !g)
        const wrapEmpty = nextGuesses.findIndex((g) => !g)
        setActiveSlot(nextEmpty >= 0 ? nextEmpty : wrapEmpty >= 0 ? wrapEmpty : activeSlot)
      }
    } else {
      playKeyClick?.()
      setWrongSlot(activeSlot)
      setTimeout(() => setWrongSlot(null), 500)
    }
  }

  const sandboxEncoded = useMemo(() => textToMorse(encodeInput), [encodeInput])

  const tapPreviewLetter = useMemo(() => {
    if (!tapBuffer) return ''
    return REVERSE_MORSE_MAP[tapBuffer] || '?'
  }, [tapBuffer])

  const fullTappedMorse = useMemo(() => {
    return [tappedMorseHistory.trim(), tapBuffer].filter(Boolean).join(' ')
  }, [tappedMorseHistory, tapBuffer])

  const fullTappedDecoded = useMemo(() => morseToText(fullTappedMorse), [fullTappedMorse])

  const handleTapSymbol = (sym) => {
    if (tapBuffer.length >= 6) return
    const isDash = sym === '-'
    playMorseTone?.(isDash)
    setLampLit(true)
    setTimeout(() => setLampLit(false), isDash ? 240 : 100)
    setTapBuffer((prev) => prev + sym)
  }

  const commitTapLetter = () => {
    if (!tapBuffer) return
    playKeyClick?.()
    setTappedMorseHistory((prev) => (prev ? `${prev} ${tapBuffer}` : tapBuffer))
    setTapBuffer('')
  }

  const addTapWordSpace = () => {
    playKeyClick?.()
    if (tapBuffer) {
      setTappedMorseHistory((prev) => (prev ? `${prev} ${tapBuffer} /` : `${tapBuffer} /`))
      setTapBuffer('')
    } else if (tappedMorseHistory && !tappedMorseHistory.trim().endsWith('/')) {
      setTappedMorseHistory((prev) => `${prev.trim()} /`)
    }
  }

  const handleTapBackspace = () => {
    playKeyClick?.()
    if (tapBuffer) {
      setTapBuffer((prev) => prev.slice(0, -1))
    } else if (tappedMorseHistory) {
      const parts = tappedMorseHistory.trim().split(/\s+/)
      parts.pop()
      setTappedMorseHistory(parts.join(' '))
    }
  }

  const handleCopy = (text, key) => {
    if (!text) return
    playKeyClick?.()
    navigator.clipboard?.writeText(text).catch(() => {})
    setCopiedId(key)
    setTimeout(() => setCopiedId(null), 1800)
  }

  const activeCodeToMatch = currentPuzzle.tokens[activeSlot]?.code || ''

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header Bar */}
      <div className="rounded-2xl border border-indigo-500/30 bg-[#101228]/95 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-indigo-500/15 border border-indigo-400/35 text-indigo-300 shrink-0">
            <Radio className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-cyber font-bold text-white">
                Morse Code Telegraph
              </h2>
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-400/35 text-indigo-300">
                {solvedCount} / {MORSE_PUZZLES.length} Signals Decoded
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Secret spy radio messages sent with short Dots (•) and long Dashes (—).
            </p>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 self-start sm:self-center shrink-0">
          <button
            type="button"
            onClick={() => {
              stopPlayback()
              playKeyClick?.()
              setMode('puzzles')
            }}
            className={`tactile-key px-4 py-2 min-h-[42px] rounded-lg font-mono text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
              mode === 'puzzles'
                ? 'bg-indigo-500/20 text-indigo-200 border border-indigo-400/50'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            Radio Missions
          </button>
          <button
            type="button"
            onClick={() => {
              stopPlayback()
              playKeyClick?.()
              setMode('sandbox')
            }}
            className={`tactile-key px-4 py-2 min-h-[42px] rounded-lg font-mono text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
              mode === 'sandbox'
                ? 'bg-indigo-500/20 text-indigo-200 border border-indigo-400/50'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            Telegraph Sandbox
          </button>
        </div>
      </div>

      {/* Mission Guide */}
      <MissionGuide
        accent="indigo"
        lessonId="morse"
        title={mode === 'puzzles' ? 'How to Decode Spy Radio Signals' : 'How to Use the Telegraph Sandbox'}
        steps={
          mode === 'puzzles'
            ? [
                'Tap "Play Radio Signal" to hear the dots (short beeps) and dashes (long beeps) and watch the signal lamp blink!',
                'Look at the highlighted dot-dash group for the active letter box.',
                'Find the matching dot-dash code in the A–Z Morse Chart below and tap that letter to decode it!',
              ]
            : [
                'In Box 1, type any secret message to convert it into Morse Code and tap Play to hear it beep!',
                'In Box 2, tap the big DOT (•) and DASH (—) telegraph paddles to send your own Morse letters.',
                'Tap "Next Letter" after each letter to build a whole secret message!',
              ]
        }
      />

      {mode === 'puzzles' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5">
          {/* Left Column: Signal Lamp & Audio Receiver */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-800 bg-[#0d1022] p-5 space-y-4 h-full flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400 pb-2 border-b border-slate-800">
                  <span className="flex items-center gap-1.5 text-indigo-300 font-bold">
                    <Radio className="w-3.5 h-3.5" />
                    SPY SIGNAL LAMP
                  </span>
                  <span className="text-slate-400">680 Hz CW</span>
                </div>

                {/* Flashing Signal Bulb */}
                <div className="flex flex-col items-center justify-center py-4 gap-4">
                  <div
                    className={`w-28 h-28 rounded-full border-4 flex items-center justify-center transition-all duration-75 ${
                      lampLit
                        ? 'bg-amber-300/90 border-amber-200 shadow-[0_0_55px_rgba(251,191,36,0.95)] scale-105'
                        : 'bg-indigo-950/60 border-indigo-500/40 shadow-[inset_0_0_24px_rgba(99,102,241,0.25)]'
                    }`}
                  >
                    <Zap
                      className={`w-11 h-11 transition-colors ${
                        lampLit ? 'text-slate-950' : 'text-indigo-400/60'
                      }`}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      isPlaying
                        ? stopPlayback()
                        : playMorseSequence(currentPuzzle.morse, true)
                    }
                    className={`tactile-key px-5 py-3 min-h-[48px] rounded-xl font-mono text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer transition-all ${
                      isPlaying
                        ? 'bg-red-500/20 border border-red-400/60 text-red-200 hover:bg-red-500/30'
                        : 'bg-indigo-500 hover:bg-indigo-400 text-slate-950 shadow-[0_0_20px_rgba(99,102,241,0.35)]'
                    }`}
                  >
                    {isPlaying ? (
                      <>
                        <Square className="w-4 h-4 fill-current" />
                        <span>Stop Signal</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-4 h-4" />
                        <span>Play Radio Signal</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Raw Morse Strip */}
                <div className="rounded-xl bg-slate-950/90 border border-indigo-500/25 p-4 text-center space-y-1.5">
                  <div className="text-[11px] font-mono uppercase text-indigo-400 font-bold">
                    Incoming Transmission
                  </div>
                  <div className="font-mono text-2xl sm:text-3xl font-bold tracking-widest text-indigo-200 break-words">
                    {currentPuzzle.morse}
                  </div>
                  <p className="text-xs text-slate-400 pt-1">{currentPuzzle.story}</p>
                </div>
              </div>

              {/* Legend */}
              <div className="rounded-xl bg-slate-950/70 border border-slate-800 px-3.5 py-2.5 flex items-center justify-around text-xs font-mono text-slate-300">
                <span className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-300 inline-block" />
                  <span>Dot (.) = Short</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className="w-6 h-2.5 rounded-full bg-cyan-300 inline-block" />
                  <span>Dash (-) = Long</span>
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Letter Decoder Slots + Clickable A-Z Chart */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-800 bg-[#0d1022] p-5 sm:p-6 space-y-5">
              {/* Puzzle Selector */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2 flex-wrap">
                  {MORSE_PUZZLES.map((p, idx) => {
                    const done = Boolean(solvedMorse?.[p.id])
                    const active = idx === currentIdx
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => selectPuzzle(idx)}
                        className={`tactile-key w-11 h-11 rounded-xl font-mono text-sm font-bold border flex items-center justify-center cursor-pointer transition-all ${
                          active
                            ? 'bg-indigo-500/25 border-indigo-400 text-white shadow-[0_0_12px_rgba(99,102,241,0.3)]'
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
                  From: <strong className="text-indigo-300">{currentPuzzle.sender}</strong>
                </span>
              </div>

              {/* Title & Hint Button */}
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
                  className="tactile-key inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-indigo-300 font-mono text-xs font-bold cursor-pointer self-start sm:self-auto"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
                </button>
              </div>

              {showHint && (
                <div className="p-3.5 rounded-xl bg-indigo-950/40 border border-indigo-500/35 text-sm text-indigo-100 leading-relaxed animate-fade-in">
                  💡 {currentPuzzle.hint}
                </div>
              )}

              {/* Letter Decode Slots */}
              <div className="flex flex-wrap items-center justify-center gap-3 py-2">
                {currentPuzzle.tokens.map((tok, idx) => {
                  const filled = guesses[idx]
                  const isActive = !isSolved && activeSlot === idx
                  const isPlayingThis = playingTokenIdx === idx
                  const isWrong = wrongSlot === idx

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        playKeyClick?.()
                        setActiveSlot(idx)
                      }}
                      className={`tactile-key min-w-[82px] sm:min-w-[92px] p-3 rounded-2xl border-2 flex flex-col items-center gap-2 cursor-pointer transition-all ${
                        isWrong
                          ? 'border-red-400 bg-red-950/40'
                          : isSolved || filled
                          ? 'border-emerald-400/70 bg-emerald-950/30'
                          : isActive
                          ? 'border-indigo-400 bg-indigo-500/15 shadow-[0_0_18px_rgba(99,102,241,0.28)]'
                          : 'border-slate-800 bg-slate-950/80 hover:border-slate-600'
                      }`}
                    >
                      <MorseDotsVisual code={tok.code} active={isPlayingThis || isActive} />
                      <span className="text-[11px] font-mono text-slate-400">{tok.code}</span>
                      <div
                        className={`w-11 h-11 rounded-xl border flex items-center justify-center font-cyber text-2xl font-bold ${
                          filled
                            ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                            : isActive
                            ? 'bg-indigo-500/20 border-indigo-400/60 text-white'
                            : 'bg-slate-900 border-slate-700 text-slate-500'
                        }`}
                      >
                        {filled || '?'}
                      </div>
                    </button>
                  )
                })}
              </div>

              {wrongSlot !== null && (
                <p className="text-center text-xs font-mono text-amber-300 animate-fade-in">
                  Almost! Look closely for <span className="font-bold text-white">{activeCodeToMatch}</span> in the chart below.
                </p>
              )}

              {/* Solved Banner */}
              {isSolved ? (
                <div className="p-4 rounded-xl border border-emerald-400/50 bg-emerald-950/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
                  <div className="flex items-center gap-3">
                    <Sparkles className="w-5 h-5 text-emerald-300 shrink-0" />
                    <div>
                      <div className="font-cyber font-bold text-sm sm:text-base text-white">
                        Radio Signal Decoded!
                      </div>
                      <div className="text-xs text-emerald-200">
                        You cracked "{currentPuzzle.answer}" (+100 XP)
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => selectPuzzle((currentIdx + 1) % MORSE_PUZZLES.length)}
                    className="tactile-key px-5 py-3 min-h-[44px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs sm:text-sm font-bold cursor-pointer shrink-0 self-start sm:self-auto"
                  >
                    Next Signal →
                  </button>
                </div>
              ) : (
                /* Interactive A-Z Morse Reference & Input Chart */
                <div className="space-y-2.5 pt-2 border-t border-slate-800">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-indigo-300 font-bold uppercase">
                      Tap the matching letter for Slot #{activeSlot + 1} ({activeCodeToMatch})
                    </span>
                    <span className="text-slate-500">A–Z Morse Chart</span>
                  </div>

                  <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-7 gap-2">
                    {CHART_LETTERS.map((ltr) => {
                      const code = MORSE_MAP[ltr]
                      return (
                        <button
                          key={ltr}
                          type="button"
                          onClick={() => handleAssignLetter(ltr)}
                          className="tactile-key p-2 min-h-[54px] rounded-xl border border-slate-800 bg-slate-950/90 hover:border-indigo-400/70 hover:bg-indigo-950/40 flex flex-col items-center justify-center gap-1 cursor-pointer transition-all"
                        >
                          <span className="font-cyber text-sm font-bold text-white leading-none">
                            {ltr}
                          </span>
                          <span className="font-mono text-[11px] font-bold text-indigo-300 tracking-wider leading-none">
                            {code}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Telegraph Sandbox Mode */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-5">
          {/* Box 1: Text -> Morse Transmitter */}
          <div className="rounded-2xl border border-indigo-500/30 bg-[#0d1022] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono font-bold uppercase text-indigo-300 flex items-center gap-1.5">
                <Radio className="w-4 h-4" />
                1. Text → Morse Transmitter
              </span>
              {encodeInput && (
                <button
                  type="button"
                  onClick={() => {
                    stopPlayback()
                    setEncodeInput('')
                  }}
                  className="tactile-key text-xs font-mono text-slate-300 hover:text-indigo-300 px-3 py-1.5 min-h-[38px] rounded-lg bg-slate-900 border border-slate-800 flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear
                </button>
              )}
            </div>

            <input
              type="text"
              value={encodeInput}
              onChange={(e) => setEncodeInput(e.target.value.toUpperCase())}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="characters"
              spellCheck={false}
              placeholder="Type a secret message..."
              className="w-full bg-slate-950 border border-indigo-500/40 rounded-xl px-4 py-3 font-mono text-base text-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />

            <div className="p-4 rounded-xl bg-black/50 border border-slate-800 space-y-3">
              <div className="text-[11px] font-mono uppercase text-slate-400">
                Morse Output
              </div>
              <div className="font-mono text-xl sm:text-2xl font-bold tracking-widest text-indigo-200 break-words min-h-[2rem]">
                {sandboxEncoded || '—'}
              </div>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    isPlaying ? stopPlayback() : playMorseSequence(sandboxEncoded, false)
                  }
                  disabled={!sandboxEncoded}
                  className="tactile-key px-4 py-2.5 min-h-[44px] rounded-xl bg-indigo-500 hover:bg-indigo-400 disabled:opacity-40 text-slate-950 font-mono text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  {isPlaying ? <Square className="w-4 h-4 fill-current" /> : <Volume2 className="w-4 h-4" />}
                  <span>{isPlaying ? 'Stop' : 'Play Signal'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy(sandboxEncoded, 'morse')}
                  disabled={!sandboxEncoded}
                  className="tactile-key px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 border border-slate-700 text-slate-200 font-mono text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedId === 'morse' ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Morse</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Box 2: Interactive Dot/Dash Telegraph Key */}
          <div className="rounded-2xl border border-cyan-500/30 bg-[#0d1022] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono font-bold uppercase text-cyan-300 flex items-center gap-1.5">
                <Zap className="w-4 h-4" />
                2. Tap Your Own Telegraph Key
              </span>
              {(tapBuffer || tappedMorseHistory) && (
                <button
                  type="button"
                  onClick={() => {
                    playKeyClick?.()
                    setTapBuffer('')
                    setTappedMorseHistory('')
                  }}
                  className="tactile-key text-xs font-mono text-slate-300 hover:text-cyan-300 px-3 py-1.5 min-h-[38px] rounded-lg bg-slate-900 border border-slate-800 flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear
                </button>
              )}
            </div>

            {/* Big Tactile Dot & Dash Paddles */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleTapSymbol('.')}
                className="tactile-key min-h-[82px] rounded-2xl border-2 border-indigo-400/60 bg-indigo-500/15 hover:bg-indigo-500/25 flex flex-col items-center justify-center gap-2 cursor-pointer"
              >
                <span className="w-5 h-5 rounded-full bg-indigo-300 shadow-[0_0_12px_rgba(165,180,252,0.8)]" />
                <span className="font-cyber text-sm font-bold text-white">DOT ( . )</span>
              </button>

              <button
                type="button"
                onClick={() => handleTapSymbol('-')}
                className="tactile-key min-h-[82px] rounded-2xl border-2 border-cyan-400/60 bg-cyan-500/15 hover:bg-cyan-500/25 flex flex-col items-center justify-center gap-2 cursor-pointer"
              >
                <span className="w-12 h-4 rounded-full bg-cyan-300 shadow-[0_0_12px_rgba(103,232,249,0.8)]" />
                <span className="font-cyber text-sm font-bold text-white">DASH ( — )</span>
              </button>
            </div>

            {/* Control Row */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={commitTapLetter}
                disabled={!tapBuffer}
                className="tactile-key min-h-[44px] px-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 disabled:opacity-40 border border-emerald-400/50 text-emerald-200 font-mono text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CornerDownRight className="w-4 h-4" />
                <span>Next Letter</span>
              </button>
              <button
                type="button"
                onClick={addTapWordSpace}
                disabled={!tapBuffer && !tappedMorseHistory}
                className="tactile-key min-h-[44px] px-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 border border-slate-700 text-slate-200 font-mono text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Space className="w-4 h-4" />
                <span>Space</span>
              </button>
              <button
                type="button"
                onClick={handleTapBackspace}
                disabled={!tapBuffer && !tappedMorseHistory}
                className="tactile-key min-h-[44px] px-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 border border-slate-700 text-slate-200 font-mono text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Delete className="w-4 h-4" />
                <span>Undo</span>
              </button>
            </div>

            {/* Live Decoded Telegraph Tape */}
            <div className="p-4 rounded-xl bg-black/50 border border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">
                  Current Letter:{' '}
                  <strong className="text-indigo-300">{tapBuffer || '—'}</strong>
                </span>
                {tapBuffer && (
                  <span className="px-2 py-0.5 rounded-md bg-indigo-500/20 border border-indigo-400/40 text-white font-bold">
                    = {tapPreviewLetter}
                  </span>
                )}
              </div>
              <div className="text-xs font-mono text-slate-500 break-words">
                Morse: {fullTappedMorse || 'Tap DOT or DASH above!'}
              </div>
              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase text-cyan-400 font-bold">
                  Decoded Message
                </span>
                {fullTappedDecoded && !fullTappedDecoded.includes('?') && (
                  <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Valid Morse
                  </span>
                )}
              </div>
              <div className="font-cyber text-2xl font-bold tracking-widest text-cyan-200 break-words min-h-[2rem]">
                {fullTappedDecoded || '—'}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

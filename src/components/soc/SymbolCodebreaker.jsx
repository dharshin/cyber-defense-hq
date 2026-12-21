import { useState, useMemo, useEffect, useCallback } from 'react'
import {
  KeyRound,
  Sparkles,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Delete,
  Copy,
  Check,
  Trash2,
  CheckCircle2,
} from 'lucide-react'
import { useAgent } from '../../context/useAgent'
import {
  CRYPTOGRAM_PUZZLES,
  SYMBOL_ALPHABET,
  encodeToSymbols,
} from '../../utils/encodings'
import MissionGuide from '../common/MissionGuide'

const KEYBOARD_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

function buildInitialMapping(puzzle, alreadySolved) {
  const map = {}
  for (const [letter, sym] of Object.entries(puzzle.symbolMap)) {
    if (alreadySolved || puzzle.starterClues.includes(letter)) {
      map[sym] = letter
    }
  }
  return map
}

function getFirstUnsolvedSymbol(puzzle, mapping) {
  for (const ch of puzzle.plainText) {
    if (ch === ' ') continue
    const sym = puzzle.symbolMap[ch]
    if (sym && !mapping[sym]) return sym
  }
  return null
}

export default function SymbolCodebreaker() {
  const {
    agentName,
    addXp,
    playKeyClick,
    playSuccess,
    playFanfare,
    unlockBadge,
    triggerConfetti,
    solvedCryptograms,
    markCryptogramSolved,
  } = useAgent()

  const [mode, setMode] = useState('puzzles') // 'puzzles' | 'sandbox'
  const [currentIdx, setCurrentIdx] = useState(() => {
    const firstUnsolved = CRYPTOGRAM_PUZZLES.findIndex((p) => !solvedCryptograms?.[p.id])
    return firstUnsolved >= 0 ? firstUnsolved : 0
  })

  const currentPuzzle = CRYPTOGRAM_PUZZLES[currentIdx]
  const isSolved = Boolean(solvedCryptograms?.[currentPuzzle.id])
  const solvedCount = CRYPTOGRAM_PUZZLES.filter((p) => solvedCryptograms?.[p.id]).length

  const [symbolGuesses, setSymbolGuesses] = useState(() =>
    buildInitialMapping(currentPuzzle, Boolean(solvedCryptograms?.[currentPuzzle.id]))
  )
  const [lockedSymbols, setLockedSymbols] = useState(() => {
    const set = new Set()
    for (const clueLetter of currentPuzzle.starterClues) {
      if (currentPuzzle.symbolMap[clueLetter]) {
        set.add(currentPuzzle.symbolMap[clueLetter])
      }
    }
    return set
  })
  const [selectedSymbol, setSelectedSymbol] = useState(() =>
    getFirstUnsolvedSymbol(
      currentPuzzle,
      buildInitialMapping(currentPuzzle, Boolean(solvedCryptograms?.[currentPuzzle.id]))
    )
  )
  const [showHint, setShowHint] = useState(false)
  const [feedbackMsg, setFeedbackMsg] = useState('')

  // Sandbox state
  const [sandboxInput, setSandboxInput] = useState(() => `${(agentName || 'AGENT').toUpperCase()} IS A SUPER SPY`)
  const [copied, setCopied] = useState(false)

  const reverseSymbolMap = useMemo(() => {
    const rev = {}
    for (const [letter, sym] of Object.entries(currentPuzzle.symbolMap)) {
      rev[sym] = letter
    }
    return rev
  }, [currentPuzzle])

  const selectPuzzle = (idx) => {
    playKeyClick?.()
    const next = CRYPTOGRAM_PUZZLES[idx]
    const alreadyDone = Boolean(solvedCryptograms?.[next.id])
    const initMap = buildInitialMapping(next, alreadyDone)
    const clues = new Set()
    for (const clueLetter of next.starterClues) {
      if (next.symbolMap[clueLetter]) clues.add(next.symbolMap[clueLetter])
    }
    setCurrentIdx(idx)
    setSymbolGuesses(initMap)
    setLockedSymbols(clues)
    setSelectedSymbol(getFirstUnsolvedSymbol(next, initMap))
    setShowHint(false)
    setFeedbackMsg('')
  }

  const checkSolvedAndCelebrate = useCallback(
    (nextMap) => {
      const decoded = currentPuzzle.plainText
        .split('')
        .map((ch) => (ch === ' ' ? ' ' : nextMap[currentPuzzle.symbolMap[ch]] || '_'))
        .join('')

      if (decoded === currentPuzzle.plainText) {
        if (!solvedCryptograms?.[currentPuzzle.id]) {
          markCryptogramSolved(currentPuzzle.id)
          playSuccess?.()
          playFanfare?.()
          triggerConfetti?.()
          addXp(125)
          unlockBadge?.('symbol_sleuth')
        }
        setSelectedSymbol(null)
        setFeedbackMsg('')
        return true
      }
      return false
    },
    [
      addXp,
      currentPuzzle,
      markCryptogramSolved,
      playFanfare,
      playSuccess,
      solvedCryptograms,
      triggerConfetti,
      unlockBadge,
    ]
  )

  const handlePickLetter = useCallback(
    (letter) => {
      if (isSolved || !selectedSymbol || lockedSymbols.has(selectedSymbol)) return
      playKeyClick?.()
      setFeedbackMsg('')

      // Prevent assigning a letter that is already locked as a starter clue for a different symbol
      const lockedConflict = Object.entries(symbolGuesses).find(
        ([sym, assigned]) => assigned === letter && sym !== selectedSymbol && lockedSymbols.has(sym)
      )
      if (lockedConflict) {
        setFeedbackMsg(`"${letter}" is already a locked clue for ${lockedConflict[0]}! Try another letter.`)
        return
      }

      const nextMap = { ...symbolGuesses }
      // Remove duplicate assignment on other unlocked symbols so every symbol maps to a unique letter
      for (const [sym, assigned] of Object.entries(nextMap)) {
        if (assigned === letter && sym !== selectedSymbol && !lockedSymbols.has(sym)) {
          delete nextMap[sym]
        }
      }
      nextMap[selectedSymbol] = letter
      setSymbolGuesses(nextMap)

      const justSolved = checkSolvedAndCelebrate(nextMap)
      if (!justSolved) {
        // Move focus to next empty symbol
        const nextEmpty = getFirstUnsolvedSymbol(currentPuzzle, nextMap)
        if (nextEmpty) {
          setSelectedSymbol(nextEmpty)
        } else {
          setFeedbackMsg('All tiles filled! Double-check any letter that looks misspelled, or tap "Reveal 1 Clue".')
        }
      }
    },
    [
      checkSolvedAndCelebrate,
      currentPuzzle,
      isSolved,
      lockedSymbols,
      playKeyClick,
      selectedSymbol,
      symbolGuesses,
    ]
  )

  const handleClearSelected = useCallback(() => {
    if (isSolved || !selectedSymbol || lockedSymbols.has(selectedSymbol)) return
    playKeyClick?.()
    setSymbolGuesses((prev) => {
      const next = { ...prev }
      delete next[selectedSymbol]
      return next
    })
    setFeedbackMsg('')
  }, [isSolved, lockedSymbols, playKeyClick, selectedSymbol])

  const handleRevealOneClue = () => {
    if (isSolved) return
    // Find either the selected symbol (if wrong or empty) or the first uncracked symbol
    let targetSym = null
    if (selectedSymbol && symbolGuesses[selectedSymbol] !== reverseSymbolMap[selectedSymbol]) {
      targetSym = selectedSymbol
    } else {
      for (const ch of currentPuzzle.plainText) {
        if (ch === ' ') continue
        const sym = currentPuzzle.symbolMap[ch]
        if (symbolGuesses[sym] !== ch) {
          targetSym = sym
          break
        }
      }
    }
    if (!targetSym) return

    const correctLetter = reverseSymbolMap[targetSym]
    playSuccess?.()
    const nextMap = { ...symbolGuesses }
    for (const [sym, assigned] of Object.entries(nextMap)) {
      if (assigned === correctLetter && sym !== targetSym) {
        delete nextMap[sym]
      }
    }
    nextMap[targetSym] = correctLetter
    const nextLocked = new Set(lockedSymbols)
    nextLocked.add(targetSym)
    setLockedSymbols(nextLocked)
    setSymbolGuesses(nextMap)
    setFeedbackMsg(`Clue revealed: ${targetSym} = "${correctLetter}"!`)

    const justSolved = checkSolvedAndCelebrate(nextMap)
    if (!justSolved) {
      setSelectedSymbol(getFirstUnsolvedSymbol(currentPuzzle, nextMap))
    }
  }

  const handleResetPuzzle = () => {
    playKeyClick?.()
    const initMap = buildInitialMapping(currentPuzzle, false)
    const clues = new Set()
    for (const clueLetter of currentPuzzle.starterClues) {
      if (currentPuzzle.symbolMap[clueLetter]) clues.add(currentPuzzle.symbolMap[clueLetter])
    }
    setSymbolGuesses(initMap)
    setLockedSymbols(clues)
    setSelectedSymbol(getFirstUnsolvedSymbol(currentPuzzle, initMap))
    setFeedbackMsg('')
  }

  // Optional physical keyboard support for desktop & iPad Magic Keyboard
  useEffect(() => {
    if (mode !== 'puzzles' || isSolved) return
    const onKeyDown = (e) => {
      if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return
      if (/^[a-zA-Z]$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault()
        handlePickLetter(e.key.toUpperCase())
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault()
        handleClearSelected()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleClearSelected, handlePickLetter, isSolved, mode])

  const usedLetters = useMemo(() => new Set(Object.values(symbolGuesses)), [symbolGuesses])

  const words = useMemo(() => currentPuzzle.plainText.split(' '), [currentPuzzle.plainText])

  // Sandbox derived values
  const sandboxEncoded = useMemo(() => encodeToSymbols(sandboxInput), [sandboxInput])
  const sandboxKeyEntries = useMemo(() => {
    const seen = new Set()
    const list = []
    for (const ch of sandboxInput.toUpperCase()) {
      if (SYMBOL_ALPHABET[ch] && !seen.has(ch)) {
        seen.add(ch)
        list.push({ letter: ch, symbol: SYMBOL_ALPHABET[ch] })
      }
    }
    return list
  }, [sandboxInput])

  const handleCopySymbols = () => {
    if (!sandboxEncoded) return
    playKeyClick?.()
    navigator.clipboard?.writeText(sandboxEncoded).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header Bar */}
      <div className="rounded-2xl border border-purple-500/30 bg-[#170f28]/95 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-purple-500/15 border border-purple-400/35 text-purple-300 shrink-0">
            <KeyRound className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-cyber font-bold text-white">
                Symbol Codebreaker
              </h2>
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-400/35 text-purple-300">
                {solvedCount} / {CRYPTOGRAM_PUZZLES.length} Cracked
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Detective substitution puzzles where every secret symbol stands for one letter!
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
                ? 'bg-purple-500/20 text-purple-200 border border-purple-400/50'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            Detective Puzzles
          </button>
          <button
            type="button"
            onClick={() => {
              playKeyClick?.()
              setMode('sandbox')
            }}
            className={`tactile-key px-4 py-2 min-h-[42px] rounded-lg font-mono text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
              mode === 'sandbox'
                ? 'bg-purple-500/20 text-purple-200 border border-purple-400/50'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            Make Symbol Code
          </button>
        </div>
      </div>

      {/* Mission Guide */}
      <MissionGuide
        accent="purple"
        lessonId="ciphers"
        title={mode === 'puzzles' ? 'How to Crack a Substitution Cryptogram' : 'How to Make Secret Symbol Codes'}
        steps={
          mode === 'puzzles'
            ? [
                'Every matching symbol stands for the exact same letter everywhere in the message!',
                'Tap any glowing symbol tile to highlight every copy of that symbol in the puzzle.',
                'Tap a letter on the A–Z keyboard (or type!) to test your guess. Stuck? Tap "Reveal 1 Clue"!',
              ]
            : [
                'Type any secret message into the box below to disguise every letter as a glowing cyber symbol.',
                'Check the Secret Symbol Key Card to see which symbol matches each letter.',
                'Copy the symbol code and challenge friends or family to crack your message!',
              ]
        }
      />

      {mode === 'puzzles' ? (
        <div className="rounded-2xl border border-slate-800 bg-[#110d20] p-5 sm:p-6 space-y-5">
          {/* Puzzle Selector Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2 flex-wrap">
              {CRYPTOGRAM_PUZZLES.map((p, idx) => {
                const done = Boolean(solvedCryptograms?.[p.id])
                const active = idx === currentIdx
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => selectPuzzle(idx)}
                    className={`tactile-key w-11 h-11 rounded-xl font-mono text-sm font-bold border flex items-center justify-center cursor-pointer transition-all ${
                      active
                        ? 'bg-purple-500/25 border-purple-400 text-white shadow-[0_0_12px_rgba(168,85,247,0.3)]'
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

            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="px-2.5 py-1 rounded-lg bg-purple-500/15 border border-purple-500/30 text-purple-300 font-bold">
                {currentPuzzle.difficulty}
              </span>
              <span className="text-slate-400">
                From: <strong className="text-purple-200">{currentPuzzle.sender}</strong>
              </span>
            </div>
          </div>

          {/* Title & Detective Helpers */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-xl font-cyber font-bold text-white">
              {currentPuzzle.title}
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              {!isSolved && (
                <>
                  <button
                    type="button"
                    onClick={handleRevealOneClue}
                    className="tactile-key inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/45 text-amber-200 font-mono text-xs font-bold cursor-pointer"
                  >
                    <Lightbulb className="w-4 h-4" />
                    <span>Reveal 1 Clue</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetPuzzle}
                    className="tactile-key inline-flex items-center gap-1.5 px-3 py-2.5 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-mono text-xs font-bold cursor-pointer"
                    title="Reset your guesses"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span className="hidden sm:inline">Reset</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  playKeyClick?.()
                  setShowHint((h) => !h)
                }}
                className="tactile-key inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-purple-300 font-mono text-xs font-bold cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" />
                <span>{showHint ? 'Hide Hint' : 'Story Hint'}</span>
              </button>
            </div>
          </div>

          {showHint && (
            <div className="p-3.5 rounded-xl bg-purple-950/40 border border-purple-500/35 text-sm text-purple-100 leading-relaxed animate-fade-in">
              💡 {currentPuzzle.hint}
            </div>
          )}

          {/* Coded Symbol Word Tiles */}
          <div className="p-4 sm:p-6 rounded-2xl bg-slate-950/90 border border-purple-500/25 flex flex-wrap items-center justify-center gap-x-8 gap-y-5">
            {words.map((word, wIdx) => (
              <div key={wIdx} className="flex items-center gap-2 sm:gap-2.5 flex-wrap justify-center">
                {word.split('').map((letter, lIdx) => {
                  const sym = currentPuzzle.symbolMap[letter]
                  const guessed = symbolGuesses[sym] || ''
                  const isClue = lockedSymbols.has(sym)
                  const isSelected = !isSolved && selectedSymbol === sym

                  return (
                    <button
                      key={`${wIdx}-${lIdx}`}
                      type="button"
                      disabled={isSolved || isClue}
                      onClick={() => {
                        playKeyClick?.()
                        setSelectedSymbol(sym)
                      }}
                      className={`tactile-key w-14 sm:w-16 py-2.5 px-1.5 rounded-2xl border-2 flex flex-col items-center gap-1.5 transition-all ${
                        isSolved
                          ? 'border-emerald-400/70 bg-emerald-950/35 cursor-default'
                          : isClue
                          ? 'border-cyan-500/45 bg-cyan-950/25 cursor-default'
                          : isSelected
                          ? 'border-purple-400 bg-purple-500/25 shadow-[0_0_20px_rgba(168,85,247,0.38)] scale-105 cursor-pointer'
                          : guessed
                          ? 'border-purple-500/40 bg-slate-900/90 hover:border-purple-300 cursor-pointer'
                          : 'border-slate-800 bg-slate-900/70 hover:border-purple-400/60 cursor-pointer'
                      }`}
                    >
                      <span className="text-2xl sm:text-3xl leading-none select-none">{sym}</span>
                      <div
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center font-cyber text-xl font-bold ${
                          isSolved
                            ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                            : isClue
                            ? 'bg-cyan-500/15 border-cyan-400/40 text-cyan-200'
                            : isSelected
                            ? 'bg-purple-500/30 border-purple-300 text-white'
                            : guessed
                            ? 'bg-slate-950 border-purple-500/40 text-purple-200'
                            : 'bg-slate-950 border-slate-700 text-slate-500'
                        }`}
                      >
                        {guessed || '?'}
                      </div>
                      <span className="text-[9px] font-mono uppercase tracking-wider text-slate-500">
                        {isClue ? 'CLUE' : isSelected ? 'ACTIVE' : 'TAP'}
                      </span>
                    </button>
                  )
                })}
              </div>
            ))}
          </div>

          {feedbackMsg && !isSolved && (
            <div className="p-3 rounded-xl bg-amber-950/35 border border-amber-500/35 text-xs sm:text-sm font-mono text-amber-200 text-center animate-fade-in">
              {feedbackMsg}
            </div>
          )}

          {/* Solved Banner OR A-Z Tactile Keyboard */}
          {isSolved ? (
            <div className="p-4 rounded-xl border border-emerald-400/50 bg-emerald-950/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
              <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-emerald-300 shrink-0" />
                <div>
                  <div className="font-cyber font-bold text-sm sm:text-base text-white">
                    Cryptogram Solved! (+125 XP)
                  </div>
                  <div className="text-xs sm:text-sm text-emerald-200">
                    Decoded secret: "{currentPuzzle.plainText}"
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => selectPuzzle((currentIdx + 1) % CRYPTOGRAM_PUZZLES.length)}
                className="tactile-key px-5 py-3 min-h-[44px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs sm:text-sm font-bold cursor-pointer shrink-0 self-start sm:self-center"
              >
                Next Cryptogram →
              </button>
            </div>
          ) : (
            <div className="space-y-3 pt-2 border-t border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <span className="text-purple-200 font-bold">
                  {selectedSymbol
                    ? `Pick the letter for symbol ${selectedSymbol} (updates every ${selectedSymbol} tile!):`
                    : 'Tap any symbol tile above to guess its letter!'}
                </span>
                {selectedSymbol && symbolGuesses[selectedSymbol] && !lockedSymbols.has(selectedSymbol) && (
                  <button
                    type="button"
                    onClick={handleClearSelected}
                    className="tactile-key px-3 py-1.5 min-h-[36px] rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Delete className="w-3.5 h-3.5" />
                    <span>Clear {selectedSymbol}</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-7 sm:grid-cols-9 md:grid-cols-13 gap-1.5 sm:gap-2">
                {KEYBOARD_LETTERS.map((ltr) => {
                  const isUsed = usedLetters.has(ltr)
                  const isSelectedLetter = selectedSymbol && symbolGuesses[selectedSymbol] === ltr
                  return (
                    <button
                      key={ltr}
                      type="button"
                      disabled={!selectedSymbol}
                      onClick={() => handlePickLetter(ltr)}
                      className={`tactile-key min-h-[46px] rounded-xl font-cyber text-base font-bold border flex items-center justify-center cursor-pointer transition-all ${
                        isSelectedLetter
                          ? 'bg-purple-500 border-purple-300 text-white'
                          : isUsed
                          ? 'bg-slate-900/50 border-slate-800 text-slate-500 hover:text-slate-200 hover:border-slate-600'
                          : 'bg-slate-950 border-slate-700 text-white hover:border-purple-400 hover:bg-purple-950/40'
                      }`}
                    >
                      {ltr}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Make Your Own Symbol Code Sandbox */
        <div className="rounded-2xl border border-purple-500/30 bg-[#110d20] p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold uppercase text-purple-300">
              Type Your Secret Message
            </span>
            {sandboxInput && (
              <button
                type="button"
                onClick={() => setSandboxInput('')}
                className="tactile-key text-xs font-mono text-slate-300 hover:text-purple-300 px-3 py-1.5 min-h-[38px] rounded-lg bg-slate-900 border border-slate-800 flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
          </div>

          <input
            type="text"
            value={sandboxInput}
            onChange={(e) => setSandboxInput(e.target.value.toUpperCase())}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder="Type a secret phrase to share..."
            className="w-full bg-slate-950 border border-purple-500/40 rounded-xl px-4 py-3 font-mono text-base text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
          />

          <div className="p-5 rounded-xl bg-black/50 border border-purple-500/25 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase text-purple-300 font-bold">
                Encoded Symbol Cipher
              </span>
              <button
                type="button"
                onClick={handleCopySymbols}
                disabled={!sandboxEncoded}
                className="tactile-key px-4 py-2 min-h-[40px] rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-300" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy Symbols</span>
                  </>
                )}
              </button>
            </div>
            <div className="text-2xl sm:text-3xl leading-relaxed tracking-wider break-words min-h-[2.5rem]">
              {sandboxEncoded || '—'}
            </div>
          </div>

          {/* Secret Symbol Key Card */}
          {sandboxKeyEntries.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span className="uppercase font-bold text-cyan-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Secret Key Card ({sandboxKeyEntries.length} symbols used)
                </span>
                <span>Share only a few as starter clues!</span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 gap-2">
                {sandboxKeyEntries.map(({ letter, symbol }) => (
                  <div
                    key={letter}
                    className="p-2.5 rounded-xl bg-slate-950/90 border border-slate-800 flex items-center justify-center gap-2 font-mono"
                  >
                    <span className="text-xl">{symbol}</span>
                    <span className="text-slate-600">=</span>
                    <span className="font-cyber font-bold text-white">{letter}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

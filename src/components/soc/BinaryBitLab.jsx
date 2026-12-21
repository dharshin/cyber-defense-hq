import { useState, useMemo } from 'react'
import {
  Cpu,
  Sparkles,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Copy,
  Check,
  ArrowDown,
  Trash2,
  Lightbulb,
} from 'lucide-react'
import { useAgent } from '../../context/useAgent'
import {
  BIT_VALUES,
  BINARY_PUZZLES,
  bitsToByte,
  byteToBits,
  byteToHex,
  textToBinary,
  binaryToText,
  textToHex,
  hexToText,
} from '../../utils/encodings'
import MissionGuide from '../common/MissionGuide'

const ASCII_REFERENCE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((ch) => {
  const dec = ch.charCodeAt(0)
  return {
    char: ch,
    dec,
    hex: byteToHex(dec),
    bin: dec.toString(2).padStart(8, '0'),
  }
})

export default function BinaryBitLab() {
  const {
    agentName,
    addXp,
    playKeyClick,
    playSuccess,
    playFanfare,
    playBitToggle,
    unlockBadge,
    triggerConfetti,
    solvedBinary,
    markBinarySolved,
  } = useAgent()

  const [mode, setMode] = useState('puzzles') // 'puzzles' | 'sandbox'
  const [currentIdx, setCurrentIdx] = useState(() => {
    const firstUnsolved = BINARY_PUZZLES.findIndex((p) => !solvedBinary?.[p.id])
    return firstUnsolved >= 0 ? firstUnsolved : 0
  })
  const [showHint, setShowHint] = useState(false)
  const [showAsciiTable, setShowAsciiTable] = useState(false)

  // 8-bit switchboard state
  const [bits, setBits] = useState([0, 0, 0, 0, 0, 0, 0, 0])
  // Decode challenge input
  const [decodeGuess, setDecodeGuess] = useState('')

  // Sandbox state
  const [plainInput, setPlainInput] = useState(() => (agentName || 'CYBER').toUpperCase().slice(0, 6))
  const [sandboxDecodeType, setSandboxDecodeType] = useState('binary') // 'binary' | 'hex'
  const [sandboxDecodeInput, setSandboxDecodeInput] = useState('01001000 01001001')
  const [copiedId, setCopiedId] = useState(null)

  const currentPuzzle = BINARY_PUZZLES[currentIdx]
  const isSolved = Boolean(solvedBinary?.[currentPuzzle.id])
  const solvedCount = BINARY_PUZZLES.filter((p) => solvedBinary?.[p.id]).length

  const currentByte = useMemo(() => bitsToByte(bits), [bits])
  const currentHex = useMemo(() => byteToHex(currentByte), [currentByte])
  const currentAscii = useMemo(() => {
    if (currentByte >= 32 && currentByte <= 126) {
      return String.fromCharCode(currentByte)
    }
    return null
  }, [currentByte])

  const activeAddends = useMemo(
    () => BIT_VALUES.filter((_, i) => bits[i] === 1),
    [bits]
  )

  const celebrateSolve = (puzzleId) => {
    markBinarySolved(puzzleId)
    playSuccess?.()
    playFanfare?.()
    triggerConfetti?.()
    addXp(100)
    unlockBadge?.('binary_wizard')
  }

  const handleToggleBit = (index) => {
    const nextBits = [...bits]
    const nextVal = nextBits[index] === 1 ? 0 : 1
    nextBits[index] = nextVal
    playBitToggle?.(nextVal === 1)
    setBits(nextBits)

    const nextByte = bitsToByte(nextBits)
    if (
      (currentPuzzle.type === 'number' || currentPuzzle.type === 'ascii') &&
      !solvedBinary?.[currentPuzzle.id] &&
      nextByte === currentPuzzle.targetNumber
    ) {
      celebrateSolve(currentPuzzle.id)
    }
  }

  const handleResetBits = () => {
    playBitToggle?.(false)
    setBits([0, 0, 0, 0, 0, 0, 0, 0])
  }

  const handleDecodeInputChange = (rawValue) => {
    const cleaned = rawValue.toUpperCase()
    setDecodeGuess(cleaned)
    if (
      (currentPuzzle.type === 'decode_hex' || currentPuzzle.type === 'decode_binary') &&
      !solvedBinary?.[currentPuzzle.id] &&
      cleaned.trim() === currentPuzzle.expectedAnswer
    ) {
      celebrateSolve(currentPuzzle.id)
    }
  }

  const selectPuzzle = (idx) => {
    playKeyClick?.()
    setCurrentIdx(idx)
    setShowHint(false)
    const next = BINARY_PUZZLES[idx]
    if (next.type === 'number' || next.type === 'ascii') {
      setBits(solvedBinary?.[next.id] ? byteToBits(next.targetNumber) : [0, 0, 0, 0, 0, 0, 0, 0])
      setDecodeGuess('')
    } else {
      setBits([0, 0, 0, 0, 0, 0, 0, 0])
      setDecodeGuess(solvedBinary?.[next.id] ? next.expectedAnswer : '')
    }
  }

  const inspectTokenOnSwitches = (token, isHex) => {
    const val = parseInt(token, isHex ? 16 : 2)
    if (!Number.isNaN(val) && val >= 0 && val <= 255) {
      playBitToggle?.(true)
      setBits(byteToBits(val))
    }
  }

  const sandboxBinary = useMemo(() => textToBinary(plainInput), [plainInput])
  const sandboxHex = useMemo(() => textToHex(plainInput), [plainInput])
  const sandboxDecoded = useMemo(() => {
    if (!sandboxDecodeInput.trim()) return ''
    return sandboxDecodeType === 'binary'
      ? binaryToText(sandboxDecodeInput)
      : hexToText(sandboxDecodeInput)
  }, [sandboxDecodeInput, sandboxDecodeType])

  const handleCopy = (text, key) => {
    if (!text) return
    playKeyClick?.()
    navigator.clipboard?.writeText(text).catch(() => {})
    setCopiedId(key)
    setTimeout(() => setCopiedId(null), 1800)
  }

  const isSwitchMission = currentPuzzle.type === 'number' || currentPuzzle.type === 'ascii'

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header Bar */}
      <div className="rounded-2xl border border-sky-500/30 bg-[#0b1628]/95 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-sky-500/15 border border-sky-400/35 text-sky-300 shrink-0">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-cyber font-bold text-white">
                Binary & Hex Bit Lab
              </h2>
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/35 text-sky-300">
                {solvedCount} / {BINARY_PUZZLES.length} Missions Cleared
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Speak the computer's secret language of 1s & 0s (Binary), ASCII letters, and Hexadecimal!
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
                ? 'bg-sky-500/20 text-sky-200 border border-sky-400/50'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            Bit Missions
          </button>
          <button
            type="button"
            onClick={() => {
              playKeyClick?.()
              setMode('sandbox')
            }}
            className={`tactile-key px-4 py-2 min-h-[42px] rounded-lg font-mono text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
              mode === 'sandbox'
                ? 'bg-sky-500/20 text-sky-200 border border-sky-400/50'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            Bit Translator
          </button>
        </div>
      </div>

      {/* Mission Guide */}
      <MissionGuide
        accent="sky"
        lessonId="binary"
        title={mode === 'puzzles' ? 'How Binary Switches Work' : 'How to Use the Bit Translator'}
        steps={
          mode === 'puzzles'
            ? [
                'Each switch is worth a power of 2: 128, 64, 32, 16, 8, 4, 2, or 1.',
                'Tap any switch to flip it ON (1) or OFF (0). Every ON switch adds its value to the total!',
                'Numbers 65–90 also represent capital letters A–Z (ASCII)! Match the mission target to earn XP.',
              ]
            : [
                'Type any English word in Box 1 to convert it into 8-bit Binary (1s and 0s) and Hexadecimal.',
                'Tap "Send Binary" or "Send Hex" to copy the computer code straight into Box 2.',
                'Switch between Binary and Hex decoding in Box 2 to turn computer bytes back into secret words!',
              ]
        }
      />

      {mode === 'puzzles' ? (
        <div className="space-y-4">
          {/* Mission Selector & Briefing Card */}
          <div className="rounded-2xl border border-slate-800 bg-[#0b1322] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2 flex-wrap">
                {BINARY_PUZZLES.map((p, idx) => {
                  const done = Boolean(solvedBinary?.[p.id])
                  const active = idx === currentIdx
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => selectPuzzle(idx)}
                      className={`tactile-key w-11 h-11 rounded-xl font-mono text-sm font-bold border flex items-center justify-center cursor-pointer transition-all ${
                        active
                          ? 'bg-sky-500/25 border-sky-400 text-white shadow-[0_0_12px_rgba(56,189,248,0.3)]'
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

              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-sky-500/15 border border-sky-500/35 text-sky-300">
                {currentPuzzle.badge}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="space-y-1">
                <h3 className="text-xl font-cyber font-bold text-white">
                  {currentPuzzle.title}
                </h3>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  {currentPuzzle.prompt}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  playKeyClick?.()
                  setShowHint((h) => !h)
                }}
                className="tactile-key inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sky-300 font-mono text-xs font-bold cursor-pointer shrink-0 self-start"
              >
                <HelpCircle className="w-4 h-4" />
                <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
              </button>
            </div>

            {showHint && (
              <div className="p-3.5 rounded-xl bg-sky-950/40 border border-sky-500/35 text-sm text-sky-100 leading-relaxed animate-fade-in">
                💡 {currentPuzzle.hint}
              </div>
            )}

            {/* Decode Hex / Decode Binary Mission Input */}
            {!isSwitchMission && (
              <div className="p-4 sm:p-5 rounded-xl bg-slate-950/90 border border-sky-500/30 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-mono uppercase text-sky-400 font-bold">
                    {currentPuzzle.type === 'decode_hex' ? 'Intercepted Hex Bytes' : 'Intercepted Binary Bytes'}
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    Tap any byte chip to inspect it on the switches below!
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {currentPuzzle.encoded.split(' ').map((tok, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => inspectTokenOnSwitches(tok, currentPuzzle.type === 'decode_hex')}
                      className="tactile-key px-4 py-3 min-h-[48px] rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/50 font-mono text-lg sm:text-xl font-bold text-sky-200 tracking-wider cursor-pointer"
                      title="Tap to load onto the 8-bit switchboard"
                    >
                      {tok}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <input
                    type="text"
                    value={decodeGuess}
                    onChange={(e) => handleDecodeInputChange(e.target.value)}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    placeholder="Type the decoded secret word..."
                    className="flex-1 bg-[#0b1424] border border-sky-500/40 rounded-xl px-4 py-3 font-mono text-lg font-bold tracking-widest text-white focus:outline-none focus:ring-2 focus:ring-sky-400"
                  />
                  {isSolved && (
                    <span className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 font-mono text-xs font-bold">
                      <CheckCircle2 className="w-4 h-4" />
                      Decoded!
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Solved Celebration */}
            {isSolved && (
              <div className="p-4 rounded-xl border border-emerald-400/50 bg-emerald-950/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
                <div className="flex items-start gap-3">
                  <Sparkles className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-cyber font-bold text-sm sm:text-base text-white">
                      Mission Complete! (+100 XP)
                    </div>
                    <div className="text-xs sm:text-sm text-emerald-200 mt-0.5">
                      {currentPuzzle.funFact}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => selectPuzzle((currentIdx + 1) % BINARY_PUZZLES.length)}
                  className="tactile-key px-5 py-3 min-h-[44px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs sm:text-sm font-bold cursor-pointer shrink-0 self-start sm:self-center"
                >
                  Next Mission →
                </button>
              </div>
            )}
          </div>

          {/* Interactive 8-Bit Light Switchboard */}
          <div className="rounded-2xl border border-slate-800 bg-[#0b1322] p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-sky-300">
                <Lightbulb className="w-4 h-4" />
                <span>8-BIT LIGHT SWITCHBOARD (1 BYTE)</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playKeyClick?.()
                    setShowAsciiTable((v) => !v)
                  }}
                  className="tactile-key px-3 py-1.5 min-h-[38px] rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sky-300 font-mono text-xs font-bold cursor-pointer"
                >
                  {showAsciiTable ? 'Hide ASCII Chart' : 'Show A–Z ASCII Chart'}
                </button>
                <button
                  type="button"
                  onClick={handleResetBits}
                  className="tactile-key px-3 py-1.5 min-h-[38px] rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* 8 Tactile Bit Toggle Switches */}
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5 sm:gap-3 select-none">
              {BIT_VALUES.map((val, idx) => {
                const isOn = bits[idx] === 1
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => handleToggleBit(idx)}
                    className={`tactile-key p-3 min-h-[112px] rounded-2xl border-2 flex flex-col items-center justify-between cursor-pointer transition-all ${
                      isOn
                        ? 'border-sky-400 bg-sky-500/20 shadow-[0_0_20px_rgba(56,189,248,0.28)]'
                        : 'border-slate-800 bg-slate-950/85 hover:border-slate-600'
                    }`}
                    aria-pressed={isOn}
                    aria-label={`Bit ${val}: ${isOn ? 'ON (1)' : 'OFF (0)'}`}
                  >
                    <span className="text-[11px] font-mono font-bold text-slate-400">
                      {val}
                    </span>

                    {/* LED Bulb */}
                    <span
                      className={`w-5 h-5 rounded-full border transition-all ${
                        isOn
                          ? 'bg-sky-300 border-white shadow-[0_0_12px_rgba(125,211,252,0.95)]'
                          : 'bg-slate-800 border-slate-700'
                      }`}
                    />

                    <span
                      className={`font-cyber text-2xl font-bold ${
                        isOn ? 'text-white' : 'text-slate-600'
                      }`}
                    >
                      {bits[idx]}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Live Equation + Decimal / Hex / ASCII Readout */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="md:col-span-2 rounded-xl bg-slate-950/90 border border-slate-800 p-4 flex flex-col justify-center">
                <div className="text-[11px] font-mono uppercase text-slate-400 mb-1">
                  Binary Math Formula
                </div>
                <div className="font-mono text-sm sm:text-base font-bold text-sky-200 break-words">
                  {activeAddends.length > 0
                    ? `${activeAddends.join(' + ')} = ${currentByte}`
                    : 'All switches OFF = 0'}
                </div>
              </div>

              <div className="rounded-xl bg-slate-950/90 border border-sky-500/30 p-4 flex items-center justify-between md:flex-col md:items-start md:justify-center">
                <div className="text-[11px] font-mono uppercase text-sky-400 font-bold">
                  Decimal / Hex
                </div>
                <div className="font-cyber text-xl sm:text-2xl font-bold text-white">
                  {currentByte}{' '}
                  <span className="text-sm font-mono text-sky-300">(0x{currentHex})</span>
                </div>
              </div>

              <div className="rounded-xl bg-slate-950/90 border border-emerald-500/30 p-4 flex items-center justify-between md:flex-col md:items-start md:justify-center">
                <div className="text-[11px] font-mono uppercase text-emerald-400 font-bold">
                  ASCII Character
                </div>
                <div className="font-cyber text-xl sm:text-2xl font-bold text-emerald-300">
                  {currentAscii ? `"${currentAscii}"` : '—'}
                </div>
              </div>
            </div>

            {/* Optional Collapsible A-Z ASCII Reference Chart */}
            {showAsciiTable && (
              <div className="pt-3 border-t border-slate-800 space-y-2.5 animate-fade-in">
                <div className="text-xs font-mono text-slate-400">
                  Tap any letter below to see its exact 8-bit switches!
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-9 gap-2">
                  {ASCII_REFERENCE.map((item) => (
                    <button
                      key={item.char}
                      type="button"
                      onClick={() => {
                        playBitToggle?.(true)
                        setBits(byteToBits(item.dec))
                      }}
                      className="tactile-key p-2 rounded-xl border border-slate-800 bg-slate-950/90 hover:border-sky-400/60 hover:bg-sky-950/30 text-center cursor-pointer"
                    >
                      <div className="font-cyber text-sm font-bold text-white">{item.char}</div>
                      <div className="font-mono text-[10px] text-sky-300">
                        {item.dec} • 0x{item.hex}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Bit Translator Sandbox */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-5">
          {/* Box 1: English -> Binary & Hex */}
          <div className="rounded-2xl border border-sky-500/30 bg-[#0b1322] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono font-bold uppercase text-sky-300">
                1. Encode Text → Binary & Hex
              </span>
              {plainInput && (
                <button
                  type="button"
                  onClick={() => setPlainInput('')}
                  className="tactile-key text-xs font-mono text-slate-300 hover:text-sky-300 px-3 py-1.5 min-h-[38px] rounded-lg bg-slate-900 border border-slate-800 flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear
                </button>
              )}
            </div>

            <input
              type="text"
              value={plainInput}
              onChange={(e) => setPlainInput(e.target.value)}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              placeholder="Type a secret message..."
              className="w-full bg-slate-950 border border-sky-500/40 rounded-xl px-4 py-3 font-mono text-base text-white focus:outline-none focus:ring-2 focus:ring-sky-400"
            />

            {/* Binary Output */}
            <div className="p-4 rounded-xl bg-black/50 border border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase text-sky-400 font-bold">
                  8-Bit Binary (Base-2)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!sandboxBinary) return
                      playKeyClick?.()
                      setSandboxDecodeType('binary')
                      setSandboxDecodeInput(sandboxBinary)
                    }}
                    className="tactile-key px-3 py-1.5 min-h-[36px] rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-mono text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                    Decode
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(sandboxBinary, 'bin')}
                    className="tactile-key px-3 py-1.5 min-h-[36px] rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-mono text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    {copiedId === 'bin' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedId === 'bin' ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
              <div className="font-mono text-sm sm:text-base font-bold text-sky-200 break-all leading-relaxed">
                {sandboxBinary || '—'}
              </div>
            </div>

            {/* Hex Output */}
            <div className="p-4 rounded-xl bg-black/50 border border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase text-cyan-400 font-bold">
                  Hexadecimal (Base-16)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!sandboxHex) return
                      playKeyClick?.()
                      setSandboxDecodeType('hex')
                      setSandboxDecodeInput(sandboxHex)
                    }}
                    className="tactile-key px-3 py-1.5 min-h-[36px] rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-mono text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                    Decode
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(sandboxHex, 'hex')}
                    className="tactile-key px-3 py-1.5 min-h-[36px] rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-mono text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    {copiedId === 'hex' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedId === 'hex' ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
              <div className="font-mono text-lg font-bold tracking-widest text-cyan-200 break-words">
                {sandboxHex || '—'}
              </div>
            </div>
          </div>

          {/* Box 2: Binary or Hex -> English */}
          <div className="rounded-2xl border border-emerald-500/30 bg-[#0b1322] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono font-bold uppercase text-emerald-300">
                2. Decode Binary or Hex → Text
              </span>
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    playKeyClick?.()
                    setSandboxDecodeType('binary')
                  }}
                  className={`tactile-key px-3 py-1.5 min-h-[34px] rounded-md font-mono text-xs font-bold cursor-pointer ${
                    sandboxDecodeType === 'binary'
                      ? 'bg-sky-500/20 text-sky-200 border border-sky-400/50'
                      : 'text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  Binary
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playKeyClick?.()
                    setSandboxDecodeType('hex')
                  }}
                  className={`tactile-key px-3 py-1.5 min-h-[34px] rounded-md font-mono text-xs font-bold cursor-pointer ${
                    sandboxDecodeType === 'hex'
                      ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/50'
                      : 'text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  Hex
                </button>
              </div>
            </div>

            <textarea
              rows={3}
              value={sandboxDecodeInput}
              onChange={(e) => setSandboxDecodeInput(e.target.value)}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              placeholder={
                sandboxDecodeType === 'binary'
                  ? 'Paste 8-bit binary like 01001000 01001001...'
                  : 'Paste hex pairs like 48 49...'
              }
              className="w-full bg-slate-950 border border-emerald-500/40 rounded-xl px-4 py-3 font-mono text-sm sm:text-base text-white focus:outline-none focus:ring-2 focus:ring-emerald-400 resize-none"
            />

            <div className="p-4 rounded-xl bg-black/50 border border-slate-800 space-y-2">
              <div className="text-[11px] font-mono uppercase text-slate-400">
                Decoded English Message
              </div>
              <div className="font-cyber text-2xl sm:text-3xl font-bold tracking-wider text-emerald-300 break-words min-h-[2.25rem]">
                {sandboxDecoded || '—'}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

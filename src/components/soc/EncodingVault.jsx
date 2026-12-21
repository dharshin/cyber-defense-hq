import { useState, useMemo } from 'react'
import {
  Fingerprint,
  Unlock,
  Lock,
  Sparkles,
  CheckCircle2,
  ShieldAlert,
  HelpCircle,
  ScanLine,
  Copy,
  Check,
  Trash2,
  Wand2,
} from 'lucide-react'
import { useAgent } from '../../context/useAgent'
import {
  VAULT_DECODERS,
  VAULT_CHALLENGES,
  TAMPER_CHALLENGES,
  atbashTransform,
  a1z26Encode,
  base64Encode,
  reverseText,
  computeCyberHash,
} from '../../utils/encodings'
import MissionGuide from '../common/MissionGuide'

const TOTAL_VAULT_MISSIONS = VAULT_CHALLENGES.length + TAMPER_CHALLENGES.length

export default function EncodingVault() {
  const {
    agentName,
    addXp,
    playKeyClick,
    playSuccess,
    playAlarm,
    playFanfare,
    playRadarSweep,
    unlockBadge,
    triggerConfetti,
    solvedVault,
    markVaultSolved,
  } = useAgent()

  const [mode, setMode] = useState('decoder') // 'decoder' | 'tamper' | 'lab'

  // Mode 1: Decoder Vault state
  const [vaultIdx, setVaultIdx] = useState(() => {
    const firstUnsolved = VAULT_CHALLENGES.findIndex((c) => !solvedVault?.[c.id])
    return firstUnsolved >= 0 ? firstUnsolved : 0
  })
  const [selectedToolId, setSelectedToolId] = useState('a1z26')
  const [showVaultHint, setShowVaultHint] = useState(false)
  const [wrongToolAlert, setWrongToolAlert] = useState(false)

  // Mode 2: Hash Tamper Check state
  const [tamperIdx, setTamperIdx] = useState(() => {
    const firstUnsolved = TAMPER_CHALLENGES.findIndex((c) => !solvedVault?.[c.id])
    return firstUnsolved >= 0 ? firstUnsolved : 0
  })
  const [scannedCopies, setScannedCopies] = useState({ A: false, B: false })
  const [showTamperHint, setShowTamperHint] = useState(false)
  const [wrongTamperChoice, setWrongTamperChoice] = useState(null)

  // Mode 3: Multi-Encoder & Avalanche Hash Lab
  const [labInput, setLabInput] = useState(() => `AGENT ${(agentName || 'NOVA').toUpperCase()}`)
  const [copiedId, setCopiedId] = useState(null)

  const currentVault = VAULT_CHALLENGES[vaultIdx]
  const isVaultSolved = Boolean(solvedVault?.[currentVault.id])

  const currentTamper = TAMPER_CHALLENGES[tamperIdx]
  const isTamperSolved = Boolean(solvedVault?.[currentTamper.id])

  const solvedCount = useMemo(() => {
    const allIds = [...VAULT_CHALLENGES, ...TAMPER_CHALLENGES].map((x) => x.id)
    return allIds.filter((id) => solvedVault?.[id]).length
  }, [solvedVault])

  const selectedDecoder = useMemo(
    () => VAULT_DECODERS.find((d) => d.id === selectedToolId) || VAULT_DECODERS[0],
    [selectedToolId]
  )

  const liveVaultPreview = useMemo(() => {
    const out = selectedDecoder.decode(currentVault.encoded)
    return out || '(Cannot decode with this tool)'
  }, [currentVault.encoded, selectedDecoder])

  const selectVaultChallenge = (idx) => {
    playKeyClick?.()
    const next = VAULT_CHALLENGES[idx]
    setVaultIdx(idx)
    setShowVaultHint(false)
    setWrongToolAlert(false)
    if (solvedVault?.[next.id]) {
      setSelectedToolId(next.correctTool)
    } else {
      // Pick a different starter tool so the agent chooses the right one
      const otherTool = VAULT_DECODERS.find((d) => d.id !== next.correctTool)
      setSelectedToolId(otherTool ? otherTool.id : 'a1z26')
    }
  }

  const handleUnlockVault = () => {
    if (isVaultSolved) return
    if (selectedToolId === currentVault.correctTool) {
      markVaultSolved(currentVault.id)
      playSuccess?.()
      playFanfare?.()
      triggerConfetti?.()
      addXp(100)
      unlockBadge?.('vault_inspector')
      setWrongToolAlert(false)
    } else {
      playAlarm?.()
      setWrongToolAlert(true)
    }
  }

  const selectTamperChallenge = (idx) => {
    playKeyClick?.()
    setTamperIdx(idx)
    setShowTamperHint(false)
    setWrongTamperChoice(null)
    const next = TAMPER_CHALLENGES[idx]
    setScannedCopies(solvedVault?.[next.id] ? { A: true, B: true } : { A: false, B: false })
  }

  const handleScanCopy = (which) => {
    playRadarSweep?.()
    setScannedCopies((prev) => ({ ...prev, [which]: true }))
  }

  const handleQuarantineCopy = (which) => {
    if (isTamperSolved) return
    const chosen = which === 'A' ? currentTamper.copyA : currentTamper.copyB
    if (chosen.isTampered) {
      markVaultSolved(currentTamper.id)
      setScannedCopies({ A: true, B: true })
      setWrongTamperChoice(null)
      playSuccess?.()
      playFanfare?.()
      triggerConfetti?.()
      addXp(125)
      unlockBadge?.('vault_inspector')
    } else {
      playAlarm?.()
      setWrongTamperChoice(which)
    }
  }

  // Lab live encodings + 1-character avalanche comparison
  const labOutputs = useMemo(() => {
    const text = labInput
    const tweaked = text
      ? text.slice(0, -1) + (text.slice(-1) === '!' ? '?' : '!')
      : '!'
    return {
      a1z26: a1z26Encode(text),
      atbash: atbashTransform(text),
      base64: base64Encode(text),
      reverse: reverseText(text),
      hash: computeCyberHash(text),
      tweakedText: tweaked,
      tweakedHash: computeCyberHash(tweaked),
    }
  }, [labInput])

  const handleCopy = (text, key) => {
    if (!text) return
    playKeyClick?.()
    navigator.clipboard?.writeText(text).catch(() => {})
    setCopiedId(key)
    setTimeout(() => setCopiedId(null), 1800)
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header Bar */}
      <div className="rounded-2xl border border-teal-500/30 bg-[#091c1e]/95 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-teal-500/15 border border-teal-400/35 text-teal-300 shrink-0">
            <Fingerprint className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-cyber font-bold text-white">
                Encoding & Hash Vault
              </h2>
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-teal-500/15 border border-teal-400/35 text-teal-300">
                {solvedCount} / {TOTAL_VAULT_MISSIONS} Cleared
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Master Base64, Atbash, A1Z26, Reverse codes & catch tampered files with Digital Fingerprints!
            </p>
          </div>
        </div>

        {/* 3-Tab Mode Switcher */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 self-start lg:self-center overflow-x-auto max-w-full">
          {[
            { id: 'decoder', label: 'Decoder Vault' },
            { id: 'tamper', label: 'Hash Tamper Check' },
            { id: 'lab', label: 'Multi-Encoder Lab' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                playKeyClick?.()
                setMode(tab.id)
              }}
              className={`tactile-key px-3.5 py-2 min-h-[42px] rounded-lg font-mono text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-colors ${
                mode === tab.id
                  ? 'bg-teal-500/20 text-teal-200 border border-teal-400/50'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mission Guide */}
      <MissionGuide
        accent="teal"
        lessonId="hashing"
        title={
          mode === 'decoder'
            ? 'How to Unlock the Encoding Vault'
            : mode === 'tamper'
            ? 'How to Catch Tampered Files with Digital Fingerprints'
            : 'How the Multi-Encoder & Hash Lab Works'
        }
        steps={
          mode === 'decoder'
            ? [
                'Inspect the scrambled vault code — look for clues like numbers, backwards letters, or "=" at the end.',
                'Tap different Decoder Tools to preview what each one reveals.',
                'When the preview shows real English words, tap "Unlock Vault Secret" to earn XP!',
              ]
            : mode === 'tamper'
            ? [
                "Look at HQ's Trusted Official Fingerprint (Hash) at the top.",
                'Tap "Run Hash Scanner" on Copy A and Copy B to compute each file’s fingerprint.',
                'The file whose fingerprint does NOT match HQ’s hash was tampered with — Quarantine it!',
              ]
            : [
                'Type any message to see 4 reversible encodings (A1Z26, Atbash, Base64, Reverse) update live.',
                'Check the Digital Fingerprint (Hash) — unlike encodings, a hash is one-way and checks integrity.',
                'Look at the Avalanche Effect box to see how changing just 1 character scrambles the whole hash!',
              ]
        }
      />

      {/* MODE 1: DECODER VAULT */}
      {mode === 'decoder' && (
        <div className="rounded-2xl border border-slate-800 bg-[#0b161b] p-5 sm:p-6 space-y-5">
          {/* Challenge Selector */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2 flex-wrap">
              {VAULT_CHALLENGES.map((c, idx) => {
                const done = Boolean(solvedVault?.[c.id])
                const active = idx === vaultIdx
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => selectVaultChallenge(idx)}
                    className={`tactile-key w-11 h-11 rounded-xl font-mono text-sm font-bold border flex items-center justify-center cursor-pointer transition-all ${
                      active
                        ? 'bg-teal-500/25 border-teal-400 text-white shadow-[0_0_12px_rgba(45,212,191,0.3)]'
                        : done
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                    title={c.title}
                  >
                    {done ? '✓' : idx + 1}
                  </button>
                )
              })}
            </div>
            <span className="text-xs font-mono text-slate-400">
              From: <strong className="text-teal-300">{currentVault.sender}</strong>
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-xl font-cyber font-bold text-white">{currentVault.title}</h3>
            <button
              type="button"
              onClick={() => {
                playKeyClick?.()
                setShowVaultHint((h) => !h)
              }}
              className="tactile-key inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-teal-300 font-mono text-xs font-bold cursor-pointer self-start sm:self-auto"
            >
              <HelpCircle className="w-4 h-4" />
              <span>{showVaultHint ? 'Hide Hint' : 'Need a Hint?'}</span>
            </button>
          </div>

          {showVaultHint && (
            <div className="p-3.5 rounded-xl bg-teal-950/40 border border-teal-500/35 text-sm text-teal-100 leading-relaxed animate-fade-in">
              💡 {currentVault.hint}
            </div>
          )}

          {/* Intercepted Encoded Message */}
          <div className="p-4 sm:p-5 rounded-xl bg-slate-950 border border-teal-500/30 font-mono">
            <div className="text-xs uppercase text-teal-400 font-bold mb-1.5 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" />
              Locked Vault Message
            </div>
            <div className="text-2xl sm:text-3xl font-bold tracking-wider text-teal-200 break-words">
              {currentVault.encoded}
            </div>
          </div>

          {/* 4 Decoder Tool Cards */}
          <div className="space-y-2.5">
            <div className="text-xs font-mono uppercase text-slate-400 font-bold">
              Step 1: Choose a Decoder Tool to Test
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {VAULT_DECODERS.map((tool) => {
                const active = selectedToolId === tool.id
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => {
                      playKeyClick?.()
                      setSelectedToolId(tool.id)
                      setWrongToolAlert(false)
                    }}
                    className={`tactile-key text-left p-3.5 min-h-[76px] rounded-xl border-2 cursor-pointer transition-all ${
                      active
                        ? 'border-teal-400 bg-teal-500/20 shadow-[0_0_16px_rgba(45,212,191,0.2)]'
                        : 'border-slate-800 bg-slate-950/80 hover:border-slate-600'
                    }`}
                  >
                    <div className="font-cyber text-sm font-bold text-white">{tool.label}</div>
                    <div className="text-xs text-slate-400 mt-1 leading-snug">{tool.shortDesc}</div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Live Decoder Preview + Unlock Button */}
          <div
            className={`p-4 sm:p-5 rounded-xl border-2 transition-all font-mono space-y-3 ${
              isVaultSolved
                ? 'border-emerald-400 bg-emerald-950/35'
                : wrongToolAlert
                ? 'border-amber-400 bg-amber-950/25'
                : 'border-slate-800 bg-slate-950/80'
            }`}
          >
            <div className="flex items-center justify-between text-xs uppercase font-bold">
              <span className="flex items-center gap-1.5 text-slate-300">
                <Unlock className="w-3.5 h-3.5 text-teal-400" />
                Live Preview ({selectedDecoder.label})
              </span>
              {isVaultSolved && (
                <span className="text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  Unlocked!
                </span>
              )}
            </div>

            <div
              className={`text-2xl sm:text-3xl font-bold tracking-wider break-words ${
                isVaultSolved ? 'text-emerald-300' : 'text-cyan-200'
              }`}
            >
              {liveVaultPreview}
            </div>

            {wrongToolAlert && !isVaultSolved && (
              <p className="text-xs text-amber-300 font-sans">
                Hmm, that still looks scrambled! Try tapping a different Decoder Tool above until it reads like real English.
              </p>
            )}

            {!isVaultSolved && (
              <button
                type="button"
                onClick={handleUnlockVault}
                className="tactile-key px-5 py-3 min-h-[48px] rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-mono text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer"
              >
                <Unlock className="w-4 h-4" />
                <span>Unlock Vault with {selectedDecoder.label}</span>
              </button>
            )}
          </div>

          {isVaultSolved && (
            <div className="p-4 rounded-xl border border-emerald-400/50 bg-emerald-950/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                <div>
                  <div className="font-cyber font-bold text-sm sm:text-base text-white">
                    Vault Secret Unlocked! (+100 XP)
                  </div>
                  <div className="text-xs sm:text-sm text-emerald-200 mt-0.5">
                    {currentVault.explanation}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => selectVaultChallenge((vaultIdx + 1) % VAULT_CHALLENGES.length)}
                className="tactile-key px-5 py-3 min-h-[44px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs sm:text-sm font-bold cursor-pointer shrink-0 self-start sm:self-center"
              >
                Next Vault →
              </button>
            </div>
          )}
        </div>
      )}

      {/* MODE 2: DIGITAL FINGERPRINT TAMPER CHECK */}
      {mode === 'tamper' && (
        <div className="rounded-2xl border border-slate-800 bg-[#0b161b] p-5 sm:p-6 space-y-5">
          {/* Case Selector */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2 flex-wrap">
              {TAMPER_CHALLENGES.map((tc, idx) => {
                const done = Boolean(solvedVault?.[tc.id])
                const active = idx === tamperIdx
                return (
                  <button
                    key={tc.id}
                    type="button"
                    onClick={() => selectTamperChallenge(idx)}
                    className={`tactile-key px-3.5 h-11 rounded-xl font-mono text-sm font-bold border flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      active
                        ? 'bg-teal-500/25 border-teal-400 text-white shadow-[0_0_12px_rgba(45,212,191,0.3)]'
                        : done
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span>{done ? '✓' : `Case #${idx + 1}`}</span>
                  </button>
                )
              })}
            </div>
            <span className="text-xs font-mono text-teal-300 bg-teal-500/10 border border-teal-500/30 px-2.5 py-1 rounded-lg">
              📄 {currentTamper.fileName}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-xl font-cyber font-bold text-white">{currentTamper.title}</h3>
            <button
              type="button"
              onClick={() => {
                playKeyClick?.()
                setShowTamperHint((h) => !h)
              }}
              className="tactile-key inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-teal-300 font-mono text-xs font-bold cursor-pointer self-start sm:self-auto"
            >
              <HelpCircle className="w-4 h-4" />
              <span>{showTamperHint ? 'Hide Hint' : 'Need a Hint?'}</span>
            </button>
          </div>

          {showTamperHint && (
            <div className="p-3.5 rounded-xl bg-teal-950/40 border border-teal-500/35 text-sm text-teal-100 leading-relaxed animate-fade-in">
              💡 {currentTamper.hint}
            </div>
          )}

          {/* HQ's Trusted Reference Fingerprint */}
          <div className="p-4 sm:p-5 rounded-xl bg-emerald-950/25 border border-emerald-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-300">
                <Fingerprint className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs font-mono uppercase text-emerald-400 font-bold">
                  HQ Official Trusted Fingerprint
                </div>
                <div className="text-xs text-slate-300">
                  The real, safe file will ALWAYS produce this exact hash:
                </div>
              </div>
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-slate-950 border border-emerald-400/50 font-mono text-xl sm:text-2xl font-bold tracking-widest text-emerald-300 self-start sm:self-center">
              {currentTamper.trustedHash}
            </div>
          </div>

          {/* Two Incoming Copies Side-by-Side */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { key: 'A', data: currentTamper.copyA },
              { key: 'B', data: currentTamper.copyB },
            ].map(({ key, data }) => {
              const isScanned = scannedCopies[key]
              const hashMatches = data.hash === currentTamper.trustedHash
              const wasWrongChoice = wrongTamperChoice === key

              return (
                <div
                  key={key}
                  className={`p-5 rounded-2xl border-2 flex flex-col justify-between gap-4 transition-all ${
                    isTamperSolved && data.isTampered
                      ? 'border-red-400/70 bg-red-950/25'
                      : isTamperSolved && !data.isTampered
                      ? 'border-emerald-400/60 bg-emerald-950/20'
                      : wasWrongChoice
                      ? 'border-amber-400/70 bg-amber-950/20'
                      : 'border-slate-800 bg-slate-950/85'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-cyber text-base font-bold text-white">
                        {data.label}
                      </span>
                      {isScanned && (
                        <span
                          className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-full border ${
                            hashMatches
                              ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                              : 'bg-red-500/15 border-red-400/40 text-red-300'
                          }`}
                        >
                          {hashMatches ? '✓ Matches HQ!' : '✕ MISMATCH!'}
                        </span>
                      )}
                    </div>

                    <div className="p-3.5 rounded-xl bg-black/50 border border-slate-800 font-mono text-xs sm:text-sm text-slate-200 leading-relaxed break-words">
                      {data.content}
                    </div>

                    <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between gap-2 font-mono">
                      <span className="text-[11px] uppercase text-slate-400">Fingerprint:</span>
                      <span
                        className={`text-base font-bold tracking-widest ${
                          !isScanned
                            ? 'text-slate-600'
                            : hashMatches
                            ? 'text-emerald-300'
                            : 'text-red-300'
                        }`}
                      >
                        {isScanned ? data.hash : '????-????'}
                      </span>
                    </div>
                  </div>

                  {!isTamperSolved && (
                    <div className="flex flex-col gap-2">
                      {!isScanned ? (
                        <button
                          type="button"
                          onClick={() => handleScanCopy(key)}
                          className="tactile-key w-full py-3 min-h-[46px] rounded-xl bg-teal-500/20 hover:bg-teal-500/30 border border-teal-400/50 text-teal-200 font-mono text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <ScanLine className="w-4 h-4" />
                          <span>Run Hash Scanner</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleQuarantineCopy(key)}
                          className="tactile-key w-full py-3 min-h-[46px] rounded-xl bg-red-500/20 hover:bg-red-500/30 border border-red-400/50 text-red-200 font-mono text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <ShieldAlert className="w-4 h-4" />
                          <span>Quarantine {data.label} as Tampered</span>
                        </button>
                      )}
                      {wasWrongChoice && (
                        <p className="text-xs text-amber-300 text-center">
                          Wait! {data.label}'s fingerprint matches HQ's trusted hash — that copy is safe!
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {isTamperSolved && (
            <div className="p-4 rounded-xl border border-emerald-400/50 bg-emerald-950/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                <div>
                  <div className="font-cyber font-bold text-sm sm:text-base text-white">
                    Tampered File Quarantined! (+125 XP)
                  </div>
                  <div className="text-xs sm:text-sm text-emerald-200 mt-0.5">
                    {currentTamper.explanation}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => selectTamperChallenge((tamperIdx + 1) % TAMPER_CHALLENGES.length)}
                className="tactile-key px-5 py-3 min-h-[44px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs sm:text-sm font-bold cursor-pointer shrink-0 self-start sm:self-center"
              >
                Next Case →
              </button>
            </div>
          )}
        </div>
      )}

      {/* MODE 3: MULTI-ENCODER & AVALANCHE HASH LAB */}
      {mode === 'lab' && (
        <div className="rounded-2xl border border-teal-500/30 bg-[#0b161b] p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold uppercase text-teal-300 flex items-center gap-1.5">
              <Wand2 className="w-4 h-4" />
              Type Any Message to See 5 Real Cyber Formats
            </span>
            {labInput && (
              <button
                type="button"
                onClick={() => setLabInput('')}
                className="tactile-key text-xs font-mono text-slate-300 hover:text-teal-300 px-3 py-1.5 min-h-[38px] rounded-lg bg-slate-900 border border-slate-800 flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
          </div>

          <input
            type="text"
            value={labInput}
            onChange={(e) => setLabInput(e.target.value)}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder="Type anything to encode & hash..."
            className="w-full bg-slate-950 border border-teal-500/40 rounded-xl px-4 py-3 font-mono text-base text-white focus:outline-none focus:ring-2 focus:ring-teal-400"
          />

          {/* 4 Reversible Encodings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {[
              { id: 'a1z26', label: 'A1Z26 Numbers (A=1..Z=26)', value: labOutputs.a1z26, color: 'text-cyan-300' },
              { id: 'atbash', label: 'Atbash Mirror (A↔Z)', value: labOutputs.atbash, color: 'text-pink-300' },
              { id: 'base64', label: 'Base64 Web Encoding', value: labOutputs.base64, color: 'text-amber-300' },
              { id: 'reverse', label: 'Reverse Mirror', value: labOutputs.reverse, color: 'text-purple-300' },
            ].map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-black/50 border border-slate-800 flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono uppercase text-slate-400 font-bold">
                    {item.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(item.value, item.id)}
                    disabled={!item.value}
                    className="tactile-key px-2.5 py-1 min-h-[32px] rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-40 border border-slate-700 text-slate-300 font-mono text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    {copiedId === item.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    {copiedId === item.id ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <div className={`font-mono text-lg font-bold tracking-wider break-words ${item.color}`}>
                  {item.value || '—'}
                </div>
              </div>
            ))}
          </div>

          {/* One-Way Digital Fingerprint + Avalanche Effect Demo */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-teal-950/35 to-slate-950 border border-teal-400/40 space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono uppercase text-teal-300 font-bold">
              <Fingerprint className="w-4 h-4" />
              <span>Digital Fingerprint (One-Way Hash) & Avalanche Effect</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div className="p-4 rounded-xl bg-slate-950/90 border border-teal-500/40 space-y-1.5">
                <div className="text-xs font-mono text-slate-400 truncate">
                  Your text: <strong className="text-white">"{labInput || '(empty)'}"</strong>
                </div>
                <div className="font-mono text-2xl font-bold tracking-widest text-teal-300">
                  {labOutputs.hash}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/90 border border-pink-500/35 space-y-1.5">
                <div className="text-xs font-mono text-slate-400 truncate">
                  Change just 1 character:{' '}
                  <strong className="text-pink-200">"{labOutputs.tweakedText}"</strong>
                </div>
                <div className="font-mono text-2xl font-bold tracking-widest text-pink-300">
                  {labOutputs.tweakedHash}
                </div>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Notice how changing only <strong>one single character</strong> transforms almost every digit of the fingerprint! That is called the <strong className="text-teal-300">Avalanche Effect</strong>, and it helps computers spot hacked or modified files instantly.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
